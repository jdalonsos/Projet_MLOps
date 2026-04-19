// app/(dashboard)/dashboard/page.tsx — Dashboard vue d'ensemble, Server Component
// SENDER : stats réservations + actions rapides
// CARRIER : stats trajets + réservations PENDING + trajets actifs
// BOTH : les deux sections séparées
import Link from "next/link";
import { redirect } from "next/navigation";

import { CalendarClockIcon, CheckCircleIcon, PackageIcon, SearchIcon, StarIcon, TruckIcon } from "lucide-react";

import { EmptyState } from "@components/commun/EmptyState";
import { StatCard } from "@components/commun/StatCard";
import { OngletsDashboard } from "@components/dashboard/OngletsDashboard";
import { CarteReservationPending } from "@components/reservations/CarteReservationPending";
import { CarteReservationResumee } from "@components/reservations/CarteReservationResumee";
import { CarteTrajetActif } from "@components/trajets/CarteTrajetActif";

import { AvisRepositoryPrisma } from "@/avis/infrastructure/AvisRepositoryPrisma";
import { ListerAvisUtilisateur } from "@/avis/usecases/ListerAvisUtilisateur";
import { prisma } from "@/commun/infrastructure/prisma";
import { createClient } from "@/commun/infrastructure/supabase/server";
import { ReservationRepositoryPrisma } from "@/reservations/infrastructure/ReservationRepositoryPrisma";
import { UtilisateurRepositoryPrisma } from "@/utilisateurs/infrastructure/UtilisateurRepositoryPrisma";

export default async function DashboardPage() {
  const supabase = createClient();
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();
  if (!authUser) redirect("/login");

  const utilisateur = await new UtilisateurRepositoryPrisma().trouverParId(authUser.id);
  if (!utilisateur) redirect("/login");

  const isSender = utilisateur.role === "SENDER" || utilisateur.role === "BOTH";
  const isCarrier = utilisateur.role === "CARRIER" || utilisateur.role === "BOTH";

  // ── Fetches parallèles ──────────────────────────────────────────────────────
  const [toutes, trajetsActifs, avis] = await Promise.all([
    new ReservationRepositoryPrisma().listerParUtilisateur(utilisateur.id),
    isCarrier
      ? prisma.trip.findMany({
          where: { carrierId: utilisateur.id, status: "OPEN" },
          select: {
            id: true,
            cityFrom: true,
            cityTo: true,
            date: true,
            availableKg: true,
            priceEuros: true,
          },
          orderBy: { date: "asc" },
          take: 3,
        })
      : Promise.resolve([]),
    isCarrier
      ? new ListerAvisUtilisateur(new AvisRepositoryPrisma()).executer(utilisateur.id)
      : Promise.resolve([]),
  ]);

  // ── Données expéditeur ──────────────────────────────────────────────────────
  const nbPending = toutes.filter((r) => r.statut === "PENDING").length;
  const nbAccepted = toutes.filter((r) => r.statut === "ACCEPTED").length;
  const nbDelivered = toutes.filter((r) => r.statut === "DELIVERED").length;
  const dernieres = toutes.slice(0, 3);

  // ── Données transporteur ────────────────────────────────────────────────────
  const pendingReservations = toutes.filter((r) => r.statut === "PENDING");

  const noteMoyenne = avis.length > 0 ? avis.reduce((s, a) => s + a.note, 0) / avis.length : null;

  // ── Sections JSX (rendues côté serveur, passées en props au client) ──────────
  const sectionExpediteur = (
    <section className="space-y-6">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <StatCard icone={CalendarClockIcon} valeur={nbPending} label="En attente" couleur="amber" />
        <StatCard icone={CheckCircleIcon} valeur={nbAccepted} label="Acceptées" couleur="green" />
        <StatCard icone={PackageIcon} valeur={nbDelivered} label="Livrées" couleur="blue" />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <Link
          href="/expeditions/nouvelle"
          className="flex items-center justify-center gap-2 rounded-lg border border-slate-800 px-4 py-3 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-800 hover:text-white sm:py-2.5"
        >
          <PackageIcon className="h-4 w-4" />
          Nouvelle demande
        </Link>
        <Link
          href="/recherche"
          className="flex items-center justify-center gap-2 rounded-lg border border-slate-800 px-4 py-3 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-800 hover:text-white sm:py-2.5"
        >
          <SearchIcon className="h-4 w-4" />
          Chercher un trajet
        </Link>
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
            Mes dernières réservations
          </h3>
          <Link href="/reservations" className="text-sm font-medium text-orange-500 hover:text-orange-600">
            Voir toutes →
          </Link>
        </div>
        {dernieres.length === 0 ? (
          <EmptyState
            icone={CalendarClockIcon}
            titre="Aucune activité pour le moment"
            description="Vos réservations apparaîtront ici."
          />
        ) : (
          <div className="space-y-3">
            {dernieres.map((r) => (
              <CarteReservationResumee key={r.id} reservation={r} />
            ))}
          </div>
        )}
      </div>
    </section>
  );

  const sectionTransporteur = (
    <section className="space-y-6">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <StatCard icone={TruckIcon} valeur={trajetsActifs.length} label="Trajets actifs" couleur="green" />
        <StatCard
          icone={CalendarClockIcon}
          valeur={pendingReservations.length}
          label="En attente de réponse"
          couleur="amber"
        />
        <StatCard
          icone={StarIcon}
          valeur={noteMoyenne !== null ? Math.round(noteMoyenne * 10) / 10 : null}
          suffixe="★"
          label="Note moyenne"
          couleur="amber"
        />
      </div>

      <div>
        <Link
          href="/trajets/nouveau"
          className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-orange-600"
        >
          <TruckIcon className="h-4 w-4" />
          Publier un trajet
        </Link>
      </div>

      {pendingReservations.length > 0 && (
        <div>
          <div className="mb-3 flex items-center gap-2">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
              En attente de réponse
            </h3>
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">
              {pendingReservations.length}
            </span>
          </div>
          <div className="space-y-3">
            {pendingReservations.map((r) => (
              <CarteReservationPending
                key={r.id}
                id={r.id}
                villeDepart={r.villeDepart}
                villeArrivee={r.villeArrivee}
                date={r.date}
                prixEuros={r.prixEuros}
              />
            ))}
          </div>
        </div>
      )}

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
            Mes trajets actifs
          </h3>
          <Link href="/trajets" className="text-sm font-medium text-orange-500 hover:text-orange-600">
            Voir tous →
          </Link>
        </div>
        {trajetsActifs.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 py-10 text-center text-sm text-slate-400">
            Aucun trajet actif. Publiez votre premier trajet !
          </div>
        ) : (
          <div className="space-y-3">
            {trajetsActifs.map((t) => (
              <CarteTrajetActif
                key={t.id}
                id={t.id}
                villeDepart={t.cityFrom}
                villeArrivee={t.cityTo}
                date={t.date}
                capaciteKg={t.availableKg}
                prixEuros={t.priceEuros}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );

  return (
    <div className="space-y-10">
      {/* Bienvenue */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Bonjour, {utilisateur.prenom} 👋</h1>
        <p className="mt-1 text-sm text-slate-500">Voici un aperçu de votre activité.</p>
      </div>

      {/* Affichage selon le rôle */}
      {utilisateur.role === "BOTH" ? (
        <OngletsDashboard
          sectionExpediteur={sectionExpediteur}
          sectionTransporteur={sectionTransporteur}
        />
      ) : isSender ? (
        sectionExpediteur
      ) : (
        sectionTransporteur
      )}
    </div>
  );
}
