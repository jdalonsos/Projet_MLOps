// components/commun/SkeletonLigne.tsx — Squelettes de chargement

/** Barre grisée générique */
function Bar({ className }: { className: string }) {
  return (
    <div className={`rounded bg-slate-200 dark:bg-slate-700 ${className}`} />
  );
}

/** Squelette d'une ligne réservation/trajet */
export function SkeletonLigne() {
  return (
    <div className="flex animate-pulse items-center justify-between gap-4 rounded-2xl border border-slate-100 bg-white px-5 py-4 dark:border-slate-700 dark:bg-slate-800">
      <Bar className="h-5 w-20 shrink-0 rounded-full" />
      <div className="flex-1 space-y-2">
        <Bar className="h-4 w-2/3" />
        <Bar className="h-3 w-1/2 bg-slate-100 dark:bg-slate-600" />
      </div>
      <Bar className="h-5 w-5 shrink-0" />
    </div>
  );
}

export function SkeletonListeLignes({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonLigne key={i} />
      ))}
    </div>
  );
}

/** Squelette carte trajet (résultats de recherche) */
export function SkeletonCarteTrajet() {
  return (
    <div className="flex animate-pulse flex-col rounded-xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
      <div className="mb-3 flex items-start justify-between">
        <Bar className="h-5 w-24 rounded-full" />
        <Bar className="h-6 w-14" />
      </div>
      <Bar className="mb-1 h-5 w-48" />
      <Bar className="mb-3 h-3 w-32 bg-slate-100 dark:bg-slate-600" />
      <div className="mb-4 flex gap-3">
        <Bar className="h-4 w-28" />
      </div>
      <div className="flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-700">
        <div className="space-y-1.5">
          <Bar className="h-4 w-32" />
          <Bar className="h-3 w-20 bg-slate-100 dark:bg-slate-600" />
        </div>
        <Bar className="h-9 w-24 rounded-lg" />
      </div>
    </div>
  );
}

/** Squelette en-tête + stats dashboard */
export function SkeletonDashboard() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Titre */}
      <div className="space-y-2">
        <Bar className="h-8 w-64" />
        <Bar className="h-4 w-40 bg-slate-100 dark:bg-slate-600" />
      </div>
      {/* Stats cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="rounded-2xl border border-slate-100 bg-white p-5 dark:border-slate-700 dark:bg-slate-800 space-y-3">
            <Bar className="h-4 w-20" />
            <Bar className="h-8 w-16" />
            <Bar className="h-3 w-24 bg-slate-100 dark:bg-slate-600" />
          </div>
        ))}
      </div>
      {/* Liste */}
      <SkeletonListeLignes count={3} />
    </div>
  );
}
