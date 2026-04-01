export default function Loading() {
  return (
    <div className="pt-24 pb-24">
      <div className="mx-auto max-w-7xl animate-pulse px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <div className="bg-surface mb-3 h-10 w-48 rounded-xl" />
          <div className="bg-surface h-4 w-72 rounded" />
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="border-border bg-surface rounded-2xl border p-6"
            >
              <div className="bg-surface-2 mb-4 h-10 w-10 rounded-xl" />
              <div className="bg-surface-2 mb-2 h-5 w-3/4 rounded" />
              <div className="bg-surface-2 mb-1 h-4 w-full rounded" />
              <div className="bg-surface-2 h-4 w-5/6 rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
