import { Resend } from 'resend'
import { INotificateur } from '../domain/INotificateur'

const FROM = 'TRUCKMI <noreply@truckmi.fr>'

export class ResendNotificateur implements INotificateur {
  private resend: Resend

  constructor() {
    this.resend = new Resend(process.env.RESEND_API_KEY)
  }

  async notifierBienvenue(email: string, prenom: string): Promise<void> {
    try {
      await this.resend.emails.send({
        from: FROM,
        to: email,
        subject: 'Bienvenue sur TRUCKMI',
        html: `
          <h1>Bienvenue, ${prenom} !</h1>
          <p>Votre compte TRUCKMI a été créé avec succès.</p>
          <p>Vous pouvez dès maintenant vous connecter et commencer à utiliser la plateforme.</p>
          <p><a href="${process.env.NEXT_PUBLIC_APP_URL}">Accéder à TRUCKMI</a></p>
        `,
      })
    } catch (error) {
      console.error('[ResendNotificateur] notifierBienvenue', error)
    }
  }

  async notifierNouvelleReservation(
    emailTransporteur: string,
    details: {
      expediteurPrenom: string
      villeDepart: string
      villeArrivee: string
      reservationId: string
    }
  ): Promise<void> {
    try {
      await this.resend.emails.send({
        from: FROM,
        to: emailTransporteur,
        subject: 'Nouvelle demande de réservation',
        html: `
          <h1>Nouvelle réservation</h1>
          <p><strong>${details.expediteurPrenom}</strong> souhaite réserver de la capacité sur votre trajet.</p>
          <ul>
            <li>Départ : ${details.villeDepart}</li>
            <li>Arrivée : ${details.villeArrivee}</li>
          </ul>
          <p><a href="${process.env.NEXT_PUBLIC_APP_URL}/reservations/${details.reservationId}">Voir la réservation</a></p>
        `,
      })
    } catch (error) {
      console.error('[ResendNotificateur] notifierNouvelleReservation', error)
    }
  }

  async notifierChangementStatut(
    emailExpediteur: string,
    details: {
      statut: string
      villeDepart: string
      villeArrivee: string
      reservationId: string
    }
  ): Promise<void> {
    try {
      await this.resend.emails.send({
        from: FROM,
        to: emailExpediteur,
        subject: 'Mise à jour de votre réservation',
        html: `
          <h1>Statut de votre réservation mis à jour</h1>
          <p>Votre réservation pour le trajet <strong>${details.villeDepart} → ${details.villeArrivee}</strong> a été mise à jour.</p>
          <p>Nouveau statut : <strong>${details.statut}</strong></p>
          <p><a href="${process.env.NEXT_PUBLIC_APP_URL}/reservations/${details.reservationId}">Voir la réservation</a></p>
        `,
      })
    } catch (error) {
      console.error('[ResendNotificateur] notifierChangementStatut', error)
    }
  }

  async notifierNouveauMessage(
    emailDestinataire: string,
    details: {
      expediteurPrenom: string
      reservationId: string
    }
  ): Promise<void> {
    try {
      await this.resend.emails.send({
        from: FROM,
        to: emailDestinataire,
        subject: 'Nouveau message reçu',
        html: `
          <h1>Vous avez un nouveau message</h1>
          <p><strong>${details.expediteurPrenom}</strong> vous a envoyé un message concernant votre réservation.</p>
          <p><a href="${process.env.NEXT_PUBLIC_APP_URL}/reservations/${details.reservationId}">Voir le message</a></p>
        `,
      })
    } catch (error) {
      console.error('[ResendNotificateur] notifierNouveauMessage', error)
    }
  }
}
