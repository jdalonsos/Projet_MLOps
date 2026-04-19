"use client";
// components/commun/EtatErreur.tsx — État d'erreur avec bouton réessayer
import { useRouter } from "next/navigation";

import { AlertCircleIcon } from "lucide-react";

interface EtatErreurProps {
  message?: string;
}

export function EtatErreur({
  message = "Une erreur est survenue lors du chargement.",
}: EtatErreurProps) {
  const router = useRouter();
  return (
    <div className="flex flex-col items-center rounded-2xl border border-red-100 bg-red-50 py-10 text-center">
      <AlertCircleIcon className="mb-3 h-9 w-9 text-red-400" />
      <p className="text-sm font-medium text-red-700">{message}</p>
      <button
        type="button"
        onClick={() => router.refresh()}
        className="mt-4 rounded-lg border border-red-300 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-100"
      >
        Réessayer
      </button>
    </div>
  );
}
