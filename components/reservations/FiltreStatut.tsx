"use client";
// components/reservations/FiltreStatut.tsx — filtre client par statut

import type { BookingStatus } from "@/commun/domain/types";

const OPTIONS: { label: string; value: BookingStatus | "ALL" }[] = [
  { label: "Toutes", value: "ALL" },
  { label: "En attente", value: "PENDING" },
  { label: "Acceptées", value: "ACCEPTED" },
  { label: "Livrées", value: "DELIVERED" },
  { label: "Refusées", value: "REFUSED" },
];

interface FiltreStatutProps {
  valeur: BookingStatus | "ALL";
  onChange: (valeur: BookingStatus | "ALL") => void;
}

export function FiltreStatut({ valeur, onChange }: FiltreStatutProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {OPTIONS.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
            valeur === opt.value
              ? "bg-orange-500 text-white"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
