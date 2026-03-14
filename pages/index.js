import { useState, useRef, useCallback } from 'react';
import Head from 'next/head';

// ─── Icônes SVG inline ───────────────────────────────────────────────────────
const Icons = {
  Upload: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
    </svg>
  ),
  File: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/>
    </svg>
  ),
  Sparkles: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5z"/><path d="M5 3l.75 2.25L8 6l-2.25.75L5 9l-.75-2.25L2 6l2.25-.75z"/><path d="M19 15l.75 2.25L22 18l-2.25.75L19 21l-.75-2.25L16 18l2.25-.75z"/>
    </svg>
  ),
  Download: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
    </svg>
  ),
  Brain: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9.5 2A2.5 2.5 0 017 4.5v.5H5.5A2.5 2.5 0 003 7.5v0A2.5 2.5 0 005.5 10H6v1H5.5A2.5 2.5 0 003 13.5v0A2.5 2.5 0 005.5 16H7v.5A2.5 2.5 0 009.5 19h5a2.5 2.5 0 002.5-2.5V16h1.5a2.5 2.5 0 002.5-2.5v0a2.5 2.5 0 00-2.5-2.5H18v-1h.5a2.5 2.5 0 002.5-2.5v0A2.5 2.5 0 0018.5 5H17v-.5A2.5 2.5 0 0014.5 2h-5z"/>
    </svg>
  ),
  Check: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12"/>
    </svg>
  ),
  X: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
    </svg>
  ),
  Quiz: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>
    </svg>
  ),
  Eye: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
    </svg>
  ),
  Loader: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-spin">
      <line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="4.93" y1="4.93" x2="7.76" y2="7.76"/><line x1="16.24" y1="16.24" x2="19.07" y2="19.07"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/><line x1="4.93" y1="19.07" x2="7.76" y2="16.24"/><line x1="16.24" y1="7.76" x2="19.07" y2="4.93"/>
    </svg>
  ),
};

// ─── Étapes de progression ────────────────────────────────────────────────────
const STEPS = ['Upload', 'Extraction', 'Génération', 'Aperçu'];

// ─── Composant Step Indicator ─────────────────────────────────────────────────
function StepIndicator({ currentStep }) {
  return (
    <div className="flex items-center justify-center gap-0 mb-10">
      {STEPS.map((step, i) => {
        const done = i < currentStep;
        const active = i === currentStep;
        return (
          <div key={step} className="flex items-center">
            <div className="flex flex-col items-center">
              <div className={`
                w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all duration-500
                ${done ? 'bg-brand-cyan border-brand-cyan text-white' : ''}
                ${active ? 'bg-white border-brand-cyan text-brand-cyan shadow-lg shadow-cyan-100 scale-110' : ''}
                ${!done && !active ? 'bg-white border-gray-200 text-gray-400' : ''}
              `}>
                {done ? <span className="w-4 h-4"><Icons.Check /></span> : i + 1}
              </div>
              <span className={`text-xs mt-1.5 font-medium transition-colors duration-300 ${active ? 'text-brand-cyan' : done ? 'text-brand-cyan' : 'text-gray-400'}`}>
                {step}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`w-16 h-0.5 mb-5 mx-1 transition-all duration-700 ${done ? 'bg-brand-cyan' : 'bg-gray-200'}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Composant Quiz ───────────────────────────────────────────────────────────
function QuizSection({ quiz }) {
  const [answers, setAnswers] = useState({});
  const [revealed, setRevealed] = useState({});

  const handleAnswer = (qi, optionIdx) => {
    if (revealed[qi]) return;
    setAnswers(a => ({ ...a, [qi]: optionIdx }));
    setRevealed(r => ({ ...r, [qi]: true }));
  };

  const score = Object.entries(revealed).filter(([qi]) => answers[qi] === quiz[qi].correct).length;

  return (
    <div className="mt-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white" style={{ background: 'linear-gradient(135deg, #1A3A6B, #0070C0)' }}>
          <span className="w-5 h-5"><Icons.Quiz /></span>
        </div>
        <div>
          <h3 className="font-display text-lg font-bold text-gray-900">Quiz de révision</h3>
          <p className="text-sm text-gray-500">{quiz.length} questions · Score : {Object.keys(revealed).length > 0 ? `${score}/${Object.keys(revealed).length}` : '—'}</p>
        </div>
      </div>

      <div className="space-y-6">
        {quiz.map((q, qi) => (
          <div key={qi} className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm card-hover">
            <p className="font-semibold text-gray-900 mb-4">
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold text-white mr-2" style={{ background: 'var(--brand-cyan)' }}>{qi + 1}</span>
              {q.question}
            </p>
            <div className="space-y-2">
              {q.options.map((opt, oi) => {
                const isChosen = answers[qi] === oi;
                const isCorrect = q.correct === oi;
                const show = revealed[qi];
                let cls = 'quiz-option border-2 rounded-xl px-4 py-3 text-sm font-medium ';
                if (!show) cls += 'border-gray-200 text-gray-700 bg-gray-50';
                else if (isCorrect) cls += 'correct border-green-400 text-green-800 bg-green-50';
                else if (isChosen && !isCorrect) cls += 'wrong border-red-300 text-red-700 bg-red-50';
                else cls += 'border-gray-200 text-gray-400 bg-gray-50';

                return (
                  <div key={oi} className={cls} onClick={() => handleAnswer(qi, oi)}>
                    <span className="mr-2 font-bold">{String.fromCharCode(65 + oi)}.</span>
                    {opt}
                    {show && isCorrect && <span className="ml-2">✓</span>}
                    {show && isChosen && !isCorrect && <span className="ml-2">✗</span>}
                  </div>
                );
              })}
            </div>
            {revealed[qi] && q.explanation && (
              <div className="mt-3 p-3 rounded-xl text-sm text-gray-600 bg-blue-50 border border-blue-100">
                💡 {q.explanation}
              </div>
            )}
          </div>
        ))}
      </div>

      {Object.keys(revealed).length === quiz.length && (
        <div className="mt-6 p-5 rounded-2xl text-center" style={{ background: 'linear-gradient(135deg, #1A3A6B11, #0070C011)' }}>
          <p className="font-display text-2xl font-bold text-brand-blue">{score}/{quiz.length}</p>
          <p className="text-gray-600 mt-1">
            {score === quiz.length ? '🎉 Parfait ! Tu maîtrises le sujet.' :
             score >= quiz.length * 0.7 ? '👏 Très bon résultat !' :
             score >= quiz.length * 0.5 ? '📚 Encore un peu de révision !' :
             '💪 Continue à réviser, tu vas y arriver !'}
          </p>
        </div>
      )}
    </div>
  );
}

// ─── Composant Preview Fiche ──────────────────────────────────────────────────
function FichePreview({ fiche }) {
  const sections = fiche.sections || [];
  const colors = {
    definition: { bg: '#EAF4FB', border: '#0070C0', label: 'Définition' },
    astuce: { bg: '#FFF9E6', border: '#F4B942', label: 'Astuce' },
    attention: { bg: '#FDE9E9', border: '#C0392B', label: '⚠ Attention' },
    exemple: { bg: '#F0FBF0', border: '#27AE60', label: 'Exemple' },
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
      {/* Couverture */}
      <div className="p-8 text-center border-b-4" style={{ borderColor: '#7B1A1A' }}>
        <p className="text-xs font-mono text-gray-400 uppercase tracking-widest mb-3">Fiche de révision</p>
        <h2 className="font-display text-2xl font-extrabold uppercase tracking-wide" style={{ color: '#1A3A6B' }}>
          {fiche.title || 'Cours'}
        </h2>
        {fiche.subtitle && (
          <p className="mt-2 text-base italic" style={{ color: '#1A3A6B' }}>{fiche.subtitle}</p>
        )}
      </div>

      {/* Sections */}
      <div className="p-6 space-y-6">
        {sections.map((section, si) => (
          <div key={si}>
            {/* Section header */}
            <div className="rounded-xl px-5 py-3 mb-4" style={{ background: '#7B1A1A' }}>
              <span className="font-display font-bold text-white text-lg">{section.title}</span>
            </div>

            {section.subsections?.map((sub, ssi) => (
              <div key={ssi} className="mb-4 ml-2">
                <h4 className="font-bold text-base pb-1 mb-3 border-b-2" style={{ color: '#0070C0', borderColor: '#0070C0' }}>
                  {sub.title}
                </h4>

                <div className="space-y-3">
                  {sub.blocks?.map((block, bi) => {
                    if (block.type === 'text') {
                      return <p key={bi} className="text-sm text-gray-700 leading-relaxed">{block.content}</p>;
                    }
                    if (block.type === 'list') {
                      const PASTILLES = ['①','②','③','④','⑤','⑥','⑦','⑧','⑨','⑩'];
                      return (
                        <ul key={bi} className="space-y-1.5 ml-2">
                          {block.items.map((item, ii) => (
                            <li key={ii} className="flex gap-2 text-sm text-gray-700">
                              <span className="font-bold flex-shrink-0" style={{ color: '#0070C0' }}>{PASTILLES[ii] || '•'}</span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      );
                    }
                    if (['definition','astuce','attention','exemple'].includes(block.type)) {
                      const c = colors[block.type];
                      return (
                        <div key={bi} className="rounded-xl p-4 border-l-4" style={{ background: c.bg, borderColor: c.border }}>
                          <p className="font-bold text-xs mb-1" style={{ color: c.border }}>{c.label}</p>
                          <p className="text-sm text-gray-700">{block.content}</p>
                        </div>
                      );
                    }
                    if (block.type === 'table') {
                      return (
                        <div key={bi} className="overflow-x-auto rounded-xl border border-gray-200">
                          <table className="w-full text-sm">
                            <thead>
                              <tr style={{ background: '#D9D9D9' }}>
                                {block.headers.map((h, hi) => (
                                  <th key={hi} className="px-3 py-2 text-left font-bold text-gray-800">{h}</th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {block.rows.map((row, ri) => (
                                <tr key={ri} style={{ background: ri % 2 === 0 ? '#fff' : '#F2F2F2' }}>
                                  {row.map((cell, ci) => (
                                    <td key={ci} className="px-3 py-2 text-gray-700">{cell}</td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      );
                    }
                    return null;
                  })}
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Page principale ──────────────────────────────────────────────────────────
export default function Home() {
  const [step, setStep] = useState(0);
  const [file, setFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [progress, setProgress] = useState({ label: '', pct: 0 });
  const [result, setResult] = useState(null); // { fiche, quiz, pdfUrl }
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('fiche');
  const fileRef = useRef();

  // Drag & drop
  const onDrop = useCallback((e) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f?.type === 'application/pdf') setFile(f);
    else setError('Seuls les fichiers PDF sont acceptés.');
  }, []);

  const onFileChange = (e) => {
    const f = e.target.files[0];
    if (f?.type === 'application/pdf') { setFile(f); setError(''); }
    else setError('Seuls les fichiers PDF sont acceptés.');
  };

  // Lancer la génération
  const generate = async () => {
    if (!file) return;
    setError('');
    setResult(null);

    try {
      // Étape 1 : upload
      setStep(1);
      setProgress({ label: 'Extraction du texte PDF...', pct: 20 });

      const form = new FormData();
      form.append('pdf', file);

      const extractRes = await fetch('/api/extract', { method: 'POST', body: form });
      if (!extractRes.ok) throw new Error('Erreur lors de l\'extraction du PDF');
      const { text } = await extractRes.json();

      // Étape 2 : génération fiche
      setStep(2);
      setProgress({ label: 'Claude analyse votre cours...', pct: 45 });

      const ficheRes = await fetch('/api/generate-fiche', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, filename: file.name }),
      });
      if (!ficheRes.ok) throw new Error('Erreur lors de la génération de la fiche');
      const { fiche } = await ficheRes.json();

      setProgress({ label: 'Génération du quiz...', pct: 65 });

      // Étape 3 : génération quiz
      const quizRes = await fetch('/api/generate-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });
      if (!quizRes.ok) throw new Error('Erreur lors de la génération du quiz');
      const { quiz } = await quizRes.json();

      setProgress({ label: 'Création du PDF...', pct: 85 });

      // Étape 4 : génération PDF
      const pdfRes = await fetch('/api/generate-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fiche }),
      });
      if (!pdfRes.ok) throw new Error('Erreur lors de la création du PDF');
      const pdfBlob = await pdfRes.blob();
      const pdfUrl = URL.createObjectURL(pdfBlob);

      setProgress({ label: 'Terminé !', pct: 100 });
      setResult({ fiche, quiz, pdfUrl, filename: file.name.replace('.pdf', '') });
      setStep(3);

    } catch (err) {
      setError(err.message || 'Une erreur est survenue.');
      setStep(0);
      setProgress({ label: '', pct: 0 });
    }
  };

  const reset = () => {
    setStep(0);
    setFile(null);
    setResult(null);
    setError('');
    setProgress({ label: '', pct: 0 });
    setActiveTab('fiche');
  };

  return (
    <>
      <Head>
        <title>Momo AI — Fiches de révision intelligentes</title>
        <meta name="description" content="Transformez vos cours PDF en fiches de révision structurées avec Momo AI" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#1A3A6B" />
      </Head>

      <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, #F0F4FF 0%, #F8F9FC 50%, #EEF9F4 100%)' }}>

        {/* Header */}
        <header className="sticky top-0 z-50 backdrop-blur-md border-b border-white/60" style={{ background: 'rgba(255,255,255,0.85)' }}>
          <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center animate-float" style={{ background: 'linear-gradient(135deg, #1A3A6B, #0070C0)' }}>
                <span className="w-5 h-5 text-white"><Icons.Brain /></span>
              </div>
              <div>
                <span className="font-display text-lg font-extrabold" style={{ color: '#1A3A6B' }}>Momo AI</span>
                <span className="ml-2 text-xs px-2 py-0.5 rounded-full text-white font-medium" style={{ background: '#0070C0' }}>Beta</span>
              </div>
            </div>
            <p className="text-xs text-gray-500 font-medium hidden sm:block">Fiches de révision intelligentes · Style SECK</p>
          </div>
        </header>

        <main className="max-w-3xl mx-auto px-4 py-10">

          {/* Hero */}
          {step === 0 && (
            <div className="text-center mb-10 animate-slide-up">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-blue-200 bg-blue-50 text-blue-700 text-xs font-semibold mb-5">
                <span className="w-3.5 h-3.5"><Icons.Sparkles /></span>
                Propulsé par Claude · Anthropic
              </div>
              <h1 className="font-display text-4xl sm:text-5xl font-extrabold mb-4 leading-tight" style={{ color: '#1A3A6B' }}>
                Transforme ton cours<br />
                <span style={{ color: '#0070C0' }}>en fiche de révision</span>
              </h1>
              <p className="text-gray-500 text-lg max-w-lg mx-auto leading-relaxed">
                Upload un PDF · Claude l'analyse · Tu télécharges une fiche structurée + un quiz
              </p>
            </div>
          )}

          {/* Step indicator */}
          {step > 0 && <StepIndicator currentStep={step} />}

          {/* Zone d'upload */}
          {step === 0 && (
            <div className="animate-slide-up delay-200">
              <div
                className={`drop-zone rounded-3xl p-12 text-center cursor-pointer transition-all ${dragOver ? 'drag-over' : ''}`}
                style={{ background: 'white' }}
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={onDrop}
                onClick={() => fileRef.current.click()}
              >
                <input ref={fileRef} type="file" accept=".pdf" onChange={onFileChange} className="hidden" />

                {file ? (
                  <div>
                    <div className="w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #EAF4FB, #C8E6F8)' }}>
                      <span className="w-8 h-8" style={{ color: '#0070C0' }}><Icons.File /></span>
                    </div>
                    <p className="font-display font-bold text-lg text-gray-900 mb-1">{file.name}</p>
                    <p className="text-sm text-gray-400">{(file.size / 1024 / 1024).toFixed(2)} MB · PDF prêt</p>
                    <button
                      onClick={(e) => { e.stopPropagation(); setFile(null); }}
                      className="mt-3 text-xs text-red-400 hover:text-red-600 underline"
                    >
                      Changer de fichier
                    </button>
                  </div>
                ) : (
                  <div>
                    <div className="w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #F0F4FF, #E0ECFF)' }}>
                      <span className="w-8 h-8" style={{ color: '#1A3A6B' }}><Icons.Upload /></span>
                    </div>
                    <p className="font-display font-bold text-xl text-gray-800 mb-2">Dépose ton cours ici</p>
                    <p className="text-sm text-gray-400">ou clique pour parcourir · PDF uniquement</p>
                  </div>
                )}
              </div>

              {error && (
                <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm flex items-center gap-2">
                  <span className="w-4 h-4 flex-shrink-0"><Icons.X /></span>
                  {error}
                </div>
              )}

              {file && (
                <button
                  onClick={generate}
                  className="mt-5 w-full py-4 rounded-2xl font-display font-bold text-white text-lg shadow-xl transition-all hover:scale-[1.02] hover:shadow-2xl active:scale-[0.98]"
                  style={{ background: 'linear-gradient(135deg, #1A3A6B, #0070C0)' }}
                >
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-5 h-5"><Icons.Sparkles /></span>
                    Générer ma fiche de révision
                  </span>
                </button>
              )}

              {/* How it works */}
              <div className="mt-10 grid grid-cols-3 gap-4">
                {[
                  { icon: Icons.Upload, label: 'Upload PDF', desc: 'Ton cours en PDF', color: '#1A3A6B' },
                  { icon: Icons.Brain, label: 'Claude analyse', desc: 'IA de haut niveau', color: '#0070C0' },
                  { icon: Icons.Download, label: 'PDF + Quiz', desc: 'Prêt à réviser', color: '#27AE60' },
                ].map((item, i) => (
                  <div key={i} className={`bg-white rounded-2xl p-4 text-center card-hover shadow-sm animate-slide-up delay-${(i+2)*100}`}>
                    <div className="w-10 h-10 mx-auto mb-2 rounded-xl flex items-center justify-center" style={{ background: `${item.color}15` }}>
                      <span className="w-5 h-5" style={{ color: item.color }}><item.icon /></span>
                    </div>
                    <p className="font-display font-bold text-sm text-gray-800">{item.label}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Écran de progression */}
          {(step === 1 || step === 2) && (
            <div className="animate-fade-in">
              <div className="bg-white rounded-3xl p-10 shadow-sm text-center">
                <div className="w-20 h-20 mx-auto mb-6 rounded-2xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #1A3A6B, #0070C0)' }}>
                  <span className="w-10 h-10 text-white"><Icons.Loader /></span>
                </div>
                <p className="font-display font-bold text-xl text-gray-900 mb-2">{progress.label}</p>
                <p className="text-sm text-gray-400 mb-8">Cela peut prendre 20 à 40 secondes selon la longueur du cours</p>

                <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full shimmer-bar transition-all duration-700"
                    style={{ width: `${progress.pct}%` }}
                  />
                </div>
                <p className="text-right text-xs text-gray-400 mt-2">{progress.pct}%</p>
              </div>
            </div>
          )}

          {/* Résultats */}
          {step === 3 && result && (
            <div className="animate-fade-in">
              {/* Banner succès */}
              <div className="rounded-2xl p-5 mb-6 flex items-center justify-between" style={{ background: 'linear-gradient(135deg, #1A3A6B, #0070C0)' }}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                    <span className="w-5 h-5 text-white"><Icons.Check /></span>
                  </div>
                  <div>
                    <p className="font-display font-bold text-white">Fiche générée avec succès !</p>
                    <p className="text-blue-200 text-xs">{result.filename}</p>
                  </div>
                </div>
                <a
                  href={result.pdfUrl}
                  download={`Fiche_${result.filename}.pdf`}
                  className="flex items-center gap-2 bg-white text-brand-blue px-4 py-2 rounded-xl font-bold text-sm hover:bg-blue-50 transition-colors"
                >
                  <span className="w-4 h-4"><Icons.Download /></span>
                  Télécharger
                </a>
              </div>

              {/* Tabs */}
              <div className="flex gap-2 mb-5 bg-white rounded-2xl p-1.5 shadow-sm">
                {[
                  { id: 'fiche', label: 'Aperçu de la fiche', icon: Icons.Eye },
                  { id: 'quiz', label: `Quiz (${result.quiz?.length || 0} questions)`, icon: Icons.Quiz },
                ].map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                      activeTab === tab.id
                        ? 'text-white shadow-sm'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                    style={activeTab === tab.id ? { background: 'linear-gradient(135deg, #1A3A6B, #0070C0)' } : {}}
                  >
                    <span className="w-4 h-4"><tab.icon /></span>
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Contenu tab */}
              {activeTab === 'fiche' && <FichePreview fiche={result.fiche} />}
              {activeTab === 'quiz' && result.quiz && <QuizSection quiz={result.quiz} />}

              {/* Reset */}
              <button
                onClick={reset}
                className="mt-8 w-full py-3 rounded-2xl border-2 border-gray-200 text-gray-600 font-semibold hover:border-brand-cyan hover:text-brand-cyan transition-all"
              >
                ← Analyser un autre cours
              </button>
            </div>
          )}

          {/* Erreur step 2 */}
          {error && step === 0 && (
            <div className="mt-4 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-600 text-sm">
              {error}
            </div>
          )}
        </main>

        {/* Footer */}
        <footer className="text-center py-8 text-xs text-gray-400">
          <p>Momo AI · Propulsé par <span className="font-semibold">Claude · Anthropic</span></p>
        </footer>
      </div>
    </>
  );
}
