# ADR-0003 — Prisma comme ORM et source de vérité du schéma

|                    |         |
| ------------------ | ------- |
| **Date**           | [DATE]  |
| **Statut**         | Accepté |
| **Décideurs**      | [NOMS]  |
| **Ticket associé** | [LIEN]  |

---

## 1. Problème à résoudre

TRUCKMI repose sur un modèle de données relationnel à sept entités fortement liées. Il fallait choisir comment interagir avec la base de données PostgreSQL : écrire du SQL brut, utiliser un query builder, ou utiliser un ORM. La décision devait aussi répondre à une question de gouvernance : qui est la source de vérité du schéma — la base de données elle-même, ou le code ? Dans un contexte de vibe coding où plusieurs membres génèrent du code avec des LLMs, la cohérence du schéma entre les membres et entre les environnements (local, preview, production) est critique.

---

## 2. Contexte

L'équipe est composée de 2 à 5 personnes travaillant en vibe coding. Le schéma de TRUCKMI comporte sept entités (`User`, `Vehicle`, `Trip`, `ShipmentRequest`, `Booking`, `Message`, `Review`) avec des relations complexes, des énumérations de statuts (`PENDING`, `ACCEPTED`, `DELIVERED`…) et des contraintes d'unicité. Sans source de vérité unique pour le schéma, les risques sont élevés : désynchronisation entre membres, incohérences entre environnements, migrations impossibles à rejouer. Le typage automatique était également un critère important : en TypeScript strict, avoir les types des entités générés automatiquement depuis le schéma élimine une classe entière d'erreurs. La compatibilité avec l'architecture use cases (ADR-0005) imposait une contrainte supplémentaire : Prisma ne devait apparaître que dans la couche `infrastructure/` — jamais dans `usecases/` ni `domain/`.

---

## 3. Décision

L'équipe a retenu **Prisma v5** comme ORM unique, avec `prisma/schema.prisma` comme **seule et unique source de vérité du schéma**.

- Toute modification de la structure de la base passe par `schema.prisma` — jamais via le Supabase Dashboard
- Le client Prisma est instancié une seule fois dans `src/commun/infrastructure/prisma.ts` (singleton)
- Prisma est utilisé exclusivement dans la couche `infrastructure/` de chaque contexte métier
- Les migrations sont versionnées dans `prisma/migrations/` et commitées dans le repo Git

---

## 4. Raisons détaillées

**Schéma lisible comme source de vérité**

- Le fichier `schema.prisma` est lisible comme du pseudo-code — n'importe quel membre de l'équipe comprend le modèle de données en quelques minutes sans lire du SQL
- C'est la documentation vivante de la base : les entités, les relations, les statuts et les contraintes sont tous visibles en un seul endroit
- Les LLMs génèrent du code Prisma de bonne qualité car Prisma est très représenté dans leurs données d'entraînement

**Typage automatique**

- Prisma génère automatiquement les types TypeScript depuis le schéma (`npx prisma generate`)
- La cohérence entre la base de données et le code TypeScript est garantie mécaniquement — pas de drift possible entre un type défini manuellement et la vraie structure de la table
- En vibe coding, le compilateur TypeScript rejette immédiatement le code généré par le LLM si les types Prisma ne correspondent pas au schéma

**Migrations versionnées**

- `npx prisma migrate dev` crée un fichier SQL de migration versionné dans `prisma/migrations/`
- L'historique des migrations est dans Git — n'importe quel membre peut rejouer l'intégralité de l'historique sur une nouvelle base
- `npx prisma db push` pour le développement rapide (sans créer de fichier de migration) — `npx prisma migrate dev` pour les changements destinés à la production

**Compatibilité avec l'architecture use cases**

- Prisma est isolé dans `infrastructure/` — les `usecases/` et le `domain/` n'ont aucune dépendance sur Prisma
- Les interfaces de repository définies dans `domain/` (ex: `TrajetRepository`) sont implémentées dans `infrastructure/` avec Prisma — le domaine reste pur et testable indépendamment

---

## 5. Alternatives écartées

| Alternative                 | Pourquoi écartée                                                                                                                                                              | Ce qu'on perd                                                                                        |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| SQL brut (pg, postgres.js)  | Pas de typage automatique, schéma non déclaratif, risque de drift entre code et base élevé en vibe coding                                                                     | Contrôle total sur les requêtes, performance maximale                                                |
| Drizzle ORM                 | Très bien typé, plus léger que Prisma, en forte croissance — mais moins représenté dans les données d'entraînement des LLMs au moment de la décision, écosystème moins mature | Schéma TypeScript natif sans étape de génération, meilleures performances sur les requêtes complexes |
| TypeORM                     | Décorateurs TypeScript verbeux, configuration complexe, moins bien couvert par les LLMs que Prisma                                                                            | Approche ActiveRecord familière pour les développeurs venant d'autres frameworks                     |
| Kysely                      | Query builder typé, excellent pour les requêtes complexes — mais pas d'ORM ni de génération de schéma                                                                         | Typage fin des requêtes SQL, zéro magie                                                              |
| MikroORM                    | Complet et bien typé, supporte le pattern Unit of Work — mais très peu représenté dans les datasets LLM, courbe d'apprentissage élevée                                        | Architecture plus proche du DDD (Domain-Driven Design) natif                                         |
| Supabase client directement | Perd le schéma versionné dans Git, typage manuel nécessaire, dépendance forte à Supabase difficile à abstraire                                                                | Moins de dépendances, plus proche de Supabase nativement                                             |

---

## 6. Utilisation dans le code

**Singleton Prisma** (`src/commun/infrastructure/prisma.ts`)

```typescript
// src/commun/infrastructure/prisma.ts
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient({ log: ["error"] });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
```

**Utilisation dans infrastructure/ uniquement**

```typescript
// src/trajets/infrastructure/TrajetRepositoryPrisma.ts  ✅
import { prisma } from "@/commun/infrastructure/prisma";

// src/trajets/usecases/PublierTrajet.ts  ❌ jamais ici
// src/trajets/domain/Trajet.ts           ❌ jamais ici
```

**Commandes à retenir**

| Commande                            | Quand l'utiliser                                                            |
| ----------------------------------- | --------------------------------------------------------------------------- |
| `npx prisma generate`               | Après toute modification de `schema.prisma` — régénère les types            |
| `npx prisma db push`                | Développement rapide — pousse le schéma sans créer de migration             |
| `npx prisma migrate dev --name nom` | Changement destiné à la production — crée un fichier de migration versionné |
| `npx prisma migrate reset`          | Réinitialisation complète en local — supprime toutes les données            |
| `npx prisma studio`                 | Interface visuelle pour inspecter et modifier les données en local          |

---

## 7. Conséquences

**Positives ✅**

- `schema.prisma` est la documentation vivante et exécutable du modèle de données — lisible par les humains et les LLMs
- Le typage automatique garantit la cohérence entre la base et le code TypeScript sans effort manuel
- Les migrations versionnées dans Git permettent de rejouer l'historique complet sur n'importe quel environnement
- L'isolation dans `infrastructure/` préserve la pureté du domaine et des use cases — testables sans base de données

**Négatives / risques ❌**

- **Étape de génération obligatoire** : après chaque modification du schéma, `npx prisma generate` doit être lancé — si oublié, les types TypeScript sont désynchronisés avec la base
- **`db push` vs `migrate dev`** : la distinction entre les deux commandes est source de confusion — `db push` ne crée pas de fichier de migration et ne peut pas être rejoué sur la production
- **Performance sur les requêtes complexes** : Prisma génère parfois des requêtes SQL sous-optimales pour les jointures complexes ou les agrégations — à surveiller si des requêtes critiques apparaissent
- **Prisma Client en edge runtime** : Prisma ne supporte pas nativement les edge functions Vercel — si des routes edge sont nécessaires, il faudra utiliser Prisma Accelerate ou le client Supabase directement

**Ce que cette décision rend plus difficile**
Migrer vers un autre ORM nécessiterait de réécrire toutes les implémentations de repositories dans `infrastructure/` — mais grâce à l'architecture use cases, les `usecases/` et le `domain/` ne seraient pas touchés. Écrire des requêtes SQL très optimisées nécessitera soit d'utiliser `prisma.$queryRaw`, soit de contourner Prisma ponctuellement dans `infrastructure/`.
