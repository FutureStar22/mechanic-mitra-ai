import React, { useState } from 'react';
import {
  GraduationCap,
  CheckCircle2,
  XCircle,
  ArrowRight,
  ArrowLeft,
  Lightbulb,
  RotateCcw,
  Home,
  Award,
  Check,
  X,
  BookOpen
} from 'lucide-react';
import { MMV_QUIZ_BANK } from '../constants';
import { useWorkshop } from '../context/WorkshopContext';

interface LearnModeProps {
  setActiveTab?: (tab: string) => void;
}

export const LearnMode: React.FC<LearnModeProps> = ({ setActiveTab }) => {
  const { t, language } = useWorkshop();

  // Load language-specific questions (switching language does not reset user's progress)
  const questions = MMV_QUIZ_BANK[language] || MMV_QUIZ_BANK.english;
  const totalQuestions = questions.length;

  // Quiz progression state
  const [currentIdx, setCurrentIdx] = useState(0);
  const [userAnswers, setUserAnswers] = useState<(number | null)[]>(new Array(totalQuestions).fill(null));
  const [hasCheckedCurrent, setHasCheckedCurrent] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isReviewMode, setIsReviewMode] = useState(false);
  const [reviewIdx, setReviewIdx] = useState(0);

  // Compute score deterministically from userAnswers against correctIndex (eliminates duplicate scoring)
  const correctCount = userAnswers.reduce((count, ans, idx) => {
    if (idx < totalQuestions && ans !== null && ans === questions[idx].correctIndex) {
      return count + 1;
    }
    return count;
  }, 0);

  const incorrectCount = userAnswers.reduce((count, ans, idx) => {
    if (idx < totalQuestions && ans !== null && ans !== questions[idx].correctIndex) {
      return count + 1;
    }
    return count;
  }, 0);

  // Format percentage: 3/3 -> 100%, 2/3 -> 66.7%, 0/3 -> 0%
  const percentageStr =
    correctCount === totalQuestions
      ? '100%'
      : correctCount === 0
      ? '0%'
      : `${((correctCount / totalQuestions) * 100).toFixed(1)}%`;

  const activeQ = questions[currentIdx] || questions[0];
  const selectedOpt = userAnswers[currentIdx];

  // Option selection
  const handleSelectOption = (idx: number) => {
    if (hasCheckedCurrent || isCompleted) return;
    setUserAnswers((prev) => {
      const copy = [...prev];
      copy[currentIdx] = idx;
      return copy;
    });
  };

  // Submit answer for evaluation on current question
  const handleCheckAnswer = () => {
    if (selectedOpt === null) return;
    setHasCheckedCurrent(true);
  };

  // Move to next question or finish quiz on final question
  const handleNextOrFinish = () => {
    if (currentIdx < totalQuestions - 1) {
      setCurrentIdx((prev) => prev + 1);
      setHasCheckedCurrent(userAnswers[currentIdx + 1] !== null);
    } else {
      // Reached end of quiz: Display Quiz Completed screen without looping
      setIsCompleted(true);
    }
  };

  // Reset quiz progress explicitly when user selects Try Again
  const handleTryAgain = () => {
    setCurrentIdx(0);
    setUserAnswers(new Array(totalQuestions).fill(null));
    setHasCheckedCurrent(false);
    setIsCompleted(false);
    setIsReviewMode(false);
    setReviewIdx(0);
  };

  // Enter Review Mode
  const handleStartReview = () => {
    setIsReviewMode(true);
    setReviewIdx(0);
  };

  // Exit Review Mode back to Summary
  const handleExitReview = () => {
    setIsReviewMode(false);
  };

  // Learning feedback text based on final score
  const getFeedbackMessage = () => {
    if (correctCount === totalQuestions) return t.quiz.feedbackHigh;
    if (correctCount >= Math.ceil(totalQuestions / 2)) return t.quiz.feedbackMed;
    return t.quiz.feedbackLow;
  };

  // ==========================================
  // VIEW 1: ANSWER REVIEW VIEW
  // ==========================================
  if (isCompleted && isReviewMode) {
    const revQ = questions[reviewIdx];
    const userChoice = userAnswers[reviewIdx];
    const isUserCorrect = userChoice === revQ.correctIndex;

    return (
      <div className="p-4 sm:p-6 max-w-3xl mx-auto space-y-5">
        {/* Header Navigation */}
        <div className="flex items-center justify-between">
          <button
            onClick={handleExitReview}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-workshop-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-mitra-500" />
            <span>{t.quiz.backToSummary}</span>
          </button>

          <span className="text-xs font-bold px-3 py-1 rounded-full bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300">
            {t.quiz.reviewingTitle} ({reviewIdx + 1} / {totalQuestions})
          </span>
        </div>

        {/* Review Question Card */}
        <div className="p-6 rounded-3xl bg-white dark:bg-workshop-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-purple-600 dark:text-purple-400">
              {revQ.category}
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-full font-bold text-[11px] flex items-center gap-1 ${
                isUserCorrect
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                  : 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300'
              }`}
            >
              {isUserCorrect ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>{t.quiz.correctBadge}</span>
                </>
              ) : (
                <>
                  <X className="w-3.5 h-3.5" />
                  <span>{t.quiz.incorrectBadge}</span>
                </>
              )}
            </span>
          </div>

          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
            {revQ.question}
          </h2>

          {/* Options Display with explicit correct/user tags */}
          <div className="space-y-2.5 pt-1">
            {revQ.options.map((opt, i) => {
              const isCorrect = i === revQ.correctIndex;
              const isUserPick = i === userChoice;

              let style =
                'bg-slate-50 dark:bg-workshop-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300';
              if (isCorrect) {
                style =
                  'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-bold';
              } else if (isUserPick && !isCorrect) {
                style =
                  'bg-red-50 dark:bg-red-950/40 border-red-400 text-red-900 dark:text-red-200';
              }

              return (
                <div
                  key={i}
                  className={`p-3.5 rounded-2xl border text-xs sm:text-sm flex items-start justify-between gap-3 ${style}`}
                >
                  <div className="flex-1">
                    <span>{opt}</span>
                    {isUserPick && (
                      <span className="block text-[11px] font-bold mt-1 text-slate-500 dark:text-slate-400">
                        • {t.quiz.yourAnswer}
                      </span>
                    )}
                  </div>
                  {isCorrect && (
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-emerald-200 dark:bg-emerald-900 text-emerald-900 dark:text-emerald-200 flex-shrink-0">
                      {t.quiz.correctAnswer}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Detailed Explanation */}
          <div className="p-4 rounded-2xl bg-slate-100 dark:bg-workshop-800 text-xs space-y-2 pt-3">
            <p className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-mitra-500" />
              <span>Technical Explanation:</span>
            </p>
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
              {revQ.explanation}
            </p>
            <p className="text-purple-700 dark:text-purple-300 font-semibold flex items-center gap-1 pt-1 border-t border-slate-200 dark:border-slate-700">
              <Lightbulb className="w-3.5 h-3.5 flex-shrink-0" />
              <span>{t.quiz.shopTip}: {revQ.practicalTip}</span>
            </p>
          </div>

          {/* Stepping through review questions */}
          <div className="pt-2 flex items-center justify-between">
            <button
              onClick={() => setReviewIdx((prev) => Math.max(0, prev - 1))}
              disabled={reviewIdx === 0}
              className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-workshop-800 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Previous</span>
            </button>

            <div className="flex gap-1.5">
              {questions.map((_, dotIdx) => (
                <button
                  key={dotIdx}
                  onClick={() => setReviewIdx(dotIdx)}
                  className={`w-6 h-6 rounded-lg text-xs font-bold transition-all ${
                    dotIdx === reviewIdx
                      ? 'bg-mitra-500 text-white'
                      : userAnswers[dotIdx] === questions[dotIdx].correctIndex
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                      : 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
                  }`}
                >
                  {dotIdx + 1}
                </button>
              ))}
            </div>

            {reviewIdx < totalQuestions - 1 ? (
              <button
                onClick={() => setReviewIdx((prev) => Math.min(totalQuestions - 1, prev + 1))}
                className="px-4 py-2 rounded-xl bg-mitra-500 hover:bg-mitra-600 text-white text-xs font-bold flex items-center gap-1"
              >
                <span>Next</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                onClick={handleExitReview}
                className="px-4 py-2 rounded-xl bg-mitra-500 hover:bg-mitra-600 text-white text-xs font-bold"
              >
                <span>{t.quiz.backToSummary}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // VIEW 2: QUIZ COMPLETED SCORECARD VIEW
  // ==========================================
  if (isCompleted) {
    return (
      <div className="p-4 sm:p-6 max-w-3xl mx-auto space-y-6">
        {/* Completed Banner */}
        <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-purple-600 to-indigo-700 text-white space-y-2 shadow-md text-center sm:text-left">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-white text-xs font-bold">
            <Award className="w-3.5 h-3.5" />
            <span>MMV Learning Milestone</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {t.quiz.completedTitle}
          </h1>
          <p className="text-xs sm:text-sm text-purple-100">
            {t.quiz.completedSubtitle}
          </p>
        </div>

        {/* Scorecard Grid */}
        <div className="p-6 rounded-3xl bg-white dark:bg-workshop-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-workshop-800 border border-slate-200 dark:border-slate-700">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">
                {t.quiz.totalQuestions}
              </span>
              <span className="text-2xl font-extrabold text-slate-900 dark:text-white font-mono mt-1 block">
                {totalQuestions}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
              <span className="text-[10px] uppercase font-bold text-emerald-700 dark:text-emerald-300 block">
                {t.quiz.correctAnswers}
              </span>
              <span className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 font-mono mt-1 block">
                {correctCount}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800">
              <span className="text-[10px] uppercase font-bold text-red-700 dark:text-red-300 block">
                {t.quiz.incorrectAnswers}
              </span>
              <span className="text-2xl font-extrabold text-red-600 dark:text-red-400 font-mono mt-1 block">
                {incorrectCount}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800">
              <span className="text-[10px] uppercase font-bold text-purple-700 dark:text-purple-300 block">
                {t.quiz.percentage}
              </span>
              <span className="text-2xl font-extrabold text-purple-600 dark:text-purple-300 font-mono mt-1 block">
                {percentageStr}
              </span>
            </div>
          </div>

          {/* Simple Learning Feedback */}
          <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 text-xs space-y-1">
            <span className="font-bold text-blue-800 dark:text-blue-300 flex items-center gap-1.5">
              <Lightbulb className="w-4 h-4 text-mitra-500" />
              <span>Mitra's Assessment:</span>
            </span>
            <p className="text-blue-950 dark:text-blue-200 text-xs sm:text-sm leading-relaxed">
              {getFeedbackMessage()}
            </p>
          </div>

          {/* Three Required Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <button
              onClick={handleStartReview}
              className="p-3.5 rounded-2xl bg-white dark:bg-workshop-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 font-bold text-xs sm:text-sm border border-slate-200 dark:border-slate-700 flex items-center justify-center gap-2 shadow-xs transition-all"
            >
              <BookOpen className="w-4 h-4 text-purple-500" />
              <span>{t.quiz.reviewAnswers}</span>
            </button>

            <button
              onClick={handleTryAgain}
              className="p-3.5 rounded-2xl bg-mitra-500 hover:bg-mitra-600 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition-all"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{t.quiz.tryAgain}</span>
            </button>

            <button
              onClick={() => setActiveTab && setActiveTab('home')}
              className="p-3.5 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-workshop-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 border border-slate-200 dark:border-slate-700 transition-all"
            >
              <Home className="w-4 h-4 text-mitra-500" />
              <span>{t.quiz.backToHome}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // VIEW 3: ACTIVE QUIZ QUESTION VIEW
  // ==========================================
  return (
    <div className="p-4 sm:p-6 max-w-3xl mx-auto space-y-5">
      {/* Top Bar with Home and Progress */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setActiveTab && setActiveTab('home')}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-workshop-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 text-mitra-500" />
          <span>{t.home}</span>
        </button>

        <span className="text-xs font-bold px-3 py-1 rounded-full bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300">
          Score: {correctCount} / {totalQuestions}
        </span>
      </div>

      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          <GraduationCap className="w-6 h-6 text-purple-500" /> {t.quiz.title}
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
          {t.quiz.subtitle}
        </p>
      </div>

      {/* Question Card */}
      <div className="p-6 rounded-3xl bg-white dark:bg-workshop-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="font-semibold text-slate-500 dark:text-slate-400">
            {t.quiz.questionOf.replace('{current}', String(currentIdx + 1)).replace('{total}', String(totalQuestions))}
          </span>
          <span className="font-semibold text-purple-600 dark:text-purple-400">
            {activeQ.category}
          </span>
        </div>

        <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
          {activeQ.question}
        </h2>

        {/* Options List */}
        <div className="space-y-2.5">
          {activeQ.options.map((opt, i) => {
            const isSelected = selectedOpt === i;
            const isCorrect = i === activeQ.correctIndex;

            let style =
              'bg-slate-50 dark:bg-workshop-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-slate-300';
            if (hasCheckedCurrent) {
              if (isCorrect) {
                style =
                  'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-800 dark:text-emerald-200 font-bold';
              } else if (isSelected) {
                style =
                  'bg-red-50 dark:bg-red-950/40 border-red-500 text-red-800 dark:text-red-200';
              }
            } else if (isSelected) {
              style =
                'bg-blue-50 dark:bg-blue-950/40 border-mitra-500 text-mitra-700 dark:text-mitra-300 font-bold shadow-xs';
            }

            return (
              <button
                key={i}
                onClick={() => handleSelectOption(i)}
                disabled={hasCheckedCurrent}
                className={`w-full text-left p-3.5 rounded-2xl border text-xs sm:text-sm flex items-center justify-between transition-all ${style}`}
              >
                <span>{opt}</span>
                {hasCheckedCurrent && isCorrect && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 ml-2" />
                )}
                {hasCheckedCurrent && isSelected && !isCorrect && (
                  <XCircle className="w-4 h-4 text-red-500 flex-shrink-0 ml-2" />
                )}
              </button>
            );
          })}
        </div>

        {/* ELI15 Explanation after checking answer */}
        {hasCheckedCurrent && (
          <div className="p-4 rounded-2xl bg-slate-100 dark:bg-workshop-800 text-xs space-y-1.5 pt-3">
            <p className="font-bold text-slate-900 dark:text-white">
              {selectedOpt === activeQ.correctIndex
                ? '🎉 Exactly right!'
                : '❌ Not quite right.'}
            </p>
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
              {activeQ.simpleExplanation}
            </p>
            <p className="text-purple-700 dark:text-purple-300 font-semibold flex items-center gap-1 pt-1 border-t border-slate-200 dark:border-slate-700">
              <Lightbulb className="w-3.5 h-3.5 flex-shrink-0" />
              <span>{t.quiz.shopTip}: {activeQ.practicalTip}</span>
            </p>
          </div>
        )}

        {/* Action Button: Check Answer or Next Question / Finish Quiz */}
        <div className="pt-2 flex justify-end">
          {!hasCheckedCurrent ? (
            <button
              onClick={handleCheckAnswer}
              disabled={selectedOpt === null}
              className="px-5 py-2.5 rounded-xl bg-mitra-500 hover:bg-mitra-600 disabled:opacity-40 text-white font-bold text-xs shadow-sm transition-all"
            >
              {t.quiz.checkAnswer}
            </button>
          ) : (
            <button
              onClick={handleNextOrFinish}
              className="px-5 py-2.5 rounded-xl bg-mitra-500 hover:bg-mitra-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all"
            >
              <span>{currentIdx < totalQuestions - 1 ? t.quiz.nextQuestion : t.quiz.finishQuiz}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
