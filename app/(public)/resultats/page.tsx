// app/(public)/resultats/page.tsx — Résultats de recherche redesignés
import type { Metadata } from "next";

import { Suspense } from "react";

import Link from "next/link";

import { SearchXIcon } from "lucide-react";

import { EmptyState } from "@components/commun/EmptyState";
import { SkeletonGrid } from "@components/commun/SkeletonCard";
import { CarteTrajet } from "@components/trajets/CarteTrajet";
import { FiltresBarre } from "@components/trajets/FiltresBarre";

import type { TrajetResultat } from "@/trajets/domain/Trajet";
import { TrajetRepositoryPrisma } from "@/trajets/infrastructure/TrajetRepositoryPrisma";
import { FiltrerTrajets } from "@/trajets/usecases/FiltrerTrajets";
import { RechercherTrajetsCompatibles } from "@/trajets/usecases/RechercherTrajetsCompatibles";
import { geocoderAdresse } from "@/commun/infrastructure/geocoder";
import { calculerDistanceKm } from "@/commun/domain/coordonnees";

interface SearchParams {
  depart?: string;
  arrivee?: string;
  date?: string;
  poidsKg?: string;
  adresseRef?: string;
}

interface ResultatsPageProps {
  searchParams: SearchParams;
}

export function generateMetadata({ searchParams }: ResultatsPageProps): Metadata {
  const depart = searchParams.depart ?? "";
  const arrivee = searchParams.arrivee ?? "";
  if (!depart || !arrivee) {
    return { title: "Recherche de trajets", robots: { index: false, follow: false } };
  }
  const title = `Trajets ${depart} → ${arrivee}`;
  return {
    title,
    description: `Trouvez un transporteur disponible sur le trajet ${depart} → ${arrivee}. Comparez les prix et réservez en ligne.`,
    openGraph: { title, url: `/resultats?depart=${depart}&arrivee=${arrivee}` },
    robots: { index: true, follow: true },
  };
}

// Composant async isolé pour Suspense + streaming
async function ListeResultats({ searchParams }: { searchParams: SearchParams }) {
  const { depart = "", arrivee = "", date, poidsKg, adresseRef } = searchParams;

  let trajets: TrajetResultat[];

  if (date ?? poidsKg) {
    const useCase = new FiltrerTrajets(new TrajetRepositoryPrisma());
    trajets = await useCase.executer({
      villeDepart: depart,
      villeArrivee: arrivee,
      dateMin: date ? new Date(date) : undefined,
      poidsMinKg: poidsKg ? Number(poidsKg) : undefined,
    });
  } else {
    const useCase = new RechercherTrajetsCompatibles(new TrajetRepositoryPrisma());
    trajets = await useCase.executer({ villeDepart: depart, villeArrivee: arrivee });
  }

  // Géocodage de la position de référence (1 seul appel Nominatim)
  const coordsRef = adresseRef ? await geocoderAdresse(adresseRef) : null;

  if (trajets.length === 0) {
    return (
      <EmptyState
        icone={SearchXIcon}
        titre="Aucun trajet trouvé"
        description="Essayez d'autres villes, une autre date, ou retirez les filtres."
        cta={{ label: "Nouvelle recherche", href: "/recherche" }}
      />
    );
  }

  return (
    <div>
      <p className="mb-4 text-sm text-slate-500">
        <span className="font-semibold text-slate-800">{trajets.length}</span> trajet
        {trajets.length > 1 ? "s" : ""} trouvé{trajets.length > 1 ? "s" : ""}
      </p>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {trajets.map((trajet) => {
          const distanceKm =
            coordsRef && trajet.latDepart !== undefined && trajet.lngDepart !== undefined
              ? calculerDistanceKm(coordsRef.lat, coordsRef.lng, trajet.latDepart, trajet.lngDepart)
              : undefined;
          return <CarteTrajet key={trajet.id} trajet={trajet} distanceKm={distanceKm} />;
        })}
      </div>
    </div>
  );
}

export default function ResultatsPage({ searchParams }: ResultatsPageProps) {
  const depart = searchParams.depart ?? "";
  const arrivee = searchParams.arrivee ?? "";

  if (!depart || !arrivee) {
    return (
      <section className="mx-auto max-w-6xl px-6 py-24">
        <EmptyState
          icone={SearchXIcon}
          titre="Veuillez préciser un itinéraire"
          description="Renseignez une ville de départ et d'arrivée pour voir les trajets disponibles."
          cta={{ label: "Retour à la recherche", href: "/recherche" }}
        />
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-6 py-10">
      {/* En-tête */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-900">
          {depart} <span className="text-slate-400">→</span> {arrivee}
        </h1>
        <Link
          href="/recherche"
          className="text-sm font-medium text-orange-500 hover:text-orange-600"
        >
          ← Modifier la recherche
        </Link>
      </div>

      {/* Filtres */}
      <FiltresBarre
        depart={depart}
        arrivee={arrivee}
        dateInit={searchParams.date}
        poidsInit={searchParams.poidsKg}
        adresseRefInit={searchParams.adresseRef}
      />

      {/* Résultats avec skeleton pendant le chargement */}
      <Suspense fallback={<SkeletonGrid count={6} />}>
        <ListeResultats searchParams={searchParams} />
      </Suspense>
    </section>
  );
}
