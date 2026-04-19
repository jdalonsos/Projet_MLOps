// app/(dashboard)/profil/page.tsx
// Server Component — profil utilisateur, véhicules, avis reçus
import { redirect } from "next/navigation";

import { StarOffIcon } from "lucide-react";

import Link from "next/link";

import { CarteAvis } from "@components/avis/CarteAvis";
import { EmptyState } from "@components/commun/EmptyState";
import { AvatarInitiales } from "@components/utilisateurs/AvatarInitiales";
import { BoutonActiverPaiements } from "@components/paiements/BoutonActiverPaiements";
import { CartePortefeuille } from "@components/paiements/CartePortefeuille";
import { BoutonReservationRapide } from "@components/utilisateurs/BoutonReservationRapide";
import { BoutonSupprimerCompte } from "@components/utilisateurs/BoutonSupprimerCompte";
import { CarteParrainage } from "@components/utilisateurs/CarteParrainage";

import { PaiementRepositoryPrisma } from "@/paiements/infrastructure/PaiementRepositoryPrisma";
import { CarteVehicule } from "@components/utilisateurs/CarteVehicule";
import { FormulaireAjoutVehicule } from "@components/utilisateurs/FormulaireAjoutVehicule";

import { AvisRepositoryPrisma } from "@/avis/infrastructure/AvisRepositoryPrisma";
import { ListerAvisUtilisateur } from "@/avis/usecases/ListerAvisUtilisateur";
import { createClient } from "@/commun/infrastructure/supabase/server";
import { UtilisateurRepositoryPrisma } from "@/utilisateurs/infrastructure/UtilisateurRepositoryPrisma";
import { VehiculeRepositoryPrisma } from "@/utilisateurs/infrastructure/VehiculeRepositoryPrisma";
import { ListerVehicules } from "@/utilisateurs/usecases/ListerVehicules";

const LABELS_ROLE: Record<string, string> = {
  SENDER: "Expéditeur",
  CARRIER: "Transporteur",
  BOTH: "Expéditeur & Transporteur",
};

export default async function ProfilPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const utilisateur = await new UtilisateurRepositoryPrisma().trouverParId(user.id);
  if (!utilisateur) redirect("/login");

  const peutAvoirVehicule = utilisateur.role === "CARRIER" || utilisateur.role === "BOTH";

  const [vehicules, avis, infoStripe] = await Promise.all([
    peutAvoirVehicule
      ? new ListerVehicules(new VehiculeRepositoryPrisma()).executer(utilisateur.id)
      : Promise.resolve([]),
    new ListerAvisUtilisateur(new AvisRepositoryPrisma()).executer(utilisateur.id),
    peutAvoirVehicule
      ? new PaiementRepositoryPrisma().trouverInfoTransporteur(utilisateur.id)
      : Promise.resolve(null),
  ]);

  const noteMoyenne =
    avis.length > 0 ? (avis.reduce((acc, a) => acc + a.note, 0) / avis.length).toFixed(1) : null;

  const membreDepuis = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long" }).format(
    utilisateur.createdAt,
  );

  const avisSerialises = avis.map((a) => ({ ...a, createdAt: a.createdAt.toISOString() }));

  return (
    <div className="space-y-6">
      {/* En-tête profil */}
      <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
        <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:items-start sm:text-left">
          <AvatarInitiales prenom={utilisateur.prenom} nom={utilisateur.nom} taille="lg" />
          <div className="flex-1">
            <h1 className="text-xl font-bold text-slate-900">
              {utilisateur.prenom} {utilisateur.nom}
            </h1>
            <div className="mt-1 flex flex-wrap items-center justify-center gap-2 text-sm text-slate-500 sm:justify-start">
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                {LABELS_ROLE[utilisateur.role] ?? utilisateur.role}
              </span>
              {noteMoyenne && (
                <span className="flex items-center gap-1">
                  <span className="text-orange-400">★</span>
                  <span className="font-semibold text-slate-700">{noteMoyenne}</span>
                  <span className="text-slate-400">({avis.length} avis)</span>
                </span>
              )}
              <span className="text-slate-300">·</span>
              <span>Membre depuis {membreDepuis}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Réservation rapide — transporteurs uniquement */}
      {peutAvoirVehicule && (
        <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Préférences de réservation
          </h2>
          <BoutonReservationRapide actif={utilisateur.reservationRapide} />
        </section>
      )}

      {/* Paiements Stripe Connect — transporteurs uniquement */}
      {peutAvoirVehicule && infoStripe && (
        <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Paiements en ligne
          </h2>
          <BoutonActiverPaiements stripeOnboarde={infoStripe.stripeOnboarde} />
          {infoStripe.stripeOnboarde && (
            <div className="mt-4">
              <CartePortefeuille />
            </div>
          )}
        </section>
      )}

      {/* Véhicules */}
      {peutAvoirVehicule && (
        <section className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Mes véhicules
          </h2>
          {vehicules.length > 0 && (
            <div className="space-y-2">
              {vehicules.map((v) => (
                <CarteVehicule key={v.id} {...v} />
              ))}
            </div>
          )}
          <FormulaireAjoutVehicule />
        </section>
      )}

      {/* Parrainage */}
      <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Parrainage
        </h2>
        <CarteParrainage />
      </section>

      {/* Zone danger — RGPD */}
      <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Compte
        </h2>
        <div className="flex flex-col gap-3">
          <Link
            href="/confidentialite"
            className="text-sm text-slate-500 underline hover:text-slate-700"
          >
            Politique de confidentialité
          </Link>
          <BoutonSupprimerCompte />
        </div>
      </section>

      {/* Avis reçus */}
      <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
        <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Avis reçus
        </h2>
        {avisSerialises.length === 0 ? (
          <EmptyState
            icone={StarOffIcon}
            titre="Pas encore d'avis"
            description="Vos avis reçus après chaque livraison apparaîtront ici."
          />
        ) : (
          <div className="divide-y divide-slate-100">
            {avisSerialises.map((a) => (
              <CarteAvis key={a.id} {...a} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
