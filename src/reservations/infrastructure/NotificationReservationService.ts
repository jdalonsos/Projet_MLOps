// src/reservations/infrastructure/NotificationReservationService.ts
// Notifications email Resend pour le workflow de réservation

import { Resend } from "resend";

import type { InfoTrajetPourReservation } from "@/reservations/domain/Reservation";

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM = "onboarding@resend.dev";

export interface DonneesNotification {
  trajet: InfoTrajetPourReservation;
  expediteurPrenom: string;
  expediteurNom: string;
}

export class NotificationReservationService {
  // Nouvelle réservation → notifier le transporteur
  async notifierNouvelleReservation(data: DonneesNotification): Promise<void> {
    const { trajet, expediteurPrenom, expediteurNom } = data;
    const date = formaterDate(trajet.date);
    await resend.emails.send({
      from: FROM,
      to: trajet.transporteurEmail,
      subject: `Nouvelle demande de réservation — ${trajet.villeDepart} → ${trajet.villeArrivee}`,
      html: `<p>Bonjour ${trajet.transporteurPrenom},</p>
<p><strong>${expediteurPrenom} ${expediteurNom}</strong> souhaite réserver votre trajet <strong>${trajet.villeDepart} → ${trajet.villeArrivee}</strong> du <strong>${date}</strong>.</p>
<p>Connectez-vous à TRUCKMI pour accepter ou refuser cette demande.</p>
<p>L'équipe TRUCKMI</p>`,
    });
  }

  // Réservation acceptée → notifier l'expéditeur
  async notifierAcceptation(
    destinataireEmail: string,
    destinatairePrenom: string,
    villeDepart: string,
    villeArrivee: string,
  ): Promise<void> {
    await resend.emails.send({
      from: FROM,
      to: destinataireEmail,
      subject: `Votre réservation a été acceptée — ${villeDepart} → ${villeArrivee}`,
      html: `<p>Bonjour ${destinatairePrenom},</p>
<p>Bonne nouvelle ! Votre réservation pour le trajet <strong>${villeDepart} → ${villeArrivee}</strong> a été <strong>acceptée</strong>.</p>
<p>Connectez-vous à TRUCKMI pour consulter les détails.</p>
<p>L'équipe TRUCKMI</p>`,
    });
  }

  // Réservation refusée → notifier l'expéditeur
  async notifierRefus(
    destinataireEmail: string,
    destinatairePrenom: string,
    villeDepart: string,
    villeArrivee: string,
  ): Promise<void> {
    await resend.emails.send({
      from: FROM,
      to: destinataireEmail,
      subject: `Votre réservation a été refusée — ${villeDepart} → ${villeArrivee}`,
      html: `<p>Bonjour ${destinatairePrenom},</p>
<p>Votre réservation pour le trajet <strong>${villeDepart} → ${villeArrivee}</strong> a été <strong>refusée</strong> par le transporteur.</p>
<p>Recherchez d'autres trajets disponibles sur TRUCKMI.</p>
<p>L'équipe TRUCKMI</p>`,
    });
  }

  // Réservation annulée → notifier le transporteur
  async notifierAnnulation(
    destinataireEmail: string,
    destinatairePrenom: string,
    expediteurPrenom: string,
    expediteurNom: string,
    villeDepart: string,
    villeArrivee: string,
  ): Promise<void> {
    await resend.emails.send({
      from: FROM,
      to: destinataireEmail,
      subject: `Réservation annulée — ${villeDepart} → ${villeArrivee}`,
      html: `<p>Bonjour ${destinatairePrenom},</p>
<p><strong>${expediteurPrenom} ${expediteurNom}</strong> a annulé sa réservation pour votre trajet <strong>${villeDepart} → ${villeArrivee}</strong>.</p>
<p>La capacité correspondante a été restituée sur votre trajet.</p>
<p>L'équipe TRUCKMI</p>`,
    });
  }

  // Non-conformité — refus transporteur → notifier l'expéditeur
  async notifierNonConformite(
    destinataireEmail: string,
    destinatairePrenom: string,
    villeDepart: string,
    villeArrivee: string,
    motifDetail?: string,
  ): Promise<void> {
    const motifSection = motifDetail
      ? `<p><strong>Motif indiqué :</strong> ${motifDetail}</p>`
      : "";
    await resend.emails.send({
      from: FROM,
      to: destinataireEmail,
      subject: `Votre colis a été refusé — ${villeDepart} → ${villeArrivee}`,
      html: `<p>Bonjour ${destinatairePrenom},</p>
<p>Le transporteur a refusé la prise en charge de votre colis pour le trajet <strong>${villeDepart} → ${villeArrivee}</strong> pour cause de <strong>non-conformité</strong>.</p>
${motifSection}
<p>La réservation a été annulée et la capacité restituée. Vous pouvez rechercher un autre transporteur sur TRUCKMI.</p>
<p>Pour rappel, vous avez accepté les conditions d'expédition lors de votre réservation. Assurez-vous que votre envoi respecte les matières autorisées.</p>
<p>L'équipe TRUCKMI</p>`,
    });
  }

  // Livraison confirmée → notifier le transporteur
  async notifierLivraison(
    destinataireEmail: string,
    destinatairePrenom: string,
    villeDepart: string,
    villeArrivee: string,
  ): Promise<void> {
    await resend.emails.send({
      from: FROM,
      to: destinataireEmail,
      subject: `Livraison confirmée — ${villeDepart} → ${villeArrivee}`,
      html: `<p>Bonjour ${destinatairePrenom},</p>
<p>La livraison du trajet <strong>${villeDepart} → ${villeArrivee}</strong> a été confirmée par l'expéditeur.</p>
<p>L'équipe TRUCKMI</p>`,
    });
  }
}

function formaterDate(date: Date): string {
  return new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short" }).format(date);
}
