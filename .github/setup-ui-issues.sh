#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────
# TRUCKMI — Tickets UI/UX v1.1.0
# Prérequis : gh CLI installé et authentifié (gh auth login)
# Usage     : bash .github/setup-ui-issues.sh
# ─────────────────────────────────────────────────────────────────
#
# PALETTE OFFICIELLE TRUCKMI
#   Primaire  : Orange  — Tailwind orange-500  (#F97316)
#   Sombre    : Ardoise — Tailwind slate-800   (#1E293B)
#   Fond      : Gris    — Tailwind slate-50    (#F8FAFC)
#   Texte     : Noir    — Tailwind slate-900   (#0F172A)
#   Bordures  : Clair   — Tailwind slate-200   (#E2E8F0)
#   Succès    : Vert    — Tailwind green-600   (#16A34A)
#   Erreur    : Rouge   — Tailwind red-600     (#DC2626)
#
# RÈGLE : pas de couleur custom dans tailwind.config.js —
#         tout se fait avec les classes Tailwind intégrées.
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
# PARTIE 1 — LABELS SUPPLÉMENTAIRES
# ═════════════════════════════════════════════════════════════════

echo "── Création des labels UI ───────────────────────────────────"

gh label create "area: ui"     --color "F97316" --description "Interface utilisateur, design, composants visuels" --force
gh label create "type: design" --color "F9A8D4" --description "Refonte visuelle, mise en page, UX" --force

echo "✓ Labels UI créés"
echo ""

# ═════════════════════════════════════════════════════════════════
# PARTIE 2 — TICKETS UI/UX (UI-01 → UI-14)
# ═════════════════════════════════════════════════════════════════

echo "── Création des tickets UI ──────────────────────────────────"

# ── UI-01 — Design system ─────────────────────────────────────────
gh issue create \
  --title "[ui] UI-01 — Design system : tokens, typographie et composants de base" \
  --label "priority: p0,type: design,area: ui" \
  --body "$(cat <<'EOF'
## Contexte
Avant tout travail de mise en page, il faut établir un socle visuel cohérent : palette de couleurs déclarée dans `tailwind.config.js`, typographie, et wrappers de composants shadcn/ui aux couleurs TRUCKMI. Ce ticket est le prérequis bloquant de tous les autres tickets UI.

## Palette officielle TRUCKMI
```
Primaire  : orange-500  #F97316  — boutons CTA, liens actifs, accents
Sombre    : slate-800   #1E293B  — nav, header, texte fort
Fond      : slate-50    #F8FAFC  — fond de page
Texte     : slate-900   #0F172A  — corps de texte
Bordures  : slate-200   #E2E8F0  — séparateurs, contours de champs
Succès    : green-600   #16A34A  — statut DELIVERED, confirmations
Erreur    : red-600     #DC2626  — messages d'erreur, statut REFUSED
Avertiss. : yellow-500  #EAB308  — statut PENDING
```

## Typographie
- Police : Inter (Google Fonts, déjà incluse dans Next.js via `next/font`)
- Titres h1 : `text-2xl font-bold text-slate-900`
- Titres h2 : `text-lg font-semibold text-slate-800`
- Corps : `text-sm text-slate-700`
- Labels de formulaire : `text-sm font-medium text-slate-700`
- Texte secondaire : `text-sm text-slate-500`

## Critères d'acceptation
- [ ] `tailwind.config.js` étend le thème avec `fontFamily: { sans: ['Inter', ...] }`
- [ ] Un composant `Button` wrappé depuis shadcn/ui avec les variantes `primary` (orange), `secondary` (slate), `ghost` et `danger`
- [ ] Un composant `Card` avec ombre légère (`shadow-sm rounded-xl bg-white`)
- [ ] Un composant `Badge` pour les statuts : PENDING (yellow), ACCEPTED (green), REFUSED/CANCELLED (red/gray), DELIVERED (blue)
- [ ] Un composant `StatusBadge` qui prend un `StatutReservation` ou `StatutTrajet` en prop et retourne le bon badge
- [ ] `app/globals.css` définit les styles de base (body background, scrollbar)
- [ ] TypeScript sans erreurs ni `any`

## Fichiers concernés
- `tailwind.config.js`
- `app/globals.css`
- `components/ui/button.tsx` (wrapper shadcn)
- `components/commun/StatusBadge.tsx` (nouveau)
- `components/commun/Card.tsx` (nouveau, si nécessaire)

## Notes techniques
- Ne jamais modifier `components/ui/` directement — wrapper dans `components/commun/`
- Pas de couleurs custom dans `tailwind.config.js` — utiliser exclusivement les palettes Tailwind intégrées (orange-500, slate-800, etc.)
- Ce ticket ne touche aucun use case ni aucune route API
- Version ciblée : `v1.1.0` (minor — nouveau contexte visuel)
EOF
)"

echo "✓ UI-01 créé"

# ── UI-02 — Layout global ─────────────────────────────────────────
gh issue create \
  --title "[ui] UI-02 — Layout global : sidebar, header, navigation mobile" \
  --label "priority: p0,type: design,area: ui" \
  --body "$(cat <<'EOF'
## Contexte
Le layout dashboard actuel (`app/(dashboard)/layout.tsx`) est minimaliste. Il faut un shell applicatif complet : sidebar sur desktop, bottom navigation bar sur mobile, header avec avatar utilisateur. Ce layout est la coquille de toutes les pages connectées.

## Maquette visuelle attendue

**Desktop (≥ 1024px)**
```
┌─────────────┬────────────────────────────────────────┐
│  TRUCKMI    │  [Header : nom user + avatar + logout]  │
│  ─────────  │                                        │
│  Dashboard  │                                        │
│  Trajets    │         [contenu de la page]           │
│  Réserv.    │                                        │
│  Profil     │                                        │
│  ─────────  │                                        │
│  [Déco]     │                                        │
└─────────────┴────────────────────────────────────────┘
```

**Mobile (< 1024px)**
```
┌────────────────────────────────┐
│  [Header : TRUCKMI + avatar]   │
├────────────────────────────────┤
│                                │
│      [contenu de la page]      │
│                                │
├────────────────────────────────┤
│  🏠  📦  📋  💬  👤           │
└────────────────────────────────┘
```

## Critères d'acceptation
- [ ] Sidebar desktop fond `slate-800`, texte blanc, item actif avec fond `orange-500`
- [ ] Logo TRUCKMI en haut de la sidebar (texte en attendant un vrai logo)
- [ ] Navigation adaptée au rôle : SENDER voit Expéditions + Réservations, CARRIER voit Trajets + Réservations, BOTH voit tout
- [ ] Header avec prénom + avatar (initiales si pas de photo) et lien déconnexion
- [ ] Bottom nav mobile avec icônes (Lucide React) — fond `slate-800`, item actif `orange-500`
- [ ] Transition `active` sur le lien de la page courante (`usePathname`)
- [ ] Le layout est un Server Component — seul l'item actif est un Client Component
- [ ] TypeScript sans erreurs ni `any`

## Fichiers concernés
- `app/(dashboard)/layout.tsx`
- `components/commun/Sidebar.tsx` (nouveau)
- `components/commun/BottomNav.tsx` (nouveau)
- `components/commun/Header.tsx` (nouveau)

## Notes techniques
- Icônes : Lucide React (déjà installé avec shadcn)
- `usePathname()` nécessite `"use client"` — isoler dans un composant dédié `NavItem.tsx`
- Le rôle de l'utilisateur est disponible via les props passées depuis le layout Server Component
- Ne pas utiliser `useEffect` pour fetcher le rôle — le passer en prop depuis le Server Component
- Version ciblée : `v1.1.0`
EOF
)"

echo "✓ UI-02 créé"

# ── UI-03 — Pages auth ────────────────────────────────────────────
gh issue create \
  --title "[ui] UI-03 — Pages auth : Login et Inscription redesignées" \
  --label "priority: p0,type: design,area: ui" \
  --body "$(cat <<'EOF'
## Contexte
Les pages Login (`app/(auth)/login/page.tsx`) et Inscription (`app/(auth)/inscription/page.tsx`) sont actuellement brutes. Ce sont les premières pages vues par un nouvel utilisateur — elles doivent inspirer confiance et refléter l'identité TRUCKMI.

## Maquette visuelle attendue

**Layout deux colonnes (desktop)**
```
┌──────────────────────┬─────────────────────────┐
│                      │                         │
│   Visuel TRUCKMI     │   Formulaire centré     │
│   (fond slate-800    │   sur fond blanc        │
│    + tagline)        │                         │
│                      │                         │
└──────────────────────┴─────────────────────────┘
```
**Mobile** : colonne unique, visuel masqué, formulaire plein écran.

## Critères d'acceptation
- [ ] Page Login : email + mot de passe, bouton CTA orange "Se connecter", lien "Pas encore de compte → Inscription"
- [ ] Page Inscription : email + mot de passe + sélecteur de rôle (3 cartes cliquables : Expéditeur / Transporteur / Les deux), bouton CTA orange "Créer mon compte"
- [ ] Le sélecteur de rôle utilise des cartes avec icône, titre et description courte — la carte sélectionnée a une bordure `orange-500`
- [ ] Les messages d'erreur apparaissent sous le champ concerné en `text-red-600 text-sm`
- [ ] État de chargement : bouton désactivé avec spinner pendant la soumission
- [ ] Colonne gauche : fond `slate-800`, logo TRUCKMI en blanc, tagline "Envoyez malin. Transportez rentable."
- [ ] Responsive mobile : colonne gauche masquée, formulaire en plein écran
- [ ] TypeScript sans erreurs ni `any`

## Fichiers concernés
- `app/(auth)/login/page.tsx`
- `app/(auth)/inscription/page.tsx`
- `app/(auth)/layout.tsx` (nouveau — layout deux colonnes)
- `components/commun/SelecteurRole.tsx` (nouveau)

## Notes techniques
- Ces pages sont des Client Components (`"use client"`) — logique de soumission via fetch vers les routes API existantes
- La logique métier (Supabase Auth) ne change pas — uniquement le visuel
- Ne pas toucher aux routes API (`app/api/utilisateurs/route.ts`, `app/api/auth/login/route.ts`)
- Version ciblée : `v1.1.0`
EOF
)"

echo "✓ UI-03 créé"

# ── UI-04 — Landing page ──────────────────────────────────────────
gh issue create \
  --title "[ui] UI-04 — Landing page publique : homepage marketing" \
  --label "priority: p1,type: design,area: ui" \
  --body "$(cat <<'EOF'
## Contexte
La page d'accueil publique (`app/(public)/page.tsx`) est actuellement vide. C'est la vitrine de TRUCKMI — elle doit expliquer la proposition de valeur en moins de 5 secondes et pousser vers l'inscription ou la recherche d'un trajet.

## Structure de la page (sections dans l'ordre)

1. **Hero** — titre principal, sous-titre, deux CTA : "Je cherche un trajet" (→ /recherche) + "Je publie un trajet" (→ /inscription)
2. **Comment ça marche** — 3 étapes illustrées avec icônes : Publie → Trouve → Livre
3. **Pourquoi TRUCKMI** — 4 arguments : Économique, Écologique, Simple, Sécurisé
4. **CTA final** — bande `slate-800` avec bouton orange "Commencer gratuitement"

## Critères d'acceptation
- [ ] Section Hero : fond blanc, titre `text-4xl font-bold text-slate-900`, sous-titre `text-xl text-slate-500`, deux boutons côte à côte (primaire orange + secondaire outline slate)
- [ ] Section "Comment ça marche" : fond `slate-50`, 3 colonnes sur desktop, empilement vertical sur mobile
- [ ] Section arguments : icônes Lucide, fond blanc, grid 2×2 sur desktop
- [ ] Section CTA finale : fond `slate-800`, texte blanc, bouton `orange-500`
- [ ] Navigation publique en haut : logo + liens "Rechercher un trajet" + "Connexion" + "Inscription" (CTA orange)
- [ ] Entièrement responsive — mobile-first
- [ ] Server Component — aucun état client
- [ ] TypeScript sans erreurs ni `any`

## Fichiers concernés
- `app/(public)/page.tsx`
- `app/(public)/layout.tsx` (nav publique)
- `components/commun/HeroSection.tsx` (nouveau)
- `components/commun/CommentCaMarche.tsx` (nouveau)

## Notes techniques
- Pas d'appel API dans cette page — contenu statique uniquement
- Images/illustrations : utiliser des icônes Lucide React en grand format (w-12 h-12) en attendant de vraies illustrations
- Ne pas introduire de librairie d'animation (Framer Motion) — hors périmètre v1.1
- Version ciblée : `v1.1.0`
EOF
)"

echo "✓ UI-04 créé"

# ── UI-05 — Recherche + résultats ────────────────────────────────
gh issue create \
  --title "[ui] UI-05 — Recherche et résultats de trajets : UX de découverte" \
  --label "priority: p1,type: design,area: ui" \
  --body "$(cat <<'EOF'
## Contexte
Les pages de recherche (`app/(public)/recherche/page.tsx`) et résultats (`app/(public)/resultats/page.tsx`) sont fonctionnelles mais brutes. C'est le cœur de l'expérience visiteur — la vitrine de l'offre disponible.

## Maquette visuelle attendue

**Page Recherche**
```
┌──────────────────────────────────────────────────────┐
│  Grand formulaire centré sur fond slate-50           │
│  [Ville départ 🔍] → [Ville arrivée 🔍] [Chercher]  │
│  Bouton CTA orange pleine largeur                    │
└──────────────────────────────────────────────────────┘
```

**Page Résultats**
```
┌──────────────────────────────────────────────────────┐
│  Barre de filtres (date min, poids min)              │
├────────┬─────────────────────────────────────────────┤
│ Nb de │  CarteTrajet  │  CarteTrajet  │  CarteTrajet  │
│ résul.│  (grid 3 col) │               │               │
└────────┴─────────────────────────────────────────────┘
```

## Critères d'acceptation
- [ ] Page Recherche : formulaire centré, champs à fond blanc avec bordure `slate-200`, bouton CTA `orange-500` full-width sur mobile
- [ ] Page Résultats : affichage du nombre de résultats ("3 trajets trouvés"), grille 1 col mobile / 2 col tablette / 3 col desktop
- [ ] `CarteTrajet` : Card blanche avec ombre, badge `OPEN/FULL` coloré, ville départ → arrivée en `font-semibold`, date, prix mis en avant en `orange-500 font-bold`, étoiles transporteur, bouton "Réserver" en bas de carte
- [ ] État vide : illustration + message "Aucun trajet trouvé pour cet itinéraire" + bouton retour
- [ ] Filtres (date, poids) en barre horizontale collapsable sur mobile
- [ ] Skeleton loader pendant le chargement des résultats
- [ ] TypeScript sans erreurs ni `any`

## Fichiers concernés
- `app/(public)/recherche/page.tsx`
- `app/(public)/resultats/page.tsx`
- `components/trajets/CarteTrajet.tsx` (nouveau)
- `components/commun/SkeletonCard.tsx` (nouveau)

## Notes techniques
- `CarteTrajet` est un Server Component — pas d'état interne
- Le bouton "Réserver" redirige vers `/inscription` si non connecté, vers `/reservations/nouvelle?tripId=...` si connecté
- Ne pas introduire de carte géographique (hors périmètre v1.1)
- Version ciblée : `v1.1.0`
EOF
)"

echo "✓ UI-05 créé"

# ── UI-06 — Dashboard expéditeur ─────────────────────────────────
gh issue create \
  --title "[ui] UI-06 — Dashboard expéditeur : vue d'ensemble et accès rapides" \
  --label "priority: p1,type: design,area: ui" \
  --body "$(cat <<'EOF'
## Contexte
Le dashboard (`app/(dashboard)/dashboard/page.tsx`) affiche actuellement un simple message de bienvenue. Pour un expéditeur (SENDER / BOTH), il doit donner un aperçu rapide de son activité et des raccourcis vers les actions clés.

## Maquette visuelle attendue
```
┌──────────────────────────────────────────────────────┐
│  Bonjour [Prénom] 👋                                 │
├──────────┬──────────┬──────────┬───────────────────  │
│ En cours │ Acceptées│ Livrées  │  (stat cards)       │
│    2     │    1     │    5     │                     │
├──────────┴──────────┴──────────┴───────────────────  │
│  [Publier une demande →]   [Rechercher un trajet →]  │
├──────────────────────────────────────────────────────┤
│  Mes dernières réservations (3 max)                  │
│  [voir toutes →]                                     │
└──────────────────────────────────────────────────────┘
```

## Critères d'acceptation
- [ ] Message de bienvenue avec prénom de l'utilisateur connecté
- [ ] 3 stat cards : réservations PENDING, ACCEPTED, DELIVERED — chiffres mis en avant, fond blanc, bordure colorée selon statut
- [ ] 2 boutons d'action rapide : "Nouvelle demande" (→ /expeditions/nouvelle) et "Chercher un trajet" (→ /recherche), style outline slate-800 avec icône
- [ ] Liste des 3 dernières réservations (appel use case `ListerReservationsParUtilisateur` existant, limité à 3) avec statut badge, trajet, date
- [ ] Lien "Voir toutes mes réservations" (→ /reservations)
- [ ] Composant `StatCard` réutilisable (chiffre + label + couleur)
- [ ] Server Component — les données sont fetchées directement dans la page
- [ ] TypeScript sans erreurs ni `any`

## Fichiers concernés
- `app/(dashboard)/dashboard/page.tsx`
- `components/commun/StatCard.tsx` (nouveau)
- `components/reservations/CarteReservationResumee.tsx` (nouveau)

## Notes techniques
- Filtrer par rôle : si SENDER → afficher stats expéditeur ; si CARRIER → rediriger vers UI-07 ; si BOTH → afficher les deux sections
- Pas de nouveau use case — utiliser `ObtenirProfilUtilisateur` et `ListerReservationsParUtilisateur` existants
- Version ciblée : `v1.1.0`
EOF
)"

echo "✓ UI-06 créé"

# ── UI-07 — Dashboard transporteur ───────────────────────────────
gh issue create \
  --title "[ui] UI-07 — Dashboard transporteur : mes trajets et réservations en attente" \
  --label "priority: p1,type: design,area: ui" \
  --body "$(cat <<'EOF'
## Contexte
Pour un transporteur (CARRIER / BOTH), le dashboard doit mettre en avant ses trajets actifs et les réservations en attente de réponse (PENDING). Ces deux éléments sont ses actions prioritaires quotidiennes.

## Maquette visuelle attendue
```
┌──────────────────────────────────────────────────────┐
│  Bonjour [Prénom] 👋                                 │
├──────────┬──────────┬─────────────────────────────── │
│  Trajets │ Réservat.│  Note moyenne                  │
│  actifs  │ PENDING  │  ★ 4.7 (12 avis)               │
│    3     │    2     │                                 │
├──────────┴──────────┴─────────────────────────────── │
│  [Publier un trajet →]                               │
├──────────────────────────────────────────────────────┤
│  Réservations en attente (badge rouge si > 0)        │
│  [Accepter] [Refuser] directement depuis la liste    │
├──────────────────────────────────────────────────────┤
│  Mes trajets actifs (3 max)                          │
└──────────────────────────────────────────────────────┘
```

## Critères d'acceptation
- [ ] 3 stat cards : trajets OPEN, réservations PENDING (badge rouge si > 0), note moyenne avec étoiles
- [ ] Bouton "Publier un trajet" (→ /trajets/nouveau), CTA orange prominent
- [ ] Section "Réservations en attente" : liste des réservations PENDING avec boutons inline Accepter/Refuser (appels API existants)
- [ ] Section "Mes trajets actifs" : 3 derniers trajets OPEN avec capacité restante en kg
- [ ] Actualisation de la page après Accepter/Refuser via `router.refresh()`
- [ ] Server Component pour les données, Client Components isolés pour les boutons d'action
- [ ] TypeScript sans erreurs ni `any`

## Fichiers concernés
- `app/(dashboard)/dashboard/page.tsx` (extension ou composant conditionnel selon rôle)
- `components/reservations/CarteReservationPending.tsx` (nouveau)
- `components/trajets/CarteTrajetActif.tsx` (nouveau)

## Notes techniques
- La note moyenne est calculée à partir des avis reçus — utiliser `ListerAvisUtilisateur` existant
- Les boutons Accepter/Refuser inline doivent être des Client Components (`"use client"`) qui appellent `PATCH /api/reservations/[id]`
- Si l'utilisateur est BOTH, le dashboard affiche les deux sections (expéditeur en UI-06 + transporteur ici) séparées par un séparateur
- Version ciblée : `v1.1.0`
EOF
)"

echo "✓ UI-07 créé"

# ── UI-08 — Formulaire publication trajet ────────────────────────
gh issue create \
  --title "[ui] UI-08 — Formulaire publication d'un trajet : UX transporteur" \
  --label "priority: p1,type: design,area: ui" \
  --body "$(cat <<'EOF'
## Contexte
Le formulaire de publication de trajet (`app/(dashboard)/trajets/nouveau/FormulaireNouveauTrajet.tsx`) existe et est fonctionnel, mais l'UX est brute. L'objectif est de réduire la friction au maximum pour qu'un transporteur publie son trajet en moins de 60 secondes.

## Maquette visuelle attendue
```
┌──────────────────────────────────────────────────────┐
│  Publier un trajet                                   │
│  ─────────────────────────────────────────────────  │
│  [Ville de départ]        [Ville d'arrivée]          │
│  [Date et heure]          [Sélect. véhicule]         │
│  [Capacité kg]            [Capacité m³]              │
│  [Prix en €]                                         │
│  ─────────────────────────────────────────────────  │
│  Récapitulatif visuel avant soumission               │
│  ─────────────────────────────────────────────────  │
│            [Publier mon trajet →]                    │
└──────────────────────────────────────────────────────┘
```

## Critères d'acceptation
- [ ] Layout deux colonnes sur desktop (départ/arrivée côte à côte, capacités côte à côte)
- [ ] Champs `Input` avec labels flottants ou labels au-dessus, bordure `slate-200`, focus ring `orange-500`
- [ ] Sélecteur de véhicule : dropdown avec type de véhicule (icône + nom) — pas de simple `<select>` HTML brut
- [ ] Champ date avec `<input type="datetime-local">` stylé Tailwind
- [ ] Section récapitulatif : Card `slate-50` affichant les valeurs saisies en temps réel avant soumission
- [ ] Bouton "Publier" : CTA orange full-width, désactivé si champs invalides, spinner pendant l'envoi
- [ ] Message de succès après publication avec lien "Voir mon trajet" et bouton "Publier un autre trajet"
- [ ] Gestion inline des erreurs API (véhicule non trouvé, date passée, etc.)
- [ ] TypeScript sans erreurs ni `any`

## Fichiers concernés
- `app/(dashboard)/trajets/nouveau/FormulaireNouveauTrajet.tsx`
- `app/(dashboard)/trajets/nouveau/page.tsx`

## Notes techniques
- La logique de soumission (`POST /api/trajets`) ne change pas — uniquement l'UX/UI
- Le récapitulatif temps réel utilise l'état local React (`useState`) — pas d'appel API
- Le sélecteur de véhicule est un composant shadcn `Select` (déjà dans `components/ui/`)
- Version ciblée : `v1.1.0`
EOF
)"

echo "✓ UI-08 créé"

# ── UI-09 — Formulaire demande de transport ───────────────────────
gh issue create \
  --title "[ui] UI-09 — Formulaire publication d'une demande de transport : UX expéditeur" \
  --label "priority: p1,type: design,area: ui" \
  --body "$(cat <<'EOF'
## Contexte
Le formulaire de publication de demande de transport (`app/(dashboard)/expeditions/nouvelle/page.tsx`) est fonctionnel mais brut. L'expéditeur doit pouvoir décrire son besoin rapidement et avec confiance.

## Maquette visuelle attendue
```
┌──────────────────────────────────────────────────────┐
│  Publier une demande de transport                    │
│  ─────────────────────────────────────────────────  │
│  [Ville de départ]        [Ville d'arrivée]          │
│  [Date souhaitée]         [Type de marchandise]      │
│  [Poids (kg)]             [Volume (m³)]              │
│  [Description]  (textarea optionnel)                 │
│  ─────────────────────────────────────────────────  │
│  Estimation de prix ≈ X€  (basée sur poids)          │
│  ─────────────────────────────────────────────────  │
│            [Publier ma demande →]                    │
└──────────────────────────────────────────────────────┘
```

## Critères d'acceptation
- [ ] Layout deux colonnes sur desktop (même style que UI-08)
- [ ] Champ "Type de marchandise" : dropdown avec catégories prédéfinies (Colis, Meubles, Matériaux, Alimentation, Autre)
- [ ] Champs poids et volume avec unités affichées dans le champ (`kg` et `m³` en suffixe)
- [ ] Estimation de prix indicative calculée côté client (formule simple : poids × 0.5€/kg) affichée dans une Card `slate-50` — mention "estimation non contractuelle"
- [ ] Bouton "Publier" CTA orange, spinner pendant envoi
- [ ] Message de succès avec lien "Voir ma demande" et bouton "Publier une autre demande"
- [ ] TypeScript sans erreurs ni `any`

## Fichiers concernés
- `app/(dashboard)/expeditions/nouvelle/page.tsx`

## Notes techniques
- La logique de soumission (`POST /api/expeditions`) ne change pas
- L'estimation de prix est purement cosmétique (calcul côté client) — pas de use case ni d'appel API
- Les catégories de marchandise sont une liste statique dans le composant — pas en base de données
- Version ciblée : `v1.1.0`
EOF
)"

echo "✓ UI-09 créé"

# ── UI-10 — Liste des réservations ───────────────────────────────
gh issue create \
  --title "[ui] UI-10 — Liste des réservations : tableau de bord des mises en relation" \
  --label "priority: p1,type: design,area: ui" \
  --body "$(cat <<'EOF'
## Contexte
La page des réservations (`app/(dashboard)/reservations/page.tsx`) liste toutes les réservations de l'utilisateur. Elle doit permettre de voir d'un coup d'œil l'état de chaque mise en relation et d'accéder rapidement aux actions.

## Maquette visuelle attendue
```
┌──────────────────────────────────────────────────────┐
│  Mes réservations           [Filtrer par statut ▼]   │
├──────────────────────────────────────────────────────┤
│  ● PENDING   Paris → Lyon    12 avr.   [Voir →]      │
│  ✓ ACCEPTED  Bordeaux → Nantes  8 avr. [Voir →]      │
│  ✓ DELIVERED Lyon → Marseille  1 avr.  [Voir →]      │
│  ✗ REFUSED   Paris → Lille    28 mar.  [Voir →]      │
└──────────────────────────────────────────────────────┘
```

## Critères d'acceptation
- [ ] Chaque réservation est une ligne (liste) avec : badge statut coloré, trajet (départ → arrivée), date, rôle de l'utilisateur (Expéditeur / Transporteur), lien "Voir"
- [ ] Filtre par statut en haut (All / PENDING / ACCEPTED / DELIVERED) — state local React
- [ ] Badge PENDING = `yellow-100 text-yellow-800`, ACCEPTED = `green-100 text-green-800`, REFUSED/CANCELLED = `red-100 text-red-800`, DELIVERED = `blue-100 text-blue-800`
- [ ] Indicateur visuel si réservation PENDING > 24h sans réponse (badge "En attente" clignotant)
- [ ] État vide si aucune réservation : illustration + message + bouton "Chercher un trajet"
- [ ] Lien sur chaque ligne vers `/reservations/[id]`
- [ ] Server Component pour les données, Client Component pour le filtre
- [ ] TypeScript sans erreurs ni `any`

## Fichiers concernés
- `app/(dashboard)/reservations/page.tsx`
- `components/reservations/FiltreStatut.tsx` (nouveau, Client Component)
- `components/reservations/LigneReservation.tsx` (nouveau)

## Notes techniques
- Le filtre par statut est côté client (pas d'appel API supplémentaire) — filtrer le tableau déjà chargé
- Version ciblée : `v1.1.0`
EOF
)"

echo "✓ UI-10 créé"

# ── UI-11 — Détail réservation ────────────────────────────────────
gh issue create \
  --title "[ui] UI-11 — Page détail réservation : messagerie, actions et formulaire d'avis" \
  --label "priority: p1,type: design,area: ui" \
  --body "$(cat <<'EOF'
## Contexte
La page de détail d'une réservation (`app/(dashboard)/reservations/[id]/page.tsx`) est la plus riche de l'application : elle contient le récapitulatif, les boutons d'action, la messagerie et le formulaire d'avis. Elle doit être claire et hiérarchisée.

## Maquette visuelle attendue
```
┌──────────────────────────────────────────────────────┐
│  Réservation #123     [ACCEPTED ✓]                   │
├──────────────┬───────────────────────────────────────┤
│  Trajet      │  Demande de transport                 │
│  Paris→Lyon  │  3 colis, 50 kg                       │
│  12 avril    │  Expéditeur : Marie D.                │
│  50 kg · 80€ │                                       │
├──────────────┴───────────────────────────────────────┤
│  [Accepter]  [Refuser]  (si PENDING + transporteur)  │
│  [Marquer comme livré]  (si ACCEPTED + expéditeur)   │
├──────────────────────────────────────────────────────┤
│  Messagerie                                          │
│  ┌──────────────────────────────────────────────┐   │
│  │  bubble Marie : "Bonjour, confirmé ?"        │   │
│  │                      "Oui, c'est parfait !"  │   │
│  └──────────────────────────────────────────────┘   │
│  [Votre message...              ] [Envoyer]          │
├──────────────────────────────────────────────────────┤
│  Laisser un avis (si DELIVERED)                      │
│  ★★★★☆  [Commentaire...]  [Soumettre]                │
└──────────────────────────────────────────────────────┘
```

## Critères d'acceptation
- [ ] Header sticky avec statut badge et titre de la réservation
- [ ] Section trajet et section demande côte à côte sur desktop, empilées sur mobile
- [ ] Boutons d'action : fond `slate-800` pour Accepter, `red-600` pour Refuser, `orange-500` pour Marquer livré — visibles uniquement si l'action est permise selon rôle + statut
- [ ] Zone messagerie : bulles bleues (`blue-600`) pour l'utilisateur courant, grises (`slate-100`) pour l'autre — horodatage en petit sous chaque bulle
- [ ] Zone de saisie de message : input fixe en bas de la zone, bouton "Envoyer" désactivé si vide
- [ ] Scroll automatique vers le dernier message à l'ouverture de la page
- [ ] Formulaire d'avis (`FormulaireAvis.tsx`) : sélecteur d'étoiles interactif (hover → couleur orange), textarea commentaire, bouton "Soumettre" orange
- [ ] Message de confirmation après soumission de l'avis (pas de rechargement complet)
- [ ] TypeScript sans erreurs ni `any`

## Fichiers concernés
- `app/(dashboard)/reservations/[id]/page.tsx`
- `app/(dashboard)/reservations/[id]/BoutonsAction.tsx`
- `app/(dashboard)/reservations/[id]/ZoneMessagerie.tsx`
- `app/(dashboard)/reservations/[id]/FormulaireAvis.tsx`

## Notes techniques
- Scroll automatique : utiliser `useRef` + `scrollIntoView` dans `ZoneMessagerie.tsx`
- Les composants Client existants (BoutonsAction, ZoneMessagerie, FormulaireAvis) sont à restyler — pas de changement de logique
- Version ciblée : `v1.1.0`
EOF
)"

echo "✓ UI-11 créé"

# ── UI-12 — Profil utilisateur ────────────────────────────────────
gh issue create \
  --title "[ui] UI-12 — Page profil utilisateur : identité, véhicules et avis reçus" \
  --label "priority: p2,type: design,area: ui" \
  --body "$(cat <<'EOF'
## Contexte
La page profil (`app/(dashboard)/profil/page.tsx`) regroupe les informations de l'utilisateur connecté, ses véhicules (si transporteur) et ses avis reçus. C'est aussi la page qui inspire confiance aux autres utilisateurs.

## Maquette visuelle attendue
```
┌──────────────────────────────────────────────────────┐
│  [Avatar initiales]  Prénom Nom                      │
│  ⭐ 4.7  (12 avis)   Transporteur  Membre depuis...  │
│  [Modifier le profil]                                │
├──────────────────────────────────────────────────────┤
│  Mes véhicules (si CARRIER / BOTH)                   │
│  [🚗 Renault Kangoo — VAN]  [+ Ajouter un véhicule]  │
├──────────────────────────────────────────────────────┤
│  Avis reçus                                          │
│  ★★★★★  "Très sérieux, livraison parfaite"  Marc L. │
│  ★★★★☆  "Bonne communication"               Julie R. │
└──────────────────────────────────────────────────────┘
```

## Critères d'acceptation
- [ ] En-tête profil : avatar circulaire (initiales sur fond `orange-500` si pas de photo), nom complet, rôle, note moyenne avec étoiles, date d'inscription
- [ ] Section véhicules (visible si role CARRIER ou BOTH) : carte par véhicule avec type, icône, bouton "Supprimer" (hors scope si pas encore implémenté — afficher sans bouton)
- [ ] Bouton "Ajouter un véhicule" → modal ou page dédiée (formulaire existant)
- [ ] Section avis : liste des avis reçus avec note en étoiles, commentaire, prénom de l'auteur, date — fond blanc, séparateur `slate-100`
- [ ] État vide pour les avis : "Vous n'avez pas encore reçu d'avis"
- [ ] Bouton "Modifier mes informations" (formulaire in-page ou page dédiée)
- [ ] Server Component — données fetchées via use cases existants
- [ ] TypeScript sans erreurs ni `any`

## Fichiers concernés
- `app/(dashboard)/profil/page.tsx`
- `components/utilisateurs/CarteVehicule.tsx` (nouveau)
- `components/avis/CarteAvis.tsx` (nouveau)
- `components/utilisateurs/AvatarInitiales.tsx` (nouveau)

## Notes techniques
- La note moyenne est calculée depuis `ListerAvisUtilisateur` — pas de nouveau use case
- L'avatar initiales : prendre la première lettre du prénom + première lettre du nom
- Version ciblée : `v1.1.0`
EOF
)"

echo "✓ UI-12 créé"

# ── UI-13 — Empty states et skeletons ────────────────────────────
gh issue create \
  --title "[ui] UI-13 — Empty states, skeletons de chargement et états d'erreur" \
  --label "priority: p2,type: design,area: ui" \
  --body "$(cat <<'EOF'
## Contexte
Les états vides, de chargement et d'erreur sont les micro-détails qui font la différence entre une app brute et une app professionnelle. Chaque liste ou page de données doit avoir ces trois états définis.

## Inventaire des états à implémenter

| Page | État vide | Skeleton | Erreur |
|------|-----------|----------|--------|
| Résultats de recherche | "Aucun trajet trouvé" + bouton retour | Grid de 3 CarteTrajet grises animées | "Erreur de chargement" + bouton réessayer |
| Liste réservations | "Aucune réservation" + bouton "Chercher" | 3 lignes grises animées | idem |
| Profil — avis | "Pas encore d'avis" | 2 cartes grises | idem |
| Profil — véhicules | "Aucun véhicule" + bouton "Ajouter" | 1 carte grise | idem |
| Dashboard — dernières réservations | "Aucune activité" | 3 lignes grises | idem |

## Critères d'acceptation
- [ ] Composant `EmptyState` réutilisable : icône Lucide (prop), titre (prop), description (prop), bouton CTA optionnel (prop)
- [ ] Composant `SkeletonCard` : rectangle gris animé (`animate-pulse bg-slate-200`) aux dimensions d'une `CarteTrajet`
- [ ] Composant `SkeletonLigne` : ligne grise animée aux dimensions d'une ligne de réservation
- [ ] Composant `EtatErreur` : message d'erreur en rouge + bouton "Réessayer" qui recharge la section
- [ ] Tous ces composants sont dans `components/commun/`
- [ ] Intégrés dans les pages listées dans l'inventaire ci-dessus
- [ ] TypeScript sans erreurs ni `any`

## Fichiers concernés
- `components/commun/EmptyState.tsx` (nouveau)
- `components/commun/SkeletonCard.tsx` (nouveau)
- `components/commun/SkeletonLigne.tsx` (nouveau)
- `components/commun/EtatErreur.tsx` (nouveau)
- Toutes les pages listées dans l'inventaire (mise à jour)

## Notes techniques
- Les skeletons sont des Server Components — pas d'état client, juste des classes Tailwind `animate-pulse`
- `EmptyState` est un Server Component — pas de `"use client"`
- `EtatErreur` peut nécessiter `"use client"` pour le bouton "Réessayer" (router.refresh)
- Version ciblée : `v1.1.0`
EOF
)"

echo "✓ UI-13 créé"

# ── UI-14 — Responsive mobile ─────────────────────────────────────
gh issue create \
  --title "[ui] UI-14 — Revue responsive mobile : audit et corrections globales" \
  --label "priority: p2,type: design,area: ui" \
  --body "$(cat <<'EOF'
## Contexte
Ce ticket est la passe de finition mobile. Après que tous les tickets UI-01 à UI-13 sont livrés, il faut auditer l'ensemble de l'application sur mobile (375px — iPhone SE) et tablette (768px) pour corriger les débordements, les textes trop petits et les éléments non cliquables.

## Breakpoints Tailwind utilisés dans le projet
```
sm  : 640px   — petits smartphones
md  : 768px   — tablettes
lg  : 1024px  — desktop (sidebar visible)
```

## Checklist d'audit par page

### Layout global
- [ ] Sidebar masquée sur mobile — bottom nav visible
- [ ] Header lisible sur 375px — pas de débordement horizontal
- [ ] Padding de page réduit sur mobile (`px-4` au lieu de `px-8`)

### Pages auth (Login / Inscription)
- [ ] Colonne gauche masquée sur mobile
- [ ] Formulaire plein écran centré
- [ ] Boutons full-width sur mobile

### Landing page
- [ ] Grid 3 colonnes → 1 colonne sur mobile
- [ ] Taille de police h1 réduite (`text-2xl` sur mobile vs `text-4xl` desktop)
- [ ] CTA hero empilés verticalement sur mobile

### Recherche + résultats
- [ ] Formulaire de recherche pleine largeur
- [ ] Résultats en 1 colonne sur mobile
- [ ] Filtres en accordion sur mobile

### Dashboard
- [ ] Stat cards en grid 2×2 sur mobile
- [ ] Boutons d'action empilés verticalement

### Détail réservation
- [ ] Sections trajet et demande empilées
- [ ] Zone messagerie scrollable avec hauteur max fixe
- [ ] Boutons d'action full-width

### Profil
- [ ] En-tête centré sur mobile
- [ ] Véhicules en liste simple

## Critères d'acceptation globaux
- [ ] Aucun scroll horizontal sur 375px
- [ ] Tous les boutons font min 44px de hauteur (règle d'accessibilité touch)
- [ ] Texte lisible sans zoom (min `text-sm` = 14px)
- [ ] Images et icônes ne débordent pas de leur conteneur
- [ ] TypeScript sans erreurs ni `any`

## Notes techniques
- Tester avec les DevTools Chrome en mode mobile (iPhone SE 375px et iPad 768px)
- Prioriser mobile-first : écrire d'abord les classes sans préfixe (mobile), puis `md:` et `lg:` pour les variantes larges
- Ne pas introduire de librairie de responsive supplémentaire
- Version ciblée : `v1.1.0`
EOF
)"

echo "✓ UI-14 créé"

echo ""
echo "═══════════════════════════════════════════════════════════"
echo "✓ Setup UI terminé — 2 labels + 14 tickets créés"
echo "  Consulter : gh issue list --label 'area: ui'"
echo "═══════════════════════════════════════════════════════════"
