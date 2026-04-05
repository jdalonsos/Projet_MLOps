import type { DemandeDTO, TrajetDTO } from '@/types'

export interface TrajetCompatible {
  trajet: TrajetDTO
  score: number
  raisons: string[]
}

interface CommandeRechercherTrajetsCompatibles {
  demande: DemandeDTO
  trajets: TrajetDTO[]
}

function normaliserValeur(valeur: string): string {
  return valeur
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

function calculerEcartJours(dateA: Date, dateB: Date): number {
  const millisecondesParJour = 1000 * 60 * 60 * 24
  return Math.round(Math.abs(dateA.getTime() - dateB.getTime()) / millisecondesParJour)
}

export class RechercherTrajetsCompatibles {
  executer({
    demande,
    trajets,
  }: CommandeRechercherTrajetsCompatibles): TrajetCompatible[] {
    const villeDepart = normaliserValeur(demande.villeDepart)
    const villeArrivee = normaliserValeur(demande.villeArrivee)

    return trajets
      .filter((trajet) => trajet.statut === 'OPEN')
      .map((trajet) => {
        const raisons: string[] = []
        let score = 0

        if (normaliserValeur(trajet.villeDepart) === villeDepart) {
          score += 40
          raisons.push('Départ identique')
        }

        if (normaliserValeur(trajet.villeArrivee) === villeArrivee) {
          score += 40
          raisons.push('Arrivée identique')
        }

        if (trajet.disponibleKg >= demande.poidsKg) {
          score += 10
          raisons.push('Capacité poids suffisante')
        }

        if (trajet.disponibleM3 >= demande.volumeM3) {
          score += 10
          raisons.push('Capacité volume suffisante')
        }

        const ecartJours = calculerEcartJours(trajet.dateTrajet, demande.dateSouhaitee)
        if (ecartJours <= 3) {
          score += Math.max(0, 15 - ecartJours * 5)
          raisons.push(`Date compatible à ${ecartJours} jour(s)`)
        }

        if (trajet.prixIndicatif <= 250) {
          score += 5
          raisons.push('Prix indicatif compétitif')
        }

        return { trajet, score, raisons }
      })
      .filter((resultat) => resultat.score >= 100)
      .sort((gauche, droite) => droite.score - gauche.score)
  }
}
