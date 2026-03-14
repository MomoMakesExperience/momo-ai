import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `Tu es un expert en pédagogie. Tu génères des quiz QCM de qualité universitaire en JSON.

Format JSON strict :

[
  {
    "question": "Question claire et précise ?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correct": 0,
    "explanation": "Explication courte de la bonne réponse."
  }
]

RÈGLES :
- Génère entre 8 et 12 questions selon la richesse du cours
- "correct" est l'INDEX (0,1,2,3) de la bonne réponse dans "options"
- Questions variées : définitions, applications, comparaisons, pièges
- 4 options par question, 1 seule bonne réponse
- Explication courte et pédagogique (1-2 phrases)
- Réponds UNIQUEMENT en JSON valide, sans aucun texte avant ou après, sans balises markdown
`;

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { text } = req.body;
  if (!text) return res.status(400).json({ error: 'Texte manquant' });

  try {
    const message = await client.messages.create({
      model: 'claude-opus-4-5',
      max_tokens: 3000,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: `Génère un quiz QCM à partir de ce cours :\n\n${text.slice(0, 40000)}`,
        },
      ],
    });

    const raw = message.content[0].text.trim();

    let quiz;
    try {
      const cleaned = raw.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      quiz = JSON.parse(cleaned);
    } catch {
      return res.status(500).json({ error: 'La réponse du quiz n\'est pas un JSON valide.' });
    }

    return res.status(200).json({ quiz });

  } catch (err) {
    console.error('[generate-quiz]', err);
    return res.status(500).json({ error: 'Erreur lors de la génération du quiz : ' + err.message });
  }
}
