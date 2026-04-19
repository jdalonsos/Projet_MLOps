// components/trajets/LigneTrajets.tsx — Ligne cliquable dans la liste des trajets du transporteur
import Link from "next/link";

import { ArrowRightIcon } from "lucide-react";

import { StatusBadge } from "@components/commun/StatusBadge";

import type { StatutTrajet } from "@/trajets/domain/Trajet";

interface LigneTrajetsProps {
  id: string;
  villeDepart: string;
  villeArrivee: string;
  date: Date;
  capaciteKg: number;
  prixEuros: number;
  statut: StatutTrajet;
}

export function LigneTrajets({
  id,
  villeDepart,
  villeArrivee,
  date,
  capaciteKg,
  prixEuros,
  statut,
}: LigneTrajetsProps) {
  const dateFormatee = new Date(date).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <Link
      href={`/trajets/${id}`}
      className="flex items-center justify-between rounded-xl border border-slate-100 bg-white px-5 py-4 shadow-sm transition-shadow hover:shadow-md"
    >
      <div className="flex items-center gap-4">
        <StatusBadge status={statut} />
        <div>
          <p className="flex items-center gap-1.5 font-medium text-slate-900">
            {villeDepart}
            <ArrowRightIcon className="h-3.5 w-3.5 text-slate-400" />
            {villeArrivee}
          </p>
          <p className="mt-0.5 text-sm text-slate-400">{dateFormatee}</p>
        </div>
      </div>
      <div className="text-right">
        <p className="font-semibold text-orange-500">{prixEuros} €</p>
        <p className="mt-0.5 text-sm text-slate-400">{capaciteKg} kg</p>
      </div>
    </Link>
  );
}
