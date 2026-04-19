"use client";
// components/paiements/BoutonPayer.tsx
// Déclenche le paiement via Stripe Checkout — affiche la décomposition commission TRUCKMI

import { useState } from "react";

import { CreditCardIcon } from "lucide-react";

import { TAUX_COMMISSION } from "@/paiements/domain/Commission";

interface BoutonPayerProps {
  reservationId: string;
  transporteurId: string;
  prixEuros: number;
  villeDepart: string;
  villeArrivee: string;
}

export function BoutonPayer({
  reservationId,
  transporteurId,
  prixEuros,
  villeDepart,
  villeArrivee,
}: BoutonPayerProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  // Affichage indicatif — le calcul réel est effectué côté serveur
  const commissionEuros = Math.round(prixEuros * TAUX_COMMISSION * 100) / 100;
  const netTransporteurEuros = Math.round((prixEuros - commissionEuros) * 100) / 100;

  async function handlePayer() {
    setIsLoading(true);
    setErreur(null);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reservationId, transporteurId, prixEuros, villeDepart, villeArrivee }),
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setErreur(data.error ?? "Impossible de lancer le paiement");
        return;
      }
      window.location.href = data.url;
    } catch {
      setErreur("Impossible de contacter le serveur");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={handlePayer}
        disabled={isLoading}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-3 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
      >
        <CreditCardIcon className="h-4 w-4" />
        {isLoading ? "Redirection vers Stripe…" : `Payer ${prixEuros.toFixed(2)} €`}
      </button>
      {/* Décomposition commission */}
      <div className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500">
        <div className="flex justify-between">
          <span>Dont commission TRUCKMI (15 %)</span>
          <span className="font-medium">{commissionEuros.toFixed(2)} €</span>
        </div>
        <div className="flex justify-between">
          <span>Net reversé au transporteur</span>
          <span className="font-medium text-slate-700">{netTransporteurEuros.toFixed(2)} €</span>
        </div>
      </div>

      {erreur && <p className="text-sm text-red-600">{erreur}</p>}
    </div>
  );
}
