# TRUCKMI — CONTEXT.md

> Dernière mise à jour : 5 avril 2026 (v1.1.0)
> Marketplace de mise en relation expéditeurs / transporteurs — Next.js 14 + Supabase + Prisma — Architecture orientée use cases.

---

## 0. Version courante

**`v2.7.0` — FEAT-11 Prix indicateur + tarification proportionnelle le 13 avril 2026**

UI-01 : design system. UI-02 : shell applicatif. UI-03 : pages auth. UI-04 : landing page publique (Hero, Comment ça marche, arguments, CTA final).

### Stratégie de versioning (SemVer)

| Incrément          | Quand l'utiliser                                                             | Exemples                                                       |
| ------------------ | ---------------------------------------------------------------------------- | -------------------------------------------------------------- |
| **patch** `v1.0.x` | Correction de bug, ajustement UI, refactor interne sans nouveau comportement | Fix d'un message d'erreur, correction d'un calcul de capacité  |
| **minor** `v1.x.0` | Nouvelle feature dans le périmètre v1 (sans paiement, sans carte)            | Annulation de réservation, pagination, filtres supplémentaires |
| **major** `v2.0.0` | Changement structurel ou feature hors périmètre v1                           | Paiement Stripe, carte géolocalisation, KYC, app mobile        |

> Règle : toute session IA commence par identifier si le travail est un patch, un minor ou un major, et met à jour ce numéro de version dans ce fichier avant de fermer le ticket.

---

## 1. État du projet — v1.0.0 ✅

```
[x] Initialisation du projet + architecture use cases
[x] utilisateurs : InscrireUtilisateur, ConnecterUtilisateur (auth + rôles SENDER / CARRIER / BOTH)
[x] utilisateurs : ObtenirProfilUtilisateur, ModifierProfil, AjouterVehicule
[x] trajets     : PublierTrajet
[x] trajets     : RechercherTrajetsCompatibles (par ville A → ville B)
[x] trajets     : FiltrerTrajets (date, capacité)
[x] expeditions : PublierDemandeTransport
[x] reservations: ReserverTrajet
[x] reservations: AccepterReservation, RefuserReservation, MarquerLivre (PENDING → ACCEPTED → DELIVERED)
[x] messagerie  : EnvoyerMessage, ListerMessages
[x] avis        : LaisserAvis, ListerAvisUtilisateur
[x] commun      : EnvoyerNotificationEmail (Resend) — intégré dans reservations/infrastructure
```

---

## 2. Architecture orientée use cases

Le projet suit la **Clean Architecture** / architecture hexagonale avec le principe **CQS** (Command Query Separation).

### Principe CQS

| Type         | Définition                                             | Exemples dans TRUCKMI                                                                                 |
| ------------ | ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| **Commande** | Modifie l'état du système, ne retourne rien (ou un ID) | `PublierTrajet`, `ReserverTrajet`, `AccepterReservation`, `EnvoyerMessage`, `LaisserAvis`             |
| **Requête**  | Lit l'état sans le modifier, retourne des données      | `RechercherTrajetsCompatibles`, `ListerMessages`, `ObtenirDetailReservation`, `ListerAvisUtilisateur` |

### Structure interne de chaque contexte métier

```
src/[contexte]/
├── application/      # Points d'entrée : routes API Next.js, DTO, mappers
├── usecases/         # Un fichier par use case, une seule méthode executer()
├── domain/           # Entités, règles métier, interfaces de repositories (contrats)
└── infrastructure/   # Implémentations : Prisma, Resend, Supabase Storage
```

### Règles d'écriture

- un use case = un seul comportement métier — jamais deux dans la même classe
- un use case expose **une seule méthode publique** : `executer()`
- les noms de classes sont en **français**, au verbe + nom métier (`PublierTrajet`, `ReserverTrajet`)
- le `domain/` ne contient **jamais** d'import Prisma, Supabase ou tout autre outil technique
- toute logique métier réside dans `usecases/` ou `domain/` — jamais dans les routes API ou les composants UI

---

## 3. Fichiers et dossiers critiques

| Chemin                           | Rôle                                                                 |
| -------------------------------- | -------------------------------------------------------------------- |
| `src/[contexte]/usecases/`       | **Cœur du projet** — toute la logique métier est ici                 |
| `src/[contexte]/domain/`         | Entités et règles métier — aucune dépendance technique               |
| `src/[contexte]/infrastructure/` | Accès BDD (Prisma), emails (Resend), stockage (Supabase)             |
| `src/[contexte]/application/`    | Routes API, DTO, mappers — délègue aux use cases, zéro logique       |
| `src/commun/infrastructure/`     | Client Prisma singleton, client Supabase — mutualisés                |
| `prisma/schema.prisma`           | **Seule source de vérité BDD** — tout changement structure passe ici |
| `.env.example`                   | Doit toujours refléter toutes les variables du projet                |
| `CHANGELOG.md`                   | Journal des changements — à mettre à jour à chaque PR                |

---

## 4. Modèle de données (7 entités)

```
User ──< Vehicle ──< Trip ──< Booking >── ShipmentRequest
                                │
                         ┌──────┴──────┐
                         │             │
                       Message       Review
```

| Entité            | Contexte métier | Description                                               | Statuts                                                  |
| ----------------- | --------------- | --------------------------------------------------------- | -------------------------------------------------------- |
| `User`            | `utilisateurs`  | Expéditeur, transporteur, ou les deux                     | role: SENDER \| CARRIER \| BOTH                          |
| `Vehicle`         | `utilisateurs`  | Véhicule d'un transporteur                                | type: CAR \| VAN \| TRUCK                                |
| `Trip`            | `trajets`       | Trajet publié par un transporteur (capacité kg/m³)        | OPEN \| FULL \| DONE \| CANCELLED                        |
| `ShipmentRequest` | `expeditions`   | Besoin publié par un expéditeur                           | OPEN \| MATCHED \| DONE \| CANCELLED                     |
| `Booking`         | `reservations`  | Mise en relation Trip × ShipmentRequest — entité centrale | PENDING \| ACCEPTED \| REFUSED \| CANCELLED \| DELIVERED |
| `Message`         | `messagerie`    | Messages dans le contexte d'une réservation               | —                                                        |
| `Review`          | `avis`          | Avis après livraison (note 1-5 + commentaire)             | —                                                        |

`Booking` est l'entité centrale — elle relie tout, porte le statut, est parent de `Message` et `Review`.

---

## 5. Conventions — instructions pour l'IA

**Commits (Conventional Commits, scope = contexte métier, message en français) :**

```
feat(reservations): ajouter le use case AccepterReservation
feat(trajets): ajouter le use case PublierTrajet
fix(utilisateurs): corriger la redirection après login
feat(expeditions): ajouter le use case PublierDemandeTransport
feat(messagerie): ajouter le use case EnvoyerMessage
chore(deps): mettre à jour prisma
```

**Branches :**

```
feature/nom-du-ticket
fix/nom-du-bug
refactor/nom-du-sujet
chore/nom-de-la-tache
```

**Règles non négociables :**

- `schema.prisma` est la seule source de vérité — tout changement BDD passe par là, jamais via Supabase Dashboard
- `.env.example` doit être mis à jour immédiatement si une variable est ajoutée
- Zéro `any` TypeScript sans commentaire justificatif sur la ligne
- Tout fichier > 200 lignes doit être découpé — proposer le découpage avant d'écrire
- Aucune librairie installée sans le signaler explicitement
- Toute logique métier dans `usecases/` ou `domain/` — jamais dans `application/` ni dans les composants UI

---

## 6. Ce que l'IA NE doit PAS faire

**Architecture :**

- ❌ Écrire de la logique métier dans une route API, un composant UI ou un mapper — tout passe par un use case
- ❌ Créer un use case avec plus d'une méthode publique — `executer()` uniquement
- ❌ Nommer un use case en anglais — le vocabulaire métier est en français (`PublierTrajet`, pas `CreateTrip`)
- ❌ Importer Prisma ou Supabase dans `domain/` — le domaine ne dépend pas de l'infrastructure
- ❌ Mettre plusieurs comportements dans le même use case — un use case = un seul comportement

**Code :**

- ❌ Modifier `prisma/schema.prisma` sans signaler explicitement que c'est un changement BDD
- ❌ Installer une librairie sans la nommer et demander confirmation
- ❌ Utiliser `any` TypeScript
- ❌ Créer un fichier > 200 lignes sans proposer un découpage d'abord
- ❌ Toucher à `components/ui/` — shadcn uniquement en copier-coller
- ❌ Modifier le client Prisma singleton dans `src/commun/infrastructure/` — ne change pas

**Périmètre :**

- ❌ Proposer des features classées `v2.0.0` sans validation explicite : paiement en ligne, carte/géolocalisation, KYC, app mobile, matching IA, multi-langues, gestion de litiges, GPS temps réel, facturation/TVA

---

## 7. Décisions architecturales actées

- **ADR-0001** : Next.js 14 App Router fullstack — pas de backend séparé, un seul repo, routes dans `src/[contexte]/application/`
- **ADR-0002** : Supabase comme BDD + auth — pas de serveur PostgreSQL custom, auth incluse sans code
- **ADR-0003** : Prisma comme ORM et source de vérité du schéma — migrations versionnées, typage automatique
- **ADR-0004** : Paiement hors v1 — paiement direct entre utilisateurs, Stripe intégré en v2
- **ADR-0005** : Architecture orientée use cases (Clean Architecture / CQS) — le code est organisé par contexte métier (`expeditions`, `trajets`, `reservations`, `messagerie`, `avis`, `utilisateurs`) avec séparation stricte `application / usecases / domain / infrastructure`

---

## 8. Ticket en cours de session

<!-- Remplir avant chaque session IA — sans ce contexte, ne pas commencer à générer du code -->

**Version ciblée :** `v2.6.0` (minor)

**Ticket :** FEAT-10 — Préremplissage poids et dimensions depuis le véhicule ✅ FERMÉ

**Objectif de la session :** Appliquer automatiquement une commission de 15 % sur le prix de chaque réservation via Stripe Connect, le solde net allant dans le wallet du transporteur.

**Contexte métier concerné :** `paiements` · `reservations`

**Use cases implémentés :**

- [x] `CalculerCommission` — requête pure (15 % hardcodé dans `TAUX_COMMISSION`)
- [x] `CreerSessionPaiement` — mis à jour : utilise `CalculerCommission`, stocke commission en BDD
- [x] `ObtenirSoldeTransporteur` — requête Stripe Connect balance

**Fichiers livrés :**

- [x] `src/paiements/domain/Commission.ts` — type `CommissionDetails` + constante `TAUX_COMMISSION`
- [x] `src/paiements/usecases/CalculerCommission.ts`
- [x] `src/paiements/usecases/ObtenirSoldeTransporteur.ts`
- [x] `src/paiements/usecases/CreerSessionPaiement.ts` — commission via `CalculerCommission`
- [x] `src/paiements/domain/PaiementRepository.ts` — signature `sauvegarderSessionPaiement` étendue
- [x] `src/paiements/infrastructure/PaiementRepositoryPrisma.ts` — stocke `commissionEuros` + `netTransporteurEuros`
- [x] `prisma/schema.prisma` — `commissionEuros Float?` + `netTransporteurEuros Float?` sur `Booking`
- [x] `components/paiements/BoutonPayer.tsx` — affiche décomposition commission
- [x] `components/paiements/CartePortefeuille.tsx` — widget solde disponible/en attente
- [x] `app/api/stripe/solde/route.ts` — GET endpoint solde
- [x] `app/(dashboard)/profil/page.tsx` — `CartePortefeuille` si `stripeOnboarde`

**⚠️ Action requise :** `npx prisma generate && npx prisma db push` (nouveaux champs `commissionEuros` + `netTransporteurEuros` sur `Booking`)

---

## 8b. Backlog tickets — à implémenter

Les tickets suivants ont été créés et sont disponibles dans `docs/tickets/` :

| Ticket | Titre | Version | Contexte |
| ------ | ----- | ------- | -------- |
| [BIZ-01](docs/tickets/BIZ-01.md) | ~~Commission plateforme 15 % sur chaque réservation~~ ✅ v2.3.0 | `v2.3.0` | `paiements` · `reservations` |
| [BIZ-02](docs/tickets/BIZ-02.md) | ~~Conditions d'expédition (CGU matières interdites)~~ ✅ v2.4.0 | `v2.4.0` | `expeditions` · `reservations` |
| [BIZ-03](docs/tickets/BIZ-03.md) | ~~Refus transporteur pour non-conformité du colis~~ ✅ v2.5.0 | `v2.5.0` | `reservations` |
| [FEAT-10](docs/tickets/FEAT-10.md) | ~~Préremplissage poids et dimensions depuis le véhicule~~ ✅ v2.6.0 | `v2.6.0` | `trajets` · `utilisateurs` |
| [FEAT-11](docs/tickets/FEAT-11.md) | ~~Prix indicateur + tarification proportionnelle~~ ✅ v2.7.0 | `v2.7.0` | `trajets` · `reservations` |

---

## 9. Format de réponse attendu

1. **Avant d'écrire du code** — identifier le contexte métier, préciser si c'est une commande ou une requête (CQS), expliquer ce qu'on va faire et pourquoi
2. **Si une décision d'architecture est impliquée** — signaler qu'un ADR est nécessaire avant de continuer
3. **Si un fichier dépasse 200 lignes** — proposer le découpage avant d'écrire la moindre ligne
4. **Si une librairie est nécessaire** — la nommer explicitement, ne pas supposer qu'elle est installée
5. **Après chaque output** — indiquer ce qu'il faut vérifier manuellement
6. **Si quelque chose est ambigu** — poser UNE seule question, pas plusieurs

---

## 10. Historique des versions

| Version  | Date          | Description                                                                                              |
| -------- | ------------- | -------------------------------------------------------------------------------------------------------- |
| `v2.7.0` | 13 avril 2026 | FEAT-11 — Prix proportionnel : `PrixCalculateur`, `CalculerPrixIndicatif`, `CalculerPrixReservation`, GET /api/trajets/[id]/prix-estimation, `prixCalculeEuros` BDD, estimation temps réel, label "coffre plein" |
| `v2.6.0` | 13 avril 2026 | FEAT-10 — Préremplissage : `ObtenirCapacitesVehicule`, `obtenirCapacites` Prisma, GET /api/vehicules/[id]/capacites, inputs contrôlés |
| `v2.5.0` | 13 avril 2026 | BIZ-03 — Non-conformité : `RefuserColisNonConforme`, transaction atomique, `motifAnnulation` BDD, dialog UI, notif email |
| `v2.4.0` | 13 avril 2026 | BIZ-02 — Conditions d'expédition : `MATIERES_INTERDITES`, `ValiderAcceptationConditions`, `conditionsAccepteesLe` BDD, `ConditionsExpedition` |
| `v2.3.0` | 13 avril 2026 | BIZ-01 — Commission 15 % TRUCKMI : `CalculerCommission`, `ObtenirSoldeTransporteur`, `commissionEuros` BDD, `CartePortefeuille` |
| `v2.2.0` | 11 avril 2026 | Autocomplétion adresse + relais proches du trajet |
| `v2.0.0` | 11 avril 2026 | Stripe PAY-01→05 — Connect Express onboarding, Checkout Session, webhook, remboursement, UI payer/activer |
| `v1.7.0` | 11 avril 2026 | Parrainage FEAT-09 — ObtenirStatistiquesParrainage, referralCode/referredBy BDD, CarteParrainage, champ inscription |
| `v1.6.1` | 11 avril 2026 | SEO FEAT-08 — metadataBase, generateMetadata résultats + transporteur, robots noindex réservation, NEXT_PUBLIC_SITE_URL |
| `v1.6.0` | 11 avril 2026 | RGPD suppression compte FEAT-07 — SupprimerCompte, /api/utilisateurs/moi DELETE, BoutonSupprimerCompte, /confidentialite |
| `v1.5.0` | 11 avril 2026 | Profil public transporteur FEAT-06 — ObtenirProfilPublicTransporteur, /transporteurs/[id], notFound()        |
| `v1.4.2` | 11 avril 2026 | Matching automatique FEAT-05 — trouverDemandesCompatibles, NotificationMatchingService, Promise.allSettled   |
| `v1.4.1` | 11 avril 2026 | Notifications complètes FEAT-04 — message→destinataire, avis→cible, 2 nouveaux services Resend             |
| `v1.4.0` | 11 avril 2026 | Annulation réservation FEAT-03 — AnnulerReservation, transaction restitution, notif email, BoutonsAction  |
| `v1.3.1` | 11 avril 2026 | Distance référence FEAT-02 — geocoder Nominatim, Haversine, badge ~Xkm, FiltresBarre adresseRef          |
| `v1.3.0` | 11 avril 2026 | Adresses exactes trajets FEAT-01 — schema, extraireVille, CarteTrajet, RecapTrajet, API Zod min(10)      |
| `v1.2.8` | 11 avril 2026 | OngletsDashboard UI-16 — tabs expéditeur/transporteur pour rôle BOTH, ReactNode props                   |
| `v1.2.7` | 11 avril 2026 | Performance PERF-01 — loading.tsx × 4, optimistic updates CarteReservation + ZoneMessagerie, Promise.all |
| `v1.2.6` | 11 avril 2026 | Bannière succès livraison UI-19 — tweet CTA, copy link, lien #avis, BanniereSuccesLivraison             |
| `v1.2.5` | 11 avril 2026 | UX formulaires UI-18 — dateMin, hints capacités, tooltip m³, immatriculation regex, SelecteurRole       |
| `v1.2.4` | 11 avril 2026 | Catalogue véhicules UI-17 — 54 entrées, cascade type→marque→modèle, auto-fill poids/volume              |
| `v1.2.3` | 11 avril 2026 | StatCard redesign UI-15 — icone LucideIcon, ring-1, valeur null → "—", avis avec suffixe ★              |
| `v1.2.2` | 5 avril 2026  | Responsive UI-14 — padding mobile, StatCards 2 cols, boutons stacked, hero, recherche                   |
| `v1.2.1` | 5 avril 2026 | Empty states UI-13 — EmptyState, SkeletonLigne, EtatErreur, intégrés dans 4 pages             |
| `v1.2.0` | 5 avril 2026 | Profil UI-12 — AvatarInitiales, CarteVehicule, CarteAvis, Server Component + use cases        |
| `v1.1.9` | 5 avril 2026 | Détail réservation UI-11 — grid 2 cols, BoutonsAction, ZoneMessagerie scroll, FormulaireAvis  |
| `v1.1.8` | 5 avril 2026 | Liste réservations UI-10 — FiltreStatut, LigneReservation, ListeReservations, estTransporteur |
| `v1.1.7` | 5 avril 2026 | Formulaire expédition UI-09 — FormulaireNouvelleExpedition, EstimationPrix, layout 2/3+1/3    |
| `v1.1.6` | 5 avril 2026 | Formulaire trajet UI-08 — RecapTrajet temps réel, grid 2 col, select emoji, succès            |
| `v1.1.5` | 5 avril 2026 | Dashboard UI-07 — CarteReservationPending + CarteTrajetActif, section transporteur            |
| `v1.1.4` | 5 avril 2026 | Dashboard UI-06 — StatCard, CarteReservationResumee, stats PENDING/ACCEPTED/DELIVERED         |
| `v1.1.3` | 5 avril 2026 | Recherche UI-05 — CarteTrajet, SkeletonGrid, FiltresBarre, grille résultats responsive        |
| `v1.1.2` | 5 avril 2026 | Landing page UI-04 — Hero, Comment ça marche, arguments, CTA final slate-800                  |
| `v1.1.1` | 5 avril 2026 | Pages auth UI-03 — layout deux colonnes, SelecteurRole cartes, inputs orange-500              |
| `v1.1.0` | 5 avril 2026 | Layout global UI-02 — Sidebar, BottomNav mobile, Header avatar, navigation filtrée par rôle   |
| `v1.0.1` | 5 avril 2026 | Design system UI-01 — Inter, tokens Tailwind, Button, Card, StatusBadge                       |
| `v1.0.0` | 30 mars 2026 | MVP livré — 11 use cases, 7 entités, flux complet expéditeur/transporteur                     |
