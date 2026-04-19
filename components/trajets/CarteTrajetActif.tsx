// components/trajets/CarteTrajetActif.tsx — Carte trajet actif transporteur, Server Component
import Link from "next/link";

import { ArrowRightIcon, PackageIcon } from "lucide-react";

interface CarteTrajetActifProps {
  id: string;
  villeDepart: string;
  villeArrivee: string;
  date: Date;
  capaciteKg: number;
  prixEuros: number;
}

export function CarteTrajetActif({
  id,
  villeDepart,
  villeArrivee,
  date,
  capaciteKg,
  prixEuros,
}: CarteTrajetActifProps) {
  const dateFormatee = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" }).format(
    new Date(date),
  );

  return (
    <Link
      href={`/trajets/${id}`}
      className="flex items-center justify-between rounded-xl border border-slate-100 bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-800">{villeDepart}</span>
          <ArrowRightIcon className="h-4 w-4 shrink-0 text-slate-400" />
          <span className="font-semibold text-slate-800">{villeArrivee}</span>
        </div>
        <div className="mt-1 flex items-center gap-3 text-xs text-slate-400">
          <span>{dateFormatee}</span>
          <span className="text-slate-200">·</span>
          <span className="flex items-center gap-1">
            <PackageIcon className="h-3.5 w-3.5" />
            {capaciteKg} kg disponibles
          </span>
        </div>
      </div>
      <span className="ml-4 shrink-0 font-bold text-orange-500">{prixEuros} €</span>
    </Link>
  );
}
