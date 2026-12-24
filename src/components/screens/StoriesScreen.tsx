import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Star,
  Volume2,
} from 'lucide-react';
import { ISLAMIC_STORIES } from '../../data/islamicStories';
import { IslamicStory, ProgressState } from '../../types';
import { playChime, speakText, stopAllAudio } from '../../utils/audio';
import { SafeImage } from '../SafeImage';

interface StoriesScreenProps {
  state: ProgressState;
  onCompleteStory: (storyId: string) => boolean;
}

export const StoriesScreen: React.FC<StoriesScreenProps> = ({
  state,
  onCompleteStory,
}) => {
  const [activeStory, setActiveStory] = useState<IslamicStory | null>(null);
  const [pageIdx, setPageIdx] = useState(0);
  const [speaking, setSpeaking] = useState(false);

  const showBn = state.settings.languageMode !== 'en-ar';
  const showEn = state.settings.languageMode !== 'bn-ar';

  if (activeStory) {
    const page = activeStory.pages[pageIdx];
    const isLast = pageIdx === activeStory.pages.length - 1;
    const completed = state.completedStories.includes(activeStory.id);

    const handleReadAloud = () => {
      if (speaking) {
        stopAllAudio();
        setSpeaking(false);
        return;
      }
      setSpeaking(true);
      const text = showEn ? `${page.headingEn}. ${page.textEn}` : `${page.headingBn}. ${page.textBn}`;
      speakText(
        text,
        showEn ? 'en-US' : 'bn-BD',
        Math.min(0.84, state.settings.audioSpeed + 0.06),
        () => setSpeaking(false),
        { role: 'story' }
      );
    };

    const handleFinish = () => {
      const earned = onCompleteStory(activeStory.id);
      if (earned) playChime('star', state.settings.soundEffects);
      stopAllAudio();
      setActiveStory(null);
      setPageIdx(0);
    };

    return (
      <div className="space-y-5 animate-gentle-pop">
        <button
          type="button"
          onClick={() => {
            stopAllAudio();
            setSpeaking(false);
            setActiveStory(null);
            setPageIdx(0);
          }}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#E6DEC9] bg-white px-4 text-sm font-semibold text-[#163026] hover:bg-[#FBF8F1] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Stories
        </button>

        <article className="surface-card overflow-hidden rounded-3xl">
          <div className="relative h-56 sm:h-72 lg:h-80 w-full">
            <SafeImage
              src={activeStory.image}
              alt={activeStory.imageAlt}
              className="h-full w-full object-cover"
              fallbackTitle={activeStory.titleEn}
            />
          </div>

          <div className="p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-[#4C665B]">
                  {activeStory.titleEn} · Page {pageIdx + 1} of {activeStory.pages.length}
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold text-[#163026]">
                  {page.headingEn}
                </h2>
                {showBn && (
                  <p className="font-bengali text-base font-semibold text-[#0F6B4B]">
                    {page.headingBn}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={handleReadAloud}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-2xl px-4 text-sm font-bold transition cursor-pointer ${
                  speaking
                    ? 'bg-[#D99B26] text-white'
                    : 'bg-[#E8F4EE] text-[#0F6B4B] hover:bg-[#D5ECDF]'
                }`}
              >
                <Volume2 className="h-4 w-4" />
                {speaking ? 'Stop' : 'Read to Me'}
              </button>
            </div>

            <div className="mt-5 space-y-4">
              {showEn && (
                <p className="text-base leading-relaxed text-[#163026]">
                  {page.textEn}
                </p>
              )}
              {showBn && (
                <p className="font-bengali text-base leading-relaxed text-[#2D473D]">
                  {page.textBn}
                </p>
              )}
              {page.arabicPhrase && (
                <div className="rounded-2xl bg-[#FBF8F1] border border-[#EFE9DA] p-4 text-center">
                  <p className="arabic-display-md text-[#0F6B4B]">{page.arabicPhrase}</p>
                </div>
              )}
            </div>

            {isLast && (
              <div className="mt-6 rounded-2xl bg-[#FDF4DE] border border-[#EAD59D] p-5">
                <p className="text-xs font-bold text-[#7A530B]">Lesson We Learn</p>
                {showEn && (
                  <p className="mt-1 text-sm font-semibold text-[#163026]">
                    {activeStory.moralEn}
                  </p>
                )}
                {showBn && (
                  <p className="mt-1 font-bengali text-sm font-semibold text-[#6F4C0B]">
                    {activeStory.moralBn}
                  </p>
                )}
                <p className="mt-2 text-xs text-[#7A530B]/85">{activeStory.sourceNote}</p>
              </div>
            )}

            <div className="mt-6 flex items-center justify-between gap-3 pt-4 border-t border-[#F4EFE3]">
              <button
                type="button"
                disabled={pageIdx === 0}
                onClick={() => {
                  stopAllAudio();
                  setSpeaking(false);
                  setPageIdx((p) => Math.max(0, p - 1));
                }}
                className="inline-flex min-h-[46px] items-center gap-1.5 rounded-xl border border-[#D8CCB0] bg-white px-4 text-sm font-semibold text-[#163026] disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
                Back
              </button>

              <div className="flex items-center gap-1.5">
                {activeStory.pages.map((_, idx) => (
                  <span
                    key={idx}
                    className={`h-2 rounded-full transition-all ${
                      idx === pageIdx ? 'w-6 bg-[#0F6B4B]' : 'w-2 bg-[#DFD5BC]'
                    }`}
                  />
                ))}
              </div>

              {isLast ? (
                <button
                  type="button"
                  onClick={handleFinish}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#0F6B4B] px-5 text-sm font-bold text-white hover:bg-[#0B5239] cursor-pointer"
                >
                  {completed ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      Done
                    </>
                  ) : (
                    <>
                      <Star className="h-4 w-4 fill-[#F7D57A] text-[#F7D57A]" />
                      Finish (+3 Stars)
                    </>
                  )}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    stopAllAudio();
                    setSpeaking(false);
                    setPageIdx((p) => p + 1);
                  }}
                  className="inline-flex min-h-[46px] items-center gap-1.5 rounded-xl bg-[#0F6B4B] px-5 text-sm font-bold text-white hover:bg-[#0B5239] cursor-pointer"
                >
                  Next Page
                  <ChevronRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </article>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-gentle-pop">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#163026] sm:text-3xl">
            Islamic Stories
          </h1>
          <p className="text-sm text-[#4C665B]">
            Illustrated bedtime and daytime stories grounded in authentic Islamic values
          </p>
        </div>
        <span className="text-sm font-semibold tabular-nums text-[#0F6B4B]">
          {state.completedStories.length} / {ISLAMIC_STORIES.length} read
        </span>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {ISLAMIC_STORIES.map((story) => {
          const done = state.completedStories.includes(story.id);
          return (
            <button
              key={story.id}
              type="button"
              onClick={() => {
                setActiveStory(story);
                setPageIdx(0);
              }}
              className="surface-card-interactive group overflow-hidden rounded-3xl text-left cursor-pointer flex flex-col"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden">
                <SafeImage
                  src={story.image}
                  alt={story.imageAlt}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  fallbackTitle={story.titleEn}
                />
              </div>
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <p className="text-xs font-medium text-[#4C665B]">
                    {story.ageRange} · {story.readTime}
                    {done && ' · Completed'}
                  </p>
                  <h2 className="mt-1 font-display text-lg font-bold text-[#163026]">
                    {story.titleEn}
                  </h2>
                  {showBn && (
                    <p className="font-bengali text-sm font-semibold text-[#0F6B4B]">
                      {story.titleBn}
                    </p>
                  )}
                  <p className="mt-1.5 text-xs text-[#4C665B]">{story.subtitleEn}</p>
                </div>
                <div className="mt-4 flex items-center justify-between text-xs font-bold text-[#0F6B4B]">
                  <span>{done ? 'Read again' : 'Start reading'}</span>
                  <ChevronRight className="h-4 w-4" />
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
