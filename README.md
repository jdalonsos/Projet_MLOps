# TRUCKMI

> Marketplace de transport collaboratif — mettre en relation des expéditeurs et des transporteurs qui ont de la place disponible sur leurs trajets.

![Build Status](https://img.shields.io/github/actions/workflow/status/[ORG]/[REPO]/ci.yml?branch=main&label=build)
![Node Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)
![Licence](https://img.shields.io/badge/licence-MIT-blue)

---

## Vision

Aujourd'hui, envoyer une marchandise hors des grandes villes ou hors des réseaux classiques (DHL, Chronopost) est soit trop cher, soit impossible. De l'autre côté, des milliers de camions, vans et voitures font des trajets avec de la place vide — une capacité inutilisée qui représente un manque à gagner réel.

**TRUCKMI** résout les deux problèmes en même temps : les expéditeurs trouvent un transporteur disponible sur leur trajet, les transporteurs rentabilisent leur espace vide. Simplement, sans intermédiaire coûteux.

---

## Stack technique

| Outil | Rôle | Pourquoi ce choix |
|---|---|---|
| Next.js 14 App Router | Frontend + Backend | Un seul repo, routing intuitif, API Routes intégrées — pas de serveur séparé |
| Supabase (PostgreSQL) | Base de données | Gratuit au démarrage, auth incluse, interface visuelle pour déboguer |
| Prisma | ORM | Schéma lisible par toute l'équipe, migrations versionnées, typage automatique |
| Supabase Auth | Authentification | Zéro code d'auth à écrire, email/password + magic link inclus |
| Tailwind CSS | Styles | Conventions imposées, pas de bikeshedding CSS |
| shadcn/ui | Composants UI | Composants copiables, accessibles, cohérents visuellement |
| Resend | Emails transactionnels | Simple, 3000 emails/mois gratuits, intégration en 10 lignes |
| Vercel | Déploiement | Push = déploiement automatique, preview par PR, gratuit |
| Supabase Storage | Stockage fichiers | Inclus dans Supabase, pas de service supplémentaire à gérer |

**Budget infrastructure : 0€/mois.** Les 20€/mois de réserve couvrent le dépassement des tiers gratuits le jour où il y aura du volume réel.

---

## Ce que fait la v1 (périmètre strict)

La règle d'or : **un expéditeur publie un besoin, un transporteur publie un trajet, ils se trouvent, ils se parlent, ils confirment. C'est tout.**

### ✅ Dans la v1
- Inscription / connexion avec choix du rôle (expéditeur / transporteur / les deux)
- Publication d'une demande de transport (ville départ → arrivée, date, poids, volume, type de marchandise)
- Publication d'un trajet disponible (ville départ → arrivée, date, capacité kg/m³, prix)
- Recherche de trajets par texte (ville A → ville B)
- Matching simple par filtres (trajet, date, capacité)
- Réservation avec workflow de statuts (PENDING → ACCEPTED → DELIVERED)
- Messagerie entre expéditeur et transporteur par réservation
- Système d'avis après livraison (note 1-5 + commentaire)
- Notifications email (confirmation, nouveau message, changement de statut)

### ❌ Hors v1 — coupé sans regret

| Fonctionnalité | Pourquoi coupée |
|---|---|
| Paiement en ligne intégré | Complexe, réglementé — paiement direct entre utilisateurs en v1 |
| Carte interactive / géolocalisation | Coûteux à bien faire — recherche texte suffit |
| Vérification d'identité / KYC | À intégrer quand le paiement arrive |
| Application mobile | Web responsive d'abord |
| Matching automatique par IA | Des filtres simples suffisent largement |
| Multi-langues | France d'abord |
| Gestion de litiges | Un email de support suffit en v1 |
| Suivi GPS en temps réel | Hors scope |
| Facturation automatique / TVA | À traiter quand il y a du volume |

---

## Modèle de données

Sept entités, `Booking` au centre de tout.

```
User ──< Vehicle ──< Trip ──< Booking >── ShipmentRequest
                                │
                         ┌──────┴──────┐
                         │             │
                       Message       Review
```

| Entité | Rôle |
|---|---|
| `User` | Expéditeur, transporteur, ou les deux — un seul modèle |
| `Vehicle` | Véhicule d'un transporteur (CAR / VAN / TRUCK) |
| `Trip` | Trajet publié par un transporteur avec sa capacité disponible |
| `ShipmentRequest` | Besoin publié par un expéditeur |
| `Booking` | La mise en relation — relie un Trip à une ShipmentRequest, porte le statut |
| `Message` | Messages échangés dans le contexte d'une réservation |
| `Review` | Avis laissé après une livraison terminée |

> Le schéma complet est dans [`/prisma/schema.prisma`](./prisma/schema.prisma) — c'est la seule source de vérité.

---

## Prérequis

- **Node.js** >= 18.0.0 ([télécharger](https://nodejs.org))
- Un compte **Supabase** ([supabase.com](https://supabase.com)) — projet créé
- Un compte **Vercel** ([vercel.com](https://vercel.com))
- Un compte **Resend** ([resend.com](https://resend.com)) — clé API générée

---

## Installation locale

```bash
# 1. Cloner le repo
git clone https://github.com/[ORG]/[REPO].git
cd [REPO]

# 2. Installer les dépendances
npm install

# 3. Copier le fichier d'environnement
cp .env.example .env.local

# 4. Remplir les variables dans .env.local
#    (voir section Variables d'environnement ci-dessous)

# 5. Générer le client Prisma
npx prisma generate

# 6. Pousser le schéma vers Supabase
npx prisma db push

# 7. Lancer le serveur de développement
npm run dev
```

L'application est accessible sur [http://localhost:3000](http://localhost:3000).

---

## Variables d'environnement

| Variable | Description | Où la trouver |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL publique du projet Supabase | Supabase Dashboard → Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clé anonyme publique Supabase | Supabase Dashboard → Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Clé service admin (serveur uniquement) | Supabase Dashboard → Settings → API |
| `DATABASE_URL` | URL de connexion Prisma (mode pooling) | Supabase Dashboard → Settings → Database |
| `DIRECT_URL` | URL directe pour les migrations Prisma | Supabase Dashboard → Settings → Database |
| `RESEND_API_KEY` | Clé API pour l'envoi d'emails | Resend Dashboard → API Keys |
| `NEXT_PUBLIC_APP_URL` | URL publique de l'app | `http://localhost:3000` en local |

> ⚠️ `SUPABASE_SERVICE_ROLE_KEY` ne doit jamais apparaître côté client. API Routes uniquement.

---




## Structure du projet

```
.
├── app/
│   ├── api/                      # Routes backend (API REST)
│   ├── (auth)/                   # Pages publiques : login, inscription
│   ├── (dashboard)/              # Pages privées : espace connecté
│   └── (public)/                 # Pages visiteurs : accueil, recherche, résultats
│
├── components/
│   ├── ui/                       # Composants shadcn/ui — ne pas modifier
│   └── [feature]/                # Composants métier organisés par domaine
│
├── lib/
│   ├── supabase/                 # Clients Supabase (server + client)
│   ├── prisma.ts                 # Instance Prisma singleton
│   └── utils.ts                  # Fonctions utilitaires génériques
│
├── types/
│   └── index.ts                  # Types TypeScript partagés
│
├── prisma/
│   ├── schema.prisma             # Source de vérité BDD — ne jamais modifier via Supabase
│   └── migrations/               # Historique des migrations
│
├── docs/
│   └── adr/                      # Architecture Decision Records
│
├── .env.example                  # Template des variables — toujours à jour
├── CONTEXT.md                    # Contexte projet à fournir à l'IA en début de session
├── CHANGELOG.md                  # Journal des changements
└── README.md                     # Ce fichier
```

---


## Architecture orientée use cases

Le projet suit une architecture orientée métier inspirée de la Clean Architecture et de l’architecture hexagonale.

Le code est organisé par contexte métier (`expeditions`, `trajets`, `reservations`, `messagerie`, `avis`, `utilisateurs`) puis, à l’intérieur de chaque contexte, par responsabilités :

- `application/` : points d’entrée externes (API, CLI, DTO, mapping)
- `usecases/` : comportements métier
- `domain/` : règles métier, entités, contrats
- `infrastructure/` : accès base de données, services externes, implémentations techniques

### Commandes et requêtes

Le projet applique le principe CQS :

- une **commande** exécute une action et modifie l’état du système
- une **requête** lit l’état du système sans le modifier

Exemples :
- `PublierDemandeTransport` = commande
- `ReserverTrajet` = commande
- `ListerDemandesTransport` = requête
- `RechercherTrajetsCompatibles` = requête

### Règles d’écriture

- un use case correspond à un seul comportement métier
- un use case expose une seule méthode publique : `executer`
- les noms des classes, fichiers et dossiers utilisent le vocabulaire métier en français
- aucune logique métier dans les contrôleurs, pages, routes API ou composants UI
- le domaine ne dépend jamais de l’infrastructure



---
## Structure du projet V2

```txt
.
├── src/
│   ├── expeditions/
│   │   ├── application/          # API, CLI, DTO, mappers
│   │   ├── usecases/             # Commandes et requêtes métier
│   │   ├── domain/               # Entités, VOs, règles métier, contrats
│   │   └── infrastructure/       # Prisma, repositories, services externes
│   │
│   ├── trajets/
│   │   ├── application/
│   │   ├── usecases/
│   │   ├── domain/
│   │   └── infrastructure/
│   │
│   ├── reservations/
│   │   ├── application/
│   │   ├── usecases/
│   │   ├── domain/
│   │   └── infrastructure/
│   │
│   ├── messagerie/
│   │   ├── application/
│   │   ├── usecases/
│   │   ├── domain/
│   │   └── infrastructure/
│   │
│   ├── avis/
│   │   ├── application/
│   │   ├── usecases/
│   │   ├── domain/
│   │   └── infrastructure/
│   │
│   ├── utilisateurs/
│   │   ├── application/
│   │   ├── usecases/
│   │   ├── domain/
│   │   └── infrastructure/
│   │
│   └── commun/
│       ├── domain/               # Objets partagés
│       ├── infrastructure/       # Outils techniques mutualisés
│
├── prisma/
│   ├── schema.prisma             # Source de vérité BDD
│   └── migrations/
│
├── docs/
│   └── adr/
│
├── .env.example
├── CONTEXT.md
├── CHANGELOG.md
└── README.md
```
---
## Écrans de l'application (v1)

**Publics**
- Page d'accueil + explication du concept
- Recherche de trajets (départ / arrivée / date)
- Résultats de recherche

**Auth**
- Inscription avec choix du rôle
- Connexion

**Expéditeur connecté**
- Publier une demande de transport
- Mes demandes (liste + statuts)
- Détail d'une demande + messagerie

**Transporteur connecté**
- Publier un trajet disponible
- Mes trajets
- Demandes compatibles avec mon trajet
- Détail d'une réservation + messagerie

**Commun**
- Profil utilisateur
- Notifications (liste simple)
- Historique des transports

---

## Conventions d'équipe

### Branches

```
feature/nom-du-ticket
fix/nom-du-bug
refactor/nom-du-sujet
chore/nom-de-la-tache
```

### Commits — Conventional Commits

```
feat(scope): message en français
fix(scope): message en français
refactor(scope): message en français
docs(scope): message en français
chore(scope): message en français
test(scope): message en français
```

Exemples :
```bash
feat(booking): ajouter le statut DELIVERED sur une réservation
fix(auth): corriger la redirection après login
feat(trip): ajouter le formulaire de publication de trajet
```

### Règles absolues

| # | Règle |
|---|---|
| 1 | `schema.prisma` est la **seule source de vérité** de la BDD. Jamais de modification directe dans Supabase Dashboard. |
| 2 | `.env.example` doit être **mis à jour immédiatement** si une variable est ajoutée ou modifiée. |
| 3 | Aucune librairie ne s'installe **sans discussion d'équipe**, même petite. |
| 4 | Tout composant dépassant **200 lignes** doit être découpé. |
| 5 | Pas de `any` TypeScript **sans commentaire justificatif** sur la ligne. |

---

## Workflow de développement

1. **Prendre un ticket** — s'assigner l'issue GitHub, lire la description jusqu'au bout
2. **Créer une branche** — `git checkout -b feature/nom-du-ticket` depuis `develop`
3. **Ouvrir l'IA avec contexte** — fournir `CONTEXT.md` + les fichiers concernés à chaque nouvelle session
4. **Générer + reviewer** — lire chaque diff ligne par ligne avant d'accepter, on est responsable du code
5. **Commit atomique** — un commit = une intention claire, format Conventional Commits
6. **PR vers `develop`** — description complète, checklist remplie, review par un autre membre avant merge

---

## Commandes utiles

| Commande | Description |
|---|---|
| `npm run dev` | Lancer le serveur de développement |
| `npm run build` | Builder l'application pour la production |
| `npm run lint` | Vérifier le linting (ESLint) |
| `npm run typecheck` | Vérifier les types TypeScript sans compiler |
| `npm run format` | Formater le code avec Prettier |
| `npx prisma generate` | Régénérer le client Prisma après modification du schéma |
| `npx prisma db push` | Pousser le schéma vers la base sans créer de migration |
| `npx prisma migrate dev` | Créer et appliquer une migration versionnée |
| `npx prisma studio` | Ouvrir l'interface visuelle de la BDD en local |

---

## Déploiement

- **Push sur `main`** → déploiement en production automatique via Vercel
- **Push sur une branche** → déploiement de preview automatique (URL unique par PR)
- **Variables d'environnement** → à configurer dans Vercel Dashboard → Settings → Environment Variables

---

## Documents de référence

| Document | Description |
|---|---|
| [`CONTEXT.md`](./CONTEXT.md) | Contexte projet à fournir à l'IA en début de session |
| [`CHANGELOG.md`](./CHANGELOG.md) | Journal des changements par version |
| [`docs/adr/`](./docs/adr/) | Décisions d'architecture — tout changement BDD = ADR obligatoire |
| [`.env.example`](./.env.example) | Template des variables d'environnement |

---

## Contribution

### Créer un ticket
- Labels : `bug`, `feature`, `refactor`, `docs`, `question`
- Template : contexte, comportement attendu, comportement actuel
- S'assigner l'issue avant de commencer

### Checklist PR

- [ ] `npm run lint` passe sans erreur
- [ ] `npm run typecheck` passe sans erreur
- [ ] Testé manuellement sur les cas nominaux et les cas d'erreur
- [ ] `.env.example` mis à jour si une variable a été ajoutée
- [ ] `schema.prisma` mis à jour si la BDD a changé + migration créée
- [ ] Aucun `console.log` de debug laissé dans le code
- [ ] Aucun `any` TypeScript sans commentaire justificatif
