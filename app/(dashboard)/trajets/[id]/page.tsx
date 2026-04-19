// app/(dashboard)/trajets/[id]/page.tsx
// Détail d'un trajet — transporteur uniquement

import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CalendarIcon,
  PackageIcon,
  ScaleIcon,
  TruckIcon,
} from "lucide-react";

import { StatusBadge } from "@components/commun/StatusBadge";

import { createClient } from "@/commun/infrastructure/supabase/server";
import { TrajetRepositoryPrisma } from "@/trajets/infrastructure/TrajetRepositoryPrisma";
import { ObtenirDetailTrajet } from "@/trajets/usecases/ObtenirDetailTrajet";
import { UtilisateurRepositoryPrisma } from "@/utilisateurs/infrastructure/UtilisateurRepositoryPrisma";

const STATUT_RESERVATION: Record<string, { label: string; classe: string }> = {
  PENDING:   { label: "En attente",  classe: "bg-yellow-100 text-yellow-800" },
  ACCEPTED:  { label: "Acceptée",    classe: "bg-green-100 text-green-800"  },
  REFUSED:   { label: "Refusée",     classe: "bg-red-100 text-red-800"      },
  CANCELLED: { label: "Annulée",     classe: "bg-slate-100 text-slate-600"  },
  DELIVERED: { label: "Livrée",      classe: "bg-blue-100 text-blue-800"    },
};

const TYPE_VEHICULE: Record<string, string> = {
  CAR: "🚗",
  VAN: "🚐",
  TRUCK: "🚛",
};

export default async function DetailTrajetPage({ params }: { params: { id: string } }) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const utilisateur = await new UtilisateurRepositoryPrisma().trouverParId(user.id);
  if (!utilisateur || (utilisateur.role !== "CARRIER" && utilisateur.role !== "BOTH")) {
    redirect("/dashboard");
  }

  const trajet = await new ObtenirDetailTrajet(new TrajetRepositoryPrisma()).executer(
    params.id,
    utilisateur.id,
  );
  if (!trajet) notFound();

  const dateFormatee = new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "full",
    timeStyle: "short",
  }).format(trajet.date);

  const reservationsActives = trajet.reservations.filter(
    (r) => r.statut !== "CANCELLED" && r.statut !== "REFUSED",
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Link
          href="/trajets"
          className="mb-3 flex items-center gap-1.5 text-sm text-slate-400 hover:text-slate-600"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          Mes trajets
        </Link>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-slate-900">
              {trajet.villeDepart}
              <span className="mx-2 text-slate-400">→</span>
              {trajet.villeArrivee}
            </h1>
            <StatusBadge status={trajet.statut} />
          </div>
          <span className="text-2xl font-bold text-orange-500">{trajet.prixEuros} €</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Informations du trajet */}
        <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
          <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Détails du trajet
          </h2>
          <dl className="space-y-3">
            <div className="flex items-start gap-3">
              <CalendarIcon className="mt-0.5 h-4 w-4 shrink-0 text-slate-300" />
              <span className="text-sm text-slate-700">{dateFormatee}</span>
            </div>

            {trajet.adresseDepart && (
              <div className="flex items-start gap-3">
                <ArrowRightIcon className="mt-0.5 h-4 w-4 shrink-0 text-slate-300" />
                <div className="text-sm text-slate-700">
                  <span className="font-medium">Départ : </span>{trajet.adresseDepart}
                </div>
              </div>
            )}
            {trajet.adresseArrivee && (
              <div className="flex items-start gap-3">
                <ArrowRightIcon className="mt-0.5 h-4 w-4 shrink-0 text-slate-300" />
                <div className="text-sm text-slate-700">
                  <span className="font-medium">Arrivée : </span>{trajet.adresseArrivee}
                </div>
              </div>
            )}

            <div className="flex items-center gap-3">
              <ScaleIcon className="h-4 w-4 shrink-0 text-slate-300" />
              <span className="text-sm text-slate-700">
                {trajet.capaciteKg} kg · {trajet.capaciteM3} m³ disponibles
              </span>
            </div>

            <div className="flex items-center gap-3">
              <TruckIcon className="h-4 w-4 shrink-0 text-slate-300" />
              <span className="text-sm text-slate-700">
                {TYPE_VEHICULE[trajet.vehicule.type] ?? ""} {trajet.vehicule.marque}{" "}
                {trajet.vehicule.modele}
              </span>
            </div>
          </dl>

          {trajet.description && (
            <p className="mt-4 rounded-lg bg-slate-50 px-4 py-3 text-sm italic text-slate-500">
              {trajet.description}
            </p>
          )}
        </section>

        {/* Réservations */}
        <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
          <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Réservations ({reservationsActives.length})
          </h2>

          {trajet.reservations.length === 0 ? (
            <div className="flex flex-col items-center py-8 text-center">
              <PackageIcon className="mb-3 h-8 w-8 text-slate-200" />
              <p className="text-sm text-slate-400">Aucune réservation pour ce trajet.</p>
              <p className="mt-1 text-xs text-slate-300">
                Les expéditeurs peuvent réserver depuis la recherche publique.
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {trajet.reservations.map((r) => {
                const badge = STATUT_RESERVATION[r.statut] ?? {
                  label: r.statut,
                  classe: "bg-slate-100 text-slate-600",
                };
                return (
                  <li key={r.id}>
                    <Link
                      href={`/reservations/${r.id}`}
                      className="flex items-center justify-between rounded-xl border border-slate-100 px-4 py-3 transition-colors hover:bg-slate-50"
                    >
                      <div>
                        <p className="text-sm font-medium text-slate-900">
                          {r.expediteurPrenom} {r.expediteurNom}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-400">{r.poidsKg} kg</p>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${badge.classe}`}
                      >
                        {badge.label}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
