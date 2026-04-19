// components/points-relais/PanneauRelaisProches.tsx
// Server Component — affiche les 5 points relais les plus proches du lieu de départ

import { MapPinIcon } from "lucide-react";

import { PointRelaisRepositoryPrisma } from "@/points-relais/infrastructure/PointRelaisRepositoryPrisma";
import { TrouverPointsRelaisProches } from "@/points-relais/usecases/TrouverPointsRelaisProches";

interface Props {
  lat: number;
  lng: number;
  villeDepart: string;
}

export async function PanneauRelaisProches({ lat, lng, villeDepart }: Props) {
  const useCase = new TrouverPointsRelaisProches(new PointRelaisRepositoryPrisma());
  const relais = await useCase.executer(lat, lng, 5);

  if (relais.length === 0) return null;

  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
      <div className="mb-3 flex items-center gap-2">
        <MapPinIcon className="h-4 w-4 text-orange-400" />
        <h2 className="text-sm font-semibold text-slate-700">
          Points relais La Poste proches de {villeDepart}
        </h2>
      </div>
      <p className="mb-4 text-xs text-slate-400">
        Vous pouvez déposer votre colis en main propre au transporteur, ou le confier à l&apos;un
        de ces points relais à proximité du lieu de départ.
      </p>
      <ul className="space-y-3">
        {relais.map((r) => (
          <li key={r.id} className="flex items-start gap-3">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-orange-100 text-xs font-semibold text-orange-600">
              {Math.round(r.distanceKm * 10) / 10 < 1
                ? `${Math.round(r.distanceKm * 1000)} m`
                : `${(Math.round(r.distanceKm * 10) / 10).toString().replace(".", ",")} km`}
            </span>
            <div>
              <p className="text-sm font-medium text-slate-900">{r.nom}</p>
              <p className="text-xs text-slate-500">
                {r.adresse} — {r.codePostal} {r.ville}
              </p>
              <p className="text-xs text-slate-400">{r.type}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
