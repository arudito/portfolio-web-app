"use client";

import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import {
  getDueFlashcards,
  fetchDynamicQuestions,
  recordAnswer,
  updateStreak,
} from "@/lib/learn/questions";
import { getQualityRating } from "@/lib/learn/sm2";
import { calculateXP, EXPECTED_TIME } from "@/lib/learn/xp";
import type { Question } from "@/lib/learn/supabase";
import {
  RotateCcw,
  ThumbsUp,
  ThumbsDown,
  Brain,
  Zap,
  Sparkles,
} from "lucide-react";

export default function FlashcardSession() {
  const [cards, setCards] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [sessionXP, setSessionXP] = useState(0);
  const [reviewed, setReviewed] = useState(0);
  const [startTime, setStartTime] = useState(Date.now());
  const [seenIds, setSeenIds] = useState<string[]>([]);

  useEffect(() => {
    getDueFlashcards(20)
      .then((cards) => {
        setCards(cards);
        setSeenIds(cards.map((c) => c.id));
        setLoading(false);
        setStartTime(Date.now());
      })
      .catch(() => setLoading(false));
  }, []);

  const currentCard = cards[currentIndex];

  const handleRate = async (remembered: boolean) => {
    if (!currentCard) return;

    const timeMs = Date.now() - startTime;
    const quality = remembered
      ? getQualityRating(true, timeMs, currentCard.difficulty)
      : getQualityRating(false, timeMs, currentCard.difficulty);

    const xp = calculateXP({
      correct: remembered,
      difficulty: currentCard.difficulty,
      timeMs,
      expectedTimeMs: EXPECTED_TIME[currentCard.difficulty],
      consecutiveCorrect: 0,
      firstTry: true,
    });

    setSessionXP((prev) => prev + xp);
    setReviewed((prev) => prev + 1);

    await recordAnswer({
      questionId: currentCard.id,
      correct: remembered,
      timeMs,
      quality,
    }).catch(() => {});

    if (remembered) {
      await updateStreak(xp).catch(() => {});
    }

    // Move to next card
    if (currentIndex < cards.length - 1) {
      setCurrentIndex((i) => i + 1);
      setFlipped(false);
      setStartTime(Date.now());
    } else {
      // Session complete - show summary by clearing cards
      setCards([]);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="border-primary mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-t-transparent" />
          <p className="text-muted">Loading flashcards...</p>
        </div>
      </div>
    );
  }

  if (cards.length === 0 && reviewed === 0) {
    const handleGenerate = async () => {
      setGenerating(true);
      try {
        const subjects = [
          "dsa",
          "javascript",
          "react",
          "css",
          "react-native",
        ] as const;
        const randomSubject =
          subjects[Math.floor(Math.random() * subjects.length)];
        const qs = await fetchDynamicQuestions({
          subject: randomSubject,
          type: "flashcard",
          count: 10,
          excludeIds: seenIds,
        });
        if (qs.length > 0) {
          const newIds = qs.map((q) => q.id);
          setCards(qs);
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
          <div className="mx-auto mb-4 text-5xl">✨</div>
          <p className="text-foreground mb-2 text-lg font-medium">
            All caught up!
          </p>
          <p className="text-muted mb-4 text-sm">
            No flashcards due for review. Generate fresh ones with AI!
          </p>
          <button
            onClick={handleGenerate}
            disabled={generating}
            className="bg-primary hover:bg-primary-hover inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium text-white transition-colors disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4" />
            {generating ? "Generating..." : "Generate Flashcards"}
          </button>
        </div>
      </div>
    );
  }

  if (cards.length === 0 && reviewed > 0) {
    return (
      <div className="mx-auto max-w-md">
        <div className="border-border bg-surface rounded-2xl border p-8 text-center">
          <div className="mx-auto mb-4 text-5xl">🧠</div>
          <h2 className="font-display text-foreground mb-2 text-2xl font-bold">
            Review Complete!
          </h2>
          <p className="text-muted mb-6">
            You reviewed {reviewed} cards and earned {sessionXP} XP.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="bg-primary hover:bg-primary-hover inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium text-white transition-colors"
          >
            <RotateCcw className="h-4 w-4" />
            Start Over
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl">
      {/* Progress */}
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Brain className="text-primary h-5 w-5" />
          <span className="text-muted text-sm">
            {currentIndex + 1} / {cards.length}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <Zap className="h-4 w-4 text-yellow-400" />
          <span className="text-foreground text-sm font-medium">
            {sessionXP} XP
          </span>
        </div>
      </div>

      {/* Flashcard */}
      <div
        className={cn(
          "border-border bg-surface relative cursor-pointer rounded-2xl border p-8 transition-all duration-500",
          "flex min-h-[300px] flex-col items-center justify-center text-center",
          flipped && "bg-surface-2"
        )}
        onClick={() => setFlipped(!flipped)}
      >
        <div className="mb-4 flex items-center gap-2">
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-xs font-medium",
              currentCard.difficulty === "easy" &&
                "bg-green-500/10 text-green-400",
              currentCard.difficulty === "medium" &&
                "bg-yellow-500/10 text-yellow-400",
              currentCard.difficulty === "hard" && "bg-red-500/10 text-red-400"
            )}
          >
            {currentCard.difficulty}
          </span>
          <span className="text-muted text-xs">{currentCard.topic}</span>
        </div>

        {!flipped ? (
          <div>
            <h3 className="text-foreground mb-4 text-xl font-medium">
              {currentCard.title}
            </h3>
            {currentCard.content && (
              <div className="bg-surface-2 rounded-xl p-4 text-left font-mono text-sm whitespace-pre-wrap">
                {currentCard.content}
              </div>
            )}
            <p className="text-muted mt-4 text-xs">Tap to reveal answer</p>
          </div>
        ) : (
          <div>
            <p className="text-muted mb-2 text-xs tracking-wide uppercase">
              Answer
            </p>
            <p className="text-foreground text-lg">{currentCard.answer}</p>
            {currentCard.explanation && (
              <p className="text-muted mt-3 text-sm">
                {currentCard.explanation}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Rating Buttons */}
      {flipped && (
        <div className="mt-4 flex gap-3">
          <button
            onClick={() => handleRate(false)}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/5 px-4 py-3 text-sm font-medium text-red-400 transition-colors hover:bg-red-500/10"
          >
            <ThumbsDown className="h-4 w-4" />
            Forgot
          </button>
          <button
            onClick={() => handleRate(true)}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-green-500/30 bg-green-500/5 px-4 py-3 text-sm font-medium text-green-400 transition-colors hover:bg-green-500/10"
          >
            <ThumbsUp className="h-4 w-4" />
            Remembered
          </button>
        </div>
      )}
    </div>
  );
}
