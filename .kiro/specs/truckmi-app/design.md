# Document de Design — TRUCKMI

## Vue d'ensemble

TRUCKMI est une marketplace de transport collaboratif à deux faces : des expéditeurs publient
des demandes de transport, des transporteurs publient des trajets disponibles. La plateforme
les met en relation via un système de réservation avec workflow de statuts, messagerie intégrée,
avis après livraison et notifications email.

L'architecture suit la Clean Architecture orientée use cases, organisée par contexte métier.
Chaque contexte est autonome et expose ses comportements via des use cases avec une seule
méthode publique `executer()`. Le domaine ne dépend jamais de l'infrastructure.


## Architecture

### Architecture high-level

```mermaid
graph TB
    subgraph "Couche Présentation (Next.js App Router)"
        UI["Pages & Composants React\n(Server Components + Client Components)"]
        API["API Routes\napp/api/..."]
    end

    subgraph "Couche Application (par contexte métier)"
        APP_EXP["expeditions/application\nDTO, mappers, contrôleurs"]
        APP_TRJ["trajets/application"]
        APP_RES["reservations/application"]
        APP_MSG["messagerie/application"]
        APP_AVI["avis/application"]
        APP_USR["utilisateurs/application"]
    end

    subgraph "Couche Use Cases"
        UC_EXP["expeditions/usecases\nPublierDemande, AnnulerDemande\nListerDemandes"]
        UC_TRJ["trajets/usecases\nPublierTrajet, AnnulerTrajet\nRechercherTrajets, ListerTrajets"]
        UC_RES["reservations/usecases\nCreerReservation, AccepterReservation\nRefuserReservation, LivrerReservation\nAnnulerReservation"]
        UC_MSG["messagerie/usecases\nEnvoyerMessage, ListerMessages"]
        UC_AVI["avis/usecases\nSoumettreAvis, ListerAvis"]
        UC_USR["utilisateurs/usecases\nInscrireUtilisateur, ConnecterUtilisateur\nMettreAJourProfil, AjouterVehicule"]
    end

    subgraph "Couche Domaine"
        DOM["Entités, Value Objects\nRègles métier, Contrats (interfaces)"]
    end

    subgraph "Couche Infrastructure"
        PRISMA["Prisma (PostgreSQL)\nRepositories"]
        SUPABASE["Supabase Auth"]
        RESEND["Resend (emails)"]
    end

    UI --> APP_EXP & APP_TRJ & APP_RES & APP_MSG & APP_AVI & APP_USR
    API --> APP_EXP & APP_TRJ & APP_RES & APP_MSG & APP_AVI & APP_USR
    APP_EXP --> UC_EXP
    APP_TRJ --> UC_TRJ
    APP_RES --> UC_RES
    APP_MSG --> UC_MSG
    APP_AVI --> UC_AVI
    APP_USR --> UC_USR
    UC_EXP & UC_TRJ & UC_RES & UC_MSG & UC_AVI & UC_USR --> DOM
    DOM --> PRISMA & SUPABASE & RESEND
```


### Flux de données — Réservation (cas nominal)

```mermaid
sequenceDiagram
    actor Expéditeur
    participant UI as Page React
    participant API as POST /api/reservations
    participant UC as CreerReservation (use case)
    participant Repo as ReservationRepository
    participant DB as PostgreSQL (Prisma)
    participant Email as Resend

    Expéditeur->>UI: Clique "Réserver" sur un trajet
    UI->>API: POST { trajetId, demandeId, poidsKg, volumeM3 }
    API->>API: Valider session Supabase Auth
    API->>API: Valider corps (Zod)
    API->>UC: executer(commande)
    UC->>Repo: trouverTrajetParId(trajetId)
    Repo->>DB: SELECT trip WHERE id = trajetId
    DB-->>Repo: Trip
    UC->>UC: Vérifier capacité disponible
    UC->>UC: Vérifier statut OPEN du trajet
    UC->>UC: Vérifier absence de doublon
    UC->>Repo: creerReservation(reservation)
    Repo->>DB: INSERT booking (statut PENDING)
    DB-->>Repo: Booking créée
    UC->>Email: notifierNouvelleReservation(transporteur)
    Email-->>UC: OK (ou erreur loggée)
    UC-->>API: ReservationCreeDTO
    API-->>UI: 201 { reservation }
    UI-->>Expéditeur: Confirmation affichée
```


### Workflow de statuts

```mermaid
stateDiagram-v2
    direction LR

    state "Réservation (Booking)" as B {
        [*] --> PENDING : Création
        PENDING --> ACCEPTED : Transporteur accepte
        PENDING --> REFUSED : Transporteur refuse
        PENDING --> CANCELLED : Expéditeur annule
        ACCEPTED --> DELIVERED : Transporteur livre
        ACCEPTED --> CANCELLED : Expéditeur annule
        DELIVERED --> [*]
        REFUSED --> [*]
        CANCELLED --> [*]
    }

    state "Demande (ShipmentRequest)" as D {
        [*] --> OPEN_D : Création
        OPEN_D --> MATCHED : Booking → ACCEPTED
        MATCHED --> DONE : Booking → DELIVERED
        OPEN_D --> CANCELLED_D : Expéditeur annule
        MATCHED --> CANCELLED_D : Booking → CANCELLED
    }

    state "Trajet (Trip)" as T {
        [*] --> OPEN_T : Création
        OPEN_T --> FULL : Capacité épuisée
        FULL --> OPEN_T : Booking annulée (capacité libérée)
        OPEN_T --> DONE_T : Toutes bookings DELIVERED
        OPEN_T --> CANCELLED_T : Transporteur annule
    }
```


## Composants et Interfaces

### Structure des fichiers du projet

```
.
├── src/
│   ├── expeditions/
│   │   ├── application/
│   │   │   ├── PublierDemandeControleur.ts
│   │   │   ├── AnnulerDemandeControleur.ts
│   │   │   ├── ListerDemandesControleur.ts
│   │   │   └── dto/
│   │   │       ├── CreerDemandeDTO.ts
│   │   │       └── DemandeDTO.ts
│   │   ├── usecases/
│   │   │   ├── PublierDemande.ts
│   │   │   ├── AnnulerDemande.ts
│   │   │   └── ListerDemandesExpéditeur.ts
│   │   ├── domain/
│   │   │   ├── Demande.ts
│   │   │   ├── StatutDemande.ts
│   │   │   └── IDemandeRepository.ts
│   │   └── infrastructure/
│   │       └── PrismaDemandeRepository.ts
│   │
│   ├── trajets/
│   │   ├── application/
│   │   │   ├── PublierTrajetControleur.ts
│   │   │   ├── RechercherTrajetsControleur.ts
│   │   │   └── dto/
│   │   │       ├── CreerTrajetDTO.ts
│   │   │       ├── RechercherTrajetsDTO.ts
│   │   │       └── TrajetDTO.ts
│   │   ├── usecases/
│   │   │   ├── PublierTrajet.ts
│   │   │   ├── AnnulerTrajet.ts
│   │   │   ├── RechercherTrajets.ts
│   │   │   └── ListerTrajetsTransporteur.ts
│   │   ├── domain/
│   │   │   ├── Trajet.ts
│   │   │   ├── StatutTrajet.ts
│   │   │   └── ITrajetRepository.ts
│   │   └── infrastructure/
│   │       └── PrismaTrajetRepository.ts
│   │
│   ├── reservations/
│   │   ├── application/
│   │   │   ├── CreerReservationControleur.ts
│   │   │   ├── ChangerStatutReservationControleur.ts
│   │   │   └── dto/
│   │   │       ├── CreerReservationDTO.ts
│   │   │       └── ReservationDTO.ts
│   │   ├── usecases/
│   │   │   ├── CreerReservation.ts
│   │   │   ├── AccepterReservation.ts
│   │   │   ├── RefuserReservation.ts
│   │   │   ├── LivrerReservation.ts
│   │   │   └── AnnulerReservation.ts
│   │   ├── domain/
│   │   │   ├── Reservation.ts
│   │   │   ├── StatutReservation.ts
│   │   │   ├── TransitionStatut.ts
│   │   │   └── IReservationRepository.ts
│   │   └── infrastructure/
│   │       └── PrismaReservationRepository.ts
│   │
│   ├── messagerie/
│   │   ├── application/
│   │   │   ├── EnvoyerMessageControleur.ts
│   │   │   ├── ListerMessagesControleur.ts
│   │   │   └── dto/
│   │   │       ├── EnvoyerMessageDTO.ts
│   │   │       └── MessageDTO.ts
│   │   ├── usecases/
│   │   │   ├── EnvoyerMessage.ts
│   │   │   └── ListerMessages.ts
│   │   ├── domain/
│   │   │   ├── Message.ts
│   │   │   └── IMessageRepository.ts
│   │   └── infrastructure/
│   │       └── PrismaMessageRepository.ts
│   │
│   ├── avis/
│   │   ├── application/
│   │   │   ├── SoumettreAvisControleur.ts
│   │   │   └── dto/
│   │   │       ├── SoumettreAvisDTO.ts
│   │   │       └── AvisDTO.ts
│   │   ├── usecases/
│   │   │   ├── SoumettreAvis.ts
│   │   │   └── ListerAvisUtilisateur.ts
│   │   ├── domain/
│   │   │   ├── Avis.ts
│   │   │   ├── Note.ts
│   │   │   └── IAvisRepository.ts
│   │   └── infrastructure/
│   │       └── PrismaAvisRepository.ts
│   │
│   ├── utilisateurs/
│   │   ├── application/
│   │   │   ├── InscrireUtilisateurControleur.ts
│   │   │   ├── MettreAJourProfilControleur.ts
│   │   │   ├── AjouterVehiculeControleur.ts
│   │   │   └── dto/
│   │   │       ├── InscrireUtilisateurDTO.ts
│   │   │       ├── UtilisateurDTO.ts
│   │   │       └── VehiculeDTO.ts
│   │   ├── usecases/
│   │   │   ├── InscrireUtilisateur.ts
│   │   │   ├── MettreAJourProfil.ts
│   │   │   ├── AjouterVehicule.ts
│   │   │   └── ObtenirProfilPublic.ts
│   │   ├── domain/
│   │   │   ├── Utilisateur.ts
│   │   │   ├── Vehicule.ts
│   │   │   ├── RoleUtilisateur.ts
│   │   │   ├── TypeVehicule.ts
│   │   │   └── IUtilisateurRepository.ts
│   │   └── infrastructure/
│   │       ├── PrismaUtilisateurRepository.ts
│   │       └── SupabaseAuthService.ts
│   │
│   └── commun/
│       ├── domain/
│       │   ├── Identifiant.ts
│       │   ├── ErreurMetier.ts
│       │   └── ResultatUseCase.ts
│       └── infrastructure/
│           ├── ResendNotificateur.ts
│           └── PrismaClientSingleton.ts
│
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   └── route.ts
│   │   ├── utilisateurs/
│   │   │   ├── route.ts                  # POST inscription
│   │   │   └── [id]/
│   │   │       └── route.ts              # GET profil public
│   │   ├── vehicules/
│   │   │   └── route.ts                  # POST ajouter véhicule
│   │   ├── trajets/
│   │   │   ├── route.ts                  # GET recherche, POST créer
│   │   │   └── [id]/
│   │   │       └── route.ts              # GET détail, PATCH annuler
│   │   ├── expeditions/
│   │   │   ├── route.ts                  # GET mes demandes, POST créer
│   │   │   └── [id]/
│   │   │       └── route.ts              # PATCH annuler
│   │   ├── reservations/
│   │   │   ├── route.ts                  # POST créer
│   │   │   └── [id]/
│   │   │       ├── route.ts              # GET détail
│   │   │       └── statut/
│   │   │           └── route.ts          # PATCH changer statut
│   │   ├── messages/
│   │   │   └── route.ts                  # GET liste, POST envoyer
│   │   └── avis/
│   │       └── route.ts                  # POST soumettre
│   │
│   ├── (auth)/
│   │   ├── connexion/
│   │   │   └── page.tsx
│   │   └── inscription/
│   │       └── page.tsx
│   │
│   ├── (public)/
│   │   ├── page.tsx                      # Accueil
│   │   └── recherche/
│   │       └── page.tsx                  # Recherche + résultats
│   │
│   └── (dashboard)/
│       ├── tableau-de-bord/
│       │   └── page.tsx                  # Redirige selon rôle
│       ├── expediteur/
│       │   ├── page.tsx                  # Dashboard expéditeur
│       │   ├── nouvelle-demande/
│       │   │   └── page.tsx
│       │   └── demandes/
│       │       └── [id]/
│       │           └── page.tsx          # Détail demande + messagerie
│       ├── transporteur/
│       │   ├── page.tsx                  # Dashboard transporteur
│       │   ├── nouveau-trajet/
│       │   │   └── page.tsx
│       │   └── trajets/
│       │       └── [id]/
│       │           └── page.tsx          # Détail trajet + réservations
│       ├── reservations/
│       │   └── [id]/
│       │       └── page.tsx              # Détail réservation + messagerie
│       └── profil/
│           └── page.tsx
│
├── components/
│   ├── ui/                               # shadcn/ui — ne pas modifier
│   ├── expeditions/
│   │   ├── FormulaireNouvelleExpedition.tsx
│   │   └── ListeExpeditions.tsx
│   ├── trajets/
│   │   ├── FormulaireNouveauTrajet.tsx
│   │   ├── ListeTrajets.tsx
│   │   └── CarteTrajet.tsx
│   ├── reservations/
│   │   ├── BoutonReserver.tsx
│   │   ├── ListeReservations.tsx
│   │   └── ActionsReservation.tsx
│   ├── messagerie/
│   │   ├── FilConversation.tsx
│   │   └── FormulaireMessage.tsx
│   ├── avis/
│   │   ├── FormulaireAvis.tsx
│   │   └── ListeAvis.tsx
│   └── utilisateurs/
│       ├── FormulaireInscription.tsx
│       ├── ProfilUtilisateur.tsx
│       └── FormulaireVehicule.tsx
│
├── lib/
│   ├── supabase/
│   │   ├── server.ts
│   │   └── client.ts
│   ├── prisma.ts
│   ├── validations.ts                    # Schémas Zod partagés
│   └── utils.ts
│
├── types/
│   └── index.ts
│
└── prisma/
    ├── schema.prisma
    └── migrations/
```


### API Routes — Contrats

| Méthode | Route | Auth | Rôle requis | Description |
|---------|-------|------|-------------|-------------|
| POST | `/api/utilisateurs` | Non | — | Inscription |
| GET | `/api/utilisateurs/[id]` | Non | — | Profil public |
| PATCH | `/api/utilisateurs/[id]` | Oui | Propriétaire | Modifier profil |
| POST | `/api/vehicules` | Oui | CARRIER/BOTH | Ajouter véhicule |
| GET | `/api/trajets` | Non | — | Rechercher trajets |
| POST | `/api/trajets` | Oui | CARRIER/BOTH | Publier trajet |
| GET | `/api/trajets/[id]` | Non | — | Détail trajet |
| PATCH | `/api/trajets/[id]` | Oui | Propriétaire | Annuler trajet |
| GET | `/api/expeditions` | Oui | SENDER/BOTH | Mes demandes |
| POST | `/api/expeditions` | Oui | SENDER/BOTH | Publier demande |
| PATCH | `/api/expeditions/[id]` | Oui | Propriétaire | Annuler demande |
| POST | `/api/reservations` | Oui | SENDER/BOTH | Créer réservation |
| GET | `/api/reservations/[id]` | Oui | Participant | Détail réservation |
| PATCH | `/api/reservations/[id]/statut` | Oui | Participant | Changer statut |
| GET | `/api/messages?reservationId=` | Oui | Participant | Lister messages |
| POST | `/api/messages` | Oui | Participant | Envoyer message |
| POST | `/api/avis` | Oui | Participant | Soumettre avis |


### Signatures des Use Cases

```typescript
// commun/domain/ResultatUseCase.ts
type ResultatUseCase<T> =
  | { succes: true; valeur: T }
  | { succes: false; erreur: ErreurMetier }

// ── UTILISATEURS ──────────────────────────────────────────────────────────────

// utilisateurs/usecases/InscrireUtilisateur.ts
interface CommandeInscrireUtilisateur {
  email: string
  motDePasse: string
  prenom: string
  nom: string
  role: 'SENDER' | 'CARRIER' | 'BOTH'
}
class InscrireUtilisateur {
  async executer(commande: CommandeInscrireUtilisateur): Promise<ResultatUseCase<UtilisateurDTO>>
}

// utilisateurs/usecases/MettreAJourProfil.ts
interface CommandeMettreAJourProfil {
  utilisateurId: string
  prenom?: string
  nom?: string
}
class MettreAJourProfil {
  async executer(commande: CommandeMettreAJourProfil): Promise<ResultatUseCase<UtilisateurDTO>>
}

// utilisateurs/usecases/AjouterVehicule.ts
interface CommandeAjouterVehicule {
  transporteurId: string
  type: 'CAR' | 'VAN' | 'TRUCK'
  marque: string
  modele: string
  immatriculation: string
}
class AjouterVehicule {
  async executer(commande: CommandeAjouterVehicule): Promise<ResultatUseCase<VehiculeDTO>>
}

// utilisateurs/usecases/ObtenirProfilPublic.ts
interface RequeteObtenirProfilPublic {
  utilisateurId: string
}
class ObtenirProfilPublic {
  async executer(requete: RequeteObtenirProfilPublic): Promise<ResultatUseCase<ProfilPublicDTO>>
}

// ── EXPEDITIONS ───────────────────────────────────────────────────────────────

// expeditions/usecases/PublierDemande.ts
interface CommandePublierDemande {
  expediteurId: string
  villeDepart: string
  villeArrivee: string
  dateSouhaitee: Date
  poidsKg: number
  volumeM3: number
  typeMarchandise: string
  description?: string
}
class PublierDemande {
  async executer(commande: CommandePublierDemande): Promise<ResultatUseCase<DemandeDTO>>
}

// expeditions/usecases/AnnulerDemande.ts
interface CommandeAnnulerDemande {
  demandeId: string
  expediteurId: string
}
class AnnulerDemande {
  async executer(commande: CommandeAnnulerDemande): Promise<ResultatUseCase<void>>
}

// expeditions/usecases/ListerDemandesExpediteur.ts
interface RequeteListerDemandes {
  expediteurId: string
}
class ListerDemandesExpediteur {
  async executer(requete: RequeteListerDemandes): Promise<ResultatUseCase<DemandeDTO[]>>
}

// ── TRAJETS ───────────────────────────────────────────────────────────────────

// trajets/usecases/PublierTrajet.ts
interface CommandePublierTrajet {
  transporteurId: string
  vehiculeId: string
  villeDepart: string
  villeArrivee: string
  dateTrajet: Date
  capaciteKg: number
  capaciteM3: number
  prixIndicatif: number
  description?: string
}
class PublierTrajet {
  async executer(commande: CommandePublierTrajet): Promise<ResultatUseCase<TrajetDTO>>
}

// trajets/usecases/RechercherTrajets.ts
interface RequeteRechercherTrajets {
  villeDepart: string
  villeArrivee: string
  date?: Date
  capaciteMinKg?: number
  capaciteMinM3?: number
  prixMax?: number
}
class RechercherTrajets {
  async executer(requete: RequeteRechercherTrajets): Promise<ResultatUseCase<TrajetDTO[]>>
}

// ── RESERVATIONS ──────────────────────────────────────────────────────────────

// reservations/usecases/CreerReservation.ts
interface CommandeCreerReservation {
  expediteurId: string
  trajetId: string
  demandeId: string
  poidsKg: number
  volumeM3: number
}
class CreerReservation {
  async executer(commande: CommandeCreerReservation): Promise<ResultatUseCase<ReservationDTO>>
}

// reservations/usecases/AccepterReservation.ts
interface CommandeAccepterReservation {
  reservationId: string
  transporteurId: string
}
class AccepterReservation {
  async executer(commande: CommandeAccepterReservation): Promise<ResultatUseCase<ReservationDTO>>
}

// reservations/usecases/RefuserReservation.ts
interface CommandeRefuserReservation {
  reservationId: string
  transporteurId: string
}
class RefuserReservation {
  async executer(commande: CommandeRefuserReservation): Promise<ResultatUseCase<ReservationDTO>>
}

// reservations/usecases/LivrerReservation.ts
interface CommandeLivrerReservation {
  reservationId: string
  transporteurId: string
}
class LivrerReservation {
  async executer(commande: CommandeLivrerReservation): Promise<ResultatUseCase<ReservationDTO>>
}

// reservations/usecases/AnnulerReservation.ts
interface CommandeAnnulerReservation {
  reservationId: string
  expediteurId: string
}
class AnnulerReservation {
  async executer(commande: CommandeAnnulerReservation): Promise<ResultatUseCase<void>>
}

// ── MESSAGERIE ────────────────────────────────────────────────────────────────

// messagerie/usecases/EnvoyerMessage.ts
interface CommandeEnvoyerMessage {
  reservationId: string
  expediteurId: string
  contenu: string
}
class EnvoyerMessage {
  async executer(commande: CommandeEnvoyerMessage): Promise<ResultatUseCase<MessageDTO>>
}

// messagerie/usecases/ListerMessages.ts
interface RequeteListerMessages {
  reservationId: string
  utilisateurId: string
}
class ListerMessages {
  async executer(requete: RequeteListerMessages): Promise<ResultatUseCase<MessageDTO[]>>
}

// ── AVIS ──────────────────────────────────────────────────────────────────────

// avis/usecases/SoumettreAvis.ts
interface CommandeSoumettreAvis {
  reservationId: string
  auteurId: string
  destinataireId: string
  note: number  // 1-5
  commentaire: string
}
class SoumettreAvis {
  async executer(commande: CommandeSoumettreAvis): Promise<ResultatUseCase<AvisDTO>>
}
```


## Modèles de données

### Schéma Prisma complet

```prisma
// prisma/schema.prisma
// ⚠️ Source de vérité BDD — tout changement nécessite `prisma generate` + `prisma db push`

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}

// ── ENUMS ─────────────────────────────────────────────────────────────────────

enum RoleUtilisateur {
  SENDER
  CARRIER
  BOTH
}

enum TypeVehicule {
  CAR
  VAN
  TRUCK
}

enum StatutTrajet {
  OPEN
  FULL
  DONE
  CANCELLED
}

enum StatutDemande {
  OPEN
  MATCHED
  DONE
  CANCELLED
}

enum StatutReservation {
  PENDING
  ACCEPTED
  REFUSED
  CANCELLED
  DELIVERED
}

// ── MODÈLES ───────────────────────────────────────────────────────────────────

model User {
  id          String          @id @default(uuid())
  email       String          @unique
  prenom      String
  nom         String
  role        RoleUtilisateur
  createdAt   DateTime        @default(now())
  updatedAt   DateTime        @updatedAt

  // Relations
  vehicules         Vehicle[]
  trajets           Trip[]
  demandes          ShipmentRequest[]
  reservationsEnvoyees  Booking[]  @relation("ExpéditeurBookings")
  avisRecus         Review[]   @relation("DestinataireAvis")
  avisEmis          Review[]   @relation("AuteurAvis")
  messagesEnvoyes   Message[]

  @@map("users")
}

model Vehicle {
  id             String       @id @default(uuid())
  transporteurId String
  type           TypeVehicule
  marque         String
  modele         String
  immatriculation String
  createdAt      DateTime     @default(now())

  // Relations
  transporteur User   @relation(fields: [transporteurId], references: [id], onDelete: Cascade)
  trajets      Trip[]

  @@unique([transporteurId, immatriculation])
  @@map("vehicles")
}

model Trip {
  id             String       @id @default(uuid())
  carrierId      String
  vehiculeId     String
  villeDepart    String
  villeArrivee   String
  dateTrajet     DateTime
  capaciteKg     Float
  capaciteM3     Float
  disponibleKg   Float
  disponibleM3   Float
  prixIndicatif  Float
  statut         StatutTrajet @default(OPEN)
  description    String?
  createdAt      DateTime     @default(now())
  updatedAt      DateTime     @updatedAt

  // Relations
  transporteur User      @relation(fields: [carrierId], references: [id])
  vehicule     Vehicle   @relation(fields: [vehiculeId], references: [id])
  reservations Booking[]

  @@map("trips")
}

model ShipmentRequest {
  id              String        @id @default(uuid())
  senderId        String
  villeDepart     String
  villeArrivee    String
  dateSouhaitee   DateTime
  poidsKg         Float
  volumeM3        Float
  typeMarchandise String
  description     String?
  statut          StatutDemande @default(OPEN)
  createdAt       DateTime      @default(now())
  updatedAt       DateTime      @updatedAt

  // Relations
  expediteur   User      @relation(fields: [senderId], references: [id])
  reservations Booking[]

  @@map("shipment_requests")
}

model Booking {
  id          String            @id @default(uuid())
  trajetId    String
  demandeId   String
  expediteurId String
  poidsKg     Float
  volumeM3    Float
  statut      StatutReservation @default(PENDING)
  createdAt   DateTime          @default(now())
  updatedAt   DateTime          @updatedAt

  // Relations
  trajet    Trip            @relation(fields: [trajetId], references: [id])
  demande   ShipmentRequest @relation(fields: [demandeId], references: [id])
  expediteur User           @relation("ExpéditeurBookings", fields: [expediteurId], references: [id])
  messages  Message[]
  avis      Review[]

  @@unique([trajetId, demandeId])
  @@map("bookings")
}

model Message {
  id          String   @id @default(uuid())
  reservationId String
  senderId    String
  contenu     String
  createdAt   DateTime @default(now())

  // Relations
  reservation Booking @relation(fields: [reservationId], references: [id], onDelete: Cascade)
  expediteur  User    @relation(fields: [senderId], references: [id])

  @@map("messages")
}

model Review {
  id             String   @id @default(uuid())
  reservationId  String
  auteurId       String
  destinataireId String
  note           Int      // 1-5
  commentaire    String
  createdAt      DateTime @default(now())

  // Relations
  reservation  Booking @relation(fields: [reservationId], references: [id])
  auteur       User    @relation("AuteurAvis", fields: [auteurId], references: [id])
  destinataire User    @relation("DestinataireAvis", fields: [destinataireId], references: [id])

  @@unique([reservationId, auteurId])
  @@map("reviews")
}
```


### Entités du domaine

```typescript
// commun/domain/ErreurMetier.ts
type CodeErreur =
  | 'CAPACITE_INSUFFISANTE'
  | 'TRAJET_INDISPONIBLE'
  | 'RESERVATION_DEJA_EXISTANTE'
  | 'TRANSITION_STATUT_INVALIDE'
  | 'AVIS_DEJA_SOUMIS'
  | 'RESERVATION_NON_LIVREE'
  | 'ACCES_REFUSE'
  | 'RESSOURCE_INTROUVABLE'
  | 'VEHICULE_REQUIS'
  | 'IMMATRICULATION_DEJA_UTILISEE'

class ErreurMetier extends Error {
  constructor(
    public readonly code: CodeErreur,
    public readonly message: string
  ) { super(message) }
}

// reservations/domain/TransitionStatut.ts
const TRANSITIONS_VALIDES: Record<StatutReservation, StatutReservation[]> = {
  PENDING:   ['ACCEPTED', 'REFUSED', 'CANCELLED'],
  ACCEPTED:  ['DELIVERED', 'CANCELLED'],
  REFUSED:   [],
  CANCELLED: [],
  DELIVERED: [],
}

function validerTransition(actuel: StatutReservation, suivant: StatutReservation): boolean {
  return TRANSITIONS_VALIDES[actuel].includes(suivant)
}

// avis/domain/Note.ts
class Note {
  private constructor(public readonly valeur: number) {}

  static creer(valeur: number): Note {
    if (!Number.isInteger(valeur) || valeur < 1 || valeur > 5) {
      throw new ErreurMetier('ACCES_REFUSE', 'La note doit être un entier entre 1 et 5')
    }
    return new Note(valeur)
  }
}
```

### Schémas Zod partagés

```typescript
// lib/validations.ts

export const schemaCreerDemande = z.object({
  villeDepart:     z.string().min(2),
  villeArrivee:    z.string().min(2),
  dateSouhaitee:   z.coerce.date().min(new Date()),
  poidsKg:         z.number().positive(),
  volumeM3:        z.number().positive(),
  typeMarchandise: z.string().min(2),
  description:     z.string().optional(),
})

export const schemaCreerTrajet = z.object({
  vehiculeId:    z.string().uuid(),
  villeDepart:   z.string().min(2),
  villeArrivee:  z.string().min(2),
  dateTrajet:    z.coerce.date().min(new Date()),
  capaciteKg:    z.number().positive(),
  capaciteM3:    z.number().positive(),
  prixIndicatif: z.number().positive(),
  description:   z.string().optional(),
})

export const schemaRechercherTrajets = z.object({
  villeDepart:    z.string().min(2),
  villeArrivee:   z.string().min(2),
  date:           z.coerce.date().optional(),
  capaciteMinKg:  z.number().positive().optional(),
  capaciteMinM3:  z.number().positive().optional(),
  prixMax:        z.number().positive().optional(),
})

export const schemaCreerReservation = z.object({
  trajetId:  z.string().uuid(),
  demandeId: z.string().uuid(),
  poidsKg:   z.number().positive(),
  volumeM3:  z.number().positive(),
})

export const schemaChangerStatut = z.object({
  statut: z.enum(['ACCEPTED', 'REFUSED', 'DELIVERED', 'CANCELLED']),
})

export const schemaEnvoyerMessage = z.object({
  reservationId: z.string().uuid(),
  contenu:       z.string().min(1).refine(s => s.trim().length > 0, {
    message: 'Le message ne peut pas être vide',
  }),
})

export const schemaSoumettreAvis = z.object({
  reservationId:  z.string().uuid(),
  destinataireId: z.string().uuid(),
  note:           z.number().int().min(1).max(5),
  commentaire:    z.string().min(1),
})

export const schemaInscription = z.object({
  email:     z.string().email(),
  motDePasse: z.string().min(8),
  prenom:    z.string().min(1),
  nom:       z.string().min(1),
  role:      z.enum(['SENDER', 'CARRIER', 'BOTH']),
})

export const schemaAjouterVehicule = z.object({
  type:           z.enum(['CAR', 'VAN', 'TRUCK']),
  marque:         z.string().min(1),
  modele:         z.string().min(1),
  immatriculation: z.string().min(2),
})
```


## Propriétés de correction

*Une propriété est une caractéristique ou un comportement qui doit rester vrai pour toutes les exécutions valides d'un système — c'est essentiellement un énoncé formel de ce que le système doit faire. Les propriétés servent de pont entre les spécifications lisibles par les humains et les garanties de correction vérifiables par machine.*

---

### Propriété 1 : Invariant de rôle à l'inscription

*Pour tout* utilisateur créé via le use case `InscrireUtilisateur`, le rôle stocké en base de données doit correspondre exactement au rôle sélectionné lors de l'inscription, et doit être l'une des trois valeurs valides : SENDER, CARRIER ou BOTH.

**Valide : Exigences 1.1, 1.2**

---

### Propriété 2 : Cohérence identifiant Auth / Prisma

*Pour tout* utilisateur créé, l'identifiant Supabase Auth doit correspondre à l'identifiant stocké dans la table `users` de Prisma — aucun utilisateur Prisma ne peut exister sans identifiant Auth correspondant.

**Valide : Exigences 1.2**

---

### Propriété 3 : Rejet des mots de passe trop courts

*Pour tout* mot de passe composé de moins de 8 caractères, le schéma Zod d'inscription doit retourner une erreur de validation, et aucun utilisateur ne doit être créé.

**Valide : Exigences 1.7**

---

### Propriété 4 : Contrôle d'accès par rôle

*Pour tout* utilisateur avec le rôle SENDER, toute tentative de création de Trajet doit être rejetée avec une erreur 403. *Pour tout* utilisateur avec le rôle CARRIER, toute tentative de création de Demande doit être rejetée avec une erreur 403. *Pour tout* utilisateur avec le rôle BOTH, les deux types de création doivent être autorisés.

**Valide : Exigences 3.1, 3.2, 3.3, 3.4, 3.5**

---

### Propriété 5 : Statut initial des entités créées

*Pour toute* Demande créée, le statut initial doit être OPEN et le champ `senderId` doit correspondre à l'identifiant de l'expéditeur connecté. *Pour tout* Trajet créé, le statut initial doit être OPEN et le champ `carrierId` doit correspondre à l'identifiant du transporteur connecté.

**Valide : Exigences 4.1, 4.2, 5.1, 5.2**

---

### Propriété 6 : Capacité strictement positive à la création d'un trajet

*Pour tout* Trajet créé, les champs `disponibleKg` et `disponibleM3` doivent être strictement positifs et égaux aux valeurs `capaciteKg` et `capaciteM3` fournies à la création.

**Valide : Exigences 5.4**

---

### Propriété 7 : Round trip création → liste

*Pour toute* Demande créée par un expéditeur, cette demande doit apparaître dans les résultats du use case `ListerDemandesExpediteur` pour cet expéditeur. *Pour tout* Trajet créé par un transporteur, ce trajet doit apparaître dans les résultats du use case `ListerTrajetsTransporteur` pour ce transporteur.

**Valide : Exigences 4.5, 5.5**

---

### Propriété 8 : Unicité d'immatriculation par transporteur

*Pour tout* transporteur donné, tenter d'enregistrer deux véhicules avec la même immatriculation doit retourner une erreur — un seul véhicule par immatriculation par transporteur peut exister.

**Valide : Exigences 6.4**

---

### Propriété 9 : Résultats de recherche = sous-ensemble des trajets OPEN

*Pour toute* recherche avec des critères donnés (ville départ, ville arrivée, date optionnelle), tous les trajets retournés doivent avoir le statut OPEN et correspondre aux critères fournis. Aucun trajet CANCELLED, FULL ou DONE ne doit apparaître dans les résultats.

**Valide : Exigences 7.2, 7.5**

---

### Propriété 10 : Filtrage de capacité — invariant de borne inférieure

*Pour tout* filtre de capacité minimale en kg ou en m³ appliqué à une recherche, chaque trajet retourné doit avoir une capacité disponible supérieure ou égale à la valeur du filtre. *Pour tout* ensemble de filtres appliqués simultanément, les résultats doivent être l'intersection des résultats de chaque filtre appliqué individuellement.

**Valide : Exigences 8.2, 8.3, 8.4**

---

### Propriété 11 : Invariant de capacité lors d'une réservation

*Pour toute* Réservation créée sur un Trajet, la somme de toutes les capacités réservées (en kg et en m³) sur ce Trajet ne doit jamais dépasser la capacité totale du Trajet. Toute tentative de réservation dépassant la capacité disponible doit être rejetée avec une erreur.

**Valide : Exigences 9.2, 9.3**

---

### Propriété 12 : Statut initial PENDING et unicité de réservation

*Pour toute* Réservation créée, le statut initial doit être PENDING. *Pour tout* couple (trajetId, demandeId), une seule Réservation peut exister — toute tentative de doublon doit être rejetée.

**Valide : Exigences 9.1, 9.6**

---

### Propriété 13 : Rejet de réservation sur trajet indisponible

*Pour tout* Trajet avec le statut CANCELLED ou DONE, toute tentative de création de Réservation sur ce trajet doit être rejetée avec une erreur.

**Valide : Exigences 9.5**

---

### Propriété 14 : Transitions de statut valides pour une Réservation

*Pour toute* Réservation, les seules transitions de statut autorisées sont : PENDING → ACCEPTED, PENDING → REFUSED, PENDING → CANCELLED, ACCEPTED → DELIVERED, ACCEPTED → CANCELLED. Toute autre transition doit être rejetée avec une erreur.

**Valide : Exigences 10.1, 10.2, 10.3, 10.5, 10.6**

---

### Propriété 15 : Cohérence statut Réservation / statut Demande

*Pour toute* Réservation passant au statut ACCEPTED, la Demande associée doit passer au statut MATCHED. *Pour toute* Réservation passant au statut DELIVERED, la Demande associée doit passer au statut DONE.

**Valide : Exigences 10.1, 10.3**

---

### Propriété 16 : Accès à la messagerie réservé aux participants

*Pour tout* utilisateur qui n'est ni l'expéditeur ni le transporteur d'une Réservation, toute tentative d'envoi ou de lecture de messages dans cette Réservation doit être rejetée avec une erreur 403.

**Valide : Exigences 11.3, 11.4**

---

### Propriété 17 : Rejet des messages vides

*Pour tout* contenu de message composé uniquement d'espaces ou de caractères blancs, le schéma Zod doit retourner une erreur de validation et aucun message ne doit être créé.

**Valide : Exigences 11.6**

---

### Propriété 18 : Ordre chronologique des messages

*Pour toute* liste de messages d'une Réservation retournée par le use case `ListerMessages`, les messages doivent être triés par `createdAt` croissant.

**Valide : Exigences 11.2**

---

### Propriété 19 : Note d'avis dans l'intervalle [1, 5]

*Pour tout* Avis créé, la note doit être un entier compris entre 1 et 5 inclus. Toute note hors de cet intervalle doit être rejetée par le schéma Zod.

**Valide : Exigences 12.2**

---

### Propriété 20 : Idempotence de la soumission d'avis

*Pour toute* Réservation donnée et tout utilisateur donné, une seule soumission d'avis est possible. Toute tentative de soumettre un second avis pour le même couple (reservationId, auteurId) doit être rejetée avec une erreur.

**Valide : Exigences 12.4**

---

### Propriété 21 : Avis uniquement sur réservation livrée

*Pour tout* Avis créé, la Réservation associée doit avoir le statut DELIVERED. Toute tentative de soumettre un avis sur une Réservation avec un autre statut doit être rejetée.

**Valide : Exigences 12.1, 12.3**

---

### Propriété 22 : Résilience aux échecs d'envoi d'email

*Pour tout* échec d'envoi d'email par le Notificateur, l'opération principale (création de réservation, changement de statut, envoi de message) doit se terminer avec succès — l'erreur d'email doit être loggée mais ne doit pas interrompre le flux utilisateur.

**Valide : Exigences 13.5**

---

### Propriété 23 : Tri des listes dans les tableaux de bord

*Pour toute* liste de Demandes retournée par `ListerDemandesExpediteur`, les éléments doivent être triés par `createdAt` décroissant. *Pour toute* liste de Trajets retournée par `ListerTrajetsTransporteur`, les éléments doivent être triés par `dateTrajet` croissant.

**Valide : Exigences 15.1, 16.1**

---

### Propriété 24 : Filtrage des réservations actives par statut

*Pour toute* liste de Réservations actives retournée pour un expéditeur, chaque réservation doit avoir le statut PENDING ou ACCEPTED. *Pour toute* liste de Réservations en attente retournée pour un transporteur, chaque réservation doit avoir le statut PENDING.

**Valide : Exigences 15.3, 16.3**


## Gestion des erreurs

### Codes d'erreur métier

| Code | Statut HTTP | Description |
|------|-------------|-------------|
| `CAPACITE_INSUFFISANTE` | 422 | La capacité demandée dépasse la capacité disponible du trajet |
| `TRAJET_INDISPONIBLE` | 422 | Le trajet a le statut CANCELLED ou DONE |
| `RESERVATION_DEJA_EXISTANTE` | 409 | Une réservation existe déjà pour ce couple (trajetId, demandeId) |
| `TRANSITION_STATUT_INVALIDE` | 422 | La transition de statut demandée n'est pas autorisée |
| `AVIS_DEJA_SOUMIS` | 409 | Un avis a déjà été soumis pour ce couple (reservationId, auteurId) |
| `RESERVATION_NON_LIVREE` | 422 | L'avis ne peut être soumis que sur une réservation DELIVERED |
| `ACCES_REFUSE` | 403 | L'utilisateur n'a pas les droits pour cette action |
| `RESSOURCE_INTROUVABLE` | 404 | La ressource demandée n'existe pas |
| `VEHICULE_REQUIS` | 422 | Un véhicule est requis pour créer un trajet |
| `IMMATRICULATION_DEJA_UTILISEE` | 409 | Ce véhicule est déjà enregistré pour ce transporteur |

### Pattern de gestion d'erreur dans les API Routes

```typescript
// Pattern standard pour toutes les API Routes
export async function POST(req: Request) {
  try {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })

    const body = schemaCreerReservation.safeParse(await req.json())
    if (!body.success) return NextResponse.json({ error: body.error.flatten() }, { status: 400 })

    const resultat = await creerReservation.executer({ ...body.data, expediteurId: user.id })

    if (!resultat.succes) {
      const statut = mapCodeErreurVersStatutHTTP(resultat.erreur.code)
      return NextResponse.json({ error: resultat.erreur.message }, { status: statut })
    }

    return NextResponse.json(resultat.valeur, { status: 201 })
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') return NextResponse.json({ error: 'Déjà existant' }, { status: 409 })
      if (error.code === 'P2025') return NextResponse.json({ error: 'Introuvable' }, { status: 404 })
    }
    console.error('[POST /api/reservations]', error)
    return NextResponse.json({ error: 'Erreur serveur interne' }, { status: 500 })
  }
}
```

### Résilience des notifications email

Les appels au Notificateur (Resend) sont toujours enveloppés dans un try/catch indépendant. Un échec d'envoi d'email ne doit jamais interrompre l'opération principale :

```typescript
// Pattern dans les use cases
try {
  await this.notificateur.notifierNouvelleReservation(transporteur.email, reservation)
} catch (emailError) {
  console.error('[Notificateur] Échec envoi email nouvelle réservation', emailError)
  // L'opération principale continue — la réservation est déjà créée
}
```


## Stratégie de tests

### Approche duale : tests unitaires + tests de propriétés

Les deux types de tests sont complémentaires et tous deux nécessaires :
- **Tests unitaires** : exemples spécifiques, cas limites, points d'intégration
- **Tests de propriétés** : propriétés universelles vérifiées sur des centaines d'entrées générées aléatoirement

### Librairie de tests de propriétés

**fast-check** (TypeScript) — librairie de property-based testing pour Node.js/TypeScript.

```bash
npm install --save-dev fast-check vitest
```

Chaque test de propriété doit tourner avec un minimum de **100 itérations** (configuration par défaut de fast-check).

### Tests unitaires

Organisés par contexte métier, dans `src/[contexte]/usecases/__tests__/` :

```
src/
├── expeditions/usecases/__tests__/
│   ├── PublierDemande.test.ts
│   └── AnnulerDemande.test.ts
├── trajets/usecases/__tests__/
│   ├── PublierTrajet.test.ts
│   └── RechercherTrajets.test.ts
├── reservations/usecases/__tests__/
│   ├── CreerReservation.test.ts
│   ├── AccepterReservation.test.ts
│   └── TransitionStatut.test.ts
├── messagerie/usecases/__tests__/
│   └── EnvoyerMessage.test.ts
├── avis/usecases/__tests__/
│   └── SoumettreAvis.test.ts
└── utilisateurs/usecases/__tests__/
    └── InscrireUtilisateur.test.ts
```

Les tests unitaires couvrent :
- Cas nominaux avec des exemples concrets
- Cas d'erreur spécifiques (capacité insuffisante, doublon, transition invalide)
- Points d'intégration entre use cases (ex : AccepterReservation → mise à jour statut Demande)

### Tests de propriétés

Un test de propriété par propriété de correction définie dans ce document. Format de tag obligatoire :

```
Feature: truckmi-app, Propriété {numéro}: {texte de la propriété}
```

Exemples de tests de propriétés :

```typescript
// Feature: truckmi-app, Propriété 1: Invariant de rôle à l'inscription
it('Propriété 1 — tout utilisateur créé a le rôle sélectionné', () => {
  fc.assert(fc.asyncProperty(
    fc.record({
      email: fc.emailAddress(),
      motDePasse: fc.string({ minLength: 8 }),
      prenom: fc.string({ minLength: 1 }),
      nom: fc.string({ minLength: 1 }),
      role: fc.constantFrom('SENDER', 'CARRIER', 'BOTH'),
    }),
    async (commande) => {
      const resultat = await inscrireUtilisateur.executer(commande)
      expect(resultat.succes).toBe(true)
      if (resultat.succes) {
        expect(resultat.valeur.role).toBe(commande.role)
      }
    }
  ), { numRuns: 100 })
})

// Feature: truckmi-app, Propriété 11: Invariant de capacité lors d'une réservation
it('Propriété 11 — la somme des capacités réservées ne dépasse jamais la capacité totale', () => {
  fc.assert(fc.asyncProperty(
    fc.record({
      capaciteKg: fc.float({ min: 1, max: 1000 }),
      capaciteM3: fc.float({ min: 0.1, max: 50 }),
    }),
    fc.array(fc.record({
      poidsKg: fc.float({ min: 0.1, max: 500 }),
      volumeM3: fc.float({ min: 0.01, max: 25 }),
    }), { minLength: 1, maxLength: 10 }),
    async (trajet, reservations) => {
      // Créer le trajet avec la capacité donnée
      // Tenter de créer toutes les réservations
      // Vérifier que la somme des réservées ≤ capacité totale
      const trajetCree = await creerTrajetAvecCapacite(trajet)
      let totalKg = 0
      let totalM3 = 0
      for (const res of reservations) {
        const resultat = await creerReservation.executer({ trajetId: trajetCree.id, ...res })
        if (resultat.succes) {
          totalKg += res.poidsKg
          totalM3 += res.volumeM3
        }
      }
      expect(totalKg).toBeLessThanOrEqual(trajet.capaciteKg)
      expect(totalM3).toBeLessThanOrEqual(trajet.capaciteM3)
    }
  ), { numRuns: 100 })
})

// Feature: truckmi-app, Propriété 14: Transitions de statut valides
it('Propriété 14 — seules les transitions valides sont autorisées', () => {
  const TRANSITIONS_VALIDES = {
    PENDING:   ['ACCEPTED', 'REFUSED', 'CANCELLED'],
    ACCEPTED:  ['DELIVERED', 'CANCELLED'],
    REFUSED:   [],
    CANCELLED: [],
    DELIVERED: [],
  }
  fc.assert(fc.asyncProperty(
    fc.constantFrom('PENDING', 'ACCEPTED', 'REFUSED', 'CANCELLED', 'DELIVERED'),
    fc.constantFrom('PENDING', 'ACCEPTED', 'REFUSED', 'CANCELLED', 'DELIVERED'),
    async (statutActuel, statutSuivant) => {
      const estValide = TRANSITIONS_VALIDES[statutActuel].includes(statutSuivant)
      const resultat = await tenterTransition(statutActuel, statutSuivant)
      expect(resultat.succes).toBe(estValide)
    }
  ), { numRuns: 100 })
})

// Feature: truckmi-app, Propriété 19: Note d'avis dans l'intervalle [1, 5]
it('Propriété 19 — toute note hors [1,5] est rejetée', () => {
  fc.assert(fc.property(
    fc.integer({ min: -100, max: 100 }).filter(n => n < 1 || n > 5),
    (noteInvalide) => {
      const resultat = schemaSoumettreAvis.safeParse({
        reservationId: 'uuid-valide',
        destinataireId: 'uuid-valide',
        note: noteInvalide,
        commentaire: 'commentaire',
      })
      expect(resultat.success).toBe(false)
    }
  ), { numRuns: 100 })
})
```

### Couverture par propriété

| Propriété | Type de test | Fichier |
|-----------|-------------|---------|
| P1 — Invariant de rôle | property | `utilisateurs/usecases/__tests__/InscrireUtilisateur.property.test.ts` |
| P2 — Cohérence Auth/Prisma | example | `utilisateurs/usecases/__tests__/InscrireUtilisateur.test.ts` |
| P3 — Rejet mots de passe courts | property | `lib/__tests__/validations.property.test.ts` |
| P4 — Contrôle d'accès par rôle | property | `utilisateurs/usecases/__tests__/ControleAcces.property.test.ts` |
| P5 — Statut initial des entités | property | `expeditions/usecases/__tests__/PublierDemande.property.test.ts` |
| P6 — Capacité positive à la création | property | `trajets/usecases/__tests__/PublierTrajet.property.test.ts` |
| P7 — Round trip création → liste | property | `expeditions/usecases/__tests__/ListerDemandes.property.test.ts` |
| P8 — Unicité immatriculation | property | `utilisateurs/usecases/__tests__/AjouterVehicule.property.test.ts` |
| P9 — Résultats = sous-ensemble OPEN | property | `trajets/usecases/__tests__/RechercherTrajets.property.test.ts` |
| P10 — Filtrage capacité | property | `trajets/usecases/__tests__/RechercherTrajets.property.test.ts` |
| P11 — Invariant de capacité | property | `reservations/usecases/__tests__/CreerReservation.property.test.ts` |
| P12 — Statut PENDING + unicité | property | `reservations/usecases/__tests__/CreerReservation.property.test.ts` |
| P13 — Rejet trajet indisponible | property | `reservations/usecases/__tests__/CreerReservation.property.test.ts` |
| P14 — Transitions valides | property | `reservations/domain/__tests__/TransitionStatut.property.test.ts` |
| P15 — Cohérence statuts Réservation/Demande | property | `reservations/usecases/__tests__/AccepterReservation.property.test.ts` |
| P16 — Accès messagerie participants | property | `messagerie/usecases/__tests__/EnvoyerMessage.property.test.ts` |
| P17 — Rejet messages vides | property | `lib/__tests__/validations.property.test.ts` |
| P18 — Ordre chronologique messages | property | `messagerie/usecases/__tests__/ListerMessages.property.test.ts` |
| P19 — Note avis [1,5] | property | `avis/domain/__tests__/Note.property.test.ts` |
| P20 — Idempotence avis | property | `avis/usecases/__tests__/SoumettreAvis.property.test.ts` |
| P21 — Avis sur réservation livrée | property | `avis/usecases/__tests__/SoumettreAvis.property.test.ts` |
| P22 — Résilience emails | property | `commun/infrastructure/__tests__/ResendNotificateur.property.test.ts` |
| P23 — Tri des listes | property | `expeditions/usecases/__tests__/ListerDemandes.property.test.ts` |
| P24 — Filtrage réservations actives | property | `reservations/usecases/__tests__/ListerReservations.property.test.ts` |


## Patterns à suivre

### Pattern Use Case

```typescript
// reservations/usecases/CreerReservation.ts
import { IReservationRepository } from '../domain/IReservationRepository'
import { ITrajetRepository } from '../../trajets/domain/ITrajetRepository'
import { INotificateur } from '../../commun/domain/INotificateur'
import { ErreurMetier } from '../../commun/domain/ErreurMetier'
import { ResultatUseCase } from '../../commun/domain/ResultatUseCase'
import { ReservationDTO } from '../application/dto/ReservationDTO'

export class CreerReservation {
  constructor(
    private readonly reservationRepo: IReservationRepository,
    private readonly trajetRepo: ITrajetRepository,
    private readonly notificateur: INotificateur,
  ) {}

  async executer(commande: CommandeCreerReservation): Promise<ResultatUseCase<ReservationDTO>> {
    // 1. Récupérer le trajet
    const trajet = await this.trajetRepo.trouverParId(commande.trajetId)
    if (!trajet) {
      return { succes: false, erreur: new ErreurMetier('RESSOURCE_INTROUVABLE', 'Trajet introuvable') }
    }

    // 2. Vérifier le statut du trajet
    if (trajet.statut !== 'OPEN') {
      return { succes: false, erreur: new ErreurMetier('TRAJET_INDISPONIBLE', 'Ce trajet n\'est plus disponible') }
    }

    // 3. Vérifier la capacité disponible
    if (commande.poidsKg > trajet.disponibleKg || commande.volumeM3 > trajet.disponibleM3) {
      return { succes: false, erreur: new ErreurMetier('CAPACITE_INSUFFISANTE', 'Capacité insuffisante sur ce trajet') }
    }

    // 4. Vérifier l'absence de doublon
    const doublonExistant = await this.reservationRepo.trouverParTrajetEtDemande(
      commande.trajetId, commande.demandeId
    )
    if (doublonExistant) {
      return { succes: false, erreur: new ErreurMetier('RESERVATION_DEJA_EXISTANTE', 'Une réservation existe déjà') }
    }

    // 5. Créer la réservation
    const reservation = await this.reservationRepo.creer({
      trajetId: commande.trajetId,
      demandeId: commande.demandeId,
      expediteurId: commande.expediteurId,
      poidsKg: commande.poidsKg,
      volumeM3: commande.volumeM3,
      statut: 'PENDING',
    })

    // 6. Notifier le transporteur (non bloquant)
    try {
      await this.notificateur.notifierNouvelleReservation(trajet.transporteur.email, reservation)
    } catch (err) {
      console.error('[CreerReservation] Échec notification email', err)
    }

    return { succes: true, valeur: reservation }
  }
}
```

### Pattern Repository

```typescript
// reservations/domain/IReservationRepository.ts
export interface IReservationRepository {
  creer(data: CreerReservationData): Promise<ReservationDTO>
  trouverParId(id: string): Promise<ReservationDTO | null>
  trouverParTrajetEtDemande(trajetId: string, demandeId: string): Promise<ReservationDTO | null>
  mettreAJourStatut(id: string, statut: StatutReservation): Promise<ReservationDTO>
  listerParExpediteur(expediteurId: string): Promise<ReservationDTO[]>
  listerParTransporteur(transporteurId: string): Promise<ReservationDTO[]>
}

// reservations/infrastructure/PrismaReservationRepository.ts
export class PrismaReservationRepository implements IReservationRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async creer(data: CreerReservationData): Promise<ReservationDTO> {
    const reservation = await this.prisma.booking.create({
      data,
      include: { trajet: { include: { transporteur: true } }, demande: true },
    })
    return mapperVersDTO(reservation)
  }
  // ...
}
```

### Pattern Contrôleur (Application Layer)

```typescript
// reservations/application/CreerReservationControleur.ts
// Ce contrôleur est appelé depuis l'API Route — il fait le pont entre HTTP et le use case
export class CreerReservationControleur {
  constructor(private readonly creerReservation: CreerReservation) {}

  async traiter(corps: unknown, utilisateurId: string): Promise<ReponseControleur> {
    const validation = schemaCreerReservation.safeParse(corps)
    if (!validation.success) {
      return { statut: 400, corps: { error: validation.error.flatten() } }
    }

    const resultat = await this.creerReservation.executer({
      ...validation.data,
      expediteurId: utilisateurId,
    })

    if (!resultat.succes) {
      return {
        statut: mapCodeErreurVersStatutHTTP(resultat.erreur.code),
        corps: { error: resultat.erreur.message },
      }
    }

    return { statut: 201, corps: resultat.valeur }
  }
}
```

### Injection de dépendances

Les use cases reçoivent leurs dépendances via le constructeur. L'instanciation se fait dans les API Routes :

```typescript
// app/api/reservations/route.ts
import { prisma } from '@/lib/prisma'
import { PrismaReservationRepository } from '@/src/reservations/infrastructure/PrismaReservationRepository'
import { PrismaTrajetRepository } from '@/src/trajets/infrastructure/PrismaTrajetRepository'
import { ResendNotificateur } from '@/src/commun/infrastructure/ResendNotificateur'
import { CreerReservation } from '@/src/reservations/usecases/CreerReservation'

const creerReservation = new CreerReservation(
  new PrismaReservationRepository(prisma),
  new PrismaTrajetRepository(prisma),
  new ResendNotificateur(),
)

export async function POST(req: Request) {
  // ...
  const resultat = await creerReservation.executer(commande)
  // ...
}
```

