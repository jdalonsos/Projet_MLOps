# Document de Exigences — TRUCKMI

## Introduction

TRUCKMI est une marketplace de transport collaboratif qui met en relation des expéditeurs
(personnes souhaitant envoyer une marchandise) et des transporteurs (personnes ayant de la
place disponible sur un trajet). La v1 couvre le cycle complet : inscription avec rôle,
publication de besoins et de trajets, recherche, matching, réservation avec workflow de
statuts, messagerie par réservation, avis après livraison, et notifications email.

L'application est entièrement en français. Le périmètre est strictement limité à la v1 —
aucun paiement en ligne, aucune carte interactive, aucun KYC, aucune application mobile.

---

## Glossaire

- **Système** : l'application web TRUCKMI dans son ensemble
- **Expéditeur** : utilisateur avec le rôle SENDER ou BOTH qui publie des demandes de transport
- **Transporteur** : utilisateur avec le rôle CARRIER ou BOTH qui publie des trajets disponibles
- **Utilisateur** : toute personne inscrite sur la plateforme (rôle SENDER, CARRIER ou BOTH)
- **Visiteur** : personne non connectée qui consulte la plateforme
- **Demande** : entité ShipmentRequest publiée par un Expéditeur (ville départ → arrivée, date, poids, volume, type de marchandise)
- **Trajet** : entité Trip publiée par un Transporteur (ville départ → arrivée, date, capacité kg/m³, prix)
- **Réservation** : entité Booking qui relie un Trajet à une Demande et porte le statut de la mise en relation
- **Message** : entité Message appartenant à une Réservation, échangé entre Expéditeur et Transporteur
- **Avis** : entité Review laissée après une livraison terminée (note 1-5 + commentaire)
- **Véhicule** : entité Vehicle appartenant à un Transporteur (type CAR, VAN ou TRUCK)
- **Validateur** : composant de validation des données entrantes (Zod)
- **Authentificateur** : service d'authentification Supabase Auth
- **Notificateur** : service d'envoi d'emails transactionnels via Resend
- **Dépôt** : couche d'accès aux données via Prisma

---

## Exigences

### Exigence 1 : Inscription avec choix du rôle

**User Story :** En tant que visiteur, je veux m'inscrire en choisissant mon rôle (expéditeur,
transporteur, ou les deux), afin d'accéder aux fonctionnalités adaptées à mon usage.

#### Critères d'acceptation

1. THE Système SHALL proposer trois rôles à l'inscription : SENDER, CARRIER et BOTH
2. WHEN un visiteur soumet le formulaire d'inscription avec un email, un mot de passe et un rôle valides, THE Authentificateur SHALL créer un compte utilisateur et démarrer une session authentifiée
3. WHEN un visiteur soumet le formulaire d'inscription avec un email déjà utilisé, THE Système SHALL retourner un message d'erreur indiquant que l'adresse email est déjà associée à un compte
4. IF le formulaire d'inscription est soumis avec un champ obligatoire manquant ou invalide, THEN THE Validateur SHALL retourner un message d'erreur explicite pour chaque champ non conforme
5. WHEN un compte est créé avec succès, THE Notificateur SHALL envoyer un email de confirmation à l'adresse fournie
6. WHEN un compte est créé avec succès, THE Système SHALL rediriger l'utilisateur vers son tableau de bord correspondant à son rôle
7. THE Système SHALL exiger un mot de passe d'au moins 8 caractères lors de l'inscription

#### Propriétés de correction

- POUR TOUT utilisateur créé, le rôle stocké en base de données SHALL correspondre exactement au rôle sélectionné lors de l'inscription
- POUR TOUT utilisateur créé, l'identifiant Supabase Auth SHALL correspondre à l'identifiant stocké dans la table User de Prisma

---

### Exigence 2 : Connexion et gestion de session

**User Story :** En tant qu'utilisateur inscrit, je veux me connecter avec mon email et mon
mot de passe, afin d'accéder à mon espace personnel.

#### Critères d'acceptation

1. WHEN un utilisateur soumet le formulaire de connexion avec des identifiants valides, THE Authentificateur SHALL créer une session et rediriger l'utilisateur vers son tableau de bord
2. WHEN un utilisateur soumet le formulaire de connexion avec des identifiants incorrects, THE Système SHALL retourner un message d'erreur générique sans préciser si c'est l'email ou le mot de passe qui est incorrect
3. WHILE un utilisateur est connecté, THE Système SHALL maintenir la session active entre les pages
4. WHEN un utilisateur clique sur "Se déconnecter", THE Authentificateur SHALL invalider la session et rediriger vers la page d'accueil
5. IF un utilisateur non connecté tente d'accéder à une page protégée, THEN THE Système SHALL rediriger vers la page de connexion

---

### Exigence 3 : Contrôle d'accès par rôle

**User Story :** En tant qu'utilisateur, je veux que les fonctionnalités affichées correspondent
à mon rôle, afin de ne pas être exposé à des actions qui ne me concernent pas.

#### Critères d'acceptation

1. WHILE un utilisateur a le rôle SENDER, THE Système SHALL lui donner accès aux fonctionnalités d'expéditeur uniquement (publier une demande, consulter ses demandes, réserver un trajet)
2. WHILE un utilisateur a le rôle CARRIER, THE Système SHALL lui donner accès aux fonctionnalités de transporteur uniquement (publier un trajet, consulter ses trajets, gérer ses réservations)
3. WHILE un utilisateur a le rôle BOTH, THE Système SHALL lui donner accès à l'ensemble des fonctionnalités expéditeur et transporteur
4. IF un utilisateur avec le rôle SENDER tente de créer un Trajet via l'API, THEN THE Système SHALL retourner une erreur d'autorisation avec le code HTTP 403
5. IF un utilisateur avec le rôle CARRIER tente de créer une Demande via l'API, THEN THE Système SHALL retourner une erreur d'autorisation avec le code HTTP 403

#### Propriétés de correction

- POUR TOUT utilisateur avec le rôle SENDER, THE Système SHALL rejeter toute tentative de création de Trajet
- POUR TOUT utilisateur avec le rôle CARRIER, THE Système SHALL rejeter toute tentative de création de Demande

---

### Exigence 4 : Publication d'une demande de transport

**User Story :** En tant qu'expéditeur, je veux publier une demande de transport avec les
détails de ma marchandise et de mon trajet souhaité, afin que des transporteurs puissent me
proposer leurs services.

#### Critères d'acceptation

1. WHEN un Expéditeur soumet un formulaire de demande valide, THE Système SHALL créer une Demande avec le statut OPEN et l'associer à l'Expéditeur connecté
2. THE Validateur SHALL exiger les champs suivants pour une Demande : ville de départ, ville d'arrivée, date souhaitée, poids en kg, volume en m³, type de marchandise
3. IF le formulaire de demande est soumis avec un poids inférieur ou égal à zéro, THEN THE Validateur SHALL retourner une erreur indiquant que le poids doit être un nombre positif
4. IF le formulaire de demande est soumis avec une date dans le passé, THEN THE Validateur SHALL retourner une erreur indiquant que la date doit être dans le futur
5. WHEN une Demande est créée avec succès, THE Système SHALL afficher la Demande dans la liste "Mes demandes" de l'Expéditeur avec le statut OPEN
6. WHILE une Demande a le statut OPEN, THE Expéditeur SHALL pouvoir l'annuler, ce qui passe son statut à CANCELLED

#### Propriétés de correction

- POUR TOUTE Demande créée, le champ `senderId` SHALL correspondre à l'identifiant de l'Expéditeur connecté au moment de la création
- POUR TOUTE Demande créée, le statut initial SHALL être OPEN

---

### Exigence 5 : Publication d'un trajet disponible

**User Story :** En tant que transporteur, je veux publier un trajet avec ma capacité
disponible, afin que des expéditeurs puissent réserver de la place sur mon trajet.

#### Critères d'acceptation

1. WHEN un Transporteur soumet un formulaire de trajet valide, THE Système SHALL créer un Trajet avec le statut OPEN et l'associer au Véhicule sélectionné
2. THE Validateur SHALL exiger les champs suivants pour un Trajet : ville de départ, ville d'arrivée, date du trajet, capacité disponible en kg, capacité disponible en m³, prix indicatif
3. IF un Transporteur tente de créer un Trajet sans avoir de Véhicule enregistré, THEN THE Système SHALL afficher un message invitant le Transporteur à ajouter un Véhicule d'abord
4. IF le formulaire de trajet est soumis avec une capacité en kg inférieure ou égale à zéro, THEN THE Validateur SHALL retourner une erreur indiquant que la capacité doit être un nombre positif
5. WHEN un Trajet est créé avec succès, THE Système SHALL afficher le Trajet dans la liste "Mes trajets" du Transporteur avec le statut OPEN
6. WHILE un Trajet a le statut OPEN, THE Transporteur SHALL pouvoir l'annuler, ce qui passe son statut à CANCELLED

#### Propriétés de correction

- POUR TOUT Trajet créé, le champ `carrierId` SHALL correspondre à l'identifiant du Transporteur connecté au moment de la création
- POUR TOUT Trajet créé, le statut initial SHALL être OPEN
- POUR TOUT Trajet créé, la capacité disponible (`availableKg` et `availableM3`) SHALL être strictement positive

---

### Exigence 6 : Gestion des véhicules

**User Story :** En tant que transporteur, je veux enregistrer mes véhicules, afin de pouvoir
publier des trajets associés à un véhicule réel.

#### Critères d'acceptation

1. WHEN un Transporteur soumet un formulaire de véhicule valide, THE Système SHALL créer un Véhicule et l'associer au Transporteur connecté
2. THE Validateur SHALL exiger les champs suivants pour un Véhicule : type (CAR, VAN ou TRUCK), marque, modèle, immatriculation
3. THE Système SHALL afficher la liste des Véhicules du Transporteur dans son profil
4. IF un Transporteur tente d'enregistrer un Véhicule avec une immatriculation déjà utilisée sur son compte, THEN THE Système SHALL retourner une erreur indiquant que ce véhicule est déjà enregistré

---

### Exigence 7 : Recherche de trajets

**User Story :** En tant que visiteur ou expéditeur, je veux rechercher des trajets disponibles
par ville de départ et d'arrivée, afin de trouver un transporteur sur mon itinéraire.

#### Critères d'acceptation

1. THE Système SHALL proposer un formulaire de recherche accessible sans connexion avec les champs : ville de départ, ville d'arrivée, et date souhaitée (optionnelle)
2. WHEN un utilisateur soumet une recherche avec une ville de départ et une ville d'arrivée, THE Système SHALL retourner la liste des Trajets avec le statut OPEN dont les villes correspondent
3. WHEN une recherche ne retourne aucun résultat, THE Système SHALL afficher un message indiquant qu'aucun trajet n'a été trouvé pour ces critères
4. THE Système SHALL afficher pour chaque résultat de recherche : ville de départ, ville d'arrivée, date, capacité disponible en kg et m³, prix indicatif, et note moyenne du Transporteur
5. WHERE la date est fournie dans la recherche, THE Système SHALL filtrer les résultats pour n'afficher que les Trajets dont la date correspond au jour indiqué

#### Propriétés de correction

- POUR TOUTE recherche avec des critères donnés, les résultats retournés SHALL être un sous-ensemble des Trajets avec le statut OPEN
- POUR TOUTE recherche avec des critères plus restrictifs, le nombre de résultats SHALL être inférieur ou égal au nombre de résultats d'une recherche moins restrictive sur les mêmes données

---

### Exigence 8 : Matching par filtres

**User Story :** En tant qu'expéditeur, je veux filtrer les trajets disponibles par capacité et
date, afin de trouver un trajet compatible avec ma marchandise.

#### Critères d'acceptation

1. THE Système SHALL proposer des filtres sur les résultats de recherche : capacité minimale en kg, capacité minimale en m³, fourchette de prix
2. WHEN un Expéditeur applique un filtre de capacité minimale en kg, THE Système SHALL n'afficher que les Trajets dont la capacité disponible en kg est supérieure ou égale à la valeur filtrée
3. WHEN un Expéditeur applique un filtre de capacité minimale en m³, THE Système SHALL n'afficher que les Trajets dont la capacité disponible en m³ est supérieure ou égale à la valeur filtrée
4. WHEN un Expéditeur applique plusieurs filtres simultanément, THE Système SHALL n'afficher que les Trajets satisfaisant l'ensemble des filtres actifs

#### Propriétés de correction

- POUR TOUT filtre de capacité appliqué, chaque Trajet retourné SHALL avoir une capacité disponible supérieure ou égale à la valeur du filtre
- POUR TOUT ensemble de filtres appliqués simultanément, les résultats SHALL être l'intersection des résultats de chaque filtre appliqué individuellement

---

### Exigence 9 : Réservation d'un trajet

**User Story :** En tant qu'expéditeur, je veux réserver de la place sur un trajet disponible,
afin de confirmer l'envoi de ma marchandise avec un transporteur.

#### Critères d'acceptation

1. WHEN un Expéditeur connecté clique sur "Réserver" sur un Trajet, THE Système SHALL créer une Réservation avec le statut PENDING reliant le Trajet à la Demande sélectionnée
2. THE Validateur SHALL vérifier que la capacité demandée (kg et m³) ne dépasse pas la capacité disponible du Trajet avant de créer la Réservation
3. IF la capacité demandée dépasse la capacité disponible du Trajet, THEN THE Système SHALL retourner une erreur indiquant que la capacité est insuffisante
4. WHEN une Réservation est créée, THE Notificateur SHALL envoyer un email au Transporteur pour l'informer d'une nouvelle demande de réservation
5. IF un Expéditeur tente de réserver un Trajet avec le statut CANCELLED ou DONE, THEN THE Système SHALL retourner une erreur indiquant que ce trajet n'est plus disponible
6. IF un Expéditeur tente de créer une seconde Réservation sur le même Trajet avec la même Demande, THEN THE Système SHALL retourner une erreur indiquant qu'une réservation existe déjà

#### Propriétés de correction

- POUR TOUTE Réservation créée, le statut initial SHALL être PENDING
- POUR TOUTE Réservation créée, la somme des capacités réservées sur un Trajet SHALL ne jamais dépasser la capacité totale du Trajet

---

### Exigence 10 : Workflow de statuts de la réservation

**User Story :** En tant que transporteur, je veux accepter ou refuser une réservation, et
marquer une livraison comme effectuée, afin de gérer le cycle de vie de mes transports.

#### Critères d'acceptation

1. WHEN un Transporteur accepte une Réservation avec le statut PENDING, THE Système SHALL passer le statut de la Réservation à ACCEPTED et passer le statut de la Demande associée à MATCHED
2. WHEN un Transporteur refuse une Réservation avec le statut PENDING, THE Système SHALL passer le statut de la Réservation à REFUSED
3. WHEN un Transporteur marque une Réservation ACCEPTED comme livrée, THE Système SHALL passer le statut de la Réservation à DELIVERED et passer le statut de la Demande associée à DONE
4. WHEN le statut d'une Réservation change, THE Notificateur SHALL envoyer un email à l'Expéditeur pour l'informer du changement de statut
5. IF un Transporteur tente de passer une Réservation DELIVERED à ACCEPTED, THEN THE Système SHALL retourner une erreur indiquant que cette transition de statut est invalide
6. WHILE une Réservation a le statut PENDING ou ACCEPTED, THE Expéditeur SHALL pouvoir l'annuler, ce qui passe son statut à CANCELLED

#### Propriétés de correction

- LES transitions de statut valides pour une Réservation SHALL être uniquement : PENDING → ACCEPTED, PENDING → REFUSED, PENDING → CANCELLED, ACCEPTED → DELIVERED, ACCEPTED → CANCELLED
- POUR TOUTE Réservation avec le statut DELIVERED, le statut de la Demande associée SHALL être DONE

---

### Exigence 11 : Messagerie par réservation

**User Story :** En tant qu'expéditeur ou transporteur, je veux échanger des messages dans
le contexte d'une réservation, afin de coordonner les détails du transport.

#### Critères d'acceptation

1. WHEN un participant à une Réservation envoie un message, THE Système SHALL créer un Message associé à cette Réservation et l'afficher dans le fil de conversation
2. THE Système SHALL afficher les Messages d'une Réservation dans l'ordre chronologique croissant
3. IF un utilisateur non participant à une Réservation tente d'envoyer un Message via l'API, THEN THE Système SHALL retourner une erreur d'autorisation avec le code HTTP 403
4. IF un utilisateur non participant à une Réservation tente de lire les Messages via l'API, THEN THE Système SHALL retourner une erreur d'autorisation avec le code HTTP 403
5. WHEN un nouveau Message est reçu, THE Notificateur SHALL envoyer un email de notification au destinataire
6. THE Validateur SHALL rejeter tout Message dont le contenu est vide ou composé uniquement d'espaces

#### Propriétés de correction

- POUR TOUT Message créé, le champ `bookingId` SHALL correspondre à une Réservation existante
- POUR TOUT Message créé, le champ `senderId` SHALL correspondre à l'un des deux participants de la Réservation (Expéditeur ou Transporteur)

---

### Exigence 12 : Système d'avis après livraison

**User Story :** En tant qu'expéditeur ou transporteur, je veux laisser un avis après une
livraison, afin d'aider la communauté à évaluer la fiabilité des participants.

#### Critères d'acceptation

1. WHEN une Réservation passe au statut DELIVERED, THE Système SHALL permettre à chaque participant de laisser un Avis sur l'autre participant
2. THE Validateur SHALL exiger pour un Avis : une note entière entre 1 et 5 inclus, et un commentaire textuel
3. IF un utilisateur tente de laisser un Avis sur une Réservation dont le statut n'est pas DELIVERED, THEN THE Système SHALL retourner une erreur indiquant que l'avis n'est possible qu'après livraison
4. IF un utilisateur tente de laisser un second Avis sur la même Réservation, THEN THE Système SHALL retourner une erreur indiquant qu'un avis a déjà été soumis pour cette réservation
5. THE Système SHALL calculer et afficher la note moyenne d'un utilisateur sur son profil public, basée sur l'ensemble de ses Avis reçus
6. IF un utilisateur non participant à une Réservation tente de laisser un Avis via l'API, THEN THE Système SHALL retourner une erreur d'autorisation avec le code HTTP 403

#### Propriétés de correction

- POUR TOUT Avis créé, la note SHALL être un entier compris entre 1 et 5 inclus
- POUR TOUTE Réservation donnée et tout utilisateur donné, le nombre d'Avis soumis SHALL être au maximum 1 (idempotence : tenter de soumettre un second avis retourne une erreur)
- POUR TOUT Avis créé, le champ `bookingId` SHALL correspondre à une Réservation avec le statut DELIVERED

---

### Exigence 13 : Notifications email

**User Story :** En tant qu'utilisateur, je veux recevoir des emails aux moments clés de
l'utilisation de la plateforme, afin d'être informé sans avoir à consulter l'application en
permanence.

#### Critères d'acceptation

1. WHEN un compte est créé, THE Notificateur SHALL envoyer un email de bienvenue à l'adresse de l'utilisateur
2. WHEN une Réservation est créée avec le statut PENDING, THE Notificateur SHALL envoyer un email au Transporteur concerné
3. WHEN le statut d'une Réservation change (ACCEPTED, REFUSED, DELIVERED, CANCELLED), THE Notificateur SHALL envoyer un email à l'Expéditeur concerné
4. WHEN un nouveau Message est créé dans une Réservation, THE Notificateur SHALL envoyer un email de notification au destinataire du Message
5. IF l'envoi d'un email échoue, THEN THE Système SHALL enregistrer l'erreur dans les logs et continuer l'opération principale sans interrompre le flux utilisateur
6. THE Notificateur SHALL envoyer tous les emails en français

---

### Exigence 14 : Profil utilisateur

**User Story :** En tant qu'utilisateur, je veux consulter et modifier mon profil, afin de
maintenir mes informations à jour et de présenter une identité fiable aux autres utilisateurs.

#### Critères d'acceptation

1. THE Système SHALL afficher sur le profil d'un utilisateur : prénom, nom, note moyenne, nombre d'avis reçus, et date d'inscription
2. WHEN un utilisateur modifie ses informations de profil (prénom, nom), THE Système SHALL mettre à jour les données et afficher un message de confirmation
3. THE Système SHALL afficher sur le profil d'un Transporteur la liste de ses Véhicules enregistrés
4. THE Système SHALL afficher sur le profil public d'un utilisateur les Avis reçus avec la note et le commentaire de chaque Avis

---

### Exigence 15 : Tableau de bord expéditeur

**User Story :** En tant qu'expéditeur, je veux avoir une vue d'ensemble de mes demandes et
réservations, afin de suivre l'état de mes envois.

#### Critères d'acceptation

1. THE Système SHALL afficher dans le tableau de bord expéditeur la liste des Demandes de l'Expéditeur connecté, triées par date de création décroissante
2. THE Système SHALL afficher pour chaque Demande : ville de départ, ville d'arrivée, date souhaitée, statut actuel
3. THE Système SHALL afficher dans le tableau de bord expéditeur la liste des Réservations actives de l'Expéditeur (statuts PENDING et ACCEPTED)
4. WHEN un Expéditeur clique sur une Réservation, THE Système SHALL afficher le détail de la Réservation avec le fil de messagerie associé

---

### Exigence 16 : Tableau de bord transporteur

**User Story :** En tant que transporteur, je veux avoir une vue d'ensemble de mes trajets et
réservations entrantes, afin de gérer efficacement mes transports.

#### Critères d'acceptation

1. THE Système SHALL afficher dans le tableau de bord transporteur la liste des Trajets du Transporteur connecté, triés par date de trajet croissante
2. THE Système SHALL afficher pour chaque Trajet : ville de départ, ville d'arrivée, date, capacité restante en kg et m³, statut actuel
3. THE Système SHALL afficher dans le tableau de bord transporteur la liste des Réservations en attente (statut PENDING) sur les Trajets du Transporteur
4. WHEN un Transporteur clique sur une Réservation, THE Système SHALL afficher le détail de la Réservation avec les informations de la Demande et le fil de messagerie associé
