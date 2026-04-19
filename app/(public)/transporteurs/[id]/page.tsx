// app/(public)/transporteurs/[id]/page.tsx
// Page profil public transporteur — accessible sans connexion

import type { Metadata } from "next";

import { notFound } from "next/navigation";

import Link from "next/link";

import { PackageIcon, StarOffIcon, TruckIcon } from "lucide-react";

import { CarteAvis } from "@components/avis/CarteAvis";
import { EmptyState } from "@components/commun/EmptyState";
import { AvatarInitiales } from "@components/utilisateurs/AvatarInitiales";

import { UtilisateurRepositoryPrisma } from "@/utilisateurs/infrastructure/UtilisateurRepositoryPrisma";
import { ObtenirProfilPublicTransporteur } from "@/utilisateurs/usecases/ObtenirProfilPublicTransporteur";

interface Props {
  params: { id: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const profil = await new ObtenirProfilPublicTransporteur(
      new UtilisateurRepositoryPrisma(),
    ).executer(params.id);
    const nomAffiche = `${profil.prenom} ${profil.nom.charAt(0)}.`;
    const title = `${nomAffiche} — Transporteur TRUCKMI`;
    const description = profil.noteMoyenne
      ? `Profil de ${nomAffiche} : ${profil.noteMoyenne.toFixed(1)}★ (${profil.nombreAvis} avis) — ${profil.trajetsActifsCount} trajet(s) actif(s).`
      : `Profil de ${nomAffiche} sur TRUCKMI — transporteur vérifié.`;
    return {
      title,
      description,
      openGraph: { title, description, url: `/transporteurs/${params.id}` },
    };
  } catch {
    return { title: "Transporteur introuvable", robots: { index: false, follow: false } };
  }
}

export default async function ProfilPublicTransporteurPage({ params }: Props) {
  let profil;
  try {
    profil = await new ObtenirProfilPublicTransporteur(
      new UtilisateurRepositoryPrisma(),
    ).executer(params.id);
  } catch {
    notFound();
  }

  const membreDepuis = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long" }).format(
    profil.createdAt,
  );

  const avisSerialises = profil.avis.map((a) => ({
    ...a,
    createdAt: a.createdAt.toISOString(),
  }));

  return (
    <section className="mx-auto max-w-2xl px-6 py-10">
      {/* En-tête */}
      <div className="mb-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
        <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:items-start sm:text-left">
          <AvatarInitiales prenom={profil.prenom} nom={profil.nom} taille="lg" />
          <div className="flex-1">
            <h1 className="text-xl font-bold text-slate-900">
              {profil.prenom} {profil.nom.charAt(0)}.
            </h1>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-3 text-sm text-slate-500 sm:justify-start">
              <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-medium text-orange-700">
                Transporteur TRUCKMI
              </span>
              {profil.noteMoyenne !== null ? (
                <span className="flex items-center gap-1">
                  <span className="text-orange-400">★</span>
                  <span className="font-semibold text-slate-700">
                    {profil.noteMoyenne.toFixed(1)}
                  </span>
                  <span className="text-slate-400">({profil.nombreAvis} avis)</span>
                </span>
              ) : (
                <span className="text-slate-400">Pas encore d&apos;avis</span>
              )}
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-4 text-xs text-slate-400 sm:justify-start">
              <span>Membre depuis {membreDepuis}</span>
              <span className="flex items-center gap-1">
                <TruckIcon className="h-3.5 w-3.5" />
                {profil.trajetsActifsCount} trajet{profil.trajetsActifsCount !== 1 ? "s" : ""}{" "}
                actif{profil.trajetsActifsCount !== 1 ? "s" : ""}
              </span>
            </div>
          </div>
        </div>

        {/* CTA réserver */}
        <div className="mt-5 border-t border-slate-100 pt-5">
          <Link
            href="/recherche"
            className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-orange-600"
          >
            <PackageIcon className="h-4 w-4" />
            Rechercher un trajet de ce transporteur
          </Link>
        </div>
      </div>

      {/* Avis reçus */}
      <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
        <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Avis reçus ({profil.nombreAvis})
        </h2>
        {avisSerialises.length === 0 ? (
          <EmptyState
            icone={StarOffIcon}
            titre="Pas encore d'avis"
            description="Ce transporteur n'a pas encore reçu d'avis."
          />
        ) : (
          <div className="divide-y divide-slate-100">
            {avisSerialises.map((a) => (
              <CarteAvis key={a.id} {...a} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
