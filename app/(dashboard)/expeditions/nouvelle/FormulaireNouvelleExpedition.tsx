"use client";
// app/(dashboard)/expeditions/nouvelle/FormulaireNouvelleExpedition.tsx

import { useState } from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { CheckCircleIcon } from "lucide-react";

import { Button } from "@components/commun/Button";
import { ConditionsExpedition } from "@components/commun/ConditionsExpedition";
import { SelecteurPointRelais } from "@components/points-relais/SelecteurPointRelais";

import { EstimationPrix } from "./EstimationPrix";

const INPUT_CLASS =
  "mt-1.5 block w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500";

const LABEL_CLASS = "block text-sm font-medium text-slate-700";
const HINT_CLASS = "mt-1 text-xs text-slate-400";

const TYPES_MARCHANDISE = ["Colis", "Meubles", "Matériaux", "Alimentation", "Autre"] as const;

export default function FormulaireNouvelleExpedition() {
  const router = useRouter();
  const dateMin = new Date().toISOString().slice(0, 16);
  const [erreur, setErreur] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [expeditionId, setExpeditionId] = useState<string | null>(null);

  const [modeRemise, setModeRemise] = useState<"MAIN_PROPRE" | "POINT_RELAIS">("MAIN_PROPRE");
  const [modeLivraison, setModeLivraison] = useState<"MAIN_PROPRE" | "POINT_RELAIS">("MAIN_PROPRE");
  const [conditionsAcceptees, setConditionsAcceptees] = useState(false);

  const [recap, setRecap] = useState({
    villeDepart: "",
    villeArrivee: "",
    date: "",
    poidsKg: "",
    volumeM3: "",
    typeMarchandise: "",
  });

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) {
    const { name, value } = e.target;
    if (name in recap) setRecap((prev) => ({ ...prev, [name]: value }));
  }

  function resetForm() {
    setExpeditionId(null);
    setModeRemise("MAIN_PROPRE");
    setModeLivraison("MAIN_PROPRE");
    setRecap({
      villeDepart: "",
      villeArrivee: "",
      date: "",
      poidsKg: "",
      volumeM3: "",
      typeMarchandise: "",
    });
    router.refresh();
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErreur(null);
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    const volumeM3Raw = formData.get("volumeM3") as string;
    const type = formData.get("typeMarchandise") as string;
    const descriptionRaw = (formData.get("description") as string) || "";
    const description = type
      ? descriptionRaw
        ? `[${type}] ${descriptionRaw}`
        : `[${type}]`
      : descriptionRaw || undefined;

    try {
      const pointRelaisRemiseId = formData.get("pointRelaisRemiseId") as string | null;
      const pointRelaisLivraisonId = formData.get("pointRelaisLivraisonId") as string | null;

      const res = await fetch("/api/expeditions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          villeDepart: formData.get("villeDepart") as string,
          villeArrivee: formData.get("villeArrivee") as string,
          date: formData.get("date") as string,
          poidsKg: Number(formData.get("poidsKg")),
          volumeM3: volumeM3Raw ? Number(volumeM3Raw) : undefined,
          description,
          modeRemise,
          pointRelaisRemiseId: pointRelaisRemiseId || undefined,
          modeLivraison,
          pointRelaisLivraisonId: pointRelaisLivraisonId || undefined,
          conditionsAcceptees: true, // validé côté client, vérifié côté serveur
        }),
      });

      const data = (await res.json()) as { id?: string; error?: string };

      if (!res.ok) {
        setErreur(data.error ?? "Une erreur est survenue");
        return;
      }

      setExpeditionId(data.id ?? null);
    } catch {
      setErreur("Impossible de contacter le serveur");
    } finally {
      setIsLoading(false);
    }
  }

  // ── Succès ────────────────────────────────────────────────────────────────
  if (expeditionId) {
    return (
      <div className="flex flex-col items-center rounded-2xl bg-white py-16 text-center shadow-sm ring-1 ring-slate-100">
        <CheckCircleIcon className="mb-4 h-14 w-14 text-green-500" />
        <h2 className="text-xl font-bold text-slate-900">Demande publiée !</h2>
        <p className="mt-2 text-sm text-slate-500">
          Votre demande est maintenant visible par les transporteurs.
        </p>
        <div className="mt-8 flex gap-3">
          <Link
            href={`/expeditions/${expeditionId}`}
            className="rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-orange-600"
          >
            Voir ma demande
          </Link>
          <button
            type="button"
            onClick={resetForm}
            className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Publier une autre demande
          </button>
        </div>
      </div>
    );
  }

  // ── Formulaire ────────────────────────────────────────────────────────────
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* Formulaire — 2/3 de largeur sur desktop */}
      <form onSubmit={handleSubmit} className="space-y-5 lg:col-span-2">
        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
          {/* Itinéraire */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="villeDepart" className={LABEL_CLASS}>
                Ville de départ
              </label>
              <input
                id="villeDepart"
                name="villeDepart"
                type="text"
                required
                placeholder="Paris"
                onChange={handleChange}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="villeArrivee" className={LABEL_CLASS}>
                Ville d&apos;arrivée
              </label>
              <input
                id="villeArrivee"
                name="villeArrivee"
                type="text"
                required
                placeholder="Lyon"
                onChange={handleChange}
                className={INPUT_CLASS}
              />
            </div>
          </div>

          {/* Date + Type marchandise */}
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="date" className={LABEL_CLASS}>
                Date souhaitée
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
              <label htmlFor="typeMarchandise" className={LABEL_CLASS}>
                Type de marchandise
              </label>
              <select
                id="typeMarchandise"
                name="typeMarchandise"
                onChange={handleChange}
                className="mt-1.5 block w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
              >
                <option value="">Sélectionner...</option>
                {TYPES_MARCHANDISE.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Poids + Volume */}
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="poidsKg" className={LABEL_CLASS}>
                Poids
              </label>
              <div className="relative mt-1.5">
                <input
                  id="poidsKg"
                  name="poidsKg"
                  type="number"
                  min="0.1"
                  step="0.1"
                  required
                  placeholder="ex : 25"
                  onChange={handleChange}
                  className="block w-full rounded-lg border border-slate-200 py-2.5 pl-3.5 pr-12 text-sm text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
                />
                <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                  kg
                </span>
              </div>
              <p className={HINT_CLASS}>Poids total de tous vos colis</p>
            </div>
            <div>
              <label htmlFor="volumeM3" className={LABEL_CLASS}>
                Volume <span className="font-normal text-slate-400">— optionnel</span>
              </label>
              <div className="relative mt-1.5">
                <input
                  id="volumeM3"
                  name="volumeM3"
                  type="number"
                  min="0.1"
                  step="0.1"
                  placeholder="ex : 0.3"
                  onChange={handleChange}
                  className="block w-full rounded-lg border border-slate-200 py-2.5 pl-3.5 pr-12 text-sm text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
                />
                <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                  m³
                </span>
              </div>
              <p className={HINT_CLASS}>
                Boîte à chaussures ≈ 0,01 m³ · Valise cabine ≈ 0,04 m³
                <br />
                Carton déménagement ≈ 0,10 m³ · Meuble TV ≈ 0,30 m³
              </p>
            </div>
          </div>

          {/* Mode de remise */}
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={LABEL_CLASS}>Mode de remise du colis</label>
              <select
                value={modeRemise}
                onChange={(e) => setModeRemise(e.target.value as "MAIN_PROPRE" | "POINT_RELAIS")}
                className="mt-1.5 block w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
              >
                <option value="MAIN_PROPRE">En main propre</option>
                <option value="POINT_RELAIS">Point relais La Poste</option>
              </select>
              {modeRemise === "POINT_RELAIS" && (
                <div className="mt-3">
                  <SelecteurPointRelais
                    label="Point relais de dépôt"
                    name="pointRelaisRemiseId"
                    required
                  />
                </div>
              )}
            </div>

            <div>
              <label className={LABEL_CLASS}>Mode de livraison du colis</label>
              <select
                value={modeLivraison}
                onChange={(e) => setModeLivraison(e.target.value as "MAIN_PROPRE" | "POINT_RELAIS")}
                className="mt-1.5 block w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
              >
                <option value="MAIN_PROPRE">En main propre</option>
                <option value="POINT_RELAIS">Point relais La Poste</option>
              </select>
              {modeLivraison === "POINT_RELAIS" && (
                <div className="mt-3">
                  <SelecteurPointRelais
                    label="Point relais de livraison"
                    name="pointRelaisLivraisonId"
                    required
                  />
                </div>
              )}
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
              placeholder="Contraintes particulières, fragilité, conditions de stockage..."
              className={`${INPUT_CLASS} resize-none`}
            />
          </div>
        </div>

        {/* Conditions d'expédition obligatoires */}
        <ConditionsExpedition onChange={setConditionsAcceptees} />

        {erreur && <p className="text-sm text-red-600">{erreur}</p>}

        <Button type="submit" isLoading={isLoading} disabled={!conditionsAcceptees} size="lg" className="w-full">
          Publier ma demande →
        </Button>
      </form>

      {/* Estimation — 1/3 */}
      <div className="lg:col-span-1">
        <EstimationPrix {...recap} />
      </div>
    </div>
  );
}
