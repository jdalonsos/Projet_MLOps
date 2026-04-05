import { ErreurMetier } from '@/src/commun/domain/ErreurMetier'
import type { ResultatUseCase } from '@/src/commun/domain/ResultatUseCase'
import type { DemandeDTO, ReservationDTO } from '@/types'

interface CommandeChangerStatutReservation {
  reservation: ReservationDTO
  demande: DemandeDTO
  statutCible: ReservationDTO['statut']
}

interface ResultatChangementStatut {
  reservation: ReservationDTO
  demande: DemandeDTO
}

const transitionsAutorisees: Record<
  ReservationDTO['statut'],
  ReservationDTO['statut'][]
> = {
  PENDING: ['ACCEPTED', 'REFUSED', 'CANCELLED'],
  ACCEPTED: ['DELIVERED', 'CANCELLED'],
  REFUSED: [],
  CANCELLED: [],
  DELIVERED: [],
}

export class ChangerStatutReservation {
  executer({
    reservation,
    demande,
    statutCible,
  }: CommandeChangerStatutReservation): ResultatUseCase<ResultatChangementStatut> {
    const peutChanger = transitionsAutorisees[reservation.statut].includes(statutCible)

    if (!peutChanger) {
      return {
        succes: false,
        erreur: new ErreurMetier(
          'TRANSITION_STATUT_INVALIDE',
          `Transition interdite: ${reservation.statut} -> ${statutCible}.`
        ),
      }
    }

    const statutDemande =
      statutCible === 'ACCEPTED'
        ? 'MATCHED'
        : statutCible === 'DELIVERED'
          ? 'DONE'
          : 'OPEN'

    return {
      succes: true,
      valeur: {
        reservation: {
          ...reservation,
          statut: statutCible,
        },
        demande: {
          ...demande,
          statut: statutDemande,
        },
      },
    }
  }
}
