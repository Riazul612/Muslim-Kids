import React, { useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, Star, Volume2 } from 'lucide-react';
import { ARABIC_ALPHABET } from '../../data/arabicAlphabet';
import { ProgressState } from '../../types';
import { playAlphabetAudio, playChime, speakText } from '../../utils/audio';

interface AlphabetScreenProps {
  state: ProgressState;
  onToggleLearned: (letterId: string) => boolean;
}

export const AlphabetScreen: React.FC<AlphabetScreenProps> = ({
  state,
  onToggleLearned,
}) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [activeHarakat, setActiveHarakat] = useState<'letter' | 'fatha' | 'kasra' | 'damma'>('letter');
  const [speakingKey, setSpeakingKey] = useState<string | null>(null);
  const [noMaleVoiceNotice, setNoMaleVoiceNotice] = useState(false);

  const current = ARABIC_ALPHABET[selectedIndex];
  const isLearned = state.learnedLetters.includes(current.id);
  const showBn = state.settings.languageMode !== 'en-ar';
  const showEn = state.settings.languageMode !== 'bn-ar';

  const displayedArabic =
    activeHarakat === 'fatha'
      ? current.fatha
      : activeHarakat === 'kasra'
      ? current.kasra
      : activeHarakat === 'damma'
      ? current.damma
      : current.letter;

  const displayedSoundEn =
    activeHarakat === 'fatha'
      ? `${current.fathaSound} (Fatha)`
      : activeHarakat === 'kasra'
      ? `${current.kasraSound} (Kasra)`
      : activeHarakat === 'damma'
      ? `${current.dammaSound} (Damma)`
      : current.nameEn;

  const displayedSoundBn =
    activeHarakat === 'fatha'
      ? `${current.fathaBn} (যবর / ফাতহা)`
      : activeHarakat === 'kasra'
      ? `${current.kasraBn} (যের / কাসরা)`
      : activeHarakat === 'damma'
      ? `${current.dammaBn} (পেশ / দাম্মা)`
      : current.nameBn;

  const handlePlayLetter = (letterId: string, fallbackArabic: string, key: string) => {
    setNoMaleVoiceNotice(false);
    setSpeakingKey(key);
    const gentleLetterRate = Math.min(0.75, state.settings.audioSpeed);
    playAlphabetAudio(letterId, fallbackArabic, gentleLetterRate, () => setSpeakingKey(null), {
      preferredVoiceURI: state.settings.selectedArabicVoiceURI,
      onNoMaleVoice: () => {
        setSpeakingKey(null);
        setNoMaleVoiceNotice(true);
      },
    });
  };

  const handlePlay = (text: string, key: string) => {
    setNoMaleVoiceNotice(false);
    setSpeakingKey(key);
    const gentleLetterRate = Math.min(0.7, state.settings.audioSpeed);
    speakText(text, 'ar-SA', gentleLetterRate, () => setSpeakingKey(null), {
      role: 'arabic-male',
      preferredVoiceURI: state.settings.selectedArabicVoiceURI,
      onNoMaleVoice: () => {
        setSpeakingKey(null);
        setNoMaleVoiceNotice(true);
      },
    });
  };

  const playCurrentMain = () => {
    if (activeHarakat === 'letter') {
      handlePlayLetter(current.id, current.letter, 'main');
    } else {
      handlePlay(displayedArabic, 'main');
    }
  };

  const handleMarkLearned = () => {
    const earned = onToggleLearned(current.id);
    if (earned) playChime('star', state.settings.soundEffects);
  };

  return (
    <div className="space-y-6 animate-gentle-pop">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#163026] sm:text-3xl">
            Arabic Alphabet Learning
          </h1>
          <p className="text-sm text-[#4C665B]">
            Tap any letter to hear its pronunciation and practice Harakat (Zabar, Zer, Pesh)
          </p>
        </div>
        <div className="text-sm font-semibold tabular-nums text-[#0F6B4B]">
          {state.learnedLetters.length} / {ARABIC_ALPHABET.length} learned
        </div>
      </div>

      {/* Main Interactive Stage */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="surface-card rounded-3xl p-6 sm:p-8 lg:col-span-5 flex flex-col justify-between islamic-lattice">
          <div>
            <div className="flex items-center justify-between text-xs text-[#4C665B]">
              <span className="tabular-nums font-medium">
                Letter {selectedIndex + 1} of {ARABIC_ALPHABET.length}
              </span>
              {isLearned && (
                <span className="inline-flex items-center gap-1 font-semibold text-[#0F6B4B]">
                  <CheckCircle2 className="h-4 w-4" />
                  Learned
                </span>
              )}
            </div>

            <div className="my-6 flex flex-col items-center justify-center rounded-3xl bg-white p-6 border border-[#EFE9DA] text-center shadow-xs">
              <button
                type="button"
                onClick={playCurrentMain}
                className="font-arabic text-8xl sm:text-9xl font-bold text-[#0F6B4B] leading-tight transition hover:scale-105 active:scale-95 cursor-pointer"
                aria-label={`Play sound for ${current.nameEn}`}
              >
                {displayedArabic}
              </button>

              <div className="mt-2 space-y-0.5">
                {showEn && (
                  <p className="font-display text-2xl font-bold text-[#163026]">
                    {displayedSoundEn}
                  </p>
                )}
                {showBn && (
                  <p className="font-bengali text-xl font-semibold text-[#0F6B4B]">
                    {displayedSoundBn}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={playCurrentMain}
                className={`mt-5 inline-flex min-h-[46px] items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-bold transition cursor-pointer ${
                  speakingKey === 'main'
                    ? 'bg-[#D99B26] text-white'
                    : 'bg-[#0F6B4B] text-white hover:bg-[#0B5239]'
                }`}
              >
                <Volume2 className="h-4 w-4" />
                {speakingKey === 'main' ? 'Speaking slowly…' : 'Listen (Male Voice)'}
              </button>

              {noMaleVoiceNotice && (
                <p className="mt-3 max-w-xs text-xs font-medium leading-relaxed text-[#7A530B] bg-[#FDF4DE] border border-[#EAD59D] rounded-xl px-3 py-2">
                  ২৮টি মূল হরফেই বিল্ট-ইন পুরুষ কণ্ঠ রয়েছে। যবর/যের/পেশ ও উদাহরণ শব্দে পুরুষের আরবি কণ্ঠ শুনতে Settings থেকে Arabic Male voice সিলেক্ট করুন।
                </p>
              )}
            </div>

            {/* Harakat selector buttons */}
            <div className="grid grid-cols-4 gap-2">
              {(
                [
                  { id: 'letter', label: 'Base', ar: current.letter },
                  { id: 'fatha', label: 'Fatha', ar: current.fatha },
                  { id: 'kasra', label: 'Kasra', ar: current.kasra },
                  { id: 'damma', label: 'Damma', ar: current.damma },
                ] as const
              ).map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => {
                    setActiveHarakat(h.id);
                    if (h.id === 'letter') {
                      handlePlayLetter(current.id, current.letter, h.id);
                    } else {
                      handlePlay(h.ar, h.id);
                    }
                  }}
                  className={`flex flex-col items-center justify-center rounded-2xl border py-2.5 px-1 transition cursor-pointer min-h-[70px] ${
                    activeHarakat === h.id
                      ? 'border-[#0F6B4B] bg-[#E8F4EE] text-[#0F6B4B]'
                      : 'border-[#EFE9DA] bg-white text-[#163026] hover:bg-[#FBF8F1]'
                  }`}
                >
                  <span className="font-arabic text-2xl font-bold leading-tight">{h.ar}</span>
                  <span className="text-[11px] font-semibold mt-0.5">{h.label}</span>
                </button>
              ))}
            </div>

            {/* Example Word */}
            <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-[#FDF4DE] p-4 border border-[#EFE2BC]">
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#7A530B]">Example word</p>
                {showEn && (
                  <p className="font-display text-base font-bold text-[#163026]">
                    {current.exampleEn} · <span className="font-normal text-[#4C665B]">{current.exampleTranslit}</span>
                  </p>
                )}
                {showBn && (
                  <p className="font-bengali text-sm font-semibold text-[#7A530B]">
                    {current.exampleBn}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => handlePlay(current.exampleAr, 'example')}
                className="flex shrink-0 items-center gap-2 rounded-xl bg-white px-3 py-2 text-[#0F6B4B] border border-[#E6D5A3] hover:bg-[#FBF8F1] cursor-pointer min-h-[44px]"
              >
                <span className="font-arabic text-2xl font-bold leading-none">{current.exampleAr}</span>
                <Volume2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-5 flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedIndex((i) => (i === 0 ? ARABIC_ALPHABET.length - 1 : i - 1));
                setActiveHarakat('letter');
              }}
              className="flex min-h-[46px] min-w-[46px] items-center justify-center rounded-xl border border-[#D8CCB0] bg-white text-[#163026] hover:bg-[#FBF8F1] cursor-pointer"
              aria-label="Previous letter"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={handleMarkLearned}
              className={`flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold transition cursor-pointer ${
                isLearned
                  ? 'bg-[#E8F4EE] text-[#0F6B4B] border border-[#0F6B4B]/20'
                  : 'bg-[#D99B26] text-white hover:bg-[#BF861A]'
              }`}
            >
              {isLearned ? (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Letter Learned
                </>
              ) : (
                <>
                  <Star className="h-4 w-4 fill-white" />
                  Mark Learned (+1 Star)
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedIndex((i) => (i + 1) % ARABIC_ALPHABET.length);
                setActiveHarakat('letter');
              }}
              className="flex min-h-[46px] min-w-[46px] items-center justify-center rounded-xl border border-[#D8CCB0] bg-white text-[#163026] hover:bg-[#FBF8F1] cursor-pointer"
              aria-label="Next letter"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* All 28 Letters Grid */}
        <div className="surface-card rounded-3xl p-5 sm:p-6 lg:col-span-7">
          <h2 className="font-display text-lg font-bold text-[#163026] mb-4">
            All 28 Arabic Letters
          </h2>
          <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-5 md:grid-cols-7">
            {ARABIC_ALPHABET.map((item, idx) => {
              const selected = idx === selectedIndex;
              const learned = state.learnedLetters.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedIndex(idx);
                    setActiveHarakat('letter');
                    handlePlayLetter(item.id, item.letter, item.id);
                  }}
                  className={`relative flex flex-col items-center justify-center rounded-2xl border p-2.5 min-h-[76px] transition cursor-pointer active:scale-95 ${
                    selected
                      ? 'border-[#0F6B4B] bg-[#0F6B4B] text-white shadow-sm'
                      : learned
                      ? 'border-[#B8DEC9] bg-[#E8F4EE] text-[#163026]'
                      : 'border-[#EFE9DA] bg-[#FBF8F1] text-[#163026] hover:border-[#CFC3A8] hover:bg-white'
                  }`}
                >
                  {learned && !selected && (
                    <CheckCircle2 className="absolute right-1.5 top-1.5 h-3.5 w-3.5 text-[#0F6B4B]" />
                  )}
                  <span className="font-arabic text-3xl font-bold leading-tight">
                    {item.letter}
                  </span>
                  <span
                    className={`mt-0.5 text-[11px] font-semibold leading-tight truncate max-w-full ${
                      selected ? 'text-[#E8F4EE]' : 'text-[#4C665B]'
                    }`}
                  >
                    {showBn ? item.nameBn : item.nameEn}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
