import type { Question, Subject, Difficulty, QuestionType } from "./supabase";
import { supabase } from "./supabase";
import { TOPICS } from "./scheduler";

// ─── AI-Generated Questions (OpenAI) ───────────────────────────────────────

const SYSTEM_PROMPT = `You are a technical interviewer and educator creating quiz questions for a software engineer studying for mastery.
Generate questions that are practical, clear, and test real understanding — not trivia.
Return ONLY valid JSON matching the exact schema requested. No extra text.`;

function buildQuestionPrompt(
  subject: Subject,
  topic: string,
  difficulty: Difficulty,
  type: QuestionType,
  count: number
): string {
  const schemas: Record<string, string> = {
    mcq: `{ "subject": "${subject}", "topic": "${topic}", "type": "mcq", "difficulty": "${difficulty}", "title": "short descriptive title", "content": "question text or code snippet", "options": ["A", "B", "C", "D"], "answer": "the correct option text exactly", "explanation": "why this is correct" }`,
    flashcard: `{ "subject": "${subject}", "topic": "${topic}", "type": "flashcard", "difficulty": "${difficulty}", "title": "short descriptive title", "content": "prompt/question on the front", "answer": "detailed answer for the back", "explanation": "extra context or examples" }`,
    code: `{ "subject": "${subject}", "topic": "${topic}", "type": "code", "difficulty": "${difficulty}", "title": "short descriptive title", "content": "problem description", "code_template": "// starter code with function signature", "answer": "// complete solution", "explanation": "approach explanation", "test_cases": [{"input": "example input", "expected": "expected output"}] }`,
  };

  return `Generate ${count} ${difficulty} ${type} question(s) about "${topic}" in the context of ${subject}.

Return a JSON array of objects matching this schema:
${schemas[type] || schemas.mcq}

Requirements:
- Questions should be unique and non-trivial
- For MCQ: exactly 4 options, only one correct
- For code: include a working code_template that students fill in
- For flashcard: front should be a clear prompt, back a comprehensive answer
- Difficulty "${difficulty}": ${difficulty === "easy" ? "fundamental concepts" : difficulty === "medium" ? "requires deeper understanding" : "edge cases, optimization, advanced patterns"}

Return ONLY the JSON array, no markdown fences or extra text.`;
}

export async function generateWithAI(params: {
  subject: Subject;
  topic?: string;
  difficulty?: Difficulty;
  type?: QuestionType;
  count?: number;
}): Promise<Question[]> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("NO_API_KEY");

  const topic =
    params.topic ||
    TOPICS[params.subject][
      Math.floor(Math.random() * TOPICS[params.subject].length)
    ];
  const difficulty = params.difficulty || randomDifficulty();
  const type = params.type || "mcq";
  const count = params.count || 5;

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: buildQuestionPrompt(
            params.subject,
            topic,
            difficulty,
            type,
            count
          ),
        },
      ],
      temperature: 0.8,
      max_tokens: 3000,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`OpenAI API error: ${response.status} ${err}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content?.trim();
  if (!content) throw new Error("Empty AI response");

  // Parse JSON - handle potential markdown fences
  const jsonStr = content.replace(/^```json?\n?/, "").replace(/\n?```$/, "");
  const questions: Question[] = JSON.parse(jsonStr);

  return questions.map((q) => ({
    ...q,
    id: crypto.randomUUID(),
    subject: params.subject,
    topic,
    type,
    difficulty,
  }));
}

// ─── QuizAPI.io Fallback ────────────────────────────────────────────────────

const QUIZAPI_CATEGORY_MAP: Partial<Record<Subject, string>> = {
  javascript: "JavaScript",
  react: "React",
  css: "CSS",
};

const QUIZAPI_DIFFICULTY_MAP: Record<Difficulty, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
};

export async function fetchFromQuizAPI(params: {
  subject: Subject;
  difficulty?: Difficulty;
  count?: number;
}): Promise<Question[]> {
  const apiKey =
    process.env.QUIZAPI_KEY || "qa_sk_5dc63c4541fafa66d6e56aa62c5bc83c4d03fff4";
  if (!apiKey) throw new Error("NO_QUIZAPI_KEY");

  const category = QUIZAPI_CATEGORY_MAP[params.subject];
  if (!category) throw new Error(`No QuizAPI category for ${params.subject}`);

  const url = new URL("https://quizapi.io/api/v1/questions");
  url.searchParams.set("apiKey", apiKey);
  url.searchParams.set("category", category);
  url.searchParams.set("limit", String(params.count || 5));
  if (params.difficulty) {
    url.searchParams.set(
      "difficulty",
      QUIZAPI_DIFFICULTY_MAP[params.difficulty]
    );
  }

  const response = await fetch(url.toString());
  if (!response.ok) throw new Error(`QuizAPI error: ${response.status}`);

  const data = await response.json();

  return data.map(
    (item: {
      id: number;
      question: string;
      description: string | null;
      answers: Record<string, string | null>;
      correct_answers: Record<string, string>;
      explanation: string | null;
      category: string;
      difficulty: string;
    }) => {
      const options = Object.values(item.answers).filter(
        (a): a is string => a !== null
      );
      const correctKey = Object.entries(item.correct_answers).find(
        ([, v]) => v === "true"
      )?.[0];
      const answerKey = correctKey?.replace("_correct", "") || "";
      const answer =
        item.answers[answerKey as keyof typeof item.answers] || options[0];

      return {
        id: crypto.randomUUID(),
        subject: params.subject,
        topic: item.category || "General",
        type: "mcq" as QuestionType,
        difficulty: (params.difficulty || "medium") as Difficulty,
        title: item.question.slice(0, 60),
        content: item.question,
        options,
        answer,
        explanation: item.explanation || "No explanation available.",
      } satisfies Question;
    }
  );
}

// ─── Unified Dynamic Question Fetcher ───────────────────────────────────────

export async function getDynamicQuestions(params: {
  subject: Subject;
  topic?: string;
  difficulty?: Difficulty;
  type?: QuestionType;
  count?: number;
}): Promise<Question[]> {
  const count = params.count || 5;

  // Strategy 1: Try AI generation
  try {
    const questions = await generateWithAI({ ...params, count });
    // Save to Supabase and return with real DB IDs
    const saved = await cacheQuestions(questions);
    return saved.length > 0 ? saved : questions;
  } catch {
    // AI failed or no key — try fallback
  }

  // Strategy 2: Try QuizAPI (only for supported subjects + MCQ)
  if (
    QUIZAPI_CATEGORY_MAP[params.subject] &&
    (!params.type || params.type === "mcq")
  ) {
    try {
      const questions = await fetchFromQuizAPI({
        subject: params.subject,
        difficulty: params.difficulty,
        count,
      });
      // Save to Supabase and return with real DB IDs
      const saved = await cacheQuestions(questions);
      return saved.length > 0 ? saved : questions;
    } catch {
      // QuizAPI also failed
    }
  }

  // Strategy 3: Fall back to cached Supabase questions
  return [];
}

// ─── Cache generated questions in Supabase ──────────────────────────────────

async function cacheQuestions(questions: Question[]): Promise<Question[]> {
  try {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const toInsert = questions.map(({ id, ...rest }) => rest);
    const { data, error } = await supabase
      .from("questions")
      .insert(toInsert)
      .select();
    if (error || !data) return [];
    return data as Question[];
  } catch {
    return [];
  }
}

// ─── Helpers ────────────────────────────────────────────────────────────────

function randomDifficulty(): Difficulty {
  const r = Math.random();
  if (r < 0.4) return "easy";
  if (r < 0.8) return "medium";
  return "hard";
}
