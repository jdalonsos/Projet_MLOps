# ADR-0004 — Paiement hors v1

|                    |         |
| ------------------ | ------- |
| **Date**           | [DATE]  |
| **Statut**         | Accepté |
| **Décideurs**      | [NOMS]  |
| **Ticket associé** | [LIEN]  |

---

## 1. Problème à résoudre

TRUCKMI est une marketplace de mise en relation. Toute marketplace soulève tôt ou tard la question du paiement : faut-il intégrer un système de paiement en ligne dès la v1, ou laisser les utilisateurs s'arranger entre eux ? Cette décision a un impact direct sur le périmètre du MVP, la complexité technique, les obligations légales et le délai de mise sur le marché.

---

## 2. Contexte

Au moment de la décision, l'équipe visait un MVP fonctionnel en quelques semaines avec un budget infrastructure à 0€/mois. Intégrer un système de paiement en ligne (Stripe, PayPal, etc.) implique plusieurs contraintes non triviales : conformité PCI-DSS pour la gestion des données de carte, statut légal d'intermédiaire de paiement (agrément ACPR en France pour les établissements de paiement), gestion des remboursements, des litiges et des rétrofacturations, fiscalité et TVA sur les transactions, et KYC (Know Your Customer) obligatoire pour vérifier l'identité des transporteurs avant tout versement. Chacun de ces points représente des semaines de développement et des coûts fixes (agrément, assurance, conformité) incompatibles avec la phase MVP. Par ailleurs, la valeur core de TRUCKMI — mettre en relation expéditeurs et transporteurs — peut être validée sans paiement intégré : les utilisateurs peuvent se mettre d'accord sur le prix via la messagerie et régler directement entre eux.

---

## 3. Décision

Le paiement en ligne est **exclu du périmètre v1**. Les transactions financières entre expéditeurs et transporteurs se font **directement entre les parties**, hors de la plateforme.

En v1 :

- Le champ `prixEuros` sur un `Trip` est **indicatif** — il sert à informer l'expéditeur, pas à déclencher une transaction
- Aucun flux financier ne transite par TRUCKMI
- Aucune donnée de carte bancaire n'est collectée ni stockée
- La messagerie par réservation permet aux parties de finaliser les modalités de paiement

Le paiement intégré (Stripe) est planifié pour la **v2**, après validation du modèle sur le marché.

---

## 4. Raisons détaillées

**Complexité réglementaire**

- Opérer comme intermédiaire de paiement en France requiert un agrément ACPR (Autorité de Contrôle Prudentiel et de Résolution) ou un partenariat avec un établissement agréé — processus long et coûteux
- Le KYC (vérification d'identité des transporteurs) est obligatoire avant tout versement pour respecter les réglementations anti-blanchiment (LCB-FT)
- La conformité PCI-DSS impose des audits réguliers si des données de carte bancaire transitent par les serveurs

**Complexité technique**

- Intégrer Stripe Connect (le produit adapté aux marketplaces) nécessite de gérer : onboarding des transporteurs, escrow (fonds en attente), payout automatique, gestion des remboursements et des litiges, webhooks Stripe, réconciliation comptable
- Cette complexité représente plusieurs semaines de développement supplémentaires avant de pouvoir valider les hypothèses métier de base

**Risque de sur-ingénierie**

- Le risque principal en phase MVP est de ne pas trouver d'utilisateurs, pas de ne pas pouvoir les faire payer
- Construire un système de paiement robuste avant d'avoir validé que des expéditeurs et des transporteurs veulent réellement utiliser la plateforme serait du gaspillage

**Précédents viables**

- BlaBlaCar a lancé sans paiement intégré — le paiement en espèces entre passagers et conducteurs a fonctionné jusqu'à ce que la plateforme atteigne une masse critique suffisante pour justifier l'investissement
- Le paiement direct entre parties est légalement simple, fiscalement neutre pour TRUCKMI en v1, et ne nécessite aucune infrastructure supplémentaire

---

## 5. Alternatives écartées

| Alternative                                | Pourquoi écartée                                                                                                | Ce qu'on perd                                                                   |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Stripe Connect (marketplace)               | Complexité réglementaire (KYC, agrément), plusieurs semaines de dev, coût fixe — incompatible avec la phase MVP | Commission automatique, sécurité du paiement, confiance accrue des utilisateurs |
| PayPal / Payoneer                          | Mêmes contraintes réglementaires, UX moins bonne que Stripe, frais élevés sur les petites transactions          | Alternative connue des utilisateurs                                             |
| Paiement à la confirmation (escrow simple) | Nécessite un agrément même pour un système d'escrow basique — pas de zone grise légale en France                | Sécurité pour les deux parties, réduction du risque d'impayé                    |
| Facturation manuelle hors plateforme       | Complexité administrative pour les utilisateurs, aucune valeur ajoutée de TRUCKMI sur ce point                  | Traçabilité comptable pour les professionnels                                   |

---

## 6. Impact sur le modèle de données

Le champ `prixEuros` sur l'entité `Trip` est conservé en v1 à titre indicatif.

Aucune entité de paiement (`Payment`, `Transaction`, `Payout`) n'est créée en v1.

En prévision de la v2, le schéma devra accueillir :

- Un statut de vérification KYC sur `User` (transporteur vérifié ou non)
- Une entité `Payment` reliée à `Booking`
- Un identifiant Stripe Connect sur `User` (pour les virements vers les transporteurs)

Ces ajouts feront l'objet d'un nouvel ADR au moment de la v2.

---

## 7. Conséquences

**Positives ✅**

- Périmètre MVP réduit de plusieurs semaines de développement
- Zéro obligation réglementaire (agrément, KYC, PCI-DSS) en v1
- Zéro donnée financière sensible stockée — surface de risque sécurité minimale
- Permet de valider rapidement les hypothèses métier (les utilisateurs veulent-ils la plateforme ?) avant d'investir dans l'infrastructure de paiement

**Négatives / risques ❌**

- **Confiance réduite** : sans garantie de paiement, certains utilisateurs hésiteront à confirmer une réservation avec un inconnu — risque d'impayé ou de no-show
- **Valeur perçue limitée** : TRUCKMI ne prend pas de commission en v1, ce qui rend le modèle économique invisible aux yeux des investisseurs
- **Friction utilisateur** : les modalités de paiement doivent être négociées dans la messagerie — expérience moins fluide qu'un paiement intégré
- **Difficile à monétiser** : sans paiement intégré, TRUCKMI ne perçoit aucun revenu direct sur les transactions

**Ce que cette décision rend plus difficile**
Intégrer Stripe Connect en v2 nécessitera une migration des comptes utilisateurs existants vers un flux KYC, l'ajout de nouvelles entités dans le schéma Prisma, et potentiellement un changement dans le workflow de confirmation des réservations (`Booking`). Plus la base d'utilisateurs sera grande au moment de cette migration, plus elle sera complexe à gérer.
