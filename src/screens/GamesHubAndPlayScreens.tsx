import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  Eye,
  Flame,
  Gamepad2,
  Headphones,
  Lightbulb,
  Lock,
  MessageSquare,
  RotateCcw,
  Sparkles,
  Swords,
  Trophy,
  Volume2,
  XCircle,
} from 'lucide-react';
import { collection, getDocs, limit, query, where } from 'firebase/firestore';
import { useApp } from '../context/AppContext';
import { db } from '../lib/firebase';
import { BADGE_CATALOG, GAMES_CATALOG, LEVEL_COLORS } from '../lib/gamesMeta';
import { getOfflineQuestions } from '../lib/offlineDb';
import { fetchStudioGermanAudio, playSoundEffect, speakGerman } from '../lib/speech';
import { GENERATED_IMAGES, SafeImage, SceneIllustration } from '../components/common/VisualAssets';
import type { GameId, QuestionItem } from '../types/learning';

const UMLAUT_CHARS = ['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü'];

function norm(v: string): string {
  return v
    .trim()
    .toLowerCase()
    .replace(/[.,!?;:"'«»„“]/g, '')
    .replace(/\s+/g, ' ');
}

export const GamesHubScreen: React.FC = () => {
  const { activeLevel, setSelectedGameId, navigate, sessions, bankStats, courses } = useApp();
  const [catFilter, setCatFilter] = useState<string>('all');

  const categories = ['all', 'Vocabulaire', 'Grammaire', 'Écoute & Oral', 'Compréhension & Dialogue'];
  const filteredGames = useMemo(
    () => (catFilter === 'all' ? GAMES_CATALOG : GAMES_CATALOG.filter((g) => g.category === catFilter)),
    [catFilter]
  );

  const levelSessions = sessions.filter((s) => s.level === activeLevel);
  const levelCoursesCount =
    courses.filter((c) => c.level === activeLevel).length || bankStats.perLevelCourses;
  const palette = LEVEL_COLORS[activeLevel];

  return (
    <div className="space-y-6">
      <div className={`rounded-3xl ${palette.heroGradient} border ${palette.border} p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4 shadow-xs`}>
        <div>
          <p className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
            <span className={`font-bold ${palette.textAccent}`}>Espace {activeLevel}</span>
            {' · '}
            20 jeux éducatifs · {bankStats.perLevelQuestions.toLocaleString('fr-FR')} questions uniques
          </p>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
            Salle des jeux & défis ({activeLevel})
          </h1>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => navigate('courses')}
            className={`inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl border text-xs font-semibold ${palette.softBg} ${palette.border} ${palette.textAccent}`}
          >
            <BookOpen className="w-4 h-4" />
            Cours {activeLevel} ({levelCoursesCount})
          </button>
          <button
            onClick={() => navigate('leaderboard')}
            className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-slate-300 dark:border-slate-700 text-xs font-semibold"
          >
            <Trophy className="w-4 h-4 text-amber-600" />
            Classement général
          </button>
        </div>
      </div>

      {/* Featured Village Adventure Banner */}
      <div className="rounded-3xl overflow-hidden bg-slate-950 text-white border border-slate-800 grid grid-cols-1 lg:grid-cols-12 shadow-md">
        <div className="lg:col-span-4 relative min-h-[180px]">
          <SafeImage
            src={GENERATED_IMAGES.villageBanner}
            alt="Dorf-Abenteuer : exploration des 4 villages allemands"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-slate-950/75 via-slate-950/25 to-transparent" />
        </div>
        <div className="lg:col-span-8 p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-amber-400">
              Mode Aventure RPG · 4 Villages explorables · Dialogues PNJ avec conséquences
            </p>
            <h2 className="mt-1 text-xl font-bold">
              Dorf-Abenteuer : explorez Sonnental, Flussschloss, Düsterwald & Nordhafen
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
              Choisissez votre personnage, parcourez les rues de chaque village et répondez aux habitants en allemand. Réussissez pour obtenir les sceaux et continuer, ou subissez les insultes du PNJ qui vous chasse dans la rue !
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => navigate('village-adventure')}
              className="inline-flex items-center gap-2 min-h-[42px] px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs sm:text-sm transition whitespace-nowrap shrink-0"
            >
              <Compass className="w-4 h-4" />
              Lancer l’aventure des villages
            </button>
            <span className="text-xs text-slate-400">
              4 héros · Sauvegarde automatique · XP cumulés
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCatFilter(cat)}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition whitespace-nowrap shrink-0 ${
              catFilter === cat
                ? `${palette.bar} text-white border-transparent`
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
            }`}
          >
            {cat === 'all' ? 'Tous les 20 jeux' : cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredGames.map((game) => {
          const gameSessions = levelSessions.filter((s) => s.gameId === game.id);
          const playedCount = gameSessions.length;
          const bestAcc =
            playedCount > 0 ? Math.max(...gameSessions.map((s) => s.accuracy || 0)) : null;
          return (
            <div
              key={game.id}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col justify-between hover:border-amber-500 hover:shadow-xs transition"
            >
              <div className="h-1 w-full" style={{ backgroundColor: game.accentHex }} />
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span style={{ color: game.accentHex }} className="font-bold">
                      {game.category}
                    </span>
                    <span className="tabular-nums">
                      {bankStats.perGameQuestions} questions {activeLevel}
                    </span>
                  </div>
                  <h2 className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
                    {game.title}
                  </h2>
                  <p className={`text-xs font-semibold ${palette.textAccent}`}>
                    {game.subtitleFr}
                  </p>
                  <p className="mt-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {game.mechanicSummary}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                  <span className="text-xs text-slate-500 tabular-nums">
                    {playedCount > 0
                      ? `${playedCount} partie(s) · Record ${bestAcc}%`
                      : 'Nouveau défi'}
                  </span>
                  <button
                    onClick={() => {
                      setSelectedGameId(game.id);
                      navigate('game-play');
                    }}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold whitespace-nowrap shrink-0"
                  >
                    <Gamepad2 className="w-3.5 h-3.5" />
                    Jouer
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];
const SERIES_SIZE = 15;

const VISUAL_STAGE_GAMES = new Set<GameId>([
  'bildermeister',
  'bildbeschreiber',
  'wortjaeger',
  'artikelduell',
  'sprachschatz',
  'sprachduell',
  'alltagssimulator',
  'uebersetzungsduell',
  'konjugationsblitz',
  'synonymduell',
  'lueckentext',
  'redemittel',
  'kursmeister',
  'kasustrainer',
]);

export const GamePlayScreen: React.FC = () => {
  const {
    activeLevel,
    selectedGameId,
    audioSpeed,
    recordMistake,
    recordGameResult,
    navigate,
    firebaseUser,
    bankStats,
  } = useApp();

  const gameMeta = GAMES_CATALOG.find((g) => g.id === selectedGameId) || GAMES_CATALOG[0];

  // Allow ordered progression through all questions (series of 15) or random shuffle
  const [batchMode, setBatchMode] = useState<'ordered' | 'random'>('ordered');
  const [serieIndex, setSerieIndex] = useState(0);

  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [totalAvailable, setTotalAvailable] = useState(bankStats.perGameQuestions);
  const [loading, setLoading] = useState(true);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [mistakesCount, setMistakesCount] = useState(0);
  const [startedAt, setStartedAt] = useState(() => Date.now());

  // Per-question interactive states
  const [selectedOption, setSelectedOption] = useState('');
  const [typedText, setTypedText] = useState('');
  const [tileOrder, setTileOrder] = useState<number[]>([]);
  const [clickedSegment, setClickedSegment] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [checked, setChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  // Gedächtnisprofi memory board reveal phase
  const [memoryPhase, setMemoryPhase] = useState<'memorize' | 'recall'>('memorize');
  const [flippedCard, setFlippedCard] = useState<number | null>(null);

  // Sprachduell timed opponent HUD
  const [duelSeconds, setDuelSeconds] = useState(18);
  const [opponentScore, setOpponentScore] = useState(0);

  // Studio TTS loading
  const [studioLoading, setStudioLoading] = useState(false);

  // Reset to Série 1 when switching game or level
  useEffect(() => {
    setSerieIndex(0);
    setBatchMode('ordered');
  }, [activeLevel, selectedGameId]);

  useEffect(() => {
    let active = true;
    const loadQuestions = async () => {
      setLoading(true);
      setIdx(0);
      setScore(0);
      setMistakesCount(0);
      setOpponentScore(0);
      setStartedAt(Date.now());
      setChecked(false);
      setSelectedOption('');
      setTypedText('');
      setTileOrder([]);
      setClickedSegment(null);
      setShowHint(false);
      setMemoryPhase('memorize');

      const offset = batchMode === 'ordered' ? serieIndex * SERIES_SIZE : 0;
      const shuffleParam = batchMode === 'random' ? '1' : '0';

      let pool: QuestionItem[] = [];
      let total = bankStats.perGameQuestions;
      try {
        const res = await fetch(
          `/api/questions?level=${activeLevel}&game=${selectedGameId}&limit=${SERIES_SIZE}&offset=${offset}&shuffle=${shuffleParam}`
        );
        if (res.ok) {
          const data = (await res.json()) as { items: QuestionItem[]; totalAvailable?: number };
          pool = data.items;
          if (typeof data.totalAvailable === 'number') {
            total = data.totalAvailable;
          }
        }
      } catch {
        // Offline fallback below
      }

      if (pool.length === 0) {
        pool = await getOfflineQuestions(activeLevel, selectedGameId, SERIES_SIZE);
      }

      // Include any admin-created custom questions in random mode or first series
      if (firebaseUser?.emailVerified && navigator.onLine && (batchMode === 'random' || serieIndex > 0)) {
        try {
          const snap = await getDocs(
            query(
              collection(db, 'customQuestions'),
              where('level', '==', activeLevel),
              limit(20)
            )
          );
          const custom = snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<QuestionItem, 'id'>) }))
            .filter((q) => q.gameId === selectedGameId)
            .slice(0, 3);
          if (custom.length > 0) {
            pool = [...custom, ...pool].slice(0, SERIES_SIZE);
          }
        } catch {
          // Ignore if offline
        }
      }

      if (active) {
        setQuestions(pool);
        setTotalAvailable(total);
        setLoading(false);
      }
    };
    void loadQuestions();
    return () => {
      active = false;
    };
  }, [activeLevel, selectedGameId, firebaseUser, batchMode, serieIndex]);

  const current = questions[idx];

  // Auto-reset question state on advance
  useEffect(() => {
    setSelectedOption('');
    setTypedText('');
    setTileOrder([]);
    setClickedSegment(null);
    setShowHint(false);
    setChecked(false);
    setIsCorrect(false);
    setDuelSeconds(18);
    if (selectedGameId === 'gedaechtnisprofi') {
      setMemoryPhase('memorize');
    }
  }, [idx, selectedGameId]);

  // Sprachduell countdown timer
  useEffect(() => {
    if (selectedGameId !== 'sprachduell' || checked || loading || !current) return;
    if (duelSeconds <= 0) {
      setOpponentScore((o) => o + 1);
      setChecked(true);
      setIsCorrect(false);
      return;
    }
    const timer = setTimeout(() => setDuelSeconds((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [selectedGameId, duelSeconds, checked, loading, current]);

  const evaluateAnswer = async (userAnswerRaw: string) => {
    if (!current || checked) return;
    const accepted = [current.answer, ...(current.acceptedAnswers || [])].map(norm);
    const ok = accepted.includes(norm(userAnswerRaw));
    setChecked(true);
    setIsCorrect(ok);

    if (ok) {
      playSoundEffect('correct');
      setScore((s) => s + 1);
      if (selectedGameId === 'sprachduell' && duelSeconds < 8) {
        setOpponentScore((o) => o + 1);
      }
      if (current.audioText) {
        speakGerman(current.audioText, audioSpeed);
      }
    } else {
      playSoundEffect('wrong');
      setMistakesCount((m) => m + 1);
      if (selectedGameId === 'sprachduell') {
        setOpponentScore((o) => o + 1);
      }
      await recordMistake({
        level: activeLevel,
        sourceType: 'game',
        sourceId: current.id,
        prompt: current.prompt,
        userAnswer: userAnswerRaw || '(aucune réponse)',
        correctAnswer: current.answer,
        explanation: current.explanation,
        resolved: false,
        attempts: 1,
      });
    }
  };

  const handleSubmit = async () => {
    if (!current) return;
    if (selectedGameId === 'wortjaeger') {
      const built = tileOrder.map((i) => (current.tiles || [])[i]).join('');
      await evaluateAnswer(built);
    } else if (selectedGameId === 'satzarchitekt') {
      const built = tileOrder.map((i) => (current.tiles || [])[i]).join(' ');
      await evaluateAnswer(built);
    } else if (selectedGameId === 'diktatmeister') {
      await evaluateAnswer(typedText);
    } else {
      await evaluateAnswer(selectedOption);
    }
  };

  const handleNextOrFinish = async () => {
    if (idx + 1 < questions.length) {
      setIdx((i) => i + 1);
    } else {
      const maxScore = Math.max(questions.length, 1);
      const accuracy = Math.round((score / maxScore) * 100);
      const xpEarned = score * 12 + (accuracy >= 70 ? 25 : 10);
      const durationSec = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
      playSoundEffect('levelup');
      await recordGameResult({
        gameId: selectedGameId,
        level: activeLevel,
        score,
        maxScore,
        xpEarned,
        accuracy,
        durationSec,
        mistakesCount,
      });
      navigate('results');
    }
  };

  const handlePlayStudio = async (text: string) => {
    setStudioLoading(true);
    const dataUrl = await fetchStudioGermanAudio(text);
    setStudioLoading(false);
    if (dataUrl) {
      const audio = new Audio(dataUrl);
      audio.playbackRate = audioSpeed;
      void audio.play();
    } else {
      speakGerman(text, audioSpeed);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 text-center text-sm text-slate-500">
        Préparation de la partie {gameMeta.title} ({activeLevel})…
      </div>
    );
  }

  if (!current) {
    return (
      <div className="max-w-2xl mx-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center space-y-4">
        <p className="text-sm text-slate-500">
          Aucune question disponible pour {gameMeta.title} ({activeLevel}) hors connexion.
        </p>
        <button
          onClick={() => navigate('offline-downloads')}
          className="min-h-[44px] px-5 py-2 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold"
        >
          Télécharger le pack {activeLevel}
        </button>
      </div>
    );
  }

  const canSubmit =
    selectedGameId === 'wortjaeger' || selectedGameId === 'satzarchitekt'
      ? tileOrder.length > 0
      : selectedGameId === 'diktatmeister'
      ? typedText.trim().length > 0
      : Boolean(selectedOption);

  const totalSeries = Math.max(1, Math.ceil(totalAvailable / SERIES_SIZE));
  const globalQuestionNumber =
    batchMode === 'ordered' ? serieIndex * SERIES_SIZE + idx + 1 : idx + 1;
  const globalTotal = batchMode === 'ordered' ? totalAvailable : questions.length;
  const showVisualStage =
    (VISUAL_STAGE_GAMES.has(selectedGameId) || checked) &&
    Boolean(current.imageUrl || current.sceneKey);

  const handleStageAudio = () => {
    if (selectedGameId === 'bildermeister' && !checked) {
      speakGerman(current.prompt, audioSpeed);
    } else {
      speakGerman(current.audioText || current.answer, audioSpeed);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Top Game HUD */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={() => navigate('games-hub')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:underline whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          Quitter la partie
        </button>

        <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold tabular-nums">
          <span className={`px-2 py-0.5 rounded font-bold ${LEVEL_COLORS[activeLevel].badge}`}>
            {activeLevel}
          </span>
          <span>{gameMeta.title}</span>
          {selectedGameId === 'kursmeister' && (
            <button
              onClick={() => navigate('courses')}
              className="px-2.5 py-1 rounded-lg border border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 hover:underline whitespace-nowrap"
            >
              Revoir les cours {activeLevel}
            </button>
          )}
          <span aria-hidden="true">·</span>
          <span>
            Question {globalQuestionNumber} / {globalTotal}
          </span>
          <span aria-hidden="true">·</span>
          <span className="text-emerald-600 dark:text-emerald-400">Score : {score}</span>
          <select
            aria-label="Choisir la série de questions"
            value={batchMode === 'random' ? 'random' : String(serieIndex)}
            onChange={(e) => {
              const val = e.target.value;
              if (val === 'random') {
                setBatchMode('random');
              } else {
                setBatchMode('ordered');
                setSerieIndex(Number(val));
              }
            }}
            className="min-h-[34px] px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200"
          >
            {Array.from({ length: totalSeries }, (_, s) => {
              const startQ = s * SERIES_SIZE + 1;
              const endQ = Math.min((s + 1) * SERIES_SIZE, totalAvailable);
              return (
                <option key={s} value={String(s)}>
                  Série {s + 1} (Q {startQ}–{endQ})
                </option>
              );
            })}
            <option value="random">Mode aléatoire</option>
          </select>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
        <div
          className="h-full transition-all duration-300"
          style={{
            width: `${((idx + (checked ? 1 : 0)) / Math.max(questions.length, 1)) * 100}%`,
            backgroundColor: gameMeta.accentHex,
          }}
        />
      </div>

      {/* Main Distinct Game Surface */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6">
        {/* Sprachduell Opponent Versus HUD */}
        {selectedGameId === 'sprachduell' && (
          <div className="rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs font-bold text-rose-700 dark:text-rose-300">
              <Swords className="w-4 h-4" />
              <span>Vous ({score}) vs Rival Otto-Bot ({opponentScore})</span>
            </div>
            <div className="flex items-center gap-1.5 text-sm font-mono font-bold tabular-nums text-rose-700 dark:text-rose-300">
              <Clock className="w-4 h-4" />
              <span>{duelSeconds}s</span>
            </div>
          </div>
        )}

        {/* Word-Adapted Visual Stage (real photograph or unique bespoke SVG illustration) */}
        {showVisualStage && (
          <div className="space-y-3">
            <SceneIllustration
              sceneKey={current.sceneKey}
              imageUrl={current.imageUrl}
              label={current.category}
              onAudioClick={handleStageAudio}
              audioLabel={
                selectedGameId === 'bildermeister' && !checked
                  ? 'Écouter la question en allemand'
                  : 'Écouter la prononciation en allemand'
              }
            />
            {selectedGameId === 'bildbeschreiber' &&
              current.sceneDetails &&
              current.sceneDetails.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {current.sceneDetails.map((det, dIdx) => (
                    <div
                      key={dIdx}
                      className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 text-xs text-center font-medium text-slate-700 dark:text-slate-300"
                    >
                      {det}
                    </div>
                  ))}
                </div>
              )}
          </div>
        )}

        {/* Hördetektiv & Diktatmeister Audio Console */}
        {(selectedGameId === 'hoerdetektiv' || selectedGameId === 'diktatmeister') && (
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2.5">
              <button
                onClick={() => speakGerman(current.audioText || '', audioSpeed)}
                className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold whitespace-nowrap shrink-0"
              >
                <Headphones className="w-4 h-4" />
                Écouter ({audioSpeed.toFixed(2)}x)
              </button>
              <button
                onClick={() => speakGerman(current.audioText || '', 0.7)}
                className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-600 text-xs font-semibold whitespace-nowrap shrink-0"
              >
                Vitesse lente
              </button>
              <button
                onClick={() => void handlePlayStudio(current.audioText || '')}
                disabled={studioLoading}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl border border-amber-300 dark:border-amber-700 text-xs font-semibold text-amber-700 dark:text-amber-300 whitespace-nowrap shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {studioLoading ? 'Audio IA…' : 'Voix Studio'}
              </button>
            </div>
          </div>
        )}

        {/* Dialogmeister Conversation Bubbles */}
        {selectedGameId === 'dialogmeister' && current.dialogueContext && (
          <div className="space-y-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 p-4 border border-slate-200 dark:border-slate-700">
            {current.dialogueContext.map((turn, tIdx) => (
              <div
                key={tIdx}
                className={`p-3 rounded-xl text-sm ${
                  tIdx === 0
                    ? 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 mr-8'
                    : 'bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 ml-8'
                }`}
              >
                <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                  <span className="font-bold flex items-center gap-1">
                    <MessageSquare className="w-3.5 h-3.5" />
                    {turn.speaker}
                  </span>
                  {turn.line !== '…' && (
                    <button
                      onClick={() => speakGerman(turn.line, audioSpeed)}
                      className="text-amber-600"
                      aria-label="Écouter la réplique"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <p className="font-medium text-slate-900 dark:text-white">{turn.line}</p>
              </div>
            ))}
          </div>
        )}

        {/* Gedächtnisprofi Two-Phase Memory Card Board */}
        {selectedGameId === 'gedaechtnisprofi' && current.pairs && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-teal-700 dark:text-teal-400">
                {memoryPhase === 'memorize'
                  ? 'Phase 1 : Mémorisez ces 4 paires puis passez au rappel'
                  : 'Phase 2 : Rappel de mémoire actif'}
              </span>
              {memoryPhase === 'memorize' && (
                <button
                  onClick={() => setMemoryPhase('recall')}
                  className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-lg bg-teal-600 text-white text-xs font-semibold"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Cacher & répondre
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {current.pairs.map((p, pIdx) => (
                <button
                  key={pIdx}
                  type="button"
                  onClick={() => {
                    setFlippedCard(flippedCard === pIdx ? null : pIdx);
                    speakGerman(p.de, audioSpeed);
                  }}
                  className="p-3 rounded-xl border border-teal-200 dark:border-teal-800 bg-teal-50/60 dark:bg-teal-950/30 text-center"
                >
                  <p className="text-xs font-bold text-slate-900 dark:text-white">
                    {memoryPhase === 'memorize' || flippedCard === pIdx ? p.de : 'Carte cachée'}
                  </p>
                  <p className="text-xs text-teal-700 dark:text-teal-300 mt-1">
                    {memoryPhase === 'memorize' ? p.fr : 'Touchez pour écouter'}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Grammatikdetektiv Clickable Token Inspector */}
        {selectedGameId === 'grammatikdetektiv' && current.segments && (
          <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-900 space-y-2">
            <p className="text-xs font-semibold text-purple-700 dark:text-purple-300">
              1. Inspectez la phrase et cliquez sur le mot suspect :
            </p>
            <div className="flex flex-wrap gap-2">
              {current.segments.map((seg, sIdx) => {
                const isFaulty = checked && sIdx === current.faultyIndex;
                const isPicked = clickedSegment === sIdx;
                return (
                  <button
                    key={sIdx}
                    type="button"
                    disabled={checked}
                    onClick={() => setClickedSegment(sIdx)}
                    className={`px-3 py-1.5 rounded-lg border text-sm font-semibold transition ${
                      isFaulty
                        ? 'border-red-500 bg-red-100 dark:bg-red-900/50 text-red-900 dark:text-red-100'
                        : isPicked
                        ? 'border-purple-600 bg-purple-600 text-white'
                        : 'border-purple-200 dark:border-purple-800 bg-white dark:bg-slate-900'
                    }`}
                  >
                    {seg}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* German Question + French Instruction + Audio & Hint Controls */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span>
              {current.category} · Question {globalQuestionNumber}/{globalTotal}
            </span>
            <div className="flex items-center gap-2">
              {current.hintFr && (
                <button
                  type="button"
                  onClick={() => setShowHint((h) => !h)}
                  className="inline-flex items-center gap-1 min-h-[34px] px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-amber-500 whitespace-nowrap shrink-0"
                >
                  <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                  {showHint ? 'Masquer l’indice' : 'Indice'}
                </button>
              )}
              <button
                type="button"
                onClick={() => speakGerman(current.prompt, audioSpeed)}
                className="inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs font-semibold text-amber-800 dark:text-amber-300 whitespace-nowrap shrink-0"
                aria-label="Écouter la question en allemand"
              >
                <Volume2 className="w-3.5 h-3.5" />
                Écouter la question
              </button>
            </div>
          </div>

          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug">
            {current.prompt.includes('______')
              ? current.prompt.split('______').map((part, pIdx, arr) => (
                  <React.Fragment key={pIdx}>
                    {part}
                    {pIdx < arr.length - 1 && (
                      <span className="inline-block min-w-[76px] mx-1 px-2 py-0.5 rounded-lg border-b-2 border-dashed border-amber-500 bg-amber-50/70 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200 text-center">
                        {checked ? current.answer : selectedOption || '______'}
                      </span>
                    )}
                  </React.Fragment>
                ))
              : current.prompt}
          </h2>
          {current.promptFr && (
            <p className="text-sm text-slate-600 dark:text-slate-300">{current.promptFr}</p>
          )}
          {showHint && current.hintFr && (
            <p className="text-xs font-medium text-amber-700 dark:text-amber-400 bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 rounded-xl px-3 py-2">
              {current.hintFr}
            </p>
          )}
        </div>

        {/* Mechanic 1: Wortjäger (Letter Tiles) or Satzarchitekt (Word Tiles) */}
        {(selectedGameId === 'wortjaeger' || selectedGameId === 'satzarchitekt') && current.tiles && (
          <div className="space-y-4">
            <div className="min-h-[64px] p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-dashed border-slate-300 dark:border-slate-700 flex flex-wrap gap-2 items-center">
              {tileOrder.length === 0 ? (
                <span className="text-xs text-slate-400">
                  {selectedGameId === 'wortjaeger'
                    ? 'Touchez les lettres ci-dessous dans l’ordre…'
                    : 'Touchez les blocs de mots ci-dessous pour construire la phrase…'}
                </span>
              ) : (
                tileOrder.map((tIdx, pos) => (
                  <button
                    key={`${tIdx}-${pos}`}
                    disabled={checked}
                    onClick={() => setTileOrder((prev) => prev.filter((_, p) => p !== pos))}
                    className="px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 font-bold text-sm"
                  >
                    {current.tiles?.[tIdx]}
                  </button>
                ))
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {current.tiles.map((t, tIdx) => {
                const used = tileOrder.includes(tIdx);
                return (
                  <button
                    key={`${t}-${tIdx}`}
                    disabled={used || checked}
                    onClick={() => setTileOrder((prev) => [...prev, tIdx])}
                    className={`min-w-[44px] min-h-[44px] px-3.5 py-2 rounded-xl border text-sm font-bold transition ${
                      used
                        ? 'opacity-25 border-slate-200 dark:border-slate-800'
                        : 'border-slate-300 dark:border-slate-700 hover:border-amber-500 bg-white dark:bg-slate-900'
                    }`}
                  >
                    {t}
                  </button>
                );
              })}
              <button
                type="button"
                disabled={checked}
                onClick={() => setTileOrder([])}
                className="min-h-[44px] px-3 rounded-xl text-xs font-semibold text-slate-500 inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Effacer
              </button>
            </div>
          </div>
        )}

        {/* Mechanic 2: Diktatmeister (Typing + Umlaut Keyboard) */}
        {selectedGameId === 'diktatmeister' && (
          <div className="space-y-3">
            <input
              type="text"
              disabled={checked}
              value={typedText}
              onChange={(e) => setTypedText(e.target.value)}
              placeholder="Écrivez exactement ce que vous entendez…"
              className="w-full min-h-[48px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
            />
            <div className="flex flex-wrap gap-1.5">
              {UMLAUT_CHARS.map((ch) => (
                <button
                  key={ch}
                  type="button"
                  disabled={checked}
                  onClick={() => setTypedText((p) => p + ch)}
                  className="min-w-[40px] min-h-[40px] rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold hover:border-amber-500"
                >
                  {ch}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Mechanic 3: A / B / C / D Option Cards */}
        {selectedGameId !== 'wortjaeger' &&
          selectedGameId !== 'satzarchitekt' &&
          selectedGameId !== 'diktatmeister' &&
          current.options && (
            <div
              className={`grid gap-3 ${
                selectedGameId === 'artikelduell'
                  ? 'grid-cols-2 sm:grid-cols-4'
                  : 'grid-cols-1 sm:grid-cols-2'
              }`}
            >
              {current.options.map((opt, optIdx) => {
                const chosen = selectedOption === opt;
                const right = checked && opt === current.answer;
                const wrong = checked && chosen && opt !== current.answer;
                const letter = OPTION_LETTERS[optIdx] || String(optIdx + 1);
                return (
                  <button
                    key={opt}
                    disabled={checked}
                    onClick={() => {
                      setSelectedOption(opt);
                      if (selectedGameId === 'gedaechtnisprofi') {
                        setMemoryPhase('recall');
                      }
                    }}
                    className={`min-h-[52px] p-3.5 rounded-2xl border text-left text-sm font-semibold transition flex items-center gap-3 ${
                      right
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100'
                        : wrong
                        ? 'border-red-500 bg-red-50 dark:bg-red-950/40 text-red-900 dark:text-red-100'
                        : chosen
                        ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-slate-900 dark:text-white'
                        : 'border-slate-200 dark:border-slate-700 hover:border-slate-400 text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                        right
                          ? 'bg-emerald-600 text-white'
                          : wrong
                          ? 'bg-red-600 text-white'
                          : chosen
                          ? 'bg-amber-500 text-slate-950'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {letter}
                    </span>
                    <span className="flex-1 leading-snug">{opt}</span>
                  </button>
                );
              })}
            </div>
          )}

        {/* Complete Pedagogical Correction Card */}
        {checked && (
          <div
            className={`p-5 rounded-2xl border space-y-3 ${
              isCorrect
                ? 'border-emerald-300 bg-emerald-50/80 dark:bg-emerald-950/30 text-emerald-950 dark:text-emerald-100'
                : 'border-red-300 bg-red-50/80 dark:bg-red-950/30 text-red-950 dark:text-red-100'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-bold flex items-center gap-2 text-sm">
                {isCorrect ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    Richtig ! Bonne réponse : {current.answer}
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 text-red-600 shrink-0" />
                    Bonne réponse : {current.answer}
                  </>
                )}
              </p>
              <button
                type="button"
                onClick={() => speakGerman(current.audioText || current.answer, audioSpeed)}
                className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white whitespace-nowrap shrink-0"
              >
                <Volume2 className="w-4 h-4 text-amber-600" />
                Prononciation
              </button>
            </div>

            <div className="text-xs sm:text-sm space-y-2 pt-1">
              <p>
                <span className="font-semibold">Correction en français : </span>
                {current.explanation}
              </p>

              {current.grammarNote && (
                <p className="flex items-start gap-2">
                  <BookOpen className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>
                    <span className="font-semibold">À retenir : </span>
                    {current.grammarNote}
                  </span>
                </p>
              )}

              {current.exampleDe && (
                <div className="pt-2 border-t border-black/10 dark:border-white/10 flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">
                      Exemple : {current.exampleDe}
                    </p>
                    {current.exampleFr && (
                      <p className="text-slate-600 dark:text-slate-300 mt-0.5">
                        ({current.exampleFr})
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => speakGerman(current.exampleDe || '', audioSpeed)}
                    className="inline-flex items-center gap-1 min-h-[34px] px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 shrink-0"
                    aria-label="Écouter la phrase d'exemple"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-amber-600" />
                    Exemple
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Action Footer */}
        <div className="flex justify-end gap-3 pt-2">
          {!checked ? (
            <button
              onClick={() => void handleSubmit()}
              disabled={!canSubmit}
              className="min-h-[44px] px-6 py-2.5 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              Valider la réponse
            </button>
          ) : (
            <button
              onClick={() => void handleNextOrFinish()}
              className="min-h-[44px] px-6 py-2.5 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold whitespace-nowrap shrink-0"
            >
              {idx + 1 < questions.length ? 'Question suivante →' : 'Voir les résultats'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export const ResultsScreen: React.FC = () => {
  const { lastResult, navigate } = useApp();
  const game = GAMES_CATALOG.find((g) => g.id === lastResult?.gameId);

  if (!lastResult) {
    return (
      <div className="max-w-xl mx-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center">
        <p className="text-sm text-slate-500">Aucun résultat récent à afficher.</p>
        <button
          onClick={() => navigate('games-hub')}
          className="mt-4 min-h-[44px] px-5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold"
        >
          Ouvrir les jeux
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center space-y-6">
      <div className="w-20 h-20 rounded-2xl overflow-hidden mx-auto border border-slate-200 dark:border-slate-700">
        <SafeImage src={GENERATED_IMAGES.mascot} alt="Otto félicite" className="w-full h-full object-cover" />
      </div>

      <div>
        <p className="text-xs font-semibold text-amber-600 dark:text-amber-400">
          {game?.title || lastResult.gameId} · Niveau {lastResult.level}
        </p>
        <h1 className="mt-1 text-3xl font-bold text-slate-900 dark:text-white">
          {lastResult.accuracy >= 70 ? 'Ausgezeichnet ! Très belle partie' : 'Gut gemacht ! Continuez ainsi'}
        </h1>
      </div>

      <div className="grid grid-cols-3 gap-4 text-left">
        <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 p-4">
          <p className="text-xs text-slate-500">Score</p>
          <p className="text-2xl font-bold tabular-nums mt-1">
            {lastResult.score} / {lastResult.maxScore}
          </p>
        </div>
        <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 p-4">
          <p className="text-xs text-slate-500">Précision</p>
          <p className="text-2xl font-bold tabular-nums mt-1">{lastResult.accuracy}%</p>
        </div>
        <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/30 p-4">
          <p className="text-xs text-amber-700 dark:text-amber-300">XP gagnés</p>
          <p className="text-2xl font-bold tabular-nums text-amber-700 dark:text-amber-300 mt-1">
            +{lastResult.xpEarned}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <button
          onClick={() => navigate('game-play')}
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold"
        >
          Rejouer une série
        </button>
        {lastResult.mistakesCount > 0 && (
          <button
            onClick={() => navigate('error-review')}
            className="min-h-[44px] px-5 py-2.5 rounded-xl border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold"
          >
            Réviser les {lastResult.mistakesCount} erreur(s)
          </button>
        )}
        <button
          onClick={() => navigate('games-hub')}
          className="min-h-[44px] px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
        >
          Tous les 20 jeux
        </button>
      </div>
    </div>
  );
};

export const LeaderboardScreen: React.FC = () => {
  const { leaderboard, profile } = useApp();

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Classement général</h1>
        <p className="text-sm text-slate-500">
          Classement en temps réel des apprenants DEUTSCH AMUSUM (données publiques sans PII).
        </p>
      </div>

      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
        {leaderboard.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500">
            Le classement se chargera dès que des joueurs auront accumulé des XP.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {leaderboard.map((entry, idx) => {
              const isMe = entry.uid === profile?.uid;
              return (
                <div
                  key={entry.uid}
                  className={`p-4 flex items-center justify-between gap-4 ${
                    isMe ? 'bg-amber-50/70 dark:bg-amber-950/20' : ''
                  }`}
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <span className="w-7 text-center font-bold tabular-nums text-slate-500">
                      #{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                        {entry.displayName} {isMe ? '(Vous)' : ''}
                      </p>
                      <p className="text-xs text-slate-500">
                        Niveau {entry.currentLevel} · {entry.badgesCount} badge(s) · {entry.streakDays}j série
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-base font-bold tabular-nums text-amber-700 dark:text-amber-400">
                      {entry.xp} XP
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export const DailyChallengesScreen: React.FC = () => {
  const { activeLevel, progressByLevel, errors, navigate, setSelectedGameId } = useApp();
  const prog = progressByLevel[activeLevel];
  const resolvedCount = errors.filter((e) => e.resolved && e.level === activeLevel).length;

  const challenges = [
    {
      title: `Compléter 1 cours du niveau ${activeLevel}`,
      progress: Math.min(1, prog?.completedLessons.length || 0),
      target: 1,
      reward: '+35 XP',
      actionLabel: 'Ouvrir les cours',
      onAction: () => navigate('courses'),
    },
    {
      title: `Terminer 2 parties de jeu en ${activeLevel}`,
      progress: Math.min(2, prog?.gamesPlayed || 0),
      target: 2,
      reward: '+50 XP',
      actionLabel: 'Jouer maintenant',
      onAction: () => {
        setSelectedGameId('artikelduell');
        navigate('game-play');
      },
    },
    {
      title: `Corriger 1 erreur dans le carnet ${activeLevel}`,
      progress: Math.min(1, resolvedCount),
      target: 1,
      reward: '+25 XP',
      actionLabel: 'Réviser les erreurs',
      onAction: () => navigate('error-review'),
    },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Défis quotidiens — Espace {activeLevel}
        </h1>
        <p className="text-sm text-slate-500">
          Relevez ces 3 objectifs pour maintenir votre série et gagner des récompenses.
        </p>
      </div>

      <div className="space-y-4">
        {challenges.map((ch, idx) => {
          const pct = Math.round((ch.progress / ch.target) * 100);
          const done = ch.progress >= ch.target;
          return (
            <div
              key={idx}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2 text-xs text-amber-700 dark:text-amber-400 font-semibold">
                  <Flame className="w-4 h-4" />
                  <span>{ch.reward}</span>
                  <span>·</span>
                  <span className="tabular-nums">
                    {ch.progress} / {ch.target}
                  </span>
                </div>
                <h2 className="mt-1 text-base font-bold text-slate-900 dark:text-white">
                  {ch.title}
                </h2>
                <div className="mt-2.5 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full ${done ? 'bg-emerald-500' : 'bg-amber-500'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
              <button
                onClick={ch.onAction}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold shrink-0"
              >
                {done ? 'Terminé' : ch.actionLabel}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const RewardsScreen: React.FC = () => {
  const { profile } = useApp();
  const earned = new Set(profile?.badges || []);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Récompenses & Trophées
          </h1>
          <p className="text-sm text-slate-500">
            {earned.size} badge(s) débloqué(s) sur {Object.keys(BADGE_CATALOG).length} disponibles.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Object.entries(BADGE_CATALOG).map(([key, info]) => {
          const unlocked = earned.has(key);
          return (
            <div
              key={key}
              className={`rounded-2xl border p-5 flex items-start gap-4 ${
                unlocked
                  ? 'bg-white dark:bg-slate-900 border-amber-400'
                  : 'bg-slate-50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 opacity-70'
              }`}
            >
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                  unlocked
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                }`}
              >
                {unlocked ? <Award className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">{info.title}</h2>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{info.desc}</p>
                <p className="text-xs font-semibold mt-2 text-amber-700 dark:text-amber-400">
                  {unlocked ? 'Débloqué' : 'À débloquer'}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const LevelExamScreen: React.FC = () => {
  const { activeLevel, submitLevelEvaluation, navigate } = useApp();
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [submittedScore, setSubmittedScore] = useState<number | null>(null);
  const [passed, setPassed] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await fetch(`/api/questions?level=${activeLevel}&game=artikelduell&limit=5&shuffle=1`);
        const res2 = await fetch(`/api/questions?level=${activeLevel}&game=uebersetzungsduell&limit=5&shuffle=1`);
        if (res.ok && res2.ok) {
          const d1 = (await res.json()) as { items: QuestionItem[] };
          const d2 = (await res2.json()) as { items: QuestionItem[] };
          if (active) setQuestions([...d1.items, ...d2.items]);
        }
      } catch {
        const q1 = await getOfflineQuestions(activeLevel, 'artikelduell', 5);
        const q2 = await getOfflineQuestions(activeLevel, 'uebersetzungsduell', 5);
        if (active) setQuestions([...q1, ...q2]);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [activeLevel]);

  const handleFinish = async () => {
    if (questions.length === 0) return;
    let correct = 0;
    questions.forEach((q, i) => {
      if (answers[i] === q.answer) correct++;
    });
    const pct = Math.round((correct / questions.length) * 100);
    const ok = await submitLevelEvaluation(activeLevel, pct);
    setSubmittedScore(pct);
    setPassed(ok);
    if (ok) playSoundEffect('levelup');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Évaluation de validation — Niveau {activeLevel}
        </h1>
        <p className="text-sm text-slate-500">
          Obtenez au moins 70 % sur ces {questions.length} épreuves pour débloquer le niveau suivant.
        </p>
      </div>

      {submittedScore !== null ? (
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center space-y-4">
          <p className="text-4xl font-bold tabular-nums">{submittedScore}%</p>
          <h2 className="text-xl font-bold">
            {passed
              ? `Bravo ! Le niveau ${activeLevel} est validé et le palier suivant est débloqué.`
              : `Score insuffisant (${submittedScore}% < 70%). Continuez à réviser en ${activeLevel}.`}
          </h2>
          <div className="flex justify-center gap-3 pt-2">
            <button
              onClick={() => navigate('level-select')}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold"
            >
              Voir mes niveaux
            </button>
            <button
              onClick={() => navigate('dashboard')}
              className="min-h-[44px] px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
            >
              Tableau de bord
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {questions.map((q, i) => (
            <div
              key={q.id}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3"
            >
              <p className="text-sm font-bold">
                {i + 1}. {q.prompt}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {(q.options || []).map((opt) => (
                  <button
                    key={opt}
                    onClick={() => setAnswers((prev) => ({ ...prev, [i]: opt }))}
                    className={`min-h-[42px] px-3.5 py-2 rounded-xl border text-left text-xs font-medium ${
                      answers[i] === opt
                        ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40'
                        : 'border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          ))}
          <button
            onClick={() => void handleFinish()}
            disabled={Object.keys(answers).length < questions.length}
            className="w-full min-h-[48px] rounded-2xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-sm font-semibold disabled:opacity-50"
          >
            Soumettre l’évaluation {activeLevel}
          </button>
        </div>
      )}
    </div>
  );
};
