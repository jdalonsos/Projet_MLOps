# Vibe Coding et demarche MLOps sur TRUCKMI

## Objectif du document

Ce document explique comment le projet TRUCKMI a ete construit avec une approche de type "vibe coding", tout en restant compatible avec une logique  MLOps.


## Workflow utilise sur TRUCKMI

### 1. Cadrage du besoin

Le point de depart n'etait pas une specification parfaite, mais une intention produit qui a ete affine progressivement:

- interface plus moderne
- logique inspiree d'une marketplace de comparaison
- orientation colis et logistique plutot que transport de passagers
- plusieurs offres pour un meme trajet
- carte interactive avec trace du trajet
- projet structurable pour une presentation en cours

Cette phase est typique du vibe coding: le besoin n'est pas fige des le debut, il se precise a mesure que l'on voit le produit evoluer.

### 2. Lecture du depot existant

Avant de modifier le code, le projet a ete inspecte pour comprendre:

- la structure des dossiers
- l'etat reel du README
- les fichiers deja presents
- les ecarts entre la promesse documentaire et le code effectif
- les elements reutilisables

Objectif: ne pas "coder au hasard", mais partir du reel.

### 3. Remise en coherence de l'architecture

Une logique metier a ete structuree autour d'un schema simple:

- `domain/` pour les modeles et contrats
- `infrastructure/` pour la source de donnees fictive
- `usecases/` pour la logique applicative
- `application/` pour charger l'experience de demonstration
- `components/` pour l'interface utilisateur

Cette separation est importante: elle evite de melanger l'affichage et les regles metier.

### 4. Construction d'une base fictive exploitable

Une base de donnees fictive a ete creee pour simuler un vrai comportement produit:

- points de depart et d'arrivee
- offres transporteurs
- capacite en kg
- volume en m3
- delais
- services
- traces cartographiques

Cela permet de demontrer un produit sans attendre un backend complet.

### 5. Iterations UI guidees par feedback

L'interface n'a pas ete produite en une fois. Elle a evolue par retours successifs:

- simplification de la page
- suppression des blocs juges peu utiles
- recentrage sur la recherche et les offres
- ajout d'interactions ouvrables au clic
- transformation de la proposition produit en une experience plus logistique
- alignement sur plusieurs offres visibles pour une meme destination

Cette partie est tres representative du vibe coding: le design emerge dans la conversation et dans la manipulation du prototype.

### 6. Passage d'un faux schema de carte a une vraie carte embarquee

Le projet est passe par plusieurs niveaux:

- une carte graphique fictive
- un essai d'integration via iframe OpenStreetMap
- l'identification d'un blocage technique d'embarquement
- le remplacement par Leaflet avec un vrai fond de carte et des polylines

Cela montre une pratique saine: quand une solution rapide echoue, on la remplace par une solution plus robuste.

### 7. Verification continue

A chaque changement important, des controles ont ete executes:

```bash
npm run typecheck
npm run test
npm run lint
npm run build
```

Cette discipline est essentielle. Sans elle, le vibe coding peut produire des demos impressionnantes visuellement mais fragiles techniquement.

### 8. Containerisation pour la reproductibilite

Le projet a ensuite ete dockerise avec:

- un `Dockerfile`
- un `docker-compose.yml`
- un mode `standalone` pour Next.js

Cela permet a d'autres personnes de relancer la meme application avec la meme commande:

```bash
docker compose up --build
```

Cette etape est tres importante dans un contexte MLOps ou DevOps, car elle transforme un prototype local en artefact partageable.

## Boucle de travail type utilisee

La boucle de travail suivie sur ce projet peut etre resume ainsi:

1. demander une evolution fonctionnelle ou visuelle
2. inspecter le code concerne
3. proposer ou appliquer une modification ciblee
4. verifier le comportement
5. corriger les regressions
6. documenter le nouvel etat
7. preparer le partage ou le deploiement

## Exemples de taches realisees avec l'assistant IA

Sur TRUCKMI, l'assistant a ete utilise pour:

- analyser l'ensemble du projet
- restructurer les couches metier
- ajouter une fausse base de donnees metier
- construire les composants React et la page d'accueil
- integrer une vraie carte Leaflet
- corriger des problemes d'encodage et d'affichage
- ajouter la documentation et les instructions de lancement
- dockeriser l'application

## Ce qu'on a garde sous controle


- la vision produit
- les priorites fonctionnelles
- les arbitrages de design
- la validation finale
- la decision de conserver ou non une modification
- le choix de ce qui est montrable en cours

## Limites du vibe coding

Cette approche a aussi des limites qu'il faut presenter honnetement:

- l'IA peut proposer des solutions qui semblent correctes mais ne le sont pas completement
- certaines integrations rapides cassent dans le navigateur ou dans Docker
- les choix techniques peuvent etre bons pour une demo mais insuffisants pour la production
- sans tests ni build, les erreurs passent facilement inaperçues
- la documentation doit etre remise a jour apres les iterations

## Bonnes pratiques retenues

Pour utiliser le vibe coding de facon credible dans un projet MLOps, voici les bonnes pratiques appliquees ici:

- toujours analyser le depot avant de modifier
- ne pas accepter aveuglement la premiere proposition de l'IA
- demander des changements concrets et limites
- valider regulierement avec des commandes de verification
- garder une architecture lisible
- documenter les hypotheses
- privilegier la reproductibilite avec Docker
- rester honnete sur ce qui est reel et ce qui est simule

## Commandes de verification a montrer en cours

### Verification locale

```bash
npm install
npm run typecheck
npm run test
npm run lint
npm run build
```

### Lancement local

```bash
npm run dev
```

### Lancement conteneurise

```bash
docker compose up --build
```



On a utilise une approche de vibe coding, c'est-a-dire une co-construction rapide avec un assistant IA, mais encadree par une logique d'ingenierie logicielle. L'IA a servi a accelerer le prototypage, la refactorisation et la documentation. En revanche, chaque etape importante a ete verifiee manuellement avec typecheck, tests, lint, build et execution Docker.

## Conclusion

TRUCKMI est un bon exemple de vibe coding utile dans un cadre MLOps:

- le besoin a ete affine progressivement
- l'IA a accelere l'implementation
- l'architecture a ete clarifiee
- la verification a ete maintenue
- le resultat final est partageable et reproductible

Le point central a retenir est le suivant: la valeur ne vient pas seulement de la vitesse de generation, mais de la qualite de la boucle de controle autour de cette generation.