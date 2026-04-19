// src/reservations/domain/ReservationRepository.ts
// Interface contrat du repository reservations — implémentée dans infrastructure/

import type {
  NouvelleReservation,
  InfoTrajetPourReservation,
  ReservationPourAction,
  ReservationDetail,
  ReservationResume,
  ReservationDirecteCommande,
  ResultatReservationDirecte,
  StatutReservation,
} from "@/reservations/domain/Reservation";

export interface InfoDemandeValidation {
  poidsKg: number;
  volumeM3: number | null;
  expediteurId: string;
}

export interface ReservationRepository {
  // Ticket #8 — création
  trouverInfoTrajet(trajetId: string): Promise<InfoTrajetPourReservation | null>;
  trouverInfoDemande(demandeId: string): Promise<InfoDemandeValidation | null>;
  creer(reservation: NouvelleReservation): Promise<string>;

  // Ticket #9 — workflow statuts
  trouverPourAction(id: string): Promise<ReservationPourAction | null>;
  trouverDetail(id: string): Promise<ReservationDetail | null>;
  changerStatut(id: string, statut: StatutReservation): Promise<void>;
  marquerDemandeMatched(demandeId: string): Promise<void>;
  accepterEtMettreAJourCapacite(
    id: string,
    demandeId: string,
    trajetId: string,
    poidsKg: number,
    volumeM3: number | null,
  ): Promise<void>;
  refuserEtRestituerCapacite(
    id: string,
    trajetId: string,
    poidsKg: number,
    volumeM3: number | null,
  ): Promise<void>;
  annulerReservation(
    id: string,
    statutActuel: StatutReservation,
    trajetId: string,
    demandeId: string,
    poidsKg: number,
    volumeM3: number | null,
  ): Promise<void>;
  listerParUtilisateur(userId: string): Promise<ReservationResume[]>;

  // Réservation directe — sans demande préalable
  reserverDirectement(commande: ReservationDirecteCommande): Promise<ResultatReservationDirecte>;

  // Conditions d'expédition — horodatage côté serveur
  enregistrerAcceptationConditions(bookingId: string, expediteurId: string, date: Date): Promise<void>;

  // Non-conformité — refus transporteur après acceptation
  refuserColisNonConforme(
    id: string,
    trajetId: string,
    demandeId: string,
    poidsKg: number,
    volumeM3: number | null,
    motifDetail?: string,
  ): Promise<{ expediteurEmail: string; expediteurPrenom: string; villeDepart: string; villeArrivee: string }>;
}
