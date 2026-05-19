"use client";

import { useState, useEffect, useCallback } from "react";
import { cn } from "@/lib/utils";
import { getTodaySchedule } from "@/lib/learn/scheduler";
import {
  getAdaptiveQuestions,
  fetchDynamicQuestions,
  recordAnswer,
  updateStreak,
} from "@/lib/learn/questions";
import { calculateXP, EXPECTED_TIME } from "@/lib/learn/xp";
import { getQualityRating } from "@/lib/learn/sm2";
import type { Question } from "@/lib/learn/supabase";
import {
  CheckCircle2,
  XCircle,
  Clock,
  ArrowRight,
  Zap,
  RotateCcw,
  Sparkles,
} from "lucide-react";

export default function QuizSession() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [startTime, setStartTime] = useState(Date.now());
  const [sessionXP, setSessionXP] = useState(0);
  const [consecutiveCorrect, setConsecutiveCorrect] = useState(0);
  const [results, setResults] = useState<{ correct: boolean; xp: number }[]>(
    []
  );
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [sessionComplete, setSessionComplete] = useState(false);
  const [timer, setTimer] = useState(0);
  const [seenIds, setSeenIds] = useState<string[]>([]);

  useEffect(() => {
    const schedule = getTodaySchedule();
    getAdaptiveQuestions(schedule.subject, 10)
      .then((qs) => {
        setQuestions(qs);
        setSeenIds(qs.map((q) => q.id));
        setLoading(false);
        setStartTime(Date.now());
      })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (loading || sessionComplete) return;
    const interval = setInterval(() => setTimer((t) => t + 1), 1000);
    return () => clearInterval(interval);
  }, [loading, sessionComplete]);

  const currentQuestion = questions[currentIndex];

  const handleAnswer = useCallback(
    async (answer: string) => {
      if (showResult) return;
      setSelectedAnswer(answer);
      setShowResult(true);

      const timeMs = Date.now() - startTime;
      const correct = answer === currentQuestion.answer;

      const newConsecutive = correct ? consecutiveCorrect + 1 : 0;
      setConsecutiveCorrect(newConsecutive);

      const xp = calculateXP({
        correct,
        difficulty: currentQuestion.difficulty,
        timeMs,
        expectedTimeMs: EXPECTED_TIME[currentQuestion.difficulty],
        consecutiveCorrect: newConsecutive,
        firstTry: true,
      });

      setSessionXP((prev) => prev + xp);
      setResults((prev) => [...prev, { correct, xp }]);

      const quality = getQualityRating(
        correct,
        timeMs,
        currentQuestion.difficulty
      );
      await recordAnswer({
        questionId: currentQuestion.id,
        correct,
        timeMs,
        quality,
      }).catch(() => {});

      if (correct) {
        await updateStreak(xp).catch(() => {});
      }
    },
    [showResult, startTime, currentQuestion, consecutiveCorrect]
  );

  const handleNext = () => {
    if (currentIndex >= questions.length - 1) {
      setSessionComplete(true);
      return;
    }
    setCurrentIndex((i) => i + 1);
    setSelectedAnswer(null);
    setShowResult(false);
    setStartTime(Date.now());
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="border-primary mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-t-transparent" />
          <p className="text-muted">Loading questions...</p>
        </div>
      </div>
    );
  }

  if (questions.length === 0) {
    const handleGenerate = async () => {
      setGenerating(true);
      const schedule = getTodaySchedule();
      try {
        const qs = await fetchDynamicQuestions({
          subject: schedule.subject,
          type: "mcq",
          count: 10,
          excludeIds: seenIds,
        });
        if (qs.length > 0) {
          const newIds = qs.map((q) => q.id);
          setQuestions(qs);
          setSeenIds((prev) => [...prev, ...newIds]);
          setStartTime(Date.now());
        }
      } finally {
        setGenerating(false);
      }
    };

    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 text-5xl">🧠</div>
          <p className="text-foreground mb-2 text-lg font-medium">
            No cached questions for today&apos;s subject
          </p>
          <p className="text-muted mb-4 text-sm">
            Generate fresh questions using AI or wait for the database to be
            seeded.
          </p>
          <button
            onClick={handleGenerate}
            disabled={generating}
            className="bg-primary hover:bg-primary-hover inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium text-white transition-colors disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4" />
            {generating ? "Generating..." : "Generate Questions"}
          </button>
        </div>
      </div>
    );
  }

  if (sessionComplete) {
    const correctCount = results.filter((r) => r.correct).length;
    const accuracy = Math.round((correctCount / results.length) * 100);

    return (
      <div className="mx-auto max-w-2xl">
        <div className="border-border bg-surface rounded-2xl border p-8 text-center">
          <div className="mx-auto mb-4 text-5xl">🎉</div>
          <h2 className="font-display text-foreground mb-2 text-2xl font-bold">
            Session Complete!
          </h2>
          <p className="text-muted mb-6">
            Great work! Here&apos;s your summary.
          </p>

          <div className="mb-6 grid grid-cols-3 gap-4">
            <div className="bg-surface-2 rounded-xl p-4">
              <p className="text-2xl font-bold text-green-400">
                {correctCount}/{results.length}
              </p>
              <p className="text-muted text-xs">Correct</p>
            </div>
            <div className="bg-surface-2 rounded-xl p-4">
              <p className="text-2xl font-bold text-yellow-400">{accuracy}%</p>
              <p className="text-muted text-xs">Accuracy</p>
            </div>
            <div className="bg-surface-2 rounded-xl p-4">
              <p className="text-primary text-2xl font-bold">+{sessionXP}</p>
              <p className="text-muted text-xs">XP Earned</p>
            </div>
          </div>

          <div className="flex justify-center gap-3">
            <button
              onClick={() => window.location.reload()}
              className="border-border text-foreground hover:bg-surface-2 flex items-center gap-2 rounded-xl border px-4 py-2 text-sm transition-colors"
            >
              <RotateCcw className="h-4 w-4" />
              New Session
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      {/* Progress Bar & Stats */}
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-muted text-sm">
            {currentIndex + 1} / {questions.length}
          </span>
          <div className="bg-surface-2 h-2 w-32 overflow-hidden rounded-full">
            <div
              className="bg-primary h-full rounded-full transition-all"
              style={{
                width: `${((currentIndex + 1) / questions.length) * 100}%`,
              }}
            />
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            <Clock className="text-muted h-4 w-4" />
            <span className="text-muted text-sm">{formatTime(timer)}</span>
          </div>
          <div className="flex items-center gap-1">
            <Zap className="h-4 w-4 text-yellow-400" />
            <span className="text-foreground text-sm font-medium">
              {sessionXP} XP
            </span>
          </div>
        </div>
      </div>

      {/* Question Card */}
      <div className="border-border bg-surface rounded-2xl border p-6">
        <div className="mb-2 flex items-center gap-2">
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-xs font-medium",
              currentQuestion.difficulty === "easy" &&
                "bg-green-500/10 text-green-400",
              currentQuestion.difficulty === "medium" &&
                "bg-yellow-500/10 text-yellow-400",
              currentQuestion.difficulty === "hard" &&
                "bg-red-500/10 text-red-400"
            )}
          >
            {currentQuestion.difficulty}
          </span>
          <span className="text-muted text-xs">{currentQuestion.topic}</span>
        </div>

        <h3 className="text-foreground mb-1 text-lg font-medium">
          {currentQuestion.title}
        </h3>

        {currentQuestion.content && (
          <div className="bg-surface-2 text-foreground mb-4 rounded-xl p-4 font-mono text-sm whitespace-pre-wrap">
            {currentQuestion.content}
          </div>
        )}

        {/* Options */}
        {currentQuestion.options && currentQuestion.options.length > 0 ? (
          <div className="mt-4 space-y-2">
            {currentQuestion.options.map((option, i) => {
              const letter = String.fromCharCode(65 + i);
              const isSelected = selectedAnswer === option;
              const isCorrect = option === currentQuestion.answer;

              return (
                <button
                  key={i}
                  onClick={() => handleAnswer(option)}
                  disabled={showResult}
                  className={cn(
                    "w-full rounded-xl border px-4 py-3 text-left transition-all",
                    !showResult &&
                      "border-border bg-surface-2 hover:border-primary/50 hover:bg-primary/5",
                    showResult &&
                      isCorrect &&
                      "border-green-500 bg-green-500/10",
                    showResult &&
                      isSelected &&
                      !isCorrect &&
                      "border-red-500 bg-red-500/10",
                    showResult &&
                      !isSelected &&
                      !isCorrect &&
                      "border-border bg-surface-2 opacity-50"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={cn(
                        "flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold",
                        !showResult &&
                          "bg-surface text-muted border-border border",
                        showResult && isCorrect && "bg-green-500 text-white",
                        showResult &&
                          isSelected &&
                          !isCorrect &&
                          "bg-red-500 text-white"
                      )}
                    >
                      {showResult && isCorrect ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : showResult && isSelected && !isCorrect ? (
                        <XCircle className="h-4 w-4" />
                      ) : (
                        letter
                      )}
                    </span>
                    <span className="text-foreground text-sm">{option}</span>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          !showResult && (
            <div className="mt-4 text-center">
              <p className="text-muted mb-2 text-sm">
                No options available for this question.
              </p>
              <button
                onClick={handleNext}
                className="bg-primary hover:bg-primary-hover rounded-xl px-4 py-2 text-sm font-medium text-white transition-colors"
              >
                Skip
              </button>
            </div>
          )
        )}

        {/* Explanation */}
        {showResult && currentQuestion.explanation && (
          <div className="mt-4 rounded-xl border border-blue-500/20 bg-blue-500/5 p-4">
            <p className="text-sm font-medium text-blue-400">Explanation</p>
            <p className="text-muted mt-1 text-sm">
              {currentQuestion.explanation}
            </p>
          </div>
        )}

        {/* Next Button */}
        {showResult && (
          <button
            onClick={handleNext}
            className="bg-primary hover:bg-primary-hover mt-4 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 font-medium text-white transition-colors"
          >
            {currentIndex >= questions.length - 1 ? "Finish" : "Next Question"}
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}
