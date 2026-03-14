import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `Tu es un assistant expert en pédagogie universitaire. Tu génères des fiches de révision structurées et professionnelles en JSON.

Ta fiche suit EXACTEMENT cette structure JSON :

{
  "title": "TITRE DU COURS EN MAJUSCULES",
  "subtitle": "Sous-titre descriptif du cours",
  "sections": [
    {
      "title": "I. Définitions fondamentales",
      "subsections": [
        {
          "title": "1.1 Titre de la sous-section",
          "blocks": [
            { "type": "text", "content": "Texte explicatif clair et concis." },
            { "type": "definition", "content": "Définition précise du concept." },
            { "type": "list", "items": ["Point 1", "Point 2", "Point 3"] },
            { "type": "astuce", "content": "Conseil ou mnémotechnique utile." },
            { "type": "attention", "content": "Piège ou erreur fréquente à éviter." },
            { "type": "exemple", "content": "Exemple concret illustrant le concept." },
            { "type": "table", "headers": ["Col1", "Col2", "Col3"], "rows": [["val1", "val2", "val3"], ["val4", "val5", "val6"]] }
          ]
        }
      ]
    }
  ]
}

RÈGLES IMPORTANTES :
- Génère entre 3 et 6 sections principales (I, II, III, IV...)
- Chaque section a 2 à 4 sous-sections
- Adapte la longueur au contenu du cours (plus le cours est long, plus la fiche est détaillée)
- Utilise des blocs "definition", "astuce", "attention", "exemple" pour mettre en valeur les éléments clés
- Inclus au moins 1 tableau comparatif par fiche
- Utilise les listes ("list") pour les énumérations
- Sois précis, pédagogique, et fidèle au contenu du cours
- Réponds UNIQUEMENT en JSON valide, sans aucun texte avant ou après, sans balises markdown
`;

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { text, filename } = req.body;
  if (!text) return res.status(400).json({ error: 'Texte manquant' });

  try {
    const message = await client.messages.create({
      model: 'claude-opus-4-5',
      max_tokens: 8000,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: `Voici le contenu du cours "${filename || 'cours'}" à transformer en fiche de révision structurée :\n\n${text}`,
        },
      ],
    });

    const raw = message.content[0].text.trim();

    // Parser le JSON
    let fiche;
    try {
      // Nettoyer les éventuels backticks markdown
      const cleaned = raw.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      fiche = JSON.parse(cleaned);
    } catch {
      return res.status(500).json({ error: 'La réponse de Claude n\'est pas un JSON valide. Réessaie.' });
    }

    return res.status(200).json({ fiche });

  } catch (err) {
    console.error('[generate-fiche]', err);
    return res.status(500).json({ error: 'Erreur lors de la génération : ' + err.message });
  }
}
