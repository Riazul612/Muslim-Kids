import React from 'react';
import {
  Award,
  BookOpen,
  ChevronRight,
  Droplets,
  Flame,
  HeartHandshake,
  HelpCircle,
  Languages,
  Lock,
  MoonStar,
  Play,
  Settings,
  Sparkles,
  Star,
} from 'lucide-react';
import { HERO_IMAGE } from '../../data/islamicStories';
import { ARABIC_ALPHABET } from '../../data/arabicAlphabet';
import { QURAN_SURAHS } from '../../data/quranSurahs';
import { DAILY_DUAS } from '../../data/dailyDuas';
import { ISLAMIC_STORIES } from '../../data/islamicStories';
import { MANNER_LESSONS, VOCAB_ITEMS } from '../../data/quizMannersVocab';
import { LearnableModuleKey, ProgressState, ScreenId } from '../../types';
import { SafeImage } from '../SafeImage';

interface HomeScreenProps {
  state: ProgressState;
  todayMinutes: number;
  onNavigate: (screen: ScreenId) => void;
  onOpenParentGate: () => void;
}

interface ModuleTile {
  id: LearnableModuleKey;
  titleEn: string;
  titleBn: string;
  subtitle: string;
  progressText: string;
  percent: number;
  bg: string;
  accent: string;
  icon: React.ReactNode;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  state,
  todayMinutes,
  onNavigate,
  onOpenParentGate,
}) => {
  const goalMinutes = Math.max(5, state.settings.dailyGoalMinutes);
  const goalPct = Math.min(100, Math.round((todayMinutes / goalMinutes) * 100));
  const ringRadius = 26;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc - (goalPct / 100) * ringCirc;

  const showBn = state.settings.languageMode !== 'en-ar';

  const modules: ModuleTile[] = [
    {
      id: 'alphabet',
      titleEn: 'Arabic Alphabet',
      titleBn: 'আরবি হরফ',
      subtitle: '28 letters with Harakat & audio',
      progressText: `${state.learnedLetters.length} / ${ARABIC_ALPHABET.length} letters`,
      percent: Math.round((state.learnedLetters.length / ARABIC_ALPHABET.length) * 100),
      bg: '#E8F4EE',
      accent: '#0F6B4B',
      icon: <span className="font-arabic text-2xl font-bold leading-none">أ</span>,
    },
    {
      id: 'quran',
      titleEn: 'Quran Learning',
      titleBn: 'কুরআন শিক্ষা',
      subtitle: 'Short Surahs & recitation',
      progressText: `${state.learnedSurahs.length} / ${QURAN_SURAHS.length} Surahs`,
      percent: Math.round((state.learnedSurahs.length / QURAN_SURAHS.length) * 100),
      bg: '#FDF4DE',
      accent: '#9A6B10',
      icon: <BookOpen className="h-6 w-6" />,
    },
    {
      id: 'duas',
      titleEn: 'Daily Duas',
      titleBn: 'দৈনন্দিন দোয়া',
      subtitle: 'Verified prayers for every day',
      progressText: `${state.learnedDuas.length} / ${DAILY_DUAS.length} Duas`,
      percent: Math.round((state.learnedDuas.length / DAILY_DUAS.length) * 100),
      bg: '#EBF5FA',
      accent: '#1E6484',
      icon: <MoonStar className="h-6 w-6" />,
    },
    {
      id: 'stories',
      titleEn: 'Islamic Stories',
      titleBn: 'ইসলামিক গল্প',
      subtitle: 'Illustrated tales with morals',
      progressText: `${state.completedStories.length} / ${ISLAMIC_STORIES.length} stories`,
      percent: Math.round((state.completedStories.length / ISLAMIC_STORIES.length) * 100),
      bg: '#FBF0E4',
      accent: '#A05B1D',
      icon: <Sparkles className="h-6 w-6" />,
    },
    {
      id: 'salah',
      titleEn: 'Wudu & Salah',
      titleBn: 'ওযু ও নামায',
      subtitle: 'Step-by-step prayer lessons',
      progressText: `${state.completedWuduSteps.length + state.completedSalahSteps.length} / 18 steps`,
      percent: Math.round(
        ((state.completedWuduSteps.length + state.completedSalahSteps.length) / 18) * 100
      ),
      bg: '#E6F4F1',
      accent: '#146B62',
      icon: <Droplets className="h-6 w-6" />,
    },
    {
      id: 'quiz',
      titleEn: 'Islamic Quiz',
      titleBn: 'ইসলামিক কুইজ',
      subtitle: 'Play & earn bright stars',
      progressText: `${state.quizHistory.length} quizzes played`,
      percent: Math.min(100, state.quizHistory.length * 20),
      bg: '#FDF2E9',
      accent: '#B05F22',
      icon: <HelpCircle className="h-6 w-6" />,
    },
    {
      id: 'manners',
      titleEn: 'Good Manners',
      titleBn: 'আদব ও আখলাক',
      subtitle: 'Kindness, truth & respect',
      progressText: `${state.learnedManners.length} / ${MANNER_LESSONS.length} lessons`,
      percent: Math.round((state.learnedManners.length / MANNER_LESSONS.length) * 100),
      bg: '#FCEEEB',
      accent: '#A3483A',
      icon: <HeartHandshake className="h-6 w-6" />,
    },
    {
      id: 'vocabulary',
      titleEn: 'Word Dictionary',
      titleBn: 'শব্দভাণ্ডার',
      subtitle: 'Bengali · English · Arabic',
      progressText: `${state.learnedVocab.length} / ${VOCAB_ITEMS.length} words`,
      percent: Math.round((state.learnedVocab.length / VOCAB_ITEMS.length) * 100),
      bg: '#EEF4EA',
      accent: '#3F6A29',
      icon: <Languages className="h-6 w-6" />,
    },
  ];

  const visibleModules = modules.filter((m) => state.settings.enabledModules[m.id]);
  const nextContinueScreen: ScreenId =
    state.learnedLetters.length < 5 ? 'alphabet' : state.learnedSurahs.length < 1 ? 'quran' : 'duas';

  return (
    <div className="space-y-6 animate-gentle-pop">
      {/* Hero Banner */}
      <section className="surface-card overflow-hidden rounded-3xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 lg:items-stretch">
          <div className="relative flex flex-col justify-between p-6 sm:p-8 lg:col-span-6 islamic-lattice">
            <div>
              <p className="font-arabic text-xl font-bold text-[#0F6B4B] leading-relaxed" dir="rtl">
                السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ
              </p>
              <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#163026] sm:text-4xl">
                Welcome, {state.profile.name}!
              </h1>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-[#4C665B] sm:text-base">
                Learn Islam with Joy — explore Arabic letters, Quran Surahs, daily Duas, and kind stories in Bengali, Arabic, and English.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate(nextContinueScreen)}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-[#0F6B4B] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#0B5239] active:scale-[0.98] whitespace-nowrap cursor-pointer"
              >
                <Play className="h-4 w-4 fill-current" />
                Start Learning
              </button>
              <button
                type="button"
                onClick={() => onNavigate('quiz')}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border border-[#D8CCB0] bg-[#FDF4DE] px-5 py-3 text-sm font-bold text-[#7A530B] transition hover:bg-[#F8E9C1] active:scale-[0.98] whitespace-nowrap cursor-pointer"
              >
                <Star className="h-4 w-4 fill-[#D99B26] text-[#D99B26]" />
                Play Quiz
              </button>
            </div>
          </div>

          <div className="relative min-h-[220px] sm:min-h-[260px] lg:col-span-6 lg:min-h-[300px]">
            <SafeImage
              src={HERO_IMAGE}
              alt="Two smiling Muslim children waving warmly in a sunlit Islamic courtyard garden"
              className="h-full w-full object-cover object-center"
              fallbackTitle="Little Muslim"
            />
          </div>
        </div>
      </section>

      {/* Daily Summary Strip */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="surface-card flex items-center gap-4 rounded-2xl p-4">
          <div className="relative h-16 w-16 shrink-0">
            <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64">
              <circle
                cx="32"
                cy="32"
                r={ringRadius}
                fill="none"
                stroke="#EFE9DA"
                strokeWidth="6"
              />
              <circle
                cx="32"
                cy="32"
                r={ringRadius}
                fill="none"
                stroke="#0F6B4B"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={ringCirc}
                strokeDashoffset={ringOffset}
                className="transition-all duration-500"
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center font-display text-sm font-bold tabular-nums text-[#0F6B4B]">
              {goalPct}%
            </span>
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#4C665B]">Daily Goal</p>
            <p className="font-display text-xl font-bold tabular-nums text-[#163026]">
              {todayMinutes} / {goalMinutes} min
            </p>
            <p className="text-xs text-[#4C665B]">Keep learning gently</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('rewards')}
          className="surface-card-interactive flex items-center gap-4 rounded-2xl p-4 text-left cursor-pointer"
        >
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#FDF4DE] text-[#D99B26]">
            <Star className="h-7 w-7 fill-[#D99B26]" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-[#4C665B]">Stars Collected</p>
            <p className="font-display text-2xl font-bold tabular-nums text-[#163026]">
              {state.stars}
            </p>
            <p className="text-xs text-[#9A6B10] font-medium">View badges & rewards</p>
          </div>
          <ChevronRight className="h-5 w-5 text-[#9C9482]" />
        </button>

        <div className="surface-card flex items-center gap-4 rounded-2xl p-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#E8F4EE] text-[#0F6B4B]">
            <Flame className="h-7 w-7" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#4C665B]">Learning Streak</p>
            <p className="font-display text-2xl font-bold tabular-nums text-[#163026]">
              {state.streakDays} {state.streakDays === 1 ? 'day' : 'days'}
            </p>
            <p className="text-xs text-[#4C665B]">MashAllah, keep going!</p>
          </div>
        </div>
      </section>

      {/* Main Learning Modules */}
      <section>
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-[#163026] sm:text-2xl">
              Explore Lessons
            </h2>
            <p className="text-xs text-[#4C665B] sm:text-sm">
              Pick a lesson card to read, listen, and earn stars
            </p>
          </div>
          <span className="text-xs font-medium text-[#4C665B] tabular-nums whitespace-nowrap">
            {visibleModules.length} lessons active
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {visibleModules.map((mod) => (
            <button
              key={mod.id}
              type="button"
              onClick={() => onNavigate(mod.id)}
              className="surface-card-interactive group flex flex-col justify-between rounded-3xl p-5 text-left cursor-pointer min-h-[168px]"
            >
              <div>
                <div
                  className="flex h-12 w-12 items-center justify-center rounded-2xl transition-transform group-hover:scale-105"
                  style={{ backgroundColor: mod.bg, color: mod.accent }}
                >
                  {mod.icon}
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-[#163026]">
                  {mod.titleEn}
                </h3>
                {showBn && (
                  <p className="font-bengali text-sm font-medium text-[#0F6B4B]">
                    {mod.titleBn}
                  </p>
                )}
                <p className="mt-1 text-xs text-[#4C665B]">{mod.subtitle}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#F4EFE3]">
                <div className="flex items-center justify-between text-xs text-[#4C665B] tabular-nums">
                  <span>{mod.progressText}</span>
                  <span className="font-semibold text-[#0F6B4B]">{mod.percent}%</span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#EFE9DA]">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${mod.percent}%`, backgroundColor: mod.accent }}
                  />
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Secondary Quick Access Row */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => onNavigate('rewards')}
          className="surface-card-interactive flex items-center justify-between rounded-2xl p-4 text-left cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FDF4DE] text-[#9A6B10]">
              <Award className="h-5 w-5" />
            </div>
            <div>
              <p className="font-display text-sm font-bold text-[#163026]">Rewards & Badges</p>
              <p className="text-xs text-[#4C665B]">See your stickers & trophies</p>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-[#9C9482]" />
        </button>

        <button
          type="button"
          onClick={onOpenParentGate}
          className="surface-card-interactive flex items-center justify-between rounded-2xl p-4 text-left cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E8F4EE] text-[#0F6B4B]">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <p className="font-display text-sm font-bold text-[#163026]">Parent Dashboard</p>
              <p className="text-xs text-[#4C665B]">Progress & controls</p>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-[#9C9482]" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('settings')}
          className="surface-card-interactive flex items-center justify-between rounded-2xl p-4 text-left cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F4EFE3] text-[#4C665B]">
              <Settings className="h-5 w-5" />
            </div>
            <div>
              <p className="font-display text-sm font-bold text-[#163026]">Settings & Offline</p>
              <p className="text-xs text-[#4C665B]">Languages, text size & app</p>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-[#9C9482]" />
        </button>
      </section>
    </div>
  );
};
