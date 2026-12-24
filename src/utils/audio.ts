import { getAyahAudioUrl } from '../data/quranSurahs';
import { QuranSurah } from '../types';

let currentAudio: HTMLAudioElement | null = null;
let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (Ctx) {
      audioCtx = new Ctx();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playChime(type: 'star' | 'correct' | 'gentle' = 'star', enabled = true) {
  if (!enabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = type === 'correct' ? [523.25, 659.25, 783.99] : type === 'star' ? [659.25, 880] : [330, 293.66];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.07, now + idx * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.3);
    });
  } catch {
    // AudioContext blocked or unavailable — fail silently
  }
}

export function stopAllAudio() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function speakText(
  text: string,
  lang: 'ar-SA' | 'bn-BD' | 'en-US' = 'ar-SA',
  rate = 0.85,
  onEnd?: () => void
) {
  stopAllAudio();
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnd?.();
    return;
  }
  try {
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang;
    utter.rate = Math.max(0.6, Math.min(1.3, rate));
    utter.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const prefix = lang.split('-')[0].toLowerCase();
    const matchingVoice =
      voices.find((v) => v.lang.toLowerCase() === lang.toLowerCase()) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
    if (matchingVoice) {
      utter.voice = matchingVoice;
    }

    utter.onend = () => onEnd?.();
    utter.onerror = () => onEnd?.();
    window.speechSynthesis.speak(utter);
  } catch {
    onEnd?.();
  }
}

export function playAyahAudio(
  globalAyah: number,
  fallbackArabicText: string,
  rate = 0.9,
  onStart?: () => void,
  onEnd?: () => void
) {
  stopAllAudio();
  const url = getAyahAudioUrl(globalAyah);
  const audio = new Audio(url);
  audio.playbackRate = Math.max(0.7, Math.min(1.25, rate));
  currentAudio = audio;

  audio.onplay = () => onStart?.();
  audio.onended = () => {
    currentAudio = null;
    onEnd?.();
  };
  audio.onerror = () => {
    currentAudio = null;
    // Fallback to device Arabic speech synthesis when offline or blocked
    onStart?.();
    speakText(fallbackArabicText, 'ar-SA', Math.max(0.75, rate - 0.1), onEnd);
  };

  audio.play().catch(() => {
    currentAudio = null;
    onStart?.();
    speakText(fallbackArabicText, 'ar-SA', Math.max(0.75, rate - 0.1), onEnd);
  });
}

export async function cacheSurahOffline(surah: QuranSurah): Promise<boolean> {
  if (typeof window === 'undefined' || !('caches' in window)) {
    return false;
  }
  try {
    const cache = await caches.open('quran-audio-cache');
    await Promise.all(
      surah.ayahs.map(async (ayah) => {
        const url = getAyahAudioUrl(ayah.globalAyah);
        const existing = await cache.match(url);
        if (!existing) {
          const resp = await fetch(url, { mode: 'cors' });
          if (resp.ok) {
            await cache.put(url, resp);
          }
        }
      })
    );
    return true;
  } catch {
    return false;
  }
}

export async function removeCachedSurah(surah: QuranSurah): Promise<void> {
  if (typeof window === 'undefined' || !('caches' in window)) return;
  try {
    const cache = await caches.open('quran-audio-cache');
    await Promise.all(
      surah.ayahs.map((ayah) => cache.delete(getAyahAudioUrl(ayah.globalAyah)))
    );
  } catch {
    // ignore cache errors
  }
}
