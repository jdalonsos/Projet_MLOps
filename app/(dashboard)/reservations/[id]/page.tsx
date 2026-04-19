// app/(dashboard)/reservations/[id]/page.tsx
// Détail d'une réservation — Server Component
import type { Metadata } from "next";

import Link from "next/link";

export const metadata: Metadata = {
  title: "Détail de réservation",
  robots: { index: false, follow: false },
};
import { notFound, redirect } from "next/navigation";

import { ArrowLeftIcon, ArrowRightIcon, CalendarIcon, MapPinIcon, ScaleIcon } from "lucide-react";

import { createClient } from "@/commun/infrastructure/supabase/server";
import { prisma } from "@/commun/infrastructure/prisma";
import { PaiementRepositoryPrisma } from "@/paiements/infrastructure/PaiementRepositoryPrisma";
import { MessageRepositoryPrisma } from "@/messagerie/infrastructure/MessageRepositoryPrisma";
import { ListerMessages } from "@/messagerie/usecases/ListerMessages";
import { ReservationRepositoryPrisma } from "@/reservations/infrastructure/ReservationRepositoryPrisma";
import { ObtenirDetailReservation } from "@/reservations/usecases/ObtenirDetailReservation";
import { UtilisateurRepositoryPrisma } from "@/utilisateurs/infrastructure/UtilisateurRepositoryPrisma";

import { BanniereSuccesLivraison } from "@components/reservations/BanniereSuccesLivraison";
import { BoutonsAction } from "./BoutonsAction";
import { FormulaireAvis } from "./FormulaireAvis";
import { ZoneMessagerie } from "./ZoneMessagerie";

const STATUT_CONFIG: Record<string, { label: string; classe: string }> = {
  PENDING: { label: "En attente", classe: "bg-yellow-100 text-yellow-800" },
  ACCEPTED: { label: "Acceptée", classe: "bg-green-100 text-green-800" },
  REFUSED: { label: "Refusée", classe: "bg-red-100 text-red-800" },
  CANCELLED: { label: "Annulée", classe: "bg-slate-100 text-slate-600" },
  DELIVERED: { label: "Livrée", classe: "bg-blue-100 text-blue-800" },
};

export default async function DetailReservationPage({ params }: { params: { id: string } }) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // Parallélisation : utilisateur + réservation en simultané
  const [utilisateur, reservation] = await Promise.all([
    new UtilisateurRepositoryPrisma().trouverParId(user.id),
    new ObtenirDetailReservation(new ReservationRepositoryPrisma()).executer(params.id),
  ]);

  if (!utilisateur) redirect("/login");
  if (!reservation) notFound();

  const estTransporteur = reservation.trajet.transporteur.id === utilisateur.id;
  const estExpediteur = reservation.demande.expediteur.id === utilisateur.id;
  if (!estTransporteur && !estExpediteur) redirect("/dashboard");

  // Parallélisation : messages + avis + statut paiement
  const [messages, avisExistant, statutPaiement] = await Promise.all([
    new ListerMessages(new MessageRepositoryPrisma()).executer({
      bookingId: reservation.id,
      userId: utilisateur.id,
    }),
    reservation.statut === "DELIVERED"
      ? prisma.review.findFirst({
          where: { bookingId: reservation.id, authorId: utilisateur.id },
          select: { id: true },
        })
      : Promise.resolve(null),
    new PaiementRepositoryPrisma().trouverStatutPaiement(reservation.id),
  ]);

  const peutEcrire = reservation.statut !== "CANCELLED" && reservation.statut !== "REFUSED";
  const messagesSerialises = messages.map((m) => ({ ...m, createdAt: m.createdAt.toISOString() }));
  const aDejaLaisseAvis = !!avisExistant;

  const statut = STATUT_CONFIG[reservation.statut] ?? {
    label: reservation.statut,
    classe: "bg-slate-100 text-slate-600",
  };
  const dateFormatee = new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(reservation.trajet.date);
  const shortId = reservation.id.slice(-6).toUpperCase();

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <Link
            href="/reservations"
            className="mb-2 flex items-center gap-1.5 text-sm text-slate-400 hover:text-slate-600"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            Mes réservations
          </Link>
          <h1 className="text-2xl font-bold text-slate-900">Réservation #{shortId}</h1>
        </div>
        <span className={`rounded-full px-3.5 py-1.5 text-sm font-semibold ${statut.classe}`}>
          {statut.label}
        </span>
      </div>

      {/* Trajet + Demande côte à côte */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Trajet
          </h2>
          <div className="flex items-center gap-1.5 font-semibold text-slate-900">
            <span>{reservation.trajet.villeDepart}</span>
            <ArrowRightIcon className="h-4 w-4 text-slate-400" />
            <span>{reservation.trajet.villeArrivee}</span>
          </div>
          <div className="mt-2 space-y-1.5">
            <p className="flex items-center gap-1.5 text-sm text-slate-500">
              <CalendarIcon className="h-4 w-4 text-slate-300" />
              {dateFormatee}
            </p>
            <p className="flex items-center gap-1.5 text-sm text-slate-500">
              <ScaleIcon className="h-4 w-4 text-slate-300" />
              {reservation.trajet.capaciteKg} kg · {reservation.trajet.prixEuros} €
            </p>
          </div>
          <p className="mt-3 text-sm text-slate-400">
            Transporteur :{" "}
            <span className="font-medium text-slate-700">
              {reservation.trajet.transporteur.prenom} {reservation.trajet.transporteur.nom}
            </span>
          </p>
        </section>

        <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Demande de transport
          </h2>
          <div className="flex items-center gap-1.5 font-semibold text-slate-900">
            <span>{reservation.demande.villeDepart}</span>
            <ArrowRightIcon className="h-4 w-4 text-slate-400" />
            <span>{reservation.demande.villeArrivee}</span>
          </div>
          <p className="mt-2 text-sm text-slate-500">{reservation.demande.poidsKg} kg</p>

          {/* Mode de remise */}
          <div className="mt-3 space-y-1.5">
            <div className="flex items-start gap-1.5 text-sm text-slate-500">
              <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-slate-300" />
              <span>
                <span className="font-medium text-slate-700">Remise :</span>{" "}
                {reservation.demande.modeRemise === "POINT_RELAIS" && reservation.demande.pointRelaisRemise
                  ? `${reservation.demande.pointRelaisRemise.nom} — ${reservation.demande.pointRelaisRemise.adresse}, ${reservation.demande.pointRelaisRemise.codePostal} ${reservation.demande.pointRelaisRemise.ville}`
                  : "En main propre"}
              </span>
            </div>
            <div className="flex items-start gap-1.5 text-sm text-slate-500">
              <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-slate-300" />
              <span>
                <span className="font-medium text-slate-700">Livraison :</span>{" "}
                {reservation.demande.modeLivraison === "POINT_RELAIS" && reservation.demande.pointRelaisLivraison
                  ? `${reservation.demande.pointRelaisLivraison.nom} — ${reservation.demande.pointRelaisLivraison.adresse}, ${reservation.demande.pointRelaisLivraison.codePostal} ${reservation.demande.pointRelaisLivraison.ville}`
                  : "En main propre"}
              </span>
            </div>
          </div>

          <p className="mt-3 text-sm text-slate-400">
            Expéditeur :{" "}
            <span className="font-medium text-slate-700">
              {reservation.demande.expediteur.prenom} {reservation.demande.expediteur.nom}
            </span>
          </p>
        </section>
      </div>

      {/* Actions */}
      <BoutonsAction
        reservationId={reservation.id}
        statut={reservation.statut}
        estTransporteur={estTransporteur}
        estExpediteur={estExpediteur}
        paiementStatut={statutPaiement?.paiementStatut ?? "EN_ATTENTE"}
        prixEuros={reservation.trajet.prixEuros}
        transporteurId={reservation.trajet.transporteur.id}
        villeDepart={reservation.trajet.villeDepart}
        villeArrivee={reservation.trajet.villeArrivee}
      />

      {/* Messagerie */}
      <ZoneMessagerie
        reservationId={reservation.id}
        userId={utilisateur.id}
        messages={messagesSerialises}
        peutEcrire={peutEcrire}
      />

      {/* Bannière célébration livraison */}
      {reservation.statut === "DELIVERED" && (
        <BanniereSuccesLivraison
          villeDepart={reservation.trajet.villeDepart}
          villeArrivee={reservation.trajet.villeArrivee}
          aDejaLaisseAvis={aDejaLaisseAvis}
        />
      )}

      {/* Avis */}
      {reservation.statut === "DELIVERED" && (
        <div id="avis">
        <FormulaireAvis
          bookingId={reservation.id}
          cibleId={
            estExpediteur ? reservation.trajet.transporteur.id : reservation.demande.expediteur.id
          }
          cibleNom={
            estExpediteur
              ? `${reservation.trajet.transporteur.prenom} ${reservation.trajet.transporteur.nom}`
              : `${reservation.demande.expediteur.prenom} ${reservation.demande.expediteur.nom}`
          }
        />
        </div>
      )}
    </div>
  );
}
