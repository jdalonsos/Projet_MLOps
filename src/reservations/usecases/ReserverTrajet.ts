import { ErreurMetier } from '@/src/commun/domain/ErreurMetier'
import type { ResultatUseCase } from '@/src/commun/domain/ResultatUseCase'
import type { DemandeDTO, ReservationDTO, TrajetDTO } from '@/types'

interface CommandeReserverTrajet {
  trajet: TrajetDTO
  demande: DemandeDTO
  reservationsExistantes: ReservationDTO[]
}

interface ResultatReservation {
  reservation: ReservationDTO
  trajetMisAJour: TrajetDTO
}

export class ReserverTrajet {
  executer({
    trajet,
    demande,
    reservationsExistantes,
  }: CommandeReserverTrajet): ResultatUseCase<ResultatReservation> {
    const reservationExiste = reservationsExistantes.some(
      (reservation) =>
        reservation.trajetId === trajet.id && reservation.demandeId === demande.id
    )

    if (reservationExiste) {
      return {
        succes: false,
        erreur: new ErreurMetier(
          'RESERVATION_DEJA_EXISTANTE',
          'Une réservation existe déjà pour ce trajet et cette demande.'
        ),
      }
    }

    if (trajet.statut !== 'OPEN') {
      return {
        succes: false,
        erreur: new ErreurMetier(
          'TRAJET_INDISPONIBLE',
          'Le trajet sélectionné n’est plus disponible.'
        ),
      }
    }

    if (trajet.disponibleKg < demande.poidsKg || trajet.disponibleM3 < demande.volumeM3) {
      return {
        succes: false,
        erreur: new ErreurMetier(
          'CAPACITE_INSUFFISANTE',
          'La capacité restante du trajet est insuffisante.'
        ),
      }
    }

    const disponibleKg = Number((trajet.disponibleKg - demande.poidsKg).toFixed(2))
    const disponibleM3 = Number((trajet.disponibleM3 - demande.volumeM3).toFixed(2))

    return {
      succes: true,
      valeur: {
        reservation: {
          id: `${trajet.id}-${demande.id}`,
          trajetId: trajet.id,
          demandeId: demande.id,
          expediteurId: demande.senderId,
          poidsKg: demande.poidsKg,
          volumeM3: demande.volumeM3,
          statut: 'PENDING',
          createdAt: new Date('2026-03-26T10:30:00.000Z'),
        },
        trajetMisAJour: {
          ...trajet,
          disponibleKg,
          disponibleM3,
          statut: disponibleKg === 0 || disponibleM3 === 0 ? 'FULL' : trajet.statut,
        },
      },
    }
  }
}
