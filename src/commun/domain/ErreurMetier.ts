export type CodeErreurMetier =
  | 'CAPACITE_INSUFFISANTE'
  | 'TRAJET_INDISPONIBLE'
  | 'RESERVATION_DEJA_EXISTANTE'
  | 'TRANSITION_STATUT_INVALIDE'
  | 'AVIS_DEJA_SOUMIS'
  | 'RESERVATION_NON_LIVREE'
  | 'ACCES_REFUSE'
  | 'RESSOURCE_INTROUVABLE'
  | 'VEHICULE_REQUIS'
  | 'IMMATRICULATION_DEJA_UTILISEE'

export class ErreurMetier extends Error {
  constructor(
    public readonly code: CodeErreurMetier,
    message?: string
  ) {
    super(message ?? code)
    this.name = 'ErreurMetier'
  }
}
