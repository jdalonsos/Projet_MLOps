// components/commun/StatCard.tsx — Carte statistique réutilisable, Server Component
import type { LucideIcon } from "lucide-react";

type Couleur = "amber" | "green" | "blue" | "slate";

const COULEUR_CLASSES: Record<
  Couleur,
  { iconeWrapper: string; icone: string; valeur: string; label: string }
> = {
  amber: {
    iconeWrapper: "bg-amber-100",
    icone: "text-amber-600",
    valeur: "text-amber-700",
    label: "text-amber-600",
  },
  green: {
    iconeWrapper: "bg-green-100",
    icone: "text-green-600",
    valeur: "text-green-700",
    label: "text-green-600",
  },
  blue: {
    iconeWrapper: "bg-blue-100",
    icone: "text-blue-600",
    valeur: "text-blue-700",
    label: "text-blue-600",
  },
  slate: {
    iconeWrapper: "bg-slate-100",
    icone: "text-slate-500",
    valeur: "text-slate-700",
    label: "text-slate-500",
  },
};

interface StatCardProps {
  icone: LucideIcon;
  valeur: number | null;
  label: string;
  couleur?: Couleur;
  suffixe?: string;
}

export function StatCard({ icone: Icone, valeur, label, couleur = "slate", suffixe }: StatCardProps) {
  const c = COULEUR_CLASSES[couleur];

  return (
    <div className="flex flex-col rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
      {/* Icône en haut à droite */}
      <div className="mb-4 flex items-start justify-between">
        <div className={`rounded-lg p-2 ${c.iconeWrapper}`}>
          <Icone className={`h-5 w-5 ${c.icone}`} />
        </div>
      </div>

      {/* Valeur */}
      <p className={`text-3xl font-bold ${c.valeur}`}>
        {valeur === null ? "—" : valeur}
        {valeur !== null && suffixe && (
          <span className="ml-1 text-xl">{suffixe}</span>
        )}
      </p>

      {/* Label */}
      <p className={`mt-1 text-sm font-medium ${c.label}`}>{label}</p>
    </div>
  );
}
