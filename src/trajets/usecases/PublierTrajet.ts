// src/trajets/usecases/PublierTrajet.ts
// Commande CQS — un transporteur publie un trajet avec capacité kg/m³

import type { TrajetRepository } from "@/trajets/domain/TrajetRepository";

export interface PublierTrajetCommande {
  adresseDepart: string;
  adresseArrivee: string;
  latDepart?: number;
  lngDepart?: number;
  date: Date;
  capaciteKg: number;
  capaciteM3: number;
  prixEuros: number;
  description?: string;
  vehiculeId: string;
  transporteurId: string;
}

/**
 * Extrait la ville depuis une adresse formatée.
 * Gère les deux formats :
 *  - "12 Rue de Rivoli, 75004 Paris, France" → "Paris"
 *  - "Paris"                                   → "Paris"
 */
function extraireVille(adresse: string): string {
  const segments = adresse.split(",").map((s) => s.trim());
  // Cherche le segment contenant un code postal français (5 chiffres au début)
  for (const seg of segments) {
    const match = seg.match(/^\d{5}\s+(.+)/);
    if (match) return match[1].trim();
  }
  // Fallback : dernier segment non vide et différent de "France"
  return segments.reverse().find((s) => s && s !== "France") ?? adresse;
}

export class PublierTrajet {
  constructor(private readonly trajetRepository: TrajetRepository) {}

  async executer(commande: PublierTrajetCommande): Promise<string> {
    // Règle métier : capacité strictement positive
    if (commande.capaciteKg <= 0 || commande.capaciteM3 <= 0) {
      throw new Error("CAPACITE_INVALIDE");
    }

    // Règle métier : date dans le futur
    if (commande.date <= new Date()) {
      throw new Error("DATE_PASSEE");
    }

    return await this.trajetRepository.sauvegarder({
      villeDepart: extraireVille(commande.adresseDepart),
      villeArrivee: extraireVille(commande.adresseArrivee),
      adresseDepart: commande.adresseDepart,
      adresseArrivee: commande.adresseArrivee,
      latDepart: commande.latDepart,
      lngDepart: commande.lngDepart,
      date: commande.date,
      capaciteKg: commande.capaciteKg,
      capaciteM3: commande.capaciteM3,
      prixEuros: commande.prixEuros,
      description: commande.description,
      vehiculeId: commande.vehiculeId,
      transporteurId: commande.transporteurId,
    });
  }
}
