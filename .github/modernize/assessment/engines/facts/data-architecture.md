# Data Architecture & Persistence Layer

La couche de persistance repose sur PostgreSQL et Prisma, avec 18 modèles métier dans un schéma partagé. `Company` constitue la racine logique du cloisonnement multi-tenant ; les principaux domaines métier sont les chantiers, pointages, dépenses, paie et facturation.

## Database Configuration

| Service/Module | DB Type | Profile | Driver | Connection | Migration Tool |
|---|---|---|---|---|---|
| API | PostgreSQL | Configuration unique, aucun profil applicatif distinct observé | `@prisma/adapter-pg` et `pg` | URL lue depuis `DATABASE_URL` dans `prisma.config.ts`, consommée par `PrismaService` | Prisma Migrate ; migrations dans `apps/api/prisma/migrations` |

Prisma 7 sépare l’URL de connexion du fichier de schéma. Les scripts API proposent `db:migrate`, `db:migrate:deploy` et `db:push`. Le seed est exécuté par `SeedService`. Aucun réglage explicite de pool ni environnement alternatif de base de données n’a été trouvé. Redis est un service complémentaire utilisé par l’authentification, pas une base métier.

Sources : `apps/api/prisma/schema.prisma`, `apps/api/prisma.config.ts`, `apps/api/src/modules/prisma/prisma.service.ts`, `apps/api/src/modules/seed/seed.service.ts`.

## Data Ownership per Service

| Service | Tables Owned | ORM Framework | Caching | Notes |
|---|---|---|---|---|
| Auth / Users / Company | `Company`, `User` | Prisma Client | Redis pour la révocation des refresh tokens | `Company` est le parent tenant. `CompanyModule` n’expose pas de persistance autonome identifiée. |
| Chantier / Zone | `Chantier`, `ZoneMajoration` | Prisma Client | Aucun cache métier identifié | Les affectations ouvriers et conducteurs sont deux relations many-to-many implicites entre `User` et `Chantier`. |
| Pointage / Tâches chantier | `Pointage`, `PointageTache`, `TacheChantier` | Prisma Client | Aucun cache identifié | `PointageTache` matérialise la répartition des minutes par tâche. |
| Dépenses / Fournisseurs | `Depense`, `DepenseControleHistorique`, `Fournisseur` | Prisma Client | Aucun cache identifié | Les changements de contrôle sont historisés ; un fournisseur peut être lié à une dépense. |
| Paie | `PaieCorrection`, `PaieCorrectionHistorique`, `Indemnite`, `IndemniteAffectation` | Prisma Client | Aucun cache identifié | Les corrections et leurs événements sont conservés séparément. |
| Facturation | `Situation`, `SituationLigne`, `Facture`, `Encaissement` | Prisma Client | Aucun cache identifié | Une situation est détaillée par tâche ; une facture peut recevoir plusieurs encaissements. |
| Rapport | Aucun modèle propre | Prisma Client en lecture sur plusieurs domaines | Aucun cache identifié | Les rapports et indicateurs sont assemblés à la demande ; aucun résultat de rapport n’est persisté dans ce schéma. |

Les services métier utilisent directement `PrismaService` ; aucune couche dédiée d’interfaces Repository n’a été détectée. `PrismaService` étend `PrismaClient` et est partagé entre les modules.

## Entity Model

Le schéma utilise principalement des identifiants `String` avec UUID, des dates `DateTime`, des booléens, des entiers et des montants en `Float`. Les statuts et rôles sont des enums Prisma. Les colonnes `createdAt` et, selon le modèle, `updatedAt` sont omises du diagramme lorsqu’elles ne contribuent pas à la lecture des relations.

| Modèle | Champs et contraintes structurantes |
|---|---|
| `Company` | `id`, `name`, `createdAt`, `updatedAt` ; racine des associations de tenant. |
| `User` | `email` globalement unique, `password`, identité et coordonnées, `role`, `companyId`, `tauxHoraire` et données RH (`numeroCv`, `mutuelle`, `contactUrgence`). |
| `Chantier` | `name`, `address`, `client`, `status`, budgets, coefficient, marge, retenue de garantie, zone et dates ; rattaché à une société. |
| `ZoneMajoration` | `zoneCategorie`, `tauxMajoration`, `dateEffet` ; unicité et index sur `(companyId, zoneCategorie, dateEffet)`. |
| `Pointage` | `userId`, `chantierId`, `companyId`, statut, heures de début/fin, `totalMinutes`, `totalHours`, `taches`, commentaires et correction. `taches` est un tableau PostgreSQL ; les répartitions normalisées sont aussi stockées dans `PointageTache`. |
| `Depense` | Chantier et société, tâche facultative, catégorie, montant, dates et statuts de contrôle/paiement ; unicité `(companyId, idempotencyKey)`. `fournisseur` texte coexiste avec `fournisseurId`. |
| `Fournisseur` | Société, nom et type ; unicité `(id, companyId)` et index `(companyId, type, name)`. |
| `DepenseControleHistorique` | Dépense, auteur, statut, motif et date ; index par dépense/date et société/date. `companyId` est un scalaire sans relation Prisma vers `Company`. |
| `PaieCorrection` | Salarié, période, heures majorées et indemnités calculées/corrigées, auteurs, statut ; unicité `(companyId, userId, dateFrom, dateTo)`. |
| `PaieCorrectionHistorique` | Correction, auteur, action et valeurs historisées ; `companyId` est un scalaire sans relation Prisma vers `Company`. |
| `Indemnite` | Société, libellé, montant facultatif, règle facultative et activation ; index `(companyId, actif)`. |
| `IndemniteAffectation` | Indemnité, salarié, créateur, période et quantité ; unicité par société/indemnité/salarié/période. |
| `TacheChantier` | Chantier, société, libellé, prix vendu et budgets de main-d’œuvre/matériaux. |
| `PointageTache` | Association pointage/tâche avec minutes ; unicité `(pointageId, tacheId)` et index `(companyId, tacheId)`. |
| `Situation` | Chantier, période, statut, créateur et validateur ; unicité `(chantierId, periode)` et index `(companyId, chantierId, periode)`. |
| `SituationLigne` | Situation, tâche, avancements et montants cumulés/facturables ; unicité `(situationId, tacheId)`. |
| `Facture` | Situation ou chantier, société, créateur, type, statut, dates, montants HT/TVA/TTC, retenue et encaissements ; numéros uniques par société, liens situation/chantier uniques. |
| `Encaissement` | Facture, société, montant, date, référence et commentaire ; index `(companyId, factureId, date)`. |

Enums métier : `Role` (`ADMIN`, `PATRON`, `COMPTABLE`, `CONDUCTEUR`, `OUVRIER`), statuts de chantier, pointage, contrôle/paiement des dépenses, corrections de paie, situations et factures, ainsi que catégories de dépense, types de fournisseurs et types de facture.

Le diagramme montre les 18 modèles Prisma et leurs liens déclarés. Les relations many-to-many d’affectation entre ouvriers/conducteurs et chantiers sont générées implicitement par Prisma et ne correspondent pas à des modèles métier nommés dans le fichier de schéma.

<!-- mermaid-checked: every attribute is `<type> <name> [<key>] ["<description>"]` with at most one of PK/FK/UK, no \n in descriptions, no {} in descriptions, every relationship label is double-quoted -->
```mermaid
erDiagram
    %% Societe et identites
    Company ||--o{ User : "possede"
    Company ||--o{ Chantier : "finance"
    Company ||--o{ ZoneMajoration : "configure"
    Company ||--o{ Pointage : "isole"
    Company ||--o{ Depense : "isole"
    Company ||--o{ Fournisseur : "reference"
    Company ||--o{ PaieCorrection : "isole"
    Company ||--o{ Indemnite : "configure"
    Company ||--o{ IndemniteAffectation : "isole"
    Company ||--o{ TacheChantier : "isole"
    Company ||--o{ PointageTache : "isole"
    Company ||--o{ Situation : "isole"
    Company ||--o{ SituationLigne : "isole"
    Company ||--o{ Facture : "isole"
    Company ||--o{ Encaissement : "isole"

    %% Chantiers, pointages et depenses
    User }o--o{ Chantier : "affectations ouvriers"
    User }o--o{ Chantier : "affectations conducteurs"
    User ||--o{ Pointage : "effectue"
    Chantier ||--o{ Pointage : "accueille"
    Chantier ||--o{ TacheChantier : "decompose"
    Chantier ||--o{ Depense : "supporte"
    TacheChantier o|--o{ Depense : "detaille"
    Fournisseur o|--o{ Depense : "alimente"
    User o|--o{ Depense : "cree"
    User o|--o{ Depense : "controle"
    Depense ||--o{ DepenseControleHistorique : "historise"
    User ||--o{ DepenseControleHistorique : "auteur"
    Pointage ||--o{ PointageTache : "repartit"
    TacheChantier ||--o{ PointageTache : "recoit"

    %% Paie et indemnites
    User ||--o{ PaieCorrection : "concerne"
    User ||--o{ PaieCorrection : "corrige"
    User o|--o{ PaieCorrection : "valide"
    PaieCorrection ||--o{ PaieCorrectionHistorique : "historise"
    User ||--o{ PaieCorrectionHistorique : "auteur"
    Indemnite ||--o{ IndemniteAffectation : "est attribuee par"
    User ||--o{ IndemniteAffectation : "recoit"
    User ||--o{ IndemniteAffectation : "cree"

    %% Situations, factures et encaissements
    Chantier ||--o{ Situation : "fait objet de"
    User ||--o{ Situation : "cree"
    User o|--o{ Situation : "valide"
    Situation ||--o{ SituationLigne : "contient"
    TacheChantier ||--o{ SituationLigne : "est evaluee dans"
    Situation ||--o| Facture : "genere"
    Chantier ||--o| Facture : "porte retour garantie"
    User o|--o{ Facture : "cree"
    Facture ||--o{ Encaissement : "recoit"

    Company {
        string id PK
        string name
        datetime createdAt
    }
    User {
        string id PK
        string email UK
        string password
        string role
        string companyId FK
        string firstName
        string lastName
        float tauxHoraire
    }
    Chantier {
        string id PK
        string companyId FK
        string name
        string address
        string status
        float budget
        float coefficient
        datetime startDate
    }
    ZoneMajoration {
        string id PK
        string companyId FK
        int zoneCategorie
        float tauxMajoration
        datetime dateEffet
    }
    Pointage {
        string id PK
        string userId FK
        string chantierId FK
        string companyId FK
        string status
        datetime startTime
        int totalMinutes
    }
    Depense {
        string id PK
        string chantierId FK
        string companyId FK
        string tacheId FK
        string fournisseurId FK
        float montant
        string statutControle
        string statutPaiement
    }
    Fournisseur {
        string id PK
        string companyId FK
        string name
        string type
    }
    DepenseControleHistorique {
        string id PK
        string depenseId FK
        string companyId
        string auteurId FK
        string statut
        datetime createdAt
    }
    PaieCorrection {
        string id PK
        string companyId FK
        string userId FK
        string corrigeeParId FK
        string valideeParId FK
        datetime dateFrom
        datetime dateTo
        string statut
    }
    PaieCorrectionHistorique {
        string id PK
        string correctionId FK
        string companyId
        string auteurId FK
        string action
    }
    Indemnite {
        string id PK
        string companyId FK
        string libelle
        float montant
        boolean actif
    }
    IndemniteAffectation {
        string id PK
        string companyId FK
        string indemniteId FK
        string userId FK
        string createdById FK
        datetime dateFrom
        datetime dateTo
        float quantite
    }
    TacheChantier {
        string id PK
        string chantierId FK
        string companyId FK
        string libelle
        float prixVenduHT
        float budgetMainOeuvre
        float budgetMateriaux
    }
    PointageTache {
        string id PK
        string pointageId FK
        string tacheId FK
        string companyId FK
        int minutes
    }
    Situation {
        string id PK
        string chantierId FK
        string companyId FK
        string createdById FK
        string validatedById FK
        datetime periode
        string statut
    }
    SituationLigne {
        string id PK
        string situationId FK
        string tacheId FK
        string companyId FK
        float avancementCumule
        float montantFacturableHT
    }
    Facture {
        string id PK
        string situationId FK
        string chantierId FK
        string companyId FK
        string createdById FK
        string type
        string statut
        float montantHT
        float montantTTC
    }
    Encaissement {
        string id PK
        string factureId FK
        string companyId FK
        float montant
        datetime date
    }
```

### Observations de modélisation

- Tous les modèles métier portent un champ `companyId`, mais `DepenseControleHistorique` et `PaieCorrectionHistorique` n’ont pas de relation Prisma directe à `Company`. Leurs champs `companyId` ne sont pas protégés par une clé étrangère déclarée dans le schéma.
- La plupart des clés étrangères référencent uniquement `id`, sans contrainte composite garantissant que le parent et l’enfant partagent le même `companyId`. La relation `Depense`-`Fournisseur` est l’exception : elle référence `(fournisseurId, companyId)`. Les services filtrent aussi par entreprise, mais l’intégrité inter-tenant n’est pas uniformément garantie par les clés relationnelles.
- `User.email` est unique globalement, et non par société. Les deux affectations utilisateur-chantier sont des relations implicites distinctes.
- `Pointage.taches` coexiste avec `PointageTache`, qui est la représentation relationnelle exploitable pour les minutes par tâche. `correctedById` est un champ scalaire sans relation Prisma vers `User`.
- Les montants sont des `Float`, pas des `Decimal`. Cela expose les valeurs monétaires aux approximations binaires ; l’arrondi applicatif n’équivaut pas à une précision décimale imposée par la base.
- Les modèles de documents/photos, notifications et rapports persistés ne figurent pas dans le schéma fourni. Les rapports observés sont des lectures et agrégations, et non des enregistrements.

## Key Repository Methods

Il n’existe pas d’interfaces Repository distinctes. Les méthodes ci-dessous sont celles des services qui interrogent directement les modèles Prisma ; elles représentent les lectures/écritures notables plutôt que des signatures de repository.

| Service | Repository / accès | Notable Methods | Purpose |
|---|---|---|---|
| `PointageService` (`pointage.service.ts`) | `PrismaService` → `Pointage`, `PointageTache`, `TacheChantier` | `findTodayActive`, `findAllForPatron`, `findHistorique`, `saveRepartition`, `validerBatch` | Filtrage par société, période, statut et utilisateur ; écritures groupées de répartition et validation. |
| `PaieService` (`paie.service.ts`) | `PrismaService` → `Pointage`, `ZoneMajoration`, `IndemniteAffectation`, `PaieCorrection` | `getPreview`, `getExport`, `getCorrectionHistory`, `findIndemniteAffectations` | Agrégation des pointages validés, majorations, indemnités et corrections sur une période. |
| `DepenseService` (`depense.service.ts`) | `PrismaService` → `Depense`, `Fournisseur`, `DepenseControleHistorique` | `findByChantier`, `historique`, `create`, `controler` | Lecture tenant/chantier, création idempotente et conservation de l’historique de contrôle. |
| `FacturationService` (`facturation.service.ts`) | `PrismaService` → `Situation`, `SituationLigne`, `Facture`, `Encaissement` | `findByChantier`, `findOneFacture`, `createFacture`, `addEncaissement` | Chargement imbriqué des lignes et encaissements ; transactions Prisma sur les écritures liées. |
| `RapportService` (`rapport.service.ts`) | `PrismaService` → `Chantier`, `Depense`, `Pointage`, `Facture`, `Encaissement`, `TacheChantier` | `getReportingGlobal`, `getDashboardStats`, `getIndicateursChantier`, `getSuiviTachesChantier` | Agrégations multi-domaines pour les indicateurs, coûts, entrées/sorties et suivi budgétaire. |
| `ChantierService` (`chantier.service.ts`) | `PrismaService` → `Chantier`, `User`, `Pointage`, `Depense`, `Facture`, `TacheChantier` | `findAll`, `findAssignedByUser`, `assignOuvrier`, `assignConducteur`, `remove` | Lecture des affectations ; mutations transactionnelles lors de certaines suppressions liées. |

## Caching Strategy

| Layer | Provider | Data / Pattern | TTL |
|---|---|---|---|
| Authentification | Redis (`ioredis`) | Liste de révocation des refresh tokens, avec clé dérivée par SHA-256 ; écriture `NX` pour éviter la révocation répétée. Aucun cache de résultats Prisma ni cache métier générique n’a été trouvé. | Jusqu’à l’expiration du token ; durée passée à Redis. |
| Persistance métier | Aucun cache applicatif identifié | Accès direct à PostgreSQL via Prisma. | Sans objet |

Aucune utilisation de `@Cacheable`, stratégie de cache de requêtes ou cache de second niveau Prisma n’a été repérée.

## Data Ownership Boundaries

Les modèles métier sont regroupés dans une seule base PostgreSQL et partagent le même schéma Prisma. `companyId` est présent dans chacun des 17 modèles métier rattachés à `Company` ou portant un identifiant d’entreprise, et les services métier le passent dans leurs filtres. Le JWT contient `companyId`, qui est disponible côté API ; aucun mécanisme de sécurité au niveau des lignes PostgreSQL (RLS) n’est défini dans le schéma.

Les frontières sont des modules d’application, pas des bases isolées : les services accèdent directement aux modèles Prisma d’autres domaines pour les lectures et agrégations (notamment paie et reporting). Le modèle relationnel ne force pas systématiquement la cohérence tenant à travers les clés étrangères ; voir les observations ci-dessus. `Depense.fournisseurId` avec `companyId` constitue le cas de contrainte composite explicite.

Le modèle ne persiste pas les documents, photos, notifications ou rapports mentionnés dans le périmètre produit. Il n’existe pas non plus de stockage binaire dans PostgreSQL visible dans les modèles fournis.

### Data Classification & Sensitivity

| Entity | Sensitive Fields | Classification (PII/PHI/PCI/None) | Controls in Place |
|---|---|---|---|
| `User` | `email`, `firstName`, `lastName`, `phone`, `address`, `numeroCv`, `mutuelle`, `contactUrgence` ; `password` et `tauxHoraire` sont des données d’authentification/RH | PII et données RH sensibles | `AuthService` compare le mot de passe avec bcrypt ; le schéma seul ne prouve ni chiffrement au repos/champ ni masquage. Contrôle d’accès applicatif par rôles observé. |
| `Chantier` | `address`, `client` | PII potentielle et données commerciales | Aucun masquage ou chiffrement champ par champ identifié dans le schéma. |
| `Depense`, `Fournisseur` | `description`, `fournisseur`, nom de fournisseur et montants | Données financières/commerciales ; PII possible selon les valeurs | Cloisonnement principalement applicatif par `companyId` ; pas de chiffrement/masquage par champ identifié. |
| `PaieCorrection`, `IndemniteAffectation` | Identifiant salarié, période, heures, indemnités, motifs et quantités | Données personnelles et financières liées à l’emploi | Accès géré côté API ; aucun contrôle de chiffrement ou de masquage au niveau des champs n’est visible dans le schéma. |
| `Facture`, `Encaissement` | Numéro, montants, dates, référence de paiement et commentaires | Données financières ; aucun champ de carte bancaire observé | Aucun champ PCI ni contrôle de masquage/chiffrement champ par champ identifié. |
| Toutes les entités | Données médicales ou numéro de carte bancaire | PHI/PCI non détectées dans le modèle | Sans objet |
