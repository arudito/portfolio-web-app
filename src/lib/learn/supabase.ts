import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Question = {
  id: string;
  subject: Subject;
  topic: string;
  type: QuestionType;
  difficulty: Difficulty;
  title: string;
  content: string;
  options?: string[];
  answer: string;
  explanation: string;
  code_template?: string;
  test_cases?: TestCase[];
};

export type QuestionType =
  | "mcq"
  | "code"
  | "fill-blank"
  | "output"
  | "flashcard";

export type Subject = "dsa" | "javascript" | "react" | "css" | "react-native";

export type Difficulty = "easy" | "medium" | "hard";

export type TestCase = {
  input: string;
  expected: string;
};

export type UserProgress = {
  id: string;
  question_id: string;
  attempts: number;
  correct: number;
  ease_factor: number;
  interval: number;
  next_review: string;
  last_reviewed: string;
};

export type Session = {
  id: string;
  date: string;
  subject: Subject;
  duration: number;
  xp_earned: number;
  questions_answered: number;
  correct_answers: number;
};

export type StreakData = {
  current_streak: number;
  longest_streak: number;
  last_active_date: string;
  total_xp: number;
  level: number;
};

export type Achievement = {
  id: string;
  badge_id: string;
  title: string;
  description: string;
  icon: string;
  unlocked_at: string | null;
};
