# TRUCKMI — CLAUDE.md

**TRUCKMI** — Marketplace de mise en relation expéditeurs / transporteurs collaboratifs.
**Stack** : Next.js 14 App Router · TypeScript strict · Supabase + Prisma · Tailwind + shadcn/ui · Zod · Resend · Vercel
**Phase** : MVP en construction — périmètre v1 uniquement. (Dernière mise à jour : 17 mars 2026)

---

## 1. Stack — règles d'utilisation

**Next.js 14 App Router**
- Toujours App Router. Jamais Pages Router.
- Server Components par défaut. `"use client"` uniquement si état local ou événements navigateur.
- Le fetch de données se fait dans les Server Components, pas dans les Client Components.
- Les mutations passent par des Server Actions ou des API Routes dans `app/api/`.

**TypeScript**
- Mode strict — respecter toutes les erreurs compilateur.
- Typer tous les props et tous les retours de fonctions.
- Zéro `any`. Si vraiment nécessaire : commenter la ligne avec la raison explicite.
- Zéro `@ts-ignore` — corriger le problème, ne pas le contourner.
- Types partagés dans `types/index.ts`.

**Prisma**
- Toujours utiliser l'instance singleton de `lib/prisma.ts`. Ne jamais créer un nouveau `PrismaClient`.
- Après toute modification du schéma → signaler que `npx prisma generate` et `npx prisma db push` sont nécessaires.
- Utiliser `select` pour ne récupérer que les champs nécessaires. `include` avec parcimonie.

**Supabase**
- `lib/supabase/server.ts` → Server Components et API Routes.
- `lib/supabase/client.ts` → Client Components uniquement.
- `SUPABASE_SERVICE_ROLE_KEY` → côté serveur uniquement, jamais dans du code client.
- Auth via Supabase Auth exclusivement — ne pas réinventer un système d'authentification.

**Zod**
- Toute donnée entrante (formulaire, API route, paramètre URL) est validée avec Zod. Sans exception.
- Schémas Zod au plus proche de leur usage. Schémas partagés dans `lib/validations.ts`.

**Tailwind + shadcn/ui**
- Classes Tailwind directement. Pas de CSS custom sauf exception justifiée et commentée.
- `components/ui/` → ne jamais modifier. Wrapper dans `components/[feature]/` si besoin d'extension.
- Pas de style inline sauf valeur dynamique impossible autrement.

**Resend**
- Emails transactionnels uniquement. Appels depuis API Routes ou Server Actions exclusivement.
- Jamais d'appel Resend depuis un Client Component.

---

## 2. Conventions

**Fichiers**
- Dossiers : `kebab-case` — Composants : `PascalCase.tsx` — Utilitaires/hooks : `camelCase.ts`
- API Routes : `app/api/[ressource]/[id]/route.ts`

**Nommage**
- Fonctions : `camelCase`, verbe + nom (`getUserById`, `createBooking`)
- Constantes : `SCREAMING_SNAKE_CASE` (`MAX_WEIGHT_KG`)
- Handlers : préfixe `handle` (`handleSubmit`, `handleStatusChange`)
- Booléens : préfixe `is` / `has` / `can` (`isLoading`, `hasVehicle`, `canBook`)

**Organisation**
```
components/
  booking/     → logique de réservation
  trip/        → publication et affichage trajets
  shipment/    → demandes d'expédition
  user/        → profil, véhicules, avis
  search/      → recherche et résultats
  messaging/   → messagerie par réservation
```

**Imports**
- Toujours absolus avec `@/`. Jamais de `../../../`.
- Ordre : React → librairies externes → imports internes `@/`.

---

## 3. Règles absolues

- ❌ Ne jamais modifier `components/ui/` — wrapper dans `components/[feature]/`
- ❌ Ne jamais créer une nouvelle instance `PrismaClient` — utiliser `lib/prisma.ts`
- ❌ Ne jamais exposer `SUPABASE_SERVICE_ROLE_KEY` côté client
- ❌ Ne jamais utiliser `any` ni `@ts-ignore`
- ❌ Ne jamais créer un fichier > 200 lignes sans proposer un découpage avant
- ❌ Ne jamais installer une librairie sans la nommer et attendre confirmation
- ❌ Ne jamais utiliser une variable d'env non déclarée dans `.env.example`
- ❌ Ne jamais modifier `prisma/schema.prisma` sans émettre le signal ⚠️ Changement BDD
- ❌ Ne jamais utiliser `useEffect` pour fetcher des données — Server Components ou React Query
- ❌ Ne jamais hardcoder une URL, clé ou valeur de config — tout via variables d'environnement
- ❌ Ne jamais proposer de feature hors v1 : paiement, carte, KYC, app mobile, matching IA, multi-langues, litiges, GPS, facturation

---

## 4. Patterns à suivre

**API Route** (`app/api/trips/route.ts`)
```typescript
// app/api/trips/route.ts
import { NextResponse } from "next/server"
import { z } from "zod"
import { createClient } from "@/lib/supabase/server"
import { prisma } from "@/lib/prisma"

const schema = z.object({ cityFrom: z.string().min(2), cityTo: z.string().min(2) })

export async function POST(req: Request) {
  try {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const body = schema.safeParse(await req.json())
    if (!body.success) return NextResponse.json({ error: body.error }, { status: 400 })

    const trip = await prisma.trip.create({ data: { ...body.data, carrierId: user.id } })
    return NextResponse.json(trip, { status: 201 })
  } catch (error) {
    console.error("[POST /api/trips]", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
```

**Server Component avec données**
```typescript
// app/(dashboard)/trips/page.tsx
import { prisma } from "@/lib/prisma"

export default async function TripsPage() {
  const trips = await prisma.trip.findMany({
    where: { status: "OPEN" },
    select: { id: true, cityFrom: true, cityTo: true, date: true, availableKg: true }
  })
  return <TripList trips={trips} />
}
```

**Client Component**
```typescript
"use client"
// Uniquement pour état local, événements, animations
// Les données arrivent en props depuis un Server Component — pas de fetch ici
```

**Formulaire**
```typescript
const schema = z.object({ weightKg: z.number().positive(), cityFrom: z.string().min(2) })
type FormData = z.infer<typeof schema>

// react-hook-form + zodResolver + Server Action ou API Route pour la soumission
// États : idle → loading → success | error
```

**Gestion d'erreur Prisma**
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

**Avant d'écrire du code** — toujours énoncer en 2-3 lignes : ce qu'on crée, pourquoi cette approche, ce que ça touche.

**Structure de chaque réponse :**
1. Ce qu'on fait et pourquoi (2-3 lignes)
2. Code fichier par fichier, chemin complet en commentaire en haut de chaque bloc
3. Checklist de vérification manuelle après

**Signaux d'alerte :**
- `⚠️ Changement BDD` → si `schema.prisma` est modifié → rappeler `prisma generate` + `db push`
- `📦 Nouvelle librairie : [nom]` → avant toute utilisation, attendre confirmation
- `📋 ADR recommandé` → si une décision d'architecture est impliquée
- `✂️ Fichier trop long` → si le fichier généré dépasse 200 lignes, proposer le découpage

**Si ambigu** → poser UNE seule question, la plus bloquante. Attendre. Ne pas supposer.
**Si bloqué** → le dire explicitement, expliquer pourquoi, indiquer ce qu'il faut pour débloquer.

---

## 6. Règles métier TRUCKMI

- **`Booking`** est l'entité centrale. Toute mise en relation passe par elle. Pas de relation directe `Trip → User`.
- **`Trip`** a une capacité (`availableKg` + `availableM3`). Vérifier la capacité avant toute réservation.
- **`ShipmentRequest`** passe en statut `MATCHED` dès qu'une `Booking` associée est `ACCEPTED`.
- **`User`** a un rôle. Pages transporteur : `role === 'CARRIER' || role === 'BOTH'`. Pages expéditeur : `role === 'SENDER' || role === 'BOTH'`.
- **`Review`** uniquement si `Booking.status === 'DELIVERED'`. Un seul avis par utilisateur par Booking.
- **`Message`** appartient toujours à une `Booking`. Pas de messagerie hors réservation.
- **`Vehicle`** requis pour créer un `Trip`. Appartient à un User `CARRIER` ou `BOTH`.
