"use client";
// components/reservations/ListeReservations.tsx — filtre client + liste

import { useState } from "react";

import { CalendarSearchIcon, PackageSearchIcon } from "lucide-react";

import { EmptyState } from "@components/commun/EmptyState";

import type { BookingStatus } from "@/commun/domain/types";

import { FiltreStatut } from "./FiltreStatut";
import { LigneReservation } from "./LigneReservation";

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

interface ListeReservationsProps {
  reservations: ReservationResumeProp[];
}

export function ListeReservations({ reservations }: ListeReservationsProps) {
  const [filtre, setFiltre] = useState<BookingStatus | "ALL">("ALL");

  const reservationsFiltrees =
    filtre === "ALL" ? reservations : reservations.filter((r) => r.statut === filtre);

  return (
    <div>
      {/* Filtre */}
      <div className="mb-5">
        <FiltreStatut valeur={filtre} onChange={setFiltre} />
      </div>

      {/* Liste */}
      {reservationsFiltrees.length === 0 ? (
        filtre === "ALL" ? (
          <EmptyState
            icone={PackageSearchIcon}
            titre="Aucune réservation pour le moment"
            description="Recherchez un trajet pour créer votre première réservation."
            cta={{ label: "Chercher un trajet", href: "/recherche" }}
          />
        ) : (
          <EmptyState
            icone={CalendarSearchIcon}
            titre={`Aucune réservation « ${filtre} »`}
            description="Essayez un autre filtre."
          />
        )
      ) : (
        <ul className="space-y-3">
          {reservationsFiltrees.map((r) => (
            <LigneReservation key={r.id} {...r} />
          ))}
        </ul>
      )}
    </div>
  );
}
