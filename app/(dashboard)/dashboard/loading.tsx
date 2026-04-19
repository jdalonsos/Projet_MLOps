// app/(dashboard)/dashboard/loading.tsx — Skeleton spécifique dashboard : StatCards + réservations
import { SkeletonListeLignes } from "@components/commun/SkeletonLigne";

function SkeletonStatCard() {
  return (
    <div className="animate-pulse rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-100 dark:bg-slate-800 dark:ring-slate-700">
      <div className="mb-4 h-9 w-9 rounded-lg bg-slate-200 dark:bg-slate-700" />
      <div className="h-8 w-16 rounded bg-slate-200 dark:bg-slate-700" />
      <div className="mt-1 h-4 w-24 rounded bg-slate-100 dark:bg-slate-600" />
    </div>
  );
}

export default function Loading() {
  return (
    <div className="space-y-10">
      {/* Titre */}
      <div className="animate-pulse">
        <div className="h-8 w-56 rounded bg-slate-200" />
        <div className="mt-1 h-4 w-40 rounded bg-slate-100" />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <SkeletonStatCard />
        <SkeletonStatCard />
        <SkeletonStatCard />
      </div>

      {/* Actions */}
      <div className="animate-pulse flex gap-3">
        <div className="h-10 w-40 rounded-lg bg-slate-200" />
        <div className="h-10 w-40 rounded-lg bg-slate-200" />
      </div>

      {/* Réservations */}
      <SkeletonListeLignes count={3} />
    </div>
  );
}
