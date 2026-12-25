import React, { useEffect, useState } from 'react';
import { CheckCircle2, Download, ShieldCheck, Volume2 } from 'lucide-react';
import { QURAN_SURAHS } from '../../data/quranSurahs';
import { FontScale, LanguageMode, ProgressState } from '../../types';
import {
  cacheSurahOffline,
  loadSafeMaleArabicVoicesAsync,
  playChime,
  speakText,
  VoiceOption,
} from '../../utils/audio';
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
  const [maleVoices, setMaleVoices] = useState<VoiceOption[]>([]);
  const [voiceWarning, setVoiceWarning] = useState(false);

  useEffect(() => {
    let active = true;
    const loadVoices = async () => {
      const list = await loadSafeMaleArabicVoicesAsync();
      if (active) setMaleVoices(list);
    };
    void loadVoices();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
      return () => {
        active = false;
        window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
      };
    }
    return () => {
      active = false;
    };
  }, []);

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
      setCacheMessage(
        'All lesson texts work offline automatically. Connect to internet to cache Quran recitation audio.'
      );
    }
  };

  return (
    <div className="space-y-6 animate-gentle-pop max-w-3xl">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#163026] sm:text-3xl">
          Settings
        </h1>
        <p className="text-sm text-[#4C665B]">
          Customize languages, font size, male Arabic voice, calm reading speed, and offline installation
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

        <div className="pt-4 border-t border-[#F4EFE3] space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <label htmlFor="audio-speed" className="text-sm font-bold text-[#163026]">
                Calm Reading Speed (আস্তে ও স্পষ্ট)
              </label>
              <p className="text-xs text-[#4C665B]">
                Arabic alphabet & Duas strictly use a slow, gentle male voice. Stories allow warm storytelling narration.
              </p>
            </div>
            <span className="font-display text-sm font-bold tabular-nums text-[#0F6B4B] shrink-0 ml-3">
              {state.settings.audioSpeed.toFixed(2)}×
            </span>
          </div>
          <input
            id="audio-speed"
            type="range"
            min={0.55}
            max={1.0}
            step={0.05}
            value={Math.min(1.0, Math.max(0.55, state.settings.audioSpeed))}
            onChange={(e) => onUpdateSettings({ audioSpeed: Number(e.target.value) })}
            className="w-full accent-[#0F6B4B] cursor-pointer"
          />
          <div className="flex justify-between text-[11px] font-medium text-[#6B7E75]">
            <span>Very Slow (0.55×)</span>
            <span>Gentle (0.72×)</span>
            <span>Clear (1.00×)</span>
          </div>

          {maleVoices.length > 0 && (
            <div className="pt-2">
              <label
                htmlFor="arabic-male-voice"
                className="block text-xs font-bold text-[#163026] mb-1.5"
              >
                Arabic Male Voice (পুরুষ কণ্ঠ নির্বাচন)
              </label>
              <select
                id="arabic-male-voice"
                value={state.settings.selectedArabicVoiceURI || ''}
                onChange={(e) =>
                  onUpdateSettings({ selectedArabicVoiceURI: e.target.value })
                }
                className="w-full min-h-[44px] rounded-xl border border-[#E6DEC9] bg-[#FBF8F1] px-3 text-sm font-medium text-[#163026] focus:border-[#0F6B4B] focus:outline-none"
              >
                <option value="">Auto — Best Male Arabic Voice</option>
                {maleVoices.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>
                    {v.name} ({v.lang})
                  </option>
                ))}
              </select>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              setVoiceWarning(false);
              speakText(
                'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
                'ar-SA',
                Math.min(0.72, state.settings.audioSpeed),
                undefined,
                {
                  role: 'arabic-male',
                  preferredVoiceURI: state.settings.selectedArabicVoiceURI,
                  onNoMaleVoice: () => setVoiceWarning(true),
                }
              );
            }}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#E8F4EE] px-4 text-xs font-bold text-[#0F6B4B] hover:bg-[#D4ECDF] cursor-pointer"
          >
            <Volume2 className="h-4 w-4" />
            Test Slow Male Arabic Voice
          </button>

          {voiceWarning && (
            <p className="rounded-xl bg-[#FDF4DE] border border-[#EAD59D] px-3.5 py-2.5 text-xs font-medium text-[#7A530B]">
              এই ডিভাইসে শুধু মেয়েদের আরবি TTS ভয়েস দেখা যাচ্ছে, তাই সেটি বন্ধ রাখা হয়েছে। তবে ২৮টি মূল আরবি হরফে বিল্ট-ইন পুরুষ কণ্ঠ MP3 এবং কুরআনে ক্বারী মিশারী রাশিদ আল-আফাসির তিলাওয়াত কোনো সেটিং ছাড়াই চলবে।
            </p>
          )}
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
            {cachingAll
              ? 'Downloading Surahs…'
              : `Save All Surahs Offline (${state.downloadedSurahs.length}/${QURAN_SURAHS.length})`}
          </button>
        </div>
        {cacheMessage && (
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0F6B4B]">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {cacheMessage}
          </p>
        )}
      </section>

      {/* Verified Authentic Islamic Sources */}
      <section className="surface-card rounded-3xl p-6 space-y-3">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#0F6B4B]" />
          <div className="space-y-2 text-xs leading-relaxed text-[#4C665B]">
            <h2 className="font-display text-base font-bold text-[#163026]">
              Authentic Islamic Sources & Verification
            </h2>
            <p>
              <strong className="text-[#163026]">Quran Text & Recitation Audio:</strong> Verified against <span className="font-semibold text-[#0F6B4B]">api.alquran.cloud</span> and <span className="font-semibold text-[#0F6B4B]">Quran.com</span>. Audio recitation by <strong className="text-[#163026]">Sheikh Mishary Rashid Alafasy</strong> (Male Qari) via <span className="font-semibold text-[#0F6B4B]">cdn.islamic.network</span>.
            </p>
            <p>
              <strong className="text-[#163026]">Daily Duas & Manners Hadith References:</strong> Cross-checked with <span className="font-semibold text-[#0F6B4B]">Sunnah.com</span> — Sahih al-Bukhari (5376, 6224, 6312, 6324), Sahih Muslim (54, 223, 713, 2607), Jami‘ at-Tirmidhi (3458), and Sunan Abi Dawud (4023, 5095).
            </p>
            <p>
              <strong className="text-[#163026]">Voice Policy:</strong> All 28 Arabic alphabet letters use built-in offline male voice recordings (no internet or TTS needed). Duas, Quran fallback, Salah recitations, and vocabulary strictly block known female voices and use native Android Text-to-Speech on mobile. Stories allow warm storytelling narration.
            </p>
            <p>
              No advertisements, no external social media links, no chat, and no personal data sent to any server.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
