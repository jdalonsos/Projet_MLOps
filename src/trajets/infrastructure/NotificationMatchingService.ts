// src/trajets/infrastructure/NotificationMatchingService.ts
// Notification email Resend — matching automatique trajet / demandes OPEN

import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM = "onboarding@resend.dev";

function formaterDate(date: Date): string {
  return new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

export class NotificationMatchingService {
  /**
   * Notifie chaque expéditeur dont la demande est compatible avec le trajet publié.
   * Chaque email est envoyé individuellement (pas de batch Resend en v1).
   */
  async notifierExpediteurs(
    destinataires: Array<{ expediteurEmail: string; expediteurPrenom: string }>,
    trajet: { villeDepart: string; villeArrivee: string; date: Date; prixEuros: number },
  ): Promise<void> {
    if (destinataires.length === 0) return;

    const dateFormatee = formaterDate(trajet.date);

    await Promise.allSettled(
      destinataires.map(({ expediteurEmail, expediteurPrenom }) =>
        resend.emails.send({
          from: FROM,
          to: expediteurEmail,
          subject: `Nouveau trajet disponible : ${trajet.villeDepart} → ${trajet.villeArrivee}`,
          html: `<p>Bonjour ${expediteurPrenom},</p>
<p>Un nouveau trajet compatible avec votre demande vient d'être publié sur TRUCKMI :</p>
<ul>
  <li><strong>Trajet :</strong> ${trajet.villeDepart} → ${trajet.villeArrivee}</li>
  <li><strong>Date :</strong> ${dateFormatee}</li>
  <li><strong>Prix :</strong> ${trajet.prixEuros} €</li>
</ul>
<p>Connectez-vous à TRUCKMI pour réserver ce trajet avant qu'il ne soit complet.</p>
<p>L'équipe TRUCKMI</p>`,
        }),
      ),
    );
  }
}
