// src/reservations/usecases/ReserverTrajet.ts
// Commande : crée une Booking PENDING entre un Trip et une ShipmentRequest

import type { ReservationRepository } from "@/reservations/domain/ReservationRepository";

export interface ReserverTrajetCommande {
  trajetId: string;
  demandeId: string;
  expediteurId: string;
}

export class ReserverTrajet {
  constructor(private readonly reservationRepository: ReservationRepository) {}

  async executer(commande: ReserverTrajetCommande): Promise<string> {
    const trajet = await this.reservationRepository.trouverInfoTrajet(commande.trajetId);
    if (!trajet) {
      throw new Error("TRAJET_INTROUVABLE");
    }
    if (trajet.statut !== "OPEN") {
      throw new Error("TRAJET_NON_DISPONIBLE");
    }

    const demande = await this.reservationRepository.trouverInfoDemande(commande.demandeId);
    if (!demande) {
      throw new Error("DEMANDE_INTROUVABLE");
    }
    if (demande.expediteurId !== commande.expediteurId) {
      throw new Error("DEMANDE_NON_AUTORISEE");
    }

    // Règle métier critique : vérifier la capacité disponible
    if (trajet.capaciteKg < demande.poidsKg) {
      throw new Error("CAPACITE_INSUFFISANTE");
    }
    if (demande.volumeM3 !== null && trajet.capaciteM3 < demande.volumeM3) {
      throw new Error("CAPACITE_INSUFFISANTE");
    }

    return this.reservationRepository.creer({
      trajetId: commande.trajetId,
      demandeId: commande.demandeId,
    });
  }
}
