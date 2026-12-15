import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { MYTH_CASES } from '../data/energyData';

type Choice = 'illusion' | 'nuanced';

const BEST_SCORE_STORAGE_KEY = 'green_curtain_best_score_v1';

export function MythBusterGame() {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, Choice>>({});
  const [showSummary, setShowSummary] = useState<boolean>(false);
  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      const saved = window.localStorage.getItem(BEST_SCORE_STORAGE_KEY);
      return saved ? Number(saved) || 0 : 0;
    } catch {
      return 0;
    }
  });

  const currentCase = MYTH_CASES[currentIndex];
  const selectedChoice = answers[currentCase.id];
  const isAnswered = Boolean(selectedChoice);
  const isCorrect = selectedChoice === currentCase.correctAnswer;

  const answeredCount = Object.keys(answers).length;
  const correctCount = MYTH_CASES.reduce((acc, item) => {
    return acc + (answers[item.id] === item.correctAnswer ? 1 : 0);
  }, 0);

  useEffect(() => {
    if (showSummary && correctCount > bestScore) {
      setBestScore(correctCount);
      try {
        window.localStorage.setItem(BEST_SCORE_STORAGE_KEY, String(correctCount));
      } catch {
        // Ignore storage errors in restricted contexts
      }
    }
  }, [showSummary, correctCount, bestScore]);

  const handleVote = (choice: Choice) => {
    if (isAnswered) return;
    setAnswers((prev) => ({ ...prev, [currentCase.id]: choice }));
  };

  const handleNext = () => {
    if (currentIndex < MYTH_CASES.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setShowSummary(true);
    }
  };

  const handleReset = () => {
    setAnswers({});
    setCurrentIndex(0);
    setShowSummary(false);
  };

  return (
    <section id="myths" className="bg-white py-20 sm:py-24 border-b border-[#D8E2DC]">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between pb-10 border-b border-[#E6EEE9]">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-[#475650]">
              04. Myth Check <span aria-hidden="true" className="mx-1.5">·</span> Interactive Challenge
            </p>
            <h2
              className="mt-2.5 font-display text-3xl font-bold tracking-tight text-[#111916] sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              Illusion or grounded reality?
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#3E4C46]">
              Clean-energy debates are full of half-truths on both sides. Inspect six real-world statements and separate marketing illusions from honest engineering trade-offs.
            </p>
          </div>

          <div className="flex items-center gap-6 text-sm text-[#475650]">
            <div>
              <span className="text-xs block text-[#64746E]">Current Score</span>
              <span className="font-mono text-xl font-semibold tabular-nums text-[#111916]">
                {correctCount} / {MYTH_CASES.length}
              </span>
            </div>
            {bestScore > 0 && (
              <>
                <div className="h-7 w-[1px] bg-[#D8E2DC]" aria-hidden="true" />
                <div>
                  <span className="text-xs block text-[#64746E]">Personal Best</span>
                  <span className="font-mono text-xl font-semibold tabular-nums text-[#0B7A58]">
                    {bestScore} / {MYTH_CASES.length}
                  </span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Interactive Case Stage OR Final Summary */}
        {!showSummary ? (
          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            {/* Left Sidebar Progress Stepper (4 cols) */}
            <div className="lg:col-span-4 space-y-2">
              <p className="text-xs font-semibold text-[#54645E] pb-2">
                Case Index ({answeredCount} of {MYTH_CASES.length} inspected)
              </p>
              {MYTH_CASES.map((item, idx) => {
                const userChoice = answers[item.id];
                const isActive = idx === currentIndex;
                const itemCorrect = userChoice === item.correctAnswer;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors duration-150 cursor-pointer ${
                      isActive
                        ? 'border-[#111916] bg-[#111916] text-white'
                        : 'border-[#E2EAE5] bg-[#F7FAF8] text-[#25332E] hover:border-[#B8C7BE]'
                    }`}
                  >
                    <div className="min-w-0">
                      <span
                        className={`font-mono text-xs tabular-nums ${
                          isActive ? 'text-[#A7B4AE]' : 'text-[#64746E]'
                        }`}
                      >
                        0{idx + 1}.
                      </span>{' '}
                      <span className="text-sm font-medium truncate">{item.sourceContext}</span>
                    </div>
                    <span className="shrink-0">
                      {userChoice ? (
                        itemCorrect ? (
                          <CheckCircle2
                            className={`h-4 w-4 ${isActive ? 'text-[#5EEAD4]' : 'text-[#0B7A58]'}`}
                            aria-label="Answered correctly"
                          />
                        ) : (
                          <XCircle
                            className={`h-4 w-4 ${isActive ? 'text-[#FCD34D]' : 'text-[#C2590A]'}`}
                            aria-label="Answered incorrectly"
                          />
                        )
                      ) : (
                        <span
                          className={`font-mono text-xs ${
                            isActive ? 'text-white/70' : 'text-[#8E9B95]'
                          }`}
                        >
                          Open
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Active Myth Card (8 cols) */}
            <div className="lg:col-span-8 rounded-2xl border border-[#D8E2DC] bg-[#F7FAF8] p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#54645E]">
                <span>
                  Case <strong className="font-mono tabular-nums text-[#111916]">{currentIndex + 1}</strong> of {MYTH_CASES.length}
                  <span aria-hidden="true" className="mx-1.5">·</span>
                  Source: {currentCase.sourceContext}
                </span>
                <span className="font-mono tabular-nums">
                  {isAnswered ? 'Verdict Revealed' : 'Choose Your Verdict'}
                </span>
              </div>

              <blockquote className="mt-5 font-display text-2xl font-semibold leading-snug text-[#111916] sm:text-[1.75rem]">
                {currentCase.claim}
              </blockquote>

              {/* Verdict Choice Buttons */}
              <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => handleVote('illusion')}
                  disabled={isAnswered}
                  className={`flex min-h-[54px] items-center justify-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold whitespace-nowrap transition-colors duration-150 ${
                    isAnswered
                      ? selectedChoice === 'illusion'
                        ? currentCase.correctAnswer === 'illusion'
                          ? 'border-[#0B7A58] bg-[#0B7A58] text-white'
                          : 'border-[#C2590A] bg-[#C2590A] text-white'
                        : 'border-[#D8E2DC] bg-white/60 text-[#8E9B95] cursor-default'
                      : 'border-[#111916] bg-[#111916] text-white hover:bg-[#232F2B] cursor-pointer'
                  }`}
                >
                  <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Illusion (Hidden Catch)
                </button>

                <button
                  type="button"
                  onClick={() => handleVote('nuanced')}
                  disabled={isAnswered}
                  className={`flex min-h-[54px] items-center justify-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold whitespace-nowrap transition-colors duration-150 ${
                    isAnswered
                      ? selectedChoice === 'nuanced'
                        ? currentCase.correctAnswer === 'nuanced'
                          ? 'border-[#0B7A58] bg-[#0B7A58] text-white'
                          : 'border-[#C2590A] bg-[#C2590A] text-white'
                        : 'border-[#D8E2DC] bg-white/60 text-[#8E9B95] cursor-default'
                      : 'border-[#CBD8D0] bg-white text-[#111916] hover:border-[#111916] cursor-pointer'
                  }`}
                >
                  <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Grounded Reality
                </button>
              </div>

              {/* Instant Curtain Peel Explanation Panel */}
              {isAnswered && (
                <div className="mt-6 border-t border-[#D8E2DC] pt-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {isCorrect ? (
                        <CheckCircle2 className="h-5 w-5 text-[#0B7A58] shrink-0" aria-hidden="true" />
                      ) : (
                        <XCircle className="h-5 w-5 text-[#C2590A] shrink-0" aria-hidden="true" />
                      )}
                      <span
                        className={`font-display text-lg font-bold ${
                          isCorrect ? 'text-[#0B7A58]' : 'text-[#C2590A]'
                        }`}
                      >
                        {isCorrect ? 'Spot on — ' : 'Not quite — '}
                        {currentCase.verdictTitle}
                      </span>
                    </div>
                    <span className="font-mono text-xs font-medium text-[#3E4C46]">
                      {currentCase.keyStat}
                    </span>
                  </div>

                  <p className="mt-2 text-xs text-[#54645E]">
                    Behind the curtain: <strong className="text-[#111916]">{currentCase.hiddenSource}</strong>
                  </p>

                  <p className="mt-3 text-sm leading-relaxed text-[#25332E]">
                    {currentCase.explanation}
                  </p>

                  <div className="mt-6 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#54645E] hover:text-[#111916] cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      Start Over
                    </button>

                    <button
                      type="button"
                      onClick={handleNext}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#0B7A58] px-4 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 hover:bg-[#096448] cursor-pointer"
                    >
                      {currentIndex < MYTH_CASES.length - 1 ? 'Next Case' : 'View Final Results'}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Final Summary Screen */
          <div className="mt-10 rounded-2xl border border-[#D8E2DC] bg-[#F7FAF8] p-6 sm:p-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-[#D8E2DC] pb-6">
              <div>
                <p className="text-xs font-medium text-[#0B7A58]">Inspection Complete</p>
                <h3 className="mt-1 font-display text-2xl font-bold text-[#111916] sm:text-3xl">
                  You unmasked {correctCount} out of {MYTH_CASES.length} claims.
                </h3>
                <p className="mt-1 text-sm text-[#475650]">
                  {correctCount >= 5
                    ? 'Sharp eye. You spotted both greenwashing illusions and anti-renewable myths.'
                    : correctCount >= 3
                    ? 'Solid instincts. Energy supply chains hide plenty of counter-intuitive trade-offs.'
                    : 'Clean energy marketing is convincing for a reason—review the breakdown below.'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#111916] px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 hover:bg-[#232F2B] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Play Again
              </button>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
              {MYTH_CASES.map((item, idx) => {
                const gotRight = answers[item.id] === item.correctAnswer;
                return (
                  <div
                    key={item.id}
                    className="rounded-xl border border-[#E2EAE5] bg-white p-5"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono tabular-nums text-[#64746E]">
                        0{idx + 1}. {item.verdictTitle}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 font-semibold ${
                          gotRight ? 'text-[#0B7A58]' : 'text-[#C2590A]'
                        }`}
                      >
                        {gotRight ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Correct
                          </>
                        ) : (
                          <>
                            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            Missed
                          </>
                        )}
                      </span>
                    </div>
                    <p className="mt-2 font-display text-sm font-semibold text-[#111916]">
                      {item.claim}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[#475650]">
                      {item.explanation}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
