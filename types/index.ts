// types/index.ts — Types TypeScript partagés entre les couches de l'application

// ── Rôles et enums ────────────────────────────────────────────────────────────

export type RoleUtilisateur = 'SENDER' | 'CARRIER' | 'BOTH'
export type TypeVehicule = 'CAR' | 'VAN' | 'TRUCK'
export type StatutTrajet = 'OPEN' | 'FULL' | 'DONE' | 'CANCELLED'
export type StatutDemande = 'OPEN' | 'MATCHED' | 'DONE' | 'CANCELLED'
export type StatutReservation = 'PENDING' | 'ACCEPTED' | 'REFUSED' | 'CANCELLED' | 'DELIVERED'

// ── Session utilisateur ───────────────────────────────────────────────────────

export interface SessionUtilisateur {
  id: string
  email: string
  role: RoleUtilisateur
}

// ── DTOs partagés ─────────────────────────────────────────────────────────────

export interface UtilisateurDTO {
  id: string
  email: string
  prenom: string
  nom: string
  role: RoleUtilisateur
  createdAt: Date
}

export interface VehiculeDTO {
  id: string
  transporteurId: string
  type: TypeVehicule
  marque: string
  modele: string
  immatriculation: string
  createdAt: Date
}

export interface TrajetDTO {
  id: string
  carrierId: string
  vehiculeId: string
  villeDepart: string
  villeArrivee: string
  dateTrajet: Date
  capaciteKg: number
  capaciteM3: number
  disponibleKg: number
  disponibleM3: number
  prixIndicatif: number
  statut: StatutTrajet
  description?: string
  createdAt: Date
}

export interface DemandeDTO {
  id: string
  senderId: string
  villeDepart: string
  villeArrivee: string
  dateSouhaitee: Date
  poidsKg: number
  volumeM3: number
  typeMarchandise: string
  description?: string
  statut: StatutDemande
  createdAt: Date
}

export interface ReservationDTO {
  id: string
  trajetId: string
  demandeId: string
  expediteurId: string
  poidsKg: number
  volumeM3: number
  statut: StatutReservation
  createdAt: Date
}

export interface MessageDTO {
  id: string
  reservationId: string
  senderId: string
  contenu: string
  createdAt: Date
}

export interface AvisDTO {
  id: string
  reservationId: string
  auteurId: string
  destinataireId: string
  note: number
  commentaire: string
  createdAt: Date
}

export interface ProfilPublicDTO {
  id: string
  prenom: string
  nom: string
  role: RoleUtilisateur
  noteMoyenne: number | null
  nombreAvis: number
  vehicules: VehiculeDTO[]
  createdAt: Date
}
