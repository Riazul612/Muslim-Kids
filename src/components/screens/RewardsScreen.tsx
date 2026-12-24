import React from 'react';
import {
  Award,
  BookOpen,
  Compass,
  Flame,
  Heart,
  Lock,
  Moon,
  Sparkles,
  Star,
  Sun,
} from 'lucide-react';
import { ARABIC_ALPHABET } from '../../data/arabicAlphabet';
import { DAILY_DUAS } from '../../data/dailyDuas';
import { ISLAMIC_STORIES } from '../../data/islamicStories';
import { MANNER_LESSONS, REWARD_BADGES, VOCAB_ITEMS } from '../../data/quizMannersVocab';
import { QURAN_SURAHS } from '../../data/quranSurahs';
import { BadgeDef, ProgressState } from '../../types';

interface RewardsScreenProps {
  state: ProgressState;
  todayMinutes: number;
}

const BadgeIcon: React.FC<{ iconKey: BadgeDef['iconKey'] }> = ({ iconKey }) => {
  switch (iconKey) {
    case 'book':
      return <BookOpen className="h-6 w-6" />;
    case 'heart':
      return <Heart className="h-6 w-6" />;
    case 'moon':
      return <Moon className="h-6 w-6" />;
    case 'award':
      return <Award className="h-6 w-6" />;
    case 'sun':
      return <Sun className="h-6 w-6" />;
    case 'compass':
      return <Compass className="h-6 w-6" />;
    case 'sparkles':
      return <Sparkles className="h-6 w-6" />;
    default:
      return <Star className="h-6 w-6 fill-current" />;
  }
};

export const RewardsScreen: React.FC<RewardsScreenProps> = ({ state, todayMinutes }) => {
  const unlockedCount = REWARD_BADGES.filter((b) => b.isUnlocked(state)).length;
  const rows = [
    { label: 'Arabic Letters', done: state.learnedLetters.length, total: ARABIC_ALPHABET.length },
    { label: 'Quran Surahs', done: state.learnedSurahs.length, total: QURAN_SURAHS.length },
    { label: 'Daily Duas', done: state.learnedDuas.length, total: DAILY_DUAS.length },
    { label: 'Islamic Stories', done: state.completedStories.length, total: ISLAMIC_STORIES.length },
    {
      label: 'Wudu & Salah Steps',
      done: state.completedWuduSteps.length + state.completedSalahSteps.length,
      total: 18,
    },
    { label: 'Good Manners Lessons', done: state.learnedManners.length, total: MANNER_LESSONS.length },
    { label: 'Vocabulary Words', done: state.learnedVocab.length, total: VOCAB_ITEMS.length },
  ];

  return (
    <div className="space-y-6 animate-gentle-pop">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#163026] sm:text-3xl">
          Rewards & Progress
        </h1>
        <p className="text-sm text-[#4C665B]">
          Celebrate every letter, Surah, Dua, and kind deed you complete
        </p>
      </div>

      {/* Top Totals */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="surface-card rounded-3xl p-5 flex items-center gap-4 islamic-lattice">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FDF4DE] text-[#D99B26]">
            <Star className="h-7 w-7 fill-[#D99B26]" />
          </div>
          <div>
            <p className="text-xs font-medium text-[#4C665B]">Total Stars</p>
            <p className="font-display text-3xl font-extrabold tabular-nums text-[#163026]">
              {state.stars}
            </p>
          </div>
        </div>

        <div className="surface-card rounded-3xl p-5 flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E8F4EE] text-[#0F6B4B]">
            <Flame className="h-7 w-7" />
          </div>
          <div>
            <p className="text-xs font-medium text-[#4C665B]">Daily Streak</p>
            <p className="font-display text-3xl font-extrabold tabular-nums text-[#163026]">
              {state.streakDays} {state.streakDays === 1 ? 'day' : 'days'}
            </p>
          </div>
        </div>

        <div className="surface-card rounded-3xl p-5 flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EBF5FA] text-[#1E6484]">
            <Award className="h-7 w-7" />
          </div>
          <div>
            <p className="text-xs font-medium text-[#4C665B]">Badges Earned</p>
            <p className="font-display text-3xl font-extrabold tabular-nums text-[#163026]">
              {unlockedCount} / {REWARD_BADGES.length}
            </p>
          </div>
        </div>
      </div>

      {/* Badges Showcase */}
      <section className="surface-card rounded-3xl p-6">
        <h2 className="font-display text-lg font-bold text-[#163026] mb-4">
          Badges & Achievements
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {REWARD_BADGES.map((badge) => {
            const unlocked = badge.isUnlocked(state);
            return (
              <div
                key={badge.id}
                className={`flex flex-col items-center rounded-2xl border p-4 text-center transition ${
                  unlocked
                    ? 'border-[#EAD59D] bg-[#FFFDF6]'
                    : 'border-[#EFE9DA] bg-[#F8F5EC] opacity-70'
                }`}
              >
                <div
                  className="flex h-14 w-14 items-center justify-center rounded-2xl"
                  style={{
                    backgroundColor: unlocked ? `${badge.color}1F` : '#EAE4D5',
                    color: unlocked ? badge.color : '#8C8574',
                  }}
                >
                  {unlocked ? <BadgeIcon iconKey={badge.iconKey} /> : <Lock className="h-5 w-5" />}
                </div>
                <h3 className="mt-3 font-display text-sm font-bold text-[#163026]">
                  {badge.titleEn}
                </h3>
                <p className="font-bengali text-xs font-medium text-[#0F6B4B]">
                  {badge.titleBn}
                </p>
                <p className="mt-1 text-[11px] text-[#4C665B]">{badge.requirementEn}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Progress Breakdown */}
      <section className="surface-card rounded-3xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="font-display text-lg font-bold text-[#163026]">
            Learning Journey
          </h2>
          <span className="text-xs font-medium text-[#4C665B] tabular-nums">
            Today: {todayMinutes} / {state.settings.dailyGoalMinutes} min
          </span>
        </div>
        <div className="space-y-4">
          {rows.map((r) => {
            const pct = r.total > 0 ? Math.round((r.done / r.total) * 100) : 0;
            return (
              <div key={r.label}>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-[#163026]">{r.label}</span>
                  <span className="tabular-nums text-xs font-bold text-[#0F6B4B]">
                    {r.done} / {r.total} ({pct}%)
                  </span>
                </div>
                <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#EFE9DA]">
                  <div
                    className="h-full rounded-full bg-[#0F6B4B] transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
