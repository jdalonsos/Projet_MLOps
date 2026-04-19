// src/messagerie/infrastructure/NotificationMessagerieService.ts
// Notification email Resend — nouveau message reçu dans une conversation

import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM = "onboarding@resend.dev";

export class NotificationMessagerieService {
  async notifierNouveauMessage(params: {
    destinataireEmail: string;
    destinatairePrenom: string;
    auteurPrenom: string;
    auteurNom: string;
    villeDepart: string;
    villeArrivee: string;
    apercu: string;
  }): Promise<void> {
    const { destinataireEmail, destinatairePrenom, auteurPrenom, auteurNom, villeDepart, villeArrivee, apercu } =
      params;
    const extrait = apercu.length > 120 ? `${apercu.slice(0, 120)}…` : apercu;
    await resend.emails.send({
      from: FROM,
      to: destinataireEmail,
      subject: `Nouveau message de ${auteurPrenom} ${auteurNom} — ${villeDepart} → ${villeArrivee}`,
      html: `<p>Bonjour ${destinatairePrenom},</p>
<p><strong>${auteurPrenom} ${auteurNom}</strong> vous a envoyé un message concernant le trajet <strong>${villeDepart} → ${villeArrivee}</strong> :</p>
<blockquote style="border-left:3px solid #f97316;padding:8px 16px;margin:12px 0;color:#475569;">${extrait}</blockquote>
<p>Connectez-vous à TRUCKMI pour répondre.</p>
<p>L'équipe TRUCKMI</p>`,
    });
  }
}
