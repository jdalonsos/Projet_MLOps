// src/reservations/usecases/ReserverDirectement.ts
// Commande : créer une réservation directe sans demande préalable

import type { ReservationDirecteCommande, ResultatReservationDirecte } from "@/reservations/domain/Reservation";
import type { ReservationRepository } from "@/reservations/domain/ReservationRepository";

export class ReserverDirectement {
  constructor(private readonly reservationRepository: ReservationRepository) {}

  async executer(commande: ReservationDirecteCommande): Promise<ResultatReservationDirecte> {
    return this.reservationRepository.reserverDirectement(commande);
  }
}
