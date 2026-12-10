# BACKLOG — Workshop 3 : Situations, dépenses et reporting

Généré le : 9 décembre 2026  
Source : notes de l’atelier 3 dans `backlog-workshop3.md`

## Résumé du document

Les notes de l’atelier demandent des améliorations au suivi des situations de chantier, à la gestion des dépenses et au reporting financier. Elles portent sur les statuts et la modification des situations, le contrôle des montants des tâches, les fournisseurs, le suivi des paiements et la présentation des factures. Les principaux utilisateurs concernés sont le **PATRON**, pour les chantiers et les dépenses, et le **COMPTABLE**, pour le suivi des paiements et le reporting financier. Le périmètre se limite aux demandes présentes dans les notes ; les ambiguïtés qui peuvent influer sur le comportement attendu sont signalées dans la section **Clarifications nécessaires**.

## Acteurs identifiés

- **PATRON** : suit les chantiers, les situations et les dépenses.
- **COMPTABLE** : consulte le suivi financier et les factures à payer ou non encaissées.
- **ADMIN** : aucune action spécifique n’est mentionnée dans les notes.
- **OUVRIER** : aucune action spécifique n’est mentionnée dans les notes.

> Les rôles affectés aux stories sont des hypothèses basées sur les usages décrits. Les autorisations exactes restent à confirmer.

---

## EPIC 1 — Situations de chantier et suivi des factures

### Business Rules

| ID | Domaine | Règle métier | Priorité |
|---|---|---|---|
| BR-001 | company | Les situations, factures, chantiers, dépenses et contacts fournisseurs sont rattachés à l’entreprise de l’utilisateur. L’API détermine le `companyId` à partir du JWT et applique l’isolation des données. | Must |
| BR-002 | chantier | Le suivi distingue une facture **non envoyée au client**, une facture **en attente d’encaissement** et une facture **validée/encaissée**. La correspondance exacte entre « validé » et « encaissé » est à confirmer. | Must |
| BR-003 | chantier | Une facture non envoyée affiche son numéro et son montant ; une facture en attente affiche également sa date d’envoi ; une facture encaissée affiche sa date d’encaissement. | Must |
| BR-004 | chantier | Une situation en attente d’encaissement peut être rouverte et modifiée intégralement. Après modification, elle revient au statut initial **Non envoyée au client**. | Must |
| BR-005 | chantier | Le calendrier des situations commence à la date de début du chantier et ne montre pas de mois ou d’années antérieurs. | Should |
| BR-006 | chantier | L’accès aux situations et aux dépenses est désactivé lorsque la somme des tâches enregistrées n’est pas égale au prix de vente du chantier. | Must |
| BR-007 | chantier | Lorsqu’un écart entre la somme des tâches et le prix de vente bloque l’accès, un message d’alerte est affiché dans les tâches. | Must |

### Use Cases

| ID | Domaine | Acteur | Titre | Description | Préconditions | Résultat attendu |
|---|---|---|---|---|---|---|
| UC-001 | chantier | PATRON, COMPTABLE | Consulter le statut d’une facture | Consulter le numéro, le montant et les dates correspondant au statut de la facture. | L’utilisateur est authentifié et autorisé à consulter le chantier. | Le statut et les informations associées sont affichés. |
| UC-002 | chantier | PATRON | Modifier une situation en attente | Rouvrir une situation en attente d’encaissement, la modifier intégralement et la remettre au statut initial. | La situation est en attente d’encaissement ; l’utilisateur est autorisé à la modifier. | La situation modifiée est au statut **Non envoyée au client**. |
| UC-003 | chantier | PATRON | Consulter le calendrier des situations | Parcourir le calendrier des situations à partir du début du chantier. | Le chantier possède une date de début. | Aucune période antérieure au début du chantier n’est affichée. |
| UC-004 | chantier | PATRON | Vérifier les montants avant d’accéder aux situations et dépenses | Repérer l’écart entre le total des tâches enregistrées et le prix de vente, puis corriger les tâches. | Le chantier comporte des tâches et un prix de vente. | En cas d’écart, les accès sont bloqués et une alerte est visible dans les tâches. |

### User Stories

#### US-001 — Comprendre le statut d’une facture

En tant que **PATRON ou COMPTABLE**, je veux distinguer les factures non envoyées, en attente d’encaissement et validées/encaissées afin de connaître leur état et les dates importantes.

Critères d’acceptation :
- [ ] CA1 : Une facture non envoyée affiche son numéro et son montant.
- [ ] CA2 : Une facture en attente d’encaissement affiche son numéro, sa date d’envoi au client et son montant.
- [ ] CA3 : Une facture encaissée affiche son numéro, sa date d’encaissement et son montant.
- [ ] CA4 : Les libellés de statut ne sont pas ambigus ; la correspondance entre « validé » et « encaissé » est définie avant livraison.
- [ ] CA5 : Les informations ne sont accessibles qu’aux utilisateurs de l’entreprise concernée.

Priorité : **Must Have**  
Points : **M**  
Règles liées : BR-001 à BR-003.

#### US-002 — Modifier une situation en attente d’encaissement

En tant que **PATRON**, je veux rouvrir et modifier intégralement une situation en attente d’encaissement afin de corriger son contenu et reprendre le workflow depuis le début.

Critères d’acceptation :
- [ ] CA1 : Une situation au statut **En attente d’encaissement** peut être rouverte.
- [ ] CA2 : La situation peut être modifiée intégralement.
- [ ] CA3 : Après enregistrement, son statut redevient **Non envoyée au client**.
- [ ] CA4 : La situation reste rattachée à l’entreprise de l’utilisateur authentifié.

Priorité : **Must Have**  
Points : **L**  
Règles liées : BR-001, BR-004.

#### US-003 — Commencer le calendrier à la date de début du chantier

En tant que **PATRON**, je veux que le calendrier des situations commence au début du chantier afin de ne pas afficher de périodes antérieures qui ne le concernent pas.

Critères d’acceptation :
- [ ] CA1 : La première période affichée correspond au début du chantier.
- [ ] CA2 : Aucun mois ni aucune année antérieurs à cette date ne sont affichés.

Priorité : **Should Have**  
Points : **S**  
Règle liée : BR-005.

#### US-004 — Bloquer les accès si les montants des tâches sont incohérents

En tant que **PATRON**, je veux être alerté lorsque la somme des tâches enregistrées diffère du prix de vente afin de corriger les montants avant d’accéder aux situations et aux dépenses.

Critères d’acceptation :
- [ ] CA1 : Le système compare la somme des tâches enregistrées au prix de vente du chantier.
- [ ] CA2 : Si les montants diffèrent, l’accès aux situations est désactivé et visuellement grisé.
- [ ] CA3 : Si les montants diffèrent, l’accès aux dépenses est également désactivé et visuellement grisé.
- [ ] CA4 : Un message d’alerte signalant l’écart apparaît dans la section des tâches.
- [ ] CA5 : Lorsque les montants sont égaux, ce blocage lié à l’écart est levé.

Priorité : **Must Have**  
Points : **M**  
Règles liées : BR-006, BR-007.

---

## EPIC 2 — Dépenses et fournisseurs

### Business Rules

| ID | Domaine | Règle métier | Priorité |
|---|---|---|---|
| BR-008 | depense | Les catégories de dépenses proposées sont **Matériaux** et **Sous-traitance**. La main-d’œuvre n’est pas une catégorie de dépense. | Must |
| BR-009 | depense | Toute dépense doit être associée à un fournisseur. | Must |
| BR-010 | depense | Les fournisseurs sélectionnables proviennent des contacts enregistrés et sont filtrés selon le type de dépense : matériaux ou sous-traitance. | Must |
| BR-011 | depense | Le suivi d’une dépense utilise les statuts **Payé** et **Non payé**. La date de paiement est enregistrée et affichée pour une dépense payée. | Must |

### Use Cases

| ID | Domaine | Acteur | Titre | Description | Préconditions | Résultat attendu |
|---|---|---|---|---|---|---|
| UC-005 | depense | PATRON | Enregistrer une dépense | Choisir le type de dépense, sélectionner un fournisseur correspondant et enregistrer la dépense. | L’utilisateur est authentifié ; le fournisseur existe dans les contacts de l’entreprise. | La dépense est enregistrée avec un type et un fournisseur. |
| UC-006 | depense | PATRON, COMPTABLE | Consulter le paiement d’une dépense | Consulter si une dépense est payée ou non et sa date de paiement le cas échéant. | La dépense existe et l’utilisateur peut la consulter. | Le statut et, si applicable, la date de paiement sont affichés. |
| UC-007 | depense | PATRON | Consulter les contacts fournisseurs | Parcourir les fiches des fournisseurs de matériaux et des sous-traitants, puis les retrouver dans la sélection de fournisseur d’une dépense. | Des contacts fournisseurs sont enregistrés. | Les contacts sont clairement présentés et proposés selon le type de dépense. |

### User Stories

#### US-005 — Enregistrer les dépenses par catégorie

En tant que **PATRON**, je veux enregistrer des dépenses de matériaux ou de sous-traitance afin de distinguer ces deux types de dépenses de chantier.

Critères d’acceptation :
- [ ] CA1 : Les types proposés sont **Matériaux** et **Sous-traitance**.
- [ ] CA2 : La main-d’œuvre n’est pas proposée comme type de dépense.
- [ ] CA3 : La dépense est rattachée à l’entreprise de l’utilisateur authentifié.

Priorité : **Must Have**  
Points : **S**  
Règles liées : BR-001, BR-008.

#### US-006 — Sélectionner un fournisseur obligatoire et adapté

En tant que **PATRON**, je veux sélectionner un fournisseur parmi les contacts de l’entreprise afin que chaque dépense soit correctement attribuée.

Critères d’acceptation :
- [ ] CA1 : Il est impossible d’enregistrer une dépense sans fournisseur.
- [ ] CA2 : Pour une dépense de matériaux, la liste propose les fournisseurs de matériaux enregistrés.
- [ ] CA3 : Pour une dépense de sous-traitance, la liste propose les sous-traitants enregistrés.
- [ ] CA4 : Les fournisseurs proposés proviennent de la page Contacts et appartiennent à l’entreprise de l’utilisateur.

Priorité : **Must Have**  
Points : **M**  
Règles liées : BR-001, BR-009, BR-010.

#### US-007 — Consulter les fiches des fournisseurs

En tant que **PATRON**, je veux retrouver les fournisseurs de matériaux et les sous-traitants dans la page Contacts avec une fiche claire afin de pouvoir les identifier et les sélectionner lors de la saisie d’une dépense.

Critères d’acceptation :
- [ ] CA1 : La page Contacts donne accès aux fournisseurs de matériaux et aux sous-traitants.
- [ ] CA2 : Chaque contact dispose d’une fiche clairement présentée.
- [ ] CA3 : Les contacts affichés appartiennent à l’entreprise de l’utilisateur authentifié.

Priorité : **Should Have**  
Points : **M**  
Règles liées : BR-001, BR-010.

#### US-008 — Suivre le statut et la date de paiement d’une dépense

En tant que **PATRON ou COMPTABLE**, je veux voir si une dépense est payée ou non payée et connaître sa date de paiement lorsqu’elle est payée afin de suivre les règlements.

Critères d’acceptation :
- [ ] CA1 : Les statuts proposés sont **Payé** et **Non payé**, et non **Accepté** et **Rejeté**.
- [ ] CA2 : Pour une dépense payée, la date de paiement est enregistrée et affichée.
- [ ] CA3 : Pour une dépense non payée, aucune date de paiement n’est présentée comme effective.

Priorité : **Must Have**  
Points : **M**  
Règle liée : BR-011.

---

## EPIC 3 — Reporting des factures à payer et non encaissées

### Business Rules

| ID | Domaine | Règle métier | Priorité |
|---|---|---|---|
| BR-012 | rapport | Les dépenses de sous-traitance à payer sont présentées individuellement pour chaque chantier. Les dépenses de matériaux sont additionnées par fournisseur sur l’ensemble des chantiers. | Should |
| BR-013 | rapport | La rubrique **Retours de garantie à facturer** est retirée de la liste des factures non encaissées. | Should |
| BR-014 | rapport | Chaque élément des listes **Factures à payer** et **Factures non encaissées** comporte un bouton **Voir plus**, qui mène au bon élément ou à la bonne page. | Should |

### Use Cases

| ID | Domaine | Acteur | Titre | Description | Préconditions | Résultat attendu |
|---|---|---|---|---|---|---|
| UC-008 | rapport | COMPTABLE, PATRON | Consulter les factures à payer | Consulter les montants de sous-traitance par chantier et les montants de matériaux par fournisseur. | Des dépenses à payer sont présentes ; l’utilisateur est autorisé à consulter le reporting. | Les dépenses sont regroupées conformément à leur type. |
| UC-009 | rapport | COMPTABLE, PATRON | Consulter les factures non encaissées | Consulter les factures non encaissées et accéder à leur détail. | Des factures non encaissées sont présentes. | La rubrique de retours de garantie est absente et le détail sélectionné est accessible. |

### User Stories

#### US-009 — Regrouper les factures à payer selon leur type

En tant que **COMPTABLE**, je veux consulter les dépenses à payer regroupées selon leur type afin de distinguer les règlements de sous-traitance par chantier des achats de matériaux par fournisseur.

Critères d’acceptation :
- [ ] CA1 : Les dépenses de sous-traitance sont affichées individuellement pour chaque chantier.
- [ ] CA2 : Les dépenses de matériaux de tous les chantiers sont additionnées par fournisseur.
- [ ] CA3 : Les données affichées sont limitées à l’entreprise de l’utilisateur authentifié.

Priorité : **Should Have**  
Points : **L**  
Règles liées : BR-001, BR-012.

#### US-010 — Accéder au détail des factures à payer et non encaissées

En tant que **COMPTABLE**, je veux ouvrir le détail de chaque élément des listes de factures à payer et non encaissées afin d’accéder directement à l’information correspondante.

Critères d’acceptation :
- [ ] CA1 : Chaque élément de la liste **Factures à payer** comporte un bouton **Voir plus**.
- [ ] CA2 : Chaque élément de la liste **Factures non encaissées** comporte un bouton **Voir plus**.
- [ ] CA3 : Le bouton mène au détail ou à la page correspondant à l’élément sélectionné.
- [ ] CA4 : La rubrique **Retours de garantie à facturer** n’apparaît plus dans les factures non encaissées.

Priorité : **Should Have**  
Points : **M**  
Règles liées : BR-013, BR-014.

---

## Clarifications nécessaires

- **[CLARIFICATION NEEDED] Statuts des situations :** les notes citent « envoyé au client », « en attente d’encaissement », « validé » et « encaissé ». Confirmer la liste définitive des statuts et si **Validé** signifie **Encaissé**.
- **[CLARIFICATION NEEDED] Modification d’une situation :** confirmer ce que recouvre la modification « en intégrité » (tous les champs ou seulement le contenu de la situation) et si la règle s’applique uniquement au statut en attente d’encaissement.
- **[CLARIFICATION NEEDED] Contrôle des montants :** préciser la source exacte du prix de vente de référence, le mode de calcul de la somme des tâches et si les dépenses doivent être bloquées au même titre que les situations. Les notes demandent le blocage des deux accès.
- **[CLARIFICATION NEEDED] Dépenses :** la mention « payé ou non payé ou modifier » peut désigner des statuts, une action de modification, ou les deux. Confirmer si la dépense doit pouvoir être modifiée depuis cette vue et quelles données restent modifiables après paiement.
- **[CLARIFICATION NEEDED] Contacts fournisseurs :** préciser les informations attendues sur une fiche contact et si un même fournisseur peut être classé à la fois comme fournisseur de matériaux et sous-traitant.
- **[CLARIFICATION NEEDED] Dates de facturation :** confirmer si les dates d’envoi et d’encaissement sont saisies par un utilisateur ou récupérées automatiquement.
- **[CLARIFICATION NEEDED] Droits :** confirmer les droits précis du PATRON et du COMPTABLE pour créer ou modifier une dépense, enregistrer un paiement, modifier une situation et gérer les contacts.

## Roadmap suggérée

Les demandes sont réparties selon les phases MVP du projet : chantiers et dépenses en phase 1, reporting financier en phase 2. Le séquencement ci-dessous est indicatif ; la capacité de l’équipe et les dépendances techniques ne sont pas précisées dans les notes.

### Sprint 1 — Situations et cohérence du chantier (semaines 1–2)

- [ ] US-001 — Comprendre le statut d’une facture
- [ ] US-002 — Modifier une situation en attente d’encaissement
- [ ] US-003 — Commencer le calendrier à la date de début du chantier
- [ ] US-004 — Bloquer les accès si les montants des tâches sont incohérents

### Sprint 2 — Dépenses et fournisseurs (semaines 3–4)

- [ ] US-007 — Consulter les fiches des fournisseurs
- [ ] US-005 — Enregistrer les dépenses par catégorie
- [ ] US-006 — Sélectionner un fournisseur obligatoire et adapté
- [ ] US-008 — Suivre le statut et la date de paiement d’une dépense

### Sprint 3 — Reporting financier (phase 2, calendrier à confirmer)

- [ ] US-009 — Regrouper les factures à payer selon leur type
- [ ] US-010 — Accéder au détail des factures à payer et non encaissées

## Récapitulatif

| Métrique | Valeur |
|---|---:|
| Total US | 10 |
| Total UC | 9 |
| Total BR | 14 |
| Must Have | 6 |
| Should Have | 4 |
| Could Have | 0 |
| Won’t Have | 0 |
