// components/trajets/CarteTrajet.tsx — Carte trajet, Server Component
import Link from "next/link";

import { ArrowRightIcon, MapPinIcon, PackageIcon, StarIcon } from "lucide-react";

import type { TrajetResultat } from "@/trajets/domain/Trajet";

interface CarteTrajetProps {
  trajet: TrajetResultat;
  distanceKm?: number;
}

export function CarteTrajet({ trajet, distanceKm }: CarteTrajetProps) {
  const dateFormatee = new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(trajet.date));

  const note = trajet.transporteur.noteMoyenne;

  return (
    <div className="group flex flex-col rounded-xl border border-slate-100 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      {/* Header : badge disponible + distance + prix */}
      <div className="mb-3 flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center rounded-full border border-orange-200 bg-orange-50 px-2.5 py-0.5 text-xs font-medium text-orange-700">
            Disponible
          </span>
          {distanceKm !== undefined && (
            <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-600">
              <MapPinIcon className="h-3 w-3 text-slate-400" />~{Math.round(distanceKm)} km
            </span>
          )}
        </div>
        <div className="flex shrink-0 flex-col items-end">
          <span className="text-xl font-bold text-orange-500">{trajet.prixEuros} €</span>
          <span className="text-xs text-slate-400">coffre plein</span>
        </div>
      </div>

      {/* Itinéraire */}
      <div className="mb-1 flex items-center gap-2">
        <span className="font-semibold text-slate-900">{trajet.villeDepart}</span>
        <ArrowRightIcon className="h-4 w-4 shrink-0 text-slate-400" />
        <span className="font-semibold text-slate-900">{trajet.villeArrivee}</span>
      </div>

      {/* Adresses complètes */}
      {(trajet.adresseDepart ?? trajet.adresseArrivee) && (
        <p className="mb-1 text-xs text-slate-400">
          {trajet.adresseDepart ?? trajet.villeDepart} → {trajet.adresseArrivee ?? trajet.villeArrivee}
        </p>
      )}

      {/* Date */}
      <p className="mb-3 text-sm text-slate-500">{dateFormatee}</p>

      {/* Capacités */}
      <div className="mb-4 flex items-center gap-3 text-sm text-slate-500">
        <PackageIcon className="h-4 w-4 text-slate-400" />
        <span>{trajet.capaciteKg} kg disponibles</span>
        <span className="text-slate-300">·</span>
        <span>{trajet.capaciteM3} m³</span>
      </div>

      {trajet.description && (
        <p className="mb-4 line-clamp-2 text-sm italic text-slate-400">{trajet.description}</p>
      )}

      {/* Footer : transporteur + bouton */}
      <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4">
        <div>
          <p className="text-sm font-medium text-slate-700">
            {trajet.transporteur.prenom} {trajet.transporteur.nom}
          </p>
          {note !== null ? (
            <div className="flex items-center gap-1 text-xs">
              <StarIcon className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              <span className="font-medium text-amber-600">{note.toFixed(1)}</span>
              <span className="text-slate-400">({trajet.transporteur.nombreAvis} avis)</span>
            </div>
          ) : (
            <p className="text-xs text-slate-400">Pas encore d&apos;avis</p>
          )}
        </div>

        <Link
          href={`/reservations/directe?tripId=${trajet.id}`}
          className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-medium text-white transition-all duration-150 hover:bg-orange-600 hover:shadow-lg hover:shadow-orange-200 active:scale-95 dark:hover:shadow-orange-900/30"
        >
          Réserver
        </Link>
      </div>
    </div>
  );
}
