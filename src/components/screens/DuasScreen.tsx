import React, { useState } from 'react';
import { CheckCircle2, Star, Volume2 } from 'lucide-react';
import { DAILY_DUAS } from '../../data/dailyDuas';
import { DailyDua, ProgressState } from '../../types';
import { playChime, SequenceItem, speakSequence, speakText, stopAllAudio } from '../../utils/audio';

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
  const [noMaleVoiceId, setNoMaleVoiceId] = useState<string | null>(null);

  const showBn = state.settings.languageMode !== 'en-ar';
  const showEn = state.settings.languageMode !== 'bn-ar';

  const visible =
    filter === 'All' ? DAILY_DUAS : DAILY_DUAS.filter((d) => d.category === filter);

  const handlePlayFullDua = (dua: DailyDua) => {
    if (speakingId === dua.id) {
      stopAllAudio();
      setSpeakingId(null);
      return;
    }
    setNoMaleVoiceId(null);
    setSpeakingId(dua.id);

    const items: SequenceItem[] = [];
    // Speak Dua name gently in Bengali and English first, then the Arabic Dua in a slow calm male voice
    if (showBn) {
      items.push({
        text: dua.titleBn,
        lang: 'bn-BD',
        role: 'general',
        rate: Math.min(0.8, state.settings.audioSpeed + 0.05),
        pauseAfterMs: 420,
      });
    }
    if (showEn) {
      items.push({
        text: dua.titleEn,
        lang: 'en-US',
        role: 'general',
        rate: Math.min(0.8, state.settings.audioSpeed + 0.04),
        pauseAfterMs: 520,
      });
    }
    items.push({
      text: dua.arabic,
      lang: 'ar-SA',
      role: 'arabic-male',
      rate: Math.min(0.72, state.settings.audioSpeed),
    });

    speakSequence(items, state.settings.audioSpeed, () => setSpeakingId(null), {
      preferredVoiceURI: state.settings.selectedArabicVoiceURI,
      onNoMaleVoice: () => setNoMaleVoiceId(dua.id),
    });
  };

  const handlePlayDuaNameOnly = (dua: DailyDua) => {
    setNoMaleVoiceId(null);
    setSpeakingId(`title-${dua.id}`);
    const items: SequenceItem[] = [];
    if (showBn) {
      items.push({
        text: dua.titleBn,
        lang: 'bn-BD',
        role: 'general',
        rate: Math.min(0.8, state.settings.audioSpeed + 0.04),
        pauseAfterMs: 420,
      });
    }
    if (showEn) {
      items.push({
        text: dua.titleEn,
        lang: 'en-US',
        role: 'general',
        rate: Math.min(0.8, state.settings.audioSpeed + 0.04),
      });
    }
    speakSequence(items, state.settings.audioSpeed, () => setSpeakingId(null));
  };

  const handlePlayArabicOnly = (dua: DailyDua) => {
    setNoMaleVoiceId(null);
    setSpeakingId(`ar-${dua.id}`);
    speakText(dua.arabic, 'ar-SA', Math.min(0.72, state.settings.audioSpeed), () => setSpeakingId(null), {
      role: 'arabic-male',
      preferredVoiceURI: state.settings.selectedArabicVoiceURI,
      onNoMaleVoice: () => setNoMaleVoiceId(dua.id),
    });
  };

  return (
    <div className="space-y-6 animate-gentle-pop">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#163026] sm:text-3xl">
            Daily Islamic Duas
          </h1>
          <p className="text-sm text-[#4C665B]">
            Hear every Dua name calmly in Bengali & English followed by slow male Arabic recitation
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
          const isSpeakingAll = speakingId === dua.id;
          const isSpeakingTitle = speakingId === `title-${dua.id}`;
          const isSpeakingAr = speakingId === `ar-${dua.id}`;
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
                    onClick={() => handlePlayFullDua(dua)}
                    className={`inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-2xl px-3.5 text-xs font-bold transition cursor-pointer ${
                      isSpeakingAll
                        ? 'bg-[#D99B26] text-white'
                        : 'bg-[#0F6B4B] text-white hover:bg-[#0B5239]'
                    }`}
                    aria-label={`Play name and Arabic dua for ${dua.titleEn}`}
                  >
                    <Volume2 className="h-4 w-4" />
                    {isSpeakingAll ? 'Stop' : 'Listen All'}
                  </button>
                </div>

                {/* Quick Audio Row: Dua Name (BN+EN) vs Arabic Only */}
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handlePlayDuaNameOnly(dua)}
                    className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition cursor-pointer ${
                      isSpeakingTitle
                        ? 'bg-[#D99B26] text-white'
                        : 'bg-[#FDF4DE] text-[#7A530B] border border-[#EAD59D] hover:bg-[#F7E7BD]'
                    }`}
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    Dua Name (বাংলা/EN)
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePlayArabicOnly(dua)}
                    className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition cursor-pointer ${
                      isSpeakingAr
                        ? 'bg-[#D99B26] text-white'
                        : 'bg-[#E8F4EE] text-[#0F6B4B] hover:bg-[#D4ECDF]'
                    }`}
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    Arabic (Male Voice)
                  </button>
                </div>

                {noMaleVoiceId === dua.id && (
                  <p className="mt-2.5 rounded-xl bg-[#FDF4DE] border border-[#EAD59D] px-3 py-2 text-xs font-medium text-[#7A530B]">
                    মেয়েদের কণ্ঠ বন্ধ রাখা হয়েছে। পুরুষের আরবি কণ্ঠের জন্য Settings থেকে Arabic Male voice বেছে নিন।
                  </p>
                )}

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
