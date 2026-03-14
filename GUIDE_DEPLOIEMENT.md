# 🎓 Momo AI — Guide de déploiement complet

## Architecture du projet

```
momo-ai/
├── pages/
│   ├── _app.js              → Point d'entrée Next.js
│   ├── index.js             → Interface principale
│   └── api/
│       ├── extract.js       → Extraction texte du PDF
│       ├── generate-fiche.js → Génération fiche via Claude
│       ├── generate-quiz.js  → Génération quiz via Claude
│       └── generate-pdf.js  → Création du PDF téléchargeable
├── styles/
│   └── globals.css          → Styles globaux + animations
├── public/
│   └── manifest.json        → Config PWA (installable sur mobile)
├── .env.local.example       → Template clé API
├── .gitignore
├── next.config.js
├── tailwind.config.js
├── postcss.config.js
└── package.json
```

---

## Étape 1 — Prérequis

- **Node.js** v18+ → https://nodejs.org
- **Git** → https://git-scm.com
- Compte **GitHub** gratuit → https://github.com
- Compte **Vercel** gratuit → https://vercel.com (connexion avec GitHub)
- Clé API **Anthropic** → https://console.anthropic.com

---

## Étape 2 — Installation locale

```bash
# 1. Aller dans le dossier
cd momo-ai

# 2. Installer les dépendances
npm install

# 3. Créer le fichier de config local
cp .env.local.example .env.local
```

Ouvre `.env.local` et remplace `sk-ant-XXXX...` par ta vraie clé API Anthropic :
```
ANTHROPIC_API_KEY=sk-ant-api03-TAVRAIECLE...
```

```bash
# 4. Lancer en local
npm run dev
```

Ouvre → http://localhost:3000 ✅

---

## Étape 3 — Pousser sur GitHub

```bash
# Dans le dossier momo-ai
git init
git add .
git commit -m "🚀 Momo AI - Initial commit"

# Créer un repo sur GitHub (github.com → New repository)
# Puis :
git remote add origin https://github.com/TON_USERNAME/momo-ai.git
git branch -M main
git push -u origin main
```

⚠️ **Important** : le fichier `.env.local` est dans `.gitignore` → ta clé API ne sera jamais exposée sur GitHub.

---

## Étape 4 — Déploiement sur Vercel (gratuit)

1. Va sur https://vercel.com → **Sign in with GitHub**
2. Clique sur **"Add New Project"**
3. Sélectionne ton repo `momo-ai`
4. Vercel détecte automatiquement Next.js ✅
5. **AVANT de déployer** → section **"Environment Variables"** :
   - Name : `ANTHROPIC_API_KEY`
   - Value : `sk-ant-api03-TAVRAIECLE...`
   - Clique **Add**
6. Clique **Deploy** 🚀

En 2-3 minutes, ton app est en ligne sur une URL du type :
```
https://momo-ai-xyz.vercel.app
```

---

## Étape 5 — Installer l'app sur mobile (PWA)

### Sur iPhone (Safari)
1. Ouvre l'URL Vercel dans **Safari**
2. Tape sur le bouton **Partager** (carré avec flèche)
3. Sélectionne **"Sur l'écran d'accueil"**
4. Nomme-la "Momo AI" → **Ajouter**

### Sur Android (Chrome)
1. Ouvre l'URL dans **Chrome**
2. Menu ⋮ → **"Ajouter à l'écran d'accueil"**
3. Confirme → l'app apparaît comme une vraie app

L'app se lance en plein écran, sans barre d'adresse, exactement comme une app native. ✅

---

## Comment ça fonctionne techniquement

```
[Utilisateur]
     │
     ▼
[Upload PDF]
     │
     ▼
[API /extract] ─── pdf-parse ──► Texte brut
     │
     ▼
[API /generate-fiche] ─── Claude claude-opus-4-5 ──► JSON structuré
     │
     ▼
[API /generate-quiz] ──── Claude claude-opus-4-5 ──► JSON QCM
     │
     ▼
[API /generate-pdf] ──── pdfmake ──► PDF avec style SECK
     │
     ▼
[Aperçu + Téléchargement]
```

---

## Mises à jour futures

Pour mettre à jour l'app :
```bash
# Modifier les fichiers
git add .
git commit -m "✨ Description de la mise à jour"
git push
```
Vercel redéploie automatiquement en 1-2 minutes. ✅

---

## Coûts estimés

| Service | Coût |
|---------|------|
| Vercel | **Gratuit** (plan Hobby) |
| GitHub | **Gratuit** |
| Anthropic API | ~0,002€ par fiche générée |

Pour une utilisation personnelle de 50 fiches/mois → **~0,10€/mois** en API. 

---

## Dépannage

**Erreur "API Key invalid"** → Vérifie la variable d'environnement sur Vercel (Settings → Environment Variables)

**PDF non lisible** → Le PDF est peut-être scanné (image). Utilise un PDF avec texte sélectionnable.

**Génération lente** → Normal pour les gros cours (30-50 pages). Attendre 30-45 secondes.

**Erreur 413 (fichier trop grand)** → Max 50MB. Compresse le PDF avant upload.
