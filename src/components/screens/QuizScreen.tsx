import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, RotateCcw, Star, Volume2, XCircle } from 'lucide-react';
import { QUIZ_QUESTIONS } from '../../data/quizMannersVocab';
import { ProgressState, QuizQuestion } from '../../types';
import { playChime, speakText } from '../../utils/audio';

interface QuizScreenProps {
  state: ProgressState;
  onFinishQuiz: (category: string, score: number, total: number) => number;
}

export const QuizScreen: React.FC<QuizScreenProps> = ({ state, onFinishQuiz }) => {
  const categories = [
    { id: 'all', label: 'All Topics' },
    { id: 'quran', label: 'Quran' },
    { id: 'alphabet', label: 'Alphabet' },
    { id: 'duas', label: 'Duas' },
    { id: 'salah', label: 'Salah' },
    { id: 'stories', label: 'Stories' },
    { id: 'manners', label: 'Manners' },
  ];

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [earnedStars, setEarnedStars] = useState(0);

  const showBn = state.settings.languageMode !== 'en-ar';
  const showEn = state.settings.languageMode !== 'bn-ar';

  const pool: QuizQuestion[] = useMemo(() => {
    const filtered =
      selectedCategory === 'all'
        ? QUIZ_QUESTIONS
        : QUIZ_QUESTIONS.filter((q) => q.category === selectedCategory);
    return filtered.slice(0, 6);
  }, [selectedCategory]);

  const current = pool[index];

  const handleStart = (catId: string) => {
    setSelectedCategory(catId);
    setIndex(0);
    setPicked(null);
    setScore(0);
    setFinished(false);
    setEarnedStars(0);
    setStarted(true);
  };

  const handlePick = (optIndex: number) => {
    if (picked !== null || !current) return;
    setPicked(optIndex);
    if (optIndex === current.correctIndex) {
      setScore((s) => s + 1);
      playChime('correct', state.settings.soundEffects);
    } else {
      playChime('gentle', state.settings.soundEffects);
    }
  };

  const handleNext = () => {
    if (index + 1 >= pool.length) {
      const stars = onFinishQuiz(selectedCategory, score, pool.length);
      setEarnedStars(stars);
      setFinished(true);
      playChime('star', state.settings.soundEffects);
    } else {
      setIndex((i) => i + 1);
      setPicked(null);
    }
  };

  if (!started) {
    return (
      <div className="space-y-6 animate-gentle-pop">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#163026] sm:text-3xl">
            Islamic Quiz Game
          </h1>
          <p className="text-sm text-[#4C665B]">
            Choose a topic to answer cheerful multiple-choice questions and earn stars
          </p>
        </div>

        <div className="surface-card rounded-3xl p-6 sm:p-8 islamic-lattice">
          <h2 className="font-display text-lg font-bold text-[#163026]">Pick a Quiz Topic</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleStart(cat.id)}
                className="surface-card-interactive flex min-h-[76px] flex-col items-center justify-center rounded-2xl p-4 text-center cursor-pointer"
              >
                <span className="font-display text-base font-bold text-[#0F6B4B]">
                  {cat.label}
                </span>
                <span className="mt-0.5 text-xs text-[#4C665B] tabular-nums">
                  {cat.id === 'all'
                    ? '6 questions'
                    : `${QUIZ_QUESTIONS.filter((q) => q.category === cat.id).length} questions`}
                </span>
              </button>
            ))}
          </div>
        </div>

        {state.quizHistory.length > 0 && (
          <div className="surface-card rounded-3xl p-6">
            <h2 className="font-display text-base font-bold text-[#163026]">
              Recent Scores
            </h2>
            <div className="mt-3 divide-y divide-[#F4EFE3]">
              {state.quizHistory.slice(0, 5).map((attempt) => (
                <div
                  key={attempt.id}
                  className="flex items-center justify-between py-2.5 text-sm"
                >
                  <span className="capitalize font-medium text-[#163026]">
                    {attempt.category === 'all' ? 'All Topics' : attempt.category}
                  </span>
                  <span className="font-display font-bold tabular-nums text-[#0F6B4B]">
                    {attempt.score} / {attempt.total}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (finished) {
    const pct = pool.length ? Math.round((score / pool.length) * 100) : 0;
    return (
      <div className="surface-card mx-auto max-w-xl rounded-3xl p-8 text-center animate-gentle-pop islamic-lattice">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#FDF4DE] text-[#D99B26] animate-star-burst">
          <Award className="h-10 w-10" />
        </div>
        <h2 className="mt-4 font-display text-3xl font-extrabold text-[#163026]">
          MashAllah, Well Done!
        </h2>
        <p className="mt-2 font-bengali text-base font-semibold text-[#0F6B4B]">
          মাশাআল্লাহ! দারুণ চেষ্টা করেছ!
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-[#FBF8F1] p-4 border border-[#EFE9DA]">
            <p className="text-xs font-medium text-[#4C665B]">Your Score</p>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#0F6B4B]">
              {score} / {pool.length} ({pct}%)
            </p>
          </div>
          <div className="rounded-2xl bg-[#FDF4DE] p-4 border border-[#EAD59D]">
            <p className="text-xs font-medium text-[#7A530B]">Stars Earned</p>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#9A6B10] inline-flex items-center gap-1.5">
              <Star className="h-5 w-5 fill-[#D99B26] text-[#D99B26]" />
              +{earnedStars}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => handleStart(selectedCategory)}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-2xl bg-[#0F6B4B] px-5 text-sm font-bold text-white hover:bg-[#0B5239] cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            Play Again
          </button>
          <button
            type="button"
            onClick={() => setStarted(false)}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-2xl border border-[#D8CCB0] bg-white px-5 text-sm font-bold text-[#163026] hover:bg-[#FBF8F1] cursor-pointer"
          >
            Choose Topic
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5 animate-gentle-pop">
      <div className="flex items-center justify-between text-sm">
        <button
          type="button"
          onClick={() => setStarted(false)}
          className="font-semibold text-[#4C665B] hover:text-[#163026] cursor-pointer min-h-[40px]"
        >
          ← Topics
        </button>
        <span className="font-display font-bold tabular-nums text-[#0F6B4B]">
          Question {index + 1} / {pool.length} · Score {score}
        </span>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-[#EFE9DA]">
        <div
          className="h-full rounded-full bg-[#0F6B4B] transition-all duration-300"
          style={{ width: `${((index + 1) / pool.length) * 100}%` }}
        />
      </div>

      <div className="surface-card rounded-3xl p-6 sm:p-8">
        <div className="flex items-start justify-between gap-3">
          <div>
            {showEn && (
              <h2 className="font-display text-xl font-bold text-[#163026] sm:text-2xl">
                {current.questionEn}
              </h2>
            )}
            {showBn && (
              <p className="mt-1.5 font-bengali text-base font-semibold text-[#0F6B4B]">
                {current.questionBn}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => speakText(current.questionEn, 'en-US', state.settings.audioSpeed)}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E8F4EE] text-[#0F6B4B] hover:bg-[#D4ECDF] cursor-pointer"
            aria-label="Read question aloud"
          >
            <Volume2 className="h-5 w-5" />
          </button>
        </div>

        {current.arabicHint && (
          <div className="mt-4 rounded-2xl bg-[#FBF8F1] p-3 text-center border border-[#EFE9DA]">
            <p className="font-arabic text-2xl font-bold text-[#0F6B4B]">{current.arabicHint}</p>
          </div>
        )}

        <div className="mt-5 grid grid-cols-1 gap-3">
          {current.options.map((opt, idx) => {
            const isPicked = picked === idx;
            const isRight = idx === current.correctIndex;
            let styleClass =
              'border-[#E6DEC9] bg-white text-[#163026] hover:bg-[#FBF8F1] hover:border-[#CFC3A8]';
            if (picked !== null) {
              if (isRight) {
                styleClass = 'border-[#0F6B4B] bg-[#E8F4EE] text-[#0B5239]';
              } else if (isPicked && !isRight) {
                styleClass = 'border-[#C45346] bg-[#FCEEEB] text-[#8E2F24]';
              } else {
                styleClass = 'border-[#EFE9DA] bg-[#FBF8F1] text-[#7D8C85]';
              }
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={picked !== null}
                onClick={() => handlePick(idx)}
                className={`flex min-h-[56px] w-full items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3 text-left transition cursor-pointer disabled:cursor-default ${styleClass}`}
              >
                <div>
                  {showEn && <p className="font-display text-base font-bold">{opt.labelEn}</p>}
                  {showBn && <p className="font-bengali text-sm font-medium">{opt.labelBn}</p>}
                </div>
                {picked !== null && isRight && <CheckCircle2 className="h-5 w-5 shrink-0 text-[#0F6B4B]" />}
                {picked !== null && isPicked && !isRight && (
                  <XCircle className="h-5 w-5 shrink-0 text-[#C45346]" />
                )}
              </button>
            );
          })}
        </div>

        {picked !== null && (
          <div className="mt-5 rounded-2xl bg-[#FDF4DE] border border-[#EAD59D] p-4 animate-gentle-pop">
            <p className="text-xs font-bold text-[#7A530B]">
              {picked === current.correctIndex ? 'Great job!' : 'Good try — let us learn!'} ·{' '}
              {current.source}
            </p>
            {showEn && <p className="mt-1 text-sm text-[#163026]">{current.explanationEn}</p>}
            {showBn && (
              <p className="mt-1 font-bengali text-sm text-[#6F4C0B]">
                {current.explanationBn}
              </p>
            )}
            <button
              type="button"
              onClick={handleNext}
              className="mt-4 w-full min-h-[46px] rounded-xl bg-[#0F6B4B] px-4 text-sm font-bold text-white hover:bg-[#0B5239] cursor-pointer"
            >
              {index + 1 >= pool.length ? 'See Results' : 'Next Question'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
