// src/trajets/domain/PrixCalculateur.ts
// Fonctions pures de calcul de prix — aucune dépendance technique

/**
 * calculerPrixIndicatif — retourne le prix coffre plein d'un trajet.
 * Le prixEuros du trajet représente déjà le prix pour occuper l'intégralité
 * de la capacité disponible — pas de transformation nécessaire.
 */
export function calculerPrixIndicatif(prixEuros: number): number {
  return prixEuros;
}

/**
 * calculerPrixReservation — prix proportionnel à la part de capacité réservée.
 *
 * Formule : prixEuros × max(ratioKg, ratioM3)
 *
 * Le ratio retenu est le maximum entre poids et volume afin d'éviter de
 * sous-facturer les colis encombrants mais légers (ex : polystyrène).
 * Si volumeM3Reserve n'est pas fourni, le calcul porte uniquement sur le poids.
 */
export function calculerPrixReservation(
  prixEuros: number,
  capaciteKgTotale: number,
  capaciteM3Totale: number,
  poidsKgReserve: number,
  volumeM3Reserve?: number,
): { prixEuros: number; baseCalcul: string } {
  const ratioKg = poidsKgReserve / capaciteKgTotale;

  let ratio: number;
  let baseCalcul: string;

  if (volumeM3Reserve !== undefined && volumeM3Reserve > 0 && capaciteM3Totale > 0) {
    const ratioM3 = volumeM3Reserve / capaciteM3Totale;
    if (ratioM3 > ratioKg) {
      ratio = ratioM3;
      baseCalcul = `basé sur ${Math.round(ratioM3 * 100)} % du volume`;
    } else {
      ratio = ratioKg;
      baseCalcul = `basé sur ${Math.round(ratioKg * 100)} % du poids`;
    }
  } else {
    ratio = ratioKg;
    baseCalcul = `basé sur ${Math.round(ratioKg * 100)} % du poids`;
  }

  const prix = Math.round(prixEuros * ratio * 100) / 100;
  return { prixEuros: prix, baseCalcul };
}
