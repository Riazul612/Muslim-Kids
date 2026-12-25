/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Droplets,
  Grid,
  HeartHandshake,
  HelpCircle,
  Home,
  Languages,
  Lock,
  MoonStar,
  Settings,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { ParentalGateModal } from './components/ParentalGateModal';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import { AlphabetScreen } from './components/screens/AlphabetScreen';
import { DuasScreen } from './components/screens/DuasScreen';
import { HomeScreen } from './components/screens/HomeScreen';
import { MannersScreen } from './components/screens/MannersScreen';
import { ParentDashboardScreen } from './components/screens/ParentDashboardScreen';
import { QuranScreen } from './components/screens/QuranScreen';
import { QuizScreen } from './components/screens/QuizScreen';
import { RewardsScreen } from './components/screens/RewardsScreen';
import { SalahScreen } from './components/screens/SalahScreen';
import { SettingsScreen } from './components/screens/SettingsScreen';
import { StoriesScreen } from './components/screens/StoriesScreen';
import { VocabularyScreen } from './components/screens/VocabularyScreen';
import { useProgress } from './hooks/useProgress';
import { ScreenId } from './types';
import { stopAllAudio } from './utils/audio';

const NAV_ITEMS: { id: ScreenId; label: string; icon: React.ReactNode; group: 'main' | 'more' | 'parent' }[] = [
  { id: 'home', label: 'Home', icon: <Home className="h-5 w-5" />, group: 'main' },
  { id: 'alphabet', label: 'Alphabet', icon: <span className="font-arabic text-lg font-bold leading-none">أ</span>, group: 'main' },
  { id: 'quran', label: 'Quran', icon: <BookOpen className="h-5 w-5" />, group: 'main' },
  { id: 'duas', label: 'Duas', icon: <MoonStar className="h-5 w-5" />, group: 'main' },
  { id: 'stories', label: 'Stories', icon: <Sparkles className="h-5 w-5" />, group: 'more' },
  { id: 'salah', label: 'Wudu & Salah', icon: <Droplets className="h-5 w-5" />, group: 'more' },
  { id: 'quiz', label: 'Quiz', icon: <HelpCircle className="h-5 w-5" />, group: 'more' },
  { id: 'manners', label: 'Manners', icon: <HeartHandshake className="h-5 w-5" />, group: 'more' },
  { id: 'vocabulary', label: 'Vocabulary', icon: <Languages className="h-5 w-5" />, group: 'more' },
  { id: 'rewards', label: 'Rewards', icon: <Award className="h-5 w-5" />, group: 'parent' },
  { id: 'parent', label: 'Parents', icon: <Lock className="h-5 w-5" />, group: 'parent' },
  { id: 'settings', label: 'Settings', icon: <Settings className="h-5 w-5" />, group: 'parent' },
];

export default function App() {
  const {
    state,
    todayMinutes,
    toggleInList,
    addUniqueWithReward,
    removeDownloadedSurah,
    recordQuizAttempt,
    updateSettings,
    toggleModule,
    updateProfile,
    resetProgress,
  } = useProgress();

  const [screen, setScreen] = useState<ScreenId>('home');
  const [showMoreSheet, setShowMoreSheet] = useState(false);
  const [showParentGate, setShowParentGate] = useState(false);

  const navigate = (target: ScreenId) => {
    stopAllAudio();
    setShowMoreSheet(false);
    if (target === 'parent') {
      setShowParentGate(true);
      return;
    }
    setScreen(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeTitle =
    screen === 'home' ? 'Little Muslim' : NAV_ITEMS.find((n) => n.id === screen)?.label || 'Little Muslim';

  const mobileTabs: { id: ScreenId | 'more'; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'Home', icon: <Home className="h-5 w-5" /> },
    { id: 'quran', label: 'Quran', icon: <BookOpen className="h-5 w-5" /> },
    { id: 'duas', label: 'Duas', icon: <MoonStar className="h-5 w-5" /> },
    { id: 'quiz', label: 'Quiz', icon: <HelpCircle className="h-5 w-5" /> },
    { id: 'more', label: 'More', icon: <Grid className="h-5 w-5" /> },
  ];

  const isMoreActive = [
    'alphabet',
    'stories',
    'salah',
    'manners',
    'vocabulary',
    'rewards',
    'parent',
    'settings',
  ].includes(screen);

  return (
    <div className="min-h-dvh bg-[#FBF8F1] text-[#163026] lg:flex">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-[#EAE2CF] lg:bg-white lg:sticky lg:top-0 lg:h-dvh">
        <div className="flex items-center gap-3 px-6 py-5 border-b border-[#F4EFE3]">
          <img
            src="/icon.svg"
            alt="Little Muslim logo"
            className="h-10 w-10 rounded-xl shrink-0"
          />
          <div className="min-w-0">
            <span className="block font-display text-lg font-extrabold tracking-tight text-[#0F6B4B] leading-tight whitespace-nowrap">
              Little Muslim
            </span>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = screen === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition cursor-pointer min-h-[44px] ${
                  active
                    ? 'bg-[#0F6B4B] text-white shadow-xs'
                    : 'text-[#3C564C] hover:bg-[#F4EFE3] hover:text-[#163026]'
                }`}
              >
                <span className="flex h-6 w-6 items-center justify-center shrink-0">
                  {item.icon}
                </span>
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-[#F4EFE3] p-4 space-y-3">
          <div className="flex items-center justify-between rounded-2xl bg-[#FDF4DE] px-3.5 py-2.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#7A530B]">
              <Star className="h-4 w-4 fill-[#D99B26] text-[#D99B26]" />
              Stars
            </span>
            <span className="font-display text-base font-extrabold tabular-nums text-[#7A530B]">
              {state.stars}
            </span>
          </div>
          <PWAInstallButton compact />
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile & Desktop Compact Header (respects Android/iOS status bar safe area) */}
        <header className="sticky top-0 z-30 border-b border-[#EAE2CF] bg-[#FBF8F1]/95 px-4 pt-[env(safe-area-inset-top,0px)] backdrop-blur-md sm:px-6">
          <div className="flex h-14 w-full items-center justify-between gap-4 lg:h-16">
          <div className="flex min-w-0 items-center gap-2.5">
            {screen !== 'home' ? (
              <button
                type="button"
                onClick={() => navigate('home')}
                aria-label="Back to Home"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white border border-[#E6DEC9] text-[#163026] hover:bg-[#F4EFE3] cursor-pointer lg:hidden"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
            ) : (
              <img
                src="/icon.svg"
                alt="Little Muslim logo"
                className="h-9 w-9 rounded-xl shrink-0 lg:hidden"
              />
            )}
            <span className="font-display text-lg font-extrabold tracking-tight text-[#0F6B4B] truncate whitespace-nowrap">
              {activeTitle}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => navigate('rewards')}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#FDF4DE] border border-[#EAD59D] px-3 text-sm font-bold tabular-nums text-[#7A530B] cursor-pointer"
              aria-label="Stars collected"
            >
              <Star className="h-4 w-4 fill-[#D99B26] text-[#D99B26]" />
              <span>{state.stars}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('parent')}
              className="hidden sm:inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-white border border-[#E6DEC9] px-3 text-xs font-bold text-[#163026] hover:bg-[#F4EFE3] cursor-pointer whitespace-nowrap"
            >
              <Lock className="h-3.5 w-3.5 text-[#0F6B4B]" />
              Parents
            </button>
          </div>
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 pb-[calc(5.75rem+env(safe-area-inset-bottom,0px))] sm:px-6 sm:py-6 lg:pb-10">
          {screen === 'home' && (
            <HomeScreen
              state={state}
              todayMinutes={todayMinutes}
              onNavigate={navigate}
              onOpenParentGate={() => setShowParentGate(true)}
            />
          )}
          {screen === 'alphabet' && (
            <AlphabetScreen
              state={state}
              onToggleLearned={(id) => toggleInList('learnedLetters', id, 1)}
            />
          )}
          {screen === 'quran' && (
            <QuranScreen
              state={state}
              onToggleSurahLearned={(id) => toggleInList('learnedSurahs', id, 3)}
              onToggleAyahMemorized={(key) => toggleInList('memorizedAyahs', key, 1)}
              onSurahDownloaded={(id) => addUniqueWithReward('downloadedSurahs', id, 0)}
              onSurahRemoved={removeDownloadedSurah}
            />
          )}
          {screen === 'duas' && (
            <DuasScreen
              state={state}
              onToggleDuaLearned={(id) => toggleInList('learnedDuas', id, 1)}
            />
          )}
          {screen === 'stories' && (
            <StoriesScreen
              state={state}
              onCompleteStory={(id) => addUniqueWithReward('completedStories', id, 3)}
            />
          )}
          {screen === 'salah' && (
            <SalahScreen
              state={state}
              onToggleWuduStep={(id) => toggleInList('completedWuduSteps', id, 1)}
              onToggleSalahStep={(id) => toggleInList('completedSalahSteps', id, 1)}
            />
          )}
          {screen === 'quiz' && (
            <QuizScreen state={state} onFinishQuiz={recordQuizAttempt} />
          )}
          {screen === 'manners' && (
            <MannersScreen
              state={state}
              onCompleteManner={(id) => addUniqueWithReward('learnedManners', id, 2)}
            />
          )}
          {screen === 'vocabulary' && (
            <VocabularyScreen
              state={state}
              onToggleVocab={(id) => toggleInList('learnedVocab', id, 1)}
            />
          )}
          {screen === 'rewards' && (
            <RewardsScreen state={state} todayMinutes={todayMinutes} />
          )}
          {screen === 'parent' && (
            <ParentDashboardScreen
              state={state}
              todayMinutes={todayMinutes}
              onToggleModule={toggleModule}
              onUpdateProfile={updateProfile}
              onUpdateGoal={(mins) => updateSettings({ dailyGoalMinutes: mins })}
              onResetProgress={resetProgress}
            />
          )}
          {screen === 'settings' && (
            <SettingsScreen
              state={state}
              onUpdateSettings={updateSettings}
              onMarkSurahDownloaded={(id) => addUniqueWithReward('downloadedSurahs', id, 0)}
            />
          )}
        </main>
      </div>

      {/* Mobile Fixed Bottom Tab Bar (respects Android/iOS navigation bar safe area) */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 items-stretch border-t border-[#EAE2CF] bg-white/95 backdrop-blur-md pb-[env(safe-area-inset-bottom,0px)] lg:hidden">
        {mobileTabs.map((tab) => {
          const active = tab.id === 'more' ? isMoreActive || showMoreSheet : screen === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                if (tab.id === 'more') {
                  setShowMoreSheet((prev) => !prev);
                } else {
                  navigate(tab.id);
                }
              }}
              className={`flex min-h-[60px] flex-col items-center justify-center gap-0.5 py-1.5 text-[11px] font-semibold transition cursor-pointer ${
                active ? 'text-[#0F6B4B]' : 'text-[#5C7067]'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Mobile "More" Bottom Sheet */}
      {showMoreSheet && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-black/45 backdrop-blur-xs lg:hidden"
          onClick={() => setShowMoreSheet(false)}
        >
          <div
            className="w-full rounded-t-3xl bg-white px-5 pb-[calc(2rem+env(safe-area-inset-bottom,0px))] pt-3 shadow-2xl animate-gentle-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-[#DFD5BC]" />
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-bold text-[#163026]">All Screens</h2>
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setShowMoreSheet(false)}
                className="flex h-9 w-9 items-center justify-center rounded-xl text-[#4C665B] hover:bg-[#F4EFE3] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {NAV_ITEMS.filter((n) => !['home', 'quran', 'duas', 'quiz'].includes(n.id)).map(
                (item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.id)}
                    className={`flex min-h-[76px] flex-col items-center justify-center gap-1.5 rounded-2xl border p-2.5 text-center text-xs font-bold transition cursor-pointer ${
                      screen === item.id
                        ? 'border-[#0F6B4B] bg-[#E8F4EE] text-[#0F6B4B]'
                        : 'border-[#EFE9DA] bg-[#FBF8F1] text-[#163026]'
                    }`}
                  >
                    <span className="text-[#0F6B4B]">{item.icon}</span>
                    <span className="leading-tight">{item.label}</span>
                  </button>
                )
              )}
            </div>
          </div>
        </div>
      )}

      {/* Parental Gate Modal */}
      {showParentGate && (
        <ParentalGateModal
          onClose={() => setShowParentGate(false)}
          onSuccess={() => {
            setShowParentGate(false);
            setScreen('parent');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      <OfflineIndicator />
    </div>
  );
}
