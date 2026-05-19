import PinGate from "@/components/learn/PinGate";

export const metadata = {
  title: "Learning Companion",
  description:
    "Personal learning companion with quizzes, code challenges, and spaced repetition.",
};

export default function LearnLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="pt-24 pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <PinGate>{children}</PinGate>
      </div>
    </div>
  );
}
