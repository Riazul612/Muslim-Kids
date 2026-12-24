import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Pause,
  Play,
  Square,
  Star,
  Trash2,
  Volume2,
} from 'lucide-react';
import { QURAN_SURAHS } from '../../data/quranSurahs';
import { ProgressState, QuranSurah } from '../../types';
import {
  cacheSurahOffline,
  playAyahAudio,
  playChime,
  removeCachedSurah,
  stopAllAudio,
} from '../../utils/audio';

interface QuranScreenProps {
  state: ProgressState;
  onToggleSurahLearned: (surahId: string) => boolean;
  onToggleAyahMemorized: (ayahKey: string) => boolean;
  onSurahDownloaded: (surahId: string) => void;
  onSurahRemoved: (surahId: string) => void;
}

export const QuranScreen: React.FC<QuranScreenProps> = ({
  state,
  onToggleSurahLearned,
  onToggleAyahMemorized,
  onSurahDownloaded,
  onSurahRemoved,
}) => {
  const [selectedId, setSelectedId] = useState(QURAN_SURAHS[0].id);
  const [playingAyah, setPlayingAyah] = useState<number | null>(null);
  const [isPlayingAll, setIsPlayingAll] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [downloadNote, setDownloadNote] = useState<string | null>(null);

  const surah: QuranSurah = QURAN_SURAHS.find((s) => s.id === selectedId) || QURAN_SURAHS[0];
  const isLearned = state.learnedSurahs.includes(surah.id);
  const isDownloaded = state.downloadedSurahs.includes(surah.id);
  const showBn = state.settings.languageMode !== 'en-ar';
  const showEn = state.settings.languageMode !== 'bn-ar';

  useEffect(() => {
    return () => stopAllAudio();
  }, []);

  const handleStop = () => {
    stopAllAudio();
    setPlayingAyah(null);
    setIsPlayingAll(false);
  };

  const playSequenceFrom = (index: number) => {
    const ayah = surah.ayahs[index];
    if (!ayah) {
      setIsPlayingAll(false);
      setPlayingAyah(null);
      return;
    }
    setIsPlayingAll(true);
    setPlayingAyah(ayah.numberInSurah);
    playAyahAudio(
      ayah.globalAyah,
      ayah.arabic,
      Math.max(0.78, Math.min(0.95, state.settings.audioSpeed + 0.14)),
      () => setPlayingAyah(ayah.numberInSurah),
      () => {
        if (index + 1 < surah.ayahs.length) {
          playSequenceFrom(index + 1);
        } else {
          setIsPlayingAll(false);
          setPlayingAyah(null);
        }
      },
      { preferredVoiceURI: state.settings.selectedArabicVoiceURI }
    );
  };

  const handlePlaySingleAyah = (ayahNumber: number) => {
    if (playingAyah === ayahNumber && !isPlayingAll) {
      handleStop();
      return;
    }
    const ayah = surah.ayahs.find((a) => a.numberInSurah === ayahNumber);
    if (!ayah) return;
    setIsPlayingAll(false);
    setPlayingAyah(ayahNumber);
    playAyahAudio(
      ayah.globalAyah,
      ayah.arabic,
      Math.max(0.78, Math.min(0.95, state.settings.audioSpeed + 0.14)),
      () => setPlayingAyah(ayahNumber),
      () => setPlayingAyah(null),
      { preferredVoiceURI: state.settings.selectedArabicVoiceURI }
    );
  };

  const handleDownloadOffline = async () => {
    setDownloadingId(surah.id);
    setDownloadNote(null);
    const ok = await cacheSurahOffline(surah);
    setDownloadingId(null);
    if (ok) {
      onSurahDownloaded(surah.id);
      setDownloadNote('Saved offline for listening anytime.');
      playChime('star', state.settings.soundEffects);
    } else {
      setDownloadNote('Text is always available offline. Audio caching needs internet access.');
    }
  };

  const handleRemoveOffline = async () => {
    await removeCachedSurah(surah);
    onSurahRemoved(surah.id);
    setDownloadNote('Offline audio removed to save space.');
  };

  return (
    <div className="space-y-6 animate-gentle-pop">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#163026] sm:text-3xl">
            Quran Learning
          </h1>
          <p className="text-sm text-[#4C665B]">
            Verified short Surahs with full Harakat, Bengali pronunciation, and recitation audio
          </p>
        </div>
        <span className="text-sm font-semibold tabular-nums text-[#0F6B4B]">
          {state.learnedSurahs.length} / {QURAN_SURAHS.length} Surahs completed
        </span>
      </div>

      {/* Surah Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {QURAN_SURAHS.map((s) => {
          const active = s.id === surah.id;
          const completed = state.learnedSurahs.includes(s.id);
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                handleStop();
                setSelectedId(s.id);
                setDownloadNote(null);
              }}
              className={`shrink-0 inline-flex items-center gap-2 rounded-2xl border px-4 py-2.5 text-sm font-semibold transition cursor-pointer min-h-[44px] whitespace-nowrap ${
                active
                  ? 'border-[#0F6B4B] bg-[#0F6B4B] text-white'
                  : 'border-[#E6DEC9] bg-white text-[#163026] hover:bg-[#FBF8F1]'
              }`}
            >
              <span className="tabular-nums text-xs opacity-80">{s.surahNumber}.</span>
              <span>{s.nameEn}</span>
              {completed && (
                <CheckCircle2
                  className={`h-4 w-4 ${active ? 'text-[#F7D57A]' : 'text-[#0F6B4B]'}`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Surah Header Banner */}
      <section className="surface-card rounded-3xl p-6 sm:p-8 islamic-lattice">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-medium text-[#4C665B]">
              Surah {surah.surahNumber} · {surah.revelationType} · {surah.ayahCount} verses
            </p>
            <h2 className="mt-1 font-arabic text-3xl sm:text-4xl font-bold text-[#0F6B4B]">
              {surah.nameAr}
            </h2>
            <p className="mt-1 font-display text-xl font-bold text-[#163026]">
              {surah.nameEn}{' '}
              {showBn && <span className="font-bengali font-semibold text-[#0F6B4B]">({surah.nameBn})</span>}
            </p>
            <p className="mt-2 max-w-xl text-sm text-[#4C665B]">
              {showEn ? surah.virtueEn : surah.virtueBn}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {isPlayingAll ? (
              <button
                type="button"
                onClick={handleStop}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-2xl bg-[#D99B26] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#BF861A] cursor-pointer whitespace-nowrap"
              >
                <Square className="h-4 w-4 fill-white" />
                Stop Recitation
              </button>
            ) : (
              <button
                type="button"
                onClick={() => playSequenceFrom(0)}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-2xl bg-[#0F6B4B] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#0B5239] cursor-pointer whitespace-nowrap"
              >
                <Play className="h-4 w-4 fill-white" />
                Play Surah
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                const earned = onToggleSurahLearned(surah.id);
                if (earned) playChime('star', state.settings.soundEffects);
              }}
              className={`inline-flex min-h-[46px] items-center gap-2 rounded-2xl border px-4 py-2.5 text-sm font-bold transition cursor-pointer whitespace-nowrap ${
                isLearned
                  ? 'border-[#0F6B4B]/25 bg-[#E8F4EE] text-[#0F6B4B]'
                  : 'border-[#D8CCB0] bg-[#FDF4DE] text-[#7A530B] hover:bg-[#F8E9C1]'
              }`}
            >
              {isLearned ? (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Completed
                </>
              ) : (
                <>
                  <Star className="h-4 w-4 fill-[#D99B26] text-[#D99B26]" />
                  Mark Done (+3)
                </>
              )}
            </button>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#EFE9DA] text-xs text-[#4C665B]">
          <span>Recitation: Sheikh Mishary Rashid Alafasy (Male Qari) · Verified via api.alquran.cloud & cdn.islamic.network</span>
          <div className="flex items-center gap-2">
            {isDownloaded ? (
              <button
                type="button"
                onClick={handleRemoveOffline}
                className="inline-flex items-center gap-1.5 font-semibold text-[#0F6B4B] hover:text-[#A3483A] cursor-pointer min-h-[36px]"
              >
                <CheckCircle2 className="h-4 w-4" />
                Saved offline
                <Trash2 className="h-3.5 w-3.5 ml-1 opacity-75" />
              </button>
            ) : (
              <button
                type="button"
                disabled={downloadingId === surah.id}
                onClick={handleDownloadOffline}
                className="inline-flex items-center gap-1.5 font-semibold text-[#0F6B4B] hover:underline cursor-pointer disabled:opacity-60 min-h-[36px]"
              >
                <Download className="h-4 w-4" />
                {downloadingId === surah.id ? 'Saving audio…' : 'Save audio offline'}
              </button>
            )}
          </div>
        </div>
        {downloadNote && (
          <p className="mt-2 text-xs font-medium text-[#0F6B4B]">{downloadNote}</p>
        )}
      </section>

      {/* Ayah List */}
      <div className="space-y-4">
        {surah.ayahs.map((ayah) => {
          const ayahKey = `${surah.id}:${ayah.numberInSurah}`;
          const isPlaying = playingAyah === ayah.numberInSurah;
          const isMemorized = state.memorizedAyahs.includes(ayahKey);
          return (
            <article
              key={ayahKey}
              className={`surface-card rounded-3xl p-5 sm:p-6 transition ${
                isPlaying ? 'border-[#0F6B4B] bg-[#F2FBF6]' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-2">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FDF4DE] font-display text-sm font-bold tabular-nums text-[#7A530B]">
                    {ayah.numberInSurah}
                  </span>
                  <button
                    type="button"
                    onClick={() => handlePlaySingleAyah(ayah.numberInSurah)}
                    className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold transition cursor-pointer ${
                      isPlaying
                        ? 'bg-[#D99B26] text-white'
                        : 'bg-[#E8F4EE] text-[#0F6B4B] hover:bg-[#D5ECDF]'
                    }`}
                  >
                    {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                    {isPlaying ? 'Playing' : 'Listen'}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const earned = onToggleAyahMemorized(ayahKey);
                    if (earned) playChime('star', state.settings.soundEffects);
                  }}
                  className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition cursor-pointer ${
                    isMemorized
                      ? 'border-[#0F6B4B]/25 bg-[#E8F4EE] text-[#0F6B4B]'
                      : 'border-[#EFE9DA] bg-white text-[#4C665B] hover:bg-[#FBF8F1]'
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {isMemorized ? 'Memorized' : 'Mark memorized'}
                </button>
              </div>

              <p className="mt-4 arabic-display-lg text-right text-[#163026] leading-[2.25]">
                {ayah.arabic}
              </p>

              <div className="mt-4 space-y-2.5 pt-4 border-t border-[#F4EFE3]">
                {showBn && (
                  <div className="font-bengali">
                    <p className="text-sm font-semibold text-[#0F6B4B]">
                      {ayah.pronunciationBn}
                    </p>
                    <p className="mt-0.5 text-sm text-[#163026]">
                      {ayah.meaningBn}
                    </p>
                  </div>
                )}
                {showEn && (
                  <div>
                    <p className="text-xs font-medium italic text-[#4C665B]">
                      {ayah.translitEn}
                    </p>
                    <p className="mt-0.5 text-sm text-[#163026]">
                      {ayah.meaningEn}
                    </p>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
