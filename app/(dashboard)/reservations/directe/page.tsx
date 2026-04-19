// app/(dashboard)/reservations/directe/page.tsx
// Réservation directe d'un trajet — expéditeur entre les infos colis sur place

import { redirect } from "next/navigation";

import { createClient } from "@/commun/infrastructure/supabase/server";
import { ReservationRepositoryPrisma } from "@/reservations/infrastructure/ReservationRepositoryPrisma";
import { UtilisateurRepositoryPrisma } from "@/utilisateurs/infrastructure/UtilisateurRepositoryPrisma";

import { FormulaireReservationDirecte } from "./FormulaireReservationDirecte";

interface PageProps {
  searchParams: { tripId?: string };
}

export default async function ReservationDirectePage({ searchParams }: PageProps) {
  const tripId = searchParams.tripId;
  if (!tripId) redirect("/recherche");

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const utilisateur = await new UtilisateurRepositoryPrisma().trouverParId(user.id);
  if (!utilisateur || (utilisateur.role !== "SENDER" && utilisateur.role !== "BOTH")) {
    redirect("/dashboard");
  }

  const trajet = await new ReservationRepositoryPrisma().trouverInfoTrajet(tripId);
  if (!trajet || trajet.statut !== "OPEN") redirect("/recherche");

  const dateFormatee = new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(trajet.date);

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-2xl font-bold text-slate-900">Réserver ce trajet</h1>

      {/* Résumé du trajet */}
      <div className="mb-6 rounded-xl border border-blue-200 bg-blue-50 p-4">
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
        {trajet.transporteurReservationRapide && (
          <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
            ⚡ Réservation rapide — votre demande sera automatiquement acceptée
          </p>
        )}
      </div>

      <FormulaireReservationDirecte
        trajetId={tripId}
        capaciteKg={trajet.capaciteKg}
        capaciteM3={trajet.capaciteM3}
        reservationRapide={trajet.transporteurReservationRapide}
      />
    </div>
  );
}
