import React, { useState } from 'react';
import { CheckCircle2, HeartHandshake, Star, Volume2 } from 'lucide-react';
import { MANNER_LESSONS } from '../../data/quizMannersVocab';
import { ProgressState } from '../../types';
import { playChime, speakText } from '../../utils/audio';

interface MannersScreenProps {
  state: ProgressState;
  onCompleteManner: (id: string) => boolean;
}

export const MannersScreen: React.FC<MannersScreenProps> = ({
  state,
  onCompleteManner,
}) => {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const showBn = state.settings.languageMode !== 'en-ar';
  const showEn = state.settings.languageMode !== 'bn-ar';

  return (
    <div className="space-y-6 animate-gentle-pop">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#163026] sm:text-3xl">
            Islamic Manners & Character
          </h1>
          <p className="text-sm text-[#4C665B]">
            Practice Adab & Akhlaq with everyday kindness choices
          </p>
        </div>
        <span className="text-sm font-semibold tabular-nums text-[#0F6B4B]">
          {state.learnedManners.length} / {MANNER_LESSONS.length} lessons
        </span>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {MANNER_LESSONS.map((lesson) => {
          const pickedIdx = answers[lesson.id];
          const done = state.learnedManners.includes(lesson.id);

          return (
            <article
              key={lesson.id}
              className="surface-card flex flex-col justify-between rounded-3xl p-5 sm:p-6"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FCEEEB] text-[#A3483A]">
                      <HeartHandshake className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="font-display text-lg font-bold text-[#163026]">
                        {lesson.titleEn}
                      </h2>
                      {showBn && (
                        <p className="font-bengali text-sm font-semibold text-[#0F6B4B]">
                          {lesson.titleBn}
                        </p>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      speakText(lesson.arabicPhrase, 'ar-SA', state.settings.audioSpeed, undefined, {
                        role: 'arabic-male',
                        preferredVoiceURI: state.settings.selectedArabicVoiceURI,
                      })
                    }
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8F4EE] text-[#0F6B4B] hover:bg-[#D5ECDF] cursor-pointer"
                    aria-label={`Play Arabic phrase for ${lesson.titleEn}`}
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-4 rounded-2xl bg-[#FBF8F1] p-4 border border-[#EFE9DA]">
                  <p className="font-arabic text-2xl font-bold text-[#0F6B4B] text-right">
                    {lesson.arabicPhrase}
                  </p>
                  {showBn && (
                    <p className="mt-1 font-bengali text-xs font-semibold text-[#163026]">
                      {lesson.pronunciationBn}
                    </p>
                  )}
                  <p className="mt-1 text-xs italic text-[#4C665B]">{lesson.translitEn}</p>
                </div>

                <div className="mt-4 space-y-1.5 text-sm">
                  {showEn && <p className="text-[#163026]">{lesson.summaryEn}</p>}
                  {showBn && (
                    <p className="font-bengali text-[#2D473D]">{lesson.summaryBn}</p>
                  )}
                  <p className="pt-2 text-xs text-[#7A530B]">
                    {showEn ? lesson.hadithOrVerseEn : lesson.hadithOrVerseBn} · {lesson.source}
                  </p>
                </div>

                {/* Mini Kindness Scenario */}
                <div className="mt-5 rounded-2xl bg-[#FDF4DE] p-4 border border-[#EAD59D]">
                  <p className="text-xs font-bold text-[#7A530B]">
                    What would a Little Muslim do?
                  </p>
                  <p className="mt-1 text-xs font-semibold text-[#163026]">
                    {showEn ? lesson.scenarioQuestionEn : lesson.scenarioQuestionBn}
                  </p>
                  <div className="mt-3 space-y-2">
                    {lesson.choices.map((ch, idx) => {
                      const chosen = pickedIdx === idx;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setAnswers((prev) => ({ ...prev, [lesson.id]: idx }));
                            if (ch.isBest) {
                              const earned = onCompleteManner(lesson.id);
                              playChime(earned ? 'star' : 'correct', state.settings.soundEffects);
                            } else {
                              playChime('gentle', state.settings.soundEffects);
                            }
                          }}
                          className={`w-full min-h-[44px] rounded-xl border px-3 py-2 text-left text-xs font-semibold transition cursor-pointer ${
                            chosen
                              ? ch.isBest
                                ? 'border-[#0F6B4B] bg-[#E8F4EE] text-[#0B5239]'
                                : 'border-[#C45346] bg-[#FCEEEB] text-[#8E2F24]'
                              : 'border-[#E6D5A3] bg-white text-[#163026] hover:bg-[#FBF8F1]'
                          }`}
                        >
                          {showEn ? ch.labelEn : ch.labelBn}
                        </button>
                      );
                    })}
                  </div>
                  {pickedIdx !== undefined && (
                    <p className="mt-2.5 text-xs font-medium text-[#163026]">
                      {showEn
                        ? lesson.choices[pickedIdx].feedbackEn
                        : lesson.choices[pickedIdx].feedbackBn}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between text-xs font-semibold">
                {done ? (
                  <span className="inline-flex items-center gap-1.5 text-[#0F6B4B]">
                    <CheckCircle2 className="h-4 w-4" />
                    Manner learned (+2 stars earned)
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      const earned = onCompleteManner(lesson.id);
                      if (earned) playChime('star', state.settings.soundEffects);
                    }}
                    className="inline-flex min-h-[38px] items-center gap-1.5 text-[#9A6B10] hover:underline cursor-pointer"
                  >
                    <Star className="h-4 w-4 fill-[#D99B26] text-[#D99B26]" />
                    Mark Lesson Complete (+2 Stars)
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
