// components/reservations/LigneReservation.tsx
import Link from "next/link";

import { ArrowRightIcon, ChevronRightIcon } from "lucide-react";

import type { BookingStatus } from "@/commun/domain/types";

interface ReservationResumeProp {
  id: string;
  statut: BookingStatus;
  villeDepart: string;
  villeArrivee: string;
  date: Date;
  prixEuros: number;
  createdAt: Date;
  estTransporteur: boolean;
}

const STATUT_CONFIG: Record<BookingStatus, { label: string; classe: string }> = {
  PENDING: { label: "En attente", classe: "bg-yellow-100 text-yellow-800" },
  ACCEPTED: { label: "Acceptée", classe: "bg-green-100 text-green-800" },
  REFUSED: { label: "Refusée", classe: "bg-red-100 text-red-800" },
  CANCELLED: { label: "Annulée", classe: "bg-red-100 text-red-800" },
  DELIVERED: { label: "Livrée", classe: "bg-blue-100 text-blue-800" },
};

const MS_24H = 24 * 60 * 60 * 1000;

export function LigneReservation({
  id,
  statut,
  villeDepart,
  villeArrivee,
  date,
  prixEuros,
  createdAt,
  estTransporteur,
}: ReservationResumeProp) {
  const config = STATUT_CONFIG[statut] ?? { label: statut, classe: "bg-slate-100 text-slate-600" };
  const dateFormatee = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" }).format(date);
  const enAttenteDepuis24h =
    statut === "PENDING" && Date.now() - new Date(createdAt).getTime() > MS_24H;

  return (
    <li>
      <Link
        href={`/reservations/${id}`}
        className="flex items-center justify-between gap-4 rounded-2xl border border-slate-100 bg-white px-5 py-4 shadow-sm transition-colors hover:border-orange-200 hover:shadow-md"
      >
        {/* Statut */}
        <div className="flex shrink-0 flex-col items-start gap-1.5">
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${config.classe}`}>
            {config.label}
          </span>
          {enAttenteDepuis24h && (
            <span className="animate-pulse rounded-full bg-yellow-50 px-2 py-0.5 text-xs font-medium text-yellow-600 ring-1 ring-yellow-200">
              &gt; 24h
            </span>
          )}
        </div>

        {/* Itinéraire + meta */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 font-semibold text-slate-900">
            <span className="truncate">{villeDepart}</span>
            <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span className="truncate">{villeArrivee}</span>
          </div>
          <p className="mt-0.5 text-sm text-slate-500">
            {dateFormatee} · {prixEuros} € ·{" "}
            <span className="text-slate-400">
              {estTransporteur ? "Transporteur" : "Expéditeur"}
            </span>
          </p>
        </div>

        {/* CTA */}
        <ChevronRightIcon className="h-5 w-5 shrink-0 text-slate-300" />
      </Link>
    </li>
  );
}
