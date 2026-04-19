# ADR-0002 — Supabase comme base de données et système d'authentification

|                    |         |
| ------------------ | ------- |
| **Date**           | [DATE]  |
| **Statut**         | Accepté |
| **Décideurs**      | [NOMS]  |
| **Ticket associé** | [LIEN]  |

---

## 1. Problème à résoudre

TRUCKMI nécessite trois composants techniques distincts : une base de données relationnelle pour stocker les entités métier (User, Trip, Booking, etc.), un système d'authentification pour gérer les sessions et les rôles (SENDER / CARRIER / BOTH), et un service de stockage pour les éventuels fichiers. Il fallait choisir comment couvrir ces trois besoins sans multiplier les services à gérer, sans dépasser le budget de 0€/mois au démarrage, et sans écrire un système d'authentification from scratch.

---

## 2. Contexte

L'équipe travaille en vibe coding avec une contrainte de budget infrastructure à 0€/mois. Le modèle de données de TRUCKMI est fortement relationnel : sept entités liées par des clés étrangères, des statuts multiples, des rôles croisés. Ce type de structure bénéficie directement d'une base de données relationnelle avec contraintes d'intégrité, ce qui excluait les solutions NoSQL. L'authentification devait supporter au minimum l'email/password et les magic links, avec une gestion de session côté serveur compatible Next.js App Router. Gérer soi-même un système d'auth (sessions, tokens, refresh, sécurité) représente une surface de risque élevée et un coût de développement important pour une petite équipe. L'objectif était de couvrir BDD + auth + storage dans un seul service pour réduire la charge opérationnelle.

---

## 3. Décision

L'équipe a retenu **Supabase** comme unique fournisseur pour :

- **Base de données** : PostgreSQL hébergé géré par Supabase
- **Authentification** : Supabase Auth (email/password + magic link)
- **Stockage de fichiers** : Supabase Storage (photos de profil, documents si besoin en v2)

Supabase est utilisé en complément de Prisma (ADR-0003) : Supabase héberge la base, Prisma en est l'ORM et la source de vérité du schéma.

---

## 4. Raisons détaillées

**PostgreSQL hébergé**

- Le modèle de données de TRUCKMI est fortement relationnel — clés étrangères entre Trip, Booking, ShipmentRequest, contraintes d'unicité sur Review — PostgreSQL applique ces contraintes nativement au niveau de la base
- Supabase gère les backups, les mises à jour, la disponibilité — zéro ops pour l'équipe
- L'interface visuelle Supabase Dashboard permet à tous les membres de consulter et déboguer les données sans écrire de SQL

**Supabase Auth**

- Zéro code d'authentification à écrire : gestion des sessions, tokens JWT, refresh tokens, sécurité — tout est pris en charge
- Compatible Next.js App Router nativement via `@supabase/ssr` : lecture du token côté serveur dans les Server Components et les API Routes
- Supporte email/password et magic link sans configuration supplémentaire
- Les Row Level Security (RLS) policies de PostgreSQL permettent de restreindre l'accès aux données directement au niveau de la base si nécessaire

**Budget**

- Tier gratuit Supabase : 500 MB de base de données, 2 GB de stockage, 50 000 utilisateurs actifs par mois — suffisant pour le MVP
- Trois besoins couverts (BDD + auth + storage) par un seul service, sans frais supplémentaires

---

## 5. Alternatives écartées

| Alternative                   | Pourquoi écartée                                                                                                                                                     | Ce qu'on perd                                                              |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| PlanetScale (MySQL)           | A supprimé son tier gratuit en 2024 — incompatible avec la contrainte budget. MySQL moins adapté que PostgreSQL pour des extensions futures (PostGIS, types avancés) | Branchement de BDD pratique pour les features en parallèle                 |
| Neon (PostgreSQL serverless)  | Viable techniquement, mais ne couvre pas l'auth — service supplémentaire requis                                                                                      | Architecture serverless potentiellement plus scalable                      |
| Railway / Render + PostgreSQL | Ne couvre pas l'auth — service supplémentaire requis                                                                                                                 | Plus de contrôle sur l'infrastructure, moins de lock-in                    |
| Firebase (Firestore)          | Pas relationnel — le modèle de données de TRUCKMI avec clés étrangères et statuts serait géré applicativement sans garantie d'intégrité                              | Temps réel natif, facilité de démarrage                                    |
| Auth0 / Clerk                 | Services payants dès un certain volume (Clerk gratuit limité à 10 000 users actifs/mois, Auth0 encore plus restrictif). Ne couvrent pas la BDD                       | UI d'auth prête à l'emploi plus soignée, gestion avancée des organisations |
| NextAuth.js (Auth.js)         | Nécessite de gérer soi-même la base de données des sessions et des comptes — charge de développement et de sécurité non négligeable pour une petite équipe           | Pas de lock-in Supabase, flexibilité totale sur les providers              |
| Self-hosted PostgreSQL (VPS)  | Ops à gérer (backups, mises à jour, disponibilité) — incompatible avec une équipe de 2 à 5 personnes en vibe coding                                                  | Coût potentiellement inférieur à l'échelle, zéro lock-in                   |

---

## 6. Utilisation dans le code

**Deux clients distincts selon le contexte :**

```
src/commun/infrastructure/supabase/
├── server.ts   → Server Components, API Routes, Server Actions
└── client.ts   → Client Components uniquement
```

**Règles d'utilisation :**

- `SUPABASE_SERVICE_ROLE_KEY` (bypass complet des RLS) → côté serveur uniquement, jamais dans une variable `NEXT_PUBLIC_`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` (soumis aux RLS) → client et serveur
- L'auth est vérifiée dans les API Routes via `supabase.auth.getUser()` — jamais faire confiance au payload JWT côté client sans revalidation serveur

---

## 7. Conséquences

**Positives ✅**

- Zéro code d'authentification à écrire ou à maintenir — réduction drastique de la surface d'attaque
- Interface visuelle pour déboguer les données sans SQL — accessible à tous les membres de l'équipe
- Trois besoins couverts (BDD + auth + storage) par un seul service — réduction de la charge opérationnelle
- Tier gratuit généreux — suffisant pour atteindre les premiers utilisateurs réels sans coût

**Négatives / risques ❌**

- **Lock-in Supabase** : migrer l'auth vers un autre système nécessiterait de reconstruire la gestion des sessions, des tokens et des utilisateurs
- **Seuils à surveiller** : 500 MB de BDD, 2 GB de storage, 50 000 utilisateurs actifs/mois — à monitorer dès que le volume augmente. Le tier Pro démarre à 25$/mois par projet
- **RLS optionnelles** : le projet utilise Prisma avec la `SERVICE_ROLE_KEY` côté serveur, ce qui bypass les RLS — la sécurité repose entièrement sur les vérifications applicatives dans les use cases
- **Dépendance à `@supabase/ssr`** : le package évolue rapidement, des breaking changes ont eu lieu entre les versions majeures

**Ce que cette décision rend plus difficile**
Migrer vers un autre hébergeur PostgreSQL est techniquement faisable (exporter les données, reconfigurer `DATABASE_URL`) mais la migration de l'auth Supabase vers une autre solution imposerait de recréer tous les comptes utilisateurs ou de mettre en place un mécanisme de migration de sessions. Si le volume dépasse les seuils gratuits avant d'avoir du revenu, le coût peut augmenter rapidement.
