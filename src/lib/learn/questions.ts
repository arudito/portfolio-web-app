import type { Question, Subject, QuestionType, Difficulty } from "./supabase";
import { supabase } from "./supabase";

// ─── Client-side dynamic question fetcher (calls server API) ────────────────

export async function fetchDynamicQuestions(params: {
  subject: Subject;
  topic?: string;
  type?: QuestionType;
  difficulty?: Difficulty;
  count?: number;
  excludeIds?: string[];
}): Promise<Question[]> {
  if (typeof window === "undefined") return [];

  const searchParams = new URLSearchParams();
  searchParams.set("subject", params.subject);
  if (params.topic) searchParams.set("topic", params.topic);
  if (params.type) searchParams.set("type", params.type);
  if (params.difficulty) searchParams.set("difficulty", params.difficulty);
  if (params.count) searchParams.set("count", String(params.count));
  if (params.excludeIds && params.excludeIds.length > 0) {
    searchParams.set("excludeIds", params.excludeIds.join(","));
  }

  const res = await fetch(`/api/learn/generate?${searchParams.toString()}`);
  if (!res.ok) return [];

  const data = await res.json();
  return data.questions || [];
}

export async function getQuestions(params: {
  subject?: Subject;
  topic?: string;
  type?: QuestionType;
  difficulty?: Difficulty;
  limit?: number;
}): Promise<Question[]> {
  let query = supabase.from("questions").select("*");

  if (params.subject) query = query.eq("subject", params.subject);
  if (params.topic) query = query.eq("topic", params.topic);
  if (params.type) query = query.eq("type", params.type);
  if (params.difficulty) query = query.eq("difficulty", params.difficulty);
  if (params.limit) query = query.limit(params.limit);

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function getDueFlashcards(
  limit = 20,
  excludeIds: string[] = []
): Promise<Question[]> {
  const now = new Date().toISOString();

  // First try: get cards due for review from user_progress
  const { data, error } = await supabase
    .from("user_progress")
    .select("question_id")
    .lte("next_review", now)
    .order("next_review", { ascending: true })
    .limit(limit + excludeIds.length);

  if (error) throw error;

  if (data && data.length > 0) {
    const ids = data
      .map((p) => p.question_id)
      .filter((id) => !excludeIds.includes(id))
      .slice(0, limit);

    if (ids.length > 0) {
      const { data: questions, error: qError } = await supabase
        .from("questions")
        .select("*")
        .in("id", ids);

      if (qError) throw qError;
      if (questions && questions.length > 0) return questions;
    }
  }

  // Fallback: fetch flashcard-type questions that haven't been reviewed yet
  const { data: allProgress } = await supabase
    .from("user_progress")
    .select("question_id");
  const reviewedIds = (allProgress || []).map((p) => p.question_id);
  const allExcluded = [...new Set([...reviewedIds, ...excludeIds])];

  let query = supabase
    .from("questions")
    .select("*")
    .eq("type", "flashcard")
    .limit(limit);

  if (allExcluded.length > 0) {
    query = query.not("id", "in", `(${allExcluded.join(",")})`);
  }

  const { data: freshCards, error: freshErr } = await query;
  if (freshErr) throw freshErr;
  if (freshCards && freshCards.length > 0) return freshCards;

  // Final fallback: generate flashcards dynamically
  try {
    const subjects: Subject[] = [
      "dsa",
      "javascript",
      "react",
      "css",
      "react-native",
    ];
    const randomSubject = subjects[Math.floor(Math.random() * subjects.length)];
    return await fetchDynamicQuestions({
      subject: randomSubject,
      type: "flashcard",
      count: limit,
    });
  } catch {
    return [];
  }
}

export async function getAdaptiveQuestions(
  subject: Subject,
  count: number,
  excludeIds: string[] = []
): Promise<Question[]> {
  // Get user's progress to determine weak areas
  const { data: progress } = await supabase
    .from("user_progress")
    .select("question_id, correct, attempts")
    .order("ease_factor", { ascending: true });

  // Determine weak topics based on low accuracy
  const weakQuestionIds = (progress || [])
    .filter((p) => p.attempts > 0 && p.correct / p.attempts < 0.6)
    .map((p) => p.question_id);

  // Mix: 40% weak areas, 30% new questions, 30% medium difficulty
  const weakCount = Math.ceil(count * 0.4);
  const newCount = Math.ceil(count * 0.3);
  const mediumCount = count - weakCount - newCount;

  const results: Question[] = [];

  // Fetch weak area questions (MCQ only, excluding already-seen)
  if (weakQuestionIds.length > 0) {
    const idsToFetch = weakQuestionIds.filter((id) => !excludeIds.includes(id));
    if (idsToFetch.length > 0) {
      const { data } = await supabase
        .from("questions")
        .select("*")
        .eq("subject", subject)
        .eq("type", "mcq")
        .in("id", idsToFetch.slice(0, weakCount));
      if (data) results.push(...data);
    }
  }

  // Fetch new questions (not yet attempted, MCQ only)
  const { data: allProgress } = await supabase
    .from("user_progress")
    .select("question_id");
  const attemptedIds = (allProgress || []).map((p) => p.question_id);
  const allExcluded = [...new Set([...attemptedIds, ...excludeIds])];

  let newQuery = supabase
    .from("questions")
    .select("*")
    .eq("subject", subject)
    .eq("type", "mcq")
    .limit(newCount);

  if (allExcluded.length > 0) {
    newQuery = newQuery.not("id", "in", `(${allExcluded.join(",")})`);
  }

  const { data: newQuestions } = await newQuery;
  if (newQuestions) results.push(...newQuestions);

  // Fetch medium difficulty questions (MCQ only, excluding already-seen)
  let mediumQuery = supabase
    .from("questions")
    .select("*")
    .eq("subject", subject)
    .eq("type", "mcq")
    .eq("difficulty", "medium")
    .limit(mediumCount);

  if (excludeIds.length > 0) {
    mediumQuery = mediumQuery.not("id", "in", `(${excludeIds.join(",")})`);
  }

  const { data: mediumQuestions } = await mediumQuery;
  if (mediumQuestions) results.push(...mediumQuestions);

  // Deduplicate by id
  const unique = [...new Map(results.map((q) => [q.id, q])).values()];

  // If we have enough from DB, return shuffled
  if (unique.length >= count) {
    return unique.sort(() => Math.random() - 0.5).slice(0, count);
  }

  // Otherwise, try to fill remaining with dynamic generation
  const remaining = count - unique.length;
  try {
    const dynamic = await fetchDynamicQuestions({
      subject,
      type: "mcq",
      count: remaining,
    });
    unique.push(...dynamic);
  } catch {
    // Dynamic generation failed, return what we have
  }

  return unique.sort(() => Math.random() - 0.5).slice(0, count);
}

export async function recordAnswer(params: {
  questionId: string;
  correct: boolean;
  timeMs: number;
  quality: number;
}): Promise<void> {
  const { data: existing } = await supabase
    .from("user_progress")
    .select("*")
    .eq("question_id", params.questionId)
    .single();

  if (existing) {
    // Update existing progress using SM2
    const { calculateSM2 } = await import("./sm2");
    const result = calculateSM2(
      params.quality,
      existing.ease_factor,
      existing.interval,
      existing.attempts
    );

    await supabase
      .from("user_progress")
      .update({
        attempts: existing.attempts + 1,
        correct: existing.correct + (params.correct ? 1 : 0),
        ease_factor: result.easeFactor,
        interval: result.interval,
        next_review: result.nextReview.toISOString(),
        last_reviewed: new Date().toISOString(),
      })
      .eq("question_id", params.questionId);
  } else {
    // Create new progress entry
    const { calculateSM2 } = await import("./sm2");
    const result = calculateSM2(params.quality, 2.5, 0, 0);

    await supabase.from("user_progress").insert({
      question_id: params.questionId,
      attempts: 1,
      correct: params.correct ? 1 : 0,
      ease_factor: result.easeFactor,
      interval: result.interval,
      next_review: result.nextReview.toISOString(),
      last_reviewed: new Date().toISOString(),
    });
  }
}

export async function getStreak(): Promise<{
  current_streak: number;
  longest_streak: number;
  last_active_date: string;
  total_xp: number;
}> {
  const { data, error } = await supabase.from("streaks").select("*").single();

  if (error || !data) {
    return {
      current_streak: 0,
      longest_streak: 0,
      last_active_date: "",
      total_xp: 0,
    };
  }

  return data;
}

export async function updateStreak(xpEarned: number): Promise<void> {
  const streak = await getStreak();
  const today = new Date().toISOString().split("T")[0];
  const lastActive = streak.last_active_date;

  let newStreak = streak.current_streak;

  if (lastActive === today) {
    // Already active today, just update XP
  } else {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split("T")[0];

    if (lastActive === yesterdayStr) {
      newStreak += 1;
    } else {
      newStreak = 1;
    }
  }

  const longestStreak = Math.max(newStreak, streak.longest_streak);

  await supabase.from("streaks").upsert({
    id: "main",
    current_streak: newStreak,
    longest_streak: longestStreak,
    last_active_date: today,
    total_xp: streak.total_xp + xpEarned,
  });
}
