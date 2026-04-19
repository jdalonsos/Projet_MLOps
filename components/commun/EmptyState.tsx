// components/commun/EmptyState.tsx — État vide réutilisable
import Link from "next/link";

import type { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icone: LucideIcon;
  titre: string;
  description?: string;
  cta?: { label: string; href: string };
}

export function EmptyState({ icone: Icone, titre, description, cta }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-200 bg-white py-14 text-center">
      <Icone className="mb-4 h-10 w-10 text-slate-300" />
      <p className="font-semibold text-slate-600">{titre}</p>
      {description && <p className="mt-1 text-sm text-slate-400">{description}</p>}
      {cta && (
        <Link
          href={cta.href}
          className="mt-5 rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-orange-600"
        >
          {cta.label}
        </Link>
      )}
    </div>
  );
}
