"use client";
// app/(public)/recherche/page.tsx — Formulaire de recherche redesigné
import { useRouter } from "next/navigation";

import { ArrowRightIcon, SearchIcon } from "lucide-react";

import { Button } from "@components/commun/Button";

export default function RecherchePage() {
  const router = useRouter();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const params = new URLSearchParams();
    params.set("depart", formData.get("depart") as string);
    params.set("arrivee", formData.get("arrivee") as string);

    const date = formData.get("date") as string;
    if (date) params.set("date", date);

    const poids = formData.get("poidsKg") as string;
    if (poids) params.set("poidsKg", poids);

    router.push(`/resultats?${params.toString()}`);
  }

  return (
    <section className="flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center bg-slate-50 px-6 py-16">
      <div className="w-full max-w-2xl">
        {/* Titre */}
        <div className="mb-10 text-center">
          <h1 className="text-3xl font-bold text-slate-900">Trouvez un transporteur</h1>
          <p className="mt-2 text-slate-500">
            Recherchez parmi les trajets disponibles partout en France
          </p>
        </div>

        {/* Formulaire */}
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Départ → Arrivée */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_auto_1fr]">
              <div>
                <label htmlFor="depart" className="block text-sm font-medium text-slate-700">
                  Ville de départ
                </label>
                <div className="relative mt-1.5">
                  <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="depart"
                    name="depart"
                    type="text"
                    required
                    placeholder="Paris"
                    className="block w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
                  />
                </div>
              </div>

              <div className="hidden items-end pb-2.5 sm:flex">
                <ArrowRightIcon className="h-5 w-5 text-slate-400" />
              </div>

              <div>
                <label htmlFor="arrivee" className="block text-sm font-medium text-slate-700">
                  Ville d&apos;arrivée
                </label>
                <div className="relative mt-1.5">
                  <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="arrivee"
                    name="arrivee"
                    type="text"
                    required
                    placeholder="Lyon"
                    className="block w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
                  />
                </div>
              </div>
            </div>

            {/* Filtres optionnels */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="date" className="block text-sm font-medium text-slate-700">
                  Date souhaitée <span className="font-normal text-slate-400">— optionnel</span>
                </label>
                <input
                  id="date"
                  name="date"
                  type="date"
                  className="mt-1.5 block w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
                />
              </div>
              <div>
                <label htmlFor="poidsKg" className="block text-sm font-medium text-slate-700">
                  Capacité min (kg) <span className="font-normal text-slate-400">— optionnel</span>
                </label>
                <input
                  id="poidsKg"
                  name="poidsKg"
                  type="number"
                  min="0.1"
                  step="0.1"
                  placeholder="Ex : 50"
                  className="mt-1.5 block w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
                />
              </div>
            </div>

            <Button type="submit" size="lg" className="w-full">
              Rechercher un trajet
            </Button>
          </form>
        </div>
      </div>
    </section>
  );
}
