import { SoumettreAvis } from '@/src/avis/usecases/SoumettreAvis'
import { ChangerStatutReservation } from '@/src/reservations/usecases/ChangerStatutReservation'
import { ReserverTrajet } from '@/src/reservations/usecases/ReserverTrajet'
import { RechercherTrajetsCompatibles } from '@/src/trajets/usecases/RechercherTrajetsCompatibles'
import type {
  AvisDTO,
  DemandeDTO,
  ReservationDTO,
  TrajetDTO,
  UtilisateurDTO,
  VehiculeDTO,
} from '@/types'

export const utilisateursDemo: UtilisateurDTO[] = [
  {
    id: 'usr-emilie',
    email: 'emilie@truckmi.fr',
    prenom: 'Emilie',
    nom: 'Martin',
    role: 'SENDER',
    createdAt: new Date('2026-03-20T08:30:00.000Z'),
  },
  {
    id: 'usr-karim',
    email: 'karim@truckmi.fr',
    prenom: 'Karim',
    nom: 'Benali',
    role: 'CARRIER',
    createdAt: new Date('2026-03-18T09:15:00.000Z'),
  },
  {
    id: 'usr-claire',
    email: 'claire@truckmi.fr',
    prenom: 'Claire',
    nom: 'Renard',
    role: 'BOTH',
    createdAt: new Date('2026-03-16T16:45:00.000Z'),
  },
]

export const vehiculesDemo: VehiculeDTO[] = [
  {
    id: 'veh-van-1',
    transporteurId: 'usr-karim',
    type: 'VAN',
    marque: 'Renault',
    modele: 'Master',
    immatriculation: 'AB-123-CD',
    createdAt: new Date('2026-03-20T08:45:00.000Z'),
  },
]

export const trajetsDemo: TrajetDTO[] = [
  {
    id: 'trip-lille-lyon',
    carrierId: 'usr-karim',
    vehiculeId: 'veh-van-1',
    villeDepart: 'Lille',
    villeArrivee: 'Lyon',
    dateTrajet: new Date('2026-03-28T06:30:00.000Z'),
    capaciteKg: 900,
    capaciteM3: 10,
    disponibleKg: 900,
    disponibleM3: 10,
    prixIndicatif: 180,
    statut: 'OPEN',
    description: 'Trajet direct avec passage logistique à Reims.',
    createdAt: new Date('2026-03-25T07:00:00.000Z'),
  },
  {
    id: 'trip-lille-marseille',
    carrierId: 'usr-claire',
    vehiculeId: 'veh-van-1',
    villeDepart: 'Lille',
    villeArrivee: 'Marseille',
    dateTrajet: new Date('2026-03-29T07:30:00.000Z'),
    capaciteKg: 700,
    capaciteM3: 8,
    disponibleKg: 300,
    disponibleM3: 4,
    prixIndicatif: 240,
    statut: 'OPEN',
    description: 'Itinéraire longue distance pour lots non fragiles.',
    createdAt: new Date('2026-03-25T07:30:00.000Z'),
  },
  {
    id: 'trip-bordeaux-lyon',
    carrierId: 'usr-karim',
    vehiculeId: 'veh-van-1',
    villeDepart: 'Bordeaux',
    villeArrivee: 'Lyon',
    dateTrajet: new Date('2026-03-28T12:00:00.000Z'),
    capaciteKg: 600,
    capaciteM3: 6,
    disponibleKg: 600,
    disponibleM3: 6,
    prixIndicatif: 160,
    statut: 'OPEN',
    description: 'Trajet régional mutualisé.',
    createdAt: new Date('2026-03-24T15:00:00.000Z'),
  },
]

export const demandesDemo: DemandeDTO[] = [
  {
    id: 'req-emilie-1',
    senderId: 'usr-emilie',
    villeDepart: 'Lille',
    villeArrivee: 'Lyon',
    dateSouhaitee: new Date('2026-03-28T08:00:00.000Z'),
    poidsKg: 280,
    volumeM3: 3.2,
    typeMarchandise: 'Mobilier emballé',
    description: 'Petit lot de meubles démontés et sécurisés sur palette.',
    statut: 'OPEN',
    createdAt: new Date('2026-03-26T08:00:00.000Z'),
  },
]

export const reservationsDemo: ReservationDTO[] = []
export const avisDemo: AvisDTO[] = []

export function construireVueAccueil() {
  const recherche = new RechercherTrajetsCompatibles().executer({
    demande: demandesDemo[0],
    trajets: trajetsDemo,
  })

  const reservationResultat = new ReserverTrajet().executer({
    trajet: trajetsDemo[0],
    demande: demandesDemo[0],
    reservationsExistantes: reservationsDemo,
  })

  const changementStatut = reservationResultat.succes
    ? new ChangerStatutReservation().executer({
        reservation: reservationResultat.valeur.reservation,
        demande: demandesDemo[0],
        statutCible: 'ACCEPTED',
      })
    : null

  const livraison = changementStatut?.succes
    ? new ChangerStatutReservation().executer({
        reservation: changementStatut.valeur.reservation,
        demande: changementStatut.valeur.demande,
        statutCible: 'DELIVERED',
      })
    : null

  const avis = livraison?.succes
    ? new SoumettreAvis().executer({
        reservation: livraison.valeur.reservation,
        auteurId: demandesDemo[0].senderId,
        destinataireId: trajetsDemo[0].carrierId,
        note: 5,
        commentaire: 'Transport ponctuel, échange fluide et livraison conforme.',
        avisExistants: avisDemo,
      })
    : null

  return {
    indicateurs: [
      { libelle: 'Utilisateurs de démonstration', valeur: utilisateursDemo.length },
      { libelle: 'Trajets publiés', valeur: trajetsDemo.length },
      { libelle: 'Demandes actives', valeur: demandesDemo.length },
      { libelle: 'Matches pertinents', valeur: recherche.length },
    ],
    utilisateurs: utilisateursDemo,
    vehicules: vehiculesDemo,
    trajets: trajetsDemo,
    demandes: demandesDemo,
    recherche,
    reservationResultat,
    changementStatut,
    livraison,
    avis,
  }
}
