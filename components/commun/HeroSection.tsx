// components/commun/HeroSection.tsx — Section hero de la landing page, Server Component
import Link from "next/link";

import { Button } from "@components/commun/Button";

export function HeroSection() {
  return (
    <section className="bg-gradient-to-b from-orange-50/60 via-stone-50 to-white px-6 py-24 dark:from-slate-900 dark:via-slate-900 dark:to-slate-900 sm:py-32">
      <div className="mx-auto max-w-4xl text-center">
        {/* Badge */}
        <span className="mb-6 inline-flex items-center rounded-full bg-orange-50 px-4 py-1.5 text-sm font-medium text-orange-600 ring-1 ring-orange-200">
          La marketplace collaborative de transport
        </span>

        {/* Titre */}
        <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
          Envoyez malin. <span className="text-orange-500">Transportez rentable.</span>
        </h1>

        {/* Sous-titre */}
        <p className="mx-auto mt-6 max-w-2xl text-base text-slate-500 sm:text-xl">
          TRUCKMI connecte expéditeurs et transporteurs pour rentabiliser chaque trajet. Moins de
          camions vides, plus de valeur pour tous.
        </p>

        {/* CTA */}
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link href="/recherche">
            <Button size="lg">Je cherche un trajet</Button>
          </Link>
          <Link href="/inscription">
            <Button variant="secondary" size="lg">
              Je publie un trajet
            </Button>
          </Link>
        </div>

        {/* Social proof */}
        <p className="mt-8 text-sm text-slate-400">Gratuit · Sans engagement · Ouvert à tous</p>
      </div>
    </section>
  );
}
