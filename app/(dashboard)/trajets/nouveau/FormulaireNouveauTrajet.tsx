"use client";
// app/(dashboard)/trajets/nouveau/FormulaireNouveauTrajet.tsx
import { useCallback, useState } from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { CheckCircleIcon } from "lucide-react";

import { Button } from "@components/commun/Button";
import { ChampAdresseAutocomplete } from "@components/commun/ChampAdresseAutocomplete";

import type { Vehicule } from "@/utilisateurs/domain/Vehicule";

import { RecapTrajet } from "./RecapTrajet";

const INPUT_CLASS =
  "mt-1.5 block w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500";

const LABEL_CLASS = "block text-sm font-medium text-slate-700";
const HINT_CLASS = "mt-1 text-xs text-slate-400";

interface Props {
  vehicules: Vehicule[];
}

export default function FormulaireNouveauTrajet({ vehicules }: Props) {
  const router = useRouter();
  const dateMin = new Date().toISOString().slice(0, 16);
  const [erreur, setErreur] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [trajetId, setTrajetId] = useState<string | null>(null);

  // État pour le récapitulatif temps réel
  const [recap, setRecap] = useState({
    adresseDepart: "",
    adresseArrivee: "",
    date: "",
    capaciteKg: "",
    capaciteM3: "",
    prixEuros: "",
    vehiculeId: "",
  });

  const vehiculeLabel = recap.vehiculeId
    ? (() => {
        const v = vehicules.find((v) => v.id === recap.vehiculeId);
        return v ? `${v.marque} ${v.modele} · ${v.immatriculation}` : "";
      })()
    : "";

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) {
    const { name, value } = e.target;
    if (name in recap) setRecap((prev) => ({ ...prev, [name]: value }));
  }

  // Préremplissage capacité depuis les données du véhicule sélectionné
  const handleVehiculeChange = useCallback(async (vehiculeId: string) => {
    setRecap((prev) => ({ ...prev, vehiculeId }));
    if (!vehiculeId) return;
    try {
      const res = await fetch(`/api/vehicules/${vehiculeId}/capacites`);
      if (!res.ok) return;
      const data = (await res.json()) as { capaciteKgMax: number; capaciteM3Max: number };
      setRecap((prev) => ({
        ...prev,
        capaciteKg: String(data.capaciteKgMax),
        capaciteM3: String(data.capaciteM3Max),
      }));
    } catch {
      // Silencieux — l'utilisateur peut saisir les valeurs manuellement
    }
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErreur(null);
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);

    try {
      const res = await fetch("/api/trajets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          adresseDepart: formData.get("adresseDepart") as string,
          adresseArrivee: formData.get("adresseArrivee") as string,
          date: formData.get("date") as string,
          capaciteKg: Number(formData.get("capaciteKg")),
          capaciteM3: Number(formData.get("capaciteM3")),
          prixEuros: Number(formData.get("prixEuros")),
          description: (formData.get("description") as string) || undefined,
          vehiculeId: formData.get("vehiculeId") as string,
        }),
      });

      const data = (await res.json()) as { id?: string; error?: string };

      if (!res.ok) {
        setErreur(data.error ?? "Une erreur est survenue");
        return;
      }

      setTrajetId(data.id ?? null);
    } catch {
      setErreur("Impossible de contacter le serveur");
    } finally {
      setIsLoading(false);
    }
  }

  // ── Succès ────────────────────────────────────────────────────────────────
  if (trajetId) {
    return (
      <div className="flex flex-col items-center rounded-2xl bg-white py-16 text-center shadow-sm ring-1 ring-slate-100">
        <CheckCircleIcon className="mb-4 h-14 w-14 text-green-500" />
        <h2 className="text-xl font-bold text-slate-900">Trajet publié !</h2>
        <p className="mt-2 text-sm text-slate-500">
          Votre trajet est maintenant visible par les expéditeurs.
        </p>
        <div className="mt-8 flex gap-3">
          <Link
            href={`/trajets/${trajetId}`}
            className="rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-orange-600"
          >
            Voir mon trajet
          </Link>
          <button
            type="button"
            onClick={() => {
              setTrajetId(null);
              setRecap({
                adresseDepart: "",
                adresseArrivee: "",
                date: "",
                capaciteKg: "",
                capaciteM3: "",
                prixEuros: "",
                vehiculeId: "",
              });
              router.refresh();
            }}
            className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Publier un autre trajet
          </button>
        </div>
      </div>
    );
  }

  // ── Formulaire ────────────────────────────────────────────────────────────
  if (vehicules.length === 0) {
    return (
      <div className="rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-100">
        <p className="text-slate-600">
          Vous devez d&apos;abord ajouter un véhicule pour publier un trajet.
        </p>
        <Link
          href="/profil"
          className="mt-4 inline-block rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-orange-600"
        >
          Ajouter un véhicule
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* Formulaire — 2/3 de largeur sur desktop */}
      <form onSubmit={handleSubmit} className="space-y-5 lg:col-span-2">
        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
          {/* Itinéraire — adresses avec autocomplétion */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <ChampAdresseAutocomplete
              id="adresseDepart"
              name="adresseDepart"
              label="Adresse de départ"
              placeholder="12 avenue Jean Jaurès, 69007 Lyon"
              required
              onChange={(val) => setRecap((prev) => ({ ...prev, adresseDepart: val }))}
            />
            <ChampAdresseAutocomplete
              id="adresseArrivee"
              name="adresseArrivee"
              label="Adresse d'arrivée"
              placeholder="8 rue de la République, 13001 Marseille"
              required
              onChange={(val) => setRecap((prev) => ({ ...prev, adresseArrivee: val }))}
            />
          </div>

          {/* Date + Véhicule */}
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="date" className={LABEL_CLASS}>
                Date et heure
              </label>
              <input
                id="date"
                name="date"
                type="datetime-local"
                required
                min={dateMin}
                onChange={handleChange}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="vehiculeId" className={LABEL_CLASS}>
                Véhicule
              </label>
              <select
                id="vehiculeId"
                name="vehiculeId"
                required
                onChange={(e) => void handleVehiculeChange(e.target.value)}
                className="mt-1.5 block w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
              >
                <option value="">Sélectionner...</option>
                {vehicules.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.type === "TRUCK" ? "🚛" : v.type === "VAN" ? "🚐" : "🚗"} {v.marque}{" "}
                    {v.modele} — {v.immatriculation}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Capacités + Prix */}
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="capaciteKg" className={LABEL_CLASS}>
                Capacité (kg)
              </label>
              <input
                id="capaciteKg"
                name="capaciteKg"
                type="number"
                min="0.1"
                step="0.1"
                required
                value={recap.capaciteKg}
                onChange={handleChange}
                placeholder="ex : 200"
                className={INPUT_CLASS}
              />
              <p className={HINT_CLASS}>
                Poids total que vous pouvez transporter
                {recap.vehiculeId && recap.capaciteKg && (
                  <span className="ml-1 text-orange-500">· prérempli depuis votre véhicule</span>
                )}
              </p>
            </div>
            <div>
              <label htmlFor="capaciteM3" className={LABEL_CLASS}>
                Capacité (m³)
              </label>
              <input
                id="capaciteM3"
                name="capaciteM3"
                type="number"
                min="0.1"
                step="0.1"
                required
                value={recap.capaciteM3}
                onChange={handleChange}
                placeholder="ex : 1.5"
                className={INPUT_CLASS}
              />
              <p className={HINT_CLASS}>Volume de chargement disponible (coffre vide)</p>
              <details className="mt-1 text-xs text-slate-400">
                <summary className="cursor-pointer select-none hover:text-slate-600">
                  Comment calculer mon volume ?
                </summary>
                <p className="mt-1 pl-2 leading-relaxed">
                  Longueur × largeur × hauteur en mètres.
                  <br />
                  Ex : 1,5 m × 1 m × 1 m = 1,5 m³
                </p>
              </details>
            </div>
            <div>
              <label htmlFor="prixEuros" className={LABEL_CLASS}>
                Prix (€)
              </label>
              <input
                id="prixEuros"
                name="prixEuros"
                type="number"
                min="0"
                step="1"
                required
                placeholder="ex : 50"
                onChange={handleChange}
                className={INPUT_CLASS}
              />
              <p className={HINT_CLASS}>Prix total pour l&apos;expéditeur — pas de commission TRUCKMI</p>
            </div>
          </div>

          {/* Description */}
          <div className="mt-4">
            <label htmlFor="description" className={LABEL_CLASS}>
              Description <span className="font-normal text-slate-400">— optionnel</span>
            </label>
            <textarea
              id="description"
              name="description"
              rows={2}
              placeholder="ex : Trajet régulier Paris–Lyon, colis fragiles acceptés, pas d'animaux"
              className={`${INPUT_CLASS} resize-none`}
            />
          </div>
        </div>

        {erreur && <p className="text-sm text-red-600">{erreur}</p>}

        <Button type="submit" isLoading={isLoading} size="lg" className="w-full">
          Publier mon trajet →
        </Button>
      </form>

      {/* Récapitulatif — 1/3 */}
      <div className="lg:col-span-1">
        <RecapTrajet {...recap} vehiculeLabel={vehiculeLabel} />
      </div>
    </div>
  );
}
