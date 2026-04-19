// components/reservations/CarteReservationResumee.tsx — Carte réservation compacte, Server Component
import Link from "next/link";

import { ArrowRightIcon, CalendarIcon } from "lucide-react";

import { StatusBadge } from "@components/commun/StatusBadge";

import type { ReservationResume } from "@/reservations/domain/Reservation";

interface CarteReservationResumeeProps {
  reservation: ReservationResume;
}

export function CarteReservationResumee({ reservation }: CarteReservationResumeeProps) {
  const dateFormatee = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" }).format(
    new Date(reservation.date),
  );

  return (
    <Link
      href={`/reservations/${reservation.id}`}
      className="flex items-center justify-between rounded-xl border border-slate-100 bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
    >
      {/* Itinéraire + date */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate font-medium text-slate-800">{reservation.villeDepart}</span>
          <ArrowRightIcon className="h-4 w-4 shrink-0 text-slate-400" />
          <span className="truncate font-medium text-slate-800">{reservation.villeArrivee}</span>
        </div>
        <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
          <CalendarIcon className="h-3.5 w-3.5" />
          <span>{dateFormatee}</span>
          <span className="text-slate-300">·</span>
          <span className="font-medium text-orange-500">{reservation.prixEuros} €</span>
        </div>
      </div>

      {/* Badge statut */}
      <StatusBadge status={reservation.statut} className="ml-4 shrink-0" />
    </Link>
  );
}
