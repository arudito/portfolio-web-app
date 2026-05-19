"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { cn } from "@/lib/utils";
import { getTodaySchedule } from "@/lib/learn/scheduler";
import {
  getQuestions,
  recordAnswer,
  updateStreak,
} from "@/lib/learn/questions";
import { calculateXP, EXPECTED_TIME } from "@/lib/learn/xp";
import { getQualityRating } from "@/lib/learn/sm2";
import type { Question } from "@/lib/learn/supabase";
import {
  Play,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Zap,
  RotateCcw,
  Terminal,
} from "lucide-react";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => (
    <div className="bg-surface-2 flex h-[300px] items-center justify-center rounded-xl">
      <p className="text-muted text-sm">Loading editor...</p>
    </div>
  ),
});

export default function CodePractice() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [code, setCode] = useState("");
  const [output, setOutput] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [passed, setPassed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sessionXP, setSessionXP] = useState(0);
  const [startTime, setStartTime] = useState(Date.now());

  useEffect(() => {
    const schedule = getTodaySchedule();
    getQuestions({ subject: schedule.subject, type: "code", limit: 5 })
      .then((qs) => {
        setQuestions(qs);
        if (qs.length > 0) setCode(qs[0].code_template || "");
        setLoading(false);
        setStartTime(Date.now());
      })
      .catch(() => setLoading(false));
  }, []);

  const currentQuestion = questions[currentIndex];

  const runCode = async () => {
    if (!currentQuestion) return;
    setIsRunning(true);
    setOutput("");

    try {
      // Client-side JS/TS execution using Function constructor
      const logs: string[] = [];
      const mockConsole = {
        log: (...args: unknown[]) => logs.push(args.map(String).join(" ")),
        error: (...args: unknown[]) =>
          logs.push(`Error: ${args.map(String).join(" ")}`),
        warn: (...args: unknown[]) =>
          logs.push(`Warn: ${args.map(String).join(" ")}`),
      };

      const fn = new Function("console", code);
      fn(mockConsole);

      const result = logs.join("\n");
      setOutput(result);

      // Check test cases
      if (currentQuestion.test_cases && currentQuestion.test_cases.length > 0) {
        const allPassed = currentQuestion.test_cases.every((tc) =>
          result.includes(tc.expected.trim())
        );
        setPassed(allPassed);
        setShowResult(true);

        const timeMs = Date.now() - startTime;
        const quality = getQualityRating(
          allPassed,
          timeMs,
          currentQuestion.difficulty
        );
        const xp = calculateXP({
          correct: allPassed,
          difficulty: currentQuestion.difficulty,
          timeMs,
          expectedTimeMs: EXPECTED_TIME[currentQuestion.difficulty],
          consecutiveCorrect: 0,
          firstTry: true,
        });

        setSessionXP((prev) => prev + xp);

        await recordAnswer({
          questionId: currentQuestion.id,
          correct: allPassed,
          timeMs,
          quality,
        }).catch(() => {});

        if (allPassed) {
          await updateStreak(xp).catch(() => {});
        }
      } else {
        setOutput(result || "(no output)");
      }
    } catch (err) {
      setOutput(`Error: ${err instanceof Error ? err.message : String(err)}`);
      setPassed(false);
      setShowResult(true);
    } finally {
      setIsRunning(false);
    }
  };

  const handleNext = () => {
    if (currentIndex >= questions.length - 1) return;
    const nextQ = questions[currentIndex + 1];
    setCurrentIndex((i) => i + 1);
    setCode(nextQ.code_template || "");
    setOutput("");
    setShowResult(false);
    setPassed(false);
    setStartTime(Date.now());
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="border-primary mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-t-transparent" />
          <p className="text-muted">Loading challenges...</p>
        </div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <p className="text-foreground mb-2 text-lg font-medium">
            No code challenges available yet
          </p>
          <p className="text-muted text-sm">
            Add code-type questions to your database to start practicing.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-muted text-sm">
            Challenge {currentIndex + 1} / {questions.length}
          </span>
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
        </div>
        <div className="flex items-center gap-1">
          <Zap className="h-4 w-4 text-yellow-400" />
          <span className="text-foreground text-sm font-medium">
            {sessionXP} XP
          </span>
        </div>
      </div>

      {/* Problem Description */}
      <div className="border-border bg-surface mb-4 rounded-2xl border p-5">
        <h2 className="text-foreground mb-2 font-medium">
          {currentQuestion.title}
        </h2>
        <p className="text-muted text-sm whitespace-pre-wrap">
          {currentQuestion.content}
        </p>
        {currentQuestion.test_cases &&
          currentQuestion.test_cases.length > 0 && (
            <div className="mt-3 space-y-1">
              <p className="text-foreground text-xs font-medium">Test Cases:</p>
              {currentQuestion.test_cases.map((tc, i) => (
                <div
                  key={i}
                  className="bg-surface-2 rounded-lg px-3 py-2 font-mono text-xs"
                >
                  <span className="text-muted">Input:</span>{" "}
                  <span className="text-foreground">{tc.input}</span>
                  {" → "}
                  <span className="text-muted">Expected:</span>{" "}
                  <span className="text-accent">{tc.expected}</span>
                </div>
              ))}
            </div>
          )}
      </div>

      {/* Editor */}
      <div className="border-border overflow-hidden rounded-2xl border">
        <div className="border-border bg-surface-2 flex items-center justify-between border-b px-4 py-2">
          <span className="text-muted text-xs font-medium">Solution</span>
          <button
            onClick={runCode}
            disabled={isRunning}
            className="bg-accent/10 text-accent hover:bg-accent/20 flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors disabled:opacity-50"
          >
            <Play className="h-3 w-3" />
            {isRunning ? "Running..." : "Run"}
          </button>
        </div>
        <MonacoEditor
          height="300px"
          defaultLanguage="javascript"
          theme="vs-dark"
          value={code}
          onChange={(value) => setCode(value || "")}
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            lineNumbers: "on",
            scrollBeyondLastLine: false,
            wordWrap: "on",
            padding: { top: 12 },
          }}
        />
      </div>

      {/* Output */}
      {output && (
        <div className="border-border bg-surface mt-4 rounded-2xl border p-4">
          <div className="mb-2 flex items-center gap-2">
            <Terminal className="text-muted h-4 w-4" />
            <span className="text-foreground text-sm font-medium">Output</span>
            {showResult && (
              <span
                className={cn(
                  "ml-auto flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
                  passed
                    ? "bg-green-500/10 text-green-400"
                    : "bg-red-500/10 text-red-400"
                )}
              >
                {passed ? (
                  <CheckCircle2 className="h-3 w-3" />
                ) : (
                  <XCircle className="h-3 w-3" />
                )}
                {passed ? "All tests passed!" : "Tests failed"}
              </span>
            )}
          </div>
          <pre className="bg-surface-2 text-foreground rounded-xl p-3 font-mono text-sm whitespace-pre-wrap">
            {output}
          </pre>
        </div>
      )}

      {/* Actions */}
      {showResult && (
        <div className="mt-4 flex justify-end gap-3">
          <button
            onClick={() => {
              setCode(currentQuestion.code_template || "");
              setOutput("");
              setShowResult(false);
            }}
            className="border-border text-foreground hover:bg-surface-2 flex items-center gap-2 rounded-xl border px-4 py-2 text-sm transition-colors"
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </button>
          {currentIndex < questions.length - 1 && (
            <button
              onClick={handleNext}
              className="bg-primary hover:bg-primary-hover flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium text-white transition-colors"
            >
              Next Challenge
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
