"use client";
// components/paiements/BoutonActiverPaiements.tsx
// Permet au transporteur d'activer les paiements via Stripe Connect Express

import { useState } from "react";

import Link from "next/link";

import { CheckCircleIcon, CreditCardIcon, ExternalLinkIcon } from "lucide-react";

interface BoutonActiverPaiementsProps {
  stripeOnboarde: boolean;
}

export function BoutonActiverPaiements({ stripeOnboarde }: BoutonActiverPaiementsProps) {
  const [isLoading, setIsLoading] = useState(false);

  if (stripeOnboarde) {
    return (
      <div className="flex items-center gap-2 text-sm text-green-700">
        <CheckCircleIcon className="h-4 w-4 text-green-500" />
        <span className="font-medium">Paiements activés</span>
        <span className="text-green-500">— vous recevez les paiements sur votre compte Stripe</span>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-orange-200 bg-orange-50 p-4">
      <p className="text-sm font-semibold text-orange-800">Activez les paiements en ligne</p>
      <p className="mt-1 text-xs text-orange-600">
        Connectez votre compte bancaire via Stripe pour recevoir les paiements des expéditeurs
        directement.
      </p>
      <Link
        href="/api/stripe/connect/onboard"
        onClick={() => setIsLoading(true)}
        className="mt-3 inline-flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2 text-sm font-medium text-white hover:bg-orange-600"
      >
        <CreditCardIcon className="h-4 w-4" />
        {isLoading ? "Redirection vers Stripe…" : "Activer les paiements"}
        <ExternalLinkIcon className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}
