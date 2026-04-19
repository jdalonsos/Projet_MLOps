# ADR-0005 — Architecture orientée use cases (Clean Architecture / CQS)

|                    |              |
| ------------------ | ------------ |
| **Date**           | 26 mars 2026 |
| **Statut**         | Accepté      |
| **Décideurs**      | [NOMS]       |
| **Ticket associé** | [LIEN]       |

---

## 1. Problème à résoudre

Dans un projet piloté par des LLMs (vibe coding), le risque principal n'est pas la quantité de code généré — c'est sa **localisation**. Sans structure explicite, la logique métier se disperse : dans les routes API, dans les composants React, dans les pages Next.js, parfois dans plusieurs endroits à la fois. Ce code est difficile à relire, difficile à tester, et difficile à faire évoluer. Il fallait choisir une architecture qui impose une localisation stricte de chaque responsabilité, lisible par les humains comme par les LLMs, et directement pilotée par le vocabulaire métier de TRUCKMI.

---

## 2. Contexte

TRUCKMI est une marketplace à deux faces (expéditeurs / transporteurs) avec un modèle de données relationnel à sept entités, des workflows de statuts multiples (`Booking` : PENDING → ACCEPTED → DELIVERED) et des règles métier précises (vérification de capacité avant réservation, avis uniquement après livraison, messagerie uniquement dans le contexte d'une réservation). En vibe coding, le LLM génère du code en réponse à des prompts — sans contrainte architecturale forte, il place naturellement la logique là où c'est le plus simple : dans la route API ou dans le composant. Ce comportement produit une base de code dans laquelle il est impossible de savoir où chercher une règle métier. Le projet devait adopter une structure assez explicite pour que le LLM la respecte automatiquement quand on lui fournit `CLAUDE.md` et `CONTEXT.md` en contexte de session.

---

## 3. Décision

Le projet adopte une **architecture orientée use cases** inspirée de la Clean Architecture (Robert C. Martin) et de l'architecture hexagonale, avec le principe **CQS** (Command Query Separation).

### Structure par contexte métier

Le code est organisé en sept contextes métier (`expeditions`, `trajets`, `reservations`, `messagerie`, `avis`, `utilisateurs`, `commun`). Chaque contexte est découpé en quatre couches :

```
src/[contexte]/
├── application/      # Points d'entrée : routes API, DTO, mappers — zéro logique métier
├── usecases/         # Comportements métier — un use case = une classe, une méthode executer()
├── domain/           # Entités, règles métier, interfaces de repositories — zéro dépendance technique
└── infrastructure/   # Implémentations techniques : Prisma, Resend, Supabase Storage
```

### Principe CQS

Chaque use case est classifié explicitement :

- **Commande** : modifie l'état du système, ne retourne rien ou un identifiant
- **Requête** : lit l'état du système sans le modifier, retourne des données

### Règles non négociables

- Un use case = un seul comportement métier
- Un use case expose une seule méthode publique : `executer()`
- Les noms de classes sont en **français**, au verbe + nom métier (`PublierTrajet`, `ReserverTrajet`)
- `domain/` n'a aucune dépendance sur Prisma, Supabase, Resend ou tout autre outil technique
- Toute logique métier réside dans `usecases/` ou `domain/` — jamais dans `application/`, les pages ou les composants UI

---

## 4. Raisons détaillées

**Localisation prévisible de la logique métier**

- Dans une architecture use cases, trouver où se trouve une règle métier est trivial : elle est dans `usecases/` ou `domain/`, jamais ailleurs
- Cette prévisibilité est particulièrement précieuse en vibe coding : quand on fournit le contexte au LLM, il sait exactement dans quel fichier générer le code et quelle couche ne pas toucher

**Alignement avec le vocabulaire métier**

- Les noms de use cases (`PublierTrajet`, `ReserverTrajet`, `LaisserAvis`) correspondent au langage utilisé par les utilisateurs et les parties prenantes — pas à des termes techniques (`createTrip`, `updateBookingStatus`)
- Cet alignement réduit les malentendus entre la description d'un ticket et le code produit
- Chaque use case est un vecteur de communication : un non-développeur peut lire la liste des use cases et comprendre ce que fait l'application

**Isolation du domaine**

- La couche `domain/` ne dépend d'aucun outil technique — elle peut être testée unitairement sans base de données, sans Prisma, sans Next.js
- Si Prisma est remplacé demain par un autre ORM, seule la couche `infrastructure/` change — les use cases et le domaine sont intacts
- Cette isolation est rendue explicite par les interfaces de repository définies dans `domain/` et implémentées dans `infrastructure/`

**Principe CQS**

- Séparer les commandes (qui modifient) des requêtes (qui lisent) force à penser chaque comportement dans un seul sens
- Une commande ne retourne pas de données métier — elle retourne au maximum un identifiant. Une requête ne modifie rien. Cette contrainte élimine les effets de bord inattendus
- Le CQS rend les use cases plus faciles à tester : une commande se teste par ses effets sur le système, une requête par ses données retournées

**Compatibilité avec le vibe coding**

- Une architecture explicite est plus facile à transmettre par prompt qu'une architecture implicite
- `CLAUDE.md` contient les patterns à suivre (use case commande, use case requête, interface repository, implémentation Prisma, route API) — le LLM reproduit ces patterns sans les réinventer à chaque session
- La règle "un use case = une classe = une méthode `executer()`" est suffisamment simple et contraignante pour être respectée par n'importe quel LLM sans dérive

---

## 5. Alternatives écartées

| Alternative                                                                  | Pourquoi écartée                                                                                                                                          | Ce qu'on perd                                                                 |
| ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Feature-based (dossiers par feature Next.js)                                 | Logique métier dispersée entre composants, pages et routes — impossible à localiser en vibe coding                                                        | Moins de fichiers, structure plus proche du routing Next.js natif             |
| MVC classique (Model / View / Controller)                                    | Le Controller concentre trop de responsabilités — logique métier, validation, orchestration — difficile à maintenir et à tester                           | Familiarité pour les développeurs venant de frameworks comme Rails ou Laravel |
| Architecture en couches horizontales (controllers / services / repositories) | Les "services" deviennent des fourre-tout sans règle de granularité — un `TripService` avec 15 méthodes n'est pas plus lisible qu'un fichier monolithique | Simplicité apparente, moins de fichiers                                       |
| DDD complet (Domain-Driven Design)                                           | Agrégats, événements de domaine, CQRS complet — complexité disproportionnée pour un MVP de 7 entités piloté par une petite équipe                         | Modélisation très fine du domaine, évolutivité maximale                       |
| CQRS complet (bases de données séparées lecture/écriture)                    | Nécessite deux bases de données et une infrastructure de synchronisation — incompatible avec le budget 0€/mois                                            | Performance maximale en lecture, scalabilité indépendante lecture/écriture    |

---

## 6. Cartographie des use cases v1

### Commandes (modifient l'état)

| Contexte       | Use case                  | Comportement                                                  |
| -------------- | ------------------------- | ------------------------------------------------------------- |
| `utilisateurs` | `InscrireUtilisateur`     | Crée un compte avec rôle SENDER / CARRIER / BOTH              |
| `utilisateurs` | `ModifierProfil`          | Met à jour les informations du profil                         |
| `utilisateurs` | `AjouterVehicule`         | Ajoute un véhicule (requis pour publier un trajet)            |
| `trajets`      | `PublierTrajet`           | Un transporteur publie un trajet avec sa capacité             |
| `expeditions`  | `PublierDemandeTransport` | Un expéditeur publie un besoin de transport                   |
| `expeditions`  | `AnnulerDemande`          | Annule une demande non encore matchée                         |
| `reservations` | `ReserverTrajet`          | Crée une Booking PENDING entre un Trip et une ShipmentRequest |
| `reservations` | `AccepterReservation`     | Transporteur accepte → ACCEPTED, ShipmentRequest → MATCHED    |
| `reservations` | `RefuserReservation`      | Transporteur refuse → REFUSED                                 |
| `reservations` | `MarquerLivre`            | Livraison confirmée → DELIVERED                               |
| `messagerie`   | `EnvoyerMessage`          | Envoie un message dans le contexte d'une réservation          |
| `avis`         | `LaisserAvis`             | Soumet un avis — uniquement si Booking.status === DELIVERED   |

### Requêtes (lisent l'état)

| Contexte       | Use case                       | Comportement                                         |
| -------------- | ------------------------------ | ---------------------------------------------------- |
| `trajets`      | `RechercherTrajetsCompatibles` | Recherche par ville départ / arrivée                 |
| `trajets`      | `FiltrerTrajets`               | Affine les résultats par date et capacité            |
| `expeditions`  | `ListerDemandesExpéditeur`     | Liste les demandes d'un expéditeur connecté          |
| `reservations` | `ObtenirDetailReservation`     | Détail d'une réservation avec les parties impliquées |
| `messagerie`   | `ListerMessages`               | Liste les messages d'une réservation                 |
| `avis`         | `ListerAvisUtilisateur`        | Liste les avis reçus par un utilisateur              |

---

## 7. Règle de dépendance

Les dépendances ne vont que dans un sens — de l'extérieur vers le centre :

```
application/  →  usecases/  →  domain/
infrastructure/             →  domain/
```

- `application/` connaît `usecases/` — jamais l'inverse
- `usecases/` connaît `domain/` — jamais l'infrastructure
- `domain/` ne connaît personne — zéro import externe
- `infrastructure/` connaît `domain/` (pour implémenter les interfaces) — jamais `usecases/`

---

## 8. Conséquences

**Positives ✅**

- Localisation prévisible de toute logique métier — un ticket = un ou plusieurs use cases identifiables immédiatement
- Vocabulaire métier en français dans le code — alignement naturel entre les specs, les tickets et l'implémentation
- Domaine testable sans base de données — les use cases peuvent être testés avec des repositories mockés
- Architecture transmissible par prompt — `CLAUDE.md` suffit à contraindre le LLM à respecter la structure sans dérive
- Remplacement de Prisma possible sans toucher aux use cases ni au domaine

**Négatives / risques ❌**

- **Nombre de fichiers élevé** : chaque use case est un fichier — sur 20 use cases, cela représente 20 fichiers minimum dans `usecases/`, plus les interfaces et implémentations associées
- **Indirection** : une requête HTTP traverse `application/` → `usecases/` → `infrastructure/` avant d'atteindre la base — plus de fichiers à ouvrir pour suivre un flux complet
- **Discipline requise** : la règle "zéro logique dans application/" doit être activement maintenue — en vibe coding, le LLM peut parfois glisser de la logique dans la route si le prompt n'est pas assez précis
- **Courbe d'apprentissage** : un développeur junior découvrant le projet peut être désorienté par le nombre de couches avant de comprendre la logique de navigation

**Ce que cette décision rend plus difficile**
Ajouter un comportement simple (ex : mettre à jour un champ) nécessite de créer un use case dédié même si cela semble disproportionné — la règle "un use case = un comportement" ne souffre pas d'exception. De même, partager de la logique entre deux use cases doit passer par le `domain/` ou un service de domaine — jamais par un import direct entre use cases.
