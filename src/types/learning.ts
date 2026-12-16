export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export const CEFR_LEVELS: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export type GameId =
  | 'bildermeister'
  | 'wortjaeger'
  | 'satzarchitekt'
  | 'artikelduell'
  | 'hoerdetektiv'
  | 'sprachschatz'
  | 'gedaechtnisprofi'
  | 'alltagssimulator'
  | 'sprachduell'
  | 'grammatikdetektiv'
  | 'uebersetzungsduell'
  | 'diktatmeister'
  | 'bildbeschreiber'
  | 'dialogmeister'
  | 'konjugationsblitz'
  | 'synonymduell'
  | 'lueckentext'
  | 'redemittel'
  | 'kursmeister'
  | 'kasustrainer';

export interface GameMeta {
  id: GameId;
  title: string;
  subtitleFr: string;
  mechanicSummary: string;
  accentHex: string;
  category: 'Vocabulaire' | 'Grammaire' | 'Écoute & Oral' | 'Compréhension & Dialogue';
}

export interface QuestionItem {
  id: string;
  gameId: GameId;
  level: CefrLevel;
  category: string;
  prompt: string;
  promptFr?: string;
  hintFr?: string;
  audioText?: string;
  imageUrl?: string;
  sceneKey?: string;
  sceneDetails?: string[];
  dialogueContext?: { speaker: string; line: string }[];
  segments?: string[];
  faultyIndex?: number;
  tiles?: string[];
  pairs?: { de: string; fr: string }[];
  direction?: 'FR_DE' | 'DE_FR';
  options?: string[];
  answer: string;
  acceptedAnswers?: string[];
  explanation: string;
  grammarNote?: string;
  exampleDe?: string;
  exampleFr?: string;
}

export interface CourseLesson {
  id: string;
  level: CefrLevel;
  category: string;
  title: string;
  titleFr: string;
  durationMin: number;
  xpReward: number;
  summary: string;
  sections: {
    heading: string;
    bodyFr: string;
    examples: { de: string; fr: string; note?: string }[];
  }[];
  quiz: {
    prompt: string;
    options: string[];
    answer: string;
    explanation: string;
  }[];
}

export interface DictionaryEntry {
  id: string;
  level: CefrLevel;
  article?: 'der' | 'die' | 'das' | '';
  de: string;
  plural?: string;
  fr: string;
  partOfSpeech: 'noun' | 'verb' | 'adj' | 'expr';
  category: string;
  exampleDe: string;
  exampleFr: string;
  conjugation?: {
    ich: string;
    du: string;
    erSieEs: string;
    wir: string;
    ihr: string;
    sie: string;
    perfekt: string;
    praeteritum: string;
  };
}

export interface AudioTrack {
  id: string;
  level: CefrLevel;
  kind: 'podcast' | 'conversation' | 'story' | 'song' | 'listening';
  title: string;
  artistOrHost: string;
  durationLabel: string;
  coverType: 'podcast' | 'song' | 'story' | 'conversation';
  transcriptDe: string;
  translationFr: string;
  vocabulary: { de: string; fr: string }[];
  comprehensionQuestion: {
    prompt: string;
    options: string[];
    answer: string;
    explanation: string;
  };
  audioUrl?: string;
  isCustom?: boolean;
}

export interface LevelMeta {
  level: CefrLevel;
  title: string;
  subtitle: string;
  goalXp: number;
  unlockRequirementScore: number;
  categories: string[];
  objectives: string[];
}

export interface UserProfile {
  uid: string;
  displayName: string;
  avatarPreset: string;
  currentLevel: CefrLevel;
  unlockedLevels: CefrLevel[];
  xp: number;
  streakDays: number;
  dailyGoalXp: number;
  placementCompleted: boolean;
  badges: string[];
  role: 'learner' | 'admin';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserPrivateAccount {
  uid: string;
  email: string;
  preferredTheme: 'light' | 'dark';
  audioSpeed: number;
  notificationsEnabled: boolean;
  dailyReminderTime: string;
  offlinePacks: CefrLevel[];
  updatedAt?: unknown;
}

export interface LevelProgress {
  uid: string;
  level: CefrLevel;
  completedLessons: string[];
  completedExercises: string[];
  gamesPlayed: number;
  correctAnswers: number;
  totalAnswers: number;
  levelXp: number;
  evaluationPassed: boolean;
  evaluationScore: number;
  updatedAt?: unknown;
}

export interface GameSessionRecord {
  id?: string;
  uid: string;
  gameId: GameId;
  level: CefrLevel;
  score: number;
  maxScore: number;
  xpEarned: number;
  accuracy: number;
  durationSec: number;
  createdAt?: unknown;
}

export interface ReviewErrorRecord {
  id: string;
  uid: string;
  level: CefrLevel;
  sourceType: 'game' | 'exercise' | 'grammar' | 'translation';
  sourceId: string;
  prompt: string;
  userAnswer: string;
  correctAnswer: string;
  explanation: string;
  resolved: boolean;
  attempts: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface FavoriteRecord {
  id: string;
  uid: string;
  itemType: 'word' | 'lesson' | 'podcast' | 'song';
  itemId: string;
  level: CefrLevel;
  title: string;
  subtitle: string;
  createdAt?: unknown;
}

export interface NotificationRecord {
  id: string;
  uid: string;
  title: string;
  body: string;
  category: 'achievement' | 'challenge' | 'system' | 'level';
  read: boolean;
  createdAt?: unknown;
}

export interface ChatMessageRecord {
  id: string;
  uid: string;
  role: 'user' | 'assistant';
  content: string;
  level: CefrLevel;
  mode: 'chat' | 'grammar' | 'correction' | 'translation' | 'pronunciation';
  createdAt?: unknown;
}

export interface LeaderboardEntry {
  uid: string;
  displayName: string;
  avatarPreset: string;
  currentLevel: CefrLevel;
  xp: number;
  streakDays: number;
  badgesCount: number;
  updatedAt?: unknown;
}

export type AppScreen =
  | 'splash'
  | 'welcome'
  | 'register'
  | 'login'
  | 'forgot-password'
  | 'level-select'
  | 'placement-test'
  | 'dashboard'
  | 'profile'
  | 'settings'
  | 'notifications'
  | 'progress'
  | 'courses'
  | 'lesson-detail'
  | 'exercises'
  | 'games-hub'
  | 'village-adventure'
  | 'game-play'
  | 'results'
  | 'leaderboard'
  | 'daily-challenges'
  | 'rewards'
  | 'vocabulary'
  | 'dict-de-fr'
  | 'dict-fr-de'
  | 'declension'
  | 'sentence-builder'
  | 'conjugation'
  | 'translation-lab'
  | 'listening-lab'
  | 'podcasts'
  | 'songs'
  | 'audio-player'
  | 'chatbot'
  | 'error-review'
  | 'offline-downloads'
  | 'account-management'
  | 'level-exam'
  | 'admin';
