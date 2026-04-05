import { describe, expect, it } from 'vitest'
import { demandesDemo, reservationsDemo, trajetsDemo } from '@/lib/demo'
import { SoumettreAvis } from '@/src/avis/usecases/SoumettreAvis'
import { ChangerStatutReservation } from '@/src/reservations/usecases/ChangerStatutReservation'
import { ReserverTrajet } from '@/src/reservations/usecases/ReserverTrajet'
import { RechercherTrajetsCompatibles } from '@/src/trajets/usecases/RechercherTrajetsCompatibles'

describe('Use cases TRUCKMI', () => {
  it('retourne les trajets compatibles triés par score', () => {
    const resultats = new RechercherTrajetsCompatibles().executer({
      demande: demandesDemo[0],
      trajets: trajetsDemo,
    })

    expect(resultats).toHaveLength(1)
    expect(resultats[0].trajet.id).toBe('trip-lille-lyon')
    expect(resultats[0].score).toBeGreaterThanOrEqual(100)
  })

  it('crée une réservation et réduit la capacité disponible', () => {
    const resultat = new ReserverTrajet().executer({
      trajet: trajetsDemo[0],
      demande: demandesDemo[0],
      reservationsExistantes: reservationsDemo,
    })

    expect(resultat.succes).toBe(true)
    if (!resultat.succes) {
      return
    }

    expect(resultat.valeur.reservation.statut).toBe('PENDING')
    expect(resultat.valeur.trajetMisAJour.disponibleKg).toBe(620)
    expect(resultat.valeur.trajetMisAJour.disponibleM3).toBe(6.8)
  })

  it('autorise un avis uniquement après livraison', () => {
    const reservation = new ReserverTrajet().executer({
      trajet: trajetsDemo[0],
      demande: demandesDemo[0],
      reservationsExistantes: reservationsDemo,
    })

    expect(reservation.succes).toBe(true)
    if (!reservation.succes) {
      return
    }

    const acceptee = new ChangerStatutReservation().executer({
      reservation: reservation.valeur.reservation,
      demande: demandesDemo[0],
      statutCible: 'ACCEPTED',
    })

    expect(acceptee.succes).toBe(true)
    if (!acceptee.succes) {
      return
    }

    const livree = new ChangerStatutReservation().executer({
      reservation: acceptee.valeur.reservation,
      demande: acceptee.valeur.demande,
      statutCible: 'DELIVERED',
    })

    expect(livree.succes).toBe(true)
    if (!livree.succes) {
      return
    }

    const avis = new SoumettreAvis().executer({
      reservation: livree.valeur.reservation,
      auteurId: demandesDemo[0].senderId,
      destinataireId: trajetsDemo[0].carrierId,
      note: 5,
      commentaire: 'Service impeccable.',
      avisExistants: [],
    })

    expect(avis.succes).toBe(true)
  })
})
