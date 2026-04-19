"use client";
// components/trajets/FiltresBarre.tsx — Barre de filtres résultats, collapsable sur mobile
import { useState } from "react";

import { useRouter } from "next/navigation";

import { MapPinIcon, SlidersHorizontalIcon } from "lucide-react";

interface FiltresBarreProps {
  depart: string;
  arrivee: string;
  dateInit?: string;
  poidsInit?: string;
  adresseRefInit?: string;
}

export function FiltresBarre({
  depart,
  arrivee,
  dateInit = "",
  poidsInit = "",
  adresseRefInit = "",
}: FiltresBarreProps) {
  const router = useRouter();
  const [ouvert, setOuvert] = useState(false);
  const [date, setDate] = useState(dateInit);
  const [poids, setPoids] = useState(poidsInit);
  const [adresseRef, setAdresseRef] = useState(adresseRefInit);

  function appliquer() {
    const params = new URLSearchParams({ depart, arrivee });
    if (date) params.set("date", date);
    if (poids) params.set("poidsKg", poids);
    if (adresseRef) params.set("adresseRef", adresseRef);
    router.push(`/resultats?${params.toString()}`);
    setOuvert(false);
  }

  function reinitialiser() {
    setDate("");
    setPoids("");
    setAdresseRef("");
    router.push(
      `/resultats?depart=${encodeURIComponent(depart)}&arrivee=${encodeURIComponent(arrivee)}`,
    );
    setOuvert(false);
  }

  const aDesFiltres = Boolean(date || poids || adresseRef);

  return (
    <div className="mb-6 rounded-xl border border-slate-200 bg-white shadow-sm">
      {/* Barre de déclenchement */}
      <button
        type="button"
        onClick={() => setOuvert((v) => !v)}
        className="flex w-full items-center justify-between px-5 py-3.5 text-sm font-medium text-slate-700"
      >
        <span className="flex items-center gap-2">
          <SlidersHorizontalIcon className="h-4 w-4 text-slate-400" />
          Filtres
          {aDesFiltres && (
            <span className="rounded-full bg-orange-100 px-2 py-0.5 text-xs font-semibold text-orange-600">
              actifs
            </span>
          )}
        </span>
        <span className="text-slate-400">{ouvert ? "▲" : "▼"}</span>
      </button>

      {/* Panneau filtres */}
      {ouvert && (
        <div className="border-t border-slate-100 px-5 pb-5 pt-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="filtre-date" className="block text-xs font-medium text-slate-600">
                Date minimum
              </label>
              <input
                id="filtre-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1.5 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
              />
            </div>
            <div>
              <label htmlFor="filtre-poids" className="block text-xs font-medium text-slate-600">
                Poids minimum (kg)
              </label>
              <input
                id="filtre-poids"
                type="number"
                min="0"
                step="1"
                value={poids}
                onChange={(e) => setPoids(e.target.value)}
                placeholder="Ex : 50"
                className="mt-1.5 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="filtre-adresse-ref" className="block text-xs font-medium text-slate-600">
                <span className="inline-flex items-center gap-1">
                  <MapPinIcon className="h-3.5 w-3.5 text-orange-400" />
                  Près de mon adresse — affiche la distance au point de départ
                </span>
              </label>
              <input
                id="filtre-adresse-ref"
                type="text"
                value={adresseRef}
                onChange={(e) => setAdresseRef(e.target.value)}
                placeholder="Ex : 10 rue de Rivoli, 75001 Paris"
                className="mt-1.5 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
              />
            </div>
          </div>

          <div className="mt-4 flex gap-3">
            <button
              type="button"
              onClick={appliquer}
              className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-medium text-white hover:bg-orange-600"
            >
              Appliquer
            </button>
            {aDesFiltres && (
              <button
                type="button"
                onClick={reinitialiser}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                Réinitialiser
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
