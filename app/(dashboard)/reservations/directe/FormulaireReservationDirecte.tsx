"use client";
// app/(dashboard)/reservations/directe/FormulaireReservationDirecte.tsx
// Formulaire Client — saisie du colis pour une réservation directe

import { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Spinner } from "@components/commun/Spinner";
import { ConditionsExpedition } from "@components/commun/ConditionsExpedition";
import { SelecteurPointRelaisParAdresse } from "@components/points-relais/SelecteurPointRelaisParAdresse";

interface Props {
  trajetId: string;
  capaciteKg: number;
  capaciteM3: number;
  reservationRapide: boolean;
}

export function FormulaireReservationDirecte({ trajetId, capaciteKg, capaciteM3, reservationRapide }: Props) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [modeRemise, setModeRemise] = useState<"MAIN_PROPRE" | "POINT_RELAIS">("MAIN_PROPRE");
  const [modeLivraison, setModeLivraison] = useState<"MAIN_PROPRE" | "POINT_RELAIS">("MAIN_PROPRE");
  const [conditionsAcceptees, setConditionsAcceptees] = useState(false);

  // Estimation de prix en temps réel
  const [poidsKg, setPoidsKg] = useState("");
  const [volumeM3, setVolumeM3] = useState("");
  const [prixEstime, setPrixEstime] = useState<number | null>(null);
  const [baseCalcul, setBaseCalcul] = useState("");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchEstimation = useCallback(
    async (poids: string, volume: string) => {
      if (!poids || parseFloat(poids) <= 0) {
        setPrixEstime(null);
        return;
      }
      const params = new URLSearchParams({ poidsKg: poids });
      if (volume && parseFloat(volume) > 0) params.set("volumeM3", volume);
      try {
        const res = await fetch(`/api/trajets/${trajetId}/prix-estimation?${params.toString()}`);
        if (!res.ok) return;
        const data = (await res.json()) as { prixEuros: number; baseCalcul: string };
        setPrixEstime(data.prixEuros);
        setBaseCalcul(data.baseCalcul);
      } catch {
        // Silencieux — l'estimation est indicative
      }
    },
    [trajetId],
  );

  function handlePoidsChange(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value;
    setPoidsKg(val);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => void fetchEstimation(val, volumeM3), 500);
  }

  function handleVolumeChange(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value;
    setVolumeM3(val);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => void fetchEstimation(poidsKg, val), 500);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const fd = new FormData(e.currentTarget);
    const poidsKg = parseFloat(fd.get("poidsKg") as string);
    const volumeM3Raw = fd.get("volumeM3") as string;
    const volumeM3 = volumeM3Raw.trim() ? parseFloat(volumeM3Raw) : undefined;
    const descriptionRaw = fd.get("description") as string;
    const description = descriptionRaw.trim() || undefined;
    const pointRelaisRemiseId = (fd.get("pointRelaisRemiseId") as string) || undefined;
    const pointRelaisLivraisonId = (fd.get("pointRelaisLivraisonId") as string) || undefined;

    const body = {
      trajetId,
      poidsKg,
      ...(volumeM3 !== undefined ? { volumeM3 } : {}),
      ...(description !== undefined ? { description } : {}),
      modeRemise,
      ...(pointRelaisRemiseId ? { pointRelaisRemiseId } : {}),
      modeLivraison,
      ...(pointRelaisLivraisonId ? { pointRelaisLivraisonId } : {}),
      conditionsAcceptees: true, // validé côté client, vérifié côté serveur
    };

    try {
      const res = await fetch("/api/reservations/directe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        const msg = typeof data.error === "string" ? data.error : "Erreur lors de la réservation.";
        setError(msg);
        toast.error(msg);
        return;
      }

      toast.success(
        reservationRapide ? "Réservation confirmée automatiquement ⚡" : "Demande envoyée au transporteur ✓"
      );
      router.push(`/reservations/${data.reservationId}`);
    } catch {
      toast.error("Erreur réseau. Veuillez réessayer.");
      setError("Erreur réseau. Veuillez réessayer.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
        Votre colis
      </h2>

      {/* Poids */}
      <div>
        <label htmlFor="poidsKg" className="mb-1 block text-sm font-medium text-slate-700">
          Poids <span className="text-slate-400">(kg)</span> <span className="text-red-500">*</span>
        </label>
        <input
          id="poidsKg"
          name="poidsKg"
          type="number"
          step="0.1"
          min="0.1"
          max={capaciteKg}
          required
          value={poidsKg}
          onChange={handlePoidsChange}
          className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm focus:border-orange-400 focus:outline-none focus:ring-1 focus:ring-orange-100"
          placeholder={`max ${capaciteKg} kg`}
        />
      </div>

      {/* Volume */}
      <div>
        <label htmlFor="volumeM3" className="mb-1 block text-sm font-medium text-slate-700">
          Volume <span className="text-slate-400">(m³, optionnel)</span>
        </label>
        <input
          id="volumeM3"
          name="volumeM3"
          type="number"
          step="0.01"
          min="0.01"
          max={capaciteM3}
          value={volumeM3}
          onChange={handleVolumeChange}
          className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm focus:border-orange-400 focus:outline-none focus:ring-1 focus:ring-orange-100"
          placeholder={`max ${capaciteM3} m³`}
        />
      </div>

      {/* Estimation de prix en temps réel */}
      {prixEstime !== null && (
        <div className="rounded-lg border border-orange-200 bg-orange-50 px-4 py-3">
          <p className="text-sm font-semibold text-orange-700">
            Estimation : {prixEstime.toFixed(2)} €
          </p>
          <p className="mt-0.5 text-xs text-orange-500">{baseCalcul} · prix indicatif, calculé au moment de la réservation</p>
        </div>
      )}

      {/* Description */}
      <div>
        <label htmlFor="description" className="mb-1 block text-sm font-medium text-slate-700">
          Description <span className="text-slate-400">(optionnel)</span>
        </label>
        <textarea
          id="description"
          name="description"
          rows={2}
          maxLength={500}
          className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm focus:border-orange-400 focus:outline-none focus:ring-1 focus:ring-orange-100"
          placeholder="Nature du colis, fragilité…"
        />
      </div>

      {/* Mode remise */}
      <div className="space-y-3">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Mode de remise du colis</label>
          <select
            value={modeRemise}
            onChange={(e) => setModeRemise(e.target.value as "MAIN_PROPRE" | "POINT_RELAIS")}
            className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm focus:border-orange-400 focus:outline-none"
          >
            <option value="MAIN_PROPRE">Main propre (directement au transporteur)</option>
            <option value="POINT_RELAIS">Point relais La Poste</option>
          </select>
        </div>
        {modeRemise === "POINT_RELAIS" && (
          <SelecteurPointRelaisParAdresse
            label="Point de dépôt du colis"
            name="pointRelaisRemiseId"
          />
        )}
      </div>

      {/* Mode livraison */}
      <div className="space-y-3">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Mode de livraison</label>
          <select
            value={modeLivraison}
            onChange={(e) => setModeLivraison(e.target.value as "MAIN_PROPRE" | "POINT_RELAIS")}
            className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm focus:border-orange-400 focus:outline-none"
          >
            <option value="MAIN_PROPRE">Main propre (livraison directe)</option>
            <option value="POINT_RELAIS">Point relais La Poste</option>
          </select>
        </div>
        {modeLivraison === "POINT_RELAIS" && (
          <SelecteurPointRelaisParAdresse
            label="Point de retrait du colis"
            name="pointRelaisLivraisonId"
          />
        )}
      </div>

      {/* Conditions d'expédition obligatoires */}
      <ConditionsExpedition onChange={setConditionsAcceptees} />

      {error && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>
      )}

      <button
        type="submit"
        disabled={isLoading || !conditionsAcceptees}
        className="w-full rounded-lg bg-orange-500 py-3 text-sm font-semibold text-white transition-colors hover:bg-orange-600 disabled:opacity-50"
      >
        {isLoading ? (
          <span className="flex items-center justify-center gap-2">
            <Spinner />
            Réservation en cours…
          </span>
        ) : reservationRapide
            ? "⚡ Réserver (acceptation automatique)"
            : "Envoyer la demande au transporteur"}
      </button>

      {!reservationRapide && (
        <p className="text-center text-xs text-slate-400">
          Le transporteur devra valider votre demande avant confirmation.
        </p>
      )}
    </form>
  );
}
