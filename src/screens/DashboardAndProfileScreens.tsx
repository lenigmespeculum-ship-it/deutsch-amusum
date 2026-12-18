import React, { useState } from 'react';
import {
  Award,
  Bell,
  BookOpen,
  Bot,
  Check,
  Compass,
  Download,
  Flame,
  Gamepad2,
  Headphones,
  Languages,
  LogOut,
  Moon,
  RotateCcw,
  Share2,
  Sliders,
  Sparkles,
  Sun,
  Target,
  TrendingUp,
  Trophy,
  User as UserIcon,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BADGE_CATALOG, GAMES_CATALOG, LEVEL_COLORS } from '../lib/gamesMeta';
import { GENERATED_IMAGES, SafeImage } from '../components/common/VisualAssets';
import { PWAInstallButton } from '../components/pwa/PWAComponents';
import { auth, sendEmailVerification, sendPasswordResetEmail } from '../lib/firebase';
import type { CefrLevel } from '../types/learning';

const getDirectAppUrl = (): string => {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  return 'https://ais-pre-xdgamzjpfeoaaaxchbya4z-232812026666.europe-west2.run.app';
};

const QuickShareButton: React.FC<{ variant?: 'dashboard' | 'settings' }> = ({
  variant = 'dashboard',
}) => {
  const [feedback, setFeedback] = useState<'shared' | 'copied' | null>(null);

  const handleShare = async () => {
    const shareUrl = getDirectAppUrl();
    const shareData = {
      title: 'DEUTSCH AMUSUM — Apprendre l’allemand',
      text: 'Rejoins-moi sur Deutsch Amusum pour apprendre l’allemand (A1 à C2) avec 20 jeux, l’aventure des villages, des cours et des podcasts !',
      url: shareUrl,
    };

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share(shareData);
        setFeedback('shared');
        setTimeout(() => setFeedback(null), 2500);
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        // Fallback to clipboard when Web Share is blocked (e.g., iframe or unsupported context)
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setFeedback('copied');
      setTimeout(() => setFeedback(null), 2500);
    } catch {
      // Clipboard unavailable
    }
  };

  const label =
    feedback === 'shared'
      ? 'Partagé !'
      : feedback === 'copied'
        ? 'Lien copié !'
        : variant === 'settings'
          ? 'Partager le lien'
          : 'Partager l’application';

  return (
    <button
      type="button"
      onClick={() => void handleShare()}
      className={
        variant === 'settings'
          ? 'inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold whitespace-nowrap shrink-0 transition hover:opacity-90'
          : 'inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-white/85 dark:bg-slate-900/85 border border-slate-300 dark:border-slate-700 text-sm font-semibold hover:bg-white dark:hover:bg-slate-800 transition whitespace-nowrap shrink-0'
      }
    >
      {feedback ? <Check className="w-4 h-4 text-emerald-500" /> : <Share2 className="w-4 h-4" />}
      <span>{label}</span>
    </button>
  );
};

export const DashboardScreen: React.FC = () => {
  const {
    profile,
    activeLevel,
    levelsMeta,
    progressByLevel,
    errors,
    notifications,
    navigate,
    courses,
    sessions,
    bankStats,
    setSelectedGameId,
    learningFocus,
  } = useApp();

  const activeMeta = levelsMeta.find((m) => m.level === activeLevel);
  const prog = progressByLevel[activeLevel];
  const levelCourses = courses.filter((c) => c.level === activeLevel);
  const coursesCount = levelCourses.length || bankStats.perLevelCourses;
  const palette = LEVEL_COLORS[activeLevel];
  const unresolvedErrors = errors.filter((e) => !e.resolved && e.level === activeLevel);
  const unreadNotifs = notifications.filter((n) => !n.read).length;
  const levelSessions = sessions.filter((s) => s.level === activeLevel);
  const goalPct = profile
    ? Math.min(100, Math.round(((prog?.levelXp || profile.xp) / (activeMeta?.goalXp || 600)) * 100))
    : 0;

  return (
    <div className="space-y-8">
      {/* Hero Focal Workspace Banner */}
      <section className={`rounded-3xl ${palette.heroGradient} border ${palette.border} p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center shadow-sm`}>
        <div className="lg:col-span-8">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
            <span className="font-bold text-slate-900 dark:text-white">Niveau {activeLevel}</span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold">{activeMeta?.title}</span>
            <span aria-hidden="true">·</span>
            <span>Priorité : {learningFocus}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{profile?.streakDays || 1} jour(s) de série</span>
          </div>
          <h1 className="mt-2.5 text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Hallo {profile?.displayName || 'Apprenant'} ! En route pour l’aventure et les jeux {activeLevel}
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
            {activeMeta?.subtitle}. Explorez 4 villages allemands interactifs, relevez nos 20 jeux éducatifs ({bankStats.perLevelQuestions.toLocaleString('fr-FR')} questions {activeLevel}) et consolidez vos bases avec {coursesCount} cours dédiés.
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              onClick={() => navigate('village-adventure')}
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-sm transition whitespace-nowrap shrink-0 shadow-xs"
            >
              <Compass className="w-4 h-4" />
              Aventure des 4 Villages
            </button>
            <button
              onClick={() => navigate('games-hub')}
              className={`inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl text-white font-semibold text-sm hover:opacity-90 transition whitespace-nowrap shrink-0 shadow-xs ${palette.bar}`}
            >
              <Gamepad2 className="w-4 h-4" />
              Salle des 20 jeux ({activeLevel})
            </button>
            <button
              onClick={() => navigate('courses')}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-white/85 dark:bg-slate-900/85 border border-slate-300 dark:border-slate-700 text-sm font-semibold hover:bg-white dark:hover:bg-slate-800 transition whitespace-nowrap shrink-0"
            >
              <BookOpen className="w-4 h-4" />
              Cours {activeLevel} ({coursesCount})
            </button>
            {!profile?.placementCompleted && (
              <button
                onClick={() => navigate('placement-test')}
                className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 text-sm font-semibold whitespace-nowrap shrink-0"
              >
                <Sparkles className="w-4 h-4" />
                Test de positionnement
              </button>
            )}
            <QuickShareButton variant="dashboard" />
            <PWAInstallButton variant="dashboard" />
          </div>
        </div>

        <div className={`lg:col-span-4 flex items-center gap-4 ${palette.softBg} rounded-2xl p-4 border ${palette.border}`}>
          <div className="w-16 h-16 rounded-2xl overflow-hidden shrink-0 border border-white/60 dark:border-slate-700 shadow-sm">
            <SafeImage src={GENERATED_IMAGES.mascot} alt="Mascotte Otto" className="w-full h-full object-cover" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
              Progression {activeLevel}
            </p>
            <p className="text-xl font-bold tabular-nums text-slate-900 dark:text-white mt-0.5">
              {prog?.levelXp || 0} / {activeMeta?.goalXp || 600} XP
            </p>
            <div className="mt-2 h-2 rounded-full bg-white/80 dark:bg-slate-800 overflow-hidden">
              <div className={`h-full transition-all ${palette.bar}`} style={{ width: `${goalPct}%` }} />
            </div>
            <button
              onClick={() => navigate('level-exam')}
              className={`mt-2 text-xs font-semibold hover:underline ${palette.textAccent}`}
            >
              Passer l’évaluation {activeLevel} →
            </button>
          </div>
        </div>
      </section>

      {/* Flagship Games & Village Adventure Spotlight */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              À l’affiche — Aventure RPG & Jeux d’allemand
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Choisissez votre héros, négociez avec les villageois ou défiez vos réflexes sur 20 mini-jeux dédiés au niveau {activeLevel}.
            </p>
          </div>
          <button
            onClick={() => navigate('games-hub')}
            className={`text-xs font-semibold hover:underline whitespace-nowrap shrink-0 ${palette.textAccent}`}
          >
            Ouvrir les 20 jeux →
          </button>
        </div>

        {/* Village Adventure Hero Card */}
        <div className="rounded-3xl overflow-hidden bg-slate-950 text-white border border-slate-800 grid grid-cols-1 lg:grid-cols-12 shadow-md">
          <div className="lg:col-span-5 relative min-h-[210px]">
            <SafeImage
              src={GENERATED_IMAGES.villageBanner}
              alt="Dorf-Abenteuer : voyage à travers quatre villages allemands"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-slate-950/75 via-slate-950/20 to-transparent" />
          </div>
          <div className="lg:col-span-7 p-6 sm:p-7 flex flex-col justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-amber-400">
                Nouveau Jeu d’Aventure · 4 Villages · 12 Habitants · Dialogues à embranchements
              </p>
              <h3 className="mt-1.5 text-2xl font-bold">
                Dorf-Abenteuer — L’Odyssée des 4 Villages
              </h3>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                Incarnez Lukas, Clara, Mika ou Sora et arpentez Sonnental, Flussschloss, Düsterwald et Nordhafen rue par rue. Parlez aux commerçants et gardes en allemand : chaque bonne réponse vous offre un sceau pour passer au village suivant ; si vous vous trompez, le personnage vous insulte, claque sa porte et vous oblige à reculer dans la rue !
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => navigate('village-adventure')}
                className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition whitespace-nowrap shrink-0"
              >
                <Compass className="w-4 h-4" />
                Choisir mon personnage & explorer
              </button>
              <span className="text-xs text-slate-400">
                Déplacement libre · Prononciation audio · Récompenses XP
              </span>
            </div>
          </div>
        </div>

        {/* 6 Featured Skill Games */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {GAMES_CATALOG.filter((g) =>
            ['bildermeister', 'kursmeister', 'kasustrainer', 'sprachschatz', 'dialogmeister', 'hoerdetektiv'].includes(g.id)
          ).map((g) => {
            const playedCount = levelSessions.filter((s) => s.gameId === g.id).length;
            return (
              <button
                key={g.id}
                onClick={() => {
                  setSelectedGameId(g.id);
                  navigate('game-play');
                }}
                className="group rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden text-left hover:border-amber-500 hover:shadow-sm transition flex flex-col justify-between"
              >
                <div className="h-1 w-full" style={{ backgroundColor: g.accentHex }} />
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-xs text-slate-500 tabular-nums">
                      <span style={{ color: g.accentHex }} className="font-semibold">{g.category}</span>
                      {' · '}
                      {bankStats.perGameQuestions} questions {activeLevel}
                    </p>
                    <h3 className="mt-1.5 text-lg font-bold text-slate-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition">
                      {g.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{g.subtitleFr}</p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <span className="text-xs text-slate-500 tabular-nums">
                      {playedCount > 0 ? `${playedCount} partie(s)` : 'Prêt à jouer'}
                    </span>
                    <span className={`inline-flex items-center gap-1 text-xs font-semibold ${palette.textAccent}`}>
                      <Gamepad2 className="w-3.5 h-3.5" />
                      Jouer →
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4-column KPI strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          onClick={() => navigate('progress')}
          className="text-left rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 hover:border-slate-400 transition"
        >
          <p className="text-xs text-slate-500">XP total</p>
          <p className="text-2xl font-bold tabular-nums mt-1">{profile?.xp || 0}</p>
          <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1">
            Objectif quotidien : {profile?.dailyGoalXp || 100} XP
          </p>
        </button>

        <button
          onClick={() => navigate('error-review')}
          className="text-left rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 hover:border-slate-400 transition"
        >
          <p className="text-xs text-slate-500">Erreurs à réviser ({activeLevel})</p>
          <p className="text-2xl font-bold tabular-nums mt-1">{unresolvedErrors.length}</p>
          <p className="text-xs text-slate-500 mt-1">Carnet de révision ciblée</p>
        </button>

        <button
          onClick={() => navigate('daily-challenges')}
          className="text-left rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 hover:border-slate-400 transition"
        >
          <p className="text-xs text-slate-500">Défis quotidiens</p>
          <p className="text-2xl font-bold tabular-nums mt-1">3 actifs</p>
          <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">Bonus XP journalier</p>
        </button>

        <button
          onClick={() => navigate('notifications')}
          className="text-left rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 hover:border-slate-400 transition"
        >
          <p className="text-xs text-slate-500">Notifications</p>
          <p className="text-2xl font-bold tabular-nums mt-1">{unreadNotifs}</p>
          <p className="text-xs text-slate-500 mt-1">Centre d’alertes & paliers</p>
        </button>
      </section>

      {/* Ateliers linguistiques dédiés */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Ateliers & Bibliothèques ({activeLevel})
          </h2>
          <button
            onClick={() => navigate('level-select')}
            className="text-xs font-semibold text-amber-700 dark:text-amber-400 hover:underline"
          >
            Changer de niveau
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { id: 'vocabulary', label: 'Vocabulaire', icon: BookOpen, tint: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400' },
            { id: 'dict-de-fr', label: 'Dico DE → FR', icon: Languages, tint: 'bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400' },
            { id: 'dict-fr-de', label: 'Dico FR → DE', icon: Languages, tint: 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400' },
            { id: 'declension', label: 'Déclinaisons', icon: Target, tint: 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400' },
            { id: 'sentence-builder', label: 'Phrases', icon: Sliders, tint: 'bg-teal-50 dark:bg-teal-950/40 text-teal-600 dark:text-teal-400' },
            { id: 'conjugation', label: 'Conjugaison', icon: Sparkles, tint: 'bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400' },
            { id: 'translation-lab', label: 'Traduction', icon: RotateCcw, tint: 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400' },
            { id: 'listening-lab', label: 'Compréhension orale', icon: Headphones, tint: 'bg-violet-50 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400' },
            { id: 'podcasts', label: 'Podcasts', icon: Headphones, tint: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400' },
            { id: 'songs', label: 'Chansons', icon: Headphones, tint: 'bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400' },
            { id: 'chatbot', label: 'Chatbot Otto IA', icon: Bot, tint: 'bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400' },
            { id: 'offline-downloads', label: 'Hors connexion', icon: Download, tint: 'bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400' },
          ].map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.id}
                onClick={() => navigate(tool.id as Parameters<typeof navigate>[0])}
                className="flex flex-col items-start justify-between min-h-[92px] p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-amber-500 hover:shadow-xs transition text-left"
              >
                <span className={`w-9 h-9 rounded-xl flex items-center justify-center ${tool.tint}`}>
                  <Icon className="w-4.5 h-4.5" />
                </span>
                <span className="text-sm font-semibold text-slate-900 dark:text-white mt-3">
                  {tool.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export const ProfileScreen: React.FC = () => {
  const { profile, updateProfileInfo, favorites, sessions, navigate } = useApp();
  const [name, setName] = useState(profile?.displayName || '');
  const [goal, setGoal] = useState(profile?.dailyGoalXp || 100);
  const [saved, setSaved] = useState(false);

  const presets = ['owl-amber', 'berlin-navy', 'alpine-emerald', 'rhine-crimson'];

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfileInfo({ displayName: name, dailyGoalXp: goal });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Profil utilisateur</h1>
        <button
          onClick={() => navigate('account-management')}
          className="text-xs font-semibold text-amber-700 dark:text-amber-400 hover:underline"
        >
          Gestion du compte →
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <form
          onSubmit={handleSave}
          className="md:col-span-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4"
        >
          <h2 className="text-lg font-bold">Informations & objectif</h2>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Nom affiché
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={80}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Objectif quotidien (XP)
            </label>
            <input
              type="number"
              min={20}
              max={2000}
              step={10}
              value={goal}
              onChange={(e) => setGoal(Number(e.target.value))}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm tabular-nums"
            />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-600 dark:text-slate-300 mb-2">
              Thème d’avatar
            </p>
            <div className="flex flex-wrap gap-2">
              {presets.map((p) => (
                <button
                  type="button"
                  key={p}
                  onClick={() => void updateProfileInfo({ avatarPreset: p })}
                  className={`px-3 py-2 rounded-xl border text-xs font-medium ${
                    profile?.avatarPreset === p
                      ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              className="min-h-[44px] px-5 py-2 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-sm font-semibold"
            >
              Enregistrer
            </button>
            {saved && <span className="text-xs text-emerald-600 font-medium">Enregistré</span>}
          </div>
        </form>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <h2 className="text-lg font-bold">Statistiques clés</h2>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Niveau actif</span>
              <span className="font-bold">{profile?.currentLevel}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">XP cumulés</span>
              <span className="font-bold tabular-nums">{profile?.xp || 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Parties jouées</span>
              <span className="font-bold tabular-nums">{sessions.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Badges obtenus</span>
              <span className="font-bold tabular-nums">{profile?.badges.length || 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Favoris enregistrés</span>
              <span className="font-bold tabular-nums">{favorites.length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Favorites & Badges Preview */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
        <h2 className="text-lg font-bold mb-3">Mes favoris ({favorites.length})</h2>
        {favorites.length === 0 ? (
          <p className="text-sm text-slate-500">
            Ajoutez des mots du dictionnaire, des leçons ou des podcasts en favoris pour les retrouver ici.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {favorites.map((fav) => (
              <div
                key={fav.id}
                className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 text-sm"
              >
                <p className="text-xs text-slate-500">
                  {fav.itemType} · {fav.level}
                </p>
                <p className="font-bold text-slate-900 dark:text-white mt-0.5">{fav.title}</p>
                <p className="text-xs text-slate-600 dark:text-slate-300">{fav.subtitle}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export const SettingsScreen: React.FC = () => {
  const { theme, toggleTheme, audioSpeed, setAudioSpeed, navigate } = useApp();
  const directUrl = getDirectAppUrl();

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Paramètres</h1>

      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
        <div className="p-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold">Apparence (Clair / Sombre)</p>
            <p className="text-xs text-slate-500">Adaptez le contraste pour votre confort visuel.</p>
          </div>
          <button
            onClick={toggleTheme}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            <span>{theme === 'light' ? 'Passer en sombre' : 'Passer en clair'}</span>
          </button>
        </div>

        <div className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold">Vitesse de prononciation allemande</p>
              <p className="text-xs text-slate-500">Appliquée aux exercices, jeux et cours.</p>
            </div>
            <span className="text-sm font-mono font-bold tabular-nums">{audioSpeed.toFixed(2)}x</span>
          </div>
          <input
            type="range"
            min={0.6}
            max={1.4}
            step={0.05}
            value={audioSpeed}
            onChange={(e) => setAudioSpeed(Number(e.target.value))}
            className="w-full accent-amber-600"
          />
        </div>

        <div className="p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">Partager Deutsch Amusum</p>
            <p className="text-xs text-slate-500 truncate">
              Diffusez le lien direct : {directUrl}
            </p>
          </div>
          <QuickShareButton variant="settings" />
        </div>

        <div className="p-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold">Télécharger l’application (Android APK, iPhone/iPad & Web)</p>
            <p className="text-xs text-slate-500">Accédez au fichier APK Android, au guide Safari iOS ou à la version Web.</p>
          </div>
          <PWAInstallButton variant="compact" showWhenInstalled />
        </div>

        <div className="p-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold">Packs hors connexion</p>
            <p className="text-xs text-slate-500">Gérez vos niveaux téléchargés dans IndexedDB.</p>
          </div>
          <button
            onClick={() => navigate('offline-downloads')}
            className="min-h-[40px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
          >
            Gérer les packs
          </button>
        </div>
      </div>
    </div>
  );
};

export const NotificationsScreen: React.FC = () => {
  const { notifications, markNotificationRead } = useApp();

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Centre de notifications
        </h1>
        <span className="text-xs text-slate-500 tabular-nums">
          {notifications.filter((n) => !n.read).length} non lue(s)
        </span>
      </div>

      {notifications.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center text-sm text-slate-500">
          Aucune notification pour le moment.
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`rounded-2xl border p-4 flex items-start justify-between gap-4 ${
                n.read
                  ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 opacity-80'
                  : 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-300 dark:border-amber-800'
              }`}
            >
              <div>
                <p className="text-xs text-slate-500">{n.category}</p>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                  {n.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{n.body}</p>
              </div>
              {!n.read && (
                <button
                  onClick={() => void markNotificationRead(n.id)}
                  className="inline-flex items-center gap-1 min-h-[36px] px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold shrink-0"
                >
                  <Check className="w-3.5 h-3.5" />
                  Lu
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const ProgressScreen: React.FC = () => {
  const { levelsMeta, progressByLevel, sessions, profile, courses, bankStats, navigate } = useApp();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Tableau de progression A1–C2
          </h1>
          <p className="text-sm text-slate-500">
            Chaque espace CECR conserve ses propres {bankStats.perLevelCourses} cours,{' '}
            {bankStats.perLevelQuestions.toLocaleString('fr-FR')} questions et son évaluation indépendante.
          </p>
        </div>
        <div className="text-sm font-bold tabular-nums">
          Total : {profile?.xp || 0} XP · {profile?.badges.length || 0} badges
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {levelsMeta.map((meta) => {
          const p = progressByLevel[meta.level];
          const acc =
            p && p.totalAnswers > 0 ? Math.round((p.correctAnswers / p.totalAnswers) * 100) : 0;
          const unlocked = profile?.unlockedLevels.includes(meta.level);
          const totalCoursesForLevel =
            courses.filter((c) => c.level === meta.level).length || bankStats.perLevelCourses;
          const levelPalette = LEVEL_COLORS[meta.level];
          return (
            <div
              key={meta.level}
              className={`rounded-2xl bg-white dark:bg-slate-900 border p-5 ${
                unlocked ? levelPalette.border : 'border-slate-200 dark:border-slate-800 opacity-85'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`px-2.5 py-0.5 rounded-md text-xs font-bold ${levelPalette.badge}`}>
                  {meta.level}
                </span>
                <span className="text-xs text-slate-500">
                  {unlocked ? 'Débloqué' : 'Verrouillé'}
                </span>
              </div>
              <h3 className="mt-3 font-bold text-slate-900 dark:text-white">{meta.title}</h3>
              <div className="mt-4 space-y-2 text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                <div className="flex justify-between">
                  <span>XP du niveau</span>
                  <span className="font-semibold">
                    {p?.levelXp || 0} / {meta.goalXp}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Cours terminés</span>
                  <span className="font-semibold">
                    {p?.completedLessons.length || 0} / {totalCoursesForLevel}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Parties jouées</span>
                  <span className="font-semibold">{p?.gamesPlayed || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span>Précision moyenne</span>
                  <span className="font-semibold">{acc}%</span>
                </div>
                <div className="flex justify-between">
                  <span>Évaluation finale</span>
                  <span className="font-semibold">
                    {p?.evaluationPassed ? `Réussie (${p.evaluationScore}%)` : 'À passer'}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent sessions table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold">Historique récent des sessions</h2>
          <button
            onClick={() => navigate('games-hub')}
            className="text-xs font-semibold text-amber-700 dark:text-amber-400 hover:underline"
          >
            Nouvelle partie →
          </button>
        </div>
        {sessions.length === 0 ? (
          <p className="text-sm text-slate-500">Aucune session enregistrée pour l’instant.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                  <th className="py-2 pr-4">Jeu</th>
                  <th className="py-2 pr-4">Niveau</th>
                  <th className="py-2 pr-4">Score</th>
                  <th className="py-2 pr-4">Précision</th>
                  <th className="py-2">XP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 tabular-nums">
                {sessions.slice(0, 12).map((s, idx) => (
                  <tr key={s.id || idx}>
                    <td className="py-2.5 pr-4 font-medium">{s.gameId}</td>
                    <td className="py-2.5 pr-4">{s.level}</td>
                    <td className="py-2.5 pr-4">
                      {s.score} / {s.maxScore}
                    </td>
                    <td className="py-2.5 pr-4">{s.accuracy}%</td>
                    <td className="py-2.5 font-semibold text-amber-700 dark:text-amber-400">
                      +{s.xpEarned}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export const AccountManagementScreen: React.FC = () => {
  const { firebaseUser, privateAccount, profile, progressByLevel, logout } = useApp();
  const [statusMsg, setStatusMsg] = useState('');

  const handlePasswordReset = async () => {
    if (!firebaseUser?.email) return;
    try {
      await sendPasswordResetEmail(auth, firebaseUser.email);
      setStatusMsg(`Un e-mail de réinitialisation a été envoyé à ${firebaseUser.email}.`);
    } catch (e) {
      setStatusMsg(e instanceof Error ? e.message : 'Erreur lors de l’envoi.');
    }
  };

  const handleExport = () => {
    const payload = JSON.stringify({ profile, progressByLevel, exportedAt: new Date().toISOString() }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `deutsch-amusum-export-${profile?.currentLevel || 'A1'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Gestion du compte</h1>

      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-500">Adresse e-mail</span>
          <span className="font-medium">{privateAccount?.email || firebaseUser?.email}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-500">Statut de vérification</span>
          <span className="font-semibold text-emerald-600">
            {firebaseUser?.emailVerified ? 'Vérifié' : 'En attente'}
          </span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-500">Rôle</span>
          <span className="font-medium">{profile?.role || 'learner'}</span>
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-3">
          <button
            onClick={handlePasswordReset}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
          >
            Réinitialiser mon mot de passe
          </button>
          <button
            onClick={handleExport}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
          >
            Exporter mes données (JSON)
          </button>
          {firebaseUser && !firebaseUser.emailVerified && (
            <button
              onClick={() => void sendEmailVerification(firebaseUser)}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-600 text-white text-xs font-semibold"
            >
              Renvoyer l’e-mail de vérification
            </button>
          )}
          <button
            onClick={() => void logout()}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-semibold"
          >
            <LogOut className="w-4 h-4" />
            Déconnexion
          </button>
        </div>

        {statusMsg && <p className="text-xs text-emerald-600 font-medium">{statusMsg}</p>}
      </div>
    </div>
  );
};
