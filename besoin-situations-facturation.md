# Besoin métier — Situations de travaux et facturation client

## 1. Contexte

Le conducteur de travaux doit pouvoir constater l'avancement réel d'un chantier à la fin de chaque mois. Cet avancement est renseigné tâche par tâche, en pourcentage, afin de préparer la situation de travaux à transmettre au client.

La situation doit permettre de répondre à quatre questions simples :

- Quelles tâches ont réellement avancé ce mois-ci ?
- Quel est le pourcentage d'avancement cumulé de chaque tâche ?
- Quel montant peut être facturé au client pour la période ?
- Où en est la facture correspondante : établie, envoyée, encaissée ou en retard ?

L'objectif est de relier le suivi opérationnel du chantier à la facturation et à la trésorerie, sans ressaisie des tâches ni calcul manuel dans un tableur.

## 2. Acteurs

| Acteur                | Responsabilité                                                                                     |
| --------------------- | -------------------------------------------------------------------------------------------------- |
| Conducteur de travaux | Renseigne et justifie l'avancement des tâches du chantier pour le mois concerné.                   |
| Patron                | Contrôle la situation, la valide et suit le montant facturé et encaissé.                           |
| Comptable             | Suit les factures, enregistre les règlements et relance les impayés selon ses droits.              |
| Système               | Récupère les tâches et leurs montants, calcule les montants de situation et conserve l'historique. |

## 3. Objectif fonctionnel

Ajouter dans la fiche d'un chantier un onglet **Situations** permettant de :

1. sélectionner un mois de situation ;
2. afficher toutes les tâches du chantier avec leur montant vendu HT ;
3. renseigner l'avancement du mois et l'avancement cumulé de chaque tâche ;
4. calculer automatiquement le montant réalisé et le montant facturable ;
5. enregistrer la situation et la soumettre au contrôle du patron ;
6. associer une facture à la situation ;
7. faire évoluer l'état de la facture jusqu'à son encaissement ;
8. consulter l'historique mensuel du chantier.

## 4. Parcours attendu

### 4.1 Ouvrir une situation mensuelle

Depuis un chantier, le conducteur de travaux ouvre l'onglet **Situations** et choisit le mois concerné, par exemple `Janvier 2027`.

Le système récupère automatiquement les tâches actives du chantier et affiche au minimum :

| Information               | Description                                             |
| ------------------------- | ------------------------------------------------------- |
| Tâche                     | Libellé de la tâche issue du devis du chantier.         |
| Montant vendu HT          | Montant de référence de la tâche.                       |
| Avancement précédent      | Dernier avancement cumulé validé.                       |
| Avancement du mois        | Progression réalisée pendant le mois sélectionné.       |
| Avancement cumulé         | Progression totale après la situation.                  |
| Montant cumulé réalisé HT | Valeur de la tâche correspondant à l'avancement cumulé. |
| Montant déjà facturé HT   | Somme des situations précédentes pour cette tâche.      |
| Montant à facturer HT     | Montant complémentaire de la situation en cours.        |

Les tâches sont récupérées automatiquement. Le conducteur de travaux n'a pas à les recréer dans chaque situation.

### 4.2 Renseigner l'avancement

Pour chaque tâche, le conducteur de travaux saisit un pourcentage compris entre `0 %` et `100 %`.

Le produit doit distinguer :

- **l'avancement du mois** : progression constatée pendant la période ;
- **l'avancement cumulé** : progression totale de la tâche depuis le début du chantier.

Le système contrôle que :

- aucun pourcentage ne soit inférieur à `0 %` ou supérieur à `100 %` ;
- l'avancement cumulé ne puisse pas diminuer par rapport à la dernière situation validée, sauf correction autorisée et tracée ;
- une tâche à `100 %` ne puisse plus recevoir d'avancement dans une situation ultérieure ;
- le total des montants de la situation ne dépasse pas le montant vendu HT du chantier, hors avenant validé.

Le conducteur peut ajouter un commentaire par tâche pour expliquer une progression partielle, un retard, une réserve ou un écart avec le planning.

### 4.3 Calculer le montant de la situation

Pour chaque tâche :

```text
Montant cumulé réalisé HT = Montant vendu HT × Avancement cumulé / 100
Montant à facturer HT = Montant cumulé réalisé HT − Montant déjà facturé HT
```

Le montant à facturer ne peut pas être négatif. Les montants sont arrondis à deux décimales.

La situation affiche ensuite un récapitulatif :

- total vendu HT du chantier ;
- montant réalisé cumulé HT ;
- montant déjà facturé HT ;
- montant de la situation du mois HT ;
- éventuel montant de TVA ;
- total de la facture TTC ;
- retenue de garantie ou autres déductions, si elles sont activées pour le chantier ;
- montant net à payer.

Les paramètres de TVA, de retenue de garantie, d'acompte et d'avenant doivent être définis au niveau du chantier ou de la situation. Ils ne doivent pas être déduits implicitement par l'interface.

### 4.4 Enregistrer et valider la situation

La situation est d'abord enregistrée comme brouillon. Elle peut être modifiée tant qu'elle n'est pas validée.

Le conducteur de travaux soumet ensuite la situation au patron. Le patron peut :

- valider la situation ;
- la renvoyer en correction avec un commentaire ;
- la refuser si l'avancement constaté ne correspond pas à la réalité du chantier.

Une situation validée conserve :

- le mois concerné ;
- les pourcentages saisis pour chaque tâche ;
- les montants calculés ;
- l'auteur de la saisie ;
- l'auteur et la date de validation ;
- les commentaires et corrections successives.

Une situation validée ne doit pas être modifiée directement. Une correction doit créer une nouvelle version ou une action de réouverture explicitement autorisée.

### 4.5 Associer et suivre la facture

Après validation, une facture peut être créée ou associée à la situation.

La facture doit au minimum contenir :

- numéro de facture ;
- date d'émission ;
- date d'échéance ;
- montant HT ;
- TVA et montant TTC ;
- montant net à payer ;
- référence de la situation ;
- document de facture, si disponible ;
- date d'encaissement ;
- commentaire ou motif en cas de rejet ou d'impayé.

Les états proposés sont :

| État                    | Signification                                         |
| ----------------------- | ----------------------------------------------------- |
| Brouillon               | La situation ou la facture est en préparation.        |
| À valider               | La situation a été soumise au patron.                 |
| Validée                 | L'avancement et le montant sont approuvés.            |
| Établie                 | La facture est créée avec un numéro.                  |
| Envoyée                 | La facture a été transmise au client.                 |
| Partiellement encaissée | Une partie du montant a été réglée.                   |
| Encaissée               | Le montant dû a été réglé intégralement.              |
| En retard               | La date d'échéance est dépassée et le solde reste dû. |
| Annulée                 | La facture est annulée avec un motif obligatoire.     |

Le système doit distinguer le **montant facturé** du **montant encaissé**. Une facture établie ou envoyée ne doit jamais être considérée comme encaissée.

### 4.6 Configurer et suivre la retenue de garantie

Lors de la création du chantier, le patron peut activer ou non une retenue de garantie :

- si elle est désactivée, l'avancement des tâches peut atteindre `100 %` et aucune facture de retour de garantie n'est attendue ;
- si elle est activée, le patron renseigne un pourcentage de retenue appliqué au prix de vente HT du chantier.

Le système calcule et conserve le montant de la retenue de garantie :

```text
Montant de la retenue de garantie HT = Prix de vente HT du chantier × Pourcentage de retenue / 100
Plafond d'avancement avant retour de garantie = 100 % − Pourcentage de retenue
```

Dans les situations de travaux, l'avancement **cumulé** de chaque tâche ne peut pas dépasser ce plafond tant que la facture de retour de garantie n'a pas été établie. Par exemple, avec une retenue de `5 %`, chaque tâche peut progresser jusqu'à `95 %` ; les `5 %` restants correspondent à la facture de retour de garantie.

Le chantier ne peut pas être terminé tant que toutes ses tâches actives n'ont pas atteint le plafond applicable. Une fois ce seuil atteint pour toutes les tâches, le chantier devient éligible à l'établissement de la facture de retour de garantie.

Depuis les situations du chantier, le patron ou le comptable autorisé dispose d'une action **Établir la facture de retour de garantie**. Cette action :

- crée une facture distincte des factures d'avancement, pour le montant de retenue calculé ;
- enregistre sa date d'établissement et permet de renseigner sa date d'encaissement, si le règlement a déjà eu lieu ;
- rattache la facture au chantier et à son historique de situations ;
- fait passer automatiquement l'avancement cumulé des tâches à `100 %` et permet la clôture du chantier ;
- conserve la trace de l'auteur et de la date de l'action et empêche la création d'une seconde facture de retour pour la même retenue.

L'établissement de la facture et son encaissement restent deux informations distinctes. Une facture sans date d'encaissement reste non encaissée.

### 4.7 Suivre les factures dans le reporting

Le reporting financier présente une liste des factures établies qui ne sont pas intégralement encaissées. Cette liste ne dépend pas de la période sélectionnée ni de la présence ou de l'absence d'une date d'échéance : une facture reste visible tant qu'un solde est dû.

Pour chaque facture, le reporting affiche au minimum le chantier, la référence et le type de facture, la date d'établissement, le montant facturé, le montant encaissé et le solde restant dû. Les factures annulées ou intégralement encaissées sont exclues de cette liste.

Le reporting présente également les chantiers pour lesquels toutes les tâches actives ont atteint le plafond d'avancement lié à la retenue de garantie, mais dont la facture de retour n'a pas encore été établie. Cette liste sert à signaler les factures finales pouvant être établies.

Chaque chantier de cette liste propose une action **Voir plus**, qui ouvre directement l'onglet **Situations** du chantier afin d'établir la facture de retour de garantie.

## 5. Historique des situations

En bas de l'onglet, le système affiche toutes les situations enregistrées, de la plus récente à la plus ancienne.

Exemple de présentation :

| Période      | Avancement global | Montant de la situation HT | Montant facturé TTC | Montant encaissé | État                    |
| ------------ | ----------------: | -------------------------: | ------------------: | ---------------: | ----------------------- |
| Janvier 2027 |              20 % |                12 000,00 € |         14 400,00 € |           0,00 € | Envoyée                 |
| Février 2027 |              35 % |                 9 000,00 € |         10 800,00 € |      14 400,00 € | Partiellement encaissée |
| Mars 2027    |              52 % |                10 200,00 € |         12 240,00 € |      12 240,00 € | Encaissée               |

Chaque ligne permet d'ouvrir le détail de la situation, de consulter les tâches concernées, de télécharger la facture et de voir l'historique des changements d'état.

## 6. Règles métier

- Une situation appartient à un seul chantier et à une seule entreprise.
- Une période ne peut avoir qu'une situation active et validée par chantier, sauf gestion explicite des avenants ou des versions.
- Une situation ne peut être validée que pour un chantier actif ou clôturé selon la règle métier retenue.
- Les tâches et montants de référence proviennent du chantier ; le frontend ne peut pas imposer un autre `companyId` ou un autre montant vendu.
- Le montant facturable est calculé par l'API à partir des tâches et des situations précédentes.
- Les situations précédentes restent consultables après la création d'une nouvelle situation.
- Une facture ne peut pas être marquée comme encaissée sans date d'encaissement et montant encaissé.
- Un encaissement partiel doit laisser apparaître le solde restant dû.
- Le paramétrage de la retenue de garantie est propre au chantier ; son montant est calculé à partir du prix de vente HT et du pourcentage saisi.
- Lorsque la retenue est activée, le plafond s'applique à l'avancement cumulé de chaque tâche active jusqu'à l'établissement de la facture de retour.
- Le chantier ne peut être terminé qu'après que toutes ses tâches actives ont atteint le plafond d'avancement applicable.
- La facture de retour ne peut être établie qu'une fois ce plafond atteint pour toutes les tâches actives, et ne peut l'être qu'une fois.
- L'établissement de la facture de retour fait passer l'avancement des tâches à `100 %`, sans marquer automatiquement la facture comme encaissée.
- Le reporting des factures non encaissées inclut toutes les factures établies ayant un solde dû, même hors période ou sans date d'échéance.
- Le reporting des retours de garantie ne liste que les chantiers éligibles dont la facture de retour n'a pas encore été établie.
- L'annulation d'une facture exige un motif et ne doit pas supprimer la situation d'origine.
- Les droits doivent distinguer la saisie du conducteur, la validation du patron et le suivi comptable.

## 7. Critères d'acceptation

- [ ] Le conducteur peut ouvrir une situation pour un mois donné depuis un chantier.
- [ ] Toutes les tâches du chantier sont affichées sans ressaisie.
- [ ] Un pourcentage d'avancement peut être saisi pour chaque tâche avec contrôle de `0 %` à `100 %`.
- [ ] Le système calcule automatiquement l'avancement cumulé et le montant facturable par tâche.
- [ ] Le système déduit les montants déjà facturés afin d'éviter une double facturation.
- [ ] Le total HT, la TVA, le TTC et le net à payer sont visibles avant validation.
- [ ] Une situation peut être enregistrée en brouillon, soumise, validée ou renvoyée en correction.
- [ ] Une situation validée est historisée et ne peut pas être modifiée silencieusement.
- [ ] Une facture peut être associée à une situation et passer d'un état à l'autre.
- [ ] Les états `établie`, `envoyée`, `partiellement encaissée`, `encaissée`, `en retard` et `annulée` sont traçables.
- [ ] L'historique mensuel affiche les montants facturés et encaissés.
- [ ] À la création d'un chantier, la retenue de garantie peut être activée ou désactivée ; lorsqu'elle est activée, son pourcentage est renseigné et son montant HT est calculé à partir du prix de vente HT.
- [ ] Avec une retenue activée, l'avancement cumulé de chaque tâche est plafonné à `100 % − pourcentage de retenue` jusqu'à l'établissement de la facture de retour.
- [ ] Le chantier ne peut pas être terminé tant que toutes ses tâches actives n'ont pas atteint ce plafond.
- [ ] Dès que toutes les tâches actives atteignent le plafond, le chantier apparaît dans le reporting des retours de garantie à établir.
- [ ] L'action depuis les situations établit une seule facture de retour, permet de renseigner séparément la date d'établissement et la date d'encaissement, puis fait passer les tâches à `100 %`.
- [ ] Une facture de retour établie sans date d'encaissement reste comptabilisée parmi les factures non encaissées.
- [ ] Le reporting liste les factures établies avec un solde dû, indépendamment de la période et de la présence d'une date d'échéance.
- [ ] L'action **Voir plus** d'un chantier éligible ouvre ses situations.
- [ ] Les données sont isolées par entreprise et les actions sont contrôlées selon le rôle.

## 8. Hors périmètre initial

Les éléments suivants ne sont pas nécessaires pour la première version :

- génération automatique d'une facture conforme à toutes les obligations comptables ;
- relance automatique par email ou SMS ;
- connexion directe à une banque pour détecter les règlements ;
- gestion complète des marchés publics, DGD, décomptes et révisions de prix ;
- gestion avancée des avenants et des situations de sous-traitants.

Ils pourront être ajoutés après validation du parcours de base : avancement, situation, facture et encaissement.

## 9. Points à arbitrer avant développement

1. Le pourcentage saisi représente-t-il l'avancement physique de la tâche, l'avancement valorisé du devis, ou les deux avec une règle de conversion ?
2. La première situation doit-elle intégrer les acomptes déjà versés par le client ?
3. La TVA et les pénalités sont-elles configurées par chantier ou à chaque situation ? La retenue de garantie est ici proposée au niveau du chantier.
4. Le conducteur de travaux dispose-t-il d'un rôle applicatif dédié ou utilise-t-il le rôle Patron ?
5. Une situation validée peut-elle être rouverte, et qui peut l'autoriser ?
6. Le produit doit-il générer le PDF de la facture ou seulement suivre une facture créée dans un logiciel comptable ?
7. Confirmer que le pourcentage de retenue représente bien la part du prix de vente HT facturée en dernier, et non un pourcentage prélevé sur chaque facture d'avancement ; dans cette proposition, il détermine aussi le plafond d'avancement des tâches.
8. Confirmer que l'établissement de la facture de retour suffit à passer les tâches à `100 %` et à permettre la clôture, même si la facture n'est pas encore encaissée.
9. Confirmer si le plafond doit être atteint par toutes les tâches actives avant d'autoriser la clôture et l'établissement de la facture de retour, et préciser le pourcentage maximal autorisé pour la retenue.
