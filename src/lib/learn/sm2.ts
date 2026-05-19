/**
 * SM-2 Spaced Repetition Algorithm
 * Based on SuperMemo 2 algorithm by Piotr Wozniak
 *
 * Quality ratings:
 * 0 - Complete blackout
 * 1 - Incorrect, but remembered upon seeing answer
 * 2 - Incorrect, but easy to recall
 * 3 - Correct with serious difficulty
 * 4 - Correct with some hesitation
 * 5 - Perfect recall
 */

export type SM2Result = {
  easeFactor: number;
  interval: number;
  repetitions: number;
  nextReview: Date;
};

export function calculateSM2(
  quality: number,
  previousEaseFactor: number,
  previousInterval: number,
  previousRepetitions: number
): SM2Result {
  // Clamp quality to 0-5
  const q = Math.max(0, Math.min(5, quality));

  let easeFactor = previousEaseFactor;
  let interval = previousInterval;
  let repetitions = previousRepetitions;

  if (q >= 3) {
    // Correct response
    if (repetitions === 0) {
      interval = 1;
    } else if (repetitions === 1) {
      interval = 6;
    } else {
      interval = Math.round(previousInterval * easeFactor);
    }
    repetitions += 1;
  } else {
    // Incorrect response - reset
    repetitions = 0;
    interval = 1;
  }

  // Update ease factor
  easeFactor = easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));

  // Ease factor minimum is 1.3
  if (easeFactor < 1.3) easeFactor = 1.3;

  const nextReview = new Date();
  nextReview.setDate(nextReview.getDate() + interval);

  return { easeFactor, interval, repetitions, nextReview };
}

/**
 * Convert a correct/incorrect + time to a SM2 quality rating
 */
export function getQualityRating(
  correct: boolean,
  timeMs: number,
  difficulty: "easy" | "medium" | "hard"
): number {
  if (!correct) {
    // If they got it wrong, lower quality
    return timeMs < 5000 ? 1 : 0;
  }

  // Correct answer - rate based on speed and difficulty
  const thresholds = {
    easy: { fast: 5000, medium: 15000 },
    medium: { fast: 15000, medium: 30000 },
    hard: { fast: 30000, medium: 60000 },
  };

  const t = thresholds[difficulty];

  if (timeMs < t.fast) return 5; // Perfect
  if (timeMs < t.medium) return 4; // Good
  return 3; // Correct but struggled
}
