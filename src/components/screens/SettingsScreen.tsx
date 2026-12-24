import React, { useState } from 'react';
import { CheckCircle2, Download, ShieldCheck, Volume2 } from 'lucide-react';
import { QURAN_SURAHS } from '../../data/quranSurahs';
import { FontScale, LanguageMode, ProgressState } from '../../types';
import { cacheSurahOffline, playChime, speakText } from '../../utils/audio';
import { PWAInstallButton } from '../PWAInstallButton';

interface SettingsScreenProps {
  state: ProgressState;
  onUpdateSettings: (patch: Partial<ProgressState['settings']>) => void;
  onMarkSurahDownloaded: (id: string) => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  state,
  onUpdateSettings,
  onMarkSurahDownloaded,
}) => {
  const [cachingAll, setCachingAll] = useState(false);
  const [cacheMessage, setCacheMessage] = useState<string | null>(null);

  const handleDownloadAll = async () => {
    setCachingAll(true);
    setCacheMessage(null);
    let savedCount = 0;
    for (const surah of QURAN_SURAHS) {
      const ok = await cacheSurahOffline(surah);
      if (ok) {
        savedCount++;
        onMarkSurahDownloaded(surah.id);
      }
    }
    setCachingAll(false);
    if (savedCount > 0) {
      setCacheMessage(`Saved audio for ${savedCount} of ${QURAN_SURAHS.length} Surahs offline.`);
      playChime('star', state.settings.soundEffects);
    } else {
      setCacheMessage('All lesson texts work offline automatically. Connect to internet to cache Quran recitation audio.');
    }
  };

  return (
    <div className="space-y-6 animate-gentle-pop max-w-3xl">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#163026] sm:text-3xl">
          Settings
        </h1>
        <p className="text-sm text-[#4C665B]">
          Customize languages, font size, audio speed, and offline Android installation
        </p>
      </div>

      {/* Language Display Mode */}
      <section className="surface-card rounded-3xl p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-[#163026]">Language Display</h2>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {(
            [
              { id: 'trilingual', title: 'Trilingual', desc: 'Arabic + Bengali + English' },
              { id: 'bn-ar', title: 'Bengali & Arabic', desc: 'বাংলা ও আরবি' },
              { id: 'en-ar', title: 'English & Arabic', desc: 'English & Arabic only' },
            ] as { id: LanguageMode; title: string; desc: string }[]
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onUpdateSettings({ languageMode: opt.id })}
              className={`rounded-2xl border p-4 text-left transition cursor-pointer ${
                state.settings.languageMode === opt.id
                  ? 'border-[#0F6B4B] bg-[#E8F4EE]'
                  : 'border-[#EFE9DA] bg-white hover:bg-[#FBF8F1]'
              }`}
            >
              <p className="font-display text-sm font-bold text-[#163026]">{opt.title}</p>
              <p className="mt-0.5 text-xs text-[#4C665B]">{opt.desc}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Text Size & Sound */}
      <section className="surface-card rounded-3xl p-6 space-y-5">
        <div>
          <h2 className="font-display text-lg font-bold text-[#163026] mb-3">
            Readable Font Size
          </h2>
          <div className="grid grid-cols-3 gap-2.5">
            {(
              [
                { id: 'normal', label: 'Normal' },
                { id: 'large', label: 'Large' },
                { id: 'xlarge', label: 'Extra Large' },
              ] as { id: FontScale; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onUpdateSettings({ fontScale: opt.id })}
                className={`min-h-[44px] rounded-xl border text-sm font-bold transition cursor-pointer ${
                  state.settings.fontScale === opt.id
                    ? 'border-[#0F6B4B] bg-[#0F6B4B] text-white'
                    : 'border-[#E6DEC9] bg-white text-[#163026] hover:bg-[#FBF8F1]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-[#F4EFE3]">
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="audio-speed" className="text-sm font-bold text-[#163026]">
              Audio Reading Speed
            </label>
            <span className="font-display text-sm font-bold tabular-nums text-[#0F6B4B]">
              {state.settings.audioSpeed.toFixed(2)}×
            </span>
          </div>
          <input
            id="audio-speed"
            type="range"
            min={0.7}
            max={1.15}
            step={0.05}
            value={state.settings.audioSpeed}
            onChange={(e) => onUpdateSettings({ audioSpeed: Number(e.target.value) })}
            className="w-full accent-[#0F6B4B] cursor-pointer"
          />
          <button
            type="button"
            onClick={() => speakText('بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', 'ar-SA', state.settings.audioSpeed)}
            className="mt-3 inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#E8F4EE] px-4 text-xs font-bold text-[#0F6B4B] hover:bg-[#D4ECDF] cursor-pointer"
          >
            <Volume2 className="h-4 w-4" />
            Test Arabic Voice
          </button>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-[#F4EFE3]">
          <div>
            <p className="text-sm font-bold text-[#163026]">Celebration Chimes</p>
            <p className="text-xs text-[#4C665B]">Gentle audio notes when earning stars</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={state.settings.soundEffects}
            onClick={() => onUpdateSettings({ soundEffects: !state.settings.soundEffects })}
            className={`relative h-7 w-12 rounded-full transition cursor-pointer ${
              state.settings.soundEffects ? 'bg-[#0F6B4B]' : 'bg-[#D6CFC0]'
            }`}
          >
            <span
              className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-xs transition-transform ${
                state.settings.soundEffects ? 'left-6' : 'left-1'
              }`}
            />
          </button>
        </div>
      </section>

      {/* Install & Offline Access */}
      <section className="surface-card rounded-3xl p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-[#163026]">
          Android Install & Offline Lessons
        </h2>
        <p className="text-sm text-[#4C665B]">
          All lessons, Arabic alphabet, daily duas, stories, Wudu/Salah guides, and vocabulary work offline after loading once. Save Quran recitation audio below for offline listening.
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <PWAInstallButton />
          <button
            type="button"
            disabled={cachingAll}
            onClick={handleDownloadAll}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#D8CCB0] bg-white px-4 text-sm font-semibold text-[#163026] hover:bg-[#FBF8F1] disabled:opacity-60 cursor-pointer"
          >
            <Download className="h-4 w-4 text-[#0F6B4B]" />
            {cachingAll ? 'Downloading Surahs…' : `Save All Surahs Offline (${state.downloadedSurahs.length}/${QURAN_SURAHS.length})`}
          </button>
        </div>
        {cacheMessage && (
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0F6B4B]">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {cacheMessage}
          </p>
        )}
      </section>

      {/* About & Accuracy Note */}
      <section className="surface-card rounded-3xl p-6">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#0F6B4B]" />
          <div className="text-sm text-[#2D473D] space-y-1.5">
            <h2 className="font-display text-base font-bold text-[#163026]">
              Little Muslim — Learn Islam with Joy
            </h2>
            <p className="text-xs leading-relaxed text-[#4C665B]">
              Designed for children aged 3–12 with authentic Quranic verses (with full diacritics), verified daily duas citing Sahih al-Bukhari, Sahih Muslim, and Sunan Abi Dawud, and respectful Islamic storytelling. No ads, no external social links, and no personal data sent to any server.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
