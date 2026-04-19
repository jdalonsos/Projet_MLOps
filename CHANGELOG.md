# Changelog

Ce fichier trace l'historique lisible des changements de TRUCKMI.
Format : [Keep a Changelog](https://keepachangelog.com/fr/1.0.0/)
Versioning : [Semantic Versioning](https://semver.org/lang/fr/) — MAJOR.MINOR.PATCH
Règle d'équipe : toute PR met à jour la section `[Unreleased]` avant le merge.
Les entrées correspondent aux commits Conventional Commits — `feat:` → Added, `fix:` → Fixed, etc.

---

## Guide de lecture

| Type         | Quand l'utiliser                             | Exemple TRUCKMI             |
| ------------ | -------------------------------------------- | --------------------------- |
| `Added`      | Nouvelle feature livrée                      | Publication d'un trajet     |
| `Changed`    | Modification d'une feature existante         | Nouveau champ sur le profil |
| `Fixed`      | Correction de bug                            | Redirection après login     |
| `Removed`    | Suppression de feature ou de code            | Retrait d'un champ obsolète |
| `Security`   | Correction de faille ou mise à jour sécurité | Rotation clé API            |
| `Deprecated` | Feature qui sera supprimée prochainement     | Ancien endpoint déprécié    |

---

## [Unreleased]

_(aucun changement en cours)_

---

## [1.2.2] - 2026-04-05

Revue responsive mobile — audit et corrections globales UI-14.

### Changed

- `layout.tsx` — padding `p-4 md:p-6` (réduit sur mobile)
- `dashboard/page.tsx` — StatCards `grid-cols-2` sur mobile, boutons actions `flex-col sm:flex-row` + `py-3` (min 44px touch)
- `profil/page.tsx` — header centré mobile (`flex-col items-center sm:flex-row`)
- `BoutonsAction.tsx` — boutons `flex-col sm:flex-row` sur mobile
- `recherche/page.tsx` — padding `p-5 sm:p-8`, flèche `hidden sm:flex`
- `HeroSection.tsx` — sous-titre `text-base sm:text-xl`

---

## [1.2.1] - 2026-04-05

Empty states, skeletons et états d'erreur — micro-détails UI professionnels.

### Added

- `EmptyState` UI-13 (#24) — composant réutilisable (icône Lucide, titre, description, CTA optionnel)
- `SkeletonLigne` + `SkeletonListeLignes` — skeleton animé aux dimensions d'une ligne réservation
- `EtatErreur` — état d'erreur rouge avec bouton "Réessayer" (router.refresh)

### Changed

- `ListeReservations` — vides remplacés par `EmptyState` (PackageSearchIcon / CalendarSearchIcon)
- `dashboard/page.tsx` — vide réservations remplacé par `EmptyState` (CalendarClockIcon)
- `profil/page.tsx` — vide avis remplacé par `EmptyState` (StarOffIcon)
- `resultats/page.tsx` — vides remplacés par `EmptyState` (SearchXIcon)

---

## [1.2.0] - 2026-04-05

Page profil redesignée — avatar, véhicules, avis reçus.

### Added

- `AvatarInitiales` — initiales sur fond orange-500, 3 tailles
- `CarteVehicule` — carte véhicule avec emoji type, marque/modèle, capacités
- `CarteAvis` — carte avis avec étoiles orange-400, commentaire, auteur, date
- `FormulaireAjoutVehicule` UI-12 (#23) — Client Component collapsable, router.refresh() après ajout

### Changed

- `profil/page.tsx` UI-12 (#23) — converti en Server Component, fetch via use cases (ListerVehicules + ListerAvisUtilisateur), header avatar + note moyenne + rôle + date inscription

---

## [1.1.9] - 2026-04-05

Page détail réservation redesignée — messagerie, actions et avis hiérarchisés.

### Changed

- `reservations/[id]/page.tsx` UI-11 (#22) — header badge + shortId, grid 2 cols trajet/demande, icônes Lucide, lien retour avec ArrowLeftIcon
- `BoutonsAction` — Accepter slate-800, Refuser red-600, Livrer orange-500, rounded-xl
- `ZoneMessagerie` — bulles rounded-2xl, scroll automatique via useRef/scrollIntoView, input focus orange-500, bouton SendIcon
- `FormulaireAvis` — étoiles orange-400, textarea focus orange-500, bouton Button primary, succès avec CheckCircleIcon

---

## [1.1.8] - 2026-04-05

Liste des réservations redesignée — tableau de bord des mises en relation.

### Added

- `FiltreStatut` UI-10 (#21) — Client Component, filtres pill All/PENDING/ACCEPTED/DELIVERED/REFUSED, actif orange-500
- `LigneReservation` — ligne cliquable avec badge statut, itinéraire, date, prix, rôle, indicateur > 24h clignotant
- `ListeReservations` — Client Component composant filtre + liste, état vide avec PackageSearchIcon
- Champ `estTransporteur: boolean` dans `ReservationResume` (domain + infrastructure)

### Changed

- `reservations/page.tsx` UI-10 (#21) — Server Component simplifié, délègue le rendu à `ListeReservations`

---

## [1.1.7] - 2026-04-05

Formulaire publication demande de transport redesigné — UX expéditeur < 60 secondes.

### Changed

- `NouvelleExpeditionPage` UI-09 (#20) — scindé en Server Component + Client Component, layout 2/3 + 1/3, dropdown type de marchandise, suffixes kg/m³, succès avec liens

### Added

- `FormulaireNouvelleExpedition` — formulaire client avec recap temps réel et état succès
- `EstimationPrix` — card slate-50 avec estimation indicative poids × 0.5 €/kg, mention non contractuelle

---

## [1.1.6] - 2026-04-05

Formulaire publication trajet redesigné — UX transporteur < 60 secondes.

### Changed

- `FormulaireNouveauTrajet` UI-08 (#19) — layout 2/3 + 1/3, grid 2 colonnes, select emoji véhicule, focus orange, succès avec liens
- `page.tsx` — titre + sous-titre, max-width retiré (géré par le layout)

### Added

- `RecapTrajet` — card slate-50 avec récapitulatif temps réel (itinéraire, date, capacités, prix, véhicule)

---

## [1.1.5] - 2026-04-05

Dashboard transporteur — trajets actifs, réservations PENDING avec actions inline.

### Added

- `CarteReservationPending` — carte client avec boutons Accepter/Refuser inline + router.refresh()
- `CarteTrajetActif` — carte trajet OPEN cliquable avec capacité restante
- Dashboard UI-07 (#18) — section transporteur : 3 stats (trajets/PENDING/note ★), CTA orange "Publier un trajet", liste PENDING avec badge rouge, 3 trajets actifs

### Changed

- `dashboard/page.tsx` — étendu pour CARRIER/BOTH : section expéditeur + séparateur + section transporteur

---

## [1.1.4] - 2026-04-05

Dashboard expéditeur — vue d'ensemble avec stats et accès rapides.

### Added

- `StatCard` — carte stat réutilisable (valeur + label + couleur border-l)
- `CarteReservationResumee` — carte compacte cliquable avec StatusBadge, itinéraire, prix
- Dashboard UI-06 (#17) — bienvenue prénom, 3 stat cards (PENDING/ACCEPTED/DELIVERED), actions rapides filtrées par rôle, 3 dernières réservations

---

## [1.1.3] - 2026-04-05

Recherche et résultats redesignés — UX de découverte trajets.

### Added

- `CarteTrajet` — carte blanche ombre, badge "Disponible" orange, prix orange-500 bold, étoiles transporteur, bouton Réserver
- `SkeletonCard` + `SkeletonGrid` — skeleton loader animé pour la grille résultats
- `FiltresBarre` — barre filtres collapsable (date, poids) avec navigation useRouter

### Changed

- `recherche/page.tsx` — formulaire centré fond slate-50, icônes SearchIcon, inputs orange-500 focus, Button primary
- `resultats/page.tsx` — grille 1/2/3 colonnes, Suspense + SkeletonGrid, état vide avec SearchXIcon

---

## [1.1.2] - 2026-04-05

Landing page publique — vitrine marketing de TRUCKMI.

### Added

- Landing page UI-04 (#15) — 4 sections : Hero, Comment ça marche, Pourquoi TRUCKMI, CTA final
- `HeroSection` — titre `text-6xl`, 2 CTA (orange + slate), badge et social proof
- `CommentCaMarche` — 3 étapes avec icônes Lucide sur fond `slate-50`, responsive grid

### Changed

- `app/(public)/layout.tsx` — nav sticky avec backdrop-blur, logo orange, CTA inscription orange-500
- `app/(public)/page.tsx` — page complète remplaçant le redirect vers `/inscription`

---

## [1.1.1] - 2026-04-05

Pages auth redesignées — première impression utilisateur alignée avec l'identité TRUCKMI.

### Changed

- Page Login UI-03 (#14) — layout deux colonnes, fond `slate-800` + tagline, inputs `orange-500` focus, CTA orange via `Button`
- Page Inscription UI-03 (#14) — même layout, sélecteur de rôle par cartes cliquables remplaçant les radios natifs

### Added

- `app/(auth)/layout.tsx` — layout deux colonnes Server Component partagé Login/Inscription
- `SelecteurRole` — 3 cartes cliquables (Expéditeur / Transporteur / Les deux) avec bordure `orange-500` sur sélection

---

## [1.1.0] - 2026-04-05

Layout global — shell applicatif complet pour toutes les pages connectées.

### Added

- Layout dashboard UI-02 (#13) — shell `Sidebar` + `Header` + `BottomNav` remplaçant le layout minimaliste
- `Sidebar` desktop (≥ 1024px) — fond `slate-800`, logo TRUCKMI, navigation filtrée par rôle utilisateur
- `Header` — avatar initiales `orange-500`, prénom/nom, bouton déconnexion
- `BottomNav` mobile (< 1024px) — fixée en bas, icônes Lucide React, item actif `orange-400`
- `NavItem` — Client Component isolé pour `usePathname()`, état actif par route
- 📦 `lucide-react` — icônes Lucide (HomeIcon, TruckIcon, PackageIcon, MessageSquareIcon, UserIcon, LogOutIcon)

---

## [1.0.1] - 2026-04-05

Design system — fondations UI pour les tickets UI-02 à UI-14.

### Added

- Design system UI-01 (#12) — configuration Tailwind (Inter, content paths), tokens de base dans `globals.css`
- Composant `Button` — variantes `primary` (orange-500), `secondary` (slate-800), `ghost`, `danger` + spinner `isLoading`
- Composant `Card` + sous-composants `CardHeader` / `CardBody` — conteneur blanc `rounded-xl shadow-sm`
- Composant `StatusBadge` — badge universel pour `BookingStatus`, `TripStatus`, `ShipmentStatus`
- Types partagés `BookingStatus`, `TripStatus`, `ShipmentStatus`, `AnyStatus` dans `src/commun/domain/types.ts`
- Alias TypeScript `@components/*` → `./components/*` dans `tsconfig.json`
- Font Inter via `next/font/google` avec variable CSS `--font-inter` dans `app/layout.tsx`

---

## [1.0.0] - 2026-03-30

MVP v1 livré — flux complet expéditeur / transporteur opérationnel.

### Added

- Initialisation du projet — stack Next.js 14, Supabase, Prisma, Tailwind, shadcn/ui, Resend
- Architecture orientée use cases — Clean Architecture / CQS — vocabulaire métier en français
- ADR-0001 à ADR-0005 : décisions de stack, auth, ORM, paiement, architecture
- Ajouter le use case `InscrireUtilisateur` — inscription avec choix du rôle SENDER / CARRIER / BOTH (utilisateurs) (#2)
- Ajouter le use case `ConnecterUtilisateur` — login email/password via Supabase Auth (utilisateurs) (#3)
- Ajouter les use cases `ObtenirProfilUtilisateur`, `ModifierProfil`, `AjouterVehicule` (utilisateurs) (#5)
- Ajouter le use case `PublierTrajet` — formulaire avec capacité kg/m³ et véhicule (trajets) (#4)
- Ajouter les use cases `RechercherTrajetsCompatibles` et `FiltrerTrajets` — recherche par ville, date, capacité (trajets) (#7)
- Ajouter le use case `PublierDemandeTransport` — formulaire publication besoin expéditeur (expeditions) (#6)
- Ajouter le use case `ReserverTrajet` — création réservation PENDING avec vérification de capacité (reservations) (#8)
- Ajouter les use cases `AccepterReservation`, `RefuserReservation`, `MarquerLivre` — workflow PENDING → ACCEPTED → DELIVERED (reservations) (#9)
- Ajouter les use cases `EnvoyerMessage` et `ListerMessages` — messagerie par réservation avec zone de chat (messagerie) (#10)
- Ajouter les use cases `LaisserAvis` et `ListerAvisUtilisateur` — avis 1-5 après livraison DELIVERED (avis) (#11)
- Notifications email transactionnelles via Resend — nouvelle réservation, acceptation, refus, livraison (commun)

---

## Règles d'équipe

**Quand mettre à jour ce fichier**

- À chaque PR — dans `[Unreleased]`, avant le merge
- Au moment d'une release — renommer `[Unreleased]` en `[version] - [date]` et créer un nouveau `[Unreleased]` vide au-dessus

**Format d'une entrée**

- Phrase courte, active, sans point final
- Commencer par un verbe à l'infinitif : Ajouter, Corriger, Modifier, Supprimer
- Mentionner le contexte métier concerné si utile : `(trajets)`, `(reservations)`, `(utilisateurs)`
- Référencer le ticket GitHub si pertinent : `(#42)`

**Exemples d'entrées correctes**

```markdown
### Added

- Ajouter le use case PublierTrajet (trajets) (#12)
- Ajouter le use case ReserverTrajet et workflow PENDING → ACCEPTED → DELIVERED (reservations) (#18)

### Fixed

- Corriger la redirection après login quand le rôle est BOTH (utilisateurs) (#31)
- Corriger le calcul de capacité disponible dans ReserverTrajet (reservations) (#35)

### Changed

- Modifier le champ volumeM3 pour accepter les décimales (trajets) (#29)
```

**Ce qu'on ne met PAS dans ce fichier**

- Les détails techniques d'implémentation → dans les commits
- Les refactorings internes sans impact utilisateur → dans `chore:`
- Les mises à jour de dépendances mineures → dans `chore(deps):`
