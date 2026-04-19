// src/utilisateurs/usecases/ObtenirStatistiquesParrainage.ts
// Requête CQS : retourne (et génère si absent) le code de parrainage + le nombre de filleuls

import type { StatistiquesParrainage } from "@/utilisateurs/domain/Utilisateur";
import type { UtilisateurRepository } from "@/utilisateurs/domain/UtilisateurRepository";

const CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sans caractères ambigus (0/O, 1/I)

function genererCode(): string {
  let code = "TM-";
  for (let i = 0; i < 6; i++) {
    code += CHARS[Math.floor(Math.random() * CHARS.length)];
  }
  return code;
}

export interface ObtenirStatistiquesParrainageRequete {
  utilisateurId: string;
  siteUrl: string; // NEXT_PUBLIC_SITE_URL — injecté depuis la route API
}

export class ObtenirStatistiquesParrainage {
  constructor(private readonly utilisateurRepository: UtilisateurRepository) {}

  async executer(requete: ObtenirStatistiquesParrainageRequete): Promise<StatistiquesParrainage> {
    let code = await this.utilisateurRepository.trouverReferralCode(requete.utilisateurId);

    if (!code) {
      code = genererCode();
      await this.utilisateurRepository.sauvegarderReferralCode(requete.utilisateurId, code);
    }

    const nombreFilleuls = await this.utilisateurRepository.compterFilleuls(code);

    return {
      code,
      lienParrainage: `${requete.siteUrl}/inscription?ref=${code}`,
      nombreFilleuls,
    };
  }
}
