import { ErreurMetier } from '@/src/commun/domain/ErreurMetier'
import type { ResultatUseCase } from '@/src/commun/domain/ResultatUseCase'
import type { AvisDTO, ReservationDTO } from '@/types'

interface CommandeSoumettreAvis {
  reservation: ReservationDTO
  auteurId: string
  destinataireId: string
  note: number
  commentaire: string
  avisExistants: AvisDTO[]
}

export class SoumettreAvis {
  executer({
    reservation,
    auteurId,
    destinataireId,
    note,
    commentaire,
    avisExistants,
  }: CommandeSoumettreAvis): ResultatUseCase<AvisDTO> {
    if (reservation.statut !== 'DELIVERED') {
      return {
        succes: false,
        erreur: new ErreurMetier(
          'RESERVATION_NON_LIVREE',
          'Un avis ne peut être publié qu’après une livraison terminée.'
        ),
      }
    }

    const avisExiste = avisExistants.some(
      (avis) => avis.reservationId === reservation.id && avis.auteurId === auteurId
    )

    if (avisExiste) {
      return {
        succes: false,
        erreur: new ErreurMetier(
          'AVIS_DEJA_SOUMIS',
          'Cet utilisateur a déjà déposé un avis pour cette réservation.'
        ),
      }
    }

    return {
      succes: true,
      valeur: {
        id: `${reservation.id}-${auteurId}`,
        reservationId: reservation.id,
        auteurId,
        destinataireId,
        note,
        commentaire,
        createdAt: new Date('2026-03-26T14:00:00.000Z'),
      },
    }
  }
}
