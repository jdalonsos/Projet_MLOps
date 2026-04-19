// app/(dashboard)/reservations/nouvelle/page.tsx
// Page de réservation — Server Component : vérifie auth + charge trajet + demandes

import { redirect } from "next/navigation";

import { createClient } from "@/commun/infrastructure/supabase/server";
import { ExpeditionRepositoryPrisma } from "@/expeditions/infrastructure/ExpeditionRepositoryPrisma";
import { ListerDemandesExpediteur } from "@/expeditions/usecases/ListerDemandesExpediteur";
import { ReservationRepositoryPrisma } from "@/reservations/infrastructure/ReservationRepositoryPrisma";
import { UtilisateurRepositoryPrisma } from "@/utilisateurs/infrastructure/UtilisateurRepositoryPrisma";
import { PanneauRelaisProches } from "@components/points-relais/PanneauRelaisProches";

import { FormulaireReservation } from "./FormulaireReservation";

interface PageProps {
  searchParams: { tripId?: string };
}

export default async function NouvelleReservationPage({ searchParams }: PageProps) {
  const tripId = searchParams.tripId;
  if (!tripId) redirect("/recherche");

  // Vérification auth + rôle
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const utilisateurRepo = new UtilisateurRepositoryPrisma();
  const utilisateur = await utilisateurRepo.trouverParId(user.id);
  if (!utilisateur || (utilisateur.role !== "SENDER" && utilisateur.role !== "BOTH")) {
    redirect("/dashboard");
  }

  // Charger les infos du trajet
  const reservationRepo = new ReservationRepositoryPrisma();
  const trajet = await reservationRepo.trouverInfoTrajet(tripId);
  if (!trajet || trajet.statut !== "OPEN") {
    redirect("/recherche");
  }

  // Charger les demandes OPEN de l'expéditeur
  const useCase = new ListerDemandesExpediteur(new ExpeditionRepositoryPrisma());
  const demandes = await useCase.executer(utilisateur.id);

  const dateFormatee = new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(trajet.date);

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Réserver un trajet</h1>

      {/* Résumé du trajet */}
      <div className="mb-6 rounded-lg border border-blue-200 bg-blue-50 p-4">
        <p className="font-semibold text-blue-900">
          {trajet.villeDepart} → {trajet.villeArrivee}
        </p>
        <p className="mt-1 text-sm text-blue-700">{dateFormatee}</p>
        <p className="mt-1 text-sm text-blue-700">
          {trajet.capaciteKg} kg · {trajet.capaciteM3} m³ · {trajet.prixEuros} €
        </p>
        <p className="mt-1 text-sm text-blue-600">
          Transporteur : {trajet.transporteurPrenom} {trajet.transporteurNom}
        </p>
      </div>

      {/* Points relais proches du lieu de départ */}
      {trajet.latDepart && trajet.lngDepart && (
        <div className="mb-6">
          <PanneauRelaisProches
            lat={trajet.latDepart}
            lng={trajet.lngDepart}
            villeDepart={trajet.villeDepart}
          />
        </div>
      )}

      {demandes.length === 0 ? (
        <div className="rounded-lg bg-white p-6 text-center shadow">
          <p className="text-gray-500">Vous n&apos;avez aucune demande de transport en cours.</p>
          <a
            href="/expeditions/nouvelle"
            className="mt-4 inline-block rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Publier une demande d&apos;abord
          </a>
        </div>
      ) : (
        <FormulaireReservation
          trajetId={tripId}
          trajetLabel={`${trajet.villeDepart} → ${trajet.villeArrivee} — ${dateFormatee}`}
          demandes={demandes.map((d) => ({
            id: d.id,
            label: `${d.villeDepart} → ${d.villeArrivee} · ${d.poidsKg} kg`,
          }))}
        />
      )}
    </div>
  );
}
