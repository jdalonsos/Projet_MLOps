"use client";
// components/reservations/BanniereSuccesLivraison.tsx — Bannière de célébration post-livraison

import { useState } from "react";

import { CheckIcon, LinkIcon, ShareIcon } from "lucide-react";

interface BanniereSuccesLivraisonProps {
  villeDepart: string;
  villeArrivee: string;
  aDejaLaisseAvis: boolean;
}

export function BanniereSuccesLivraison({
  villeDepart,
  villeArrivee,
  aDejaLaisseAvis,
}: BanniereSuccesLivraisonProps) {
  const [lienCopie, setLienCopie] = useState(false);

  const texteTweet = encodeURIComponent(
    `Je viens d'envoyer mon colis ${villeDepart} → ${villeArrivee} grâce à @TruckmiFr ! 📦 #transport #collaboratif`,
  );
  const urlTweet = `https://x.com/intent/tweet?text=${texteTweet}`;

  async function handleCopierLien() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setLienCopie(true);
      setTimeout(() => setLienCopie(false), 2500);
    } catch {
      // clipboard non disponible (HTTP) — silencieux
    }
  }

  return (
    <section className="rounded-2xl border border-orange-200 bg-orange-50 p-5">
      <div className="flex items-start gap-3">
        <span className="text-2xl" aria-hidden="true">
          🎉
        </span>
        <div className="flex-1">
          <p className="font-semibold text-orange-800">Livraison confirmée !</p>
          <p className="mt-0.5 text-sm text-orange-700">Partagez votre expérience TRUCKMI</p>

          {/* CTAs de partage */}
          <div className="mt-4 flex flex-wrap gap-3">
            <a
              href={urlTweet}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-orange-300 bg-white px-4 py-2 text-sm font-medium text-orange-800 transition-colors hover:bg-orange-100"
            >
              <ShareIcon className="h-4 w-4" />
              Partager sur X
            </a>

            <button
              type="button"
              onClick={handleCopierLien}
              className="inline-flex items-center gap-2 rounded-lg border border-orange-300 bg-white px-4 py-2 text-sm font-medium text-orange-800 transition-colors hover:bg-orange-100"
            >
              {lienCopie ? (
                <>
                  <CheckIcon className="h-4 w-4 text-green-600" />
                  <span className="text-green-700">Lien copié !</span>
                </>
              ) : (
                <>
                  <LinkIcon className="h-4 w-4" />
                  Copier le lien
                </>
              )}
            </button>
          </div>

          {/* Lien vers le formulaire d'avis si pas encore soumis */}
          {!aDejaLaisseAvis && (
            <a
              href="#avis"
              className="mt-3 inline-block text-sm font-medium text-orange-600 underline-offset-2 hover:underline"
            >
              → Laisser un avis
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
