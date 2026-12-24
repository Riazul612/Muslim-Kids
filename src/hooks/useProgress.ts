import { useCallback, useEffect, useState } from 'react';
import { LearnableModuleKey, ProgressState, QuizAttempt } from '../types';

const STORAGE_KEY = 'little_muslim_progress_v1';

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayKey(): string {
  const now = new Date();
  now.setDate(now.getDate() - 1);
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createInitialProgress(): ProgressState {
  const today = getTodayKey();
  return {
    profile: {
      name: 'Little Explorer',
      ageGroup: '6-8',
    },
    stars: 3,
    streakDays: 1,
    lastActiveDate: today,
    dailyMinutesByDate: { [today]: 2 },
    learnedLetters: ['alif'],
    learnedSurahs: [],
    memorizedAyahs: [],
    downloadedSurahs: [],
    learnedDuas: ['before-eating'],
    completedStories: [],
    completedWuduSteps: [],
    completedSalahSteps: [],
    learnedManners: [],
    learnedVocab: ['v-1'],
    quizHistory: [],
    settings: {
      languageMode: 'trilingual',
      fontScale: 'normal',
      audioSpeed: 0.72,
      selectedArabicVoiceURI: '',
      soundEffects: true,
      dailyGoalMinutes: 15,
      enabledModules: {
        alphabet: true,
        quran: true,
        duas: true,
        stories: true,
        salah: true,
        quiz: true,
        manners: true,
        vocabulary: true,
      },
    },
  };
}

function loadProgress(): ProgressState {
  const base = createInitialProgress();
  if (typeof window === 'undefined') return base;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    const today = getTodayKey();
    const yesterday = getYesterdayKey();

    let streak = typeof parsed.streakDays === 'number' ? parsed.streakDays : 1;
    if (parsed.lastActiveDate === today) {
      streak = Math.max(1, streak);
    } else if (parsed.lastActiveDate === yesterday) {
      streak = Math.max(1, streak) + 1;
    } else if (parsed.lastActiveDate) {
      streak = 1;
    }

    return {
      ...base,
      ...parsed,
      profile: { ...base.profile, ...(parsed.profile || {}) },
      settings: {
        ...base.settings,
        ...(parsed.settings || {}),
        enabledModules: {
          ...base.settings.enabledModules,
          ...(parsed.settings?.enabledModules || {}),
        },
      },
      lastActiveDate: today,
      streakDays: streak,
      dailyMinutesByDate: { ...(parsed.dailyMinutesByDate || {}) },
      learnedLetters: Array.isArray(parsed.learnedLetters) ? parsed.learnedLetters : base.learnedLetters,
      learnedSurahs: Array.isArray(parsed.learnedSurahs) ? parsed.learnedSurahs : [],
      memorizedAyahs: Array.isArray(parsed.memorizedAyahs) ? parsed.memorizedAyahs : [],
      downloadedSurahs: Array.isArray(parsed.downloadedSurahs) ? parsed.downloadedSurahs : [],
      learnedDuas: Array.isArray(parsed.learnedDuas) ? parsed.learnedDuas : base.learnedDuas,
      completedStories: Array.isArray(parsed.completedStories) ? parsed.completedStories : [],
      completedWuduSteps: Array.isArray(parsed.completedWuduSteps) ? parsed.completedWuduSteps : [],
      completedSalahSteps: Array.isArray(parsed.completedSalahSteps) ? parsed.completedSalahSteps : [],
      learnedManners: Array.isArray(parsed.learnedManners) ? parsed.learnedManners : [],
      learnedVocab: Array.isArray(parsed.learnedVocab) ? parsed.learnedVocab : base.learnedVocab,
      quizHistory: Array.isArray(parsed.quizHistory) ? parsed.quizHistory : [],
    };
  } catch {
    return base;
  }
}

export function useProgress() {
  const [state, setState] = useState<ProgressState>(loadProgress);

  // Persist locally
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // storage quota or privacy mode fallback
    }
  }, [state]);

  // Apply font scale CSS variable on root
  useEffect(() => {
    const map = { normal: '1', large: '1.1', xlarge: '1.2' };
    document.documentElement.style.setProperty('--lm-font-scale', map[state.settings.fontScale] || '1');
  }, [state.settings.fontScale]);

  // Track active learning time locally every 60 seconds
  useEffect(() => {
    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        const today = getTodayKey();
        setState((prev) => ({
          ...prev,
          lastActiveDate: today,
          dailyMinutesByDate: {
            ...prev.dailyMinutesByDate,
            [today]: (prev.dailyMinutesByDate[today] || 0) + 1,
          },
        }));
      }
    }, 60_000);
    return () => window.clearInterval(interval);
  }, []);

  const toggleInList = useCallback(
    (
      key:
        | 'learnedLetters'
        | 'learnedSurahs'
        | 'memorizedAyahs'
        | 'downloadedSurahs'
        | 'learnedDuas'
        | 'completedStories'
        | 'completedWuduSteps'
        | 'completedSalahSteps'
        | 'learnedManners'
        | 'learnedVocab',
      id: string,
      starReward = 0
    ) => {
      let earned = false;
      setState((prev) => {
        const exists = prev[key].includes(id);
        const nextList = exists ? prev[key].filter((x) => x !== id) : [...prev[key], id];
        if (!exists && starReward > 0) earned = true;
        return {
          ...prev,
          [key]: nextList,
          stars: !exists ? prev.stars + starReward : prev.stars,
        };
      });
      return earned;
    },
    []
  );

  const addUniqueWithReward = useCallback(
    (
      key:
        | 'learnedLetters'
        | 'learnedSurahs'
        | 'completedStories'
        | 'learnedManners'
        | 'downloadedSurahs',
      id: string,
      starReward = 0
    ) => {
      let earned = false;
      setState((prev) => {
        if (prev[key].includes(id)) return prev;
        if (starReward > 0) earned = true;
        return {
          ...prev,
          [key]: [...prev[key], id],
          stars: prev.stars + starReward,
        };
      });
      return earned;
    },
    []
  );

  const removeDownloadedSurah = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      downloadedSurahs: prev.downloadedSurahs.filter((x) => x !== id),
    }));
  }, []);

  const recordQuizAttempt = useCallback((category: string, score: number, total: number) => {
    const attempt: QuizAttempt = {
      id: `quiz-${Date.now()}`,
      category,
      score,
      total,
      dateISO: new Date().toISOString(),
    };
    const bonusStars = Math.max(1, score);
    setState((prev) => ({
      ...prev,
      stars: prev.stars + bonusStars,
      quizHistory: [attempt, ...prev.quizHistory].slice(0, 30),
    }));
    return bonusStars;
  }, []);

  const updateSettings = useCallback((patch: Partial<ProgressState['settings']>) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...patch,
      },
    }));
  }, []);

  const toggleModule = useCallback((moduleKey: LearnableModuleKey) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        enabledModules: {
          ...prev.settings.enabledModules,
          [moduleKey]: !prev.settings.enabledModules[moduleKey],
        },
      },
    }));
  }, []);

  const updateProfile = useCallback((patch: Partial<ProgressState['profile']>) => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        ...patch,
      },
    }));
  }, []);

  const resetProgress = useCallback(() => {
    const fresh = createInitialProgress();
    setState((prev) => ({
      ...fresh,
      profile: prev.profile,
      settings: prev.settings,
    }));
  }, []);

  const todayMinutes = state.dailyMinutesByDate[getTodayKey()] || 0;

  return {
    state,
    todayMinutes,
    toggleInList,
    addUniqueWithReward,
    removeDownloadedSurah,
    recordQuizAttempt,
    updateSettings,
    toggleModule,
    updateProfile,
    resetProgress,
  };
}
