"use client";
// app/(dashboard)/reservations/nouvelle/FormulaireReservation.tsx
// Formulaire de confirmation de réservation — client component

import { useState } from "react";

import { useRouter } from "next/navigation";

interface DemandeOption {
  id: string;
  label: string;
}

interface FormulaireReservationProps {
  trajetId: string;
  trajetLabel: string;
  demandes: DemandeOption[];
}

export function FormulaireReservation({
  trajetId,
  trajetLabel,
  demandes,
}: FormulaireReservationProps) {
  const router = useRouter();
  const [demandeId, setDemandeId] = useState(demandes[0]?.id ?? "");
  const [erreur, setErreur] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErreur(null);
    setIsLoading(true);

    try {
      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ trajetId, demandeId }),
      });

      const data = (await res.json()) as { id?: string; error?: string };

      if (!res.ok) {
        setErreur(data.error ?? "Une erreur est survenue");
        return;
      }

      router.push("/reservations");
    } catch {
      setErreur("Impossible de contacter le serveur");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-lg bg-white p-6 shadow">
      <div>
        <p className="text-sm font-medium text-gray-700">Trajet sélectionné</p>
        <p className="mt-1 text-base font-semibold text-gray-900">{trajetLabel}</p>
      </div>

      <div>
        <label htmlFor="demandeId" className="block text-sm font-medium text-gray-700">
          Associer à une demande de transport
        </label>
        <select
          id="demandeId"
          value={demandeId}
          onChange={(e) => setDemandeId(e.target.value)}
          required
          className="mt-1 block w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
        >
          {demandes.map((d) => (
            <option key={d.id} value={d.id}>
              {d.label}
            </option>
          ))}
        </select>
      </div>

      {erreur && <p className="rounded bg-red-50 px-3 py-2 text-sm text-red-600">{erreur}</p>}

      <button
        type="submit"
        disabled={isLoading || demandes.length === 0}
        className="w-full rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
      >
        {isLoading ? "Réservation en cours..." : "Confirmer la réservation"}
      </button>
    </form>
  );
}
