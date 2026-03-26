import { z } from 'zod'

export const schemaInscription = z.object({
  email: z.string().email(),
  motDePasse: z.string().min(8),
  prenom: z.string().min(1),
  nom: z.string().min(1),
  role: z.enum(['SENDER', 'CARRIER', 'BOTH']),
})

export const schemaCreerDemande = z.object({
  villeDepart: z.string().min(2),
  villeArrivee: z.string().min(2),
  dateSouhaitee: z.coerce.date(),
  poidsKg: z.number().positive(),
  volumeM3: z.number().positive(),
  typeMarchandise: z.string().min(2),
  description: z.string().optional(),
})

export const schemaCreerTrajet = z.object({
  vehiculeId: z.string().uuid(),
  villeDepart: z.string().min(2),
  villeArrivee: z.string().min(2),
  dateTrajet: z.coerce.date(),
  capaciteKg: z.number().positive(),
  capaciteM3: z.number().positive(),
  prixIndicatif: z.number().positive(),
  description: z.string().optional(),
})

export const schemaRechercherTrajets = z.object({
  villeDepart: z.string().min(2),
  villeArrivee: z.string().min(2),
  date: z.coerce.date().optional(),
  capaciteMinKg: z.number().positive().optional(),
  capaciteMinM3: z.number().positive().optional(),
  prixMax: z.number().positive().optional(),
})

export const schemaCreerReservation = z.object({
  trajetId: z.string().uuid(),
  demandeId: z.string().uuid(),
  poidsKg: z.number().positive(),
  volumeM3: z.number().positive(),
})

export const schemaChangerStatut = z.object({
  statut: z.enum(['ACCEPTED', 'REFUSED', 'DELIVERED', 'CANCELLED']),
})

export const schemaEnvoyerMessage = z.object({
  reservationId: z.string().uuid(),
  contenu: z.string().min(1).refine((val) => val.trim().length > 0, {
    message: 'Le message ne peut pas être vide',
  }),
})

export const schemaSoumettreAvis = z.object({
  reservationId: z.string().uuid(),
  destinataireId: z.string().uuid(),
  note: z.number().int().min(1).max(5),
  commentaire: z.string().min(1),
})

export const schemaAjouterVehicule = z.object({
  type: z.enum(['CAR', 'VAN', 'TRUCK']),
  marque: z.string().min(1),
  modele: z.string().min(1),
  immatriculation: z.string().min(2),
})
