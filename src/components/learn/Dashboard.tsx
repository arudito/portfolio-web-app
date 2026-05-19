"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  getTodaySchedule,
  getWeekSchedule,
  type DaySchedule,
} from "@/lib/learn/scheduler";
import { getLevelProgress, getLevelTitle } from "@/lib/learn/xp";
import { getStreak } from "@/lib/learn/questions";
import {
  Flame,
  Trophy,
  Zap,
  BookOpen,
  Code2,
  Brain,
  Target,
  Clock,
  ChevronRight,
  TrendingUp,
} from "lucide-react";

export default function Dashboard() {
  const [today, setToday] = useState<DaySchedule | null>(null);
  const [week, setWeek] = useState<DaySchedule[]>([]);
  const [streak, setStreak] = useState({
    current_streak: 0,
    longest_streak: 0,
    last_active_date: "",
    total_xp: 0,
  });

  useEffect(() => {
    setToday(getTodaySchedule());
    setWeek(getWeekSchedule());
    getStreak()
      .then(setStreak)
      .catch(() => {});
  }, []);

  const levelInfo = getLevelProgress(streak.total_xp);
  const levelTitle = getLevelTitle(levelInfo.level);
  const dayOfWeek = new Date().getDay();
  const todayIndex = dayOfWeek === 0 ? 6 : dayOfWeek - 1;

  return (
    <div className="space-y-8">
      {/* Header Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard
          icon={<Flame className="h-5 w-5 text-orange-400" />}
          label="Streak"
          value={`${streak.current_streak} days`}
          color="orange"
        />
        <StatCard
          icon={<Zap className="h-5 w-5 text-yellow-400" />}
          label="Total XP"
          value={streak.total_xp.toLocaleString()}
          color="yellow"
        />
        <StatCard
          icon={<Trophy className="h-5 w-5 text-purple-400" />}
          label="Level"
          value={`${levelInfo.level} - ${levelTitle}`}
          color="purple"
        />
        <StatCard
          icon={<Target className="h-5 w-5 text-green-400" />}
          label="Longest Streak"
          value={`${streak.longest_streak} days`}
          color="green"
        />
      </div>

      {/* Level Progress */}
      <div className="border-border bg-surface rounded-2xl border p-6">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-foreground font-medium">
            Level {levelInfo.level} — {levelTitle}
          </span>
          <span className="text-muted text-sm">
            {levelInfo.currentXP} / {levelInfo.nextLevelXP} XP
          </span>
        </div>
        <div className="bg-surface-2 h-3 overflow-hidden rounded-full">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[var(--primary)] to-[var(--accent)] transition-all duration-500"
            style={{ width: `${levelInfo.progress * 100}%` }}
          />
        </div>
      </div>

      {/* Today's Session */}
      {today && (
        <div className="border-border bg-surface rounded-2xl border p-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                className="flex h-12 w-12 items-center justify-center rounded-xl text-2xl"
                style={{ background: `${today.color}20` }}
              >
                {today.emoji}
              </div>
              <div>
                <h2 className="font-display text-foreground text-lg font-bold">
                  Today&apos;s Focus
                </h2>
                <p className="text-muted text-sm">
                  {today.day} — {today.label}
                </p>
              </div>
            </div>
            <Link
              href="/learn/quiz"
              className="bg-primary hover:bg-primary-hover flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium text-white transition-colors"
            >
              Start Session
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {today.phases.map((phase) => (
              <div key={phase.name} className="bg-surface-2 rounded-xl p-4">
                <div className="mb-1 flex items-center gap-2">
                  <Clock className="text-muted h-4 w-4" />
                  <span className="text-foreground text-sm font-medium">
                    {phase.name}
                  </span>
                  <span className="text-muted ml-auto text-xs">
                    {phase.duration} min
                  </span>
                </div>
                <p className="text-muted text-xs">{phase.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="grid gap-4 sm:grid-cols-3">
        <QuickAction
          href="/learn/quiz"
          icon={<Brain className="h-6 w-6" />}
          title="Quiz"
          description="MCQ & output prediction"
          color="#6c63ff"
        />
        <QuickAction
          href="/learn/practice"
          icon={<Code2 className="h-6 w-6" />}
          title="Code Practice"
          description="Write & run challenges"
          color="#43e97b"
        />
        <QuickAction
          href="/learn/flashcards"
          icon={<BookOpen className="h-6 w-6" />}
          title="Flashcards"
          description="Spaced repetition review"
          color="#ff6584"
        />
      </div>

      {/* Weekly Schedule */}
      <div className="border-border bg-surface rounded-2xl border p-6">
        <div className="mb-4 flex items-center gap-2">
          <TrendingUp className="text-primary h-5 w-5" />
          <h2 className="font-display text-foreground text-lg font-bold">
            Weekly Schedule
          </h2>
        </div>
        <div className="grid gap-2">
          {week.map((day, i) => (
            <div
              key={day.day}
              className={cn(
                "flex items-center gap-3 rounded-xl px-4 py-3 transition-colors",
                i === todayIndex
                  ? "bg-primary/10 border-primary/30 border"
                  : "bg-surface-2"
              )}
            >
              <span className="text-xl">{day.emoji}</span>
              <span
                className={cn(
                  "w-24 text-sm font-medium",
                  i === todayIndex ? "text-primary" : "text-foreground"
                )}
              >
                {day.day}
              </span>
              <span className="text-muted text-sm">{day.label}</span>
              {i === todayIndex && (
                <span className="bg-primary/20 text-primary ml-auto rounded-full px-2 py-0.5 text-xs font-medium">
                  Today
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: string;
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

function QuickAction({
  href,
  icon,
  title,
  description,
  color,
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  color: string;
}) {
  return (
    <Link
      href={href}
      className="group border-border bg-surface hover:border-primary/40 flex items-center gap-4 rounded-2xl border p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg"
    >
      <div
        className="flex h-12 w-12 items-center justify-center rounded-xl transition-transform group-hover:scale-110"
        style={{ background: `${color}20`, color }}
      >
        {icon}
      </div>
      <div>
        <h3 className="font-display text-foreground group-hover:text-primary font-bold transition-colors">
          {title}
        </h3>
        <p className="text-muted text-sm">{description}</p>
      </div>
    </Link>
  );
}
