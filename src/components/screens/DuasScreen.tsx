import React, { useState } from 'react';
import { CheckCircle2, Star, Volume2 } from 'lucide-react';
import { DAILY_DUAS } from '../../data/dailyDuas';
import { ProgressState } from '../../types';
import { playChime, speakText } from '../../utils/audio';

interface DuasScreenProps {
  state: ProgressState;
  onToggleDuaLearned: (duaId: string) => boolean;
}

export const DuasScreen: React.FC<DuasScreenProps> = ({
  state,
  onToggleDuaLearned,
}) => {
  const categories = ['All', 'Meals', 'Daily', 'Family', 'Study', 'Home', 'Mosque'];
  const [filter, setFilter] = useState('All');
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const showBn = state.settings.languageMode !== 'en-ar';
  const showEn = state.settings.languageMode !== 'bn-ar';

  const visible =
    filter === 'All' ? DAILY_DUAS : DAILY_DUAS.filter((d) => d.category === filter);

  return (
    <div className="space-y-6 animate-gentle-pop">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#163026] sm:text-3xl">
            Daily Islamic Duas
          </h1>
          <p className="text-sm text-[#4C665B]">
            Authentic daily prayers with full Harakat, Bengali pronunciation, and verified sources
          </p>
        </div>
        <span className="text-sm font-semibold tabular-nums text-[#0F6B4B]">
          {state.learnedDuas.length} / {DAILY_DUAS.length} practiced
        </span>
      </div>

      {/* Category Filter */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilter(cat)}
            className={`shrink-0 min-h-[42px] rounded-xl px-4 text-sm font-semibold transition cursor-pointer whitespace-nowrap ${
              filter === cat
                ? 'bg-[#0F6B4B] text-white'
                : 'bg-white text-[#4C665B] border border-[#EFE9DA] hover:bg-[#FBF8F1]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {visible.map((dua) => {
          const practiced = state.learnedDuas.includes(dua.id);
          const isSpeaking = speakingId === dua.id;
          return (
            <article
              key={dua.id}
              className="surface-card flex flex-col justify-between rounded-3xl p-5 sm:p-6"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-[#4C665B]">
                      {dua.category} · {dua.source}
                    </p>
                    <h2 className="mt-0.5 font-display text-lg font-bold text-[#163026]">
                      {dua.titleEn}
                    </h2>
                    {showBn && (
                      <p className="font-bengali text-sm font-semibold text-[#0F6B4B]">
                        {dua.titleBn}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSpeakingId(dua.id);
                      speakText(dua.arabic, 'ar-SA', state.settings.audioSpeed, () =>
                        setSpeakingId(null)
                      );
                    }}
                    className={`flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-2xl transition cursor-pointer ${
                      isSpeaking
                        ? 'bg-[#D99B26] text-white'
                        : 'bg-[#E8F4EE] text-[#0F6B4B] hover:bg-[#D4ECDF]'
                    }`}
                    aria-label={`Listen to ${dua.titleEn}`}
                  >
                    <Volume2 className="h-5 w-5" />
                  </button>
                </div>

                <div className="mt-4 rounded-2xl bg-[#FBF8F1] p-4 border border-[#EFE9DA]">
                  <p className="arabic-display-md text-right text-[#0F6B4B]">
                    {dua.arabic}
                  </p>
                </div>

                <div className="mt-4 space-y-2">
                  {showBn && (
                    <div className="font-bengali">
                      <p className="text-sm font-semibold text-[#163026]">
                        {dua.pronunciationBn}
                      </p>
                      <p className="text-sm text-[#4C665B]">{dua.meaningBn}</p>
                    </div>
                  )}
                  {showEn && (
                    <div className={showBn ? 'pt-2 border-t border-[#F4EFE3]' : ''}>
                      <p className="text-xs italic font-medium text-[#4C665B]">
                        {dua.translitEn}
                      </p>
                      <p className="text-sm text-[#163026]">{dua.meaningEn}</p>
                    </div>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  const earned = onToggleDuaLearned(dua.id);
                  if (earned) playChime('star', state.settings.soundEffects);
                }}
                className={`mt-5 w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl text-sm font-bold transition cursor-pointer ${
                  practiced
                    ? 'bg-[#E8F4EE] text-[#0F6B4B] border border-[#0F6B4B]/20'
                    : 'bg-[#FDF4DE] text-[#7A530B] border border-[#EAD59D] hover:bg-[#F7E7BD]'
                }`}
              >
                {practiced ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    Practiced Today
                  </>
                ) : (
                  <>
                    <Star className="h-4 w-4 fill-[#D99B26] text-[#D99B26]" />
                    Mark Practiced (+1 Star)
                  </>
                )}
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
};
