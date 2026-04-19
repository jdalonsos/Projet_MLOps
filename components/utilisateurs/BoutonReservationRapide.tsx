"use client";
// components/utilisateurs/BoutonReservationRapide.tsx
// Toggle pour activer/désactiver la réservation rapide — transporteurs uniquement

import { useState } from "react";
import { toast } from "sonner";

interface Props {
  actif: boolean;
}

export function BoutonReservationRapide({ actif }: Props) {
  const [isActive, setIsActive] = useState(actif);
  const [isLoading, setIsLoading] = useState(false);

  async function handleToggle() {
    setIsLoading(true);
    try {
      const res = await fetch("/api/transporteur/reservation-rapide", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ activer: !isActive }),
      });
      if (res.ok) {
        const next = !isActive;
        setIsActive(next);
        toast.success(next ? "Réservation rapide activée ⚡" : "Réservation rapide désactivée");
      } else {
        toast.error("Impossible de modifier le paramètre");
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-slate-700">Réservation rapide</p>
        <p className="mt-0.5 text-xs text-slate-400">
          {isActive
            ? "Les demandes de réservation sont acceptées automatiquement."
            : "Vous devez valider manuellement chaque demande de réservation."}
        </p>
      </div>
      <button
        onClick={handleToggle}
        disabled={isLoading}
        aria-pressed={isActive}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-orange-400 focus:ring-offset-2 disabled:opacity-50 ${
          isActive ? "bg-orange-500" : "bg-slate-200"
        }`}
      >
        <span
          className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
            isActive ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );
}
