import { NextResponse } from "next/server";
import { getDynamicQuestions } from "@/lib/learn/generate";
import type { Subject, Difficulty, QuestionType } from "@/lib/learn/supabase";

const VALID_SUBJECTS: Subject[] = [
  "dsa",
  "javascript",
  "react",
  "css",
  "react-native",
];
const VALID_TYPES: QuestionType[] = [
  "mcq",
  "code",
  "flashcard",
  "fill-blank",
  "output",
];
const VALID_DIFFICULTIES: Difficulty[] = ["easy", "medium", "hard"];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const subject = searchParams.get("subject") as Subject | null;
  const topic = searchParams.get("topic") || undefined;
  const type = searchParams.get("type") as QuestionType | null;
  const difficulty = searchParams.get("difficulty") as Difficulty | null;
  const count = Math.min(
    Math.max(parseInt(searchParams.get("count") || "5"), 1),
    15
  );

  if (!subject || !VALID_SUBJECTS.includes(subject)) {
    return NextResponse.json(
      { error: "Invalid or missing subject" },
      { status: 400 }
    );
  }

  if (type && !VALID_TYPES.includes(type)) {
    return NextResponse.json({ error: "Invalid type" }, { status: 400 });
  }

  if (difficulty && !VALID_DIFFICULTIES.includes(difficulty)) {
    return NextResponse.json({ error: "Invalid difficulty" }, { status: 400 });
  }

  try {
    const questions = await getDynamicQuestions({
      subject,
      topic,
      type: type || undefined,
      difficulty: difficulty || undefined,
      count,
    });

    return NextResponse.json({
      questions,
      source: questions.length > 0 ? "dynamic" : "empty",
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Failed to generate questions",
        detail: error instanceof Error ? error.message : "Unknown",
      },
      { status: 500 }
    );
  }
}
