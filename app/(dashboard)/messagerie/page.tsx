// app/(dashboard)/messagerie/page.tsx
// Server Component — liste des conversations (une par réservation)
import Link from "next/link";
import { redirect } from "next/navigation";

import { ArrowRightIcon, MessageSquareIcon } from "lucide-react";

import { EmptyState } from "@components/commun/EmptyState";

import { prisma } from "@/commun/infrastructure/prisma";
import { createClient } from "@/commun/infrastructure/supabase/server";
import { UtilisateurRepositoryPrisma } from "@/utilisateurs/infrastructure/UtilisateurRepositoryPrisma";

const STATUT_CONFIG: Record<string, { label: string; classe: string }> = {
  PENDING: { label: "En attente", classe: "bg-yellow-100 text-yellow-800" },
  ACCEPTED: { label: "Acceptée", classe: "bg-green-100 text-green-800" },
  REFUSED: { label: "Refusée", classe: "bg-red-100 text-red-800" },
  CANCELLED: { label: "Annulée", classe: "bg-slate-100 text-slate-600" },
  DELIVERED: { label: "Livrée", classe: "bg-blue-100 text-blue-800" },
};

export default async function MessageriePage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // Parallélisation : utilisateur + bookings (les deux n'ont besoin que de user.id)
  const [utilisateur, bookings] = await Promise.all([
    new UtilisateurRepositoryPrisma().trouverParId(user.id),
    prisma.booking.findMany({
      where: {
        OR: [
          { trip: { carrierId: user.id } },
          { shipmentRequest: { senderId: user.id } },
        ],
        NOT: { status: { in: ["CANCELLED", "REFUSED"] } },
      },
    select: {
      id: true,
      status: true,
      trip: { select: { cityFrom: true, cityTo: true } },
      messages: {
        orderBy: { createdAt: "desc" },
        take: 1,
        select: { content: true, createdAt: true, authorId: true },
      },
    },
      orderBy: { createdAt: "desc" },
    }),
  ]);
  if (!utilisateur) redirect("/login");

  // Batch-charger les prénoms des auteurs des derniers messages
  const auteurIds = [...new Set(bookings.flatMap((b) => b.messages.map((m) => m.authorId)))];
  const auteurs =
    auteurIds.length > 0
      ? await prisma.user.findMany({
          where: { id: { in: auteurIds } },
          select: { id: true, firstName: true },
        })
      : [];
  const auteursMap = new Map(auteurs.map((a) => [a.id, a.firstName]));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Messagerie</h1>
        <p className="mt-1 text-sm text-slate-500">
          {bookings.length} conversation{bookings.length !== 1 ? "s" : ""} active
          {bookings.length !== 1 ? "s" : ""}
        </p>
      </div>

      {bookings.length === 0 ? (
        <EmptyState
          icone={MessageSquareIcon}
          titre="Aucune conversation active"
          description="Les messages sont disponibles dès qu'une réservation est créée."
          cta={{ label: "Voir mes réservations", href: "/reservations" }}
        />
      ) : (
        <ul className="space-y-3">
          {bookings.map((b) => {
            const statut = STATUT_CONFIG[b.status] ?? {
              label: b.status,
              classe: "bg-slate-100 text-slate-600",
            };
            const dernierMessage = b.messages[0];
            const dateFormatee = dernierMessage
              ? new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short" }).format(
                  dernierMessage.createdAt,
                )
              : null;
            const prenomAuteur = dernierMessage
              ? (auteursMap.get(dernierMessage.authorId) ?? "Inconnu")
              : null;

            return (
              <li key={b.id}>
                <Link
                  href={`/reservations/${b.id}`}
                  className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-white px-5 py-4 shadow-sm transition-colors hover:border-orange-200 hover:shadow-md"
                >
                  {/* Icône */}
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100">
                    <MessageSquareIcon className="h-5 w-5 text-slate-400" />
                  </div>

                  {/* Contenu */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                      <span className="truncate">{b.trip.cityFrom}</span>
                      <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span className="truncate">{b.trip.cityTo}</span>
                    </div>
                    <p className="mt-0.5 truncate text-sm text-slate-400">
                      {dernierMessage
                        ? `${prenomAuteur} : ${dernierMessage.content}`
                        : "Aucun message pour l'instant"}
                    </p>
                  </div>

                  {/* Meta */}
                  <div className="flex shrink-0 flex-col items-end gap-1.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${statut.classe}`}
                    >
                      {statut.label}
                    </span>
                    {dateFormatee && <span className="text-xs text-slate-400">{dateFormatee}</span>}
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
