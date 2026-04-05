import type { ILogistiqueRepository } from '@/src/logistique/domain/ILogistiqueRepository'
import type {
  ExperienceMarketplace,
  OffreExperience,
  OffreTransport,
  StatMarketplace,
} from '@/src/logistique/domain/modeles'

function formatterPrix(prixEuros: number) {
  return new Intl.NumberFormat('fr-FR', {
    currency: 'EUR',
    maximumFractionDigits: 0,
    style: 'currency',
  }).format(prixEuros)
}

function formatterDuree(minutes: number) {
  const heures = Math.floor(minutes / 60)
  const minutesRestantes = minutes % 60

  if (minutesRestantes === 0) {
    return `${heures} h`
  }

  return `${heures} h ${minutesRestantes.toString().padStart(2, '0')}`
}

function calculerScore(offre: OffreTransport) {
  const bonusCapacite = Math.min(Math.round(offre.capaciteKg / 80), 18)
  const bonusVolume = Math.min(Math.round(offre.volumeM3 * 2), 10)
  const bonusService = offre.tags.includes('express')
    ? 18
    : offre.tags.includes('hayon')
      ? 14
      : 8
  const bonusDirect = offre.tags.includes('direct') ? 10 : 0
  const penalitePrix = Math.round(offre.prixEuros / 6)
  const penaliteDelai = Math.round(offre.delaiMinutes / 18)
  const penaliteReponse = offre.tempsReponseMinutes * 2

  return 100 + bonusCapacite + bonusVolume + bonusService + bonusDirect - penalitePrix - penaliteDelai - penaliteReponse
}

function construireStats(offres: OffreExperience[]): StatMarketplace[] {
  const moinsCher = [...offres].sort((gauche, droite) => gauche.prixEuros - droite.prixEuros)[0]
  const plusRapide = [...offres].sort((gauche, droite) => gauche.delaiMinutes - droite.delaiMinutes)[0]
  const plusCapacitaire = [...offres].sort((gauche, droite) => droite.capaciteKg - gauche.capaciteKg)[0]

  return [
    { label: 'offres visibles immediatement sur cette destination', valeur: String(offres.length) },
    { label: 'meilleur tarif constate dans la demo', valeur: moinsCher.prixAffiche },
    { label: 'meilleure capacite disponible actuellement', valeur: plusCapacitaire.capaciteAffichee },
    { label: 'itineraire le plus rapide aujourd hui', valeur: plusRapide.delaiAffiche },
  ]
}

export class ConstruireExperienceMarketplace {
  constructor(private readonly repository: ILogistiqueRepository) {}

  async executer(): Promise<ExperienceMarketplace> {
    const scenario = await this.repository.chargerScenario()

    const offres = scenario.offres
      .map<OffreExperience>((offre) => ({
        ...offre,
        score: calculerScore(offre),
        recommandee: false,
        prixAffiche: formatterPrix(offre.prixEuros),
        capaciteAffichee: `${offre.capaciteKg} kg`,
        volumeAffiche: `${offre.volumeM3} m3`,
        delaiAffiche: formatterDuree(offre.delaiMinutes),
        tempsReponseAffiche: `${offre.tempsReponseMinutes} min`,
      }))
      .sort((gauche, droite) => droite.score - gauche.score)

    const premiereOffre = offres[0]
    const offresAvecRecommendation = offres.map((offre) => ({
      ...offre,
      recommandee: offre.id === premiereOffre.id,
    }))

    return {
      carte: scenario.carte,
      colis: scenario.colis,
      filtres: scenario.filtres,
      offres: offresAvecRecommendation,
      pointsFort: scenario.pointsFort,
      recherche: scenario.recherche,
      selectionParDefaut: premiereOffre.id,
      stats: construireStats(offresAvecRecommendation),
    }
  }
}
