# ADR-0001 — Choix de la stack technique

|                    |         |
| ------------------ | ------- |
| **Date**           | [DATE]  |
| **Statut**         | Accepté |
| **Décideurs**      | [NOMS]  |
| **Ticket associé** | [LIEN]  |

---

## 1. Problème à résoudre

TRUCKMI est une marketplace à deux faces (expéditeurs / transporteurs) qui nécessite une authentification par rôle, des données relationnelles fortement liées (User → Vehicle → Trip → Booking → Message / Review), une interface web responsive, et des emails transactionnels. Il fallait choisir une stack capable de couvrir l'intégralité du périmètre v1 — frontend, backend, base de données, auth, emails, déploiement — sans créer de surcharge organisationnelle pour une petite équipe en vibe coding.

---

## 2. Contexte

Au moment de la décision, l'équipe était composée de 2 à 5 personnes travaillant en vibe coding — c'est-à-dire en générant du code avec des LLMs (Cursor, Windsurf, Claude) et en reviewant les diffs produits. Ce mode de travail imposait des contraintes spécifiques : chaque outil devait être bien couvert par les LLMs, les conventions devaient être suffisamment explicites pour être transmises par prompt, et la structure du projet devait être récupérable par n'importe quel membre sans onboarding long. Le budget infrastructure était plafonné à 20€/mois, ce qui excluait tout service payant dès le départ. Le délai visé était un MVP fonctionnel en quelques semaines, pas plusieurs mois. Les données manipulées étaient fortement relationnelles : un utilisateur peut être expéditeur, transporteur ou les deux, un trajet appartient à un transporteur via un véhicule, une réservation relie un trajet à une demande et est le parent de tous les échanges et avis — ce type de modèle bénéficie directement d'une base de données relationnelle avec clés étrangères et contraintes d'intégrité. Il fallait trancher sur la stack avant d'écrire la première ligne de code pour éviter des incohérences entre membres et des dettes techniques coûteuses à corriger.

---

## 3. Décision

L'équipe a retenu la stack suivante pour l'intégralité du projet TRUCKMI v1 :

**Next.js 14** (App Router) — framework fullstack unique, frontend et backend dans un seul repo
**TypeScript** (strict) — typage statique sur l'ensemble du code, frontend et backend
**Prisma** (v5) — ORM et source de vérité absolue du schéma de base de données
**Supabase** — base de données PostgreSQL hébergée + authentification + stockage de fichiers
**Tailwind CSS** — système de styles par classes utilitaires
**shadcn/ui** — bibliothèque de composants UI copiables, basée sur Radix UI
**Resend** — envoi d'emails transactionnels
**Vercel** — déploiement continu, preview par PR, CDN global

---

## 4. Raisons détaillées

**Next.js 14 App Router**

- Permet de couvrir frontend et backend dans un seul repo, ce qui élimine la coordination entre deux projets distincts pour une équipe de 2 à 5 personnes
- Les Server Components réduisent la quantité de code client à écrire et à reviewer — critique en vibe coding où chaque ligne générée doit être relue
- Extrêmement bien couvert par les LLMs : les patterns App Router (Server Components, API Routes, Server Actions) sont dans les données d'entraînement des modèles récents, ce qui améliore la qualité du code généré

**TypeScript strict**

- Le modèle de données de TRUCKMI est complexe (7 entités, statuts multiples, rôles croisés) — le typage strict détecte les incohérences avant l'exécution
- En vibe coding, le compilateur TypeScript sert de second relecteur : il rejette les erreurs que l'humain aurait pu manquer dans le diff généré par le LLM
- Prisma génère automatiquement les types depuis le schéma, ce qui garantit la cohérence entre BDD et code sans effort manuel

**Prisma**

- Le schéma en `schema.prisma` est lisible comme du pseudo-code — n'importe quel membre de l'équipe comprend le modèle de données en 5 minutes sans lire le SQL
- Les migrations sont versionnées dans le repo Git, ce qui permet de tracer l'évolution du schéma et de revenir en arrière si nécessaire
- Très bien documenté et très présent dans les datasets LLM — les requêtes générées par l'IA sont généralement correctes et idiomatiques

**Supabase**

- Fournit PostgreSQL hébergé, authentification par rôle, et stockage de fichiers dans un seul service — trois besoins de TRUCKMI couverts sans stack supplémentaire
- Le tier gratuit couvre largement le MVP : 500MB de BDD, 2GB de storage, 50 000 utilisateurs actifs par mois
- L'interface visuelle permet à tous les membres de l'équipe de consulter et déboguer les données sans écrire de SQL

**Tailwind CSS**

- Les conventions de nommage imposées par Tailwind éliminent les débats de style au sein de l'équipe — un gain de temps direct en vibe coding
- Les classes utilitaires sont directement dans le JSX, ce qui rend le code généré par LLM plus prévisible et plus simple à reviewer
- Très bien couvert par les LLMs : les classes Tailwind sont correctement utilisées dans les outputs des modèles récents

**shadcn/ui**

- Fournit des composants accessibles et cohérents (formulaires, boutons, modales, tableaux) que TRUCKMI utilise intensivement — sans avoir à les construire
- Les composants sont copiés dans le repo, pas importés comme dépendance : ils sont modifiables si besoin et ne cassent pas lors des mises à jour de la librairie
- Intégration native avec Tailwind — pas de conflit de styles

**Resend**

- Couvre exactement le besoin de TRUCKMI v1 : emails de confirmation, notifications de réservation, alertes de statut — 3 000 emails/mois gratuits, largement suffisant pour un MVP
- L'API est simple et bien documentée — intégration en moins de 20 lignes de code

**Vercel**

- Déploiement automatique sur chaque push, preview unique par Pull Request — permet à chaque membre de tester une feature sans merger
- Tier gratuit suffisant pour un MVP avec un trafic limité
- Configuration zéro pour un projet Next.js — pas de fichier de config supplémentaire à maintenir

---

## 5. Alternatives écartées

| Alternative                     | Pourquoi écartée                                                                                                                                                                      | Ce qu'on perd                                                                         |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| NestJS + React séparés          | Deux repos, deux déploiements, coordination supplémentaire — incompatible avec une petite équipe en vibe coding                                                                       | Une séparation plus nette entre frontend et backend, plus adaptée à une grande équipe |
| FastAPI (Python) + Next.js      | Deux langages, deux runtimes, deux déploiements — double la surface de code à reviewer                                                                                                | Un backend potentiellement plus performant pour des calculs lourds                    |
| MongoDB                         | Les données de TRUCKMI sont fortement relationnelles (clés étrangères entre Trip, Booking, ShipmentRequest) — un document store aurait nécessité de gérer l'intégrité applicativement | Flexibilité du schéma en début de projet, plus simple pour des structures imbriquées  |
| PlanetScale (MySQL)             | Prisma supporte mieux PostgreSQL (PostGIS pour la géo en v2, types avancés) ; PlanetScale a supprimé son tier gratuit en 2024                                                         | Branchement de BDD pratique pour les features en cours                                |
| Auth0 / Clerk                   | Services payants dès un certain volume, et Supabase Auth couvre le besoin sans service supplémentaire                                                                                 | UI d'authentification prête à l'emploi, gestion avancée des organisations             |
| Firebase                        | Pas relationnel, lock-in Google fort, moins bien couvert par les LLMs pour ce type de marketplace                                                                                     | Temps réel natif, facilité de démarrage pour des projets simples                      |
| Styled Components / CSS Modules | Plus de flexibilité sur les styles complexes, mais génère du bikeshedding et des conflits en vibe coding                                                                              | Styles encapsulés par composant, meilleure isolation                                  |
| Railway / Render                | Alternatives valables pour le déploiement, mais Vercel a l'intégration Next.js la plus fluide et le preview par PR le plus simple à configurer                                        | Pas de lock-in Vercel, plus de contrôle sur l'infrastructure                          |

---

## 6. Conséquences

**Positives ✅**

- Un seul repo, un seul langage (TypeScript), un seul déploiement — n'importe quel membre peut reprendre le projet sans onboarding
- Le schéma Prisma sert de documentation vivante du modèle de données — lisible par les humains et par les LLMs
- Budget infrastructure à 0€/mois au démarrage — les 20€/mois de réserve ne sont mobilisés qu'en cas de dépassement des tiers gratuits
- Les LLMs génèrent du code de bonne qualité sur cette stack — Next.js App Router, Prisma et Tailwind sont très représentés dans leurs données d'entraînement
- Vercel preview par PR permet à chaque membre de tester une feature de manière isolée avant le merge

**Négatives / risques ❌**

- **Lock-in Vercel** : les Server Actions et certains comportements de cache sont optimisés pour Vercel — migrer vers un autre hébergeur nécessiterait des adaptations non triviales
- **Lock-in Supabase** : migrer la BDD vers un PostgreSQL self-hosted est faisable, mais migrer l'auth demanderait de reconstruire le système d'authentification
- **Seuils Supabase à surveiller** : 500MB de BDD, 2GB de storage, 50MB de fichiers transférés/mois sur le tier gratuit — à monitorer dès que le volume d'utilisateurs augmente
- **Pas de workers background natifs** : Next.js ne gère pas nativement les tâches asynchrones longues (ex : envoi d'emails en batch, calculs différés) — il faudra ajouter un service dédié (Inngest, Trigger.dev) si ce besoin émerge
- **Fonctions edge sans état** : les API Routes Vercel sont stateless — pas de WebSocket natif, pas de connexion persistante — la messagerie temps réel nécessitera Supabase Realtime ou un service externe
- **Scalabilité du monorepo** : au-delà d'une certaine taille d'équipe ou de codebase, un seul repo Next.js fullstack devient difficile à découper — il faudra reconsidérer l'architecture si l'équipe dépasse 10 personnes

**Ce que cette décision rend plus difficile**

Migrer vers un autre hébergeur que Vercel demandera de revoir les Server Actions, la gestion du cache et les variables d'environnement. Ajouter des workers background complexes (traitement d'images, notifications push, calculs de pricing différés) nécessitera un service externe non prévu dans la stack actuelle. Les fonctions edge avec état (sessions longues, WebSockets) ne sont pas supportées nativement — si la messagerie temps réel devient une priorité en v2, il faudra intégrer Supabase Realtime explicitement. Enfin, si le projet dépasse les tiers gratuits de Supabase, le coût mensuel peut monter rapidement : le tier Pro de Supabase démarre à 25$/mois par projet.
