export interface OptionChampRecherche {
  id: string
  label: string
  description: string
  filtreId?: string
  pointId?: string
  poidsKg?: number
  selectionnee?: boolean
  volumeM3?: number
}

export interface ChampRechercheExperience {
  id: string
  label: string
  valeur: string
  aide: string
  description: string
  optionSelectionnee: OptionChampRecherche
  options: OptionChampRecherche[]
}

export interface DetailColis {
  label: string
  valeur: string
}

export interface PhotoColis {
  id: string
  titre: string
  legende: string
  description: string
  theme: 'acier' | 'azur' | 'sable'
}

export interface ColisExperience {
  nom: string
  resume: string
  statut: string
  photos: PhotoColis[]
  details: DetailColis[]
}

export interface OptionFiltre {
  id: string
  label: string
  description: string
}

export interface SectionFiltreExperience {
  id: string
  titre: string
  description: string
  options: OptionFiltre[]
}

export interface PointCarte {
  id: string
  label: string
  x: number
  y: number
  type: 'arrivee' | 'depart' | 'hub'
}

export interface RouteCarte {
  offerId: string
  couleur: string
  note: string
  pointIds: string[]
}

export interface CarteExperience {
  points: PointCarte[]
  routes: RouteCarte[]
}

export interface Coordonnees {
  latitude: number
  longitude: number
}

export interface OffreTransport {
  id: string
  transporteur: string
  typeVehicule: string
  note: number
  depart: string
  arrivee: string
  heureDepart: string
  heureArrivee: string
  departCoordonnees: Coordonnees
  arriveeCoordonnees: Coordonnees
  trace: Coordonnees[]
  capaciteKg: number
  volumeM3: number
  prixEuros: number
  delaiMinutes: number
  service: string
  satisfaction: string
  tempsReponseMinutes: number
  avantages: string[]
  optionsOuvertes: string[]
  etapes: string[]
  tags: string[]
}

export interface OffreExperience extends OffreTransport {
  score: number
  recommandee: boolean
  prixAffiche: string
  capaciteAffichee: string
  volumeAffiche: string
  delaiAffiche: string
  tempsReponseAffiche: string
}

export interface ScenarioLogistique {
  recherche: ChampRechercheExperience[]
  colis: ColisExperience
  filtres: SectionFiltreExperience[]
  carte: CarteExperience
  offres: OffreTransport[]
  pointsFort: string[]
}

export interface StatMarketplace {
  label: string
  valeur: string
}

export interface ExperienceMarketplace {
  recherche: ChampRechercheExperience[]
  colis: ColisExperience
  filtres: SectionFiltreExperience[]
  carte: CarteExperience
  offres: OffreExperience[]
  pointsFort: string[]
  selectionParDefaut: string
  stats: StatMarketplace[]
}