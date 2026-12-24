import React, { useState } from 'react';
import {
  CheckCircle2,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { ARABIC_ALPHABET } from '../../data/arabicAlphabet';
import { DAILY_DUAS } from '../../data/dailyDuas';
import { ISLAMIC_STORIES } from '../../data/islamicStories';
import { QURAN_SURAHS } from '../../data/quranSurahs';
import { LearnableModuleKey, ProgressState } from '../../types';

interface ParentDashboardScreenProps {
  state: ProgressState;
  todayMinutes: number;
  onToggleModule: (key: LearnableModuleKey) => void;
  onUpdateProfile: (patch: Partial<ProgressState['profile']>) => void;
  onUpdateGoal: (minutes: number) => void;
  onResetProgress: () => void;
}

const MODULE_LABELS: { key: LearnableModuleKey; label: string; desc: string }[] = [
  { key: 'alphabet', label: 'Arabic Alphabet', desc: '28 letters with Harakat & audio' },
  { key: 'quran', label: 'Quran Learning', desc: 'Short Surahs & recitation' },
  { key: 'duas', label: 'Daily Duas', desc: 'Everyday authentic prayers' },
  { key: 'stories', label: 'Islamic Stories', desc: 'Illustrated moral stories' },
  { key: 'salah', label: 'Wudu & Salah', desc: 'Step-by-step ablution & prayer' },
  { key: 'quiz', label: 'Islamic Quiz', desc: 'Multiple-choice knowledge games' },
  { key: 'manners', label: 'Good Manners', desc: 'Adab, Akhlaq & kindness choices' },
  { key: 'vocabulary', label: 'Vocabulary', desc: 'Bengali-English-Arabic dictionary' },
];

export const ParentDashboardScreen: React.FC<ParentDashboardScreenProps> = ({
  state,
  todayMinutes,
  onToggleModule,
  onUpdateProfile,
  onUpdateGoal,
  onResetProgress,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  // Build last 7 days chart data from local dailyMinutesByDate
  const last7Days = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}`;
    const label = d.toLocaleDateString('en-US', { weekday: 'short' });
    return { key, label, minutes: state.dailyMinutesByDate[key] || 0 };
  });

  const maxMinutes = Math.max(state.settings.dailyGoalMinutes, ...last7Days.map((x) => x.minutes), 10);

  const avgQuizPct =
    state.quizHistory.length > 0
      ? Math.round(
          (state.quizHistory.reduce((acc, q) => acc + (q.total > 0 ? q.score / q.total : 0), 0) /
            state.quizHistory.length) *
            100
        )
      : 0;

  return (
    <div className="space-y-6 animate-gentle-pop">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#163026] sm:text-3xl">
            Parent Dashboard
          </h1>
          <p className="text-sm text-[#4C665B]">
            Monitor progress, manage age-appropriate modules, and review local safety settings
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F6B4B]">
          <ShieldCheck className="h-4 w-4" />
          Protected local data
        </span>
      </div>

      {/* Overview Metrics */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="surface-card rounded-2xl p-4">
          <p className="text-xs font-medium text-[#4C665B]">Today’s Time</p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#0F6B4B]">
            {todayMinutes} min
          </p>
          <p className="text-xs text-[#4C665B]">Goal: {state.settings.dailyGoalMinutes} min</p>
        </div>
        <div className="surface-card rounded-2xl p-4">
          <p className="text-xs font-medium text-[#4C665B]">Average Quiz Score</p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#163026]">
            {state.quizHistory.length > 0 ? `${avgQuizPct}%` : '—'}
          </p>
          <p className="text-xs text-[#4C665B] tabular-nums">
            {state.quizHistory.length} quizzes taken
          </p>
        </div>
        <div className="surface-card rounded-2xl p-4">
          <p className="text-xs font-medium text-[#4C665B]">Letters & Surahs</p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#163026]">
            {state.learnedLetters.length}/{ARABIC_ALPHABET.length} · {state.learnedSurahs.length}/
            {QURAN_SURAHS.length}
          </p>
          <p className="text-xs text-[#4C665B]">Completed lessons</p>
        </div>
        <div className="surface-card rounded-2xl p-4">
          <p className="text-xs font-medium text-[#4C665B]">Duas & Stories</p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#163026]">
            {state.learnedDuas.length}/{DAILY_DUAS.length} · {state.completedStories.length}/
            {ISLAMIC_STORIES.length}
          </p>
          <p className="text-xs text-[#4C665B]">Practiced locally</p>
        </div>
      </div>

      {/* 7-Day Learning Time Chart */}
      <section className="surface-card rounded-3xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
          <div>
            <h2 className="font-display text-lg font-bold text-[#163026]">
              Daily Learning Time (Last 7 Days)
            </h2>
            <p className="text-xs text-[#4C665B]">
              Tracked privately on this device while the app is open
            </p>
          </div>
          <span className="text-xs font-semibold tabular-nums text-[#0F6B4B]">
            Goal: {state.settings.dailyGoalMinutes} min/day
          </span>
        </div>

        <div className="grid grid-cols-7 gap-2 items-end h-36 pt-4">
          {last7Days.map((day) => {
            const pct = Math.max(6, Math.round((day.minutes / maxMinutes) * 100));
            const met = day.minutes >= state.settings.dailyGoalMinutes;
            return (
              <div key={day.key} className="flex flex-col items-center gap-1.5 h-full justify-end">
                <span className="text-[11px] font-semibold tabular-nums text-[#4C665B]">
                  {day.minutes}m
                </span>
                <div className="w-full max-w-[42px] flex-1 flex items-end rounded-xl bg-[#F4EFE3] p-1">
                  <div
                    className="w-full rounded-lg transition-all duration-300"
                    style={{
                      height: `${pct}%`,
                      backgroundColor: met ? '#0F6B4B' : '#D99B26',
                    }}
                  />
                </div>
                <span className="text-[11px] font-medium text-[#4C665B]">{day.label}</span>
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Child Profile & Daily Goal */}
        <section className="surface-card rounded-3xl p-6 space-y-5">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-5 w-5 text-[#0F6B4B]" />
            <h2 className="font-display text-lg font-bold text-[#163026]">
              Child Profile & Goal
            </h2>
          </div>

          <div>
            <label
              htmlFor="child-name-input"
              className="block text-xs font-semibold text-[#4C665B] mb-1.5"
            >
              First name or nickname (stored on device only)
            </label>
            <input
              id="child-name-input"
              type="text"
              maxLength={24}
              value={state.profile.name}
              onChange={(e) => onUpdateProfile({ name: e.target.value || 'Little Explorer' })}
              className="w-full min-h-[44px] rounded-xl border border-[#E6DEC9] bg-[#FBF8F1] px-4 text-sm font-semibold text-[#163026] focus:border-[#0F6B4B] focus:outline-none"
            />
          </div>

          <div>
            <p className="text-xs font-semibold text-[#4C665B] mb-2">Age Group</p>
            <div className="grid grid-cols-3 gap-2">
              {(['3-5', '6-8', '9-12'] as const).map((age) => (
                <button
                  key={age}
                  type="button"
                  onClick={() => onUpdateProfile({ ageGroup: age })}
                  className={`min-h-[42px] rounded-xl border text-sm font-bold transition cursor-pointer ${
                    state.profile.ageGroup === age
                      ? 'border-[#0F6B4B] bg-[#0F6B4B] text-white'
                      : 'border-[#E6DEC9] bg-white text-[#4C665B] hover:bg-[#FBF8F1]'
                  }`}
                >
                  Ages {age}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="goal-slider" className="text-xs font-semibold text-[#4C665B]">
                Daily Learning Goal
              </label>
              <span className="font-display text-sm font-bold tabular-nums text-[#0F6B4B]">
                {state.settings.dailyGoalMinutes} minutes
              </span>
            </div>
            <input
              id="goal-slider"
              type="range"
              min={5}
              max={45}
              step={5}
              value={state.settings.dailyGoalMinutes}
              onChange={(e) => onUpdateGoal(Number(e.target.value))}
              className="w-full accent-[#0F6B4B] cursor-pointer"
            />
          </div>
        </section>

        {/* Enable/Disable Modules */}
        <section className="surface-card rounded-3xl p-6">
          <h2 className="font-display text-lg font-bold text-[#163026] mb-1">
            Control Learning Categories
          </h2>
          <p className="text-xs text-[#4C665B] mb-4">
            Hide or show modules on the Home Dashboard for your child’s age
          </p>
          <div className="divide-y divide-[#F4EFE3]">
            {MODULE_LABELS.map((m) => {
              const enabled = state.settings.enabledModules[m.key];
              return (
                <div key={m.key} className="flex items-center justify-between gap-3 py-2.5">
                  <div>
                    <p className="text-sm font-semibold text-[#163026]">{m.label}</p>
                    <p className="text-xs text-[#4C665B]">{m.desc}</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={enabled}
                    onClick={() => onToggleModule(m.key)}
                    className={`relative h-7 w-12 shrink-0 rounded-full transition cursor-pointer ${
                      enabled ? 'bg-[#0F6B4B]' : 'bg-[#D6CFC0]'
                    }`}
                  >
                    <span
                      className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-xs transition-transform ${
                        enabled ? 'left-6' : 'left-1'
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Quiz History + Privacy Promise */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="surface-card rounded-3xl p-6">
          <h2 className="font-display text-lg font-bold text-[#163026] mb-3">
            Quiz Score History
          </h2>
          {state.quizHistory.length === 0 ? (
            <p className="text-sm text-[#4C665B]">
              No quizzes completed yet. Quiz results will appear here automatically.
            </p>
          ) : (
            <div className="divide-y divide-[#F4EFE3]">
              {state.quizHistory.slice(0, 8).map((q) => (
                <div key={q.id} className="flex items-center justify-between py-2.5 text-sm">
                  <div>
                    <p className="font-semibold capitalize text-[#163026]">
                      {q.category === 'all' ? 'All Topics' : q.category}
                    </p>
                    <p className="text-xs text-[#4C665B]">
                      {new Date(q.dateISO).toLocaleDateString()}
                    </p>
                  </div>
                  <span className="font-display font-bold tabular-nums text-[#0F6B4B]">
                    {q.score} / {q.total}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="surface-card rounded-3xl p-6 flex flex-col justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-[#163026] mb-3">
              Child Safety & Privacy Promise
            </h2>
            <ul className="space-y-2.5 text-sm text-[#2D473D]">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0F6B4B]" />
                <span>All progress is stored privately inside this device only.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0F6B4B]" />
                <span>Zero advertisements, zero tracking, zero social media links.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0F6B4B]" />
                <span>No open chat, no public messaging, no account required.</span>
              </li>
            </ul>
          </div>

          <div className="mt-6 pt-4 border-t border-[#F4EFE3]">
            {confirmReset ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-[#8E2F24]">
                  Clear all stars and completed lessons?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onResetProgress();
                    setConfirmReset(false);
                  }}
                  className="min-h-[38px] rounded-xl bg-[#B33A2E] px-3 text-xs font-bold text-white cursor-pointer"
                >
                  Yes, Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="min-h-[38px] rounded-xl border border-[#D8CCB0] bg-white px-3 text-xs font-semibold text-[#4C665B] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#E6C5BF] bg-[#FCEEEB] px-4 text-xs font-bold text-[#8E2F24] hover:bg-[#F9DDD7] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                Reset Learning Progress
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
