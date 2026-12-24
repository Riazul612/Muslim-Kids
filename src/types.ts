export type ScreenId =
  | 'home'
  | 'alphabet'
  | 'quran'
  | 'duas'
  | 'stories'
  | 'salah'
  | 'quiz'
  | 'manners'
  | 'vocabulary'
  | 'rewards'
  | 'parent'
  | 'settings';

export type LanguageMode = 'trilingual' | 'bn-ar' | 'en-ar';

export type FontScale = 'normal' | 'large' | 'xlarge';

export type LearnableModuleKey =
  | 'alphabet'
  | 'quran'
  | 'duas'
  | 'stories'
  | 'salah'
  | 'quiz'
  | 'manners'
  | 'vocabulary';

export interface ChildProfile {
  name: string;
  ageGroup: '3-5' | '6-8' | '9-12';
}

export interface QuizAttempt {
  id: string;
  category: string;
  score: number;
  total: number;
  dateISO: string;
}

export interface AppSettings {
  languageMode: LanguageMode;
  fontScale: FontScale;
  audioSpeed: number;
  selectedArabicVoiceURI?: string;
  soundEffects: boolean;
  dailyGoalMinutes: number;
  enabledModules: Record<LearnableModuleKey, boolean>;
}

export interface ProgressState {
  profile: ChildProfile;
  stars: number;
  streakDays: number;
  lastActiveDate: string;
  dailyMinutesByDate: Record<string, number>;
  learnedLetters: string[];
  learnedSurahs: string[];
  memorizedAyahs: string[];
  downloadedSurahs: string[];
  learnedDuas: string[];
  completedStories: string[];
  completedWuduSteps: string[];
  completedSalahSteps: string[];
  learnedManners: string[];
  learnedVocab: string[];
  quizHistory: QuizAttempt[];
  settings: AppSettings;
}

export interface ArabicLetter {
  id: string;
  letter: string;
  nameEn: string;
  nameBn: string;
  translit: string;
  fatha: string;
  fathaSound: string;
  fathaBn: string;
  kasra: string;
  kasraSound: string;
  kasraBn: string;
  damma: string;
  dammaSound: string;
  dammaBn: string;
  exampleAr: string;
  exampleTranslit: string;
  exampleEn: string;
  exampleBn: string;
}

export interface QuranAyah {
  numberInSurah: number;
  globalAyah: number;
  arabic: string;
  translitEn: string;
  pronunciationBn: string;
  meaningEn: string;
  meaningBn: string;
}

export interface QuranSurah {
  id: string;
  surahNumber: number;
  nameAr: string;
  nameEn: string;
  nameBn: string;
  revelationType: 'Makki' | 'Madani';
  ayahCount: number;
  virtueEn: string;
  virtueBn: string;
  ayahs: QuranAyah[];
}

export interface DailyDua {
  id: string;
  category: string;
  titleEn: string;
  titleBn: string;
  arabic: string;
  translitEn: string;
  pronunciationBn: string;
  meaningEn: string;
  meaningBn: string;
  source: string;
}

export interface StoryPage {
  headingEn: string;
  headingBn: string;
  textEn: string;
  textBn: string;
  arabicPhrase?: string;
}

export interface IslamicStory {
  id: string;
  titleEn: string;
  titleBn: string;
  subtitleEn: string;
  ageRange: string;
  readTime: string;
  image: string;
  imageAlt: string;
  moralEn: string;
  moralBn: string;
  sourceNote: string;
  pages: StoryPage[];
}

export interface PrayerStep {
  id: string;
  order: number;
  titleEn: string;
  titleBn: string;
  descEn: string;
  descBn: string;
  arabic?: string;
  translitEn?: string;
  pronunciationBn?: string;
  meaningEn?: string;
  meaningBn?: string;
  repeatCount?: string;
  postureKey?: 'intent' | 'hands' | 'mouth' | 'nose' | 'face' | 'arms' | 'head' | 'ears' | 'feet' | 'takbir' | 'qiyam' | 'ruku' | 'itidal' | 'sujud' | 'jalsah' | 'tashahhud' | 'salam';
}

export interface QuizQuestion {
  id: string;
  category: 'alphabet' | 'quran' | 'duas' | 'salah' | 'stories' | 'manners';
  questionEn: string;
  questionBn: string;
  arabicHint?: string;
  options: { labelEn: string; labelBn: string }[];
  correctIndex: number;
  explanationEn: string;
  explanationBn: string;
  source: string;
}

export interface MannerLesson {
  id: string;
  titleEn: string;
  titleBn: string;
  arabicPhrase: string;
  translitEn: string;
  pronunciationBn: string;
  summaryEn: string;
  summaryBn: string;
  hadithOrVerseEn: string;
  hadithOrVerseBn: string;
  source: string;
  scenarioQuestionEn: string;
  scenarioQuestionBn: string;
  choices: {
    labelEn: string;
    labelBn: string;
    isBest: boolean;
    feedbackEn: string;
    feedbackBn: string;
  }[];
}

export interface VocabItem {
  id: string;
  category: 'greetings' | 'family' | 'nature' | 'worship' | 'food' | 'numbers';
  arabic: string;
  translitEn: string;
  pronunciationBn: string;
  english: string;
  bengali: string;
}

export interface BadgeDef {
  id: string;
  titleEn: string;
  titleBn: string;
  requirementEn: string;
  color: string;
  iconKey: 'book' | 'star' | 'heart' | 'moon' | 'award' | 'sun' | 'compass' | 'sparkles';
  isUnlocked: (state: ProgressState) => boolean;
}
