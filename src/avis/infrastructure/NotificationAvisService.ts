// src/avis/infrastructure/NotificationAvisService.ts
// Notification email Resend — avis reçu par un utilisateur

import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM = "onboarding@resend.dev";

const ETOILES = ["", "★☆☆☆☆", "★★☆☆☆", "★★★☆☆", "★★★★☆", "★★★★★"] as const;

export class NotificationAvisService {
  async notifierNouvelAvis(params: {
    cibleEmail: string;
    ciblePrenom: string;
    auteurPrenom: string;
    auteurNom: string;
    note: number;
    villeDepart: string;
    villeArrivee: string;
  }): Promise<void> {
    const { cibleEmail, ciblePrenom, auteurPrenom, auteurNom, note, villeDepart, villeArrivee } =
      params;
    const etoiles = ETOILES[note] ?? `${note}/5`;
    await resend.emails.send({
      from: FROM,
      to: cibleEmail,
      subject: `Vous avez reçu un avis ${etoiles} — ${villeDepart} → ${villeArrivee}`,
      html: `<p>Bonjour ${ciblePrenom},</p>
<p><strong>${auteurPrenom} ${auteurNom}</strong> vous a laissé un avis suite au trajet <strong>${villeDepart} → ${villeArrivee}</strong> :</p>
<p style="font-size:1.5rem;letter-spacing:2px;">${etoiles}</p>
<p>Connectez-vous à TRUCKMI pour consulter votre profil et l'avis complet.</p>
<p>L'équipe TRUCKMI</p>`,
    });
  }
}
