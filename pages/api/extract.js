import formidable from 'formidable';
import fs from 'fs';
import path from 'path';

export const config = {
  api: { bodyParser: false },
};

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const form = formidable({ maxFileSize: 50 * 1024 * 1024 }); // 50MB max

    const [, files] = await form.parse(req);
    const pdfFile = files.pdf?.[0];

    if (!pdfFile) return res.status(400).json({ error: 'Aucun fichier PDF reçu' });

    // Lire le PDF en buffer
    const buffer = fs.readFileSync(pdfFile.filepath);

    // Extraire le texte avec pdf-parse
    const pdfParse = (await import('pdf-parse')).default;
    const data = await pdfParse(buffer);

    const text = data.text;

    if (!text || text.trim().length < 50) {
      return res.status(400).json({ error: 'Impossible d\'extraire le texte de ce PDF. Le fichier est peut-être scanné ou protégé.' });
    }

    // Nettoyer le fichier temporaire
    fs.unlinkSync(pdfFile.filepath);

    // Limiter à 80 000 caractères pour l'API Claude (context window)
    const truncated = text.slice(0, 80000);

    return res.status(200).json({ text: truncated, pages: data.numpages });

  } catch (err) {
    console.error('[extract]', err);
    return res.status(500).json({ error: 'Erreur lors de l\'extraction du PDF : ' + err.message });
  }
}
