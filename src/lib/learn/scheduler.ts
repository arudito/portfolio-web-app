import type { Subject } from "./supabase";

export type DaySchedule = {
  day: string;
  subject: Subject;
  label: string;
  emoji: string;
  color: string;
  phases: Phase[];
};

export type Phase = {
  name: string;
  duration: number; // minutes
  type: "warmup" | "practice" | "cooldown";
  description: string;
};

const SUBJECT_META: Record<
  Subject,
  { label: string; emoji: string; color: string }
> = {
  dsa: { label: "Data Structures & Algorithms", emoji: "🧠", color: "#6c63ff" },
  javascript: {
    label: "JavaScript / TypeScript",
    emoji: "⚡",
    color: "#f7df1e",
  },
  react: { label: "React / Next.js", emoji: "⚛️", color: "#61dafb" },
  css: { label: "CSS / Frontend", emoji: "🎨", color: "#ff6584" },
  "react-native": { label: "React Native", emoji: "📱", color: "#43e97b" },
};

const WEEKLY_SCHEDULE: { day: string; subject: Subject }[] = [
  { day: "Monday", subject: "dsa" },
  { day: "Tuesday", subject: "javascript" },
  { day: "Wednesday", subject: "react" },
  { day: "Thursday", subject: "css" },
  { day: "Friday", subject: "react-native" },
  { day: "Saturday", subject: "dsa" }, // Review weak areas
  { day: "Sunday", subject: "javascript" }, // Flashcard day
];

const STANDARD_PHASES: Phase[] = [
  {
    name: "Warm-up",
    duration: 5,
    type: "warmup",
    description: "Flashcard review of previously learned concepts",
  },
  {
    name: "Practice",
    duration: 50,
    type: "practice",
    description: "Mix of MCQ + code challenges at adaptive difficulty",
  },
  {
    name: "Cool-down",
    duration: 10,
    type: "cooldown",
    description: "Summary, XP tally, review weak areas",
  },
];

const REVIEW_PHASES: Phase[] = [
  {
    name: "Weak Areas",
    duration: 30,
    type: "warmup",
    description: "Focus on topics with lowest accuracy this week",
  },
  {
    name: "Spaced Repetition",
    duration: 25,
    type: "practice",
    description: "Flashcards due for review today",
  },
  {
    name: "Summary",
    duration: 5,
    type: "cooldown",
    description: "Weekly progress review and next week goals",
  },
];

export function getTodaySchedule(): DaySchedule {
  const dayIndex = new Date().getDay(); // 0=Sun, 1=Mon...
  // Convert to Mon=0 schedule
  const scheduleIndex = dayIndex === 0 ? 6 : dayIndex - 1;
  const entry = WEEKLY_SCHEDULE[scheduleIndex];
  const meta = SUBJECT_META[entry.subject];
  const isWeekend = scheduleIndex >= 5;

  return {
    day: entry.day,
    subject: entry.subject,
    label: meta.label,
    emoji: meta.emoji,
    color: meta.color,
    phases: isWeekend ? REVIEW_PHASES : STANDARD_PHASES,
  };
}

export function getWeekSchedule(): DaySchedule[] {
  return WEEKLY_SCHEDULE.map((entry, i) => {
    const meta = SUBJECT_META[entry.subject];
    const isWeekend = i >= 5;
    return {
      day: entry.day,
      subject: entry.subject,
      label: meta.label,
      emoji: meta.emoji,
      color: meta.color,
      phases: isWeekend ? REVIEW_PHASES : STANDARD_PHASES,
    };
  });
}

export function getSubjectMeta(subject: Subject) {
  return SUBJECT_META[subject];
}

export function getAllSubjects(): Subject[] {
  return ["dsa", "javascript", "react", "css", "react-native"];
}

export const TOPICS: Record<Subject, string[]> = {
  dsa: [
    "Arrays & Hashing",
    "Two Pointers",
    "Sliding Window",
    "Stack",
    "Binary Search",
    "Linked List",
    "Trees",
    "Graphs",
    "Dynamic Programming",
    "Greedy",
    "Backtracking",
    "Heap / Priority Queue",
    "Intervals",
    "Bit Manipulation",
  ],
  javascript: [
    "Closures & Scope",
    "Prototypes & this",
    "Async/Await & Promises",
    "Event Loop",
    "TypeScript Generics",
    "TypeScript Utility Types",
    "ES6+ Features",
    "Error Handling",
    "Modules & Bundling",
    "Web APIs",
    "Design Patterns",
    "Testing",
  ],
  react: [
    "Hooks (useState, useEffect, etc.)",
    "Component Patterns",
    "State Management",
    "React Server Components",
    "Next.js App Router",
    "Data Fetching",
    "Performance Optimization",
    "Context & Providers",
    "Forms & Validation",
    "Routing & Navigation",
    "Testing React",
    "Suspense & Error Boundaries",
  ],
  css: [
    "Flexbox",
    "Grid",
    "Animations & Transitions",
    "Responsive Design",
    "Specificity & Cascade",
    "Custom Properties",
    "Pseudo-classes & Elements",
    "Container Queries",
    "Accessibility (a11y)",
    "Tailwind CSS Patterns",
    "BEM & Architecture",
    "Modern CSS Features",
  ],
  "react-native": [
    "Core Components",
    "Navigation (React Navigation)",
    "Styling & Layout",
    "State Management",
    "Native Modules",
    "Animations (Reanimated)",
    "Performance",
    "Platform-specific Code",
    "Expo vs Bare",
    "Push Notifications",
    "Storage & Persistence",
    "Debugging",
  ],
};
