import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * cn — fusion de classes Tailwind avec résolution des conflits
 * Utilisé par tous les composants shadcn/ui
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * mapCodeErreurVersStatutHTTP — convertit un code d'erreur métier en statut HTTP
 * Utilisé dans les API Routes pour retourner le bon code HTTP
 */
export function mapCodeErreurVersStatutHTTP(code: string): number {
  const mapping: Record<string, number> = {
    CAPACITE_INSUFFISANTE: 422,
    TRAJET_INDISPONIBLE: 422,
    RESERVATION_DEJA_EXISTANTE: 409,
    TRANSITION_STATUT_INVALIDE: 422,
    AVIS_DEJA_SOUMIS: 409,
    RESERVATION_NON_LIVREE: 422,
    ACCES_REFUSE: 403,
    RESSOURCE_INTROUVABLE: 404,
    VEHICULE_REQUIS: 422,
    IMMATRICULATION_DEJA_UTILISEE: 409,
  }
  return mapping[code] ?? 500
}
