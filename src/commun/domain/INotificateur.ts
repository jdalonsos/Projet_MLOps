export interface INotificateur {
  notifierBienvenue(email: string, prenom: string): Promise<void>

  notifierNouvelleReservation(
    emailTransporteur: string,
    details: {
      expediteurPrenom: string
      villeDepart: string
      villeArrivee: string
      reservationId: string
    }
  ): Promise<void>

  notifierChangementStatut(
    emailExpediteur: string,
    details: {
      statut: string
      villeDepart: string
      villeArrivee: string
      reservationId: string
    }
  ): Promise<void>

  notifierNouveauMessage(
    emailDestinataire: string,
    details: {
      expediteurPrenom: string
      reservationId: string
    }
  ): Promise<void>
}
