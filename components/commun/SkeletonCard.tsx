// components/commun/SkeletonCard.tsx — Skeleton loader carte trajet
export function SkeletonCard() {
  return (
    <div className="animate-pulse rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
      {/* Badge + prix */}
      <div className="mb-4 flex items-start justify-between">
        <div className="h-5 w-16 rounded-full bg-slate-200" />
        <div className="h-7 w-20 rounded bg-slate-200" />
      </div>

      {/* Itinéraire */}
      <div className="mb-2 h-6 w-3/4 rounded bg-slate-200" />

      {/* Date */}
      <div className="mb-4 h-4 w-1/2 rounded bg-slate-100" />

      {/* Capacités */}
      <div className="mb-4 flex gap-3">
        <div className="h-4 w-24 rounded bg-slate-100" />
        <div className="h-4 w-20 rounded bg-slate-100" />
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-slate-100 pt-4">
        <div className="h-4 w-32 rounded bg-slate-200" />
        <div className="h-9 w-24 rounded-lg bg-slate-200" />
      </div>
    </div>
  );
}

export function SkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}
