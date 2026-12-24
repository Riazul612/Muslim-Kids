import React, { useState } from 'react';
import { CheckCircle2, Search, Volume2 } from 'lucide-react';
import { VOCAB_ITEMS } from '../../data/quizMannersVocab';
import { ProgressState } from '../../types';
import { playChime, speakText } from '../../utils/audio';

interface VocabularyScreenProps {
  state: ProgressState;
  onToggleVocab: (id: string) => boolean;
}

export const VocabularyScreen: React.FC<VocabularyScreenProps> = ({
  state,
  onToggleVocab,
}) => {
  const cats = [
    { id: 'all', label: 'All Words' },
    { id: 'greetings', label: 'Greetings' },
    { id: 'family', label: 'Family' },
    { id: 'nature', label: 'Nature' },
    { id: 'worship', label: 'Worship' },
    { id: 'food', label: 'Food' },
    { id: 'numbers', label: 'Numbers' },
  ];

  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const visible = VOCAB_ITEMS.filter((item) => {
    const matchCat = category === 'all' || item.category === category;
    const q = query.trim().toLowerCase();
    const matchQ =
      !q ||
      item.english.toLowerCase().includes(q) ||
      item.bengali.includes(q) ||
      item.translitEn.toLowerCase().includes(q) ||
      item.arabic.includes(q);
    return matchCat && matchQ;
  });

  return (
    <div className="space-y-6 animate-gentle-pop">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#163026] sm:text-3xl">
            Bengali · English · Arabic Words
          </h1>
          <p className="text-sm text-[#4C665B]">
            Tap any word to hear Arabic pronunciation and collect vocabulary stars
          </p>
        </div>
        <span className="text-sm font-semibold tabular-nums text-[#0F6B4B]">
          {state.learnedVocab.length} / {VOCAB_ITEMS.length} learned
        </span>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7A8F85]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search English, Bengali, or Arabic…"
            className="w-full min-h-[44px] rounded-xl border border-[#E6DEC9] bg-white pl-10 pr-4 text-sm text-[#163026] focus:border-[#0F6B4B] focus:outline-none"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {cats.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategory(c.id)}
              className={`shrink-0 min-h-[40px] rounded-xl px-3.5 text-xs font-bold transition cursor-pointer whitespace-nowrap ${
                category === c.id
                  ? 'bg-[#0F6B4B] text-white'
                  : 'bg-white text-[#4C665B] border border-[#EFE9DA] hover:bg-[#FBF8F1]'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="surface-card rounded-3xl p-8 text-center text-sm text-[#4C665B]">
          No words matched “{query}”. Try another search word!
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((word) => {
            const learned = state.learnedVocab.includes(word.id);
            const isSpeaking = speakingId === word.id;
            return (
              <article
                key={word.id}
                className={`surface-card flex flex-col justify-between rounded-3xl p-5 transition ${
                  learned ? 'border-[#A7D5BC] bg-[#F4FBF7]' : ''
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="capitalize text-xs font-medium text-[#4C665B]">
                      {word.category}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSpeakingId(word.id);
                        speakText(word.arabic, 'ar-SA', state.settings.audioSpeed, () =>
                          setSpeakingId(null),
                          {
                            role: 'arabic-male',
                            preferredVoiceURI: state.settings.selectedArabicVoiceURI,
                          }
                        );
                      }}
                      className={`flex h-10 w-10 items-center justify-center rounded-xl transition cursor-pointer ${
                        isSpeaking
                          ? 'bg-[#D99B26] text-white'
                          : 'bg-[#E8F4EE] text-[#0F6B4B] hover:bg-[#D5ECDF]'
                      }`}
                      aria-label={`Listen to ${word.english}`}
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSpeakingId(word.id);
                      speakText(
                        word.arabic,
                        'ar-SA',
                        state.settings.audioSpeed,
                        () => setSpeakingId(null),
                        {
                          role: 'arabic-male',
                          preferredVoiceURI: state.settings.selectedArabicVoiceURI,
                        }
                      );
                    }}
                    className="mt-2 block w-full text-right font-arabic text-4xl font-bold text-[#0F6B4B] cursor-pointer"
                  >
                    {word.arabic}
                  </button>

                  <div className="mt-3 space-y-0.5 pt-3 border-t border-[#F4EFE3]">
                    <p className="font-display text-lg font-bold text-[#163026]">
                      {word.english}
                    </p>
                    <p className="text-xs italic text-[#4C665B]">{word.translitEn}</p>
                    <p className="pt-1 font-bengali text-base font-semibold text-[#0F6B4B]">
                      {word.bengali}{' '}
                      <span className="text-xs font-normal text-[#4C665B]">
                        ({word.pronunciationBn})
                      </span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const earned = onToggleVocab(word.id);
                    if (earned) playChime('star', state.settings.soundEffects);
                  }}
                  className={`mt-4 w-full min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                    learned
                      ? 'bg-[#0F6B4B] text-white'
                      : 'bg-[#F4EFE3] text-[#163026] hover:bg-[#E7DFCB]'
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {learned ? 'Word Learned' : 'Mark Learned (+1 Star)'}
                </button>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
