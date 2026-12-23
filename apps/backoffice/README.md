# BTP Manager Back-office

Console interne React/Vite, construite et déployée indépendamment. Elle utilise
l’API NestJS et la base PostgreSQL de BTP Manager comme source de vérité.

Le site vitrine reste un canal de demande de devis. Après acceptation du devis,
un administrateur de plateforme crée l’entreprise, renseigne l’offre convenue
et invite le patron ainsi que les membres de l’équipe. Les comptes restent
inactifs jusqu’à l’activation de leur invitation personnelle.

## Développement

Depuis la racine du monorepo :

```powershell
corepack pnpm@11.8.0 install
corepack pnpm@11.8.0 --filter api db:generate
corepack pnpm@11.8.0 --filter api db:migrate:deploy
corepack pnpm@11.8.0 --filter api start:dev
corepack pnpm@11.8.0 --filter backoffice dev
```

Avant de démarrer l’API, configurez `apps/api/.env` (copiez
`apps/api/.env.example` si le fichier n’existe pas) avec une vraie valeur pour
`PLATFORM_ADMIN_JWT_SECRET`. Cette clé est obligatoire aussi en développement :
elle signe la session de connexion du back-office. Générez une clé aléatoire
localement, distincte de `JWT_SECRET`, et ne conservez pas la valeur exemple.

Le back-office est disponible sur `http://localhost:3002`. Configurez
`apps/backoffice/.env.local` à partir de `.env.example` si l’API n’est pas
accessible sur `http://localhost:3000/api`.

## Premier administrateur de plateforme

Il n’existe aucun compte par défaut ni formulaire d’inscription administrateur.
Après application des migrations, créez le premier compte hors ligne avec des
variables injectées par votre environnement sécurisé :

```powershell
$env:PLATFORM_ADMIN_EMAIL = "admin@btpmanager.fr"
$env:PLATFORM_ADMIN_FIRST_NAME = "Prénom"
$env:PLATFORM_ADMIN_LAST_NAME = "Nom"
$securePassword = Read-Host "Mot de passe administrateur" -AsSecureString
$passwordPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)
try {
  $env:PLATFORM_ADMIN_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($passwordPointer)
  corepack pnpm@11.8.0 --filter api platform-admin:create
} finally {
  [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($passwordPointer)
  Remove-Item Env:PLATFORM_ADMIN_PASSWORD
}
```

Le mot de passe doit contenir au moins 16 caractères. Le script ne l’affiche
pas et ne crée pas de compte avec des identifiants prédéfinis.

## Configuration de production

Dans l’environnement de l’API, en développement comme en production,
configurez :

- `PLATFORM_ADMIN_JWT_SECRET` : secret aléatoire dédié, différent des secrets
  JWT des utilisateurs clients ;
- `BACKOFFICE_ORIGIN` : origine exacte du back-office, par exemple
  `https://admin.btpmanager.fr` ;
- `PUBLIC_WEB_URL` : origine de l’application client qui héberge la page
  d’activation ;
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD` et
  `MAIL_FROM` pour envoyer les invitations.

En développement, `http://localhost:3002` et
`http://127.0.0.1:3002` sont reconnus comme alias. En production, configurez
l’origine publique exacte du back-office dans `BACKOFFICE_ORIGIN`.

En production, l’API refuse le provisionnement si l’envoi d’e-mails n’est pas
configuré. En développement seulement, les liens d’activation à usage unique
peuvent être copiés depuis l’écran de confirmation. Les invitations expirent
après 48 heures.

Les informations d’offre et de contrat enregistrées ici correspondent au devis
accepté ; le back-office n’encaisse pas les paiements et ne remplace pas votre
outil de facturation.
