"use client";

import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { supabase } from "@/lib/learn/supabase";
import { getLevelProgress, getLevelTitle } from "@/lib/learn/xp";
import { getStreak } from "@/lib/learn/questions";
import { getAllSubjects, getSubjectMeta, TOPICS } from "@/lib/learn/scheduler";
import type { Subject } from "@/lib/learn/supabase";
import {
  TrendingUp,
  Target,
  Clock,
  BarChart3,
  AlertTriangle,
  Flame,
} from "lucide-react";

type SubjectStats = {
  subject: Subject;
  totalQuestions: number;
  attempted: number;
  correct: number;
  accuracy: number;
  timeSpent: number;
};

type WeakTopic = {
  topic: string;
  subject: Subject;
  accuracy: number;
  attempts: number;
};

export default function ProgressPage() {
  const [streak, setStreak] = useState({
    current_streak: 0,
    longest_streak: 0,
    last_active_date: "",
    total_xp: 0,
  });
  const [subjectStats, setSubjectStats] = useState<SubjectStats[]>([]);
  const [weakTopics, setWeakTopics] = useState<WeakTopic[]>([]);
  const [sessions, setSessions] = useState<
    {
      date: string;
      xp_earned: number;
      questions_answered: number;
      correct_answers: number;
    }[]
  >([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const streakData = await getStreak();
      setStreak(streakData);

      // Get sessions from last 30 days
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const { data: sessionData } = await supabase
        .from("sessions")
        .select("*")
        .gte("date", thirtyDaysAgo.toISOString())
        .order("date", { ascending: false });
      setSessions(sessionData || []);

      // Calculate subject stats
      const subjects = getAllSubjects();
      const stats: SubjectStats[] = [];

      for (const subject of subjects) {
        const { count: total } = await supabase
          .from("questions")
          .select("*", { count: "exact", head: true })
          .eq("subject", subject);

        const { data: progress } = await supabase
          .from("user_progress")
          .select("question_id, attempts, correct")
          .in(
            "question_id",
            (
              await supabase
                .from("questions")
                .select("id")
                .eq("subject", subject)
            ).data?.map((q) => q.id) || []
          );

        const attempted = progress?.length || 0;
        const correctTotal =
          progress?.reduce((sum, p) => sum + p.correct, 0) || 0;
        const attemptsTotal =
          progress?.reduce((sum, p) => sum + p.attempts, 0) || 0;

        stats.push({
          subject,
          totalQuestions: total || 0,
          attempted,
          correct: correctTotal,
          accuracy:
            attemptsTotal > 0
              ? Math.round((correctTotal / attemptsTotal) * 100)
              : 0,
          timeSpent: 0,
        });
      }
      setSubjectStats(stats);

      // Find weak topics
      const { data: allProgress } = await supabase
        .from("user_progress")
        .select("question_id, attempts, correct");

      if (allProgress && allProgress.length > 0) {
        const weakIds = allProgress
          .filter((p) => p.attempts >= 2 && p.correct / p.attempts < 0.5)
          .map((p) => p.question_id);

        if (weakIds.length > 0) {
          const { data: weakQuestions } = await supabase
            .from("questions")
            .select("topic, subject")
            .in("id", weakIds.slice(0, 20));

          // Group by topic
          const topicMap = new Map<
            string,
            { subject: Subject; count: number; total: number }
          >();
          weakQuestions?.forEach((q) => {
            const key = `${q.subject}:${q.topic}`;
            const existing = topicMap.get(key) || {
              subject: q.subject as Subject,
              count: 0,
              total: 0,
            };
            existing.count += 1;
            topicMap.set(key, existing);
          });

          const weak: WeakTopic[] = Array.from(topicMap.entries()).map(
            ([key, val]) => ({
              topic: key.split(":")[1],
              subject: val.subject,
              accuracy: Math.round(
                ((val.total - val.count) / Math.max(val.total, 1)) * 100
              ),
              attempts: val.count,
            })
          );
          setWeakTopics(weak.slice(0, 5));
        }
      }
    } catch {
      // Silent fail for progress page
    } finally {
      setLoading(false);
    }
  }

  const levelInfo = getLevelProgress(streak.total_xp);
  const levelTitle = getLevelTitle(levelInfo.level);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="border-primary mx-auto h-10 w-10 animate-spin rounded-full border-4 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Overview Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <OverviewCard
          icon={<Flame className="h-5 w-5 text-orange-400" />}
          label="Current Streak"
          value={`${streak.current_streak} days`}
        />
        <OverviewCard
          icon={<TrendingUp className="h-5 w-5 text-green-400" />}
          label="Total XP"
          value={streak.total_xp.toLocaleString()}
        />
        <OverviewCard
          icon={<Target className="h-5 w-5 text-purple-400" />}
          label="Level"
          value={`${levelInfo.level} (${levelTitle})`}
        />
        <OverviewCard
          icon={<Clock className="h-5 w-5 text-blue-400" />}
          label="Sessions (30d)"
          value={`${sessions.length}`}
        />
      </div>

      {/* Subject Progress */}
      <div className="border-border bg-surface rounded-2xl border p-6">
        <div className="mb-4 flex items-center gap-2">
          <BarChart3 className="text-primary h-5 w-5" />
          <h2 className="font-display text-foreground text-lg font-bold">
            Subject Progress
          </h2>
        </div>
        <div className="space-y-4">
          {subjectStats.map((stat) => {
            const meta = getSubjectMeta(stat.subject);
            const completion =
              stat.totalQuestions > 0
                ? Math.round((stat.attempted / stat.totalQuestions) * 100)
                : 0;

            return (
              <div key={stat.subject} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{meta.emoji}</span>
                    <span className="text-foreground text-sm font-medium">
                      {meta.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-xs">
                    <span className="text-muted">
                      {stat.attempted}/{stat.totalQuestions} done
                    </span>
                    <span
                      className={cn(
                        "font-medium",
                        stat.accuracy >= 80
                          ? "text-green-400"
                          : stat.accuracy >= 50
                            ? "text-yellow-400"
                            : "text-red-400"
                      )}
                    >
                      {stat.accuracy}% accuracy
                    </span>
                  </div>
                </div>
                <div className="bg-surface-2 h-2 overflow-hidden rounded-full">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${completion}%`,
                      background: meta.color,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Weak Areas */}
      {weakTopics.length > 0 && (
        <div className="border-border bg-surface rounded-2xl border p-6">
          <div className="mb-4 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-yellow-400" />
            <h2 className="font-display text-foreground text-lg font-bold">
              Weak Areas
            </h2>
          </div>
          <p className="text-muted mb-4 text-sm">
            These topics need more practice. They&apos;ll appear more frequently
            in your sessions.
          </p>
          <div className="space-y-2">
            {weakTopics.map((topic, i) => {
              const meta = getSubjectMeta(topic.subject);
              return (
                <div
                  key={i}
                  className="bg-surface-2 flex items-center justify-between rounded-xl px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <span>{meta.emoji}</span>
                    <div>
                      <p className="text-foreground text-sm font-medium">
                        {topic.topic}
                      </p>
                      <p className="text-muted text-xs">{meta.label}</p>
                    </div>
                  </div>
                  <span className="text-sm font-medium text-red-400">
                    {topic.accuracy}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Recent Sessions */}
      {sessions.length > 0 && (
        <div className="border-border bg-surface rounded-2xl border p-6">
          <h2 className="font-display text-foreground mb-4 text-lg font-bold">
            Recent Sessions
          </h2>
          <div className="space-y-2">
            {sessions.slice(0, 10).map((session, i) => (
              <div
                key={i}
                className="bg-surface-2 flex items-center justify-between rounded-xl px-4 py-3"
              >
                <span className="text-muted text-sm">
                  {new Date(session.date).toLocaleDateString()}
                </span>
                <div className="flex items-center gap-4 text-sm">
                  <span className="text-foreground">
                    {session.correct_answers}/{session.questions_answered}
                  </span>
                  <span className="text-primary font-medium">
                    +{session.xp_earned} XP
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function OverviewCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="border-border bg-surface rounded-2xl border p-4">
      <div className="mb-2 flex items-center gap-2">
        {icon}
        <span className="text-muted text-xs font-medium tracking-wide uppercase">
          {label}
        </span>
      </div>
      <p className="text-foreground font-display text-lg font-bold">{value}</p>
    </div>
  );
}
