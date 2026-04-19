// src/reservations/usecases/CalculerPrixReservation.ts
// Requête — calcule le prix proportionnel d'une réservation par rapport à la capacité du trajet

import { calculerPrixReservation } from "@/trajets/domain/PrixCalculateur";

export interface CalculerPrixReservationRequete {
  prixEuros: number;
  capaciteKgTotale: number;
  capaciteM3Totale: number;
  poidsKgReserve: number;
  volumeM3Reserve?: number;
}

export class CalculerPrixReservation {
  executer(requete: CalculerPrixReservationRequete): { prixEuros: number; baseCalcul: string } {
    return calculerPrixReservation(
      requete.prixEuros,
      requete.capaciteKgTotale,
      requete.capaciteM3Totale,
      requete.poidsKgReserve,
      requete.volumeM3Reserve,
    );
  }
}
