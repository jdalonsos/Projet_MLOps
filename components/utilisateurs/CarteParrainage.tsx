"use client";
// components/utilisateurs/CarteParrainage.tsx
// Affiche le lien de parrainage unique + compteur de filleuls — Client Component

import { useEffect, useState } from "react";

import { CheckIcon, CopyIcon, UsersIcon } from "lucide-react";

interface StatistiquesParrainage {
  code: string;
  lienParrainage: string;
  nombreFilleuls: number;
}

export function CarteParrainage() {
  const [stats, setStats] = useState<StatistiquesParrainage | null>(null);
  const [copie, setCopie] = useState(false);

  useEffect(() => {
    fetch("/api/utilisateurs/moi/parrainage")
      .then((r) => r.json() as Promise<StatistiquesParrainage>)
      .then(setStats)
      .catch(() => null);
  }, []);

  async function handleCopier() {
    if (!stats) return;
    await navigator.clipboard.writeText(stats.lienParrainage);
    setCopie(true);
    setTimeout(() => setCopie(false), 2000);
  }

  if (!stats) {
    return (
      <div className="h-24 animate-pulse rounded-xl bg-slate-100" />
    );
  }

  return (
    <div className="rounded-xl border border-orange-100 bg-orange-50 p-4">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-orange-700">
          Mon lien de parrainage
        </span>
        <span className="flex items-center gap-1.5 rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-semibold text-orange-800">
          <UsersIcon className="h-3.5 w-3.5" />
          {stats.nombreFilleuls} filleul{stats.nombreFilleuls !== 1 ? "s" : ""}
        </span>
      </div>

      <div className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 ring-1 ring-orange-200">
        <span className="flex-1 truncate text-xs text-slate-600">{stats.lienParrainage}</span>
        <button
          type="button"
          onClick={handleCopier}
          className="shrink-0 text-orange-500 hover:text-orange-700"
          aria-label="Copier le lien"
        >
          {copie ? (
            <CheckIcon className="h-4 w-4 text-green-500" />
          ) : (
            <CopyIcon className="h-4 w-4" />
          )}
        </button>
      </div>

      <p className="mt-2 text-xs text-orange-600">
        Partagez ce lien — chaque inscription via votre lien compte comme un filleul.
      </p>
    </div>
  );
}
