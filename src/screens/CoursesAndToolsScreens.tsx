import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Heart,
  Headphones,
  Languages,
  RotateCcw,
  Search,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import { collection, getDocs, limit, query, where } from 'firebase/firestore';
import { useApp } from '../context/AppContext';
import { db } from '../lib/firebase';
import { LEVEL_COLORS } from '../lib/gamesMeta';
import { getOfflinePack } from '../lib/offlineDb';
import { fetchStudioGermanAudio, playSoundEffect, speakGerman } from '../lib/speech';
import type { CourseLesson, DictionaryEntry, QuestionItem } from '../types/learning';

const UMLAUT_CHARS = ['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü'];

function normalizeAnswer(val: string): string {
  return val
    .trim()
    .toLowerCase()
    .replace(/[.,!?;:"'«»„“]/g, '')
    .replace(/\s+/g, ' ');
}

export const CoursesLibraryScreen: React.FC = () => {
  const {
    courses,
    activeLevel,
    levelsMeta,
    progressByLevel,
    selectedCourseId,
    setSelectedCourseId,
    setSelectedGameId,
    bankStats,
    navigate,
    firebaseUser,
  } = useApp();

  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [adminCourses, setAdminCourses] = useState<CourseLesson[]>([]);

  const levelMeta = levelsMeta.find((m) => m.level === activeLevel);
  const completedIds = progressByLevel[activeLevel]?.completedLessons || [];
  const palette = LEVEL_COLORS[activeLevel];

  useEffect(() => {
    if (!firebaseUser?.emailVerified) return;
    let active = true;
    const loadCustom = async () => {
      try {
        const snap = await getDocs(
          query(collection(db, 'customCourses'), where('level', '==', activeLevel), limit(30))
        );
        if (!active) return;
        const mapped: CourseLesson[] = snap.docs.map((d) => {
          const data = d.data() as {
            level: CourseLesson['level'];
            category: string;
            title: string;
            summary: string;
            content: string;
          };
          return {
            id: d.id,
            level: data.level,
            category: data.category,
            title: data.title,
            titleFr: data.title,
            durationMin: 10,
            xpReward: 40,
            summary: data.summary,
            sections: [
              {
                heading: 'Cours personnalisé',
                bodyFr: data.content,
                examples: [],
              },
            ],
            quiz: [],
          };
        });
        setAdminCourses(mapped);
      } catch {
        // Ignore if offline
      }
    };
    void loadCustom();
    return () => {
      active = false;
    };
  }, [activeLevel, firebaseUser]);

  const levelCourses = useMemo(() => {
    const builtIn = courses.filter((c) => c.level === activeLevel);
    const merged = [...adminCourses, ...builtIn];
    if (categoryFilter === 'all') return merged;
    return merged.filter((c) => c.category === categoryFilter);
  }, [courses, adminCourses, activeLevel, categoryFilter]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    courses
      .filter((c) => c.level === activeLevel)
      .forEach((c) => set.add(c.category));
    adminCourses.forEach((c) => set.add(c.category));
    return Array.from(set);
  }, [courses, adminCourses, activeLevel]);

  return (
    <div className="space-y-6">
      <div className={`rounded-3xl ${palette.heroGradient} border ${palette.border} p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4 shadow-xs`}>
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className={`px-2 py-0.5 rounded font-bold ${palette.badge}`}>
              {activeLevel}
            </span>
            <span>{levelMeta?.title}</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
            Bibliothèque de cours — Niveau {activeLevel}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            {courses.filter((c) => c.level === activeLevel).length || bankStats.perLevelCourses} cours exclusifs au niveau {activeLevel}, reliés aux {bankStats.perGameQuestions} questions du jeu Kursmeister.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => {
              setSelectedGameId('kursmeister');
              navigate('game-play');
            }}
            className={`min-h-[44px] px-4 py-2 rounded-xl text-white text-xs font-semibold whitespace-nowrap shrink-0 transition hover:opacity-90 ${palette.bar}`}
          >
            Tester les cours ({activeLevel})
          </button>
          <button
            onClick={() => navigate('exercises')}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold whitespace-nowrap shrink-0"
          >
            Exercices {activeLevel} →
          </button>
        </div>
      </div>

      {/* Category filters */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setCategoryFilter('all')}
          className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold border ${
            categoryFilter === 'all'
              ? 'bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950 border-transparent'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
          }`}
        >
          Toutes les catégories
        </button>
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold border ${
              categoryFilter === cat
                ? 'bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950 border-transparent'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {levelCourses.map((course) => {
          const isDone = completedIds.includes(course.id);
          const isSelected = selectedCourseId === course.id;
          return (
            <div
              key={course.id}
              className={`rounded-2xl bg-white dark:bg-slate-900 border p-5 flex flex-col justify-between transition ${
                isSelected
                  ? 'border-amber-500'
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-400'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span>{course.category}</span>
                  <span className="tabular-nums">
                    {course.durationMin} min · +{course.xpReward} XP
                  </span>
                </div>
                <h2 className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
                  {course.title}
                </h2>
                <p className="text-xs font-medium text-amber-700 dark:text-amber-400">
                  {course.titleFr}
                </p>
                <p className="mt-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {course.summary}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  {isDone ? 'Terminée' : 'À étudier'}
                </span>
                <button
                  onClick={() => {
                    setSelectedCourseId(course.id);
                    navigate('lesson-detail');
                  }}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold"
                >
                  Ouvrir la leçon
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const LessonDetailScreen: React.FC = () => {
  const {
    courses,
    activeLevel,
    selectedCourseId,
    setSelectedCourseId,
    setSelectedGameId,
    progressByLevel,
    markLessonCompleted,
    toggleFavorite,
    favorites,
    audioSpeed,
    recordMistake,
    navigate,
  } = useApp();

  const levelCourses = useMemo(
    () => courses.filter((c) => c.level === activeLevel),
    [courses, activeLevel]
  );

  const course =
    levelCourses.find((c) => c.id === selectedCourseId) || levelCourses[0] || null;

  const [quizAnswers, setQuizAnswers] = useState<Record<number, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  useEffect(() => {
    setQuizAnswers({});
    setQuizSubmitted(false);
  }, [course?.id]);

  if (!course) {
    return (
      <div className="max-w-2xl mx-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center">
        <p className="text-sm text-slate-500">Aucune leçon sélectionnée pour le niveau {activeLevel}.</p>
        <button
          onClick={() => navigate('courses')}
          className="mt-4 min-h-[44px] px-5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold"
        >
          Retour aux cours
        </button>
      </div>
    );
  }

  const isCompleted = (progressByLevel[activeLevel]?.completedLessons || []).includes(course.id);
  const isFav = favorites.some((f) => f.itemId === course.id && f.itemType === 'lesson');

  const handleSubmitQuiz = async () => {
    setQuizSubmitted(true);
    let score = 0;
    for (let i = 0; i < course.quiz.length; i++) {
      const q = course.quiz[i];
      const chosen = quizAnswers[i] || '';
      if (chosen === q.answer) {
        score++;
      } else {
        await recordMistake({
          level: activeLevel,
          sourceType: 'exercise',
          sourceId: `${course.id}-q${i}`,
          prompt: q.prompt,
          userAnswer: chosen || '(aucune réponse)',
          correctAnswer: q.answer,
          explanation: q.explanation,
          resolved: false,
          attempts: 1,
        });
      }
    }
    if (score >= Math.ceil(course.quiz.length / 2)) {
      playSoundEffect('correct');
      await markLessonCompleted(course.id, activeLevel, course.xpReward);
    } else {
      playSoundEffect('wrong');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={() => navigate('courses')}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          Bibliothèque {activeLevel}
        </button>
        <div className="flex items-center gap-2">
          <button
            onClick={() =>
              void toggleFavorite({
                itemType: 'lesson',
                itemId: course.id,
                level: activeLevel,
                title: course.title,
                subtitle: course.titleFr,
              })
            }
            className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-xl border text-xs font-semibold ${
              isFav
                ? 'border-rose-400 bg-rose-50 dark:bg-rose-950/30 text-rose-600'
                : 'border-slate-200 dark:border-slate-800'
            }`}
          >
            <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
            {isFav ? 'En favori' : 'Favori'}
          </button>
          {!isCompleted && course.quiz.length === 0 && (
            <button
              onClick={() => void markLessonCompleted(course.id, activeLevel, course.xpReward)}
              className="min-h-[40px] px-4 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold"
            >
              Marquer comme terminée (+{course.xpReward} XP)
            </button>
          )}
        </div>
      </div>

      <header className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span className={`px-2 py-0.5 rounded font-bold ${LEVEL_COLORS[activeLevel].badge}`}>
            {activeLevel}
          </span>
          <span>{course.category}</span>
          <span aria-hidden="true">·</span>
          <span>{course.durationMin} min</span>
          {isCompleted && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-emerald-600 font-semibold">Leçon validée</span>
            </>
          )}
        </div>
        <h1 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">{course.title}</h1>
        <p className="text-sm font-medium text-amber-700 dark:text-amber-400">{course.titleFr}</p>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{course.summary}</p>
      </header>

      <div className="space-y-4">
        {course.sections.map((sec, idx) => (
          <section
            key={idx}
            className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4"
          >
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">{sec.heading}</h2>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
              {sec.bodyFr}
            </p>
            {sec.examples.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                {sec.examples.map((ex, eIdx) => (
                  <div
                    key={eIdx}
                    className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex items-start justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">{ex.de}</p>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{ex.fr}</p>
                      {ex.note && (
                        <p className="text-xs text-amber-700 dark:text-amber-400 mt-1">{ex.note}</p>
                      )}
                    </div>
                    <button
                      onClick={() => speakGerman(ex.de, audioSpeed)}
                      className="min-h-[36px] min-w-[36px] rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 shrink-0"
                      aria-label={`Écouter ${ex.de}`}
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        ))}
      </div>

      {course.quiz.length > 0 && (
        <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
          <h2 className="text-lg font-bold">Mini-contrôle de la leçon</h2>
          {course.quiz.map((q, qIdx) => {
            const chosen = quizAnswers[qIdx];
            return (
              <div key={qIdx} className="space-y-2 pb-4 border-b border-slate-100 dark:border-slate-800 last:border-none">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {qIdx + 1}. {q.prompt}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt) => {
                    const active = chosen === opt;
                    const isCorrect = quizSubmitted && opt === q.answer;
                    const isWrong = quizSubmitted && active && opt !== q.answer;
                    return (
                      <button
                        key={opt}
                        disabled={quizSubmitted}
                        onClick={() => setQuizAnswers((prev) => ({ ...prev, [qIdx]: opt }))}
                        className={`min-h-[42px] px-3.5 py-2 rounded-xl border text-left text-xs font-medium transition ${
                          isCorrect
                            ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200'
                            : isWrong
                            ? 'border-red-500 bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-200'
                            : active
                            ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40'
                            : 'border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {quizSubmitted && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{q.explanation}</p>
                )}
              </div>
            );
          })}

          <div className="flex flex-wrap items-center justify-between gap-3">
            {!quizSubmitted ? (
              <button
                onClick={() => void handleSubmitQuiz()}
                disabled={Object.keys(quizAnswers).length < course.quiz.length}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold disabled:opacity-50"
              >
                Valider la leçon (+{course.xpReward} XP)
              </button>
            ) : (
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => {
                    const idx = levelCourses.findIndex((c) => c.id === course.id);
                    const next = levelCourses[(idx + 1) % levelCourses.length];
                    setSelectedCourseId(next.id);
                  }}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold"
                >
                  Leçon suivante →
                </button>
                <button
                  onClick={() => {
                    setSelectedGameId('kursmeister');
                    navigate('game-play');
                  }}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl bg-amber-600 text-white text-xs font-semibold"
                >
                  Quiz des cours ({activeLevel})
                </button>
                <button
                  onClick={() => navigate('exercises')}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
                >
                  Pratiquer en exercices
                </button>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
};

export const ExercisesScreen: React.FC = () => {
  const { activeLevel, markExerciseCompleted, recordMistake, audioSpeed, navigate } = useApp();
  const [category, setCategory] = useState<
    'artikelduell' | 'satzarchitekt' | 'grammatikdetektiv' | 'uebersetzungsduell' | 'kursmeister' | 'kasustrainer'
  >('artikelduell');
  const [items, setItems] = useState<QuestionItem[]>([]);
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState('');
  const [checked, setChecked] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setIdx(0);
      setSelected('');
      setChecked(false);
      try {
        const res = await fetch(`/api/questions?level=${activeLevel}&game=${category}&limit=12&shuffle=1`);
        if (res.ok) {
          const data = (await res.json()) as { items: QuestionItem[] };
          if (active) setItems(data.items);
          setLoading(false);
          return;
        }
      } catch {
        // Fallback offline
      }
      const pack = await getOfflinePack(activeLevel);
      if (active) {
        setItems(
          (pack?.questions || []).filter((q) => q.gameId === category).slice(0, 12)
        );
        setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [activeLevel, category]);

  const current = items[idx];

  const handleCheck = async () => {
    if (!current || !selected) return;
    setChecked(true);
    const ok = normalizeAnswer(selected) === normalizeAnswer(current.answer);
    if (ok) {
      playSoundEffect('correct');
      await markExerciseCompleted(current.id, activeLevel, 15);
    } else {
      playSoundEffect('wrong');
      await recordMistake({
        level: activeLevel,
        sourceType: 'exercise',
        sourceId: current.id,
        prompt: current.prompt,
        userAnswer: selected,
        correctAnswer: current.answer,
        explanation: current.explanation,
        resolved: false,
        attempts: 1,
      });
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Exercices dirigés — Niveau {activeLevel}
          </h1>
          <p className="text-xs text-slate-500">
            Entraînement ciblé avec correction immédiate et carnet d’erreurs automatique.
          </p>
        </div>
        <button
          onClick={() => navigate('error-review')}
          className="text-xs font-semibold text-amber-700 dark:text-amber-400 hover:underline"
        >
          Réviser mes erreurs →
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'artikelduell', label: 'Articles & cas' },
          { id: 'satzarchitekt', label: 'Syntaxe' },
          { id: 'grammatikdetektiv', label: 'Détection d’erreurs' },
          { id: 'uebersetzungsduell', label: 'Traduction' },
          { id: 'kursmeister', label: 'Quiz des cours' },
          { id: 'kasustrainer', label: 'Cas & prépositions' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setCategory(tab.id as typeof category)}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold border ${
              category === tab.id
                ? 'bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950 border-transparent'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center text-sm text-slate-500">
          Chargement des exercices {activeLevel}…
        </div>
      ) : !current ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center text-sm text-slate-500">
          Aucun exercice disponible hors connexion pour ce module. Téléchargez le pack {activeLevel} ou reconnectez-vous.
        </div>
      ) : (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
          <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
            <span>
              Exercice {idx + 1} / {items.length} · {current.category}
            </span>
            <button
              onClick={() => speakGerman(current.audioText || current.answer, audioSpeed)}
              className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400 font-semibold"
            >
              <Volume2 className="w-4 h-4" />
              Prononcer
            </button>
          </div>

          <h2 className="text-lg font-bold text-slate-900 dark:text-white">{current.prompt}</h2>
          {current.promptFr && (
            <p className="text-xs text-slate-500">{current.promptFr}</p>
          )}

          {current.options && current.options.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {current.options.map((opt, optIdx) => {
                const letter = ['A', 'B', 'C', 'D'][optIdx] || String(optIdx + 1);
                return (
                  <button
                    key={opt}
                    disabled={checked}
                    onClick={() => setSelected(opt)}
                    className={`min-h-[48px] p-3.5 rounded-xl border text-left text-sm font-medium flex items-center gap-3 ${
                      checked && opt === current.answer
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40'
                        : checked && selected === opt && opt !== current.answer
                        ? 'border-red-500 bg-red-50 dark:bg-red-950/40'
                        : selected === opt
                        ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40'
                        : 'border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <span className="w-6 h-6 rounded-md bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-xs font-bold shrink-0">
                      {letter}
                    </span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="space-y-2">
              <input
                type="text"
                disabled={checked}
                value={selected}
                onChange={(e) => setSelected(e.target.value)}
                placeholder="Saisissez votre réponse…"
                className="w-full min-h-[46px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              />
              <div className="flex flex-wrap gap-1.5">
                {UMLAUT_CHARS.map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    disabled={checked}
                    onClick={() => setSelected((prev) => prev + ch)}
                    className="min-w-[34px] min-h-[34px] rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold"
                  >
                    {ch}
                  </button>
                ))}
              </div>
            </div>
          )}

          {checked && (
            <div
              className={`p-4 rounded-xl border text-xs space-y-2 ${
                normalizeAnswer(selected) === normalizeAnswer(current.answer)
                  ? 'border-emerald-300 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200'
                  : 'border-red-300 bg-red-50/70 dark:bg-red-950/30 text-red-900 dark:text-red-200'
              }`}
            >
              <p className="font-bold text-sm">Réponse attendue : {current.answer}</p>
              <p>{current.explanation}</p>
              {current.grammarNote && (
                <p>
                  <span className="font-semibold">À retenir : </span>
                  {current.grammarNote}
                </p>
              )}
              {current.exampleDe && (
                <div className="pt-2 border-t border-black/10 dark:border-white/10 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold">{current.exampleDe}</p>
                    {current.exampleFr && <p className="opacity-85">({current.exampleFr})</p>}
                  </div>
                  <button
                    type="button"
                    onClick={() => speakGerman(current.exampleDe || '', audioSpeed)}
                    className="inline-flex items-center gap-1 min-h-[32px] px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-semibold shrink-0"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-amber-600" />
                    Audio
                  </button>
                </div>
              )}
            </div>
          )}

          <div className="flex justify-end gap-3">
            {!checked ? (
              <button
                onClick={() => void handleCheck()}
                disabled={!selected.trim()}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold disabled:opacity-50"
              >
                Vérifier
              </button>
            ) : (
              <button
                onClick={() => {
                  setIdx((prev) => (prev + 1) % items.length);
                  setSelected('');
                  setChecked(false);
                }}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold"
              >
                Exercice suivant →
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export const VocabularyLibraryScreen: React.FC = () => {
  const { activeLevel, audioSpeed, toggleFavorite, favorites } = useApp();
  const [entries, setEntries] = useState<DictionaryEntry[]>([]);
  const [posFilter, setPosFilter] = useState<string>('all');
  const [flippedId, setFlippedId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await fetch(`/api/dictionary?level=${activeLevel}`);
        if (res.ok) {
          const data = (await res.json()) as { items: DictionaryEntry[] };
          if (active) setEntries(data.items);
          return;
        }
      } catch {
        // Offline
      }
      const pack = await getOfflinePack(activeLevel);
      if (active && pack) setEntries(pack.dictionary);
    };
    void load();
    return () => {
      active = false;
    };
  }, [activeLevel]);

  const filtered = useMemo(
    () => (posFilter === 'all' ? entries : entries.filter((e) => e.partOfSpeech === posFilter)),
    [entries, posFilter]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Bibliothèque de vocabulaire — {activeLevel}
          </h1>
          <p className="text-xs text-slate-500">
            {filtered.length} entrées lexicales du niveau {activeLevel}. Touchez une carte pour révéler l’exemple.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', label: 'Tous' },
            { id: 'noun', label: 'Noms' },
            { id: 'verb', label: 'Verbes' },
            { id: 'adj', label: 'Adjectifs' },
            { id: 'expr', label: 'Expressions' },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setPosFilter(f.id)}
              className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                posFilter === f.id
                  ? 'bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950 border-transparent'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.slice(0, 90).map((entry) => {
          const isFlipped = flippedId === entry.id;
          const isFav = favorites.some((f) => f.itemId === entry.id && f.itemType === 'word');
          return (
            <div
              key={entry.id}
              onClick={() => setFlippedId(isFlipped ? null : entry.id)}
              className="cursor-pointer rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 hover:border-amber-500 transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>{entry.category}</span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        speakGerman(
                          entry.article ? `${entry.article} ${entry.de}` : entry.de,
                          audioSpeed
                        );
                      }}
                      className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                      aria-label={`Écouter ${entry.de}`}
                    >
                      <Volume2 className="w-4 h-4 text-amber-600" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        void toggleFavorite({
                          itemType: 'word',
                          itemId: entry.id,
                          level: entry.level,
                          title: entry.article ? `${entry.article} ${entry.de}` : entry.de,
                          subtitle: entry.fr,
                        });
                      }}
                      className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                      aria-label="Ajouter aux favoris"
                    >
                      <Heart
                        className={`w-4 h-4 ${isFav ? 'fill-rose-500 text-rose-500' : 'text-slate-400'}`}
                      />
                    </button>
                  </div>
                </div>
                <p className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
                  {entry.article ? `${entry.article} ` : ''}
                  {entry.de}
                </p>
                {entry.plural && (
                  <p className="text-xs text-slate-500">Pluriel : die {entry.plural}</p>
                )}
                <p className="text-sm font-medium text-amber-700 dark:text-amber-400 mt-1">
                  {entry.fr}
                </p>
              </div>

              {isFlipped && (
                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
                  <p className="font-semibold text-slate-900 dark:text-white">{entry.exampleDe}</p>
                  <p className="text-slate-600 dark:text-slate-300 mt-0.5">{entry.exampleFr}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const DictionaryScreen: React.FC<{ mode: 'de-fr' | 'fr-de' }> = ({ mode }) => {
  const { activeLevel, audioSpeed, toggleFavorite, favorites, navigate } = useApp();
  const [queryText, setQueryText] = useState('');
  const [scopeLevel, setScopeLevel] = useState<string>(activeLevel);
  const [results, setResults] = useState<DictionaryEntry[]>([]);

  useEffect(() => {
    let active = true;
    const search = async () => {
      try {
        const params = new URLSearchParams();
        if (scopeLevel !== 'ALL') params.set('level', scopeLevel);
        if (queryText.trim()) params.set('q', queryText.trim());
        const res = await fetch(`/api/dictionary?${params.toString()}`);
        if (res.ok) {
          const data = (await res.json()) as { items: DictionaryEntry[] };
          if (active) setResults(data.items);
          return;
        }
      } catch {
        // Offline fallback
      }
      const pack = await getOfflinePack(activeLevel);
      if (active && pack) {
        const q = queryText.trim().toLowerCase();
        setResults(
          pack.dictionary.filter(
            (e) =>
              !q || e.de.toLowerCase().includes(q) || e.fr.toLowerCase().includes(q)
          )
        );
      }
    };
    void search();
    return () => {
      active = false;
    };
  }, [queryText, scopeLevel, activeLevel]);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            {mode === 'de-fr'
              ? 'Dictionnaire Allemand → Français'
              : 'Dictionnaire Français → Allemand'}
          </h1>
          <p className="text-xs text-slate-500">
            Articles, pluriels, conjugaisons, exemples contextualisés et prononciation audio.
          </p>
        </div>
        <button
          onClick={() => navigate(mode === 'de-fr' ? 'dict-fr-de' : 'dict-de-fr')}
          className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
        >
          <Languages className="w-4 h-4" />
          Inverser ({mode === 'de-fr' ? 'FR → DE' : 'DE → FR'})
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder={
              mode === 'de-fr'
                ? 'Rechercher un mot allemand (ex. Bahn, nachhaltig, gehen)…'
                : 'Rechercher un mot français (ex. gare, durable, aller)…'
            }
            className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
          />
        </div>
        <select
          value={scopeLevel}
          onChange={(e) => setScopeLevel(e.target.value)}
          className="min-h-[44px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-medium"
        >
          <option value={activeLevel}>Niveau actif ({activeLevel})</option>
          <option value="ALL">Tous les niveaux (A1–C2)</option>
          {['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map((l) => (
            <option key={l} value={l}>
              Niveau {l}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-3">
        {results.slice(0, 80).map((entry) => {
          const isFav = favorites.some((f) => f.itemId === entry.id && f.itemType === 'word');
          const primary =
            mode === 'de-fr'
              ? `${entry.article ? entry.article + ' ' : ''}${entry.de}`
              : entry.fr;
          const secondary =
            mode === 'de-fr'
              ? entry.fr
              : `${entry.article ? entry.article + ' ' : ''}${entry.de}`;

          return (
            <div
              key={entry.id}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-bold text-amber-700 dark:text-amber-400">{entry.level}</span>
                  <span>·</span>
                  <span>{entry.partOfSpeech}</span>
                  <span>·</span>
                  <span>{entry.category}</span>
                </div>
                <p className="mt-1 text-base font-bold text-slate-900 dark:text-white">
                  {primary} <span className="text-slate-400 font-normal">→</span>{' '}
                  <span className="text-amber-700 dark:text-amber-400">{secondary}</span>
                </p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                  {entry.exampleDe} — <span className="italic">{entry.exampleFr}</span>
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() =>
                    speakGerman(
                      entry.article ? `${entry.article} ${entry.de}` : entry.de,
                      audioSpeed
                    )
                  }
                  className="min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 inline-flex items-center gap-1.5 text-xs font-semibold"
                >
                  <Volume2 className="w-4 h-4 text-amber-600" />
                  Écouter
                </button>
                <button
                  onClick={() =>
                    void toggleFavorite({
                      itemType: 'word',
                      itemId: entry.id,
                      level: entry.level,
                      title: entry.article ? `${entry.article} ${entry.de}` : entry.de,
                      subtitle: entry.fr,
                    })
                  }
                  className="min-h-[40px] min-w-[40px] rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center"
                  aria-label="Favori"
                >
                  <Heart
                    className={`w-4 h-4 ${isFav ? 'fill-rose-500 text-rose-500' : 'text-slate-400'}`}
                  />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const DeclensionLabScreen: React.FC = () => {
  const { activeLevel, markExerciseCompleted, recordMistake, audioSpeed } = useApp();
  const [selectedCase, setSelectedCase] = useState<'Nominativ' | 'Akkusativ' | 'Dativ' | 'Genitiv'>('Nominativ');
  const [drills, setDrills] = useState<QuestionItem[]>([]);
  const [drillIdx, setDrillIdx] = useState(0);
  const [picked, setPicked] = useState('');
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await fetch(`/api/questions?level=${activeLevel}&game=artikelduell&limit=10&shuffle=1`);
        if (res.ok) {
          const data = (await res.json()) as { items: QuestionItem[] };
          if (active) setDrills(data.items);
          return;
        }
      } catch {
        // Offline
      }
      const pack = await getOfflinePack(activeLevel);
      if (active && pack) {
        setDrills(pack.questions.filter((q) => q.gameId === 'artikelduell').slice(0, 10));
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [activeLevel]);

  const caseTables: Record<
    string,
    { role: string; prep: string; rows: { gender: string; def: string; indef: string; adj: string; ex: string }[] }
  > = {
    Nominativ: {
      role: 'Sujet du verbe (Wer? Was?)',
      prep: 'Avec sein, werden, bleiben',
      rows: [
        { gender: 'Masculin', def: 'der', indef: 'ein', adj: 'der neue / ein neuer', ex: 'Der große Tisch steht hier.' },
        { gender: 'Féminin', def: 'die', indef: 'eine', adj: 'die neue / eine neue', ex: 'Eine kluge Frau spricht.' },
        { gender: 'Neutre', def: 'das', indef: 'ein', adj: 'das neue / ein neues', ex: 'Das kleine Kind lacht.' },
        { gender: 'Pluriel', def: 'die', indef: 'keine / meine', adj: 'die neuen / neue', ex: 'Die guten Bücher helfen.' },
      ],
    },
    Akkusativ: {
      role: 'COD / mouvement vers (Wen? Was?)',
      prep: 'durch, für, gegen, ohne, um',
      rows: [
        { gender: 'Masculin', def: 'den', indef: 'einen', adj: 'den neuen / einen neuen', ex: 'Ich kaufe den frischen Kaffee.' },
        { gender: 'Féminin', def: 'die', indef: 'eine', adj: 'die neue / eine neue', ex: 'Wir lesen eine kurze E-Mail.' },
        { gender: 'Neutre', def: 'das', indef: 'ein', adj: 'das neue / ein neues', ex: 'Sie öffnet das große Fenster.' },
        { gender: 'Pluriel', def: 'die', indef: 'keine / meine', adj: 'die neuen / neue', ex: 'Er sucht seine neuen Schlüssel.' },
      ],
    },
    Dativ: {
      role: 'COI / localisation statique (Wem? Wo?)',
      prep: 'aus, bei, mit, nach, seit, von, zu',
      rows: [
        { gender: 'Masculin', def: 'dem', indef: 'einem', adj: 'dem neuen / einem neuen', ex: 'Ich fahre mit dem schnellen Zug.' },
        { gender: 'Féminin', def: 'der', indef: 'einer', adj: 'der neuen / einer neuen', ex: 'Wir danken einer netten Kollegin.' },
        { gender: 'Neutre', def: 'dem', indef: 'einem', adj: 'dem neuen / einem neuen', ex: 'Das Buch liegt auf dem alten Tisch.' },
        { gender: 'Pluriel', def: 'den (+n)', indef: 'keinen (+n)', adj: 'den neuen / neuen', ex: 'Er hilft den jungen Studenten.' },
      ],
    },
    Genitiv: {
      role: 'Complément du nom (Wessen?)',
      prep: 'während, wegen, trotz, statt',
      rows: [
        { gender: 'Masculin', def: 'des (+s/es)', indef: 'eines (+s/es)', adj: 'des neuen / eines neuen', ex: 'Trotz des starken Regens gehen wir.' },
        { gender: 'Féminin', def: 'der', indef: 'einer', adj: 'der neuen / einer neuen', ex: 'Während der langen Pause lesen wir.' },
        { gender: 'Neutre', def: 'des (+s/es)', indef: 'eines (+s/es)', adj: 'des neuen / eines neuen', ex: 'Das Dach des alten Hauses ist rot.' },
        { gender: 'Pluriel', def: 'der', indef: 'keiner / meiner', adj: 'der neuen / neuer', ex: 'Die Meinung vieler Bürger zählt.' },
      ],
    },
  };

  const activeTable = caseTables[selectedCase];
  const currentDrill = drills[drillIdx];

  const handleCheck = async () => {
    if (!currentDrill || !picked) return;
    setChecked(true);
    if (picked === currentDrill.answer) {
      playSoundEffect('correct');
      await markExerciseCompleted(currentDrill.id, activeLevel, 15);
    } else {
      playSoundEffect('wrong');
      await recordMistake({
        level: activeLevel,
        sourceType: 'grammar',
        sourceId: currentDrill.id,
        prompt: currentDrill.prompt,
        userAnswer: picked,
        correctAnswer: currentDrill.answer,
        explanation: currentDrill.explanation,
        resolved: false,
        attempts: 1,
      });
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Atelier des déclinaisons — {activeLevel}
        </h1>
        <p className="text-sm text-slate-500">
          Explorez les 4 cas allemands (articles définis, indéfinis et adjectifs) puis entraînez-vous.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {(['Nominativ', 'Akkusativ', 'Dativ', 'Genitiv'] as const).map((c) => (
          <button
            key={c}
            onClick={() => setSelectedCase(c)}
            className={`min-h-[42px] px-4 py-2 rounded-xl text-xs font-bold border ${
              selectedCase === c
                ? 'bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950 border-transparent'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <div className="flex flex-wrap justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
          <span>
            <strong>Rôle :</strong> {activeTable.role}
          </span>
          <span>
            <strong>Prépositions :</strong> {activeTable.prep}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                <th className="py-2 pr-4">Genre</th>
                <th className="py-2 pr-4">Défini</th>
                <th className="py-2 pr-4">Indéfini</th>
                <th className="py-2 pr-4">Avec adjectif</th>
                <th className="py-2">Exemple audio</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {activeTable.rows.map((r) => (
                <tr key={r.gender}>
                  <td className="py-3 pr-4 font-semibold">{r.gender}</td>
                  <td className="py-3 pr-4 font-bold text-amber-700 dark:text-amber-400">{r.def}</td>
                  <td className="py-3 pr-4">{r.indef}</td>
                  <td className="py-3 pr-4 text-xs">{r.adj}</td>
                  <td className="py-3">
                    <button
                      onClick={() => speakGerman(r.ex, audioSpeed)}
                      className="inline-flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-200 hover:text-amber-600"
                    >
                      <Volume2 className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span>{r.ex}</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {currentDrill && (
        <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">
            Mise en pratique {activeLevel} ({drillIdx + 1}/{drills.length})
          </p>
          <h2 className="text-lg font-bold">{currentDrill.prompt}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {(currentDrill.options || []).map((opt) => (
              <button
                key={opt}
                disabled={checked}
                onClick={() => setPicked(opt)}
                className={`min-h-[44px] rounded-xl border text-sm font-semibold ${
                  checked && opt === currentDrill.answer
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40'
                    : checked && picked === opt
                    ? 'border-red-500 bg-red-50 dark:bg-red-950/40'
                    : picked === opt
                    ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
          {checked && (
            <p className="text-xs text-slate-600 dark:text-slate-300">{currentDrill.explanation}</p>
          )}
          <div className="flex justify-end">
            {!checked ? (
              <button
                onClick={() => void handleCheck()}
                disabled={!picked}
                className="min-h-[42px] px-5 py-2 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold disabled:opacity-50"
              >
                Vérifier
              </button>
            ) : (
              <button
                onClick={() => {
                  setDrillIdx((prev) => (prev + 1) % drills.length);
                  setPicked('');
                  setChecked(false);
                }}
                className="min-h-[42px] px-5 py-2 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold"
              >
                Suivant →
              </button>
            )}
          </div>
        </section>
      )}
    </div>
  );
};

export const SentenceBuilderLabScreen: React.FC = () => {
  const { activeLevel, markExerciseCompleted, recordMistake, audioSpeed } = useApp();
  const [drills, setDrills] = useState<QuestionItem[]>([]);
  const [idx, setIdx] = useState(0);
  const [chosenIndices, setChosenIndices] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await fetch(`/api/questions?level=${activeLevel}&game=satzarchitekt&limit=10&shuffle=1`);
        if (res.ok) {
          const data = (await res.json()) as { items: QuestionItem[] };
          if (active) setDrills(data.items);
          return;
        }
      } catch {
        // Offline
      }
      const pack = await getOfflinePack(activeLevel);
      if (active && pack) {
        setDrills(pack.questions.filter((q) => q.gameId === 'satzarchitekt').slice(0, 10));
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [activeLevel]);

  const current = drills[idx];
  const tiles = current?.tiles || [];
  const builtSentence = chosenIndices.map((i) => tiles[i]).join(' ');

  const handleVerify = async () => {
    if (!current) return;
    setChecked(true);
    const ok = normalizeAnswer(builtSentence) === normalizeAnswer(current.answer);
    if (ok) {
      playSoundEffect('correct');
      speakGerman(current.answer, audioSpeed);
      await markExerciseCompleted(current.id, activeLevel, 20);
    } else {
      playSoundEffect('wrong');
      await recordMistake({
        level: activeLevel,
        sourceType: 'grammar',
        sourceId: current.id,
        prompt: current.promptFr || current.prompt,
        userAnswer: builtSentence,
        correctAnswer: current.answer,
        explanation: current.explanation,
        resolved: false,
        attempts: 1,
      });
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Atelier de construction de phrases — {activeLevel}
        </h1>
        <p className="text-sm text-slate-500">
          Maîtrisez la règle du verbe en 2ᵉ position (V2), l’inversion et les subordonnées (weil, dass, obwohl).
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
          <p className="font-bold">1. Position V2</p>
          <p className="text-slate-600 dark:text-slate-300 mt-1">
            Dans une phrase déclarative, le verbe conjugué occupe toujours le 2ᵉ groupe.
          </p>
        </div>
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
          <p className="font-bold">2. Inversion temporelle</p>
          <p className="text-slate-600 dark:text-slate-300 mt-1">
            « Heute <strong>lerne</strong> ich Deutsch. » Le sujet passe juste après le verbe.
          </p>
        </div>
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
          <p className="font-bold">3. Verbe à la fin</p>
          <p className="text-slate-600 dark:text-slate-300 mt-1">
            Après <em>weil, dass, obwohl, wenn</em>, le verbe conjugué se place en fin de proposition.
          </p>
        </div>
      </div>

      {current && (
        <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
          <p className="text-xs text-slate-500 tabular-nums">
            Phrase {idx + 1} / {drills.length}
          </p>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {current.promptFr || current.prompt}
          </h2>

          {/* Drop target */}
          <div className="min-h-[68px] p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-dashed border-slate-300 dark:border-slate-700 flex flex-wrap gap-2 items-center">
            {chosenIndices.length === 0 ? (
              <span className="text-xs text-slate-400">
                Cliquez sur les mots ci-dessous dans le bon ordre…
              </span>
            ) : (
              chosenIndices.map((tileIdx, pos) => (
                <button
                  key={`${tileIdx}-${pos}`}
                  disabled={checked}
                  onClick={() =>
                    setChosenIndices((prev) => prev.filter((_, pIdx) => pIdx !== pos))
                  }
                  className="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold"
                >
                  {tiles[tileIdx]}
                </button>
              ))
            )}
          </div>

          {/* Available tiles */}
          <div className="flex flex-wrap gap-2">
            {tiles.map((t, tIdx) => {
              const used = chosenIndices.includes(tIdx);
              return (
                <button
                  key={`${t}-${tIdx}`}
                  disabled={used || checked}
                  onClick={() => setChosenIndices((prev) => [...prev, tIdx])}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-xl border text-xs font-semibold transition ${
                    used
                      ? 'opacity-30 border-slate-200 dark:border-slate-800'
                      : 'border-slate-300 dark:border-slate-700 hover:border-amber-500'
                  }`}
                >
                  {t}
                </button>
              );
            })}
          </div>

          {checked && (
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 text-xs space-y-1">
              <p className="font-bold">Phrase attendue : {current.answer}</p>
              <p className="text-slate-600 dark:text-slate-300">{current.explanation}</p>
            </div>
          )}

          <div className="flex justify-between">
            <button
              disabled={checked}
              onClick={() => setChosenIndices([])}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Réinitialiser
            </button>
            {!checked ? (
              <button
                onClick={() => void handleVerify()}
                disabled={chosenIndices.length === 0}
                className="min-h-[42px] px-5 py-2 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold disabled:opacity-50"
              >
                Vérifier la phrase
              </button>
            ) : (
              <button
                onClick={() => {
                  setIdx((prev) => (prev + 1) % drills.length);
                  setChosenIndices([]);
                  setChecked(false);
                }}
                className="min-h-[42px] px-5 py-2 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold"
              >
                Phrase suivante →
              </button>
            )}
          </div>
        </section>
      )}
    </div>
  );
};

export const ConjugationLabScreen: React.FC = () => {
  const { activeLevel, audioSpeed, markExerciseCompleted, recordMistake } = useApp();
  const [verbs, setVerbs] = useState<DictionaryEntry[]>([]);
  const [selectedVerbId, setSelectedVerbId] = useState<string>('');
  const [quizAnswer, setQuizAnswer] = useState('');
  const [quizChecked, setQuizChecked] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await fetch(`/api/dictionary?level=${activeLevel}&pos=verb`);
        if (res.ok) {
          const data = (await res.json()) as { items: DictionaryEntry[] };
          const withConj = data.items.filter((v) => v.conjugation);
          if (active) {
            setVerbs(withConj);
            if (withConj[0]) setSelectedVerbId(withConj[0].id);
          }
          return;
        }
      } catch {
        // Offline
      }
      const pack = await getOfflinePack(activeLevel);
      if (active && pack) {
        const withConj = pack.dictionary.filter((v) => v.partOfSpeech === 'verb' && v.conjugation);
        setVerbs(withConj);
        if (withConj[0]) setSelectedVerbId(withConj[0].id);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [activeLevel]);

  const verb = verbs.find((v) => v.id === selectedVerbId) || verbs[0];

  const handleCheck = async () => {
    if (!verb?.conjugation) return;
    setQuizChecked(true);
    const ok = normalizeAnswer(quizAnswer) === normalizeAnswer(verb.conjugation.perfekt);
    if (ok) {
      playSoundEffect('correct');
      await markExerciseCompleted(`conj-${verb.id}`, activeLevel, 15);
    } else {
      playSoundEffect('wrong');
      await recordMistake({
        level: activeLevel,
        sourceType: 'grammar',
        sourceId: `conj-${verb.id}`,
        prompt: `Perfekt de « ${verb.de} »`,
        userAnswer: quizAnswer,
        correctAnswer: verb.conjugation.perfekt,
        explanation: `Au Perfekt, « ${verb.de} » donne « ${verb.conjugation.perfekt} ».`,
        resolved: false,
        attempts: 1,
      });
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Atelier de conjugaison — {activeLevel}
        </h1>
        <p className="text-sm text-slate-500">
          Präsens, Präteritum et Perfekt des verbes clés du niveau {activeLevel}.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {verbs.slice(0, 18).map((v) => (
          <button
            key={v.id}
            onClick={() => {
              setSelectedVerbId(v.id);
              setQuizAnswer('');
              setQuizChecked(false);
            }}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold border ${
              verb?.id === v.id
                ? 'bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950 border-transparent'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
            }`}
          >
            {v.de}
          </button>
        ))}
      </div>

      {verb?.conjugation && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">{verb.de}</h2>
                <p className="text-xs text-amber-700 dark:text-amber-400">{verb.fr}</p>
              </div>
              <button
                onClick={() => speakGerman(`${verb.de}. ${verb.conjugation?.perfekt}`, audioSpeed)}
                className="min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 inline-flex items-center gap-1.5 text-xs font-semibold"
              >
                <Volume2 className="w-4 h-4 text-amber-600" />
                Écouter
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-sm">
              {[
                ['ich', verb.conjugation.ich],
                ['du', verb.conjugation.du],
                ['er / sie / es', verb.conjugation.erSieEs],
                ['wir', verb.conjugation.wir],
                ['ihr', verb.conjugation.ihr],
                ['sie / Sie', verb.conjugation.sie],
              ].map(([pro, form]) => (
                <div
                  key={pro}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 flex justify-between"
                >
                  <span className="text-slate-500">{pro}</span>
                  <span className="font-bold">{form}</span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1 text-xs">
              <p>
                <strong>Präteritum :</strong> {verb.conjugation.praeteritum}
              </p>
              <p>
                <strong>Perfekt :</strong> {verb.conjugation.perfekt}
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h3 className="text-lg font-bold">Test rapide : donnez le Perfekt</h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Saisissez le Perfekt complet (auxiliaire + participe II, ex. « hat gemacht » ou « ist gegangen ») pour <strong>{verb.de}</strong> :
            </p>
            <input
              type="text"
              disabled={quizChecked}
              value={quizAnswer}
              onChange={(e) => setQuizAnswer(e.target.value)}
              placeholder="Ex. hat ..."
              className="w-full min-h-[44px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
            />
            <div className="flex flex-wrap gap-1.5">
              {UMLAUT_CHARS.map((ch) => (
                <button
                  key={ch}
                  type="button"
                  disabled={quizChecked}
                  onClick={() => setQuizAnswer((p) => p + ch)}
                  className="min-w-[34px] min-h-[34px] rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold"
                >
                  {ch}
                </button>
              ))}
            </div>
            {quizChecked && (
              <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                Forme attendue : {verb.conjugation.perfekt}
              </p>
            )}
            <button
              onClick={() => void handleCheck()}
              disabled={quizChecked || !quizAnswer.trim()}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold disabled:opacity-50"
            >
              Vérifier (+15 XP)
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export const TranslationLabScreen: React.FC = () => {
  const { activeLevel, markExerciseCompleted, recordMistake, audioSpeed } = useApp();
  const [items, setItems] = useState<QuestionItem[]>([]);
  const [idx, setIdx] = useState(0);
  const [inputText, setInputText] = useState('');
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await fetch(`/api/questions?level=${activeLevel}&game=uebersetzungsduell&limit=12&shuffle=1`);
        if (res.ok) {
          const data = (await res.json()) as { items: QuestionItem[] };
          if (active) setItems(data.items);
          return;
        }
      } catch {
        // Offline
      }
      const pack = await getOfflinePack(activeLevel);
      if (active && pack) {
        setItems(pack.questions.filter((q) => q.gameId === 'uebersetzungsduell').slice(0, 12));
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [activeLevel]);

  const current = items[idx];

  const handleCheck = async () => {
    if (!current || !inputText.trim()) return;
    setChecked(true);
    const accepted = [current.answer, ...(current.acceptedAnswers || [])].map(normalizeAnswer);
    const ok = accepted.includes(normalizeAnswer(inputText));
    if (ok) {
      playSoundEffect('correct');
      await markExerciseCompleted(current.id, activeLevel, 20);
    } else {
      playSoundEffect('wrong');
      await recordMistake({
        level: activeLevel,
        sourceType: 'translation',
        sourceId: current.id,
        prompt: current.prompt,
        userAnswer: inputText,
        correctAnswer: current.answer,
        explanation: current.explanation,
        resolved: false,
        attempts: 1,
      });
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Atelier de traduction FR ↔ DE — {activeLevel}
        </h1>
        <p className="text-sm text-slate-500">
          Traduisez dans les deux sens avec clavier rapide pour les caractères allemands ä, ö, ü et ß.
        </p>
      </div>

      {current && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>
              {current.direction === 'FR_DE' ? 'Français → Allemand' : 'Allemand → Français'} ·{' '}
              {idx + 1}/{items.length}
            </span>
            {current.audioText && (
              <button
                onClick={() => speakGerman(current.audioText || '', audioSpeed)}
                className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400 font-semibold"
              >
                <Volume2 className="w-4 h-4" />
                Audio
              </button>
            )}
          </div>

          <h2 className="text-lg font-bold text-slate-900 dark:text-white">{current.prompt}</h2>

          <textarea
            rows={2}
            disabled={checked}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Saisissez votre traduction…"
            className="w-full p-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
          />

          <div className="flex flex-wrap gap-1.5">
            {UMLAUT_CHARS.map((ch) => (
              <button
                key={ch}
                type="button"
                disabled={checked}
                onClick={() => setInputText((prev) => prev + ch)}
                className="min-w-[36px] min-h-[36px] rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold"
              >
                {ch}
              </button>
            ))}
          </div>

          {checked && (
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 text-xs space-y-1">
              <p className="font-bold">Traduction de référence : {current.answer}</p>
              <p className="text-slate-600 dark:text-slate-300">{current.explanation}</p>
            </div>
          )}

          <div className="flex justify-end">
            {!checked ? (
              <button
                onClick={() => void handleCheck()}
                disabled={!inputText.trim()}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold disabled:opacity-50"
              >
                Vérifier la traduction
              </button>
            ) : (
              <button
                onClick={() => {
                  setIdx((prev) => (prev + 1) % items.length);
                  setInputText('');
                  setChecked(false);
                }}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold"
              >
                Suivant →
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export const ListeningLabScreen: React.FC = () => {
  const { activeLevel, audioSpeed, markExerciseCompleted, recordMistake } = useApp();
  const [items, setItems] = useState<QuestionItem[]>([]);
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState('');
  const [checked, setChecked] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);
  const [studioLoading, setStudioLoading] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await fetch(`/api/questions?level=${activeLevel}&game=hoerdetektiv&limit=10&shuffle=1`);
        if (res.ok) {
          const data = (await res.json()) as { items: QuestionItem[] };
          if (active) setItems(data.items);
          return;
        }
      } catch {
        // Offline
      }
      const pack = await getOfflinePack(activeLevel);
      if (active && pack) {
        setItems(pack.questions.filter((q) => q.gameId === 'hoerdetektiv').slice(0, 10));
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [activeLevel]);

  const current = items[idx];

  const handlePlayStudio = async () => {
    if (!current?.audioText) return;
    setStudioLoading(true);
    const dataUrl = await fetchStudioGermanAudio(current.audioText);
    setStudioLoading(false);
    if (dataUrl) {
      const audio = new Audio(dataUrl);
      audio.playbackRate = audioSpeed;
      void audio.play();
    } else {
      speakGerman(current.audioText, audioSpeed);
    }
  };

  const handleVerify = async () => {
    if (!current || !selected) return;
    setChecked(true);
    if (selected === current.answer) {
      playSoundEffect('correct');
      await markExerciseCompleted(current.id, activeLevel, 20);
    } else {
      playSoundEffect('wrong');
      await recordMistake({
        level: activeLevel,
        sourceType: 'exercise',
        sourceId: current.id,
        prompt: `Compréhension orale : ${current.audioText || current.prompt}`,
        userAnswer: selected,
        correctAnswer: current.answer,
        explanation: current.explanation,
        resolved: false,
        attempts: 1,
      });
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Laboratoire de compréhension orale — {activeLevel}
        </h1>
        <p className="text-sm text-slate-500">
          Écoutez l’enregistrement à vitesse normale ou lente, puis répondez sans lire la transcription.
        </p>
      </div>

      {current && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => speakGerman(current.audioText || '', audioSpeed)}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold"
            >
              <Headphones className="w-4 h-4" />
              Écouter (vitesse {audioSpeed.toFixed(2)}x)
            </button>
            <button
              onClick={() => speakGerman(current.audioText || '', 0.72)}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
            >
              Écoute lente (0.72x)
            </button>
            <button
              onClick={() => void handlePlayStudio()}
              disabled={studioLoading}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl border border-amber-300 dark:border-amber-700 text-xs font-semibold text-amber-700 dark:text-amber-300"
            >
              <Sparkles className="w-4 h-4" />
              {studioLoading ? 'Génération…' : 'Voix studio IA'}
            </button>
          </div>

          <div>
            <button
              onClick={() => setShowTranscript((v) => !v)}
              className="text-xs font-semibold text-slate-500 hover:underline"
            >
              {showTranscript ? 'Masquer la transcription' : 'Afficher la transcription allemande'}
            </button>
            {showTranscript && (
              <p className="mt-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 text-sm font-medium">
                {current.audioText}
              </p>
            )}
          </div>

          <p className="text-sm font-bold">{current.prompt}</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(current.options || []).map((opt) => (
              <button
                key={opt}
                disabled={checked}
                onClick={() => setSelected(opt)}
                className={`min-h-[44px] p-3 rounded-xl border text-left text-xs font-medium ${
                  checked && opt === current.answer
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40'
                    : checked && selected === opt
                    ? 'border-red-500 bg-red-50 dark:bg-red-950/40'
                    : selected === opt
                    ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>

          {checked && (
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 text-xs">
              <p className="font-bold flex items-center gap-1.5">
                {selected === current.answer ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                ) : (
                  <XCircle className="w-4 h-4 text-red-600" />
                )}
                Réponse : {current.answer}
              </p>
              <p className="mt-1 text-slate-600 dark:text-slate-300">{current.explanation}</p>
            </div>
          )}

          <div className="flex justify-end">
            {!checked ? (
              <button
                onClick={() => void handleVerify()}
                disabled={!selected}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold disabled:opacity-50"
              >
                Valider
              </button>
            ) : (
              <button
                onClick={() => {
                  setIdx((prev) => (prev + 1) % items.length);
                  setSelected('');
                  setChecked(false);
                  setShowTranscript(false);
                }}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold"
              >
                Piste suivante →
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
