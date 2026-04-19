// app/(dashboard)/trajets/loading.tsx — Skeleton liste de trajets
import { SkeletonListeLignes } from "@components/commun/SkeletonLigne";

export default function Loading() {
  return (
    <div className="space-y-5">
      <div className="animate-pulse">
        <div className="h-8 w-36 rounded bg-slate-200" />
        <div className="mt-1 h-4 w-48 rounded bg-slate-100" />
      </div>
      <SkeletonListeLignes count={5} />
    </div>
  );
}
