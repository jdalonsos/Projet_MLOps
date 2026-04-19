"use client";
// components/utilisateurs/BoutonSupprimerCompte.tsx
// Confirmation en deux étapes avant suppression définitive du compte

import { useState } from "react";

import { useRouter } from "next/navigation";

import { Trash2Icon } from "lucide-react";

export function BoutonSupprimerCompte() {
  const router = useRouter();
  const [etape, setEtape] = useState<"idle" | "confirmer" | "chargement">("idle");
  const [erreur, setErreur] = useState<string | null>(null);

  async function handleSupprimer() {
    setEtape("chargement");
    setErreur(null);
    try {
      const res = await fetch("/api/utilisateurs/moi", { method: "DELETE" });
      if (!res.ok) throw new Error("Erreur serveur");
      router.push("/?compte=supprime");
    } catch {
      setErreur("Une erreur est survenue. Réessayez ou contactez le support.");
      setEtape("confirmer");
    }
  }

  if (etape === "idle") {
    return (
      <button
        type="button"
        onClick={() => setEtape("confirmer")}
        className="flex items-center gap-2 text-sm text-red-500 hover:text-red-700"
      >
        <Trash2Icon className="h-4 w-4" />
        Supprimer mon compte
      </button>
    );
  }

  return (
    <div className="rounded-xl border border-red-200 bg-red-50 p-4">
      <p className="text-sm font-semibold text-red-800">
        Supprimer définitivement votre compte ?
      </p>
      <p className="mt-1 text-xs text-red-600">
        Cette action est irréversible. Toutes vos données (trajets, réservations, messages) seront
        supprimées.
      </p>
      {erreur && <p className="mt-2 text-xs text-red-700">{erreur}</p>}
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={handleSupprimer}
          disabled={etape === "chargement"}
          className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-50"
        >
          {etape === "chargement" ? "Suppression…" : "Oui, supprimer"}
        </button>
        <button
          type="button"
          onClick={() => { setEtape("idle"); setErreur(null); }}
          disabled={etape === "chargement"}
          className="rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 disabled:opacity-50"
        >
          Annuler
        </button>
      </div>
    </div>
  );
}
