"use client";
// components/reservations/CarteReservationPending.tsx
// Carte réservation PENDING avec boutons Accepter / Refuser inline
import { useState } from "react";

import { useRouter } from "next/navigation";

import { ArrowRightIcon, CheckIcon, XIcon } from "lucide-react";

interface CarteReservationPendingProps {
  id: string;
  villeDepart: string;
  villeArrivee: string;
  date: Date;
  prixEuros: number;
}

export function CarteReservationPending({
  id,
  villeDepart,
  villeArrivee,
  date,
  prixEuros,
}: CarteReservationPendingProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState<"ACCEPTER" | "REFUSER" | null>(null);
  const [masquee, setMasquee] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  const dateFormatee = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" }).format(
    new Date(date),
  );

  async function handleAction(action: "ACCEPTER" | "REFUSER") {
    setIsLoading(action);
    setMasquee(true); // optimistic : masque immédiatement la carte
    setErreur(null);
    try {
      const res = await fetch(`/api/reservations/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setMasquee(false); // rollback
        setErreur(data.error ?? "Une erreur est survenue");
        return;
      }
      router.refresh(); // sync en arrière-plan
    } catch {
      setMasquee(false);
      setErreur("Impossible de contacter le serveur");
    } finally {
      setIsLoading(null);
    }
  }

  if (masquee && !erreur) return null;

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-amber-100 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between">
      {/* Itinéraire */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-800">{villeDepart}</span>
          <ArrowRightIcon className="h-4 w-4 shrink-0 text-slate-400" />
          <span className="font-semibold text-slate-800">{villeArrivee}</span>
        </div>
        <p className="mt-0.5 text-xs text-slate-500">
          {dateFormatee} · <span className="font-medium text-orange-500">{prixEuros} €</span>
        </p>
      </div>

      {/* Erreur inline après rollback */}
      {erreur && <p className="text-xs text-red-600">{erreur}</p>}

      {/* Actions */}
      <div className="flex shrink-0 gap-2">
        <button
          type="button"
          onClick={() => handleAction("ACCEPTER")}
          disabled={isLoading !== null}
          className="flex items-center gap-1.5 rounded-lg bg-green-600 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-green-700 disabled:opacity-50"
        >
          <CheckIcon className="h-4 w-4" />
          {isLoading === "ACCEPTER" ? "..." : "Accepter"}
        </button>
        <button
          type="button"
          onClick={() => handleAction("REFUSER")}
          disabled={isLoading !== null}
          className="flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50"
        >
          <XIcon className="h-4 w-4" />
          {isLoading === "REFUSER" ? "..." : "Refuser"}
        </button>
      </div>
    </div>
  );
}
