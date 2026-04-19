#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────
# TRUCKMI — Tickets bugs & améliorations v1.3.0
# Prérequis : gh CLI installé et authentifié (gh auth login)
# Usage     : bash .github/setup-fix-issues.sh
# ─────────────────────────────────────────────────────────────────

set -e

echo "→ Vérification de gh CLI..."
if ! command -v gh &> /dev/null; then
  echo "❌ gh CLI non trouvé. Installer : https://cli.github.com"
  exit 1
fi

echo "→ Repo courant : $(gh repo view --json nameWithOwner -q .nameWithOwner)"
echo ""

# ═════════════════════════════════════════════════════════════════
# PARTIE 1 — LABELS
# ═════════════════════════════════════════════════════════════════

echo "── Création des labels ──────────────────────────────────────"

gh label create "type: fix"  --color "DC2626" --description "Correction de bug ou comportement manquant" --force
gh label create "type: feat" --color "16A34A" --description "Nouvelle fonctionnalité dans le périmètre v1" --force

echo "✓ Labels créés"
echo ""

# ═════════════════════════════════════════════════════════════════
# PARTIE 2 — TICKETS
# ═════════════════════════════════════════════════════════════════

echo "── Création des tickets ─────────────────────────────────────"

# ── FIX-01 — Page trajets vide ────────────────────────────────────
gh issue create \
  --title "[fix] FIX-01 — Page /trajets : écran blanc au clic sur l'onglet" \
  --label "priority: p1,type: fix,area: ui" \
  --body "$(cat <<'EOF'
## Contexte
L'onglet « Trajets » dans la sidebar (desktop) et la BottomNav (mobile) pointe vers \`/trajets\`. La page \`app/(dashboard)/trajets/page.tsx\` est actuellement un stub qui retourne \`null\` — cliquer sur l'onglet affiche un écran blanc.

Cette page doit lister les trajets publiés par le transporteur connecté (statuts OPEN, FULL, DONE, CANCELLED) avec des actions rapides (voir détail, publier un nouveau trajet).

**Visible pour :** rôle \`CARRIER\` ou \`BOTH\` uniquement.

## Maquette visuelle attendue

```
┌─────────────────────────────────────────────────────┐
│  Mes trajets                   [+ Publier un trajet] │
├─────────────────────────────────────────────────────┤
│  [OPEN]  Paris → Lyon  · 15 avr · 200 kg · 120 €   │
│  [OPEN]  Lyon  → Marseille · 18 avr · 150 kg · 90€ │
│  [DONE]  Paris → Bordeaux · 2 avr · 300 kg · 200 € │
│                                                     │
│  (empty state si aucun trajet)                      │
└─────────────────────────────────────────────────────┘
```

## Critères d'acceptation
- [ ] La page affiche la liste des trajets publiés par le transporteur connecté
- [ ] Les trajets sont triés par date décroissante (plus récent en premier)
- [ ] Chaque ligne affiche : `StatusBadge` (statut), itinéraire, date, capacité kg, prix
- [ ] Chaque ligne est cliquable et pointe vers `/trajets/[id]`
- [ ] Un bouton « Publier un trajet » en haut à droite pointe vers `/trajets/nouveau`
- [ ] Si aucun trajet : `EmptyState` avec icône `TruckIcon`, titre « Aucun trajet publié », CTA « Publier mon premier trajet »
- [ ] La page est un Server Component — fetch via le use case `ListerTrajetsTransporteur`
- [ ] TypeScript sans erreurs ni `any`

## Fichiers concernés
- `app/(dashboard)/trajets/page.tsx` (modification — stub → implémentation)
- `src/trajets/usecases/ListerTrajetsTransporteur.ts` (nouveau — requête)
- `src/trajets/domain/TrajetRepository.ts` (modification — ajout méthode `listerParTransporteur`)
- `src/trajets/infrastructure/TrajetRepositoryPrisma.ts` (modification — implémentation)
- `components/trajets/LigneTrajets.tsx` (nouveau — ligne cliquable)

## Notes techniques
- `ListerTrajetsTransporteur` est une **requête** CQS — lit l'état, ne modifie rien
- Trier par `date DESC` dans la requête Prisma (`orderBy: { date: "desc" }`)
- Utiliser `select` Prisma (pas `include`) — champs nécessaires : id, cityFrom, cityTo, date, availableKg, priceEuros, status
- Le composant `StatusBadge` existant gère déjà `TripStatus` — l'utiliser tel quel
- `EmptyState` existant (UI-13) — le réutiliser avec `icon={TruckIcon}`
- Version ciblée : `v1.3.0`
EOF
)"

echo "✓ FIX-01 créé"

# ── UI-15 — Redesign StatCard ─────────────────────────────────────
gh issue create \
  --title "[ui] UI-15 — Redesign StatCard : icône + style moderne (moins Streamlit)" \
  --label "priority: p2,type: design,area: ui" \
  --body "$(cat <<'EOF'
## Contexte
Les cartes statistiques du dashboard (`StatCard`) ont un rendu trop minimaliste : bordure gauche colorée, chiffre et label. Ce style rappelle un dashboard Streamlit et manque de personnalité visuelle.

De plus, la carte "Note / avis" est codée en dur directement dans `dashboard/page.tsx` (lignes 161-180) au lieu d'utiliser `StatCard`, créant une incohérence de composant.

## Avant / Après

**Avant (actuel)**
```
┌─────────────────────┐
│ ▌ 3                 │   ← bordure gauche colorée uniquement
│   Trajets actifs    │
└─────────────────────┘
```

**Après (cible)**
```
┌─────────────────────┐
│                [🚛] │   ← icône dans carré coloré arrondi
│ 3                   │
│ Trajets actifs      │
└─────────────────────┘
```

## Critères d'acceptation
- [ ] `StatCard` accepte une nouvelle prop `icone: LucideIcon` (composant icône Lucide)
- [ ] L'icône est affichée en haut à droite dans un carré `rounded-lg` avec fond coloré (teinte légère de la couleur)
- [ ] La bordure gauche `border-l-4` est supprimée — remplacée par un `shadow-sm` + `ring-1 ring-slate-100`
- [ ] `StatCard` accepte une prop `valeur: number | null` — affiche `—` si `null`
- [ ] `StatCard` accepte une prop optionnelle `suffixe?: string` — affiché après la valeur (ex: `★` pour la note)
- [ ] La carte "avis" codée en dur dans `dashboard/page.tsx` est remplacée par `<StatCard>` en utilisant les nouvelles props
- [ ] Les 3 cartes expéditeur (PENDING/ACCEPTED/DELIVERED) utilisent des icônes : `ClockIcon`, `CheckCircleIcon`, `PackageIcon`
- [ ] Les 3 cartes transporteur utilisent des icônes : `TruckIcon`, `ClockIcon`, `StarIcon`
- [ ] Rendu correct sur mobile (2 colonnes) et desktop (3 colonnes)
- [ ] TypeScript sans erreurs ni `any`

## Fichiers concernés
- `components/commun/StatCard.tsx` (modification — ajout icone, valeur nullable, suffixe, nouveau style)
- `app/(dashboard)/dashboard/page.tsx` (modification — remplacer la carte avis inline par `<StatCard>`, ajouter icônes aux autres cartes)

## Notes techniques
- Type pour l'icône Lucide : `import type { LucideIcon } from "lucide-react"` — `icone: LucideIcon`
- Rendu icône : `<Icone className="h-5 w-5" />` (PascalCase car composant React)
- Couleurs icône bg : `amber → bg-amber-100 text-amber-600`, `green → bg-green-100 text-green-600`, `blue → bg-blue-100 text-blue-600`, `slate → bg-slate-100 text-slate-500`
- Supprimer `border-l-4` et les classes `border-l-[couleur]-400` — trop utilitaire
- `noteMoyenne` dans le dashboard est `number | null` — passer directement à `valeur={noteMoyenne}` avec `suffixe="★"`
- Ce ticket ne touche aucun use case ni aucune route API
- Version ciblée : `v1.3.0`
EOF
)"

echo "✓ UI-15 créé"

# ── UI-16 — Dashboard BOTH : onglets Expéditeur / Transporteur ────
gh issue create \
  --title "[ui] UI-16 — Dashboard compte mixte : onglets Expéditeur / Transporteur" \
  --label "priority: p1,type: design,area: ui" \
  --body "$(cat <<'EOF'
## Contexte
Les utilisateurs avec le rôle `BOTH` (expéditeur + transporteur) voient actuellement les deux sections du dashboard empilées verticalement — section expéditeur en haut, section transporteur en dessous. Cela oblige à scroller pour accéder aux infos transporteur et nuit à la lisibilité.

**Objectif :** remplacer l'empilement vertical par deux onglets distincts, visibles uniquement pour le rôle `BOTH`. Les utilisateurs `SENDER` et `CARRIER` purs ne voient pas les onglets — leur dashboard reste inchangé.

## Maquette visuelle attendue

**Rôle BOTH — desktop & mobile**
```
Bonjour, Alice 👋
Voici un aperçu de votre activité.

┌──────────────────┬─────────────────────┐
│  📦 Expéditeur   │   🚛 Transporteur   │   ← onglets pill
└──────────────────┴─────────────────────┘
─────────────────────────────────────────
  [contenu de l'onglet actif]
```

**Onglet actif** : pill orange-500 fond plein, texte blanc.
**Onglet inactif** : fond transparent, texte slate-500, hover bg-slate-100.

## Critères d'acceptation
- [ ] Un composant `OngletsDashboard` (Client Component) gère l'état de l'onglet actif (`"expediteur"` | `"transporteur"`)
- [ ] `OngletsDashboard` reçoit en props les deux sections pré-rendues (`sectionExpediteur` et `sectionTransporteur`) et les affiche selon l'onglet actif
- [ ] L'onglet `"expediteur"` est actif par défaut
- [ ] Les onglets ne sont rendus **que** si `utilisateur.role === "BOTH"` — les rôles `SENDER` et `CARRIER` affichent leur section directement sans onglets
- [ ] L'onglet actif est mis en surbrillance : `bg-orange-500 text-white rounded-full px-5 py-2`
- [ ] L'onglet inactif : `text-slate-500 hover:bg-slate-100 rounded-full px-5 py-2`
- [ ] Le séparateur `<hr>` entre les deux sections (rôle BOTH) est supprimé
- [ ] Le sous-titre « En tant qu'expéditeur » / « En tant que transporteur » est supprimé (redondant avec les onglets)
- [ ] Transition d'affichage entre onglets sans rechargement de page
- [ ] Rendu correct sur mobile (onglets pleine largeur `w-full`) et desktop
- [ ] TypeScript sans erreurs ni `any`

## Fichiers concernés
- `app/(dashboard)/dashboard/page.tsx` (modification — conditionner l'affichage sur `OngletsDashboard` si BOTH)
- `components/dashboard/OngletsDashboard.tsx` (nouveau — Client Component, gestion onglets)

## Notes techniques
- `OngletsDashboard` est un **Client Component** (`"use client"`) car il gère l'état actif de l'onglet avec `useState`
- Les deux sections sont passées en props comme `React.ReactNode` — le Server Component parent (`dashboard/page.tsx`) continue de fetcher toutes les données côté serveur
- Ne pas utiliser de librairie d'onglets externe (Radix, Headless UI) — implémentation Tailwind pure
- Sur mobile : les deux onglets prennent chacun `flex-1` pour remplir la largeur disponible, texte centré
- Ce ticket ne touche aucun use case ni aucune route API
- Version ciblée : `v1.3.0`
EOF
)"

echo "✓ UI-16 créé"

# ── PERF-01 — Latence : fetches parallèles + loading.tsx + optimistic updates ──
gh issue create \
  --title "[perf] PERF-01 — Réduire la latence perçue : Promise.all, loading.tsx, optimistic updates" \
  --label "priority: p1,type: fix,area: ui" \
  --body "$(cat <<'EOF'
## Contexte
Le site répond lentement aux actions utilisateur pour trois raisons identifiées :

1. **Fetches séquentiels** — `dashboard/page.tsx` enchaîne 4 `await` indépendants au lieu de les paralléliser. Chaque await attend la fin du précédent avant de commencer, multipliant le temps de chargement.
2. **Absence de `loading.tsx`** — aucun skeleton n'est affiché pendant la navigation entre pages. L'utilisateur voit un écran blanc/figé jusqu'à ce que le Server Component soit entièrement rendu.
3. **`router.refresh()` sur les mutations** — 6 composants rechargent toute la page après une action (accepter une réservation, envoyer un message, etc.) au lieu de mettre à jour uniquement l'élément concerné.

## Critères d'acceptation

### Partie 1 — Fetches parallèles (`Promise.all`)
- [ ] `dashboard/page.tsx` : les 4 fetches indépendants (`listerParUtilisateur`, `trip.findMany`, `ListerAvisUtilisateur`) sont regroupés dans un `Promise.all`
- [ ] `reservations/[id]/page.tsx` : les fetches de réservation, messages et informations connexes sont parallélisés
- [ ] `messagerie/page.tsx` : les fetches indépendants sont parallélisés

### Partie 2 — Squelettes de chargement (`loading.tsx`)
- [ ] `app/(dashboard)/loading.tsx` créé — skeleton générique pour le layout dashboard (sidebar + contenu)
- [ ] `app/(dashboard)/dashboard/loading.tsx` créé — skeleton spécifique : 3 StatCards + 3 lignes réservation
- [ ] `app/(dashboard)/reservations/loading.tsx` créé — skeleton liste de réservations (5 lignes `SkeletonLigne` existant)
- [ ] `app/(dashboard)/trajets/loading.tsx` créé — skeleton liste de trajets (5 lignes)
- [ ] Les skeletons utilisent `animate-pulse` Tailwind et respectent les dimensions réelles des composants

### Partie 3 — Optimistic update sur `CarteReservationPending`
- [ ] Après clic sur « Accepter » ou « Refuser » dans `CarteReservationPending`, la carte disparaît immédiatement de l'UI (état local) sans attendre `router.refresh()`
- [ ] `router.refresh()` est appelé **en arrière-plan** après la réponse API pour synchroniser les données
- [ ] Si l'API répond avec une erreur, la carte réapparaît avec un message d'erreur inline

### Partie 4 — Optimistic update sur `ZoneMessagerie`
- [ ] Le message envoyé apparaît immédiatement dans la liste (bulle côté droit) avant la réponse API
- [ ] L'input est vidé et le bouton désactivé le temps de l'envoi
- [ ] En cas d'erreur API, le message optimiste est retiré et l'input est restauré avec le texte

## Fichiers concernés
- `app/(dashboard)/dashboard/page.tsx` (modification — Promise.all)
- `app/(dashboard)/reservations/[id]/page.tsx` (modification — Promise.all)
- `app/(dashboard)/messagerie/page.tsx` (modification — Promise.all)
- `app/(dashboard)/loading.tsx` (nouveau)
- `app/(dashboard)/dashboard/loading.tsx` (nouveau)
- `app/(dashboard)/reservations/loading.tsx` (nouveau)
- `app/(dashboard)/trajets/loading.tsx` (nouveau)
- `components/reservations/CarteReservationPending.tsx` (modification — optimistic update)
- `components/reservations/ZoneMessagerie.tsx` (modification — optimistic update)

## Notes techniques
- Pattern `Promise.all` pour les fetches indépendants :
  ```typescript
  const [reservations, trajets, avis] = await Promise.all([
    reservationRepo.listerParUtilisateur(id),
    prisma.trip.findMany({ where: { carrierId: id } }),
    avisUseCase.executer(id),
  ]);
  ```
- `loading.tsx` est une convention Next.js App Router — il wrape automatiquement la page dans un `<Suspense>` avec le skeleton comme fallback
- Pour les skeletons, réutiliser `SkeletonLigne` et `SkeletonListeLignes` existants (créés en UI-13)
- Optimistic update dans `CarteReservationPending` : `useState<boolean>(false)` pour masquer la carte, appel API en parallèle
- Ne pas modifier les use cases ni les repositories — ces changements sont purement dans la couche `application/` et les composants UI
- Version ciblée : `v1.3.0`
EOF
)"

echo "✓ PERF-01 créé"

# ── FEAT-01 — Adresses exactes obligatoires sur le formulaire trajet ──
gh issue create \
  --title "[feat] FEAT-01 — Adresses exactes de départ et d'arrivée obligatoires sur un trajet" \
  --label "priority: p1,type: feat,area: ui" \
  --body "$(cat <<'EOF'
## Contexte
Actuellement, le modèle `Trip` ne stocke que `cityFrom` et `cityTo` (nom de ville). Le transporteur n'est pas obligé de donner une adresse précise de prise en charge ou de dépôt. Cela crée de l'ambiguïté pour l'expéditeur qui ne sait pas où déposer son colis.

Ce ticket rend les adresses exactes **obligatoires** à la publication d'un trajet.

> ⚠️ **Changement BDD** — `prisma/schema.prisma` est modifié. Après merge : `npx prisma generate` + `npx prisma db push`.

## Changement de schéma

```prisma
model Trip {
  // Champs existants conservés (cityFrom/cityTo restent pour la recherche)
  cityFrom       String
  cityTo         String
  // Nouveaux champs
  adresseDepart  String   // ex: "12 avenue Jean Jaurès, 69007 Lyon"
  adresseArrivee String   // ex: "8 rue de la République, 13001 Marseille"
  ...
}
```

`cityFrom` et `cityTo` sont conservés — ils alimentent la recherche (`RechercherTrajetsCompatibles`). Le transporteur renseigne l'adresse complète dans le formulaire ; la ville est extraite automatiquement (dernier segment après la dernière virgule).

## Critères d'acceptation
- [ ] `prisma/schema.prisma` : ajout de `adresseDepart String` et `adresseArrivee String` sur le modèle `Trip`
- [ ] `PublierTrajet` (use case) : `adresseDepart` et `adresseArrivee` sont des champs obligatoires de la commande
- [ ] `TrajetRepositoryPrisma` : les deux champs sont persistés à la création
- [ ] `FormulaireNouveauTrajet` : deux champs texte obligatoires remplacent les champs ville — placeholder : `"12 avenue Jean Jaurès, 69007 Lyon"`
- [ ] `cityFrom`/`cityTo` sont extraits automatiquement à partir de l'adresse (split sur la dernière virgule, trim) — l'utilisateur ne les saisit plus manuellement
- [ ] `RecapTrajet` (résumé temps réel) affiche l'adresse complète au lieu du simple nom de ville
- [ ] `CarteTrajet` (résultats de recherche) affiche l'adresse complète en sous-titre de l'itinéraire
- [ ] Zod schema de validation mis à jour : `adresseDepart: z.string().min(10)`, `adresseArrivee: z.string().min(10)`
- [ ] TypeScript sans erreurs ni `any`

## Fichiers concernés
- `prisma/schema.prisma` (modification — 2 nouveaux champs sur `Trip`)
- `src/trajets/usecases/PublierTrajet.ts` (modification — ajout champs dans `PublierTrajetCommande`)
- `src/trajets/domain/Trajet.ts` (modification — ajout champs dans `NouveauTrajet` et `TrajetResultat`)
- `src/trajets/domain/TrajetRepository.ts` (modification — signature mise à jour)
- `src/trajets/infrastructure/TrajetRepositoryPrisma.ts` (modification — persistance + select)
- `app/api/trajets/route.ts` (modification — Zod schema + mapping)
- `components/trajets/FormulaireNouveauTrajet.tsx` (modification — 2 champs adresse)
- `components/trajets/RecapTrajet.tsx` (modification — affichage adresse)
- `components/trajets/CarteTrajet.tsx` (modification — affichage adresse)

## Notes techniques
- Extraction de la ville depuis l'adresse : `adresse.split(",").at(-1)?.trim() ?? adresse` — suffit pour alimenter `cityFrom`/`cityTo` côté serveur dans le use case
- Migration non destructive : les trajets existants en base n'ont pas ces champs → la migration Prisma doit les ajouter avec une valeur `@default("")` ou marquer comme optionnels (`String?`) puis passer obligatoires après migration des données
- Pour la démo : les trajets seedés n'ont pas d'adresse → on peut passer les champs en `String?` pour cette version et rendre obligatoire en UI uniquement
- Prérequis de FEAT-02 (calcul de distance) — doit être mergé avant
- Version ciblée : `v1.3.0`
EOF
)"

echo "✓ FEAT-01 créé"

# ── FEAT-02 — Distance point de dépôt/livraison par rapport à une position ──
gh issue create \
  --title "[feat] FEAT-02 — Afficher la distance dépôt/livraison par rapport à une position de référence" \
  --label "priority: p2,type: feat,area: ui" \
  --body "$(cat <<'EOF'
## Contexte
Une fois les adresses exactes enregistrées (FEAT-01), l'expéditeur qui cherche un trajet doit pouvoir évaluer rapidement si le point de dépôt est accessible depuis chez lui. Ce ticket ajoute l'affichage de la distance entre le point de dépôt (et d'arrivée) d'un trajet et une position de référence choisie par l'utilisateur.

**Prérequis bloquant : FEAT-01 doit être mergé.**

## Fonctionnement attendu

1. Sur la page résultats (`/resultats`), un champ optionnel « Ma position de référence » permet à l'utilisateur de :
   - Cliquer sur « Utiliser ma position » → le navigateur demande l'accès GPS (Geolocation API)
   - OU saisir une adresse manuellement (ex : « 12 rue Voltaire, 69003 Lyon »)
2. Si une position de référence est définie, chaque `CarteTrajet` affiche :
   - Distance au point de départ : `~2,3 km du point de dépôt`
   - Distance au point d'arrivée : `~8,1 km du point de livraison`
3. Si aucune position n'est définie, les distances ne sont pas affichées (comportement actuel).

## Critères d'acceptation

### Géocodage des adresses de trajet (serveur)
- [ ] `prisma/schema.prisma` : ajout de `latDepart Float?`, `lngDepart Float?`, `latArrivee Float?`, `lngArrivee Float?` sur `Trip`
- [ ] À la création d'un trajet (`PublierTrajet`), les coordonnées sont géocodées via l'API Nominatim (OpenStreetMap, gratuite, sans clé API) et persistées
- [ ] Si le géocodage échoue (adresse non trouvée), la création réussit quand même — les coordonnées restent `null`
- [ ] Le géocodage se fait côté serveur uniquement (dans `TrajetRepositoryPrisma` ou une infrastructure dédiée)

### Calcul de distance (client)
- [ ] Une fonction pure `calculerDistanceKm(lat1, lng1, lat2, lng2): number` est créée dans `src/commun/utils/distance.ts` (formule de Haversine — aucune librairie)
- [ ] `TrajetResultat` (domain) expose `latDepart`, `lngDepart`, `latArrivee`, `lngArrivee` (nullable)

### Interface expéditeur (résultats de recherche)
- [ ] Un composant `PositionReference` (Client Component) permet de : saisir une adresse OU cliquer sur « Ma position GPS »
- [ ] La position de référence est stockée dans un `useState` dans `resultats/page.tsx` (ou via `searchParams` URL)
- [ ] `CarteTrajet` reçoit des props optionnelles `distanceDepartKm?: number` et `distanceArriveeKm?: number`
- [ ] Si les props sont définies, deux badges gris s'affichent sous l'itinéraire : `~2,3 km départ` · `~8,1 km arrivée`
- [ ] Les distances sont arrondies à 1 décimale et affichées en km si ≥ 1 km, en m si < 1 km
- [ ] Si les coordonnées du trajet sont nulles, les distances ne sont pas affichées

## Fichiers concernés
- `prisma/schema.prisma` (modification — 4 champs coordonnées sur `Trip`)
- `src/commun/utils/distance.ts` (nouveau — formule Haversine)
- `src/trajets/infrastructure/TrajetRepositoryPrisma.ts` (modification — géocodage Nominatim + persistance lat/lng)
- `src/trajets/domain/Trajet.ts` (modification — coordonnées dans `TrajetResultat`)
- `components/trajets/CarteTrajet.tsx` (modification — props distance + badges)
- `components/commun/PositionReference.tsx` (nouveau — Client Component saisie/GPS)
- `app/(public)/resultats/page.tsx` (modification — intégration `PositionReference`)

## Notes techniques
- **Nominatim API** : `https://nominatim.openstreetmap.org/search?q=<adresse>&format=json&limit=1` — gratuite, sans clé, politique d'usage : 1 req/s max (acceptable car utilisée uniquement à la publication d'un trajet)
- **Haversine** (aucune librairie) :
  ```ts
  const R = 6371; // km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180) * Math.cos(lat2*Math.PI/180) * Math.sin(dLng/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  ```
- **Geolocation API** : `navigator.geolocation.getCurrentPosition()` — Client Component uniquement, pas de lib
- Le géocodage de la position de référence saisie manuellement se fait côté client via Nominatim (fetch direct depuis le browser — CORS permissif sur Nominatim)
- Aucune carte, aucun SDK cartographique — distances textuelles uniquement
- ⚠️ Changement BDD — après merge : `npx prisma generate` + `npx prisma db push`
- Version ciblée : `v1.3.0`
EOF
)"

echo "✓ FEAT-02 créé"

# ── UI-17 — Aide au remplissage : catalogue véhicules + auto-fill capacités ──
gh issue create \
  --title "[ui] UI-17 — Aide au remplissage : catalogue véhicules avec auto-fill capacités" \
  --label "priority: p1,type: design,area: ui" \
  --body "$(cat <<'EOF'
## Contexte
Le formulaire d'ajout de véhicule (`FormulaireAjoutVehicule`) demande à l'utilisateur de saisir manuellement la marque, le modèle, le poids max et le volume max. C'est une friction inutile : le transporteur doit chercher les specs de son véhicule ailleurs.

Ce ticket remplace les champs texte libres par des sélecteurs en cascade (marque → modèle) basés sur un catalogue statique intégré au projet, et pré-remplit automatiquement les capacités connues du véhicule sélectionné.

## Comportement attendu

```
1. Sélection du type → filtre le catalogue (CAR / VAN / TRUCK)
2. Sélection de la marque → liste des modèles correspondants
3. Sélection du modèle → auto-remplit :
     - Volume max (m³)  ← volume de chargement estimé
     - Poids max (kg)   ← charge utile estimée
4. L'utilisateur peut ajuster les valeurs pré-remplies
```

## Catalogue à créer (`src/commun/data/catalogueVehicules.ts`)

Fichier TypeScript statique (aucune API externe), couvrant les véhicules les plus courants en France :

**Voitures (CAR)** — exemples de modèles à inclure :
| Marque | Modèle | Volume coffre (L → m³) | Charge utile (kg) |
|--------|--------|------------------------|-------------------|
| Renault | Clio | 391 L → 0.39 | 400 |
| Renault | Mégane Berline | 384 L → 0.38 | 430 |
| Peugeot | 208 | 311 L → 0.31 | 390 |
| Peugeot | 308 | 412 L → 0.41 | 440 |
| Citroën | C3 | 300 L → 0.30 | 380 |
| Volkswagen | Golf | 380 L → 0.38 | 430 |
| Toyota | Yaris | 286 L → 0.29 | 360 |
| Ford | Focus | 375 L → 0.38 | 440 |
| ... (20+ modèles voiture) | | | |

**Camionnettes (VAN)** — exemples :
| Marque | Modèle | Volume (m³) | Charge utile (kg) |
|--------|--------|-------------|-------------------|
| Renault | Kangoo | 3.0 | 640 |
| Renault | Trafic L1 | 5.2 | 1 000 |
| Peugeot | Partner | 3.3 | 800 |
| Citroën | Berlingo | 3.3 | 800 |
| Volkswagen | Caddy | 3.2 | 700 |
| Ford | Transit Connect | 2.9 | 760 |
| ... (15+ modèles camionnette) | | | |

**Camions (TRUCK)** — exemples :
| Marque | Modèle | Volume (m³) | Charge utile (kg) |
|--------|--------|-------------|-------------------|
| Renault | Master L3H2 | 13.0 | 1 200 |
| Peugeot | Boxer L3H2 | 13.0 | 1 300 |
| Mercedes | Sprinter L3H2 | 14.0 | 1 400 |
| Ford | Transit L3H2 | 11.5 | 1 300 |
| ... (10+ modèles camion) | | | |

## Critères d'acceptation
- [ ] `src/commun/data/catalogueVehicules.ts` créé avec au moins 45 entrées (20 CAR + 15 VAN + 10 TRUCK)
- [ ] Le type exporté `EntreeVehicule` contient : `marque`, `modele`, `type: TypeVehicule`, `volumeM3: number`, `poidsMaxKg: number`
- [ ] `FormulaireAjoutVehicule` : le champ « Marque » devient un `<select>` listant les marques disponibles pour le type sélectionné (dédupliquées, triées alphabétiquement)
- [ ] Le champ « Modèle » devient un `<select>` filtré par la marque sélectionnée
- [ ] À la sélection d'un modèle, `volumeMaxM3` et `poidsMaxKg` sont pré-remplis automatiquement via `useState`
- [ ] Les champs pré-remplis restent modifiables (l'utilisateur peut corriger la valeur)
- [ ] Un texte d'aide sous les champs capacité : `"Valeur estimée — à ajuster si votre véhicule est aménagé"`
- [ ] Si le type change après sélection d'un modèle, les sélections marque/modèle sont réinitialisées
- [ ] L'option « Autre » est disponible en bas de chaque liste → repasse en input texte libre
- [ ] TypeScript sans erreurs ni `any`

## Fichiers concernés
- `src/commun/data/catalogueVehicules.ts` (nouveau — catalogue statique ~80 lignes)
- `components/utilisateurs/FormulaireAjoutVehicule.tsx` (modification — sélecteurs cascade + auto-fill)

## Notes techniques
- Le catalogue est un simple `const CATALOGUE: EntreeVehicule[]` exporté — aucune API, aucun fetch
- Marques uniques par type : `[...new Set(CATALOGUE.filter(v => v.type === type).map(v => v.marque))].sort()`
- Modèles filtrés : `CATALOGUE.filter(v => v.type === type && v.marque === marqueSelectionnee)`
- Le fichier dépasse probablement 200 lignes avec les données → il est accepté car c'est un fichier de données pur (pas de logique)
- Ce ticket ne touche aucun use case ni aucune route API
- Version ciblée : `v1.3.0`
EOF
)"

echo "✓ UI-17 créé"

# ── UI-18 — Aide au remplissage : hints et placeholders sur tous les formulaires ──
gh issue create \
  --title "[ui] UI-18 — Aide au remplissage : hints et placeholders sur tous les formulaires" \
  --label "priority: p2,type: design,area: ui" \
  --body "$(cat <<'EOF'
## Contexte
Les formulaires de l'application manquent de guidage pour l'utilisateur : champs sans exemple, unités peu visibles, aucun texte d'aide contextuel. Ce ticket ajoute des hints, placeholders et textes d'aide sur tous les formulaires de saisie.

**Ne pas confondre avec UI-17** (catalogue véhicules avec auto-fill) — ce ticket couvre les autres formulaires et les améliorations génériques.

## Formulaires concernés

### FormulaireNouveauTrajet (publication de trajet)
- [ ] Champ capacité kg : placeholder `"ex : 200"`, hint sous le champ `"Poids total que vous pouvez transporter"`
- [ ] Champ volume m³ : placeholder `"ex : 1.5"`, hint `"Volume de chargement disponible (coffre vide)"`, lien `"Comment calculer mon volume ?"` qui ouvre un tooltip explicatif
- [ ] Champ prix : placeholder `"ex : 50"`, hint `"Prix total pour l'expéditeur — pas de commission TRUCKMI"`
- [ ] Champ date : min = aujourd'hui (empêche de saisir une date passée côté UI)
- [ ] Champ description : placeholder `"ex : Trajet régulier Paris–Lyon, colis fragiles acceptés, pas d'animaux"`

### FormulaireNouvelleExpedition (publication demande transport)
- [ ] Champ poids (kg) : placeholder `"ex : 25"`, hint `"Poids total de tous vos colis"`
- [ ] Champ volume (m³) : placeholder `"ex : 0.3"`, hint sous le champ avec tableau de référence visuel :
  ```
  Boîte à chaussures ≈ 0.01 m³
  Valise cabine      ≈ 0.04 m³
  Carton déménagement≈ 0.10 m³
  Meuble TV          ≈ 0.30 m³
  ```
- [ ] Champ date souhaitée : min = aujourd'hui

### FormulaireAjoutVehicule (hors UI-17)
- [ ] Champ immatriculation : placeholder `"AB-123-CD"`, validation format regex côté UI (affiche erreur inline si format incorrect)

### Formulaires d'authentification
- [ ] Page inscription : hint sous le sélecteur de rôle expliquant chaque rôle en une phrase :
  - Expéditeur : `"Vous avez des colis à envoyer"`
  - Transporteur : `"Vous effectuez des trajets et pouvez transporter des colis"`
  - Les deux : `"Vous faites les deux selon les situations"`

## Critères d'acceptation
- [ ] Tous les champs numériques ont un placeholder avec un exemple réaliste
- [ ] Tous les hints sont en `text-xs text-slate-400 mt-1`
- [ ] Le tooltip volume m³ dans le formulaire trajet est un `<details>` natif HTML ou un simple `<span title="...">` — aucune librairie
- [ ] La validation format immatriculation est côté UI uniquement (`/^[A-Z]{2}-\d{3}-[A-Z]{2}$/.test(...)`) — le backend continue de valider via Zod
- [ ] Les dates passées sont bloquées côté UI via `min={new Date().toISOString().split("T")[0]}`
- [ ] Aucune régression sur les validations existantes
- [ ] TypeScript sans erreurs ni `any`

## Fichiers concernés
- `components/trajets/FormulaireNouveauTrajet.tsx` (modification)
- `components/expeditions/FormulaireNouvelleExpedition.tsx` (modification)
- `components/utilisateurs/FormulaireAjoutVehicule.tsx` (modification — immatriculation)
- `app/(auth)/inscription/page.tsx` ou `SelecteurRole.tsx` (modification — hints rôles)

## Notes techniques
- Les hints volume m³ sont des constantes statiques dans le composant — pas de state, pas d'API
- Ne pas ajouter de librairie de tooltip (Radix, Floating UI) pour des hints aussi simples
- Ce ticket ne touche aucun use case ni aucune route API
- Version ciblée : `v1.3.0`
EOF
)"

echo "✓ UI-18 créé"

# ── FIX-02 — Middleware auth : protéger toutes les routes /dashboard ──
gh issue create \
  --title "[fix] FIX-02 — Middleware Next.js : protéger toutes les routes /dashboard" \
  --label "priority: p0,type: fix,area: ui" \
  --body "$(cat <<'EOF'
## Contexte
Il n'existe pas de `middleware.ts` à la racine du projet. Les routes `/dashboard/*` sont protégées au cas par cas par un `redirect("/login")` dans chaque Server Component. Si une nouvelle page est ajoutée sans ce redirect, elle est publiquement accessible. C'est une faille de sécurité structurelle.

Un middleware Next.js intercepte **toutes** les requêtes avant le rendu et redirige vers `/login` si la session Supabase est absente — une seule ligne de défense centrale.

## Critères d'acceptation
- [ ] `middleware.ts` créé à la racine du projet
- [ ] Toutes les routes matchant `/dashboard/**`, `/trajets/**`, `/reservations/**`, `/expeditions/**`, `/messagerie/**`, `/profil/**` redirigent vers `/login` si la session Supabase est absente
- [ ] Les routes publiques (`/`, `/login`, `/inscription`, `/recherche`, `/resultats`, `/api/**`) ne sont pas affectées
- [ ] Le middleware utilise `createServerClient` de `@supabase/ssr` pour lire la session depuis les cookies
- [ ] Les redirects des Server Components existants (`if (!authUser) redirect("/login")`) peuvent rester comme double sécurité — ne pas les supprimer
- [ ] TypeScript sans erreurs ni `any`

## Fichiers concernés
- `middleware.ts` (nouveau — racine du projet)

## Notes techniques
- Pattern officiel Supabase + Next.js App Router : `createServerClient` dans le middleware avec `cookies()` de `next/headers`
- Le `config.matcher` doit exclure `/_next/`, `/api/auth/`, les fichiers statiques
- Ce ticket ne touche aucun use case ni aucune route API
- Version ciblée : `v1.3.0`
EOF
)"

echo "✓ FIX-02 créé"

# ── FIX-03 — Gestion automatique du statut Trip (FULL / OPEN) ────────
gh issue create \
  --title "[fix] FIX-03 — Statut trajet : passage automatique FULL/OPEN selon capacité" \
  --label "priority: p0,type: fix,area: ui" \
  --body "$(cat <<'EOF'
## Contexte
Quand un transporteur accepte une réservation, la capacité du trajet (`availableKg`, `availableM3`) n'est pas décrémentée et le statut du trajet ne passe jamais à `FULL`. Inversement, quand une réservation est refusée ou annulée, la capacité n'est pas restituée. Le système de capacité est incohérent en production.

## Comportement attendu
- `AccepterReservation` → décrémenter `availableKg`/`availableM3` du trajet → si capacité ≤ 0 : passer le trajet à `FULL`
- `RefuserReservation` / `AnnulerReservation` (FEAT-03) → restituer la capacité → si trajet était `FULL` : repasser à `OPEN`

## Critères d'acceptation
- [ ] Le use case `AccepterReservation` met à jour `availableKg` et `availableM3` du trajet en soustrayant le poids et volume de la `ShipmentRequest` associée
- [ ] Si après décrémentation `availableKg <= 0` ou `availableM3 <= 0` : le statut du `Trip` passe à `FULL`
- [ ] Le use case `RefuserReservation` restitue la capacité (`availableKg += weightKg`, `availableM3 += volumeM3`) et repasse le trip à `OPEN` s'il était `FULL`
- [ ] Les deux mises à jour (Booking + Trip) sont dans la même transaction Prisma (`prisma.$transaction`)
- [ ] TypeScript sans erreurs ni `any`

## Fichiers concernés
- `src/reservations/usecases/AccepterReservation.ts` (modification)
- `src/reservations/usecases/RefuserReservation.ts` (modification)
- `src/reservations/infrastructure/ReservationRepositoryPrisma.ts` (modification — transaction)
- `src/reservations/domain/ReservationRepository.ts` (modification — signature si nécessaire)

## Notes techniques
- Utiliser `prisma.$transaction([...])` pour atomicité : si le update Trip échoue, le update Booking est annulé
- La capacité à restituer se lit depuis `Booking.shipmentRequest.weightKg` et `volumeM3` — faire un `include` ou `select` au moment de la transaction
- Ne pas modifier `schema.prisma` — tous les champs existent déjà
- Version ciblée : `v1.3.0`
EOF
)"

echo "✓ FIX-03 créé"

# ── FIX-04 — Rate limiting sur les routes API ────────────────────────
gh issue create \
  --title "[fix] FIX-04 — Rate limiting sur les routes API pour éviter les abus" \
  --label "priority: p1,type: fix,area: ui" \
  --body "$(cat <<'EOF'
## Contexte
Aucune limite de débit n'est appliquée sur les routes API (`/api/trajets`, `/api/reservations`, etc.). N'importe qui peut spammer ces routes sans restriction, ce qui génère des coûts Supabase/Prisma non maîtrisés et expose l'application aux abus.

📦 **Nouvelle librairie requise : à confirmer avant implémentation.** Option recommandée : `@upstash/ratelimit` + `@upstash/redis` (gratuit jusqu'à 10 000 req/jour, compatible Vercel Edge).

## Critères d'acceptation
- [ ] Un helper `src/commun/infrastructure/rateLimit.ts` est créé et encapsule la logique de rate limiting
- [ ] Routes protégées et limites :
  - `POST /api/trajets` → 10 req / minute / IP
  - `POST /api/reservations` → 20 req / minute / IP
  - `POST /api/expeditions` → 10 req / minute / IP
  - `POST /api/avis` → 5 req / minute / IP
  - `POST /api/messagerie/[id]` → 30 req / minute / IP
  - `POST /api/auth/login` → 5 req / minute / IP (anti brute-force)
- [ ] Si la limite est dépassée : réponse `429 Too Many Requests` avec header `Retry-After`
- [ ] Les routes GET publiques (recherche, résultats) ne sont pas rate-limitées
- [ ] TypeScript sans erreurs ni `any`

## Fichiers concernés
- `src/commun/infrastructure/rateLimit.ts` (nouveau)
- `app/api/trajets/route.ts` (modification — ajout rate limit sur POST)
- `app/api/reservations/route.ts` (modification)
- `app/api/expeditions/route.ts` (modification)
- `app/api/avis/route.ts` (modification)
- `app/api/messagerie/[reservationId]/route.ts` (modification)
- `app/api/auth/login/route.ts` (modification)

## Notes techniques
- Alternative sans Redis si Upstash non retenu : rate limiting en mémoire avec un `Map` dans le middleware Next.js (non persistant entre instances mais suffisant pour un MVP)
- La décision sur la librairie doit être prise avant d'écrire le code — attendre confirmation
- Version ciblée : `v1.3.0`
EOF
)"

echo "✓ FIX-04 créé"

# ── FIX-05 — Recherche et résultats 100% publics sans connexion ──────
gh issue create \
  --title "[fix] FIX-05 — Recherche et résultats de trajets accessibles sans connexion" \
  --label "priority: p1,type: fix,area: ui" \
  --body "$(cat <<'EOF'
## Contexte
Les pages `/recherche` et `/resultats` existent dans le groupe `(public)` mais il faut vérifier qu'elles ne redirigent pas vers `/login` quand l'utilisateur n'est pas connecté. Un visiteur non connecté doit pouvoir rechercher et voir les trajets disponibles — c'est le premier argument de vente du site et un levier SEO majeur.

Le bouton « Réserver » sur une `CarteTrajet` doit rediriger vers `/login?redirect=/reservations/nouvelle?trajetId=...` si l'utilisateur n'est pas connecté.

## Critères d'acceptation
- [ ] `/recherche` est accessible sans connexion — aucun redirect vers `/login`
- [ ] `/resultats?depart=...&arrivee=...` est accessible sans connexion — les trajets s'affichent
- [ ] Le bouton « Réserver » sur `CarteTrajet` :
  - Si connecté → comportement actuel (formulaire réservation)
  - Si non connecté → redirige vers `/login?redirect=/reservations/nouvelle?trajetId=[id]`
- [ ] Après connexion, le redirect ramène l'utilisateur sur le formulaire de réservation
- [ ] La page `/login` lit le paramètre `redirect` et redirige après connexion réussie
- [ ] Le middleware `FIX-02` exclut bien `/recherche` et `/resultats` de la protection
- [ ] TypeScript sans erreurs ni `any`

## Fichiers concernés
- `middleware.ts` (vérification — FIX-02 doit exclure ces routes)
- `components/trajets/CarteTrajet.tsx` (modification — bouton conditionnel connecté/non-connecté)
- `app/(auth)/login/page.tsx` (modification — lecture param `redirect` et redirect post-login)
- `app/api/auth/login/route.ts` (modification — renvoyer le `redirect` dans la réponse)

## Notes techniques
- Passer la session en prop depuis le Server Component parent vers `CarteTrajet` : `estConnecte: boolean`
- Le paramètre `redirect` dans l'URL de login doit être encodé : `encodeURIComponent(...)`
- Version ciblée : `v1.3.0`
EOF
)"

echo "✓ FIX-05 créé"

# ── FEAT-03 — Annulation réservation par l'expéditeur ─────────────────
gh issue create \
  --title "[feat] FEAT-03 — Annulation de réservation par l'expéditeur" \
  --label "priority: p1,type: feat,area: ui" \
  --body "$(cat <<'EOF'
## Contexte
Un expéditeur qui a créé une réservation `PENDING` ne peut pas l'annuler. Si l'utilisateur a fait une erreur (mauvais trajet, mauvaise date), il est bloqué. L'annulation est une fonctionnalité indispensable pour tout flux de réservation.

**Règle métier :** une réservation ne peut être annulée que si elle est en statut `PENDING`. Une réservation `ACCEPTED` ou `DELIVERED` ne peut plus être annulée par l'expéditeur (nécessite une médiation — hors périmètre v1).

## Critères d'acceptation
- [ ] Le use case `AnnulerReservation` est créé (commande CQS)
- [ ] `AnnulerReservation` vérifie que la réservation est en statut `PENDING` — sinon lève une erreur métier `ANNULATION_IMPOSSIBLE`
- [ ] `AnnulerReservation` vérifie que l'utilisateur demandeur est bien l'expéditeur de la réservation — sinon lève `NON_AUTORISE`
- [ ] Le statut passe à `CANCELLED`
- [ ] La capacité du trajet est restituée (identique à FIX-03 pour `RefuserReservation`)
- [ ] `PATCH /api/reservations/[id]` avec `action: "ANNULER"` est ajouté (ou un endpoint dédié)
- [ ] Sur la page `/reservations/[id]` : un bouton « Annuler ma réservation » apparaît si le statut est `PENDING` ET l'utilisateur est l'expéditeur
- [ ] Confirmation avant annulation : dialog natif `confirm()` ou composant inline
- [ ] Après annulation : redirection vers `/reservations` avec message de succès
- [ ] TypeScript sans erreurs ni `any`

## Fichiers concernés
- `src/reservations/usecases/AnnulerReservation.ts` (nouveau — commande)
- `src/reservations/domain/ReservationRepository.ts` (modification — ajout méthode `annuler`)
- `src/reservations/infrastructure/ReservationRepositoryPrisma.ts` (modification)
- `app/api/reservations/[id]/route.ts` (modification — ajout action ANNULER)
- `app/(dashboard)/reservations/[id]/page.tsx` (modification — bouton annulation conditionnel)
- `app/(dashboard)/reservations/[id]/BoutonsAction.tsx` (modification)

## Notes techniques
- Réutiliser le pattern de `AccepterReservation` / `RefuserReservation` pour la transaction (FIX-03)
- Le bouton annulation n'est visible que si `booking.status === "PENDING"` ET `booking.senderId === utilisateur.id`
- Envoyer un email de notification au transporteur via Resend quand une réservation est annulée
- Version ciblée : `v1.3.0`
EOF
)"

echo "✓ FEAT-03 créé"

# ── FEAT-04 — Notifications email : cycle de vie complet ─────────────
gh issue create \
  --title "[feat] FEAT-04 — Notifications email : audit et couverture complète du cycle de vie" \
  --label "priority: p1,type: feat,area: ui" \
  --body "$(cat <<'EOF'
## Contexte
Resend est en place mais la couverture des emails transactionnels n'est pas complète. Sans email de notification, les utilisateurs ne reviennent pas sur le site — ils ne savent pas qu'une action attend leur réponse.

## Matrice des emails attendus

| Événement | Destinataire | Statut actuel |
|-----------|-------------|---------------|
| Nouvelle réservation créée | Transporteur | ✅ existant |
| Réservation acceptée | Expéditeur | ✅ existant |
| Réservation refusée | Expéditeur | ✅ existant |
| Livraison confirmée | Expéditeur + Transporteur | ✅ existant |
| Réservation annulée par expéditeur | Transporteur | ❌ manquant |
| Nouveau message reçu | Autre participant | ❌ manquant |
| Trajet compatible trouvé (matching) | Expéditeur | ❌ manquant (FEAT-05) |
| Inscription confirmée (bienvenue) | Nouvel utilisateur | ❌ manquant |
| Rappel réservation PENDING > 24h | Transporteur | ❌ manquant |

## Critères d'acceptation
- [ ] Email « Réservation annulée » envoyé au transporteur quand `AnnulerReservation` (FEAT-03) est exécuté
- [ ] Email « Nouveau message » envoyé au destinataire quand `EnvoyerMessage` est exécuté — avec un extrait du message et un lien vers la conversation (throttle : 1 email max par heure par réservation)
- [ ] Email « Bienvenue sur TRUCKMI » envoyé à l'inscription (`InscrireUtilisateur`) avec les prochaines étapes selon le rôle
- [ ] Tous les emails contiennent : logo TRUCKMI, lien CTA orange vers l'action concernée, footer avec lien de désinscription (RGPD)
- [ ] Les templates email sont dans `src/commun/infrastructure/emails/` — un fichier par template
- [ ] TypeScript sans erreurs ni `any`

## Fichiers concernés
- `src/commun/infrastructure/emails/EmailBienvenue.ts` (nouveau)
- `src/commun/infrastructure/emails/EmailNouveauMessage.ts` (nouveau)
- `src/commun/infrastructure/emails/EmailReservationAnnulee.ts` (nouveau)
- `src/utilisateurs/usecases/InscrireUtilisateur.ts` (modification — appel email bienvenue)
- `src/messagerie/usecases/EnvoyerMessage.ts` (modification — appel email nouveau message)
- `src/reservations/usecases/AnnulerReservation.ts` (modification — appel email)

## Notes techniques
- Templates React Email (si déjà utilisé) ou strings HTML simples via Resend
- Le throttle sur l'email « Nouveau message » peut être géré avec un champ `derniereNotifAt` en mémoire ou en base — privilégier la simplicité : envoyer uniquement si le dernier message de la conversation date de plus de 1h
- Ne pas envoyer d'email si l'expéditeur et le destinataire du message sont la même personne
- Version ciblée : `v1.3.0`
EOF
)"

echo "✓ FEAT-04 créé"

# ── FEAT-05 — Matching automatique expédition ↔ trajet ───────────────
gh issue create \
  --title "[feat] FEAT-05 — Matching automatique : notifier les expéditeurs quand un trajet compatible est publié" \
  --label "priority: p1,type: feat,area: ui" \
  --body "$(cat <<'EOF'
## Contexte
Actuellement, un expéditeur publie une demande de transport et attend passivement. Il doit revenir sur le site régulièrement pour voir si un trajet compatible est apparu. Personne n'est notifié automatiquement.

Ce ticket implémente le matching : à chaque nouveau trajet publié, le système recherche les demandes de transport compatibles et notifie les expéditeurs concernés par email.

## Règles de compatibilité
Un trajet `T` est compatible avec une demande `D` si :
- `T.cityFrom` correspond à `D.cityFrom` (matching insensible à la casse)
- `T.cityTo` correspond à `D.cityTo`
- `T.date >= D.date` (le trajet part après ou le jour de la date souhaitée)
- `T.availableKg >= D.weightKg`
- `T.availableM3 >= D.volumeM3` (si volumeM3 renseigné)
- `D.status === "OPEN"` (demande non encore matchée)

## Critères d'acceptation
- [ ] Le use case `TrouverExpeditionsCompatibles` (requête) est créé — prend un `tripId` et retourne les `ShipmentRequest` compatibles
- [ ] `PublierTrajet` appelle `TrouverExpeditionsCompatibles` après création du trajet
- [ ] Pour chaque expédition compatible trouvée (max 10) : un email « Trajet trouvé » est envoyé à l'expéditeur avec le lien vers le trajet et un CTA « Réserver »
- [ ] Si aucune expédition compatible : aucun email, aucune erreur
- [ ] L'expéditeur n'est pas notifié s'il a déjà une réservation active (`PENDING` ou `ACCEPTED`) sur ce trajet
- [ ] Le matching est limité à 10 notifications par trajet publié (éviter le spam si beaucoup de demandes compatibles)
- [ ] TypeScript sans erreurs ni `any`

## Fichiers concernés
- `src/expeditions/usecases/TrouverExpeditionsCompatibles.ts` (nouveau — requête)
- `src/expeditions/domain/ExpeditionRepository.ts` (modification — ajout méthode `trouverCompatibles`)
- `src/expeditions/infrastructure/ExpeditionRepositoryPrisma.ts` (modification)
- `src/trajets/usecases/PublierTrajet.ts` (modification — appel matching post-création)
- `src/commun/infrastructure/emails/EmailTrajetTrouve.ts` (nouveau)

## Notes techniques
- `TrouverExpeditionsCompatibles` est une **requête** CQS — elle ne modifie rien
- Le matching est synchrone et exécuté dans le même appel que `PublierTrajet` — si le matching échoue, le trajet est quand même créé (try/catch autour du bloc matching)
- Ne pas modifier `schema.prisma` — tous les champs nécessaires existent
- Version ciblée : `v1.3.0`
EOF
)"

echo "✓ FEAT-05 créé"

# ── FEAT-06 — Profil public transporteur ──────────────────────────────
gh issue create \
  --title "[feat] FEAT-06 — Page profil public transporteur accessible sans connexion" \
  --label "priority: p1,type: feat,area: ui" \
  --body "$(cat <<'EOF'
## Contexte
Un expéditeur qui voit une `CarteTrajet` dans les résultats de recherche ne peut pas consulter le profil du transporteur avant de réserver. Pas d'historique, pas d'avis visibles, pas de confiance. La page `/avis/[utilisateurId]` existe mais est dans le groupe `(dashboard)` — elle nécessite une connexion.

Ce ticket crée une page publique `/transporteurs/[id]` accessible sans connexion, avec les informations de confiance du transporteur.

## Maquette visuelle attendue
```
┌──────────────────────────────────────────────────────┐
│  [Avatar initiales]  Jean D.                         │
│  Transporteur · Membre depuis mars 2026              │
│  ★ 4.8 · 12 avis                                    │
├──────────────────────────────────────────────────────┤
│  Trajets actifs                                      │
│  [CarteTrajet] Paris → Lyon · 15 avr · 120 €        │
│  [CarteTrajet] Lyon → Marseille · 18 avr · 90 €     │
├──────────────────────────────────────────────────────┤
│  Avis reçus                                          │
│  ★★★★★  "Très professionnel, colis arrivé intact"   │
│  ★★★★☆  "Ponctuel et sympa"                         │
└──────────────────────────────────────────────────────┘
```

## Critères d'acceptation
- [ ] La route `app/(public)/transporteurs/[id]/page.tsx` est créée (Server Component, pas de connexion requise)
- [ ] La page affiche : nom (prénom + initiale nom), date d'inscription, note moyenne, nombre d'avis
- [ ] La page affiche les 3 trajets `OPEN` du transporteur avec `CarteTrajet`
- [ ] La page affiche les 5 derniers avis reçus avec `CarteAvis` (existant — UI-12)
- [ ] Si l'ID ne correspond pas à un transporteur existant → `notFound()` Next.js
- [ ] `CarteTrajet` dans les résultats de recherche contient un lien « Voir le profil » vers cette page
- [ ] La page a des meta tags dynamiques pour le SEO : `"Jean D. — Transporteur TRUCKMI · ★ 4.8"`
- [ ] Le nom de famille est tronqué à l'initiale pour la confidentialité : « Jean D. »
- [ ] TypeScript sans erreurs ni `any`

## Fichiers concernés
- `app/(public)/transporteurs/[id]/page.tsx` (nouveau)
- `src/utilisateurs/usecases/ObtenirProfilPublicTransporteur.ts` (nouveau — requête)
- `src/utilisateurs/domain/UtilisateurRepository.ts` (modification — ajout méthode profil public)
- `src/utilisateurs/infrastructure/UtilisateurRepositoryPrisma.ts` (modification)
- `components/trajets/CarteTrajet.tsx` (modification — lien profil transporteur)
- `middleware.ts` (vérification — `/transporteurs/**` doit être exclu de la protection auth)

## Notes techniques
- `ObtenirProfilPublicTransporteur` est une **requête** CQS — données limitées au strict nécessaire (pas d'email, pas de téléphone)
- Le `select` Prisma ne doit jamais retourner `email` ni `phone` sur un profil public
- Version ciblée : `v1.3.0`
EOF
)"

echo "✓ FEAT-06 créé"

# ── FEAT-07 — RGPD : politique de confidentialité + suppression compte ─
gh issue create \
  --title "[feat] FEAT-07 — RGPD : politique de confidentialité et suppression de compte" \
  --label "priority: p1,type: feat,area: ui" \
  --body "$(cat <<'EOF'
## Contexte
Toute application collectant des données personnelles en France est soumise au RGPD. Deux obligations minimales doivent être couvertes avant toute mise en ligne publique : informer les utilisateurs de l'utilisation de leurs données (politique de confidentialité) et leur permettre de supprimer leur compte.

## Critères d'acceptation

### Page Politique de confidentialité
- [ ] `app/(public)/confidentialite/page.tsx` créée, accessible sans connexion
- [ ] Contenu minimal requis : données collectées, finalité, durée de conservation, droits de l'utilisateur (accès, rectification, suppression), contact DPO (email générique)
- [ ] Lien vers `/confidentialite` ajouté dans le footer de la landing page (`app/(public)/layout.tsx`)
- [ ] Lien vers `/confidentialite` ajouté dans la page d'inscription (`app/(auth)/inscription/page.tsx`) avec case à cocher obligatoire « J'accepte la politique de confidentialité »

### Suppression de compte
- [ ] Un bouton « Supprimer mon compte » est disponible sur la page `/profil`
- [ ] Cliquer ouvre une confirmation : saisir « SUPPRIMER » pour valider (évite les suppressions accidentelles)
- [ ] Le use case `SupprimerCompte` est créé — supprime l'utilisateur dans Supabase Auth ET dans la table `users` Prisma (cascade sur toutes les relations)
- [ ] `DELETE /api/utilisateurs/[id]` est implémenté, authentifié, et vérifie que l'utilisateur supprime bien son propre compte
- [ ] Après suppression : l'utilisateur est redirigé vers `/` avec session invalidée
- [ ] TypeScript sans erreurs ni `any`

## Fichiers concernés
- `app/(public)/confidentialite/page.tsx` (nouveau)
- `app/(public)/layout.tsx` (modification — lien footer)
- `app/(auth)/inscription/page.tsx` (modification — case à cocher)
- `app/(dashboard)/profil/page.tsx` (modification — bouton suppression)
- `src/utilisateurs/usecases/SupprimerCompte.ts` (nouveau — commande)
- `app/api/utilisateurs/[id]/route.ts` (modification — ajout DELETE)

## Notes techniques
- La suppression Supabase Auth se fait via `supabase.auth.admin.deleteUser(userId)` avec la `SERVICE_ROLE_KEY` (côté serveur uniquement)
- La suppression Prisma cascade automatiquement grâce aux `onDelete: Cascade` définis dans le schéma
- La case à cocher RGPD à l'inscription doit être validée côté serveur (Zod : `accepteConditions: z.literal(true)`)
- Version ciblée : `v1.3.0`
EOF
)"

echo "✓ FEAT-07 créé"

# ── FEAT-08 — SEO dynamique : metadata et OpenGraph par page ──────────
gh issue create \
  --title "[feat] FEAT-08 — SEO dynamique : metadata et OpenGraph sur toutes les pages publiques" \
  --label "priority: p2,type: feat,area: ui" \
  --body "$(cat <<'EOF'
## Contexte
Les pages publiques de TRUCKMI n'ont pas de metadata SEO dynamiques. Un trajet publié sur TRUCKMI n'est pas indexable par Google avec une description pertinente. Sans SEO, pas de trafic organique.

## Critères d'acceptation

### Metadata globales (`app/layout.tsx`)
- [ ] `title` par défaut : `"TRUCKMI — Transport collaboratif entre particuliers"`
- [ ] `description` : `"Trouvez un transporteur pour vos colis ou proposez vos trajets. Marketplace de transport collaboratif."`
- [ ] `openGraph.images` : image OG statique dans `public/og-image.png` (1200×630px)

### Metadata par page
- [ ] Landing `/` : titre `"TRUCKMI — Envoyez malin, transportez utile"`, description marketing
- [ ] Résultats `/resultats?depart=Paris&arrivee=Lyon` : titre dynamique `"Trajets Paris → Lyon — TRUCKMI"`, description `"X trajets disponibles de Paris à Lyon. Réservez en ligne."`
- [ ] Profil public `/transporteurs/[id]` (FEAT-06) : titre `"Jean D. — Transporteur TRUCKMI · ★ 4.8"`, description `"Voir les trajets et avis de Jean D., transporteur vérifié sur TRUCKMI"`
- [ ] Confidentialité `/confidentialite` : `noindex` (ne pas indexer)

### Robots et sitemap
- [ ] `app/robots.ts` créé : autorise l'indexation des pages publiques, bloque `/dashboard/**`, `/api/**`
- [ ] `app/sitemap.ts` créé : génère dynamiquement les URLs des trajets `OPEN` et des profils transporteurs publics

## Fichiers concernés
- `app/layout.tsx` (modification — metadata globales)
- `app/(public)/page.tsx` (modification — metadata)
- `app/(public)/resultats/page.tsx` (modification — metadata dynamiques depuis searchParams)
- `app/(public)/transporteurs/[id]/page.tsx` (modification — metadata dynamiques)
- `app/(public)/confidentialite/page.tsx` (modification — noindex)
- `app/robots.ts` (nouveau)
- `app/sitemap.ts` (nouveau)

## Notes techniques
- Utiliser `generateMetadata()` de Next.js App Router pour les metadata dynamiques
- `sitemap.ts` ne doit pas récupérer plus de 1000 URLs en une requête — paginer si nécessaire
- L'image OG statique est créée une seule fois et placée dans `public/` — pas de génération dynamique
- Version ciblée : `v1.3.0`
EOF
)"

echo "✓ FEAT-08 créé"

# ── UI-19 — Partage post-livraison ────────────────────────────────────
gh issue create \
  --title "[ui] UI-19 — Partage post-livraison : CTA réseaux sociaux après DELIVERED" \
  --label "priority: p2,type: design,area: ui" \
  --body "$(cat <<'EOF'
## Contexte
Après qu'une livraison est confirmée (`DELIVERED`), c'est le moment de satisfaction maximale pour les deux parties. C'est le meilleur moment pour inciter au partage organique. Actuellement, rien n'est affiché après la confirmation de livraison.

## Comportement attendu
Quand le statut d'une réservation passe à `DELIVERED`, la page de détail affiche une bannière de célébration avec des CTAs de partage :

```
┌──────────────────────────────────────────────────────┐
│  🎉 Livraison confirmée !                            │
│  Partagez votre expérience TRUCKMI                   │
│                                                      │
│  [Partager sur X]  [Copier le lien]                  │
│                                                      │
│  → Laisser un avis  (si pas encore laissé)           │
└──────────────────────────────────────────────────────┘
```

## Critères d'acceptation
- [ ] Un composant `BanniereSuccesLivraison.tsx` est créé (Client Component)
- [ ] La bannière s'affiche sur `/reservations/[id]` uniquement si `booking.status === "DELIVERED"`
- [ ] CTA « Partager sur X » : lien `https://x.com/intent/tweet?text=...` avec texte pré-rempli : `"Je viens d'envoyer mon colis Paris → Lyon grâce à @TruckmiFr ! 📦 #transport #collaboratif"`
- [ ] CTA « Copier le lien » : copie l'URL de la page dans le presse-papier avec `navigator.clipboard.writeText()` + feedback visuel « Lien copié ! »
- [ ] Si l'utilisateur n'a pas encore laissé d'avis : un lien « Laisser un avis » est affiché sous les CTAs de partage
- [ ] La bannière a un fond `orange-50`, bordure `orange-200`, texte `orange-800`
- [ ] TypeScript sans erreurs ni `any`

## Fichiers concernés
- `components/reservations/BanniereSuccesLivraison.tsx` (nouveau)
- `app/(dashboard)/reservations/[id]/page.tsx` (modification — affichage conditionnel de la bannière)

## Notes techniques
- Le texte du tweet est encodé via `encodeURIComponent()`
- `navigator.clipboard` requiert HTTPS — fonctionne en production, à tester en local via localhost
- Ce ticket ne touche aucun use case ni aucune route API
- Version ciblée : `v1.3.0`
EOF
)"

echo "✓ UI-19 créé"

# ── FEAT-09 — Programme de parrainage ─────────────────────────────────
gh issue create \
  --title "[feat] FEAT-09 — Programme de parrainage : lien unique + compteur de filleuls" \
  --label "priority: p2,type: feat,area: ui" \
  --body "$(cat <<'EOF'
## Contexte
Le bouche-à-oreille est le canal d'acquisition le plus puissant pour une marketplace. Un programme de parrainage simple — sans récompense monétaire (hors périmètre v1) — permet de mesurer et d'encourager les recommandations entre utilisateurs.

## Fonctionnement
Chaque utilisateur dispose d'un lien de parrainage unique : `truckmi.fr/inscription?ref=[code]`. Quand quelqu'un s'inscrit via ce lien, il est comptabilisé comme filleul du parrain. Le parrain voit son compteur de filleuls sur son profil.

> ⚠️ **Changement BDD** — ajout de `referralCode` et `referredById` sur `User`. Après merge : `npx prisma generate` + `npx prisma db push`.

## Critères d'acceptation

### BDD
- [ ] `prisma/schema.prisma` : ajout de `referralCode String @unique` (généré automatiquement à l'inscription) et `referredById String?` (ID du parrain) sur `User`

### Inscription
- [ ] `InscrireUtilisateur` génère un `referralCode` unique (ex: `nanoid(8)` ou `crypto.randomUUID().slice(0, 8)`)
- [ ] Si `?ref=[code]` est présent dans l'URL d'inscription, `referredById` est renseigné avec l'ID du parrain correspondant
- [ ] Si le code parrain n'existe pas : l'inscription réussit quand même sans `referredById`

### Profil
- [ ] Sur la page `/profil` : section « Mon lien de parrainage » avec le lien complet et un bouton « Copier »
- [ ] Le nombre de filleuls est affiché : `X personne(s) inscrite(s) grâce à vous`

### Tableau de bord
- [ ] Un `StatCard` « Filleuls » (icône `UsersIcon`) est ajouté dans la section transporteur/expéditeur du dashboard si l'utilisateur a au moins 1 filleul

## Fichiers concernés
- `prisma/schema.prisma` (modification — 2 champs sur `User`)
- `src/utilisateurs/usecases/InscrireUtilisateur.ts` (modification — génération code + attribution parrain)
- `src/utilisateurs/domain/UtilisateurRepository.ts` (modification — méthode `trouverParReferralCode`)
- `src/utilisateurs/infrastructure/UtilisateurRepositoryPrisma.ts` (modification)
- `app/(auth)/inscription/page.tsx` (modification — lecture param `ref`)
- `app/(dashboard)/profil/page.tsx` (modification — section parrainage)
- `app/(dashboard)/dashboard/page.tsx` (modification — StatCard filleuls si > 0)

## Notes techniques
- `referralCode` : utiliser `crypto.randomUUID().slice(0, 8).toUpperCase()` — disponible nativement dans Node.js, aucune librairie
- Vérifier l'unicité du code au moment de la création (retry si collision, très improbable sur 8 chars)
- Le comptage des filleuls est une requête `prisma.user.count({ where: { referredById: utilisateur.id } })`
- Version ciblée : `v1.3.0`
EOF
)"

echo "✓ FEAT-09 créé"

echo ""
echo "════════════════════════════════════════════════════════════"
echo "✅  20 tickets créés :"
echo "    FIX  : FIX-01 → FIX-05"
echo "    UI   : UI-15 → UI-19"
echo "    PERF : PERF-01"
echo "    FEAT : FEAT-01 → FEAT-09"
echo "════════════════════════════════════════════════════════════"
