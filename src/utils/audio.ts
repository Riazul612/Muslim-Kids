import { getAyahAudioUrl } from '../data/quranSurahs';
import { QuranSurah } from '../types';

export type VoiceRole = 'arabic-male' | 'story' | 'general';

export interface SpeakOptions {
  role?: VoiceRole;
  preferredVoiceURI?: string;
  onNoMaleVoice?: () => void;
}

let currentAudio: HTMLAudioElement | null = null;
let audioCtx: AudioContext | null = null;

// Known female voice name hints across Android/Google, Apple iOS/macOS, and Microsoft Windows
const FEMALE_VOICE_HINTS = [
  'female',
  'woman',
  'girl',
  'hoda',
  'laila',
  'layla',
  'salma',
  'zeina',
  'fatima',
  'noura',
  'amina',
  'maryam',
  'zariyah',
  'reem',
  'rana',
  'amira',
  'mona',
  'sara',
  'hana',
  'aisha',
  'maya',
  'lina',
  'sana',
  'dina',
  'heba',
  'amal',
  'samar',
  'zira',
  'samantha',
  'victoria',
  'karen',
  'fiona',
  'moira',
  'tessa',
  'veena',
  'rishi-f',
  'google us english',
  // Common Google TTS Arabic female identifiers
  'ar-xa-x-ara',
  'ar-xa-x-ard',
  'ar-xa-x-arz',
  'ard-local',
  'arz-local',
  'ara-local',
];

// Known male voice name hints across Android/Google, Apple iOS/macOS, and Microsoft Windows
const MALE_VOICE_HINTS = [
  'male',
  'man',
  'tarik',
  'tariq',
  'maged',
  'omar',
  'naayf',
  'shakir',
  'hamed',
  'bassel',
  'jamal',
  'khalid',
  'youssef',
  'hassan',
  'karim',
  'ibrahim',
  'hamdan',
  'laith',
  'moaz',
  'muhammad',
  'taha',
  'fahed',
  'ali',
  'daniel',
  'david',
  'alex',
  'mark',
  'rishi',
  // Common Google TTS Arabic male identifiers
  'ar-xa-x-arc',
  'ar-xa-x-are',
  'ar-xa-x-arb',
  'arc-local',
  'are-local',
  'arb-local',
];

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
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
    const notes =
      type === 'correct'
        ? [523.25, 659.25, 783.99]
        : type === 'star'
        ? [659.25, 880]
        : [330, 293.66];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.065, now + idx * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.32);
    });
  } catch {
    // AudioContext unavailable
  }
}

let sequenceTimer: number | null = null;
let activeSequenceId = 0;

export function stopAllAudio() {
  activeSequenceId += 1;
  if (sequenceTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(sequenceTimer);
    sequenceTimer = null;
  }
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export interface SequenceItem {
  text: string;
  lang: 'ar-SA' | 'bn-BD' | 'en-US';
  role?: VoiceRole;
  rate?: number;
  pauseAfterMs?: number;
}

export function speakSequence(
  items: SequenceItem[],
  defaultRate = 0.72,
  onDone?: () => void,
  options?: Pick<SpeakOptions, 'preferredVoiceURI' | 'onNoMaleVoice'>
) {
  stopAllAudio();
  if (!items.length) {
    onDone?.();
    return;
  }

  const mySeqId = activeSequenceId;
  const runStep = (idx: number) => {
    if (mySeqId !== activeSequenceId || idx >= items.length) {
      if (mySeqId === activeSequenceId) onDone?.();
      return;
    }
    const item = items[idx];
    const isArabic = item.lang === 'ar-SA';
    const role: VoiceRole = item.role ?? (isArabic ? 'arabic-male' : 'general');
    speakTextInternal(
      item.text,
      item.lang,
      item.rate ?? (isArabic ? Math.min(0.72, defaultRate) : Math.min(0.8, defaultRate + 0.05)),
      () => {
        if (mySeqId !== activeSequenceId) return;
        if (idx + 1 >= items.length) {
          onDone?.();
          return;
        }
        const pause = item.pauseAfterMs ?? 480;
        sequenceTimer = window.setTimeout(() => {
          sequenceTimer = null;
          runStep(idx + 1);
        }, pause);
      },
      {
        role,
        preferredVoiceURI: options?.preferredVoiceURI,
        onNoMaleVoice: isArabic ? options?.onNoMaleVoice : undefined,
      }
    );
  };

  runStep(0);
}

function getAllVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  return window.speechSynthesis.getVoices() || [];
}

function getVoiceKey(v: SpeechSynthesisVoice): string {
  return `${v.name} ${v.voiceURI}`.toLowerCase();
}

export function isLikelyFemaleVoice(v: SpeechSynthesisVoice): boolean {
  const key = getVoiceKey(v);
  if (FEMALE_VOICE_HINTS.some((hint) => key.includes(hint))) return true;
  return false;
}

export function isLikelyMaleVoice(v: SpeechSynthesisVoice): boolean {
  const key = getVoiceKey(v);
  if (FEMALE_VOICE_HINTS.some((hint) => key.includes(hint))) return false;
  return MALE_VOICE_HINTS.some((hint) => key.includes(hint));
}

export function getAvailableArabicVoices(): SpeechSynthesisVoice[] {
  return getAllVoices().filter((v) => v.lang.toLowerCase().startsWith('ar'));
}

export function getSafeMaleArabicVoices(): SpeechSynthesisVoice[] {
  return getAvailableArabicVoices().filter((v) => !isLikelyFemaleVoice(v));
}

export function pickVoice(
  lang: 'ar-SA' | 'bn-BD' | 'en-US',
  role: VoiceRole,
  preferredVoiceURI?: string
): { voice: SpeechSynthesisVoice | null; blockedBecauseFemaleOnly: boolean } {
  const voices = getAllVoices();
  if (voices.length === 0) {
    return { voice: null, blockedBecauseFemaleOnly: false };
  }

  const prefix = lang.split('-')[0].toLowerCase();
  const langVoices = voices.filter((v) => v.lang.toLowerCase().startsWith(prefix));

  // If the parent explicitly locked an Arabic voice in Settings, respect it if not female
  if (role === 'arabic-male' && preferredVoiceURI) {
    const manual = langVoices.find((v) => v.voiceURI === preferredVoiceURI);
    if (manual && !isLikelyFemaleVoice(manual)) {
      return { voice: manual, blockedBecauseFemaleOnly: false };
    }
  }

  if (role === 'arabic-male') {
    const confirmedMale = langVoices.find((v) => isLikelyMaleVoice(v));
    if (confirmedMale) {
      return { voice: confirmedMale, blockedBecauseFemaleOnly: false };
    }

    // Never allow a known female voice for Arabic alphabet / religious recitation
    const nonFemaleArabic = langVoices.filter((v) => !isLikelyFemaleVoice(v));
    if (nonFemaleArabic.length === 0) {
      return { voice: null, blockedBecauseFemaleOnly: langVoices.length > 0 };
    }

    // Prefer ar-SA non-female voice when gender label is ambiguous
    const saudi = nonFemaleArabic.find((v) => v.lang.toLowerCase() === 'ar-sa');
    return { voice: saudi || nonFemaleArabic[0], blockedBecauseFemaleOnly: false };
  }

  // Stories may gently use a warm female or natural narrator voice
  if (role === 'story') {
    const exact = langVoices.find((v) => v.lang.toLowerCase() === lang.toLowerCase());
    const femalePreferred = langVoices.find((v) => isLikelyFemaleVoice(v));
    return {
      voice: femalePreferred || exact || langVoices[0] || null,
      blockedBecauseFemaleOnly: false,
    };
  }

  // General non-Arabic helper speech (prefer exact match, avoid harsh voices)
  const exact = langVoices.find((v) => v.lang.toLowerCase() === lang.toLowerCase());
  return { voice: exact || langVoices[0] || null, blockedBecauseFemaleOnly: false };
}

export function speakText(
  text: string,
  lang: 'ar-SA' | 'bn-BD' | 'en-US' = 'ar-SA',
  rate = 0.72,
  onEnd?: () => void,
  options?: SpeakOptions
) {
  stopAllAudio();
  speakTextInternal(text, lang, rate, onEnd, options);
}

function speakTextInternal(
  text: string,
  lang: 'ar-SA' | 'bn-BD' | 'en-US' = 'ar-SA',
  rate = 0.72,
  onEnd?: () => void,
  options?: SpeakOptions
) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    options?.onNoMaleVoice?.();
    onEnd?.();
    return;
  }

  const role: VoiceRole =
    options?.role ?? (lang === 'ar-SA' ? 'arabic-male' : 'general');

  try {
    const { voice, blockedBecauseFemaleOnly } = pickVoice(
      lang,
      role,
      options?.preferredVoiceURI
    );

    // Strictly avoid playing female voices on Arabic Alphabet / Arabic lessons
    if (role === 'arabic-male' && blockedBecauseFemaleOnly) {
      options?.onNoMaleVoice?.();
      onEnd?.();
      return;
    }

    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang;

    // Gentle, calm, slow melodious pacing for young children
    if (role === 'arabic-male') {
      utter.rate = Math.max(0.52, Math.min(0.88, rate));
      // Warm calm masculine pitch
      utter.pitch = voice && isLikelyMaleVoice(voice) ? 0.94 : 0.86;
    } else if (role === 'story') {
      // Soft, slow, expressive storytelling pace
      utter.rate = Math.max(0.62, Math.min(0.9, rate));
      utter.pitch = 1.02;
    } else {
      utter.rate = Math.max(0.62, Math.min(0.95, rate));
      utter.pitch = 0.96;
    }

    if (voice) {
      utter.voice = voice;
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
  rate = 0.88,
  onStart?: () => void,
  onEnd?: () => void,
  options?: Pick<SpeakOptions, 'preferredVoiceURI' | 'onNoMaleVoice'>
) {
  stopAllAudio();
  const url = getAyahAudioUrl(globalAyah);
  const audio = new Audio(url);
  // Keep Qari Mishary Rashid Alafasy's natural melodious recitation calm & gentle
  audio.playbackRate = Math.max(0.75, Math.min(1.0, rate));
  currentAudio = audio;

  audio.onplay = () => onStart?.();
  audio.onended = () => {
    currentAudio = null;
    onEnd?.();
  };
  audio.onerror = () => {
    currentAudio = null;
    onStart?.();
    speakText(fallbackArabicText, 'ar-SA', Math.min(0.72, rate), onEnd, {
      role: 'arabic-male',
      preferredVoiceURI: options?.preferredVoiceURI,
      onNoMaleVoice: options?.onNoMaleVoice,
    });
  };

  audio.play().catch(() => {
    currentAudio = null;
    onStart?.();
    speakText(fallbackArabicText, 'ar-SA', Math.min(0.72, rate), onEnd, {
      role: 'arabic-male',
      preferredVoiceURI: options?.preferredVoiceURI,
      onNoMaleVoice: options?.onNoMaleVoice,
    });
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
