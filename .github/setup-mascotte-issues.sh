#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────
# TRUCKMI — Tickets mascotte v1.3.0
# Prérequis : gh CLI installé et authentifié (gh auth login)
# Usage     : bash .github/setup-mascotte-issues.sh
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

echo "── Création des labels mascotte ─────────────────────────────"

gh label create "area: mascotte" --color "FB923C" --description "Mascotte TRUCKMI — intégration et animations" --force

echo "✓ Labels mascotte créés"
echo ""

# ═════════════════════════════════════════════════════════════════
# PARTIE 2 — TICKETS MASCOTTE (UI-15 → UI-18)
# ═════════════════════════════════════════════════════════════════

echo "── Création des tickets mascotte ────────────────────────────"

# ── UI-15 — Assets et composant de base ──────────────────────────
gh issue create \
  --title "[ui] UI-15 — Mascotte : assets SVG et composant de base" \
  --label "priority: p1,type: design,area: ui,area: mascotte" \
  --body "$(cat <<'EOF'
## Contexte
La mascotte TRUCKMI est un colis orange avec des roulettes, des yeux expressifs et de petits bras. Ce ticket est le prérequis bloquant des tickets UI-16, UI-17 et UI-18. Il couvre l'export des assets depuis Canva, leur intégration dans le projet, et la création d'un composant React réutilisable qui expose les différentes poses.

Les assets Canva sont disponibles ici :
- Character sheet (angles) : https://www.canva.com/d/0-1JGdEsCFtjrYU
- Feuille de poses / émotions : à sélectionner parmi les 4 propositions générées

## Poses à exporter

| Pose | Usage |
|------|-------|
| `neutre` | Affichage par défaut dans la sidebar, favicon |
| `content` | Confirmation d'action réussie, landing page |
| `salut` | Onboarding, page d'accueil |
| `surprise` | Empty states, page 404 |
| `triste` | Page d'erreur 500, action échouée |

## Critères d'acceptation
- [ ] Les 5 poses sont exportées depuis Canva en SVG (fond transparent)
- [ ] Les fichiers SVG sont placés dans `public/mascotte/` avec le nommage `mascotte-[pose].svg`
- [ ] Le composant `components/commun/Mascotte.tsx` est créé
- [ ] Le composant accepte une prop `pose: "neutre" | "content" | "salut" | "surprise" | "triste"`
- [ ] Le composant accepte une prop `size: "sm" | "md" | "lg"` (sm=48px, md=96px, lg=160px)
- [ ] Le composant accepte une prop optionnelle `className` pour surcharger les styles
- [ ] Le composant est un Server Component (pas de `"use client"`)
- [ ] TypeScript sans erreurs ni `any`

## Fichiers concernés
- `public/mascotte/mascotte-neutre.svg` (nouveau)
- `public/mascotte/mascotte-content.svg` (nouveau)
- `public/mascotte/mascotte-salut.svg` (nouveau)
- `public/mascotte/mascotte-surprise.svg` (nouveau)
- `public/mascotte/mascotte-triste.svg` (nouveau)
- `components/commun/Mascotte.tsx` (nouveau)

## Notes techniques
- Exporter en SVG depuis Canva : Partager → Télécharger → SVG
- Optimiser les SVG avec SVGO avant intégration pour réduire le poids
- Le composant utilise `next/image` avec `unoptimized` pour les SVG, ou une balise `<img>` directe
- Ne pas utiliser `dangerouslySetInnerHTML` pour injecter le SVG inline sauf si une animation CSS est nécessaire
- Version ciblée : `v1.3.0` (minor — nouvelle feature dans le périmètre v1)
EOF
)"

echo "✓ UI-15 créé"

# ── UI-16 — Mascotte sur la landing page ─────────────────────────
gh issue create \
  --title "[ui] UI-16 — Mascotte : intégration sur la landing page" \
  --label "priority: p1,type: design,area: ui,area: mascotte" \
  --body "$(cat <<'EOF'
## Contexte
La landing page (`app/(public)/page.tsx`) présente TRUCKMI aux visiteurs. Intégrer la mascotte dans la section Hero renforce l'identité visuelle et donne une personnalité immédiatement reconnaissable au produit. La mascotte doit être animée pour attirer l'attention sans être distrayante.

**Prérequis bloquant : UI-15 doit être terminé.**

## Maquette visuelle attendue

**Hero Section — Desktop**
```
┌──────────────────────────────────────────────────────────┐
│                                                          │
│   Envoyez malin,        🟠📦 (mascotte "salut"          │
│   transportez utile.       avec animation bounce)        │
│                                                          │
│   [CTA Expédier]  [CTA Transporter]                      │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

**Hero Section — Mobile**
```
┌────────────────────────────┐
│   🟠📦 (mascotte centrée)  │
│                            │
│   Envoyez malin,           │
│   transportez utile.       │
│                            │
│   [CTA Expédier]           │
│   [CTA Transporter]        │
└────────────────────────────┘
```

## Critères d'acceptation
- [ ] `<Mascotte pose="salut" size="lg" />` intégrée dans `HeroSection.tsx`
- [ ] Animation Tailwind `animate-bounce` appliquée sur la mascotte (rebond doux)
- [ ] Sur mobile : mascotte centrée au-dessus du titre (`flex-col items-center`)
- [ ] Sur desktop : mascotte positionnée à droite du bloc texte (`grid grid-cols-2`)
- [ ] L'animation respecte `prefers-reduced-motion` — désactivée si l'utilisateur a ce paramètre système activé
- [ ] Aucune régression sur les autres sections de la landing page
- [ ] Rendu correct sur mobile (375px), tablette (768px) et desktop (1280px)
- [ ] TypeScript sans erreurs ni `any`

## Fichiers concernés
- `components/commun/Mascotte.tsx` (existant — UI-15)
- `components/(public)/HeroSection.tsx` (modification)
- `app/(public)/page.tsx` (modification mineure si nécessaire)

## Notes techniques
- `animate-bounce` Tailwind est une animation CSS native — pas besoin de librairie d'animation
- Pour respecter `prefers-reduced-motion` : utiliser la classe conditionnelle `motion-safe:animate-bounce`
- Ne pas ajouter de dépendance externe (Framer Motion, GSAP) pour cette animation simple
- Ce ticket ne touche aucun use case ni aucune route API
- Version ciblée : `v1.3.0`
EOF
)"

echo "✓ UI-16 créé"

# ── UI-17 — Mascotte sur les empty states ────────────────────────
gh issue create \
  --title "[ui] UI-17 — Mascotte : remplacement des icônes dans les empty states" \
  --label "priority: p2,type: design,area: ui,area: mascotte" \
  --body "$(cat <<'EOF'
## Contexte
Le composant `EmptyState` (créé en UI-13) affiche actuellement une icône Lucide React quand une liste est vide. Remplacer cette icône par la mascotte pose "surprise" humanise ces écrans et renforce la cohérence de l'identité visuelle TRUCKMI.

**Prérequis bloquant : UI-15 doit être terminé.**

## Comportement attendu

Avant (UI-13) :
```
[icône Lucide SearchXIcon]
Aucun trajet trouvé
Modifiez vos critères de recherche
[CTA optionnel]
```

Après (UI-17) :
```
[🟠📦 mascotte "surprise"]
Aucun trajet trouvé
Modifiez vos critères de recherche
[CTA optionnel]
```

## Critères d'acceptation
- [ ] Le composant `EmptyState.tsx` accepte une nouvelle prop optionnelle `avecMascotte?: boolean` (défaut : `false`)
- [ ] Quand `avecMascotte={true}`, la mascotte pose `"surprise"` remplace l'icône Lucide
- [ ] La mascotte dans l'empty state a la taille `"md"` (96px)
- [ ] L'ancienne prop `icon` reste fonctionnelle pour ne pas casser les usages existants
- [ ] `avecMascotte={true}` est appliqué sur les 4 pages suivantes :
  - [ ] `resultats/page.tsx` — aucun trajet trouvé
  - [ ] `reservations/page.tsx` — aucune réservation
  - [ ] `dashboard/page.tsx` — aucune réservation récente
  - [ ] `profil/page.tsx` — aucun avis reçu
- [ ] Rendu correct sur mobile et desktop
- [ ] TypeScript sans erreurs ni `any`

## Fichiers concernés
- `components/commun/EmptyState.tsx` (modification)
- `components/commun/Mascotte.tsx` (existant — UI-15)
- `app/(dashboard)/resultats/page.tsx` (modification)
- `app/(dashboard)/reservations/page.tsx` (modification)
- `app/(dashboard)/dashboard/page.tsx` (modification)
- `app/(dashboard)/profil/page.tsx` (modification)

## Notes techniques
- Modifier `EmptyState` de façon rétrocompatible — ne pas casser UI-13
- La prop `avecMascotte` est optionnelle avec valeur par défaut `false` pour ne pas forcer la migration de tous les usages existants
- Ce ticket ne touche aucun use case ni aucune route API
- Version ciblée : `v1.3.0`
EOF
)"

echo "✓ UI-17 créé"

# ── UI-18 — Mascotte sur les pages d'erreur et de succès ─────────
gh issue create \
  --title "[ui] UI-18 — Mascotte : pages d'erreur, 404 et feedbacks de succès" \
  --label "priority: p2,type: design,area: ui,area: mascotte" \
  --body "$(cat <<'EOF'
## Contexte
Les pages système (404, erreur 500) et les feedbacks d'actions réussies (réservation créée, avis envoyé) sont des moments clés de l'expérience utilisateur. La mascotte y apporte une personnalité cohérente : elle rassure après une erreur, et célèbre après une action réussie.

**Prérequis bloquant : UI-15 doit être terminé.**

## Comportement attendu par écran

### Page 404 (`app/not-found.tsx`)
```
[🟠📦 mascotte "surprise" — taille lg]

Oups, ce colis s'est perdu !
Cette page n'existe pas ou a été déplacée.

[Retour à l'accueil]
```

### Page erreur 500 (`app/error.tsx`)
```
[🟠📦 mascotte "triste" — taille lg]

Une erreur est survenue
Pas de panique, notre colis va se relever.

[Réessayer]
```

### Feedback succès après action
```
[🟠📦 mascotte "content" — taille md]
Réservation envoyée avec succès !
```
Applicable après : création de réservation, envoi d'un avis, publication d'un trajet.

## Critères d'acceptation
- [ ] `app/not-found.tsx` redesignée avec mascotte pose `"surprise"`, message friendly, bouton retour accueil
- [ ] `app/error.tsx` redesignée avec mascotte pose `"triste"`, message rassurant, bouton "Réessayer" (`router.refresh()`)
- [ ] Les deux pages sont centrées verticalement et horizontalement (`min-h-screen flex flex-col items-center justify-center`)
- [ ] Un composant `FeedbackSucces.tsx` est créé avec mascotte pose `"content"`, un titre et un message passés en props
- [ ] `FeedbackSucces` est intégré dans :
  - [ ] `FormulaireNouveauTrajet.tsx` — après publication réussie
  - [ ] `FormulaireNouvelleExpedition.tsx` — après publication réussie
  - [ ] `FormulaireAvis.tsx` — après envoi de l'avis
- [ ] Rendu correct sur mobile et desktop
- [ ] TypeScript sans erreurs ni `any`

## Fichiers concernés
- `app/not-found.tsx` (modification)
- `app/error.tsx` (modification)
- `components/commun/FeedbackSucces.tsx` (nouveau)
- `components/commun/Mascotte.tsx` (existant — UI-15)
- `components/trajets/FormulaireNouveauTrajet.tsx` (modification)
- `components/expeditions/FormulaireNouvelleExpedition.tsx` (modification)
- `components/reservations/FormulaireAvis.tsx` (modification)

## Notes techniques
- `app/error.tsx` doit obligatoirement être un Client Component (`"use client"`) car Next.js l'impose pour les error boundaries
- `app/not-found.tsx` peut rester un Server Component
- `FeedbackSucces` remplace les états de succès actuels dans les formulaires — vérifier qu'il n'y a pas de doublon avec les liens de navigation déjà présents (UI-08, UI-09)
- Ce ticket ne touche aucun use case ni aucune route API
- Version ciblée : `v1.3.0`
EOF
)"

echo "✓ UI-18 créé"

echo ""
echo "════════════════════════════════════════════════════════════"
echo "✅  4 tickets mascotte créés (UI-15 → UI-18)"
echo "    Ordre de réalisation recommandé :"
echo "    UI-15 (assets) → UI-16 (landing) → UI-17 (empty states) → UI-18 (erreurs)"
echo "════════════════════════════════════════════════════════════"