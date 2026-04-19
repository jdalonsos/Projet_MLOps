"use client";
// components/paiements/CartePortefeuille.tsx
// Affiche le solde Stripe Connect du transporteur (disponible + en attente)

import { useEffect, useState } from "react";

import { WalletIcon } from "lucide-react";

interface Solde {
  disponibleEuros: number;
  enAttenteEuros: number;
}

export function CartePortefeuille() {
  const [solde, setSolde] = useState<Solde | null>(null);
  const [erreur, setErreur] = useState(false);

  useEffect(() => {
    fetch("/api/stripe/solde")
      .then((r) => r.json())
      .then((data: Solde) => setSolde(data))
      .catch(() => setErreur(true));
  }, []);

  if (erreur) return null;

  return (
    <div className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4">
      <WalletIcon className="mt-0.5 h-5 w-5 shrink-0 text-orange-500" />
      <div className="flex-1">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Votre portefeuille
        </p>
        {solde === null ? (
          <div className="mt-2 space-y-1.5">
            <div className="h-5 w-24 animate-pulse rounded bg-slate-200" />
            <div className="h-3.5 w-32 animate-pulse rounded bg-slate-100" />
          </div>
        ) : (
          <div className="mt-1">
            <p className="text-2xl font-bold text-slate-900">
              {solde.disponibleEuros.toFixed(2)} €
            </p>
            <p className="text-xs text-slate-400">
              disponible · {solde.enAttenteEuros.toFixed(2)} € en attente
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
