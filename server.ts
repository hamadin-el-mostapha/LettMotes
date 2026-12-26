import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import fs from 'fs';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  DocumentValidationError,
  MAX_EXTRACTED_CHARS,
  MAX_FILE_SIZE_BYTES,
  validateAndExtractDocument,
} from './server/documentParser.ts';
import {
  AiServiceError,
  generateCoverLetterWithGemini,
  analyzeCompatibilityWithGemini,
} from './server/geminiService.ts';
import type { WritingTone } from './src/types/letter.ts';



const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Rate limiter en mémoire : 15 requêtes IA / 10 minutes et 40 / jour par IP.
// Protège le quota Gemini contre les abus (chaque analyse/génération coûte un appel IA).
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 15;
const DAILY_WINDOW_MS = 24 * 60 * 60 * 1000;
const DAILY_MAX_REQUESTS = 40;
const rateBuckets = new Map<string, number[]>();

// Retourne 0 si la requête est autorisée, sinon le nombre de secondes à attendre.
function checkRateLimit(ip: string): number {
  const now = Date.now();
  const timestamps = (rateBuckets.get(ip) || []).filter(
    (ts) => now - ts < DAILY_WINDOW_MS
  );

  const recent = timestamps.filter((ts) => now - ts < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX_REQUESTS) {
    rateBuckets.set(ip, timestamps);
    return Math.ceil((RATE_WINDOW_MS - (now - recent[0])) / 1000);
  }

  if (timestamps.length >= DAILY_MAX_REQUESTS) {
    rateBuckets.set(ip, timestamps);
    return Math.ceil((DAILY_WINDOW_MS - (now - timestamps[0])) / 1000);
  }

  timestamps.push(now);
  rateBuckets.set(ip, timestamps);
  return 0;
}

setInterval(() => {
  const now = Date.now();
  for (const [ip, timestamps] of rateBuckets.entries()) {
    const active = timestamps.filter((ts) => now - ts < DAILY_WINDOW_MS);
    if (active.length === 0) {
      rateBuckets.delete(ip);
    } else {
      rateBuckets.set(ip, active);
    }
  }
}, 5 * 60 * 1000).unref();

// Stockage strictement en mémoire : aucun CV n'est écrit sur le disque
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 2,
    fields: 10,
    fieldSize: 60 * 1024,
  },
});

const VALID_TONES = new Set<WritingTone>(['classique', 'dynamique', 'executif']);

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(express.json({ limit: '100kb' }));

// En-têtes de sécurité sur toutes les réponses de l'API
app.use('/api', (_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Cache-Control', 'no-store');
  next();
});

// Empêche d'autres sites d'appeler l'API depuis le navigateur de leurs visiteurs
// (protection du quota Gemini). Les navigateurs envoient toujours Origin sur un POST.
const ALLOWED_ORIGIN_HOSTS = new Set(['lettmotes.vercel.app']);
app.use('/api', (req: Request, res: Response, next: NextFunction) => {
  if (req.method !== 'POST') {
    next();
    return;
  }
  const origin = req.headers.origin;
  if (!origin) {
    next();
    return;
  }
  let originHost = '';
  try {
    originHost = new URL(origin).host;
  } catch {
    res.status(403).json({ error: 'Origine de requête non autorisée.' });
    return;
  }
  const isLocal =
    originHost.startsWith('localhost') || originHost.startsWith('127.0.0.1');
  if (isLocal || originHost === req.headers.host || ALLOWED_ORIGIN_HOSTS.has(originHost)) {
    next();
    return;
  }
  res.status(403).json({ error: 'Origine de requête non autorisée.' });
});

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok' });
});


app.post(
  '/api/analyze-compatibility',
  (req: Request, res: Response, next: NextFunction) => {
    upload.fields([
      { name: 'cv', maxCount: 1 },
      { name: 'jobOfferFile', maxCount: 1 },
    ])(req, res, (err: unknown) => {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          res.status(413).json({
            error: 'Le fichier dépasse la taille maximale autorisée de 5 Mo.',
          });
          return;
        }

        res.status(400).json({
          error: 'Erreur lors de la réception des fichiers.',
        });
        return;
      }

      if (err) {
        res.status(400).json({
          error: "Impossible de traiter votre requête d'envoi de fichier.",
        });
        return;
      }

      next();
    });
  },
  async (req: Request, res: Response) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';

    const retryAfter = checkRateLimit(clientIp);
    if (retryAfter > 0) {
      res.setHeader('Retry-After', String(retryAfter));
      res.status(429).json({
        error: 'Limite temporaire atteinte. Veuillez patienter avant de réessayer.',
      });
      return;
    }

    try {
      const files = req.files as
        | Record<string, Express.Multer.File[]>
        | undefined;

      const cvFile = files?.cv?.[0];
      const jobOfferFile = files?.jobOfferFile?.[0];

      if (!cvFile) {
        res.status(400).json({
          error: 'Veuillez importer votre CV au format PDF ou DOCX.',
        });
        return;
      }

      const rawJobOfferText =
        typeof req.body?.jobOfferText === 'string'
          ? req.body.jobOfferText.trim()
          : '';

      if (!jobOfferFile && rawJobOfferText.length < 40) {
        res.status(400).json({
          error: "Veuillez fournir une offre d'emploi d'au moins 40 caractères.",
        });
        return;
      }

      const cvDocument = await validateAndExtractDocument(cvFile, 'CV');

      let jobOfferText = rawJobOfferText;
      let jobOfferPdfFallback: string | undefined;

      if (jobOfferFile) {
        const extractedOffer = await validateAndExtractDocument(
          jobOfferFile,
          "d'offre d'emploi"
        );

        if (extractedOffer.pdfBase64Fallback) {
          jobOfferPdfFallback = extractedOffer.pdfBase64Fallback;
        }

        jobOfferText = [
          extractedOffer.text,
          rawJobOfferText,
        ]
          .filter((s) => s && s.trim().length > 0)
          .join('\n\n');
      }

      jobOfferText = jobOfferText.slice(0, MAX_EXTRACTED_CHARS);

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 50000);

      try {
        const result = await Promise.race([
          analyzeCompatibilityWithGemini({
            cvDocument,
            jobOfferText,
            jobOfferPdfFallback,
          }),
          new Promise<never>((_, reject) => {
            controller.signal.addEventListener('abort', () => {
              reject(
                new AiServiceError(
                  "Le délai d'analyse a expiré. Veuillez réessayer.",
                  504
                )
              );
            });
          }),
        ]);

        res.json({ analysis: result });
      } finally {
        clearTimeout(timeoutId);
      }
    } catch (error) {
      if (error instanceof DocumentValidationError) {
        res.status(error.statusCode).json({ error: error.message });
        return;
      }

      if (error instanceof AiServiceError) {
        res.status(error.statusCode).json({ error: error.message });
        return;
      }

      console.error('[LettMotes Compatibility API Error]', error);

      res.status(500).json({
        error: "Une erreur inattendue est survenue lors de l'analyse.",
      });
    }
  }
);


app.post(
  '/api/generate-letter',
  (req: Request, res: Response, next: NextFunction) => {
    upload.fields([
      { name: 'cv', maxCount: 1 },
      { name: 'jobOfferFile', maxCount: 1 },
    ])(req, res, (err: unknown) => {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          res.status(413).json({
            error: 'Le fichier importé dépasse la taille maximale autorisée de 5 Mo.',
          });
          return;
        }
        res.status(400).json({
          error: 'Erreur lors de la réception des fichiers. Veuillez vérifier vos documents.',
        });
        return;
      }
      if (err) {
        res.status(400).json({
          error: "Impossible de traiter votre requête d'envoi de fichier.",
        });
        return;
      }
      next();
    });
  },
  async (req: Request, res: Response) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    const retryAfter = checkRateLimit(clientIp);
    if (retryAfter > 0) {
      res.setHeader('Retry-After', String(retryAfter));
      res.status(429).json({
        error:
          'Vous avez atteint la limite temporaire de générations. Merci de patienter quelques minutes avant de réessayer.',
      });
      return;
    }

    try {
      const files = req.files as Record<string, Express.Multer.File[]> | undefined;
      const cvFile = files?.cv?.[0];
      const jobOfferFile = files?.jobOfferFile?.[0];

      if (!cvFile) {
        res.status(400).json({
          error: 'Veuillez importer votre CV au format PDF ou DOCX.',
        });
        return;
      }

      const rawJobOfferText =
        typeof req.body?.jobOfferText === 'string' ? req.body.jobOfferText.trim() : '';
      const rawTone = typeof req.body?.tone === 'string' ? req.body.tone.trim() : 'classique';
      const tone: WritingTone = VALID_TONES.has(rawTone as WritingTone)
        ? (rawTone as WritingTone)
        : 'classique';
      const regenerationNote =
        typeof req.body?.regenerationNote === 'string'
          ? req.body.regenerationNote.trim().slice(0, 400)
          : undefined;

      if (!jobOfferFile && rawJobOfferText.length < 40) {
        res.status(400).json({
          error:
            "Veuillez coller le texte complet de l'offre d'emploi (au moins 40 caractères) ou importer le document de l'offre.",
        });
        return;
      }
      const rawConfirmedSkills = req.body?.confirmedSkills;
let confirmedSkills: string[] = [];

if (typeof rawConfirmedSkills === 'string') {
  try {
    const parsedSkills: unknown = JSON.parse(rawConfirmedSkills);

    if (Array.isArray(parsedSkills)) {
      confirmedSkills = [
        ...new Set(
          parsedSkills
            .filter((skill): skill is string => typeof skill === 'string')
            .map((skill) => skill.trim())
            .filter((skill) => skill.length > 0 && skill.length <= 100)
        ),
      ].slice(0, 30);
    }
  } catch {
    confirmedSkills = [];
  }
}
      const cvDocument = await validateAndExtractDocument(cvFile, 'CV');

      let jobOfferText = rawJobOfferText;
      let jobOfferPdfFallback: string | undefined;

      if (jobOfferFile) {
        const extractedOffer = await validateAndExtractDocument(
          jobOfferFile,
          "d'offre d'emploi"
        );
        if (extractedOffer.pdfBase64Fallback) {
          jobOfferPdfFallback = extractedOffer.pdfBase64Fallback;
        }
        jobOfferText = [extractedOffer.text, rawJobOfferText]
          .filter((s) => s && s.trim().length > 0)
          .join('\n\n');
      }

      jobOfferText = jobOfferText.slice(0, MAX_EXTRACTED_CHARS);

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 50000);

      try {
        const result = await Promise.race([
          generateCoverLetterWithGemini({
            cvDocument,
            jobOfferText,
            jobOfferPdfFallback,
            tone,
            regenerationNote,
             confirmedSkills ,
          }),
          new Promise<never>((_, reject) => {
            controller.signal.addEventListener('abort', () => {
              reject(
                new AiServiceError(
                  "Le délai d'analyse a expiré. Veuillez réessayer avec des documents plus concis.",
                  504
                )
              );
            });
          }),
        ]);

        res.json(result);
      } finally {
        clearTimeout(timeoutId);
      }
    } catch (error) {
      if (error instanceof DocumentValidationError) {
        res.status(error.statusCode).json({ error: error.message });
        return;
      }
      if (error instanceof AiServiceError) {
        res.status(error.statusCode).json({ error: error.message });
        return;
      }
      console.error('[LettMotes API Error]', error);
      res.status(500).json({
        error: 'Une erreur inattendue est survenue lors du traitement de votre demande.',
      });
    }
  }
);

// Route inconnue sous /api
app.use('/api', (_req: Request, res: Response) => {
  res.status(404).json({ error: 'Point de terminaison introuvable.' });
});

// Gestionnaire JSON global pour toute erreur sur /api
app.use('/api', (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error('[LettMotes Unhandled API Error]', err);
  res.status(500).json({
    error: 'Une erreur serveur est survenue. Veuillez réessayer dans un instant.',
  });
});

async function startServer() {
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname);
    const publicDist = fs.existsSync(path.join(distDir, 'index.html'))
      ? distDir
      : path.resolve(process.cwd(), 'dist');

    app.use(express.static(publicDist));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(publicDist, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LettMotes server listening on http://localhost:${PORT}`);
  });
}

if (!process.env.VERCEL) {
  startServer().catch((err) => {
    console.error('Failed to start LettMotes server:', err);
    process.exit(1);
  });
}

export default app;