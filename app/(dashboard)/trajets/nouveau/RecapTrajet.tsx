// app/(dashboard)/trajets/nouveau/RecapTrajet.tsx — Récapitulatif visuel temps réel
import { ArrowRightIcon, CalendarIcon, EuroIcon, PackageIcon, TruckIcon } from "lucide-react";

interface RecapTrajetProps {
  adresseDepart: string;
  adresseArrivee: string;
  date: string;
  capaciteKg: string;
  capaciteM3: string;
  prixEuros: string;
  vehiculeLabel: string;
}

export function RecapTrajet({
  adresseDepart,
  adresseArrivee,
  date,
  capaciteKg,
  capaciteM3,
  prixEuros,
  vehiculeLabel,
}: RecapTrajetProps) {
  const dateFormatee = date
    ? new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short" }).format(
        new Date(date),
      )
    : "—";

  return (
    <div className="rounded-xl bg-slate-50 p-5 ring-1 ring-slate-200">
      <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
        Récapitulatif
      </p>

      <div className="space-y-3">
        {/* Itinéraire */}
        <div className="flex items-start gap-2">
          <TruckIcon className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
          <div className="flex flex-col gap-0.5">
            <span className="font-semibold text-slate-800">{adresseDepart || "—"}</span>
            <div className="flex items-center gap-1">
              <ArrowRightIcon className="h-3 w-3 text-slate-400" />
              <span className="font-semibold text-slate-800">{adresseArrivee || "—"}</span>
            </div>
          </div>
        </div>

        {/* Date */}
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <CalendarIcon className="h-4 w-4 shrink-0 text-slate-400" />
          <span>{dateFormatee}</span>
        </div>

        {/* Capacités */}
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <PackageIcon className="h-4 w-4 shrink-0 text-slate-400" />
          <span>
            {capaciteKg || "—"} kg · {capaciteM3 || "—"} m³
          </span>
        </div>

        {/* Prix */}
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <EuroIcon className="h-4 w-4 shrink-0 text-slate-400" />
          <span className="font-bold text-orange-500">{prixEuros || "—"} €</span>
        </div>

        {/* Véhicule */}
        {vehiculeLabel && (
          <div className="border-t border-slate-200 pt-3 text-xs text-slate-500">
            {vehiculeLabel}
          </div>
        )}
      </div>
    </div>
  );
}
