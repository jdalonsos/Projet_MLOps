#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────
# TRUCKMI — Initialisation des labels et tickets GitHub
# Prérequis : gh CLI installé et authentifié (gh auth login)
# Usage     : bash .github/setup-issues.sh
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

# Priorité
gh label create "priority: p0" --color "FF0000" --description "Bloquant — à traiter immédiatement" --force
gh label create "priority: p1" --color "FF6600" --description "Urgent — sprint en cours" --force
gh label create "priority: p2" --color "FFCC00" --description "Normal — prochain sprint" --force
gh label create "priority: p3" --color "AAAAAA" --description "Nice-to-have — backlog" --force

# Type
gh label create "type: feature"  --color "0075CA" --description "Nouvelle fonctionnalité" --force
gh label create "type: bug"      --color "D73A4A" --description "Correction de bug" --force
gh label create "type: refactor" --color "E4E669" --description "Refactoring sans impact utilisateur" --force
gh label create "type: docs"     --color "0052CC" --description "Documentation" --force
gh label create "type: chore"    --color "CCCCCC" --description "Tâche technique, dépendances, CI" --force

# Contexte métier
gh label create "area: utilisateurs" --color "BFD4F2" --description "Comptes, rôles, véhicules, auth" --force
gh label create "area: trajets"      --color "BFD4F2" --description "Publication et recherche de trajets" --force
gh label create "area: expeditions"  --color "BFD4F2" --description "Demandes de transport expéditeurs" --force
gh label create "area: reservations" --color "BFD4F2" --description "Mise en relation et workflow statuts" --force
gh label create "area: messagerie"   --color "BFD4F2" --description "Échanges par réservation" --force
gh label create "area: avis"         --color "BFD4F2" --description "Évaluations après livraison" --force
gh label create "area: infra"        --color "F9D0C4" --description "CI, déploiement, config, BDD" --force

echo "✓ Labels créés"
echo ""

# ═════════════════════════════════════════════════════════════════
# PARTIE 2 — TICKETS (p0 → p1 → p2)
# ═════════════════════════════════════════════════════════════════

echo "── Création des tickets ─────────────────────────────────────"

# ── TICKET 1 — p0 ────────────────────────────────────────────────
gh issue create \
  --title "[utilisateurs] InscrireUtilisateur — inscription avec choix du rôle" \
  --label "priority: p0,type: feature,area: utilisateurs" \
  --body "$(cat <<'EOF'
## Contexte
Sans inscription, aucune autre feature n'est utilisable. C'est le point d'entrée de tout utilisateur sur TRUCKMI. Le rôle choisi à l'inscription (SENDER / CARRIER / BOTH) conditionne les pages et actions accessibles.

## Critères d'acceptation
- [ ] L'utilisateur peut s'inscrire avec email + mot de passe
- [ ] Le formulaire propose 3 rôles : Expéditeur, Transporteur, Les deux
- [ ] Le rôle est enregistré sur l'entité User en base
- [ ] Un email de confirmation est envoyé via Resend
- [ ] Les erreurs (email déjà utilisé, mot de passe trop court) affichent un message clair
- [ ] TypeScript sans erreurs ni `any`
- [ ] Le use case est dans `src/utilisateurs/usecases/`
- [ ] Aucune logique métier dans la route API ou le composant

## Use cases concernés
- `InscrireUtilisateur` (commande)

## Fichiers probablement concernés
- `src/utilisateurs/usecases/InscrireUtilisateur.ts`
- `src/utilisateurs/domain/Utilisateur.ts`
- `src/utilisateurs/infrastructure/UtilisateurRepositoryPrisma.ts`
- `app/api/utilisateurs/route.ts`
- `app/(auth)/inscription/page.tsx`

## Notes techniques
- Auth via Supabase Auth exclusivement (ADR-0002) — ne pas réinventer
- Le `role` est stocké dans la table `User` Prisma, pas dans les metadata Supabase
- Après inscription, rediriger vers le dashboard selon le rôle
EOF
)"

echo "✓ Ticket 1 créé"

# ── TICKET 2 — p0 ────────────────────────────────────────────────
gh issue create \
  --title "[utilisateurs] ConnecterUtilisateur — login email/password via Supabase Auth" \
  --label "priority: p0,type: feature,area: utilisateurs" \
  --body "$(cat <<'EOF'
## Contexte
La connexion est le prérequis de toutes les features protégées. Sans elle, aucun utilisateur existant ne peut accéder à son espace.

## Critères d'acceptation
- [ ] L'utilisateur peut se connecter avec email + mot de passe
- [ ] La session est persistée côté serveur (cookies Supabase SSR)
- [ ] En cas d'erreur (mauvais mot de passe, compte inexistant), un message clair s'affiche
- [ ] Après connexion, redirection vers le dashboard adapté au rôle
- [ ] TypeScript sans erreurs ni `any`
- [ ] Le use case est dans `src/utilisateurs/usecases/`
- [ ] Aucune logique métier dans la route API ou le composant

## Use cases concernés
- `ConnecterUtilisateur` (commande)

## Fichiers probablement concernés
- `src/utilisateurs/usecases/ConnecterUtilisateur.ts`
- `src/commun/infrastructure/supabase/server.ts`
- `app/(auth)/login/page.tsx`
- `app/api/utilisateurs/[id]/route.ts`

## Notes techniques
- Utiliser `@supabase/ssr` pour la gestion des cookies (ADR-0002)
- Ne jamais stocker le token côté client — session serveur uniquement
- Vérifier `role` dans la table `User` après auth pour la redirection
EOF
)"

echo "✓ Ticket 2 créé"

# ── TICKET 3 — p0 ────────────────────────────────────────────────
gh issue create \
  --title "[trajets] PublierTrajet — formulaire de publication avec capacité kg/m³" \
  --label "priority: p0,type: feature,area: trajets" \
  --body "$(cat <<'EOF'
## Contexte
Sans trajets publiés, les expéditeurs n'ont rien à réserver. C'est la feature fondatrice côté transporteur.

## Critères d'acceptation
- [ ] Un transporteur (role CARRIER ou BOTH) peut publier un trajet
- [ ] Le formulaire contient : ville départ, ville arrivée, date, capacité kg, capacité m³, prix indicatif
- [ ] Un véhicule doit être sélectionné parmi les véhicules du transporteur
- [ ] Le trajet est créé avec le statut OPEN
- [ ] Un utilisateur SENDER ne voit pas ce formulaire
- [ ] Les erreurs de validation (champs manquants, capacité négative) sont affichées
- [ ] TypeScript sans erreurs ni `any`
- [ ] Le use case est dans `src/trajets/usecases/`
- [ ] Aucune logique métier dans la route API ou le composant

## Use cases concernés
- `PublierTrajet` (commande)

## Fichiers probablement concernés
- `src/trajets/usecases/PublierTrajet.ts`
- `src/trajets/domain/Trajet.ts`
- `src/trajets/domain/TrajetRepository.ts`
- `src/trajets/infrastructure/TrajetRepositoryPrisma.ts`
- `app/api/trajets/route.ts`
- `app/(dashboard)/trajets/nouveau/page.tsx`

## Notes techniques
- Un `Vehicle` est requis pour créer un `Trip` (règle métier ADR-0005)
- Vérifier `role === 'CARRIER' || role === 'BOTH'` avant d'autoriser l'accès
- Le champ `prixEuros` est indicatif — pas de transaction en v1 (ADR-0004)
EOF
)"

echo "✓ Ticket 3 créé"

# ── TICKET 4 — p0 ────────────────────────────────────────────────
gh issue create \
  --title "[utilisateurs] AjouterVehicule — ajouter un véhicule au profil transporteur" \
  --label "priority: p0,type: feature,area: utilisateurs" \
  --body "$(cat <<'EOF'
## Contexte
Un véhicule est obligatoire pour publier un trajet. Ce ticket débloque donc le ticket PublierTrajet. Sans véhicule enregistré, le transporteur ne peut pas utiliser la plateforme.

## Critères d'acceptation
- [ ] Un transporteur peut ajouter un véhicule (type : CAR / VAN / TRUCK, plaque, description)
- [ ] Le véhicule apparaît dans la liste sur la page profil
- [ ] Le véhicule est sélectionnable lors de la publication d'un trajet
- [ ] Un utilisateur SENDER ne voit pas cette section
- [ ] TypeScript sans erreurs ni `any`
- [ ] Le use case est dans `src/utilisateurs/usecases/`
- [ ] Aucune logique métier dans la route API ou le composant

## Use cases concernés
- `AjouterVehicule` (commande)

## Fichiers probablement concernés
- `src/utilisateurs/usecases/AjouterVehicule.ts`
- `src/utilisateurs/domain/Utilisateur.ts`
- `src/utilisateurs/infrastructure/UtilisateurRepositoryPrisma.ts`
- `app/api/utilisateurs/[id]/route.ts`
- `app/(dashboard)/profil/page.tsx`

## Notes techniques
- L'entité `Vehicle` est liée à `User` — un user peut avoir plusieurs véhicules
- Types autorisés : CAR | VAN | TRUCK (enum Prisma)
EOF
)"

echo "✓ Ticket 4 créé"

# ── TICKET 5 — p1 ────────────────────────────────────────────────
gh issue create \
  --title "[expeditions] PublierDemandeTransport — formulaire publication demande expéditeur" \
  --label "priority: p1,type: feature,area: expeditions" \
  --body "$(cat <<'EOF'
## Contexte
Sans demandes publiées par les expéditeurs, les transporteurs n'ont rien à matcher. C'est la feature fondatrice côté expéditeur.

## Critères d'acceptation
- [ ] Un expéditeur (role SENDER ou BOTH) peut publier une demande
- [ ] Le formulaire contient : ville départ, ville arrivée, date souhaitée, poids kg, volume m³, type de marchandise, description
- [ ] La demande est créée avec le statut OPEN
- [ ] Un utilisateur CARRIER ne voit pas ce formulaire
- [ ] Les erreurs de validation sont affichées
- [ ] TypeScript sans erreurs ni `any`
- [ ] Le use case est dans `src/expeditions/usecases/`
- [ ] Aucune logique métier dans la route API ou le composant

## Use cases concernés
- `PublierDemandeTransport` (commande)

## Fichiers probablement concernés
- `src/expeditions/usecases/PublierDemandeTransport.ts`
- `src/expeditions/domain/ShipmentRequest.ts`
- `src/expeditions/domain/ExpeditionRepository.ts`
- `src/expeditions/infrastructure/ExpeditionRepositoryPrisma.ts`
- `app/api/expeditions/route.ts`
- `app/(dashboard)/expeditions/nouvelle/page.tsx`

## Notes techniques
- Statuts ShipmentRequest : OPEN | MATCHED | DONE | CANCELLED
- La demande passe en MATCHED automatiquement quand une Booking associée est ACCEPTED (lié au ticket ReserverTrajet)
EOF
)"

echo "✓ Ticket 5 créé"

# ── TICKET 6 — p1 ────────────────────────────────────────────────
gh issue create \
  --title "[trajets] RechercherTrajetsCompatibles — recherche par ville départ/arrivée" \
  --label "priority: p1,type: feature,area: trajets" \
  --body "$(cat <<'EOF'
## Contexte
La recherche est le point d'entrée des visiteurs et des expéditeurs. Sans elle, il est impossible de trouver un trajet et donc de réserver.

## Critères d'acceptation
- [ ] N'importe quel visiteur (connecté ou non) peut rechercher des trajets
- [ ] La recherche accepte : ville départ, ville arrivée (texte libre, insensible à la casse)
- [ ] Les résultats affichent uniquement les trajets avec statut OPEN
- [ ] Chaque résultat affiche : villes, date, capacité disponible, prix indicatif, note transporteur
- [ ] Si aucun résultat, un message explicite est affiché
- [ ] TypeScript sans erreurs ni `any`
- [ ] Le use case est dans `src/trajets/usecases/`
- [ ] Aucune logique métier dans la route API ou le composant

## Use cases concernés
- `RechercherTrajetsCompatibles` (requête)
- `FiltrerTrajets` (requête) — filtres date et capacité optionnels

## Fichiers probablement concernés
- `src/trajets/usecases/RechercherTrajetsCompatibles.ts`
- `src/trajets/usecases/FiltrerTrajets.ts`
- `src/trajets/infrastructure/TrajetRepositoryPrisma.ts`
- `app/api/trajets/route.ts`
- `app/(public)/recherche/page.tsx`
- `app/(public)/resultats/page.tsx`

## Notes techniques
- Recherche texte avec `contains` Prisma + `mode: insensitive`
- Accessible aux visiteurs non connectés — pas de vérification auth sur ce endpoint
EOF
)"

echo "✓ Ticket 6 créé"

# ── TICKET 7 — p1 ────────────────────────────────────────────────
gh issue create \
  --title "[reservations] ReserverTrajet — création d'une réservation PENDING" \
  --label "priority: p1,type: feature,area: reservations" \
  --body "$(cat <<'EOF'
## Contexte
La réservation est l'entité centrale de TRUCKMI — c'est le moment où expéditeur et transporteur se trouvent. Sans ce ticket, la marketplace n'a aucune valeur.

## Critères d'acceptation
- [ ] Un expéditeur peut réserver un trajet depuis la page résultats ou détail trajet
- [ ] La Booking est créée avec le statut PENDING
- [ ] La capacité disponible du trajet est vérifiée avant création (refus si insuffisante)
- [ ] L'expéditeur peut associer une de ses demandes existantes à la réservation
- [ ] Le transporteur reçoit une notification email (Resend)
- [ ] TypeScript sans erreurs ni `any`
- [ ] Le use case est dans `src/reservations/usecases/`
- [ ] Aucune logique métier dans la route API ou le composant

## Use cases concernés
- `ReserverTrajet` (commande)

## Fichiers probablement concernés
- `src/reservations/usecases/ReserverTrajet.ts`
- `src/reservations/domain/Reservation.ts`
- `src/reservations/domain/ReservationRepository.ts`
- `src/reservations/infrastructure/ReservationRepositoryPrisma.ts`
- `app/api/reservations/route.ts`
- `app/(dashboard)/reservations/page.tsx`

## Notes techniques
- Vérifier `Trip.availableKg >= ShipmentRequest.weightKg` avant création — règle métier critique
- `Booking` est l'entité centrale (ADR-0005) — relie Trip et ShipmentRequest
- Statuts Booking : PENDING | ACCEPTED | REFUSED | CANCELLED | DELIVERED
EOF
)"

echo "✓ Ticket 7 créé"

# ── TICKET 8 — p1 ────────────────────────────────────────────────
gh issue create \
  --title "[reservations] AccepterReservation + MarquerLivre — workflow ACCEPTED → DELIVERED" \
  --label "priority: p1,type: feature,area: reservations" \
  --body "$(cat <<'EOF'
## Contexte
Sans ce workflow, les réservations restent bloquées en PENDING. C'est la feature qui finalise la mise en relation et déclenche les notifications.

## Critères d'acceptation
- [ ] Le transporteur peut accepter une réservation PENDING → statut ACCEPTED
- [ ] Le transporteur peut refuser une réservation PENDING → statut REFUSED
- [ ] Quand une Booking passe en ACCEPTED, la ShipmentRequest associée passe en MATCHED
- [ ] L'expéditeur peut marquer la livraison effectuée → statut DELIVERED
- [ ] Chaque changement de statut déclenche un email de notification (Resend)
- [ ] TypeScript sans erreurs ni `any`
- [ ] Les use cases sont dans `src/reservations/usecases/`
- [ ] Aucune logique métier dans la route API ou le composant

## Use cases concernés
- `AccepterReservation` (commande)
- `RefuserReservation` (commande)
- `MarquerLivre` (commande)

## Fichiers probablement concernés
- `src/reservations/usecases/AccepterReservation.ts`
- `src/reservations/usecases/RefuserReservation.ts`
- `src/reservations/usecases/MarquerLivre.ts`
- `src/reservations/infrastructure/ReservationRepositoryPrisma.ts`
- `app/api/reservations/[id]/route.ts`
- `app/(dashboard)/reservations/[id]/page.tsx`

## Notes techniques
- Quand Booking → ACCEPTED : ShipmentRequest → MATCHED (side effect à gérer dans le use case)
- Quand Booking → DELIVERED : débloquer le use case LaisserAvis (lié au ticket avis)
- Seul le transporteur peut accepter/refuser — vérifier l'identité dans la route API
EOF
)"

echo "✓ Ticket 8 créé"

# ── TICKET 9 — p2 ────────────────────────────────────────────────
gh issue create \
  --title "[messagerie] EnvoyerMessage + ListerMessages — messagerie par réservation" \
  --label "priority: p2,type: feature,area: messagerie" \
  --body "$(cat <<'EOF'
## Contexte
La messagerie permet à l'expéditeur et au transporteur de coordonner les détails de la livraison (heure, lieu exact, modalités de paiement). Elle est liée à une Booking — pas de messagerie hors réservation.

## Critères d'acceptation
- [ ] Les deux parties d'une Booking peuvent s'envoyer des messages
- [ ] Les messages sont listés chronologiquement dans le détail de la réservation
- [ ] Un message ne peut pas être envoyé si la Booking est CANCELLED ou REFUSED
- [ ] Un utilisateur extérieur à la Booking ne peut pas accéder aux messages
- [ ] TypeScript sans erreurs ni `any`
- [ ] Les use cases sont dans `src/messagerie/usecases/`
- [ ] Aucune logique métier dans la route API ou le composant

## Use cases concernés
- `EnvoyerMessage` (commande)
- `ListerMessages` (requête)

## Fichiers probablement concernés
- `src/messagerie/usecases/EnvoyerMessage.ts`
- `src/messagerie/usecases/ListerMessages.ts`
- `src/messagerie/domain/Message.ts`
- `src/messagerie/infrastructure/MessageRepositoryPrisma.ts`
- `app/api/messagerie/[reservationId]/route.ts`
- `app/(dashboard)/reservations/[id]/page.tsx`

## Notes techniques
- Un `Message` appartient toujours à une `Booking` — jamais de messagerie hors réservation (ADR-0005)
- Pas de temps réel en v1 — polling simple ou rechargement de page
- Supabase Realtime envisageable en v2
EOF
)"

echo "✓ Ticket 9 créé"

# ── TICKET 10 — p2 ───────────────────────────────────────────────
gh issue create \
  --title "[avis] LaisserAvis — note 1-5 après livraison DELIVERED" \
  --label "priority: p2,type: feature,area: avis" \
  --body "$(cat <<'EOF'
## Contexte
Les avis construisent la confiance sur la plateforme. Un transporteur bien noté sera préféré. Les avis ne sont autorisés qu'après livraison confirmée pour éviter les abus.

## Critères d'acceptation
- [ ] Un utilisateur peut laisser un avis uniquement si Booking.status === DELIVERED
- [ ] L'avis contient une note (1 à 5) et un commentaire optionnel
- [ ] Un seul avis par utilisateur par Booking (contrainte d'unicité)
- [ ] Les avis reçus sont visibles sur le profil public du transporteur
- [ ] TypeScript sans erreurs ni `any`
- [ ] Le use case est dans `src/avis/usecases/`
- [ ] Aucune logique métier dans la route API ou le composant

## Use cases concernés
- `LaisserAvis` (commande)
- `ListerAvisUtilisateur` (requête)

## Fichiers probablement concernés
- `src/avis/usecases/LaisserAvis.ts`
- `src/avis/usecases/ListerAvisUtilisateur.ts`
- `src/avis/domain/Avis.ts`
- `src/avis/infrastructure/AvisRepositoryPrisma.ts`
- `app/api/avis/route.ts`
- `app/(dashboard)/reservations/[id]/page.tsx`

## Notes techniques
- Contrainte : `Review` uniquement si `Booking.status === DELIVERED` — vérification dans le use case
- Contrainte d'unicité : un seul avis par (userId, bookingId) — gérer l'erreur Prisma P2002
EOF
)"

echo "✓ Ticket 10 créé"

echo ""
echo "═══════════════════════════════════════════════════════════"
echo "✓ Setup terminé — 17 labels + 10 tickets créés"
echo "  Consulter : gh issue list"
echo "═══════════════════════════════════════════════════════════"
