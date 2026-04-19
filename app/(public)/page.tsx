// app/(public)/page.tsx — Landing page TRUCKMI, Server Component
import type { Metadata } from "next";

import Link from "next/link";

export const metadata: Metadata = {
  title: "TRUCKMI — Marketplace de transport collaboratif",
  description:
    "Trouvez un transporteur de confiance ou rentabilisez vos trajets à vide. Mise en relation expéditeurs et transporteurs en France.",
  openGraph: {
    title: "TRUCKMI — Marketplace de transport collaboratif",
    description:
      "Trouvez un transporteur de confiance ou rentabilisez vos trajets à vide.",
    url: "/",
    type: "website",
  },
};

import { LeafIcon, LockIcon, StarIcon, ZapIcon } from "lucide-react";

import { CommentCaMarche } from "@components/commun/CommentCaMarche";
import { HeroSection } from "@components/commun/HeroSection";

interface Argument {
  icon: React.ReactNode;
  titre: string;
  description: string;
}

const ARGUMENTS: Argument[] = [
  {
    icon: <ZapIcon className="h-7 w-7 text-orange-500" />,
    titre: "Économique",
    description:
      "Partagez les frais de transport. Les expéditeurs économisent, les transporteurs rentabilisent leurs trajets à vide.",
  },
  {
    icon: <LeafIcon className="h-7 w-7 text-green-500" />,
    titre: "Écologique",
    description:
      "Moins de trajets vides = moins d'émissions. Chaque colis transporté réduit l'empreinte carbone du secteur.",
  },
  {
    icon: <StarIcon className="h-7 w-7 text-amber-500" />,
    titre: "Simple",
    description:
      "Publication en 2 minutes. Recherche instantanée. Messagerie intégrée. Pas de négociation par email.",
  },
  {
    icon: <LockIcon className="h-7 w-7 text-blue-500" />,
    titre: "Sécurisé",
    description:
      "Profils vérifiés, système d'avis après chaque livraison. La confiance se construit transaction après transaction.",
  },
];

export default function LandingPage() {
  return (
    <>
      {/* 1. Hero */}
      <HeroSection />

      {/* 2. Comment ça marche */}
      <CommentCaMarche />

      {/* 3. Pourquoi TRUCKMI — grid 2×2 */}
      <section className="bg-stone-50 px-6 py-20 dark:bg-slate-900">
        <div className="mx-auto max-w-5xl">
          <div className="mb-14 text-center">
            <h2 className="text-3xl font-bold text-slate-900">Pourquoi TRUCKMI ?</h2>
            <p className="mt-3 text-slate-500">
              Une solution pensée pour ceux qui bougent des choses.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
            {ARGUMENTS.map((arg) => (
              <div
                key={arg.titre}
                className="flex gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800"
              >
                <div className="mt-0.5 shrink-0">{arg.icon}</div>
                <div>
                  <h3 className="mb-1 font-semibold text-slate-800">{arg.titre}</h3>
                  <p className="text-sm leading-relaxed text-slate-500">{arg.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. CTA final */}
      <section className="bg-slate-800 px-6 py-20 text-center dark:bg-slate-950">
        <div className="mx-auto max-w-2xl">
          <h2 className="text-3xl font-bold text-white">Prêt à rejoindre la communauté ?</h2>
          <p className="mt-4 text-lg text-slate-400">
            Des centaines d&apos;expéditeurs et de transporteurs ont déjà optimisé leurs trajets.
          </p>
          <Link
            href="/inscription"
            className="mt-8 inline-flex items-center rounded-lg bg-orange-500 px-8 py-3.5 text-base font-semibold text-white shadow-lg transition-colors hover:bg-orange-600"
          >
            Commencer gratuitement
          </Link>
        </div>
      </section>
    </>
  );
}
