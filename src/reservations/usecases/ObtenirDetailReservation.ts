// src/reservations/usecases/ObtenirDetailReservation.ts
// Requête : détail complet d'une réservation avec les parties impliquées

import type { ReservationDetail } from "@/reservations/domain/Reservation";
import type { ReservationRepository } from "@/reservations/domain/ReservationRepository";

export class ObtenirDetailReservation {
  constructor(private readonly reservationRepository: ReservationRepository) {}

  async executer(reservationId: string): Promise<ReservationDetail | null> {
    return this.reservationRepository.trouverDetail(reservationId);
  }
}
