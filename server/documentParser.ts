import mammoth from 'mammoth';
import { extractText } from 'unpdf';

export const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 Mo
export const MAX_EXTRACTED_CHARS = 28000;

export type AllowedDocType = 'pdf' | 'docx';

export interface ParsedDocument {
  fileType: AllowedDocType;
  text: string;
  /** Pour les PDF scannés ou difficiles à extraire, envoi direct multimodal à Gemini */
  pdfBase64Fallback?: string;
}

const ALLOWED_EXTENSIONS = new Map<string, AllowedDocType>([
  ['.pdf', 'pdf'],
  ['.docx', 'docx'],
]);

const ALLOWED_MIMES: Record<AllowedDocType, string[]> = {
  pdf: [
    'application/pdf',
    'application/x-pdf',
    'application/acrobat',
    'applications/vnd.pdf',
    'application/octet-stream',
  ],
  docx: [
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/zip',
    'application/x-zip-compressed',
    'application/octet-stream',
  ],
};

function getExtension(filename: string): string {
  const lower = filename.toLowerCase().trim();
  const idx = lower.lastIndexOf('.');
  return idx >= 0 ? lower.slice(idx) : '';
}

function hasPdfMagicBytes(buffer: Buffer): boolean {
  if (buffer.length < 5) return false;
  // La spécification PDF autorise l'en-tête %PDF- dans les 1024 premiers octets
  const head = buffer.subarray(0, Math.min(buffer.length, 1024));
  return head.includes(Buffer.from('%PDF-'));
}

function hasZipMagicBytes(buffer: Buffer): boolean {
  if (buffer.length < 4) return false;
  return (
    buffer[0] === 0x50 && // P
    buffer[1] === 0x4b && // K
    (buffer[2] === 0x03 || buffer[2] === 0x05 || buffer[2] === 0x07) &&
    (buffer[3] === 0x04 || buffer[3] === 0x06 || buffer[3] === 0x08)
  );
}

// Garde anti « zip bomb » : un DOCX est un ZIP, 5 Mo compressés peuvent
// cacher des centaines de Mo décompressés et saturer la mémoire du serveur.
// On lit le répertoire central du ZIP sans rien décompresser.
const MAX_DOCX_ENTRIES = 200;
const MAX_DOCX_UNCOMPRESSED_BYTES = 50 * 1024 * 1024; // 50 Mo

function inspectDocxArchive(buffer: Buffer, label: string): void {
  // Chercher l'End Of Central Directory (signature PK\x05\x06) en fin de fichier
  const searchStart = Math.max(0, buffer.length - 65557);
  let eocd = -1;
  for (let i = buffer.length - 22; i >= searchStart; i--) {
    if (buffer.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) {
    throw new DocumentValidationError(
      `Le contenu du fichier ${label} ne correspond pas à un document Word (.docx) valide.`
    );
  }
  const totalEntries = buffer.readUInt16LE(eocd + 10);
  if (totalEntries > MAX_DOCX_ENTRIES) {
    throw new DocumentValidationError(
      `Le fichier ${label} contient trop d'éléments internes et a été refusé par sécurité.`
    );
  }
  let offset = buffer.readUInt32LE(eocd + 16);
  let totalUncompressed = 0;
  for (let n = 0; n < totalEntries; n++) {
    if (offset + 46 > buffer.length || buffer.readUInt32LE(offset) !== 0x02014b50) break;
    const uncompressedSize = buffer.readUInt32LE(offset + 24);
    const nameLength = buffer.readUInt16LE(offset + 28);
    const extraLength = buffer.readUInt16LE(offset + 30);
    const commentLength = buffer.readUInt16LE(offset + 32);
    const name = buffer.subarray(offset + 46, offset + 46 + nameLength).toString('utf8');
    if (name.toLowerCase().includes('vbaproject')) {
      throw new DocumentValidationError(
        `Le fichier ${label} contient des macros et a été refusé par sécurité.`
      );
    }
    totalUncompressed += uncompressedSize;
    if (totalUncompressed > MAX_DOCX_UNCOMPRESSED_BYTES) {
      throw new DocumentValidationError(
        `Le fichier ${label} est anormalement volumineux une fois décompressé et a été refusé par sécurité.`
      );
    }
    offset += 46 + nameLength + extraLength + commentLength;
  }
}

function normalizeExtractedText(raw: string): string {
  return raw
    .replace(/\u0000/g, '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export class DocumentValidationError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = 'DocumentValidationError';
    this.statusCode = statusCode;
  }
}

export async function validateAndExtractDocument(
  file: Express.Multer.File,
  label: string
): Promise<ParsedDocument> {
  if (!file || !file.buffer || file.buffer.length === 0) {
    throw new DocumentValidationError(`Le fichier ${label} est vide ou invalide.`);
  }

  if (file.size > MAX_FILE_SIZE_BYTES || file.buffer.length > MAX_FILE_SIZE_BYTES) {
    throw new DocumentValidationError(
      `Le fichier ${label} dépasse la taille maximale autorisée de 5 Mo.`,
      413
    );
  }

  const ext = getExtension(file.originalname || '');
  let detectedType = ALLOWED_EXTENSIONS.get(ext);

  // Si l'extension est absente, on se base sur les octets magiques
  if (!detectedType) {
    if (hasPdfMagicBytes(file.buffer)) {
      detectedType = 'pdf';
    } else if (hasZipMagicBytes(file.buffer) && ext === '.docx') {
      detectedType = 'docx';
    }
  }

  if (!detectedType) {
    throw new DocumentValidationError(
      `Format non pris en charge pour ${label}. Veuillez importer un fichier PDF ou DOCX.`
    );
  }

  // Vérification des octets magiques (signature réelle du fichier)
  const isPdfSignature = hasPdfMagicBytes(file.buffer);
  const isZipSignature = hasZipMagicBytes(file.buffer);

  if (detectedType === 'pdf' && !isPdfSignature) {
    throw new DocumentValidationError(
      `Le contenu du fichier ${label} ne correspond pas à un PDF valide.`
    );
  }

  if (detectedType === 'docx' && !isZipSignature) {
    throw new DocumentValidationError(
      `Le contenu du fichier ${label} ne correspond pas à un document Word (.docx) valide.`
    );
  }

  if (detectedType === 'docx') {
    inspectDocxArchive(file.buffer, label);
  }

  // Vérification souple du MIME (certains navigateurs envoient un MIME générique)
  const mime = (file.mimetype || '').toLowerCase().trim();
  if (mime && !ALLOWED_MIMES[detectedType].includes(mime)) {
    console.warn(
      `[LettMotes] MIME inhabituel (${mime}) accepté grâce à la signature réelle ${detectedType.toUpperCase()} pour ${label}.`
    );
  }

  let extracted = '';
  let extractionFailed = false;
  try {
    if (detectedType === 'pdf') {
      const uint8 = new Uint8Array(
        file.buffer.buffer,
        file.buffer.byteOffset,
        file.buffer.byteLength
      );
      const result = await extractText(uint8, { mergePages: true });
      extracted = Array.isArray(result.text) ? result.text.join('\n\n') : String(result.text ?? '');
    } else {
      const result = await mammoth.extractRawText({ buffer: file.buffer });
      extracted = String(result.value ?? '');
    }
  } catch (err) {
    console.warn(`[LettMotes] Extraction texte échouée pour ${label}:`, err);
    extractionFailed = true;
  }

  const cleaned = normalizeExtractedText(extracted);

  // Pour un PDF scanné (image) ou un encodage PDF exotique, utiliser la lecture multimodale Gemini
  if (detectedType === 'pdf' && (extractionFailed || cleaned.length < 40)) {
    return {
      fileType: 'pdf',
      text: cleaned.slice(0, MAX_EXTRACTED_CHARS),
      pdfBase64Fallback: file.buffer.toString('base64'),
    };
  }

  if (extractionFailed) {
    throw new DocumentValidationError(
      `Impossible de lire le texte du fichier ${label}. Vérifiez qu'il n'est pas protégé par mot de passe ni corrompu.`
    );
  }

  if (cleaned.length < 25) {
    throw new DocumentValidationError(
      `Très peu de texte a été détecté dans ${label}. Vérifiez que le document contient bien du texte.`
    );
  }

  return {
    fileType: detectedType,
    text: cleaned.slice(0, MAX_EXTRACTED_CHARS),
  };
}
