import { Capacitor } from '@capacitor/core';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { getAyahAudioUrl } from '../data/quranSurahs';
import { QuranSurah } from '../types';

export type VoiceRole = 'arabic-male' | 'story' | 'general';

export interface SpeakOptions {
  role?: VoiceRole;
  preferredVoiceURI?: string;
  onNoMaleVoice?: () => void;
}

export interface VoiceOption {
  name: string;
  lang: string;
  voiceURI: string;
  index?: number;
}

let currentAudio: HTMLAudioElement | null = null;
let audioCtx: AudioContext | null = null;
let cachedNativeVoices: VoiceOption[] | null = null;

const isNative = () => {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
};

// Known female voice name hints across Android/Google, Apple iOS/macOS, and Microsoft Windows.
// Google Cloud / Android ar-XA mapping:
//   Female: ara, arc, arz, standard-a, standard-d, wavenet-a, wavenet-d
//   Male:   arb, ard, are, standard-b, standard-c, wavenet-b, wavenet-c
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
  // Verified Google TTS Arabic female identifiers
  'ar-xa-x-ara',
  'ar-xa-x-arc',
  'ar-xa-x-arz',
  'ara-local',
  'arc-local',
  'arz-local',
  'ar-xa-standard-a',
  'ar-xa-standard-d',
  'ar-xa-wavenet-a',
  'ar-xa-wavenet-d',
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
  // Verified Google TTS Arabic male identifiers
  'ar-xa-x-arb',
  'ar-xa-x-ard',
  'ar-xa-x-are',
  'arb-local',
  'ard-local',
  'are-local',
  'ar-xa-standard-b',
  'ar-xa-standard-c',
  'ar-xa-wavenet-b',
  'ar-xa-wavenet-c',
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
  if (isNative()) {
    TextToSpeech.stop().catch(() => {});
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
      },
      mySeqId
    );
  };

  runStep(0);
}

function getAllWebVoices(): VoiceOption[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  return (window.speechSynthesis.getVoices() || []).map((v, index) => ({
    name: v.name,
    lang: v.lang,
    voiceURI: v.voiceURI,
    index,
  }));
}

async function getAllNativeVoices(): Promise<VoiceOption[]> {
  if (!isNative()) return [];
  try {
    const res = await TextToSpeech.getSupportedVoices();
    const mapped = (res.voices || []).map((v, index) => ({
      name: v.name || v.voiceURI || `Voice ${index + 1}`,
      lang: v.lang || '',
      voiceURI: v.voiceURI || v.name || String(index),
      index,
    }));
    cachedNativeVoices = mapped;
    return mapped;
  } catch {
    return cachedNativeVoices || [];
  }
}

function getVoiceKey(v: Pick<VoiceOption, 'name' | 'voiceURI'>): string {
  return `${v.name} ${v.voiceURI}`.toLowerCase();
}

export function isLikelyFemaleVoice(v: Pick<VoiceOption, 'name' | 'voiceURI'>): boolean {
  const key = getVoiceKey(v);
  return FEMALE_VOICE_HINTS.some((hint) => key.includes(hint));
}

export function isLikelyMaleVoice(v: Pick<VoiceOption, 'name' | 'voiceURI'>): boolean {
  const key = getVoiceKey(v);
  if (FEMALE_VOICE_HINTS.some((hint) => key.includes(hint))) return false;
  return MALE_VOICE_HINTS.some((hint) => key.includes(hint));
}

export function getAvailableArabicVoices(): VoiceOption[] {
  const source = isNative() && cachedNativeVoices ? cachedNativeVoices : getAllWebVoices();
  return source.filter((v) => v.lang.toLowerCase().startsWith('ar'));
}

export function getSafeMaleArabicVoices(): VoiceOption[] {
  return getAvailableArabicVoices().filter((v) => !isLikelyFemaleVoice(v));
}

export async function loadSafeMaleArabicVoicesAsync(): Promise<VoiceOption[]> {
  if (isNative()) {
    const voices = await getAllNativeVoices();
    return voices.filter(
      (v) => v.lang.toLowerCase().startsWith('ar') && !isLikelyFemaleVoice(v)
    );
  }
  return getSafeMaleArabicVoices();
}

function selectBestVoiceFromList(
  voices: VoiceOption[],
  lang: 'ar-SA' | 'bn-BD' | 'en-US',
  role: VoiceRole,
  preferredVoiceURI?: string
): { voice: VoiceOption | null; blockedBecauseFemaleOnly: boolean } {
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

  const exact = langVoices.find((v) => v.lang.toLowerCase() === lang.toLowerCase());
  return { voice: exact || langVoices[0] || null, blockedBecauseFemaleOnly: false };
}

function computeSpeechTuning(
  role: VoiceRole,
  rate: number,
  voice: VoiceOption | null
): { tunedRate: number; tunedPitch: number } {
  if (role === 'arabic-male') {
    return {
      tunedRate: Math.max(0.55, Math.min(0.88, rate)),
      tunedPitch: voice && isLikelyMaleVoice(voice) ? 0.94 : 0.86,
    };
  }
  if (role === 'story') {
    return {
      tunedRate: Math.max(0.62, Math.min(0.9, rate)),
      tunedPitch: 1.02,
    };
  }
  return {
    tunedRate: Math.max(0.62, Math.min(0.95, rate)),
    tunedPitch: 0.96,
  };
}

export function playAlphabetAudio(
  letterId: string,
  fallbackArabicText: string,
  rate = 0.72,
  onEnd?: () => void,
  options?: Pick<SpeakOptions, 'preferredVoiceURI' | 'onNoMaleVoice'>
) {
  stopAllAudio();
  const mySeqId = activeSequenceId;
  const audio = new Audio(`/audio/alphabet/${letterId}.mp3`);
  // All 28 bundled alphabet recordings are verified deep male voices (113–134 Hz).
  audio.playbackRate = Math.max(0.75, Math.min(1.0, rate + 0.14));
  currentAudio = audio;

  audio.onended = () => {
    if (currentAudio === audio) currentAudio = null;
    if (mySeqId === activeSequenceId) onEnd?.();
  };
  audio.onerror = () => {
    if (currentAudio === audio) currentAudio = null;
    if (mySeqId !== activeSequenceId) return;
    speakTextInternal(fallbackArabicText, 'ar-SA', Math.min(0.72, rate), onEnd, {
      role: 'arabic-male',
      preferredVoiceURI: options?.preferredVoiceURI,
      onNoMaleVoice: options?.onNoMaleVoice,
    }, mySeqId);
  };

  audio.play().catch(() => {
    if (currentAudio === audio) currentAudio = null;
    if (mySeqId !== activeSequenceId) return;
    speakTextInternal(fallbackArabicText, 'ar-SA', Math.min(0.72, rate), onEnd, {
      role: 'arabic-male',
      preferredVoiceURI: options?.preferredVoiceURI,
      onNoMaleVoice: options?.onNoMaleVoice,
    }, mySeqId);
  });
}

export function speakText(
  text: string,
  lang: 'ar-SA' | 'bn-BD' | 'en-US' = 'ar-SA',
  rate = 0.72,
  onEnd?: () => void,
  options?: SpeakOptions
) {
  stopAllAudio();
  const mySeqId = activeSequenceId;
  speakTextInternal(text, lang, rate, onEnd, options, mySeqId);
}

function speakTextInternal(
  text: string,
  lang: 'ar-SA' | 'bn-BD' | 'en-US' = 'ar-SA',
  rate = 0.72,
  onEnd?: () => void,
  options?: SpeakOptions,
  seqId?: number
) {
  const role: VoiceRole =
    options?.role ?? (lang === 'ar-SA' ? 'arabic-male' : 'general');

  // Prefer native Android/iOS TextToSpeech inside Capacitor APK so it works reliably
  // even when Android WebView's speechSynthesis returns an empty voice list.
  if (isNative()) {
    void (async () => {
      try {
        const nativeVoices = cachedNativeVoices ?? (await getAllNativeVoices());
        if (seqId !== undefined && seqId !== activeSequenceId) return;

        const { voice, blockedBecauseFemaleOnly } = selectBestVoiceFromList(
          nativeVoices,
          lang,
          role,
          options?.preferredVoiceURI
        );

        if (role === 'arabic-male' && blockedBecauseFemaleOnly) {
          options?.onNoMaleVoice?.();
          onEnd?.();
          return;
        }

        const { tunedRate, tunedPitch } = computeSpeechTuning(role, rate, voice);

        await TextToSpeech.speak({
          text,
          lang: voice?.lang || lang,
          rate: tunedRate,
          pitch: tunedPitch,
          volume: 1.0,
          voice: voice?.index,
        });

        if (seqId === undefined || seqId === activeSequenceId) {
          onEnd?.();
        }
      } catch {
        // Fallback to Web Speech if native plugin call fails for any reason
        if (seqId !== undefined && seqId !== activeSequenceId) return;
        speakWithWebSpeech(text, lang, rate, role, onEnd, options);
      }
    })();
    return;
  }

  speakWithWebSpeech(text, lang, rate, role, onEnd, options);
}

function speakWithWebSpeech(
  text: string,
  lang: 'ar-SA' | 'bn-BD' | 'en-US',
  rate: number,
  role: VoiceRole,
  onEnd?: () => void,
  options?: SpeakOptions
) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    options?.onNoMaleVoice?.();
    onEnd?.();
    return;
  }

  try {
    const rawVoices = window.speechSynthesis.getVoices() || [];
    const optionsList = rawVoices.map((v, index) => ({
      name: v.name,
      lang: v.lang,
      voiceURI: v.voiceURI,
      index,
    }));

    const { voice, blockedBecauseFemaleOnly } = selectBestVoiceFromList(
      optionsList,
      lang,
      role,
      options?.preferredVoiceURI
    );

    if (role === 'arabic-male' && blockedBecauseFemaleOnly) {
      options?.onNoMaleVoice?.();
      onEnd?.();
      return;
    }

    const { tunedRate, tunedPitch } = computeSpeechTuning(role, rate, voice);
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = voice?.lang || lang;
    utter.rate = tunedRate;
    utter.pitch = tunedPitch;

    if (voice && voice.index !== undefined && rawVoices[voice.index]) {
      utter.voice = rawVoices[voice.index];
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
