import {
  AlertCircle,
  Building2,
  Check,
  Clock,
  Copy,
  Download,
  Eye,
  FileDown,
  Globe,
  Loader2,
  Lock,
  MapPin,
  PencilLine,
  RefreshCw,
  Send,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { About } from './components/About.tsx';
import { CVUpload } from './components/CVUpload.tsx';
import { FAQ } from './components/FAQ.tsx';
import { Features } from './components/Features.tsx';
import { Footer } from './components/Footer.tsx';
import { Hero } from './components/Hero.tsx';
import { HistoryDrawer } from './components/HistoryDrawer.tsx';
import { JobOffer } from './components/JobOffer.tsx';
import { LetterEditor } from './components/LetterEditor.tsx';
import { LetterPreview } from './components/LetterPreview.tsx';
import { Navbar } from './components/Navbar.tsx';
import type {
  CoverLetterData,
  GeneratedLetterResponse,
  LetterAnalysis,
  CompatibilityAnalysis,
  CompanyResearchResult,
  LetterFont,
  SavedLetterEntry,
  WritingTone,
} from './types/letter.ts';
import {
  exportLetterToDocx,
  exportLetterToPdf,
  formatLetterPlainText,
} from './utils/exportLetter.ts';
import {
  loadPreferredTheme,
  loadSavedLetters,
  saveLetters,
  savePreferredTheme,
} from './utils/storage.ts';

const LOADING_MESSAGES = [
  'Analyse de votre CV...',
  "Analyse de l'offre d'emploi...",
  'Rédaction de votre lettre de motivation...',
];

const TONE_OPTIONS: { value: WritingTone; label: string }[] = [
  { value: 'classique', label: 'Classique' },
  { value: 'dynamique', label: 'Dynamique' },
  { value: 'executif', label: 'Exécutif' },
];

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadPreferredTheme());
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [jobOfferText, setJobOfferText] = useState('');
  const [jobOfferFile, setJobOfferFile] = useState<File | null>(null);
  const [tone, setTone] = useState<WritingTone>('classique');

  const [activeTab, setActiveTab] = useState<'preview' | 'edit'>('preview');
  const [letterFont, setLetterFont] = useState<LetterFont>('serif');

  const [originalLetter, setOriginalLetter] = useState<CoverLetterData | null>(null);
  const [currentLetter, setCurrentLetter] = useState<CoverLetterData | null>(null);
  const [analysis, setAnalysis] = useState<LetterAnalysis | null>(null);
  const [compatibilityAnalysis, setCompatibilityAnalysis] =
  useState<CompatibilityAnalysis | null>(null);

const [confirmedSkills, setConfirmedSkills] = useState<string[]>([]);
const [isAnalyzing, setIsAnalyzing] = useState(false);
// Recherche automatique de l'entreprise : nom extrait de l'offre par l'IA,
// modifiable par le candidat si l'IA s'est trompée
const [companyName, setCompanyName] = useState('');
const [companyCity, setCompanyCity] = useState('');
const [candidateCity, setCandidateCity] = useState('');
const [companyResearch, setCompanyResearch] =
  useState<CompanyResearchResult | null>(null);
const [isResearching, setIsResearching] = useState(false);
const [researchError, setResearchError] = useState<string | null>(null);

  const [isGenerating, setIsGenerating] = useState(false);
  const [loadingIndex, setLoadingIndex] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [copied, setCopied] = useState(false);
  const [isExportingDocx, setIsExportingDocx] = useState(false);

  const [savedEntries, setSavedEntries] = useState<SavedLetterEntry[]>(() =>
    loadSavedLetters()
  );
  const [activeEntryId, setActiveEntryId] = useState<string | null>(null);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  // Sync Tailwind v4 .dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    savePreferredTheme(theme);
  }, [theme]);

  // Cycle informative loading step labels while generating
  useEffect(() => {
    if (!isGenerating) {
      setLoadingIndex(0);
      return;
    }
    const timer = window.setInterval(() => {
      setLoadingIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 2200);
    return () => window.clearInterval(timer);
  }, [isGenerating]);

  const hasEdits = useMemo(() => {
    if (!originalLetter || !currentLetter) return false;
    return JSON.stringify(originalLetter) !== JSON.stringify(currentLetter);
  }, [originalLetter, currentLetter]);

  const persistEntryUpdate = (entryId: string, updatedLetter: CoverLetterData) => {
    setSavedEntries((prev) => {
      const next = prev.map((entry) =>
        entry.id === entryId
          ? {
              ...entry,
              title: updatedLetter.subject || entry.title,
              companyName: updatedLetter.recipient.companyName || entry.companyName,
              letter: updatedLetter,
            }
          : entry
      );
      saveLetters(next);
      return next;
    });
  };

  const handleLetterEdit = (nextLetter: CoverLetterData) => {
    setCurrentLetter(nextLetter);
    if (activeEntryId) {
      persistEntryUpdate(activeEntryId, nextLetter);
    }
  };

  const handleResearch = async (
    nameOverride?: string,
    cityOverride?: string,
    candidateCityOverride?: string
  ) => {
    const name = (nameOverride ?? companyName).trim();
    if (name.length < 2) {
      setResearchError("Indiquez le nom de l'entreprise pour lancer la recherche.");
      return;
    }
    setIsResearching(true);
    setResearchError(null);
    try {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 45000);
      let response: Response;
      try {
        response = await fetch('/api/company-research', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            companyName: name,
            city: (cityOverride ?? companyCity).trim(),
            candidateCity: (candidateCityOverride ?? candidateCity).trim(),
          }),
          signal: controller.signal,
        });
      } finally {
        window.clearTimeout(timeoutId);
      }
      const payload = (await response.json().catch(() => null)) as
        | { research?: CompanyResearchResult; error?: string }
        | null;
      if (!response.ok || !payload?.research) {
        throw new Error(
          payload?.error || 'La recherche sur l’entreprise a échoué.'
        );
      }
      setCompanyResearch(payload.research);
      if (payload.research.city) setCompanyCity(payload.research.city);
      if (payload.research.candidateCity) {
        setCandidateCity(payload.research.candidateCity);
      }
    } catch (err) {
      setResearchError(
        err instanceof Error
          ? err.message
          : 'La recherche sur l’entreprise a échoué. Vous pouvez générer la lettre sans elle.'
      );
    } finally {
      setIsResearching(false);
    }
  };

  const handleGenerate = async (isRegenerate = false) => {
    setErrorMessage(null);

    if (!cvFile) {
      setErrorMessage('Veuillez importer votre CV au format PDF ou DOCX avant de lancer la génération.');
      return;
    }

    if (!jobOfferFile && jobOfferText.trim().length < 40) {
      setErrorMessage(
        "Veuillez coller le contenu de l'offre d'emploi (au moins 40 caractères) ou importer le document de l'offre."
      );
      return;
    }

    setIsGenerating(true);
    setActiveTab('preview');
    setLoadingIndex(0);

    try {
      const formData = new FormData();
      formData.append('cv', cvFile);
      formData.append('jobOfferText', jobOfferText.trim());
      formData.append('tone', tone);
      formData.append('confirmedSkills', JSON.stringify(confirmedSkills));
      if (companyName.trim() || companyResearch) {
        formData.append(
          'companyResearch',
          JSON.stringify({
            ...(companyResearch ?? {
              found: false,
              websiteUrl: '',
              activityExcerpt: '',
              region: '',
              country: '',
              addressLine: '',
              sourceUrls: [],
              message: '',
            }),
            companyName: companyName.trim(),
            city: companyCity.trim(),
            candidateCity: candidateCity.trim(),
          })
        );
      }
      if (jobOfferFile) {
        formData.append('jobOfferFile', jobOfferFile);
      }
      if (isRegenerate) {
        formData.append(
          'regenerationNote',
          'Propose une formulation renouvelée, tout aussi fidèle au CV et naturelle.'
        );
      }

      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 58000);

      let response: Response;
      try {
        response = await fetch('/api/generate-letter', {
          method: 'POST',
          body: formData,
          signal: controller.signal,
        });
      } finally {
        window.clearTimeout(timeoutId);
      }

      const rawText = await response.text();
      let payload: (GeneratedLetterResponse & { error?: string }) | null = null;
      if (rawText) {
        try {
          payload = JSON.parse(rawText) as GeneratedLetterResponse & { error?: string };
        } catch {
          payload = null;
        }
      }

      if (!response.ok || !payload?.letter) {
        if (payload?.error) {
          throw new Error(payload.error);
        }
        if (response.status === 413) {
          throw new Error(
            'Le fichier importé est trop volumineux pour le serveur (max 5 Mo).'
          );
        }
        if (response.status === 404 || response.status === 405) {
          throw new Error(
            `Le service de génération est temporairement inaccessible (code ${response.status}). Veuillez rafraîchir la page et réessayer.`
          );
        }
        if (response.status === 502 || response.status === 503 || response.status === 504) {
          throw new Error(
            `Le serveur a mis trop de temps à répondre ou redémarre (code ${response.status}). Veuillez réessayer dans quelques secondes.`
          );
        }
        throw new Error(
          `La génération a échoué (code ${response.status || 'inconnu'}). Veuillez réessayer dans un instant.`
        );
      }

      setOriginalLetter(payload.letter);
      setCurrentLetter(payload.letter);
      setAnalysis(payload.analysis);

      const newId = `lm_${Date.now()}`;
      const newEntry: SavedLetterEntry = {
        id: newId,
        title: payload.analysis?.targetRole || payload.letter.subject || 'Lettre de motivation',
        companyName: payload.letter.recipient.companyName || 'Entreprise',
        createdAt: new Date().toISOString(),
        letter: payload.letter,
        analysis: payload.analysis,
        tone,
      };
      setActiveEntryId(newId);
      setSavedEntries((prev) => {
        const next = [newEntry, ...prev].slice(0, 12);
        saveLetters(next);
        return next;
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setErrorMessage(
          "Le délai d'analyse a expiré. Veuillez réessayer avec un document plus léger ou dans quelques instants."
        );
        return;
      }
      const message =
        err instanceof Error
          ? err.message
          : 'Une erreur réseau est survenue. Veuillez réessayer.';
      setErrorMessage(message);
    } finally {
      setIsGenerating(false);
    }
  };

  
  const handleCopyPlainText = async () => {
    if (!currentLetter) return;
    try {
      await navigator.clipboard.writeText(formatLetterPlainText(currentLetter));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setErrorMessage("Impossible de copier automatiquement dans le presse-papiers.");
    }
  };


  const handleAnalyze = async () => {
    setErrorMessage(null);
    setCompatibilityAnalysis(null);
    setConfirmedSkills([]);
    setCompanyResearch(null);
    setResearchError(null);

    if (!cvFile) {
      setErrorMessage('Veuillez importer votre CV avant de lancer l’analyse.');
      return;
    }

    if (!jobOfferFile && jobOfferText.trim().length < 40) {
      setErrorMessage(
        "Veuillez coller le contenu de l'offre d'emploi (au moins 40 caractères) ou importer le document de l'offre."
      );
      return;
    }

    setIsAnalyzing(true);

    try {
      const formData = new FormData();
      formData.append('cv', cvFile);
      formData.append('jobOfferText', jobOfferText.trim());

      if (jobOfferFile) {
        formData.append('jobOfferFile', jobOfferFile);
      }

      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 58000);

      let response: Response;

      try {
        response = await fetch('/api/analyze-compatibility', {
          method: 'POST',
          body: formData,
          signal: controller.signal,
        });
      } finally {
        window.clearTimeout(timeoutId);
      }

      const rawText = await response.text();
      let payload:
        | { analysis?: CompatibilityAnalysis; error?: string }
        | null = null;

      if (rawText) {
        try {
          payload = JSON.parse(rawText);
        } catch {
          payload = null;
        }
      }

      if (!response.ok || !payload?.analysis) {
        throw new Error(
          payload?.error ||
            `L’analyse a échoué (code ${response.status || 'inconnu'}). Veuillez réessayer.`
        );
      }

      setCompatibilityAnalysis(payload.analysis);
      const detectedName = payload.analysis.companyName?.trim() || '';
      const detectedCity = payload.analysis.companyCity?.trim() || '';
      const detectedCandidateCity =
        payload.analysis.candidateCity?.trim() || '';
      setCompanyName(detectedName);
      setCompanyCity(detectedCity);
      setCandidateCity(detectedCandidateCity);
      // Le site cherche lui-même le site officiel de l'entreprise
      if (detectedName.length >= 2) {
        void handleResearch(detectedName, detectedCity, detectedCandidateCity);
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setErrorMessage(
          'Le délai de l’analyse a expiré. Essayez avec des documents plus légers.'
        );
      } else {
        setErrorMessage(
          err instanceof Error
            ? err.message
            : 'Une erreur réseau est survenue pendant l’analyse.'
        );
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDownloadPdf = () => {
    if (!currentLetter) return;
    exportLetterToPdf(currentLetter, letterFont);
  };

  const handleDownloadDocx = async () => {
    if (!currentLetter) return;
    setIsExportingDocx(true);
    try {
      await exportLetterToDocx(currentLetter, letterFont);
    } catch {
      setErrorMessage('La génération du document Word a échoué. Veuillez réessayer.');
    } finally {
      setIsExportingDocx(false);
    }
  };

  const handleSelectHistory = (entry: SavedLetterEntry) => {
    setOriginalLetter(entry.letter);
    setCurrentLetter(entry.letter);
    setAnalysis(entry.analysis);
    setTone(entry.tone);
    setActiveEntryId(entry.id);
    setActiveTab('preview');
    setErrorMessage(null);
  };

  const handleDeleteHistory = (id: string) => {
    setSavedEntries((prev) => {
      const next = prev.filter((item) => item.id !== id);
      saveLetters(next);
      return next;
    });
    if (activeEntryId === id) {
      setActiveEntryId(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#EFF6FF] via-[#F8FAFC] to-white text-[#172554] dark:from-[#0B1224] dark:via-[#0B1224] dark:to-[#0D172E] dark:text-[#F1F5F9]">
      <Navbar
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
      />

      <main>
        <Hero />

        {/* Section 2 : Espace de travail principal en deux colonnes */}
        <section
          id="workspace"
          aria-label="Espace de création de lettre de motivation"
          className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
        >
          <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
            {/* COLONNE GAUCHE : Entrées et génération */}
            <div className="lg:col-span-5 lg:sticky lg:top-24">
              <div className="rounded-2xl border border-[#BFDBFE] bg-white p-5 shadow-[0_20px_45px_-24px_rgba(37,99,235,0.45)] sm:p-6 dark:border-[#1E3A5F] dark:bg-[#0D172E]">
                <div className="flex items-start justify-between gap-3 border-b border-[#EFF6FF] pb-4 dark:border-[#1E3A5F]">
                  <div>
                    <h2 className="text-lg font-bold tracking-tight text-[#172554] sm:text-xl dark:text-white">
                      Générer ma lettre de motivation
                    </h2>
                    <p className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
                      Importez vos documents pour obtenir un courrier structuré et modifiable.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsHistoryOpen(true)}
                    className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#DBEAFE] bg-[#F8FAFC] px-2.5 text-xs font-medium text-[#172554] transition-colors hover:border-[#2563EB]/50 hover:bg-[#EFF6FF] dark:border-[#244169] dark:bg-[#0B1224] dark:text-[#E2E8F0] dark:hover:bg-[#172B4D]"
                    title="Ouvrir l'historique local"
                  >
                    <Clock className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
                    <span className="tabular-nums">
                      Historique{savedEntries.length > 0 ? ` (${savedEntries.length})` : ''}
                    </span>
                  </button>
                </div>

                <div className="mt-5 space-y-6">
                  {/* Étape 1 : CV */}
                  <CVUpload
                    file={cvFile}
                    onFileChange={setCvFile}
                    disabled={isGenerating}
                  />

                  {/* Étape 2 : Offre d'emploi */}
                  <JobOffer
                    text={jobOfferText}
                    onTextChange={setJobOfferText}
                    file={jobOfferFile}
                    onFileChange={setJobOfferFile}
                    disabled={isGenerating}
                  />

{compatibilityAnalysis && (
  <div className="space-y-4 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] p-4 dark:border-[#244169] dark:bg-[#10213D]">
    <div>
      <h3 className="text-sm font-bold text-[#172554] dark:text-white">
        Analyse intelligente CV / Offre d'emploi
      </h3>
      <p className="mt-1 text-xs text-[#475569] dark:text-[#CBD5E1]">
        Poste détecté : {compatibilityAnalysis.targetRole}
      </p>
    </div>

    <div>
      <p className="mb-2 text-xs font-semibold text-[#1D4ED8] dark:text-[#7DD3FC]">
        Compétences correspondantes
      </p>

      {compatibilityAnalysis.matchedSkills.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {compatibilityAnalysis.matchedSkills.map((skill) => (
            <span
              key={skill}
              className="rounded-full border border-[#BFDBFE] bg-gradient-to-r from-[#EFF6FF] to-[#E0F2FE] px-2.5 py-1 text-xs font-semibold text-[#1D4ED8] dark:border-[#244169] dark:from-[#172B4D] dark:to-[#0C2A45] dark:text-[#7DD3FC]"
            >
              {skill}
            </span>
          ))}
        </div>
      ) : (
        <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
          Aucune compétence correspondante clairement identifiée.
        </p>
      )}
    </div>

    <div>
      <p className="mb-2 text-xs font-semibold text-amber-700 dark:text-amber-400">
        Compétences non mentionnées dans votre CV
      </p>

      <p className="mb-2 text-[11px] text-[#64748B] dark:text-[#94A3B8]">
        Cochez uniquement les compétences que vous possédez réellement.
      </p>

      {compatibilityAnalysis.unmentionedSkills.length > 0 ? (
        <div className="space-y-2">
          {compatibilityAnalysis.unmentionedSkills.map((skill) => (
            <label
              key={skill}
              className="flex cursor-pointer items-center gap-2 rounded-lg border border-[#DBEAFE] bg-white p-2.5 text-xs text-[#172554] dark:border-[#244169] dark:bg-[#0B1224] dark:text-[#E2E8F0]"
            >
              <input
                type="checkbox"
                checked={confirmedSkills.includes(skill)}
                onChange={(event) => {
                  setConfirmedSkills((prev) =>
                    event.target.checked
                      ? [...prev, skill]
                      : prev.filter((item) => item !== skill)
                  );
                }}
                className="h-4 w-4 accent-[#2563EB]"
              />
              <span>{skill}</span>
            </label>
          ))}
        </div>
      ) : (
        <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
          Toutes les compétences demandées sont mentionnées dans votre CV.
        </p>
      )}
    </div>

    <div className="rounded-lg bg-white/70 p-3 text-xs leading-relaxed text-[#334155] dark:bg-[#0B1224]/70 dark:text-[#CBD5E1]">
      {compatibilityAnalysis.compatibilitySummary}
    </div>

    {/* Recherche automatique de l'entreprise */}
    <div className="space-y-3 rounded-lg border border-[#BFDBFE] bg-white/70 p-3 dark:border-[#244169] dark:bg-[#0B1224]/70">
      <p className="flex items-center gap-1.5 text-xs font-semibold text-[#172554] dark:text-white">
        <Building2 className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
        Entreprise détectée — recherche automatique
      </p>
      <p className="text-[11px] leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
        LettMotes cherche le site officiel de l'entreprise et lit son activité
        pour personnaliser la lettre. Corrigez le nom si l'IA s'est trompée,
        puis relancez la recherche.
      </p>
      <div className="space-y-2">
        <label className="block">
          <span className="mb-1 block text-[11px] font-medium text-[#475569] dark:text-[#CBD5E1]">
            Nom de l'entreprise
          </span>
          <input
            type="text"
            value={companyName}
            onChange={(event) => setCompanyName(event.target.value)}
            placeholder="Ex. OCP Group"
            className="w-full rounded-lg border border-[#DBEAFE] bg-white px-2.5 py-2 text-xs text-[#172554] outline-none focus:border-[#2563EB] dark:border-[#244169] dark:bg-[#0B1224] dark:text-white"
          />
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className="block">
            <span className="mb-1 block text-[11px] font-medium text-[#475569] dark:text-[#CBD5E1]">
              Ville de l'entreprise
            </span>
            <input
              type="text"
              value={companyCity}
              onChange={(event) => setCompanyCity(event.target.value)}
              placeholder="Ex. Casablanca"
              className="w-full rounded-lg border border-[#DBEAFE] bg-white px-2.5 py-2 text-xs text-[#172554] outline-none focus:border-[#2563EB] dark:border-[#244169] dark:bg-[#0B1224] dark:text-white"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-[11px] font-medium text-[#475569] dark:text-[#CBD5E1]">
              Votre ville
            </span>
            <input
              type="text"
              value={candidateCity}
              onChange={(event) => setCandidateCity(event.target.value)}
              placeholder="Ex. Béni Mellal"
              className="w-full rounded-lg border border-[#DBEAFE] bg-white px-2.5 py-2 text-xs text-[#172554] outline-none focus:border-[#2563EB] dark:border-[#244169] dark:bg-[#0B1224] dark:text-white"
            />
          </label>
        </div>
      </div>
      <button
        type="button"
        disabled={isResearching || companyName.trim().length < 2}
        onClick={() => void handleResearch()}
        className="inline-flex min-h-9 w-full items-center justify-center gap-2 rounded-lg border border-[#2563EB] bg-white px-3 py-2 text-xs font-semibold text-[#2563EB] transition-colors hover:bg-[#EFF6FF] disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#60A5FA] dark:bg-[#0D172E] dark:text-[#60A5FA] dark:hover:bg-[#172B4D]"
      >
        {isResearching ? (
          <>
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Recherche du site officiel…
          </>
        ) : (
          <>
            <Globe className="h-3.5 w-3.5" />
            Rechercher l'entreprise
          </>
        )}
      </button>
      {researchError && (
        <p className="text-[11px] leading-relaxed text-red-600 dark:text-red-400">
          {researchError}
        </p>
      )}
      {companyResearch && !isResearching && (
        companyResearch.found ? (
          <div className="space-y-1 text-[11px] leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
            <p className="flex items-center gap-1.5 font-medium text-green-700 dark:text-green-400">
              <Check className="h-3.5 w-3.5" />
              Site officiel trouvé et lu
            </p>
            <p className="break-all">
              <a
                href={companyResearch.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#2563EB] underline dark:text-[#60A5FA]"
              >
                {companyResearch.websiteUrl}
              </a>
            </p>
            {companyResearch.city && (
              <p className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#2563EB] dark:text-[#60A5FA]" />
                {companyResearch.city}
                {companyResearch.region ? `, ${companyResearch.region}` : ''}
                {companyResearch.country ? `, ${companyResearch.country}` : ''}
              </p>
            )}
            <p className="text-[#64748B] dark:text-[#94A3B8]">
              La lettre mentionnera l'activité réelle de l'entreprise, sans
              rien inventer.
            </p>
          </div>
        ) : (
          <p className="text-[11px] leading-relaxed text-amber-700 dark:text-amber-400">
            {companyResearch.message} Vérifiez le nom ci-dessus ou générez la
            lettre sans recherche.
          </p>
        )
      )}
    </div>
  </div>
)}

                  {/* Choix discret du ton de rédaction */}
                  <div className="space-y-2">
                    <span className="block text-sm font-semibold text-[#172554] dark:text-white">
                      Ton de la lettre
                    </span>
                    <div
                      role="radiogroup"
                      aria-label="Ton de la lettre"
                      className="grid grid-cols-3 gap-1 rounded-xl bg-[#EFF6FF] p-1 dark:bg-[#0B1224]"
                    >
                      {TONE_OPTIONS.map((opt) => {
                        const selected = tone === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            disabled={isGenerating}
                            onClick={() => setTone(opt.value)}
                            className={`whitespace-nowrap rounded-lg px-2 py-2 text-xs font-medium transition-colors ${
                              selected
                                ? 'bg-white text-[#172554] shadow-sm dark:bg-[#1A2D52] dark:text-white'
                                : 'text-[#64748B] hover:text-[#172554] dark:text-[#94A3B8] dark:hover:text-white'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Erreur claire */}
                  {errorMessage && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-xs leading-relaxed text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  {/* Étape 3 : Bouton principal */}
                  
<div className="space-y-3 pt-1">
  {!compatibilityAnalysis ? (
    <button
      type="button"
      disabled={isGenerating || isAnalyzing}
      onClick={handleAnalyze}
      className="inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-[#1D4ED8] via-[#2563EB] to-[#0EA5E9] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#2563EB]/30 transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70 dark:focus-visible:ring-offset-[#0D172E]"
    >
      {isAnalyzing ? (
        <>
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
          <span>Analyse de votre profil...</span>
        </>
      ) : (
        <>
          <Send className="h-4 w-4" strokeWidth={2.2} />
          <span>Analyser mon profil</span>
        </>
      )}
    </button>
  ) : (
    <button
      type="button"
      disabled={isGenerating || isAnalyzing}
      onClick={() => handleGenerate(false)}
      className="inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-[#1D4ED8] via-[#2563EB] to-[#0EA5E9] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#2563EB]/30 transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70 dark:focus-visible:ring-offset-[#0D172E]"
    >
      {isGenerating ? (
        <>
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
          <span>{LOADING_MESSAGES[loadingIndex]}</span>
        </>
      ) : (
        <>
          <Send className="h-4 w-4" strokeWidth={2.2} />
          <span>Générer ma lettre</span>
        </>
      )}
    </button>
  )}

  <p className="flex items-center justify-center gap-1.5 text-center text-[11.5px] text-[#64748B] dark:text-[#94A3B8]">
    <Lock className="h-3.5 w-3.5 shrink-0 text-[#2563EB] dark:text-[#60A5FA]" />
    <span>
      Vos documents sont traités en mémoire puis immédiatement supprimés.
    </span>
  </p>
</div>

              </div>
            </div>
          </div>  
            

            {/* COLONNE DROITE : Aperçu A4, Édition et Export */}
            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-[#BFDBFE] bg-white p-5 shadow-[0_20px_45px_-24px_rgba(37,99,235,0.45)] sm:p-6 dark:border-[#1E3A5F] dark:bg-[#0D172E]">
                {/* En-tête de la carte */}
                <div className="flex flex-col gap-4 border-b border-[#EFF6FF] pb-4 dark:border-[#1E3A5F]">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-lg font-bold tracking-tight text-[#172554] sm:text-xl dark:text-white">
                      Aperçu de votre lettre
                    </h2>

                    {/* Onglets Aperçu / Édition */}
                    <div
                      role="tablist"
                      aria-label="Mode d'affichage de la lettre"
                      className="inline-flex items-center rounded-xl bg-[#EFF6FF] p-1 dark:bg-[#0B1224]"
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'preview'}
                        onClick={() => setActiveTab('preview')}
                        className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                          activeTab === 'preview'
                            ? 'bg-white text-[#172554] shadow-sm dark:bg-[#1A2D52] dark:text-white'
                            : 'text-[#64748B] hover:text-[#172554] dark:text-[#94A3B8] dark:hover:text-white'
                        }`}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Aperçu
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'edit'}
                        disabled={!currentLetter || isGenerating}
                        onClick={() => setActiveTab('edit')}
                        className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                          activeTab === 'edit'
                            ? 'bg-white text-[#172554] shadow-sm dark:bg-[#1A2D52] dark:text-white'
                            : 'text-[#64748B] hover:text-[#172554] dark:text-[#94A3B8] dark:hover:text-white'
                        }`}
                      >
                        <PencilLine className="h-3.5 w-3.5" />
                        Édition
                      </button>
                    </div>
                  </div>

                  {/* Barre d'actions secondaire + Exports PDF / Word */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      {/* Style typographique de la lettre */}
                      <div className="inline-flex items-center rounded-lg border border-[#DBEAFE] bg-[#F8FAFC] p-0.5 dark:border-[#244169] dark:bg-[#0B1224]">
                        <button
                          type="button"
                          onClick={() => setLetterFont('serif')}
                          className={`whitespace-nowrap rounded-md px-2.5 py-1 font-serif text-xs font-medium transition-colors ${
                            letterFont === 'serif'
                              ? 'bg-white text-[#172554] shadow-sm dark:bg-[#1A2D52] dark:text-white'
                              : 'text-[#64748B] hover:text-[#172554] dark:text-[#94A3B8] dark:hover:text-white'
                          }`}
                        >
                          Sérif
                        </button>
                        <button
                          type="button"
                          onClick={() => setLetterFont('sans')}
                          className={`whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                            letterFont === 'sans'
                              ? 'bg-white text-[#172554] shadow-sm dark:bg-[#1A2D52] dark:text-white'
                              : 'text-[#64748B] hover:text-[#172554] dark:text-[#94A3B8] dark:hover:text-white'
                          }`}
                        >
                          Sans-sérif
                        </button>
                      </div>

                      {currentLetter && (
                        <>
                          <button
                            type="button"
                            onClick={handleCopyPlainText}
                            className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#DBEAFE] bg-white px-2.5 text-xs font-medium text-[#172554] transition-colors hover:border-[#2563EB]/50 hover:bg-[#EFF6FF] dark:border-[#244169] dark:bg-[#0B1224] dark:text-[#E2E8F0] dark:hover:bg-[#172B4D]"
                          >
                            {copied ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
                                Copié
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                Copier
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            disabled={isGenerating || !cvFile}
                            onClick={() => handleGenerate(true)}
                            title={
                              cvFile
                                ? 'Générer une nouvelle version à partir des mêmes fichiers'
                                : 'Réimportez votre CV pour régénérer'
                            }
                            className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#DBEAFE] bg-white px-2.5 text-xs font-medium text-[#172554] transition-colors hover:border-[#2563EB]/50 hover:bg-[#EFF6FF] disabled:cursor-not-allowed disabled:opacity-45 dark:border-[#244169] dark:bg-[#0B1224] dark:text-[#E2E8F0] dark:hover:bg-[#172B4D]"
                          >
                            <RefreshCw className="h-3.5 w-3.5" />
                            Régénérer
                          </button>
                        </>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={!currentLetter || isGenerating}
                        onClick={handleDownloadPdf}
                        className="inline-flex min-h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#172554] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1E3A8A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] disabled:cursor-not-allowed disabled:opacity-40 dark:bg-[#2563EB] dark:hover:bg-[#1D4ED8]"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Télécharger PDF
                      </button>
                      <button
                        type="button"
                        disabled={!currentLetter || isGenerating || isExportingDocx}
                        onClick={handleDownloadDocx}
                        className="inline-flex min-h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#2563EB] bg-white px-3.5 py-2 text-xs font-semibold text-[#2563EB] transition-colors hover:bg-[#EFF6FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#60A5FA] dark:bg-[#0D172E] dark:text-[#60A5FA] dark:hover:bg-[#172B4D]"
                      >
                        <FileDown className="h-3.5 w-3.5" />
                        {isExportingDocx ? 'Export…' : 'Télécharger Word'}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Corps : Aperçu A4 ou Éditeur */}
                <div className="mt-5">
                  {activeTab === 'edit' && currentLetter && !isGenerating ? (
                    <LetterEditor
                      letter={currentLetter}
                      onChange={handleLetterEdit}
                      onResetOriginal={() => {
                        if (originalLetter) {
                          handleLetterEdit(originalLetter);
                        }
                      }}
                      hasEdits={hasEdits}
                    />
                  ) : (
                    <LetterPreview
                      letter={currentLetter}
                      analysis={analysis}
                      font={letterFont}
                      isGenerating={isGenerating}
                      loadingStepLabel={LOADING_MESSAGES[loadingIndex]}
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        <Features />
        <About />
        <FAQ />
      </main>

      <Footer />

      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        entries={savedEntries}
        activeId={activeEntryId}
        onSelect={handleSelectHistory}
        onDelete={handleDeleteHistory}
      />
    </div>
  );
}
