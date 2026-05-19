import type { Difficulty } from "./supabase";

// XP awarded per correct answer based on difficulty
const BASE_XP: Record<Difficulty, number> = {
  easy: 10,
  medium: 25,
  hard: 50,
};

// Bonus multipliers
const SPEED_BONUS_THRESHOLD = 0.5; // Answer in under 50% of expected time
const STREAK_BONUS_EVERY = 5; // Every 5 correct in a row
const FIRST_TRY_BONUS = 5;

export function calculateXP(params: {
  correct: boolean;
  difficulty: Difficulty;
  timeMs: number;
  expectedTimeMs: number;
  consecutiveCorrect: number;
  firstTry: boolean;
}): number {
  if (!params.correct) return 0;

  let xp = BASE_XP[params.difficulty];

  // Speed bonus: 50% extra XP for fast answers
  if (params.timeMs < params.expectedTimeMs * SPEED_BONUS_THRESHOLD) {
    xp = Math.round(xp * 1.5);
  }

  // Streak bonus: +10 XP every 5 correct in a row
  if (
    params.consecutiveCorrect > 0 &&
    params.consecutiveCorrect % STREAK_BONUS_EVERY === 0
  ) {
    xp += 10;
  }

  // First try bonus
  if (params.firstTry) {
    xp += FIRST_TRY_BONUS;
  }

  return xp;
}

// Level thresholds (XP required for each level)
const LEVEL_THRESHOLDS = [
  0, // Level 1
  100, // Level 2
  300, // Level 3
  600, // Level 4
  1000, // Level 5
  1500, // Level 6
  2200, // Level 7
  3000, // Level 8
  4000, // Level 9
  5200, // Level 10
  6600, // Level 11
  8200, // Level 12
  10000, // Level 13
  12000, // Level 14
  14500, // Level 15
  17500, // Level 16
  21000, // Level 17
  25000, // Level 18
  30000, // Level 19
  36000, // Level 20
];

export function getLevel(totalXP: number): number {
  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (totalXP >= LEVEL_THRESHOLDS[i]) return i + 1;
  }
  return 1;
}

export function getLevelProgress(totalXP: number): {
  level: number;
  currentXP: number;
  nextLevelXP: number;
  progress: number;
} {
  const level = getLevel(totalXP);
  const currentLevelXP = LEVEL_THRESHOLDS[level - 1] || 0;
  const nextLevelXP =
    LEVEL_THRESHOLDS[level] ||
    LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1] + 5000;
  const xpInLevel = totalXP - currentLevelXP;
  const xpNeeded = nextLevelXP - currentLevelXP;

  return {
    level,
    currentXP: xpInLevel,
    nextLevelXP: xpNeeded,
    progress: Math.min(xpInLevel / xpNeeded, 1),
  };
}

export function getLevelTitle(level: number): string {
  if (level <= 3) return "Novice";
  if (level <= 6) return "Apprentice";
  if (level <= 9) return "Practitioner";
  if (level <= 12) return "Adept";
  if (level <= 15) return "Expert";
  if (level <= 18) return "Master";
  return "Grandmaster";
}

export const EXPECTED_TIME: Record<Difficulty, number> = {
  easy: 30000, // 30 seconds
  medium: 60000, // 60 seconds
  hard: 120000, // 2 minutes
};
