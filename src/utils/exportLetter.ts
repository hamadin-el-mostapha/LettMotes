import {
  AlignmentType,
  BorderStyle,
  Document,
  Packer,
  Paragraph,
  TextRun,
} from 'docx';
import { jsPDF } from 'jspdf';
import type { CoverLetterData, LetterFont } from '../types/letter.ts';

function slugifyFilename(value: string, fallback: string): string {
  const cleaned = value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 36);
  return cleaned || fallback;
}

function buildFilename(letter: CoverLetterData, ext: 'pdf' | 'docx'): string {
  const company = slugifyFilename(letter.recipient.companyName, 'Entreprise');
  const candidate = slugifyFilename(letter.sender.fullName, 'Candidat');
  return `Lettre_Motivation_${company}_${candidate}.${ext}`;
}

export function formatLetterPlainText(letter: CoverLetterData): string {
  const parts = [
    [
      letter.sender.fullName,
      letter.sender.address,
      letter.sender.phone,
      letter.sender.email,
    ]
      .filter(Boolean)
      .join('\n'),
    [
      letter.recipient.companyName,
      letter.recipient.contactOrDepartment,
      letter.recipient.address,
    ]
      .filter(Boolean)
      .join('\n'),
    letter.dateAndPlace,
    letter.subject.toLowerCase().startsWith('objet')
      ? letter.subject
      : `Objet : ${letter.subject}`,
    letter.salutation,
    letter.introduction,
    ...letter.bodyParagraphs.filter((p) => p.trim().length > 0),
    letter.conclusion,
    letter.closingFormula,
    letter.signature,
  ];
  return parts.filter((section) => section && section.trim().length > 0).join('\n\n');
}

export function exportLetterToPdf(letter: CoverLetterData, font: LetterFont = 'serif'): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const marginX = 22;
  const marginTop = 22;
  const marginBottom = 22;
  const contentWidth = pageWidth - marginX * 2;
  const pdfFont = font === 'serif' ? 'times' : 'helvetica';

  let y = marginTop;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageHeight - marginBottom) {
      doc.addPage();
      y = marginTop;
    }
  };

  // 1. Coordonnées de l'expéditeur (gauche)
  doc.setFont(pdfFont, 'bold');
  doc.setFontSize(12.5);
  doc.setTextColor(23, 37, 84); // #172554
  doc.text(letter.sender.fullName || '', marginX, y);
  y += 5.6;

  doc.setFont(pdfFont, 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  const senderLines = [letter.sender.address, letter.sender.phone, letter.sender.email].filter(
    (line) => line && line.trim().length > 0
  );
  for (const line of senderLines) {
    const wrapped = doc.splitTextToSize(line, 92) as string[];
    doc.text(wrapped, marginX, y);
    y += wrapped.length * 4.4;
  }

  // 2. Coordonnées du destinataire (droite, sous un léger décalage)
  const recipientX = pageWidth - marginX;
  const recipientYStart = marginTop + 14;
  let recY = recipientYStart;

  doc.setFont(pdfFont, 'bold');
  doc.setFontSize(10);
  doc.setTextColor(23, 37, 84);
  const companyLines = doc.splitTextToSize(letter.recipient.companyName || '', 82) as string[];
  doc.text(companyLines, recipientX, recY, { align: 'right' });
  recY += companyLines.length * 4.6;

  doc.setFont(pdfFont, 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  const recDetails = [letter.recipient.contactOrDepartment, letter.recipient.address].filter(
    (line) => line && line.trim().length > 0
  );
  for (const line of recDetails) {
    const wrapped = doc.splitTextToSize(line, 82) as string[];
    doc.text(wrapped, recipientX, recY, { align: 'right' });
    recY += wrapped.length * 4.4;
  }

  y = Math.max(y, recY) + 10;

  // 3. Date et lieu (droite)
  doc.setFont(pdfFont, 'normal');
  doc.setFontSize(10);
  doc.setTextColor(51, 65, 85);
  doc.text(letter.dateAndPlace || '', recipientX, y, { align: 'right' });
  y += 10;

  // Ligne de séparation discrète bleue
  doc.setDrawColor(219, 234, 254); // #DBEAFE
  doc.setLineWidth(0.5);
  doc.line(marginX, y - 4, pageWidth - marginX, y - 4);

  // 4. Objet
  const subjectText = letter.subject.toLowerCase().startsWith('objet')
    ? letter.subject
    : `Objet : ${letter.subject}`;
  doc.setFont(pdfFont, 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(23, 37, 84);
  const subjectLines = doc.splitTextToSize(subjectText, contentWidth) as string[];
  ensureSpace(subjectLines.length * 5.2 + 8);
  doc.text(subjectLines, marginX, y);
  y += subjectLines.length * 5.2 + 8;

  // 5. Formule d'appel
  doc.setFont(pdfFont, 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(15, 23, 42);
  ensureSpace(10);
  doc.text(letter.salutation || 'Madame, Monsieur,', marginX, y);
  y += 8;

  // 6-8. Paragraphes (introduction, développement, conclusion)
  const paragraphs = [
    letter.introduction,
    ...letter.bodyParagraphs.filter((p) => p.trim().length > 0),
    letter.conclusion,
  ].filter((p) => p && p.trim().length > 0);

  const lineHeight = 5.4;
  for (const para of paragraphs) {
    const lines = doc.splitTextToSize(para.trim(), contentWidth) as string[];
    const blockHeight = lines.length * lineHeight;
    ensureSpace(Math.min(blockHeight, lineHeight * 3));
    for (const line of lines) {
      ensureSpace(lineHeight + 2);
      doc.text(line, marginX, y);
      y += lineHeight;
    }
    y += 4.2;
  }

  // 9. Formule de politesse
  if (letter.closingFormula?.trim()) {
    const closingLines = doc.splitTextToSize(letter.closingFormula.trim(), contentWidth) as string[];
    ensureSpace(closingLines.length * lineHeight + 16);
    for (const line of closingLines) {
      doc.text(line, marginX, y);
      y += lineHeight;
    }
    y += 10;
  }

  // 10. Signature
  ensureSpace(14);
  doc.setFont(pdfFont, 'bold');
  doc.setFontSize(11);
  doc.setTextColor(23, 37, 84);
  doc.text(letter.signature || letter.sender.fullName || '', pageWidth - marginX, y, {
    align: 'right',
  });

  doc.save(buildFilename(letter, 'pdf'));
}

export async function exportLetterToDocx(
  letter: CoverLetterData,
  font: LetterFont = 'serif'
): Promise<void> {
  const docxFont = font === 'serif' ? 'Georgia' : 'Calibri';
  const subjectText = letter.subject.toLowerCase().startsWith('objet')
    ? letter.subject
    : `Objet : ${letter.subject}`;

  const bodyParagraphs = [
    letter.introduction,
    ...letter.bodyParagraphs.filter((p) => p.trim().length > 0),
    letter.conclusion,
  ].filter((p) => p && p.trim().length > 0);

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: {
              width: 11906, // A4 width (twips)
              height: 16838, // A4 height (twips)
            },
            margin: {
              top: 1247, // 22mm
              right: 1247,
              bottom: 1247,
              left: 1247,
            },
          },
        },
        children: [
          // Expéditeur
          new Paragraph({
            spacing: { after: 60 },
            children: [
              new TextRun({
                text: letter.sender.fullName,
                bold: true,
                size: 26,
                font: docxFont,
                color: '172554',
              }),
            ],
          }),
          ...[letter.sender.address, letter.sender.phone, letter.sender.email]
            .filter((line) => line && line.trim().length > 0)
            .map(
              (line) =>
                new Paragraph({
                  spacing: { after: 40 },
                  children: [
                    new TextRun({
                      text: line,
                      size: 20,
                      font: docxFont,
                      color: '475569',
                    }),
                  ],
                })
            ),

          // Destinataire
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            spacing: { before: 220, after: 50 },
            children: [
              new TextRun({
                text: letter.recipient.companyName,
                bold: true,
                size: 21,
                font: docxFont,
                color: '172554',
              }),
            ],
          }),
          ...[letter.recipient.contactOrDepartment, letter.recipient.address]
            .filter((line) => line && line.trim().length > 0)
            .map(
              (line) =>
                new Paragraph({
                  alignment: AlignmentType.RIGHT,
                  spacing: { after: 40 },
                  children: [
                    new TextRun({
                      text: line,
                      size: 20,
                      font: docxFont,
                      color: '475569',
                    }),
                  ],
                })
            ),

          // Date et lieu
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            spacing: { before: 240, after: 200 },
            border: {
              bottom: {
                color: 'DBEAFE',
                space: 8,
                style: BorderStyle.SINGLE,
                size: 8,
              },
            },
            children: [
              new TextRun({
                text: letter.dateAndPlace,
                size: 20,
                font: docxFont,
                color: '334155',
              }),
            ],
          }),

          // Objet
          new Paragraph({
            spacing: { before: 240, after: 260 },
            children: [
              new TextRun({
                text: subjectText,
                bold: true,
                size: 22,
                font: docxFont,
                color: '172554',
              }),
            ],
          }),

          // Formule d'appel
          new Paragraph({
            spacing: { after: 200 },
            children: [
              new TextRun({
                text: letter.salutation,
                size: 21,
                font: docxFont,
                color: '0F172A',
              }),
            ],
          }),

          // Corps
          ...bodyParagraphs.map(
            (text) =>
              new Paragraph({
                alignment: AlignmentType.JUSTIFIED,
                spacing: { after: 180, line: 310 },
                children: [
                  new TextRun({
                    text: text.trim(),
                    size: 21,
                    font: docxFont,
                    color: '0F172A',
                  }),
                ],
              })
          ),

          // Formule de politesse
          new Paragraph({
            alignment: AlignmentType.JUSTIFIED,
            spacing: { before: 80, after: 420, line: 310 },
            children: [
              new TextRun({
                text: letter.closingFormula,
                size: 21,
                font: docxFont,
                color: '0F172A',
              }),
            ],
          }),

          // Signature
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            children: [
              new TextRun({
                text: letter.signature || letter.sender.fullName,
                bold: true,
                size: 22,
                font: docxFont,
                color: '172554',
              }),
            ],
          }),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = buildFilename(letter, 'docx');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
