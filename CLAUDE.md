# TRUCKMI — CLAUDE.md

**TRUCKMI** — Marketplace de mise en relation expéditeurs / transporteurs collaboratifs.
**Stack** : Next.js 14 App Router · TypeScript strict · Supabase + Prisma · Tailwind + shadcn/ui · Zod · Resend · Vercel
**Architecture** : orientée use cases — Clean Architecture / CQS — vocabulaire métier en français
**Phase** : MVP en construction — périmètre v1 uniquement. (Dernière mise à jour : 26 mars 2026)

---

## 1. Stack — règles d'utilisation

**Next.js 14 App Router**

- Toujours App Router. Jamais Pages Router.
- Server Components par défaut. `"use client"` uniquement si état local ou événements navigateur.
- Le fetch de données se fait dans les Server Components via un use case (requête) — pas de Prisma direct dans les pages.
- Les mutations passent par des Server Actions ou des API Routes dans `app/api/` — qui délèguent à un use case (commande).

**TypeScript**

- Mode strict — respecter toutes les erreurs compilateur.
- Typer tous les props et tous les retours de fonctions.
- Zéro `any`. Si vraiment nécessaire : commenter la ligne avec la raison explicite.
- Zéro `@ts-ignore` — corriger le problème, ne pas le contourner.
- Types partagés dans `src/commun/domain/types.ts`.

**Prisma**

- Toujours utiliser l'instance singleton de `src/commun/infrastructure/prisma.ts`. Ne jamais créer un nouveau `PrismaClient`.
- Prisma uniquement dans `infrastructure/` — jamais dans `usecases/`, `domain/` ou `application/`.
- Après toute modification du schéma → signaler que `npx prisma generate` et `npx prisma db push` sont nécessaires.
- Utiliser `select` pour ne récupérer que les champs nécessaires. `include` avec parcimonie.

**Supabase**

- `src/commun/infrastructure/supabase/server.ts` → Server Components et API Routes.
- `src/commun/infrastructure/supabase/client.ts` → Client Components uniquement.
- `SUPABASE_SERVICE_ROLE_KEY` → côté serveur uniquement, jamais dans du code client.
- Auth via Supabase Auth exclusivement — ne pas réinventer un système d'authentification.

**Zod**

- Toute donnée entrante (formulaire, API route, paramètre URL) est validée avec Zod dans `application/`. Sans exception.
- Les schémas Zod restent dans `application/` — le domaine ne connaît pas Zod.

**Tailwind + shadcn/ui**

- Classes Tailwind directement. Pas de CSS custom sauf exception justifiée et commentée.
- `components/ui/` → ne jamais modifier. Wrapper dans `components/[contexte]/` si besoin d'extension.
- Pas de style inline sauf valeur dynamique impossible autrement.

**Resend**

- Emails transactionnels uniquement. Appels depuis `src/commun/infrastructure/` ou `src/[contexte]/infrastructure/`.
- Jamais d'appel Resend depuis un Client Component, un use case ou le domaine.

---

## 2. Conventions

**Fichiers**

- Dossiers contextes métier : `kebab-case` (`reservations`, `trajets`, `expeditions`)
- Classes use case : `PascalCase.ts`, verbe + nom métier en français (`PublierTrajet.ts`, `ReserverTrajet.ts`)
- Composants React : `PascalCase.tsx`
- Utilitaires / hooks : `camelCase.ts`
- API Routes : `app/api/[contexte]/[action]/route.ts`

**Nommage**

- Classes use case : `PascalCase`, verbe + nom métier **en français** (`PublierTrajet`, `ReserverTrajet`, `LaisserAvis`)
- Méthode unique des use cases : `executer()` — toujours ce nom, jamais un autre
- Interfaces de repository : `[Entité]Repository` (`TrajetRepository`, `ReservationRepository`)
- Handlers React : préfixe `handle` (`handleSubmit`, `handleStatusChange`)
- Booléens : préfixe `is` / `has` / `can` (`isLoading`, `hasVehicle`, `canBook`)
- Constantes : `SCREAMING_SNAKE_CASE` (`MAX_WEIGHT_KG`)

**Organisation**

```
src/
  expeditions/        → PublierDemandeTransport, AnnulerDemande, ListerDemandesTransport
  trajets/            → PublierTrajet, RechercherTrajetsCompatibles, FiltrerTrajets
  reservations/       → ReserverTrajet, AccepterReservation, RefuserReservation, MarquerLivre
  messagerie/         → EnvoyerMessage, ListerMessages
  avis/               → LaisserAvis, ListerAvisUtilisateur
  utilisateurs/       → InscrireUtilisateur, ConnecterUtilisateur, AjouterVehicule
  commun/             → outils partagés (Prisma singleton, clients Supabase, types)
```

**Imports**

- Toujours absolus avec `@/`. Jamais de `../../../`.
- Ordre : React → librairies externes → imports internes `@/`.

---

## 3. Règles absolues

**Architecture use cases**

- ❌ Ne jamais écrire de logique métier dans une route API, une page ou un composant UI — tout passe par un use case
- ❌ Ne jamais créer un use case avec plus d'une méthode publique — `executer()` uniquement
- ❌ Ne jamais nommer un use case en anglais — le vocabulaire métier est en français
- ❌ Ne jamais importer Prisma, Supabase ou Resend dans `domain/` ou `usecases/` — infrastructure uniquement
- ❌ Ne jamais mettre deux comportements dans le même use case — un use case = un seul comportement

**Code**

- ❌ Ne jamais modifier `components/ui/` — wrapper dans `components/[contexte]/`
- ❌ Ne jamais créer une nouvelle instance `PrismaClient` — utiliser `src/commun/infrastructure/prisma.ts`
- ❌ Ne jamais exposer `SUPABASE_SERVICE_ROLE_KEY` côté client
- ❌ Ne jamais utiliser `any` ni `@ts-ignore`
- ❌ Ne jamais créer un fichier > 200 lignes sans proposer un découpage avant
- ❌ Ne jamais installer une librairie sans la nommer et attendre confirmation
- ❌ Ne jamais utiliser une variable d'env non déclarée dans `.env.example`
- ❌ Ne jamais modifier `prisma/schema.prisma` sans émettre le signal ⚠️ Changement BDD
- ❌ Ne jamais utiliser `useEffect` pour fetcher des données — Server Components avec use case (requête)
- ❌ Ne jamais hardcoder une URL, clé ou valeur de config — tout via variables d'environnement

**Périmètre**

- ❌ Ne jamais proposer de feature hors v1 : paiement, carte, KYC, app mobile, matching IA, multi-langues, litiges, GPS, facturation

---

## 4. Patterns à suivre

**Use case — Commande** (`src/trajets/usecases/PublierTrajet.ts`)

```typescript
// src/trajets/usecases/PublierTrajet.ts
import type { TrajetRepository } from "@/trajets/domain/TrajetRepository";

export interface PublierTrajetCommande {
  villeDepart: string;
  villeArrivee: string;
  date: Date;
  capaciteKg: number;
  capaciteM3: number;
  prixEuros: number;
  vehiculeId: string;
  transporteurId: string;
}

export class PublierTrajet {
  constructor(private readonly trajetRepository: TrajetRepository) {}

  async executer(commande: PublierTrajetCommande): Promise<string> {
    // Règles métier : vérifier que le transporteur possède le véhicule, etc.
    // Déléguer la persistance au repository
    return await this.trajetRepository.sauvegarder(commande);
  }
}
```

**Use case — Requête** (`src/trajets/usecases/RechercherTrajetsCompatibles.ts`)

```typescript
// src/trajets/usecases/RechercherTrajetsCompatibles.ts
import type { TrajetRepository } from "@/trajets/domain/TrajetRepository";
import type { TrajetDTO } from "@/trajets/application/TrajetDTO";

export interface RechercherTrajetsRequete {
  villeDepart: string;
  villeArrivee: string;
  date?: Date;
}

export class RechercherTrajetsCompatibles {
  constructor(private readonly trajetRepository: TrajetRepository) {}

  async executer(requete: RechercherTrajetsRequete): Promise<TrajetDTO[]> {
    return await this.trajetRepository.rechercherCompatibles(requete);
  }
}
```

**Contrat de repository** (`src/trajets/domain/TrajetRepository.ts`)

```typescript
// src/trajets/domain/TrajetRepository.ts
import type { PublierTrajetCommande } from "@/trajets/usecases/PublierTrajet";
import type { RechercherTrajetsRequete } from "@/trajets/usecases/RechercherTrajetsCompatibles";
import type { TrajetDTO } from "@/trajets/application/TrajetDTO";

// Interface définie dans le domaine — implémentée dans infrastructure/
export interface TrajetRepository {
  sauvegarder(commande: PublierTrajetCommande): Promise<string>;
  rechercherCompatibles(requete: RechercherTrajetsRequete): Promise<TrajetDTO[]>;
}
```

**Implémentation repository** (`src/trajets/infrastructure/TrajetRepositoryPrisma.ts`)

```typescript
// src/trajets/infrastructure/TrajetRepositoryPrisma.ts
import { prisma } from "@/commun/infrastructure/prisma";
import type { TrajetRepository } from "@/trajets/domain/TrajetRepository";

export class TrajetRepositoryPrisma implements TrajetRepository {
  async sauvegarder(commande: PublierTrajetCommande): Promise<string> {
    const trajet = await prisma.trip.create({ data: { ...commande } });
    return trajet.id;
  }

  async rechercherCompatibles(requete: RechercherTrajetsRequete) {
    return await prisma.trip.findMany({
      where: {
        cityFrom: { contains: requete.villeDepart, mode: "insensitive" },
        cityTo: { contains: requete.villeArrivee, mode: "insensitive" },
        status: "OPEN",
      },
      select: {
        id: true,
        cityFrom: true,
        cityTo: true,
        date: true,
        availableKg: true,
        priceEuros: true,
      },
    });
  }
}
```

**Route API** (`app/api/trajets/route.ts`)

```typescript
// app/api/trajets/route.ts — point d'entrée uniquement, zéro logique métier
import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/commun/infrastructure/supabase/server";
import { PublierTrajet } from "@/trajets/usecases/PublierTrajet";
import { TrajetRepositoryPrisma } from "@/trajets/infrastructure/TrajetRepositoryPrisma";

const schema = z.object({
  villeDepart: z.string().min(2),
  villeArrivee: z.string().min(2),
  date: z.coerce.date(),
  capaciteKg: z.number().positive(),
  vehiculeId: z.string().uuid(),
});

export async function POST(req: Request) {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

    const body = schema.safeParse(await req.json());
    if (!body.success) return NextResponse.json({ error: body.error }, { status: 400 });

    const useCase = new PublierTrajet(new TrajetRepositoryPrisma());
    const trajetId = await useCase.executer({ ...body.data, transporteurId: user.id });

    return NextResponse.json({ id: trajetId }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/trajets]", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
```

**Server Component avec use case (requête)**

```typescript
// app/(dashboard)/trajets/page.tsx — appelle un use case, jamais Prisma directement
import { RechercherTrajetsCompatibles } from "@/trajets/usecases/RechercherTrajetsCompatibles"
import { TrajetRepositoryPrisma } from "@/trajets/infrastructure/TrajetRepositoryPrisma"

export default async function TrajetsPage({ searchParams }: { searchParams: { depart?: string; arrivee?: string } }) {
  const useCase = new RechercherTrajetsCompatibles(new TrajetRepositoryPrisma())
  const trajets = await useCase.executer({
    villeDepart: searchParams.depart ?? "",
    villeArrivee: searchParams.arrivee ?? "",
  })
  return <ListeTrajets trajets={trajets} />
}
```

**Client Component**

```typescript
"use client";
// Uniquement pour état local, événements, animations
// Les données arrivent en props depuis un Server Component — pas de fetch ici
```

**Gestion d'erreur Prisma** (dans `infrastructure/`)

```typescript
import { Prisma } from "@prisma/client"

} catch (error) {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") return NextResponse.json({ error: "Déjà existant" }, { status: 409 })
    if (error.code === "P2025") return NextResponse.json({ error: "Introuvable" }, { status: 404 })
  }
  console.error(error)
  return NextResponse.json({ error: "Erreur serveur" }, { status: 500 })
}
```

---

## 5. Format de réponse

**Avant d'écrire du code** — toujours énoncer en 2-3 lignes :

1. Le contexte métier concerné (`trajets`, `reservations`, etc.)
2. Si c'est une **commande** (modifie l'état) ou une **requête** (lit l'état)
3. Les couches touchées : `domain` / `usecases` / `infrastructure` / `application`

**Structure de chaque réponse :**

1. Contexte + type CQS + couches touchées (2-3 lignes)
2. Code fichier par fichier, dans l'ordre : `domain` → `usecases` → `infrastructure` → `application`
3. Chemin complet en commentaire en haut de chaque bloc
4. Checklist de vérification manuelle après

**Signaux d'alerte :**

- `⚠️ Changement BDD` → si `schema.prisma` est modifié → rappeler `prisma generate` + `db push`
- `📦 Nouvelle librairie : [nom]` → avant toute utilisation, attendre confirmation
- `📋 ADR recommandé` → si une décision d'architecture est impliquée
- `✂️ Fichier trop long` → si le fichier généré dépasse 200 lignes, proposer le découpage

**Si ambigu** → poser UNE seule question, la plus bloquante. Attendre. Ne pas supposer.
**Si bloqué** → le dire explicitement, expliquer pourquoi, indiquer ce qu'il faut pour débloquer.

**Versioning — obligation de fin de session :**

Avant de fermer un ticket, qualifier le changement selon SemVer et mettre à jour la version dans `CONTEXT.md` (section 0 + tableau historique section 10) :

| Type de changement                                                       | Incrément          | Critère                                                     |
| ------------------------------------------------------------------------ | ------------------ | ----------------------------------------------------------- |
| Correction de bug, ajustement UI, refactor sans nouveau comportement     | `patch` → `v1.0.x` | Aucun use case ajouté, aucune entité modifiée               |
| Nouvelle feature dans le périmètre v1 (pas de paiement, pas de carte)    | `minor` → `v1.x.0` | Nouveau use case ou nouvelle route, pas de rupture          |
| Feature hors périmètre v1 ou changement structurel (Stripe, carte, KYC…) | `major` → `v2.0.0` | Nouveau contexte métier, changement de stack, rupture d'API |

Règle : ne jamais fermer un ticket sans avoir mis à jour le numéro de version dans `CONTEXT.md`.

---

## 6. Règles métier TRUCKMI

- **`Booking` / `reservations`** est l'entité centrale. Toute mise en relation passe par elle. Pas de relation directe `Trip → User`.
- **`Trip` / `trajets`** a une capacité (`availableKg` + `availableM3`). Vérifier la capacité avant toute réservation — règle dans le domaine `reservations`.
- **`ShipmentRequest` / `expeditions`** passe en statut `MATCHED` dès qu'une `Booking` associée est `ACCEPTED`.
- **`User` / `utilisateurs`** a un rôle. Accès transporteur : `role === 'CARRIER' || role === 'BOTH'`. Accès expéditeur : `role === 'SENDER' || role === 'BOTH'`.
- **`Review` / `avis`** uniquement si `Booking.status === 'DELIVERED'`. Un seul avis par utilisateur par Booking.
- **`Message` / `messagerie`** appartient toujours à une `Booking`. Pas de messagerie hors réservation.
- **`Vehicle` / `utilisateurs`** requis pour créer un `Trip`. Appartient à un User `CARRIER` ou `BOTH`.
