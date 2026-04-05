# Changelog

Ce fichier trace l'historique lisible des changements de TRUCKMI.
Format : [Keep a Changelog](https://keepachangelog.com/fr/1.0.0/)
Versioning : [Semantic Versioning](https://semver.org/lang/fr/) — MAJOR.MINOR.PATCH
Règle d'équipe : toute PR met à jour la section `[Unreleased]` avant le merge.
Les entrées correspondent aux commits Conventional Commits — `feat:` → Added, `fix:` → Fixed, etc.

---

## Guide de lecture

| Type | Quand l'utiliser | Exemple TRUCKMI |
|---|---|---|
| `Added` | Nouvelle feature livrée | Publication d'un trajet |
| `Changed` | Modification d'une feature existante | Nouveau champ sur le profil |
| `Fixed` | Correction de bug | Redirection après login |
| `Removed` | Suppression de feature ou de code | Retrait d'un champ obsolète |
| `Security` | Correction de faille ou mise à jour sécurité | Rotation clé API |
| `Deprecated` | Feature qui sera supprimée prochainement | Ancien endpoint API |

---

## [Unreleased]

### Added
- Ajouter une page d’accueil démonstrative en français
- Ajouter les use cases métier de matching, réservation, transition de statut et avis
- Ajouter un jeu de données de démonstration pour illustrer le flux produit
- Ajouter des tests unitaires Vitest sur les règles métier principales
- Corriger la configuration du projet pour le rendre réellement lançable

---

<!-- RELEASE NOTES
  v0.1.0 = premier MVP livrable (les 10 features v1 complètes)
  v0.x.0 = nouvelles features après le MVP initial
  v1.0.0 = version stable avec paiement intégré (produit v2)
-->

## [0.1.0] - [DATE]

### Added
- [À compléter au moment de la release]

---

## Règles d'équipe

**Quand mettre à jour ce fichier**
- À chaque PR — dans `[Unreleased]`, avant le merge
- Au moment d'une release — renommer `[Unreleased]` en `[version] - [date]` et créer un nouveau `[Unreleased]` vide au-dessus

**Format d'une entrée**
- Phrase courte, active, sans point final
- Commencer par un verbe à l'infinitif : Ajouter, Corriger, Modifier, Supprimer
- Mentionner le domaine concerné si utile : `(Trip)`, `(Booking)`, `(Auth)`
- Référencer le ticket GitHub si pertinent : `(#42)`

**Exemples d'entrées correctes**

```markdown
### Added
- Ajouter le formulaire de publication de trajet (Trip) (#12)
- Ajouter le workflow de statuts PENDING → ACCEPTED → DELIVERED (#18)
- Ajouter la messagerie entre expéditeur et transporteur par réservation (#24)

### Fixed
- Corriger la redirection après login quand le rôle est BOTH (#31)
- Corriger le calcul de capacité disponible lors d'une réservation (#35)

### Changed
- Modifier le champ volumeM3 pour accepter les décimales (#29)
```

**Ce qu'on ne met PAS dans ce fichier**
- Les détails techniques d'implémentation → dans les commits
- Les refactorings internes sans impact utilisateur → dans `chore:`
- Les mises à jour de dépendances mineures → dans `chore(deps):`
