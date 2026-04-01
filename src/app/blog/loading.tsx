export default function Loading() {
  return (
    <div className="pt-24 pb-24">
      <div className="mx-auto max-w-4xl animate-pulse px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-10">
          <div className="bg-surface mb-3 h-10 w-48 rounded-xl" />
          <div className="bg-surface h-4 w-80 rounded" />
        </div>
        {/* Search bar */}
        <div className="bg-surface mb-8 h-11 w-full rounded-xl" />
        {/* Cards */}
        <div className="grid gap-6 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="border-border bg-surface rounded-2xl border p-6"
            >
              <div className="bg-surface-2 mb-3 h-4 w-24 rounded" />
              <div className="bg-surface-2 mb-2 h-6 w-3/4 rounded" />
              <div className="bg-surface-2 mb-1 h-4 w-full rounded" />
              <div className="bg-surface-2 mb-4 h-4 w-5/6 rounded" />
              <div className="flex gap-2">
                <div className="bg-surface-2 h-5 w-16 rounded-full" />
                <div className="bg-surface-2 h-5 w-16 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
