// app/(dashboard)/expeditions/nouvelle/EstimationPrix.tsx — Estimation indicative côté client
import { ArrowRightIcon, CalendarIcon, PackageIcon, ScaleIcon } from "lucide-react";

interface EstimationPrixProps {
  villeDepart: string;
  villeArrivee: string;
  date: string;
  poidsKg: string;
  volumeM3: string;
  typeMarchandise: string;
}

const TARIF_PAR_KG = 0.5;

export function EstimationPrix({
  villeDepart,
  villeArrivee,
  date,
  poidsKg,
  volumeM3,
  typeMarchandise,
}: EstimationPrixProps) {
  const poids = parseFloat(poidsKg);
  const estimation = !isNaN(poids) && poids > 0 ? Math.round(poids * TARIF_PAR_KG) : null;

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
        <div className="flex items-center gap-2">
          <PackageIcon className="h-4 w-4 shrink-0 text-orange-500" />
          <span className="font-semibold text-slate-800">{villeDepart || "—"}</span>
          <ArrowRightIcon className="h-4 w-4 text-slate-400" />
          <span className="font-semibold text-slate-800">{villeArrivee || "—"}</span>
        </div>

        {/* Date */}
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <CalendarIcon className="h-4 w-4 shrink-0 text-slate-400" />
          <span>{dateFormatee}</span>
        </div>

        {/* Poids / Volume */}
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <ScaleIcon className="h-4 w-4 shrink-0 text-slate-400" />
          <span>
            {poidsKg || "—"} kg{volumeM3 ? ` · ${volumeM3} m³` : ""}
          </span>
        </div>

        {/* Type marchandise */}
        {typeMarchandise && <div className="text-sm text-slate-500">{typeMarchandise}</div>}
      </div>

      {/* Estimation */}
      {estimation !== null && (
        <div className="mt-4 border-t border-slate-200 pt-4">
          <p className="text-xs text-slate-400">Estimation indicative</p>
          <p className="mt-1 text-2xl font-bold text-orange-500">≈ {estimation} €</p>
          <p className="mt-1 text-xs italic text-slate-400">
            Estimation non contractuelle — basée sur {TARIF_PAR_KG} €/kg
          </p>
        </div>
      )}
    </div>
  );
}
