import React, { useState } from 'react';
import { CheckCircle2, Droplets, Sun, Volume2 } from 'lucide-react';
import { WUDU_IMAGE } from '../../data/islamicStories';
import { FIVE_DAILY_PRAYERS, SALAH_STEPS, WUDU_STEPS } from '../../data/wuduAndSalah';
import { PrayerStep, ProgressState } from '../../types';
import { playChime, speakText } from '../../utils/audio';
import { SafeImage } from '../SafeImage';

interface SalahScreenProps {
  state: ProgressState;
  onToggleWuduStep: (id: string) => boolean;
  onToggleSalahStep: (id: string) => boolean;
}

const PostureIcon: React.FC<{ postureKey?: PrayerStep['postureKey'] }> = ({ postureKey }) => {
  // Clean simple geometric silhouette illustrating prayer posture respectfully
  if (postureKey === 'ruku') {
    return (
      <svg viewBox="0 0 64 64" className="h-10 w-10 text-[#0F6B4B]" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="44" cy="24" r="5" fill="#FDF4DE" />
        <path d="M22 52V32h18" />
        <path d="M36 32l-4 12" />
        <path d="M16 52h16" opacity="0.35" />
      </svg>
    );
  }
  if (postureKey === 'sujud') {
    return (
      <svg viewBox="0 0 64 64" className="h-10 w-10 text-[#0F6B4B]" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="47" cy="43" r="4.5" fill="#FDF4DE" />
        <path d="M16 48c3-11 14-14 26-8" />
        <path d="M16 48h36" opacity="0.35" />
      </svg>
    );
  }
  if (postureKey === 'takbir') {
    return (
      <svg viewBox="0 0 64 64" className="h-10 w-10 text-[#0F6B4B]" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="32" cy="14" r="5" fill="#FDF4DE" />
        <path d="M32 22v16M32 38l-6 14M32 38l6 14" />
        <path d="M20 18l4 10h16l4-10" />
      </svg>
    );
  }
  if (postureKey === 'jalsah' || postureKey === 'tashahhud' || postureKey === 'salam') {
    return (
      <svg viewBox="0 0 64 64" className="h-10 w-10 text-[#0F6B4B]" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="30" cy="18" r="5" fill="#FDF4DE" />
        <path d="M30 25v18l14 5" />
        <path d="M20 48h28" opacity="0.35" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" className="h-10 w-10 text-[#0F6B4B]" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="32" cy="14" r="5" fill="#FDF4DE" />
      <path d="M32 22v18M32 40l-5 12M32 40l5 12" />
      <path d="M25 30h14" />
    </svg>
  );
};

export const SalahScreen: React.FC<SalahScreenProps> = ({
  state,
  onToggleWuduStep,
  onToggleSalahStep,
}) => {
  const [tab, setTab] = useState<'wudu' | 'salah'>('wudu');
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const showBn = state.settings.languageMode !== 'en-ar';
  const showEn = state.settings.languageMode !== 'bn-ar';

  const steps = tab === 'wudu' ? WUDU_STEPS : SALAH_STEPS;
  const completedList = tab === 'wudu' ? state.completedWuduSteps : state.completedSalahSteps;
  const toggleFn = tab === 'wudu' ? onToggleWuduStep : onToggleSalahStep;

  return (
    <div className="space-y-6 animate-gentle-pop">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#163026] sm:text-3xl">
          Wudu & Salah Learning
        </h1>
        <p className="text-sm text-[#4C665B]">
          Easy step-by-step ablution and daily prayer lessons for young Muslims
        </p>
      </div>

      {/* Illustrated Banner */}
      <div className="surface-card overflow-hidden rounded-3xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 lg:items-stretch">
          <div className="relative min-h-[180px] sm:min-h-[220px] lg:col-span-5">
            <SafeImage
              src={WUDU_IMAGE}
              alt="Peaceful mosque courtyard ablution fountain with sparkling water and lush green trees"
              className="h-full w-full object-cover"
              fallbackTitle="Wudu & Salah"
            />
          </div>
          <div className="flex flex-col justify-between p-6 lg:col-span-7">
            <div>
              <h2 className="font-display text-xl font-bold text-[#163026]">
                5 Daily Prayers at a Glance
              </h2>
              <p className="mt-1 text-xs text-[#4C665B]">
                We make Wudu before praying so our body and heart feel fresh and clean.
              </p>
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
                {FIVE_DAILY_PRAYERS.map((p) => (
                  <div
                    key={p.nameEn}
                    className="rounded-2xl border border-[#EFE9DA] bg-[#FBF8F1] p-3 text-center"
                  >
                    <p className="font-display text-sm font-bold text-[#0F6B4B]">{p.nameEn}</p>
                    {showBn && <p className="font-bengali text-xs font-medium text-[#163026]">{p.nameBn}</p>}
                    <p className="mt-1 text-[11px] font-semibold tabular-nums text-[#7A530B]">
                      {p.fard} Fard
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 flex items-center gap-2 rounded-2xl bg-[#F4EFE3] p-1.5">
              <button
                type="button"
                onClick={() => setTab('wudu')}
                className={`flex-1 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl text-sm font-bold transition cursor-pointer ${
                  tab === 'wudu'
                    ? 'bg-[#0F6B4B] text-white shadow-xs'
                    : 'text-[#4C665B] hover:text-[#163026]'
                }`}
              >
                <Droplets className="h-4 w-4" />
                Wudu ({state.completedWuduSteps.length}/9)
              </button>
              <button
                type="button"
                onClick={() => setTab('salah')}
                className={`flex-1 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl text-sm font-bold transition cursor-pointer ${
                  tab === 'salah'
                    ? 'bg-[#0F6B4B] text-white shadow-xs'
                    : 'text-[#4C665B] hover:text-[#163026]'
                }`}
              >
                <Sun className="h-4 w-4" />
                Salah ({state.completedSalahSteps.length}/9)
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Step Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {steps.map((step) => {
          const done = completedList.includes(step.id);
          return (
            <article
              key={step.id}
              className={`surface-card flex flex-col justify-between rounded-3xl p-5 transition ${
                done ? 'border-[#A7D5BC] bg-[#F4FBF7]' : ''
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FDF4DE] font-display text-base font-bold tabular-nums text-[#7A530B]">
                      {step.order}
                    </span>
                    {tab === 'salah' && <PostureIcon postureKey={step.postureKey} />}
                  </div>
                  {step.repeatCount && (
                    <span className="text-xs font-semibold text-[#0F6B4B] whitespace-nowrap">
                      {step.repeatCount}
                    </span>
                  )}
                </div>

                <h3 className="mt-3 font-display text-lg font-bold text-[#163026]">
                  {step.titleEn}
                </h3>
                {showBn && (
                  <p className="font-bengali text-sm font-semibold text-[#0F6B4B]">
                    {step.titleBn}
                  </p>
                )}

                {showEn && (
                  <p className="mt-2 text-xs leading-relaxed text-[#4C665B]">
                    {step.descEn}
                  </p>
                )}
                {showBn && (
                  <p className="mt-1.5 font-bengali text-xs leading-relaxed text-[#2D473D]">
                    {step.descBn}
                  </p>
                )}

                {step.arabic && (
                  <div className="mt-3 rounded-2xl bg-white border border-[#EFE9DA] p-3">
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSpeakingId(step.id);
                          speakText(step.arabic!, 'ar-SA', state.settings.audioSpeed, () =>
                            setSpeakingId(null),
                            {
                              role: 'arabic-male',
                              preferredVoiceURI: state.settings.selectedArabicVoiceURI,
                            }
                          );
                        }}
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl cursor-pointer ${
                          speakingId === step.id
                            ? 'bg-[#D99B26] text-white'
                            : 'bg-[#E8F4EE] text-[#0F6B4B]'
                        }`}
                        aria-label={`Play recitation for ${step.titleEn}`}
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                      <p className="font-arabic text-xl font-bold text-[#0F6B4B] text-right leading-loose">
                        {step.arabic}
                      </p>
                    </div>
                    {showBn && step.pronunciationBn && (
                      <p className="mt-1.5 font-bengali text-xs font-semibold text-[#163026]">
                        {step.pronunciationBn}
                      </p>
                    )}
                    {showEn && step.meaningEn && (
                      <p className="mt-1 text-xs text-[#4C665B] italic">{step.meaningEn}</p>
                    )}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  const earned = toggleFn(step.id);
                  if (earned) playChime('star', state.settings.soundEffects);
                }}
                className={`mt-4 w-full min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                  done
                    ? 'bg-[#0F6B4B] text-white'
                    : 'bg-[#F4EFE3] text-[#163026] hover:bg-[#E7DFCB]'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                {done ? 'Step Practiced' : 'Mark Practiced (+1 Star)'}
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
};
