import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  signInWithPopup,
  signOut,
  testConnection,
} from '../lib/firebase';
import {
  cacheAudioTrackOffline,
  enqueueSyncEvent,
  listCachedAudioTracks,
  listOfflinePacks,
  listSyncQueue,
  removeCachedAudioTrack,
  removeSyncEvent,
  type CachedAudioTrackRecord,
} from '../lib/offlineDb';
import { fetchStudioGermanAudio } from '../lib/speech';
import { useOnlineStatus } from '../hooks/usePWAInstall';
import type {
  AppScreen,
  AudioTrack,
  CefrLevel,
  ChatMessageRecord,
  CourseLesson,
  FavoriteRecord,
  GameId,
  GameSessionRecord,
  LeaderboardEntry,
  LevelMeta,
  LevelProgress,
  NotificationRecord,
  ReviewErrorRecord,
  UserPrivateAccount,
  UserProfile,
} from '../types/learning';

interface LastGameResult {
  gameId: GameId;
  level: CefrLevel;
  score: number;
  maxScore: number;
  xpEarned: number;
  accuracy: number;
  durationSec: number;
  mistakesCount: number;
}

export interface BankStatsSummary {
  totalQuestions: number;
  totalCourses: number;
  perLevelQuestions: number;
  perGameQuestions: number;
  perLevelCourses: number;
}

const DEFAULT_BANK_STATS: BankStatsSummary = {
  totalQuestions: 48000,
  totalCourses: 90,
  perLevelQuestions: 8000,
  perGameQuestions: 400,
  perLevelCourses: 15,
};

interface AppContextValue {
  authReady: boolean;
  firebaseUser: User | null;
  profile: UserProfile | null;
  privateAccount: UserPrivateAccount | null;
  progressByLevel: Partial<Record<CefrLevel, LevelProgress>>;
  sessions: GameSessionRecord[];
  errors: ReviewErrorRecord[];
  favorites: FavoriteRecord[];
  notifications: NotificationRecord[];
  chatMessages: ChatMessageRecord[];
  leaderboard: LeaderboardEntry[];
  levelsMeta: LevelMeta[];
  courses: CourseLesson[];
  mediaTracks: AudioTrack[];
  bankStats: BankStatsSummary;
  activeLevel: CefrLevel;
  setActiveLevel: (lvl: CefrLevel) => void;
  screen: AppScreen;
  navigate: (s: AppScreen) => void;
  selectedCourseId: string | null;
  setSelectedCourseId: (id: string | null) => void;
  selectedGameId: GameId;
  setSelectedGameId: (id: GameId) => void;
  selectedTrack: AudioTrack | null;
  setSelectedTrack: (t: AudioTrack | null) => void;
  lastResult: LastGameResult | null;
  setLastResult: (r: LastGameResult | null) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  audioSpeed: number;
  setAudioSpeed: (spd: number) => void;
  learningFocus: string;
  setLearningFocus: (focus: string) => void;
  offlineDownloadedLevels: CefrLevel[];
  refreshOfflinePacks: () => Promise<void>;
  cachedAudioMap: Record<string, CachedAudioTrackRecord>;
  cachingTrackIds: Record<string, boolean>;
  refreshCachedAudio: () => Promise<void>;
  downloadTrackOffline: (
    track: AudioTrack,
    includeStudioAudio?: boolean
  ) => Promise<CachedAudioTrackRecord>;
  removeTrackOffline: (track: AudioTrack) => Promise<void>;
  downloadLevelAudioOffline: (
    level: CefrLevel,
    kind?: 'all' | 'podcasts' | 'songs',
    includeStudioAudio?: boolean
  ) => Promise<{ total: number; binaryCount: number; totalBytes: number }>;
  pendingSyncCount: number;
  isAdmin: boolean;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  completePlacement: (level: CefrLevel, scorePct: number) => Promise<void>;
  completeOnboardingChoice: (
    level: CefrLevel,
    prefs: {
      dailyGoalXp: number;
      avatarPreset: string;
      audioSpeed: number;
      learningFocus: string;
    }
  ) => Promise<void>;
  recordGameResult: (result: LastGameResult) => Promise<void>;
  recordMistake: (err: Omit<ReviewErrorRecord, 'id' | 'uid' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  resolveMistake: (errorId: string) => Promise<void>;
  markLessonCompleted: (lessonId: string, level: CefrLevel, xpReward: number) => Promise<void>;
  markExerciseCompleted: (exerciseId: string, level: CefrLevel, xpReward: number) => Promise<void>;
  submitLevelEvaluation: (level: CefrLevel, scorePct: number) => Promise<boolean>;
  toggleFavorite: (item: Omit<FavoriteRecord, 'id' | 'uid' | 'createdAt'>) => Promise<void>;
  markNotificationRead: (notifId: string) => Promise<void>;
  updateProfileInfo: (patch: Partial<Pick<UserProfile, 'displayName' | 'avatarPreset' | 'dailyGoalXp'>>) => Promise<void>;
  saveChatTurn: (role: 'user' | 'assistant', content: string, mode: ChatMessageRecord['mode'], level: CefrLevel) => Promise<void>;
  addNotification: (title: string, body: string, category: NotificationRecord['category']) => Promise<void>;
  syncOfflinePackTag: (level: CefrLevel, added: boolean) => Promise<void>;
  refreshCustomMedia: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

const LEVELS_ORDER: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [privateAccount, setPrivateAccount] = useState<UserPrivateAccount | null>(null);
  const [progressByLevel, setProgressByLevel] = useState<Partial<Record<CefrLevel, LevelProgress>>>({});
  const [sessions, setSessions] = useState<GameSessionRecord[]>([]);
  const [errors, setErrors] = useState<ReviewErrorRecord[]>([]);
  const [favorites, setFavorites] = useState<FavoriteRecord[]>([]);
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessageRecord[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);

  const [levelsMeta, setLevelsMeta] = useState<LevelMeta[]>([]);
  const [courses, setCourses] = useState<CourseLesson[]>([]);
  const [mediaTracks, setMediaTracks] = useState<AudioTrack[]>([]);
  const [bankStats, setBankStats] = useState<BankStatsSummary>(DEFAULT_BANK_STATS);

  const [screen, setScreen] = useState<AppScreen>('splash');
  const [activeLevel, setActiveLevelState] = useState<CefrLevel>('A1');
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [selectedGameId, setSelectedGameId] = useState<GameId>('bildermeister');
  const [selectedTrack, setSelectedTrack] = useState<AudioTrack | null>(null);
  const [lastResult, setLastResult] = useState<LastGameResult | null>(null);

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('da_theme') === 'dark' ? 'dark' : 'light';
    }
    return 'light';
  });
  const [audioSpeed, setAudioSpeedState] = useState<number>(0.95);
  const [learningFocus, setLearningFocusState] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('da_learning_focus') || 'Voyage & Quotidien';
    }
    return 'Voyage & Quotidien';
  });
  const [offlineDownloadedLevels, setOfflineDownloadedLevels] = useState<CefrLevel[]>([]);
  const [cachedAudioMap, setCachedAudioMap] = useState<Record<string, CachedAudioTrackRecord>>({});
  const [cachingTrackIds, setCachingTrackIds] = useState<Record<string, boolean>>({});
  const [pendingSyncCount, setPendingSyncCount] = useState<number>(0);

  const isOnline = useOnlineStatus();

  // Apply Tailwind dark class cleanly
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('da_theme', theme);
  }, [theme]);

  const navigate = useCallback((next: AppScreen) => {
    setScreen(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const refreshCachedAudio = useCallback(async () => {
    try {
      const records = await listCachedAudioTracks();
      const map: Record<string, CachedAudioTrackRecord> = {};
      records.forEach((rec) => {
        map[rec.id] = rec;
      });
      setCachedAudioMap(map);
    } catch {
      // IndexedDB unavailable
    }
  }, []);

  const refreshOfflinePacks = useCallback(async () => {
    try {
      const packs = await listOfflinePacks();
      setOfflineDownloadedLevels(packs.map((p) => p.level));
      const queue = await listSyncQueue();
      setPendingSyncCount(queue.length);
      await refreshCachedAudio();
    } catch {
      // IndexedDB unavailable
    }
  }, [refreshCachedAudio]);

  const downloadTrackOffline = useCallback(
    async (track: AudioTrack, includeStudioAudio = true): Promise<CachedAudioTrackRecord> => {
      setCachingTrackIds((prev) => ({ ...prev, [track.id]: true }));
      try {
        const record = await cacheAudioTrackOffline(track, {
          fetchTts: includeStudioAudio ? fetchStudioGermanAudio : undefined,
        });
        setCachedAudioMap((prev) => ({ ...prev, [record.id]: record }));
        return record;
      } finally {
        setCachingTrackIds((prev) => {
          const next = { ...prev };
          delete next[track.id];
          return next;
        });
      }
    },
    []
  );

  const removeTrackOffline = useCallback(async (track: AudioTrack) => {
    setCachingTrackIds((prev) => ({ ...prev, [track.id]: true }));
    try {
      await removeCachedAudioTrack(track.id, track.audioUrl);
      setCachedAudioMap((prev) => {
        const next = { ...prev };
        delete next[track.id];
        return next;
      });
    } finally {
      setCachingTrackIds((prev) => {
        const next = { ...prev };
        delete next[track.id];
        return next;
      });
    }
  }, []);

  const downloadLevelAudioOffline = useCallback(
    async (
      level: CefrLevel,
      kind: 'all' | 'podcasts' | 'songs' = 'all',
      includeStudioAudio = true
    ) => {
      let targets = mediaTracks.filter((m) => m.level === level);
      if (targets.length === 0) {
        try {
          const medRes = await fetch(`/api/media?level=${level}`);
          if (medRes.ok) {
            const medData = (await medRes.json()) as { items: AudioTrack[] };
            targets = medData.items;
          }
        } catch {
          // Offline
        }
      }
      if (kind === 'podcasts') targets = targets.filter((t) => t.kind !== 'song');
      if (kind === 'songs') targets = targets.filter((t) => t.kind === 'song');

      let binaryCount = 0;
      let totalBytes = 0;
      for (const track of targets) {
        const rec = await downloadTrackOffline(track, includeStudioAudio);
        if (rec.hasAudioBinary) binaryCount += 1;
        totalBytes += rec.byteSize;
      }
      return { total: targets.length, binaryCount, totalBytes };
    },
    [mediaTracks, downloadTrackOffline]
  );

  // Load curriculum and media (online API or offline IndexedDB fallback)
  const loadStaticContent = useCallback(async () => {
    try {
      const [currRes, medRes, statsRes] = await Promise.all([
        fetch('/api/curriculum'),
        fetch('/api/media'),
        fetch('/api/bank-stats'),
      ]);
      if (currRes.ok) {
        const currData = (await currRes.json()) as { levels: LevelMeta[]; courses: CourseLesson[] };
        setLevelsMeta(currData.levels);
        setCourses(currData.courses);
      }
      if (medRes.ok) {
        const medData = (await medRes.json()) as { items: AudioTrack[] };
        setMediaTracks(medData.items);
      }
      if (statsRes.ok) {
        const rawStats = (await statsRes.json()) as {
          totalQuestions?: number;
          totalCourses?: number;
          perLevel?: Record<string, { total?: number; coursesCount?: number; perGame?: Record<string, number> }>;
        };
        const a1 = rawStats.perLevel?.A1;
        const firstGameCount = a1?.perGame ? Object.values(a1.perGame)[0] : undefined;
        setBankStats({
          totalQuestions: rawStats.totalQuestions || DEFAULT_BANK_STATS.totalQuestions,
          totalCourses: rawStats.totalCourses || DEFAULT_BANK_STATS.totalCourses,
          perLevelQuestions: a1?.total || DEFAULT_BANK_STATS.perLevelQuestions,
          perGameQuestions: firstGameCount || DEFAULT_BANK_STATS.perGameQuestions,
          perLevelCourses: a1?.coursesCount || DEFAULT_BANK_STATS.perLevelCourses,
        });
      }
    } catch {
      // Fallback from offline IndexedDB packs + standalone cached audio tracks
      const [packs, cachedTracks] = await Promise.all([
        listOfflinePacks(),
        listCachedAudioTracks(),
      ]);
      if (packs.length > 0) {
        setCourses(packs.flatMap((p) => p.courses));
      }
      const mediaMap = new Map<string, AudioTrack>();
      packs.flatMap((p) => p.media).forEach((m) => mediaMap.set(m.id, m));
      cachedTracks.forEach((rec) => {
        if (!mediaMap.has(rec.id)) {
          mediaMap.set(rec.id, rec.track);
        }
      });
      if (mediaMap.size > 0) {
        setMediaTracks(Array.from(mediaMap.values()));
      }
    }
  }, []);

  useEffect(() => {
    void testConnection();
    void loadStaticContent();
    void refreshOfflinePacks();
  }, [loadStaticContent, refreshOfflinePacks]);

  // Splash screen auto-transition after 2.3s (allows Otto owl intro animation)
  useEffect(() => {
    if (screen !== 'splash') return;
    const timer = setTimeout(() => {
      if (!authReady) return;
      if (firebaseUser && firebaseUser.emailVerified) {
        setScreen('dashboard');
      } else {
        setScreen('welcome');
      }
    }, 2300);
    return () => clearTimeout(timer);
  }, [screen, authReady, firebaseUser]);

  // Guide new verified learners to pick their starting CEFR level & goals once
  useEffect(() => {
    if (!authReady || !firebaseUser?.emailVerified || !profile) return;
    if (screen === 'dashboard' && !profile.placementCompleted) {
      setScreen('level-select');
    }
  }, [authReady, firebaseUser, profile, screen]);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (!user) {
        setProfile(null);
        setPrivateAccount(null);
        setProgressByLevel({});
        setSessions([]);
        setErrors([]);
        setFavorites([]);
        setNotifications([]);
        setChatMessages([]);
      }
    });
    return unsub;
  }, []);

  // Bootstrap or load user documents once verified
  const ensureUserProfile = useCallback(async (user: User) => {
    const userRef = doc(db, 'users', user.uid);
    let snap;
    try {
      snap = await getDoc(userRef);
    } catch (e) {
      handleFirestoreError(e, OperationType.GET, `users/${user.uid}`);
    }

    const safeName = (user.displayName || user.email?.split('@')[0] || 'Apprenant').slice(0, 80);
    if (!snap.exists()) {
      const newProfile: UserProfile = {
        uid: user.uid,
        displayName: safeName,
        avatarPreset: 'owl-amber',
        currentLevel: 'A1',
        unlockedLevels: ['A1'],
        xp: 0,
        streakDays: 1,
        dailyGoalXp: 100,
        placementCompleted: false,
        badges: ['willkommen'],
        role: 'learner',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      try {
        await setDoc(userRef, newProfile);
        await setDoc(doc(db, 'users', user.uid, 'private', 'account'), {
          uid: user.uid,
          email: (user.email || 'user@deutschamusum.app').slice(0, 200),
          preferredTheme: 'light',
          audioSpeed: 0.95,
          notificationsEnabled: true,
          dailyReminderTime: '19:00',
          offlinePacks: [],
          updatedAt: serverTimestamp(),
        });
        await setDoc(doc(db, 'users', user.uid, 'progress', 'A1'), {
          uid: user.uid,
          level: 'A1',
          completedLessons: [],
          completedExercises: [],
          gamesPlayed: 0,
          correctAnswers: 0,
          totalAnswers: 0,
          levelXp: 0,
          evaluationPassed: false,
          evaluationScore: 0,
          updatedAt: serverTimestamp(),
        });
        await setDoc(doc(db, 'leaderboard', user.uid), {
          uid: user.uid,
          displayName: safeName,
          avatarPreset: 'owl-amber',
          currentLevel: 'A1',
          xp: 0,
          streakDays: 1,
          badgesCount: 1,
          updatedAt: serverTimestamp(),
        });
        await setDoc(doc(db, 'users', user.uid, 'notifications', `welcome-${Date.now()}`), {
          uid: user.uid,
          title: 'Willkommen bei Deutsch Amusum !',
          body: 'Passez le test de positionnement ou commencez directement au niveau A1.',
          category: 'system',
          read: false,
          createdAt: serverTimestamp(),
        });
      } catch (e) {
        handleFirestoreError(e, OperationType.WRITE, `users/${user.uid}`);
      }
    }
  }, []);

  // Subscribe to verified user state
  useEffect(() => {
    if (!authReady || !firebaseUser || !firebaseUser.emailVerified) return;
    const uid = firebaseUser.uid;
    let active = true;

    void ensureUserProfile(firebaseUser).then(() => {
      if (!active) return;
    });

    const unsubProfile = onSnapshot(
      doc(db, 'users', uid),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as UserProfile;
          setProfile(data);
          setActiveLevelState(data.currentLevel);
          if (typeof window !== 'undefined') {
            const perUserFocus = localStorage.getItem(`da_learning_focus_${uid}`);
            if (perUserFocus) setLearningFocusState(perUserFocus);
          }
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, `users/${uid}`)
    );

    const unsubPrivate = onSnapshot(
      doc(db, 'users', uid, 'private', 'account'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as UserPrivateAccount;
          setPrivateAccount(data);
          setTheme(data.preferredTheme);
          setAudioSpeedState(data.audioSpeed);
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, `users/${uid}/private/account`)
    );

    const unsubProgress = onSnapshot(
      query(collection(db, 'users', uid, 'progress'), where('uid', '==', uid), limit(6)),
      (snap) => {
        const next: Partial<Record<CefrLevel, LevelProgress>> = {};
        snap.docs.forEach((d) => {
          const p = d.data() as LevelProgress;
          next[p.level] = p;
        });
        setProgressByLevel(next);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/progress`)
    );

    const unsubSessions = onSnapshot(
      query(
        collection(db, 'users', uid, 'sessions'),
        where('uid', '==', uid),
        orderBy('createdAt', 'desc'),
        limit(30)
      ),
      (snap) => {
        setSessions(snap.docs.map((d) => ({ id: d.id, ...(d.data() as GameSessionRecord) })));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/sessions`)
    );

    const unsubErrors = onSnapshot(
      query(collection(db, 'users', uid, 'errors'), where('uid', '==', uid), limit(60)),
      (snap) => {
        setErrors(snap.docs.map((d) => ({ ...(d.data() as ReviewErrorRecord), id: d.id })));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/errors`)
    );

    const unsubFavs = onSnapshot(
      query(collection(db, 'users', uid, 'favorites'), where('uid', '==', uid), limit(60)),
      (snap) => {
        setFavorites(snap.docs.map((d) => ({ ...(d.data() as FavoriteRecord), id: d.id })));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/favorites`)
    );

    const unsubNotifs = onSnapshot(
      query(
        collection(db, 'users', uid, 'notifications'),
        where('uid', '==', uid),
        orderBy('createdAt', 'desc'),
        limit(30)
      ),
      (snap) => {
        setNotifications(snap.docs.map((d) => ({ ...(d.data() as NotificationRecord), id: d.id })));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/notifications`)
    );

    const unsubChat = onSnapshot(
      query(
        collection(db, 'users', uid, 'chatMessages'),
        where('uid', '==', uid),
        orderBy('createdAt', 'asc'),
        limit(50)
      ),
      (snap) => {
        setChatMessages(snap.docs.map((d) => ({ ...(d.data() as ChatMessageRecord), id: d.id })));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/chatMessages`)
    );

    const unsubLeaderboard = onSnapshot(
      query(collection(db, 'leaderboard'), where('xp', '>=', 0), orderBy('xp', 'desc'), limit(25)),
      (snap) => {
        setLeaderboard(snap.docs.map((d) => d.data() as LeaderboardEntry));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'leaderboard')
    );

    return () => {
      active = false;
      unsubProfile();
      unsubPrivate();
      unsubProgress();
      unsubSessions();
      unsubErrors();
      unsubFavs();
      unsubNotifs();
      unsubChat();
      unsubLeaderboard();
    };
  }, [authReady, firebaseUser, ensureUserProfile]);

  const refreshCustomMedia = useCallback(async () => {
    if (!firebaseUser || !firebaseUser.emailVerified) return;
    try {
      const snap = await getDocs(
        query(collection(db, 'customAudio'), where('level', 'in', LEVELS_ORDER), limit(40))
      );
      const customTracks: AudioTrack[] = snap.docs.map((d) => {
        const data = d.data() as {
          level: CefrLevel;
          kind: AudioTrack['kind'];
          title: string;
          artistOrHost: string;
          durationLabel: string;
          transcriptDe: string;
          translationFr: string;
          audioUrl: string;
        };
        return {
          id: d.id,
          level: data.level,
          kind: data.kind,
          title: data.title,
          artistOrHost: data.artistOrHost,
          durationLabel: data.durationLabel,
          coverType: data.kind === 'song' ? 'song' : 'podcast',
          transcriptDe: data.transcriptDe,
          translationFr: data.translationFr,
          vocabulary: [],
          comprehensionQuestion: {
            prompt: 'Écoutez la piste importée et résumez son idée principale.',
            options: ['Compris', 'À réécouter'],
            answer: 'Compris',
            explanation: 'Piste importée personnellement.',
          },
          audioUrl: data.audioUrl,
          isCustom: true,
        };
      });
      setMediaTracks((prev) => {
        const builtIn = prev.filter((t) => !t.isCustom);
        return [...customTracks, ...builtIn];
      });
    } catch {
      // Ignore if offline
    }
  }, [firebaseUser]);

  useEffect(() => {
    if (firebaseUser?.emailVerified) {
      void refreshCustomMedia();
    }
  }, [firebaseUser, refreshCustomMedia]);

  const isAdmin = Boolean(
    firebaseUser?.emailVerified &&
      (firebaseUser.email === ADMIN_EMAIL || profile?.role === 'admin')
  );

  const loginWithGoogle = async () => {
    await signInWithPopup(auth, googleProvider);
  };

  const logout = async () => {
    await signOut(auth);
    setScreen('welcome');
  };

  const syncLeaderboard = async (nextXp: number, nextLevel: CefrLevel, badgesCount: number) => {
    if (!firebaseUser || !firebaseUser.emailVerified || !profile) return;
    try {
      await updateDoc(doc(db, 'leaderboard', firebaseUser.uid), {
        displayName: profile.displayName,
        avatarPreset: profile.avatarPreset,
        currentLevel: nextLevel,
        xp: nextXp,
        streakDays: profile.streakDays,
        badgesCount,
        updatedAt: serverTimestamp(),
      });
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `leaderboard/${firebaseUser.uid}`);
    }
  };

  const ensureLevelProgressDoc = async (uid: string, level: CefrLevel) => {
    const ref = doc(db, 'users', uid, 'progress', level);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid,
        level,
        completedLessons: [],
        completedExercises: [],
        gamesPlayed: 0,
        correctAnswers: 0,
        totalAnswers: 0,
        levelXp: 0,
        evaluationPassed: false,
        evaluationScore: 0,
        updatedAt: serverTimestamp(),
      });
    }
    return ref;
  };

  const setActiveLevel = (lvl: CefrLevel) => {
    setActiveLevelState(lvl);
    if (firebaseUser?.emailVerified && profile && profile.currentLevel !== lvl) {
      void updateDoc(doc(db, 'users', firebaseUser.uid), {
        currentLevel: lvl,
        updatedAt: serverTimestamp(),
      }).catch((e) => handleFirestoreError(e, OperationType.UPDATE, `users/${firebaseUser.uid}`));
    }
  };

  const addNotification = async (
    title: string,
    body: string,
    category: NotificationRecord['category']
  ) => {
    if (!firebaseUser?.emailVerified) return;
    const id = `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    try {
      await setDoc(doc(db, 'users', firebaseUser.uid, 'notifications', id), {
        uid: firebaseUser.uid,
        title: title.slice(0, 120),
        body: body.slice(0, 400),
        category,
        read: false,
        createdAt: serverTimestamp(),
      });
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, `users/${firebaseUser.uid}/notifications/${id}`);
    }
  };

  const setLearningFocus = useCallback(
    (focus: string) => {
      const clean = focus.trim() || 'Voyage & Quotidien';
      setLearningFocusState(clean);
      if (typeof window !== 'undefined') {
        localStorage.setItem('da_learning_focus', clean);
        if (firebaseUser?.uid) {
          localStorage.setItem(`da_learning_focus_${firebaseUser.uid}`, clean);
        }
      }
    },
    [firebaseUser]
  );

  const completePlacement = async (level: CefrLevel, scorePct: number) => {
    if (!firebaseUser?.emailVerified || !profile) return;
    const idx = LEVELS_ORDER.indexOf(level);
    const unlocked = LEVELS_ORDER.slice(0, Math.max(1, idx + 1));
    const badges = Array.from(new Set([...profile.badges, 'einstufung'])).slice(0, 50);
    const nextXp = profile.xp + 50;
    try {
      await updateDoc(doc(db, 'users', firebaseUser.uid), {
        currentLevel: level,
        unlockedLevels: unlocked,
        placementCompleted: true,
        xp: nextXp,
        badges,
        updatedAt: serverTimestamp(),
      });
      await ensureLevelProgressDoc(firebaseUser.uid, level);
      await syncLeaderboard(nextXp, level, badges.length);
      await addNotification(
        `Positionnement terminé : niveau ${level}`,
        `Score obtenu : ${scorePct}%. Votre parcours ${level} est prêt (+50 XP).`,
        'level'
      );
      setActiveLevelState(level);
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `users/${firebaseUser.uid}`);
    }
  };

  const completeOnboardingChoice = async (
    level: CefrLevel,
    prefs: {
      dailyGoalXp: number;
      avatarPreset: string;
      audioSpeed: number;
      learningFocus: string;
    }
  ) => {
    setLearningFocus(prefs.learningFocus);
    setAudioSpeed(prefs.audioSpeed);
    setActiveLevelState(level);

    if (!firebaseUser?.emailVerified || !profile) {
      navigate('dashboard');
      return;
    }

    const uid = firebaseUser.uid;
    const idx = LEVELS_ORDER.indexOf(level);
    const unlocked = LEVELS_ORDER.slice(0, Math.max(1, idx + 1));
    const cleanGoal = Math.min(Math.max(prefs.dailyGoalXp, 20), 1000);
    const cleanAvatar = prefs.avatarPreset.slice(0, 40);
    const badges = Array.from(new Set([...profile.badges, 'willkommen'])).slice(0, 50);

    try {
      await updateDoc(doc(db, 'users', uid), {
        currentLevel: level,
        unlockedLevels: unlocked,
        placementCompleted: true,
        dailyGoalXp: cleanGoal,
        avatarPreset: cleanAvatar,
        badges,
        updatedAt: serverTimestamp(),
      });
      await ensureLevelProgressDoc(uid, level);
      await updateDoc(doc(db, 'leaderboard', uid), {
        displayName: profile.displayName,
        avatarPreset: cleanAvatar,
        currentLevel: level,
        xp: profile.xp,
        streakDays: profile.streakDays,
        badgesCount: badges.length,
        updatedAt: serverTimestamp(),
      });
      await addNotification(
        `Parcours ${level} configuré !`,
        `Objectif : ${cleanGoal} XP/jour · Priorité : ${prefs.learningFocus}. ${bankStats.perLevelCourses} cours et 20 jeux (${level}) vous attendent.`,
        'level'
      );
      navigate('dashboard');
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `users/${uid}`);
    }
  };

  const recordGameResult = useCallback(
    async (result: LastGameResult) => {
      setLastResult(result);
      if (!firebaseUser?.emailVerified || !profile) return;

      if (!isOnline) {
        await enqueueSyncEvent({ kind: 'session', payload: result as unknown as Record<string, unknown> });
        await refreshOfflinePacks();
        return;
      }

      const uid = firebaseUser.uid;
      const sessionId = `sess-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      try {
        await setDoc(doc(db, 'users', uid, 'sessions', sessionId), {
          uid,
          gameId: result.gameId,
          level: result.level,
          score: result.score,
          maxScore: result.maxScore,
          xpEarned: result.xpEarned,
          accuracy: result.accuracy,
          durationSec: result.durationSec,
          createdAt: serverTimestamp(),
        });

        const progRef = await ensureLevelProgressDoc(uid, result.level);
        await updateDoc(progRef, {
          gamesPlayed: increment(1),
          correctAnswers: increment(result.score),
          totalAnswers: increment(result.maxScore),
          levelXp: increment(result.xpEarned),
          updatedAt: serverTimestamp(),
        });

        const nextXp = profile.xp + result.xpEarned;
        const newBadges = [...profile.badges];
        if (!newBadges.includes('erstes_spiel')) newBadges.push('erstes_spiel');
        if (nextXp >= 100 && !newBadges.includes('polyglott_100')) newBadges.push('polyglott_100');
        if (nextXp >= 500 && !newBadges.includes('fleissig_500')) newBadges.push('fleissig_500');
        if (nextXp >= 1500 && !newBadges.includes('meister_1500')) newBadges.push('meister_1500');

        await updateDoc(doc(db, 'users', uid), {
          xp: nextXp,
          badges: newBadges.slice(0, 50),
          updatedAt: serverTimestamp(),
        });
        await syncLeaderboard(nextXp, profile.currentLevel, newBadges.length);
      } catch (e) {
        handleFirestoreError(e, OperationType.WRITE, `users/${uid}/sessions/${sessionId}`);
      }
    },
    [firebaseUser, profile, isOnline, refreshOfflinePacks]
  );

  // Automatic flush of offline queue when connectivity returns
  useEffect(() => {
    if (!isOnline || !firebaseUser?.emailVerified || !profile) return;
    let running = true;
    const flush = async () => {
      const items = await listSyncQueue();
      for (const item of items) {
        if (!running) break;
        if (item.kind === 'session') {
          await recordGameResult(item.payload as unknown as LastGameResult);
        }
        await removeSyncEvent(item.id);
      }
      await refreshOfflinePacks();
    };
    void flush();
    return () => {
      running = false;
    };
  }, [isOnline, firebaseUser, profile, recordGameResult, refreshOfflinePacks]);

  const recordMistake = async (
    errData: Omit<ReviewErrorRecord, 'id' | 'uid' | 'createdAt' | 'updatedAt'>
  ) => {
    if (!firebaseUser?.emailVerified) return;
    const uid = firebaseUser.uid;
    const id = `err-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    try {
      await setDoc(doc(db, 'users', uid, 'errors', id), {
        uid,
        level: errData.level,
        sourceType: errData.sourceType,
        sourceId: errData.sourceId.slice(0, 100),
        prompt: errData.prompt.slice(0, 500),
        userAnswer: errData.userAnswer.slice(0, 300),
        correctAnswer: errData.correctAnswer.slice(0, 300),
        explanation: errData.explanation.slice(0, 600),
        resolved: false,
        attempts: Math.max(1, errData.attempts),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, `users/${uid}/errors/${id}`);
    }
  };

  const resolveMistake = async (errorId: string) => {
    if (!firebaseUser?.emailVerified || !profile) return;
    const uid = firebaseUser.uid;
    try {
      await updateDoc(doc(db, 'users', uid, 'errors', errorId), {
        resolved: true,
        attempts: increment(1),
        updatedAt: serverTimestamp(),
      });
      if (!profile.badges.includes('fehler_jaeger')) {
        const nextBadges = [...profile.badges, 'fehler_jaeger'].slice(0, 50);
        await updateDoc(doc(db, 'users', uid), {
          badges: nextBadges,
          xp: increment(15),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `users/${uid}/errors/${errorId}`);
    }
  };

  const markLessonCompleted = async (lessonId: string, level: CefrLevel, xpReward: number) => {
    if (!firebaseUser?.emailVerified || !profile) return;
    const uid = firebaseUser.uid;
    try {
      const progRef = await ensureLevelProgressDoc(uid, level);
      const existingProg = progressByLevel[level];
      const list = existingProg?.completedLessons || [];
      if (list.includes(lessonId)) return;
      const updatedList = [...list, lessonId].slice(0, 100);
      await updateDoc(progRef, {
        completedLessons: updatedList,
        levelXp: increment(xpReward),
        updatedAt: serverTimestamp(),
      });
      const nextXp = profile.xp + xpReward;
      await updateDoc(doc(db, 'users', uid), {
        xp: nextXp,
        updatedAt: serverTimestamp(),
      });
      await syncLeaderboard(nextXp, profile.currentLevel, profile.badges.length);
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `users/${uid}/progress/${level}`);
    }
  };

  const markExerciseCompleted = async (exerciseId: string, level: CefrLevel, xpReward: number) => {
    if (!firebaseUser?.emailVerified || !profile) return;
    const uid = firebaseUser.uid;
    try {
      const progRef = await ensureLevelProgressDoc(uid, level);
      const existingProg = progressByLevel[level];
      const list = existingProg?.completedExercises || [];
      const updatedList = list.includes(exerciseId) ? list : [...list, exerciseId].slice(0, 200);
      await updateDoc(progRef, {
        completedExercises: updatedList,
        levelXp: increment(xpReward),
        correctAnswers: increment(1),
        totalAnswers: increment(1),
        updatedAt: serverTimestamp(),
      });
      const nextXp = profile.xp + xpReward;
      await updateDoc(doc(db, 'users', uid), {
        xp: nextXp,
        updatedAt: serverTimestamp(),
      });
      await syncLeaderboard(nextXp, profile.currentLevel, profile.badges.length);
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `users/${uid}/progress/${level}`);
    }
  };

  const submitLevelEvaluation = async (level: CefrLevel, scorePct: number): Promise<boolean> => {
    if (!firebaseUser?.emailVerified || !profile) return false;
    const uid = firebaseUser.uid;
    const passed = scorePct >= 70;
    try {
      const progRef = await ensureLevelProgressDoc(uid, level);
      await updateDoc(progRef, {
        evaluationPassed: passed,
        evaluationScore: scorePct,
        levelXp: increment(passed ? 150 : 30),
        updatedAt: serverTimestamp(),
      });
      const nextIdx = LEVELS_ORDER.indexOf(level) + 1;
      const nextLevel = nextIdx < LEVELS_ORDER.length ? LEVELS_ORDER[nextIdx] : null;
      const nextUnlocked =
        passed && nextLevel
          ? Array.from(new Set([...profile.unlockedLevels, nextLevel])).slice(0, 6)
          : profile.unlockedLevels;
      const nextBadges = [...profile.badges];
      if (passed && nextLevel) {
        const badgeKey = `level_${nextLevel.toLowerCase()}`;
        if (!nextBadges.includes(badgeKey)) nextBadges.push(badgeKey);
        await ensureLevelProgressDoc(uid, nextLevel);
        await addNotification(
          `Niveau ${nextLevel} débloqué !`,
          `Félicitations ! Vous avez réussi l'évaluation ${level} avec ${scorePct}%.`,
          'level'
        );
      }
      const nextXp = profile.xp + (passed ? 150 : 30);
      await updateDoc(doc(db, 'users', uid), {
        unlockedLevels: nextUnlocked,
        xp: nextXp,
        badges: nextBadges.slice(0, 50),
        updatedAt: serverTimestamp(),
      });
      await syncLeaderboard(nextXp, profile.currentLevel, nextBadges.length);
      return passed;
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `users/${uid}/progress/${level}`);
    }
  };

  const toggleFavorite = async (item: Omit<FavoriteRecord, 'id' | 'uid' | 'createdAt'>) => {
    if (!firebaseUser?.emailVerified) return;
    const uid = firebaseUser.uid;
    const existingFav = favorites.find(
      (f) => f.itemId === item.itemId && f.itemType === item.itemType
    );
    try {
      const { deleteDoc } = await import('firebase/firestore');
      if (existingFav) {
        await deleteDoc(doc(db, 'users', uid, 'favorites', existingFav.id));
      } else {
        const favId = `fav-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        await setDoc(doc(db, 'users', uid, 'favorites', favId), {
          uid,
          itemType: item.itemType,
          itemId: item.itemId.slice(0, 120),
          level: item.level,
          title: item.title.slice(0, 160),
          subtitle: item.subtitle.slice(0, 200),
          createdAt: serverTimestamp(),
        });
      }
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, `users/${uid}/favorites`);
    }
  };

  const markNotificationRead = async (notifId: string) => {
    if (!firebaseUser?.emailVerified) return;
    try {
      await updateDoc(doc(db, 'users', firebaseUser.uid, 'notifications', notifId), {
        read: true,
      });
    } catch (e) {
      handleFirestoreError(
        e,
        OperationType.UPDATE,
        `users/${firebaseUser.uid}/notifications/${notifId}`
      );
    }
  };

  const updateProfileInfo = async (
    patch: Partial<Pick<UserProfile, 'displayName' | 'avatarPreset' | 'dailyGoalXp'>>
  ) => {
    if (!firebaseUser?.emailVerified || !profile) return;
    const uid = firebaseUser.uid;
    const cleanPatch: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (patch.displayName) cleanPatch.displayName = patch.displayName.trim().slice(0, 80);
    if (patch.avatarPreset) cleanPatch.avatarPreset = patch.avatarPreset.slice(0, 40);
    if (typeof patch.dailyGoalXp === 'number') {
      cleanPatch.dailyGoalXp = Math.min(Math.max(patch.dailyGoalXp, 10), 5000);
    }
    try {
      await updateDoc(doc(db, 'users', uid), cleanPatch);
      await updateDoc(doc(db, 'leaderboard', uid), {
        displayName: (cleanPatch.displayName as string) || profile.displayName,
        avatarPreset: (cleanPatch.avatarPreset as string) || profile.avatarPreset,
        updatedAt: serverTimestamp(),
      });
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `users/${uid}`);
    }
  };

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    if (firebaseUser?.emailVerified) {
      void updateDoc(doc(db, 'users', firebaseUser.uid, 'private', 'account'), {
        preferredTheme: next,
        updatedAt: serverTimestamp(),
      }).catch((e) =>
        handleFirestoreError(
          e,
          OperationType.UPDATE,
          `users/${firebaseUser.uid}/private/account`
        )
      );
    }
  };

  const setAudioSpeed = (spd: number) => {
    const clamped = Math.min(Math.max(spd, 0.5), 2.0);
    setAudioSpeedState(clamped);
    if (firebaseUser?.emailVerified) {
      void updateDoc(doc(db, 'users', firebaseUser.uid, 'private', 'account'), {
        audioSpeed: clamped,
        updatedAt: serverTimestamp(),
      }).catch((e) =>
        handleFirestoreError(
          e,
          OperationType.UPDATE,
          `users/${firebaseUser.uid}/private/account`
        )
      );
    }
  };

  const saveChatTurn = async (
    role: 'user' | 'assistant',
    content: string,
    mode: ChatMessageRecord['mode'],
    level: CefrLevel
  ) => {
    if (!firebaseUser?.emailVerified) return;
    const uid = firebaseUser.uid;
    const msgId = `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    try {
      await setDoc(doc(db, 'users', uid, 'chatMessages', msgId), {
        uid,
        role,
        content: content.slice(0, 4000),
        level,
        mode,
        createdAt: serverTimestamp(),
      });
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, `users/${uid}/chatMessages/${msgId}`);
    }
  };

  const syncOfflinePackTag = async (level: CefrLevel, added: boolean) => {
    if (!firebaseUser?.emailVerified || !privateAccount || !profile) return;
    const uid = firebaseUser.uid;
    const current = privateAccount.offlinePacks || [];
    const next = added
      ? Array.from(new Set([...current, level])).slice(0, 6)
      : current.filter((l) => l !== level);
    try {
      await updateDoc(doc(db, 'users', uid, 'private', 'account'), {
        offlinePacks: next,
        updatedAt: serverTimestamp(),
      });
      if (added && !profile.badges.includes('offline_pro')) {
        await updateDoc(doc(db, 'users', uid), {
          badges: [...profile.badges, 'offline_pro'].slice(0, 50),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `users/${uid}/private/account`);
    }
  };

  return (
    <AppContext.Provider
      value={{
        authReady,
        firebaseUser,
        profile,
        privateAccount,
        progressByLevel,
        sessions,
        errors,
        favorites,
        notifications,
        chatMessages,
        leaderboard,
        levelsMeta,
        courses,
        mediaTracks,
        bankStats,
        activeLevel,
        setActiveLevel,
        screen,
        navigate,
        selectedCourseId,
        setSelectedCourseId,
        selectedGameId,
        setSelectedGameId,
        selectedTrack,
        setSelectedTrack,
        lastResult,
        setLastResult,
        theme,
        toggleTheme,
        audioSpeed,
        setAudioSpeed,
        learningFocus,
        setLearningFocus,
        offlineDownloadedLevels,
        refreshOfflinePacks,
        cachedAudioMap,
        cachingTrackIds,
        refreshCachedAudio,
        downloadTrackOffline,
        removeTrackOffline,
        downloadLevelAudioOffline,
        pendingSyncCount,
        isAdmin,
        loginWithGoogle,
        logout,
        completePlacement,
        completeOnboardingChoice,
        recordGameResult,
        recordMistake,
        resolveMistake,
        markLessonCompleted,
        markExerciseCompleted,
        submitLevelEvaluation,
        toggleFavorite,
        markNotificationRead,
        updateProfileInfo,
        saveChatTurn,
        addNotification,
        syncOfflinePackTag,
        refreshCustomMedia,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
