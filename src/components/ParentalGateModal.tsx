import React, { useMemo, useState } from 'react';
import { Lock, X } from 'lucide-react';

interface ParentalGateModalProps {
  onSuccess: () => void;
  onClose: () => void;
}

export const ParentalGateModal: React.FC<ParentalGateModalProps> = ({
  onSuccess,
  onClose,
}) => {
  const challenge = useMemo(() => {
    const a = 6 + Math.floor(Math.random() * 6);
    const b = 4 + Math.floor(Math.random() * 5);
    return { a, b, answer: a * b };
  }, []);

  const [input, setInput] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (Number(input.trim()) === challenge.answer) {
      setError('');
      onSuccess();
    } else {
      setError('Not quite right — ask a parent to solve this.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#163026]/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="surface-card w-full max-w-sm rounded-3xl p-6 animate-gentle-pop"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E8F4EE] text-[#0F6B4B]">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#163026]">
                Grown-ups Only
              </h2>
              <p className="text-xs text-[#4C665B]">
                Parent verification check
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close parental gate"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-[#4C665B] hover:bg-[#F4EFE3] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="rounded-2xl bg-[#FBF8F1] p-4 text-center border border-[#EFE9DA]">
            <p className="text-xs font-medium text-[#4C665B]">
              To open the Parent Dashboard, please solve:
            </p>
            <p className="mt-2 font-display text-3xl font-bold tabular-nums text-[#0F6B4B]">
              {challenge.a} × {challenge.b} = ?
            </p>
          </div>

          <div>
            <label htmlFor="parent-gate-input" className="sr-only">
              Answer
            </label>
            <input
              id="parent-gate-input"
              type="number"
              inputMode="numeric"
              autoFocus
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                if (error) setError('');
              }}
              placeholder="Enter answer"
              className="w-full min-h-[48px] rounded-xl border border-[#D8CCB0] bg-white px-4 text-center font-display text-xl font-bold tabular-nums text-[#163026] focus:border-[#0F6B4B] focus:outline-none focus:ring-2 focus:ring-[#0F6B4B]/20"
            />
            {error && (
              <p className="mt-2 text-center text-xs font-medium text-[#B33A2E]">
                {error}
              </p>
            )}
          </div>

          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 min-h-[46px] rounded-xl border border-[#D8CCB0] bg-white px-4 text-sm font-semibold text-[#4C665B] hover:bg-[#FBF8F1] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 min-h-[46px] rounded-xl bg-[#0F6B4B] px-4 text-sm font-semibold text-white hover:bg-[#0B5239] cursor-pointer"
            >
              Continue
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
