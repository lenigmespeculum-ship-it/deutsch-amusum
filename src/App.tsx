import React from 'react';
import {
  Bell,
  BookOpen,
  Bot,
  Compass,
  Gamepad2,
  Headphones,
  Home,
  Moon,
  Settings,
  Sun,
  User as UserIcon,
} from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import {
  OfflineIndicator,
  PWAInstallButton,
  PWAUpdateManager,
} from './components/pwa/PWAComponents';
import { LEVEL_COLORS } from './lib/gamesMeta';
import {
  ForgotPasswordScreen,
  LevelSelectScreen,
  LoginScreen,
  PlacementTestScreen,
  RegisterScreen,
  SplashScreen,
  WelcomeScreen,
} from './screens/AuthAndOnboardingScreens';
import {
  AccountManagementScreen,
  DashboardScreen,
  NotificationsScreen,
  ProfileScreen,
  ProgressScreen,
  SettingsScreen,
} from './screens/DashboardAndProfileScreens';
import {
  ConjugationLabScreen,
  CoursesLibraryScreen,
  DeclensionLabScreen,
  DictionaryScreen,
  ExercisesScreen,
  LessonDetailScreen,
  ListeningLabScreen,
  SentenceBuilderLabScreen,
  TranslationLabScreen,
  VocabularyLibraryScreen,
} from './screens/CoursesAndToolsScreens';
import {
  DailyChallengesScreen,
  GamePlayScreen,
  GamesHubScreen,
  LeaderboardScreen,
  LevelExamScreen,
  ResultsScreen,
  RewardsScreen,
} from './screens/GamesHubAndPlayScreens';
import { VillageAdventureScreen } from './screens/VillageAdventureScreen';
import {
  AdminScreen,
  AudioPlayerScreen,
  ChatbotScreen,
  ErrorReviewScreen,
  OfflineDownloadsScreen,
  PodcastsLibraryScreen,
  SongsLibraryScreen,
} from './screens/MediaChatbotAndUtilityScreens';
import type { AppScreen } from './types/learning';

const PUBLIC_SCREENS = new Set(['splash', 'welcome', 'register', 'login', 'forgot-password']);

const GAMES_GROUP: AppScreen[] = [
  'games-hub',
  'village-adventure',
  'game-play',
  'results',
  'daily-challenges',
  'leaderboard',
  'rewards',
  'level-exam',
];

const COURSES_GROUP: AppScreen[] = [
  'courses',
  'lesson-detail',
  'exercises',
  'vocabulary',
  'dict-de-fr',
  'dict-fr-de',
  'declension',
  'sentence-builder',
  'conjugation',
  'translation-lab',
  'listening-lab',
];

const AUDIO_GROUP: AppScreen[] = ['podcasts', 'songs', 'audio-player', 'offline-downloads'];

const AppShell: React.FC = () => {
  const {
    screen,
    navigate,
    authReady,
    firebaseUser,
    activeLevel,
    theme,
    toggleTheme,
    notifications,
    pendingSyncCount,
  } = useApp();

  if (screen === 'splash') return <SplashScreen />;
  if (screen === 'welcome') return <WelcomeScreen />;
  if (screen === 'register') return <RegisterScreen />;
  if (screen === 'login') return <LoginScreen />;
  if (screen === 'forgot-password') return <ForgotPasswordScreen />;

  if (authReady && (!firebaseUser || !firebaseUser.emailVerified) && !PUBLIC_SCREENS.has(screen)) {
    return <WelcomeScreen />;
  }

  const unreadCount = notifications.filter((n) => !n.read).length;

  const renderScreen = () => {
    switch (screen) {
      case 'level-select':
        return <LevelSelectScreen />;
      case 'placement-test':
        return <PlacementTestScreen />;
      case 'dashboard':
        return <DashboardScreen />;
      case 'profile':
        return <ProfileScreen />;
      case 'settings':
        return <SettingsScreen />;
      case 'notifications':
        return <NotificationsScreen />;
      case 'progress':
        return <ProgressScreen />;
      case 'account-management':
        return <AccountManagementScreen />;
      case 'courses':
        return <CoursesLibraryScreen />;
      case 'lesson-detail':
        return <LessonDetailScreen />;
      case 'exercises':
        return <ExercisesScreen />;
      case 'vocabulary':
        return <VocabularyLibraryScreen />;
      case 'dict-de-fr':
        return <DictionaryScreen mode="de-fr" />;
      case 'dict-fr-de':
        return <DictionaryScreen mode="fr-de" />;
      case 'declension':
        return <DeclensionLabScreen />;
      case 'sentence-builder':
        return <SentenceBuilderLabScreen />;
      case 'conjugation':
        return <ConjugationLabScreen />;
      case 'translation-lab':
        return <TranslationLabScreen />;
      case 'listening-lab':
        return <ListeningLabScreen />;
      case 'games-hub':
        return <GamesHubScreen />;
      case 'village-adventure':
        return <VillageAdventureScreen />;
      case 'game-play':
        return <GamePlayScreen />;
      case 'results':
        return <ResultsScreen />;
      case 'leaderboard':
        return <LeaderboardScreen />;
      case 'daily-challenges':
        return <DailyChallengesScreen />;
      case 'rewards':
        return <RewardsScreen />;
      case 'level-exam':
        return <LevelExamScreen />;
      case 'podcasts':
        return <PodcastsLibraryScreen />;
      case 'songs':
        return <SongsLibraryScreen />;
      case 'audio-player':
        return <AudioPlayerScreen />;
      case 'chatbot':
        return <ChatbotScreen />;
      case 'error-review':
        return <ErrorReviewScreen />;
      case 'offline-downloads':
        return <OfflineDownloadsScreen />;
      case 'admin':
        return <AdminScreen />;
      default:
        return <DashboardScreen />;
    }
  };

  const navItems: { id: AppScreen; label: string; activeGroup: AppScreen[] }[] = [
    { id: 'dashboard', label: 'Accueil', activeGroup: ['dashboard', 'progress', 'error-review'] },
    {
      id: 'games-hub',
      label: 'Jeux (20)',
      activeGroup: ['games-hub', 'game-play', 'results', 'daily-challenges', 'leaderboard', 'rewards', 'level-exam'],
    },
    { id: 'village-adventure', label: 'Aventure', activeGroup: ['village-adventure'] },
    { id: 'courses', label: 'Cours & Labos', activeGroup: COURSES_GROUP },
    { id: 'podcasts', label: 'Audio', activeGroup: AUDIO_GROUP },
    { id: 'chatbot', label: 'Tuteur IA', activeGroup: ['chatbot'] },
  ];

  const subNavTabs: { id: AppScreen; label: string }[] = GAMES_GROUP.includes(screen)
    ? [
        { id: 'games-hub', label: '20 Jeux' },
        { id: 'village-adventure', label: 'Aventure des Villages' },
        { id: 'daily-challenges', label: 'Défis quotidiens' },
        { id: 'leaderboard', label: 'Classement' },
        { id: 'rewards', label: 'Récompenses' },
        { id: 'level-exam', label: `Examen ${activeLevel}` },
      ]
    : COURSES_GROUP.includes(screen)
      ? [
          { id: 'courses', label: 'Cours' },
          { id: 'vocabulary', label: 'Vocabulaire' },
          { id: 'dict-de-fr', label: 'Dico DE→FR' },
          { id: 'dict-fr-de', label: 'Dico FR→DE' },
          { id: 'declension', label: 'Déclinaisons' },
          { id: 'conjugation', label: 'Conjugaison' },
          { id: 'sentence-builder', label: 'Phrases' },
          { id: 'translation-lab', label: 'Traduction' },
          { id: 'listening-lab', label: 'Compréhension orale' },
        ]
      : AUDIO_GROUP.includes(screen)
        ? [
            { id: 'podcasts', label: 'Podcasts' },
            { id: 'songs', label: 'Chansons' },
            { id: 'offline-downloads', label: 'Écoute hors-ligne' },
          ]
        : [];

  const palette = LEVEL_COLORS[activeLevel];

  return (
    <div className="min-h-screen da-canvas-light text-slate-900 dark:text-slate-100 pb-20 md:pb-8">
      {/* Clean 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-white/92 dark:bg-slate-950/92 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/90">
        <div
          className="h-0.5 w-full transition-colors duration-300"
          style={{ backgroundColor: palette.accent }}
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Zone 1: Brand + Active Level Switcher */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => navigate('dashboard')}
              className="flex items-center gap-2.5 text-left"
            >
              <img src="/icon.svg" alt="Deutsch Amusum" className="w-8 h-8 rounded-lg shrink-0 shadow-xs" />
              <span className="font-bold text-base tracking-tight whitespace-nowrap hidden sm:inline">
                DEUTSCH AMUSUM
              </span>
            </button>
            <button
              onClick={() => navigate('level-select')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition hover:opacity-90 ${palette.badge}`}
              title="Changer de niveau CECR"
            >
              {activeLevel}
            </button>
          </div>

          {/* Zone 2: Desktop Primary Nav (Underline & Subtle Surface Accent, Zero Clutter) */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Navigation principale">
            {navItems.map((item) => {
              const isActive = item.activeGroup.includes(screen);
              return (
                <button
                  key={item.id}
                  onClick={() => navigate(item.id)}
                  className={`relative px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition ${
                    isActive
                      ? `${palette.softBg} ${palette.textAccent} font-bold`
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      className="absolute inset-x-3 bottom-0.5 h-0.5 rounded-full"
                      style={{ backgroundColor: palette.accent }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Compact Utility Actions */}
          <div className="flex items-center gap-1 shrink-0">
            <div className="hidden lg:block">
              <PWAInstallButton variant="compact" />
            </div>
            <button
              onClick={() => navigate('chatbot')}
              className={`md:hidden min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center transition ${
                screen === 'chatbot'
                  ? `${palette.softBg} ${palette.textAccent}`
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
              aria-label="Tuteur IA Otto"
            >
              <Bot className="w-4 h-4" />
            </button>
            <button
              onClick={toggleTheme}
              className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Basculer thème clair/sombre"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>
            <button
              onClick={() => navigate('notifications')}
              className="relative min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-amber-600 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
            <button
              onClick={() => navigate('profile')}
              className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Profil utilisateur"
            >
              <UserIcon className="w-4 h-4" />
            </button>
            <button
              onClick={() => navigate('settings')}
              className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Paramètres"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Contextual Sub-Navigation Strip */}
      {subNavTabs.length > 0 && (
        <div className="bg-slate-50/90 dark:bg-slate-900/70 border-b border-slate-200/70 dark:border-slate-800/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex items-center gap-1.5 overflow-x-auto">
            {subNavTabs.map((tab) => {
              const active = screen === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => navigate(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition ${
                    active
                      ? `${palette.bar} text-white shadow-xs`
                      : 'text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {renderScreen()}
      </main>

      {/* Compact Mobile Bottom Nav */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-30 h-16 bg-white/95 dark:bg-slate-950/95 backdrop-blur border-t border-slate-200 dark:border-slate-800 grid grid-cols-5"
        aria-label="Navigation mobile"
      >
        {[
          { id: 'dashboard', label: 'Accueil', icon: Home, group: ['dashboard', 'progress'] },
          { id: 'games-hub', label: 'Jeux', icon: Gamepad2, group: ['games-hub', 'game-play', 'results'] },
          { id: 'village-adventure', label: 'Aventure', icon: Compass, group: ['village-adventure'] },
          { id: 'courses', label: 'Cours', icon: BookOpen, group: COURSES_GROUP },
          { id: 'podcasts', label: 'Audio', icon: Headphones, group: AUDIO_GROUP },
        ].map((item) => {
          const Icon = item.icon;
          const active = item.group.includes(screen);
          return (
            <button
              key={item.id}
              onClick={() => navigate(item.id as AppScreen)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
                active ? palette.textAccent : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <OfflineIndicator pendingSyncCount={pendingSyncCount} />
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppShell />
        <PWAUpdateManager />
      </AppProvider>
    </ErrorBoundary>
  );
}