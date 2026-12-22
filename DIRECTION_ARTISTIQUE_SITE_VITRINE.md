# Direction artistique — BTP Manager

> Référence de style extraite du site vitrine `site-vitrine-btp-manager`.
> Ce document est destiné à guider une refonte de l’application BTP Manager en
> conservant l’identité visuelle de la vitrine, tout en respectant les usages
> d’un outil métier.

## 1. Intention générale

La vitrine présente BTP Manager comme un outil de pilotage du bâtiment qui rend
le quotidien plus clair et relie le terrain au bureau. Son identité évite les
codes visuels trop littéraux du BTP (jaune de chantier omniprésent, textures,
photos de stock, effets industriels) au profit d’un registre éditorial, humain,
posé et fonctionnel.

### Principes directeurs

- **Lisibilité avant démonstration** : hiérarchie typographique nette, espaces
  généreux, informations regroupées et libellés explicites.
- **Sobriété chaleureuse** : des tons papier et pierre, un charbon doux et un
  accent terre cuite plutôt qu’un blanc clinique ou des couleurs saturées.
- **Confiance par la clarté** : montrer des usages et des données compréhensibles,
  éviter les effets tape-à-l’œil et les promesses invérifiables.
- **Unité terrain / bureau** : une identité commune, avec des présentations
  adaptées aux contextes desktop et mobile.
- **Densité maîtrisée** : une vitrine aérée ; dans le produit, conserver cette
  respiration sans sacrifier la quantité d’information nécessaire au travail.

## 2. Périmètre et distinction importante

Les couleurs, la typographie et les composants décrits ci-dessous sont ceux de
la **page marketing**. Les images `Dashboard.png`, `Chantier.png`, `Finance.png`
et `Mobile.png` sont des captures du produit placées dans des cadres de
navigateur/téléphone ; elles ne définissent pas à elles seules le système
graphique de la vitrine.

Pour une refonte de l’application, reprendre en priorité les tokens, la
hiérarchie, les formes, les états et la voix éditoriale décrits ici. Les
captures ne doivent pas être reproduites comme des maquettes de référence
pixel par pixel : elles représentent le produit à une autre étape de son
évolution et peuvent contenir des styles différents.

## 3. Identité de marque

- **Nom affiché** : `BTP Manager` ; le mot `BTP` reste en romain et `Manager`
  est mis en évidence par le gras dans le logotype typographique.
- **Symbole** : casque de chantier (icône linéaire Lucide `HardHat`) dans un
  carré charbon arrondi, avec un coin inférieur gauche plus anguleux.
- **Signature** : « La gestion du bâtiment, plus lisible. »
- **Territoire** : gestion concrète, visibilité, coordination, continuité entre
  chantier et bureau.
- **À éviter** : mascotte, illustration décorative générique, codes de
  signalisation comme langage principal, gradient, glow, effet verre marqué ou
  imagerie de chantier utilisée comme simple décoration.

Le symbole est compact et fonctionnel. Il sert de repère de marque, pas de
motif à répéter en arrière-plan.

## 4. Palette chromatique

La base est claire et chaude. L’accent orange-terre cuite apporte une touche
d’énergie sans transformer toute l’interface en signalétique. Le charbon
structure les zones de fort contraste.

| Rôle | Valeur | Usage |
| --- | --- | --- |
| Fond principal / papier | `#F6F5F1` | Fond général, grandes zones claires |
| Texte principal / charbon | `#252823` | Titres, texte fort, sections sombres |
| Surface de carte | `#FFFEFA` | Cartes, menus, surfaces au premier plan |
| Texte sur fond sombre | `#FFFEFA` | Texte et icônes dans les zones charbon |
| Accent terre cuite | `#D86E3B` | CTA principal, icônes, repères, focus |
| Accent terre cuite doux | `#E79064` | Accent ponctuel sur fond sombre |
| Fond secondaire | `#EAE9E3` | Bouton discret au survol, surface neutre |
| Fond de section doux | `#ECEBE5` | Sections alternées et panneaux de workflow |
| Fond de pied de page / note | `#EEEDE7` | Footer, notes et surfaces secondaires |
| Texte secondaire | `#74766E` | Légendes, descriptions, métadonnées |
| Texte intermédiaire | `#41443D` | Corps de texte et éléments interactifs |
| Bordure | `#DEDED6` | Séparateurs, contours de cartes et contrôles |
| Bordure de cadre média | `#D5D4CD` | Cadres de captures |
| Chrome de cadre média | `#E6E5DF` | Barre supérieure des captures |
| Fond d’adresse du cadre | `#F0EFE9` | Barre d’adresse simulée |
| Fond d’icône doux | `#F5EDE7` | Petits conteneurs d’icônes |
| Texte secondaire sur sombre | `#B9BAB2` | Étiquettes, explications et métadonnées |
| Texte doux sur sombre | `#C1C1BA` | Texte descriptif de l’appel final |

### Règles d’emploi des couleurs

1. Réserver la terre cuite aux actions primaires, aux repères et à quelques
   icônes ; ne pas en faire un fond dominant.
2. Garder les longs textes sur fond papier ou blanc cassé. Le charbon est
   réservé aux titres, au texte principal et à quelques aplats contrastés.
3. Alterner les sections claires et les surfaces gris-beige très légères pour
   rythmer la page, sans multiplier les couleurs de fond.
4. Les zones sombres utilisent `#252823` avec du texte clair. Le texte
   secondaire y reste nettement plus clair que le fond.
5. Les bordures sont fines et peu contrastées ; elles structurent sans créer
   une grille lourde.
6. La vitrine ne définit pas de couleurs métier pour les statuts. Dans le
   produit, ajouter une palette sémantique accessible pour les statuts et
   alertes plutôt que détourner systématiquement la terre cuite.
7. Ne pas reprendre comme tokens de marque les verts de statut ou d’indicateur
   visibles dans certaines captures produit : ce sont des couleurs de données,
   pas la palette principale de la vitrine.

## 5. Typographie

### Familles

- **Geist Sans** pour les textes, titres, navigation et actions : sans-sérif
  contemporain, neutre et lisible.
- **Geist Mono** pour les petites métadonnées, index, références et libellés
  techniques : emploi parcimonieux pour donner un rythme d’interface.
- Les fontes sont chargées via `next/font`; conserver un chargement local /
  optimisé équivalent lors d’une transposition technique.

### Hiérarchie observée

- **H1 desktop** : environ `42–68px`, graisse moyenne (`560`), interlignage
  proche de `1.04`, approche très légèrement resserrée (`-0.065em`).
- **H1 mobile** : environ `40–54px`, dimensionnée selon la largeur de l’écran.
- **H2 de section** : environ `34–49px`, graisse moyenne (`530`), interlignage
  `1.12`, approche `-0.055em`.
- **Titre de fonctionnalité** : environ `27–38px`, graisse moyenne, interlignage
  `1.13`, approche `-0.05em`.
- **Texte d’introduction** : `16px` sur desktop, `14px` sur mobile, interlignage
  confortable (`1.7` environ).
- **Corps descriptif** : `12–14px` pour les descriptions secondaires, avec un
  interlignage généralement compris entre `1.65` et `1.8`.
- **Navigation et boutons** : environ `13px`, graisse semi-grasse.
- **Eyebrow / index** : `9–10px`, Geist Mono, capitales, graisse `600`,
  espacement de lettres `0.09–0.12em`.
- **Légende et copyright** : `9–11px`, ton secondaire ; le mono peut servir
  aux données compactes.

### Règles typographiques

- Les titres sont courts, expressifs et souvent composés de deux segments.
  Le second segment peut être atténué par la couleur secondaire et une graisse
  plus légère.
- Utiliser `text-wrap: balance` ou un comportement équivalent pour éviter les
  lignes déséquilibrées dans les grands titres.
- Préférer des paragraphes de largeur limitée à une longue ligne pleine largeur.
- Maintenir une distinction nette entre titres, descriptions, métadonnées et
  libellés de contrôle ; éviter de créer cette hiérarchie uniquement par la
  couleur.
- Éviter les capitales pour les paragraphes ou les titres principaux. Elles
  sont réservées aux petits repères de section.

## 6. Composition et rythme

### Grille et largeur

- Largeur de lecture principale : jusqu’à `1160px`, centrée.
- En-tête : jusqu’à `1296px`, centrée.
- Marges latérales desktop : typiquement `32px`.
- Marges latérales sous `900px` : `22px`, avec une largeur plafonnée autour de
  `720px`.
- Marges latérales mobile sous `640px` : `18px`.
- Utiliser une grille éditoriale à deux colonnes lorsque le contenu s’y prête :
  introduction d’un côté, bénéfices ou éléments visuels de l’autre.
- Les sections et composants suivent un alignement commun ; ne pas faire
  flotter chaque élément sur son propre axe.

### Espacement

- Grandes sections : environ `90–112px` verticalement sur grand écran.
- Sections compactes / enchaînements : environ `65–75px` sur mobile.
- Espacements internes des blocs : réguliers, avec des écarts plus grands entre
  groupes qu’entre éléments d’un même groupe.
- Les lignes et bordures servent à séparer les blocs à la place d’empiler des
  ombres ou des cartes imbriquées.
- Garder des mesures de texte courtes : un titre ou un paragraphe ne doit pas
  occuper toute la largeur d’une grande grille.

### Ordre de lecture de la page vitrine

La page suit un parcours explicatif, du message global vers les usages, puis
vers l’action :

1. **En-tête fixe** : identité, navigation par ancres et action de connexion.
2. **Hero** : promesse principale et capture du tableau de bord, en deux
   colonnes sur desktop.
3. **Bénéfices** : quatre gains pratiques, présentés en liste numérotée avec
   icône.
4. **Fonctionnalités** : chantiers, pointage mobile et pilotage, en rangées
   alternées texte / capture.
5. **Note d’usage** : précision sur l’import et la vérification des documents.
6. **Publics** : dirigeants, comptables, conducteurs de travaux et ouvriers,
   sur une section sombre.
7. **Workflow** : relation terrain/mobile → bureau/web expliquée en deux étapes.
8. **FAQ** : réponses repliables, peu de chrome.
9. **Appel final** : fond sombre, promesse résumée et action principale.
10. **Pied de page** : marque, signature, liens utiles et copyright.

Pour l’application métier, ne pas copier cette séquence marketing. Transposer
son principe : donner d’abord le contexte et l’essentiel, puis révéler les
détails et actions liés à la tâche.

## 7. Surfaces, contours et profondeur

- Les surfaces sont principalement plates ; les changements de ton et les
  séparateurs font le travail de hiérarchie.
- Rayon de base des composants : environ `4px` pour les boutons et petits
  contrôles ; environ `8–10px` pour les cadres média et le symbole de marque.
- Cartes d’information : fond papier, bordure fine, rayon discret ; éviter les
  ombres fortes.
- Les rares ombres sont douces et diffuses, par exemple sous un menu flottant :
  faible opacité, grand flou, décalage modéré.
- Boutons : contour fin, silhouette presque carrée, hauteur minimale autour de
  `44px`, libellé semi-gras et espace régulier autour du texte.
- Les cadres de capture reprennent une barre de navigateur neutre avec trois
  petits points, une adresse centrée et un contenu rogné proprement.
- Les sections sombres sont des aplats unis, pas des dégradés.

## 8. Boutons, liens, icônes et états

### Actions

- **Action primaire** : fond terre cuite, texte blanc cassé, bordure de même
  couleur ; au survol, légère variation vers le charbon et translation
  verticale presque imperceptible.
- **Action d’en-tête** : charbon plein et texte clair.
- **Action secondaire** : contour discret ou absence de contour, fond neutre au
  survol ; l’action reste clairement secondaire.
- Les libellés sont verbaux et précis, par exemple « Accéder à l’application »
  ou « Découvrir les fonctionnalités ».
- Les flèches indiquent une navigation ou une ouverture externe, sans devenir
  un élément décoratif systématique.

### Icônes et repères

- Utiliser des icônes linéaires cohérentes (Lucide dans la source), généralement
  autour de `16–21px` et avec un trait fin à moyen.
- Une icône accompagne un libellé ou une information ; elle ne doit pas
  remplacer seule une action ambiguë.
- Les listes de bénéfices peuvent utiliser un index mono (`01`, `02`, etc.),
  une icône terre cuite et un texte alignés dans la même rangée.
- Les petits repères d’introduction sont en capitales mono, avec un trait
  terre cuite court à gauche quand le contexte le justifie.

### États et interaction

- Hover : transition rapide et discrète (environ `180ms`), contraste accru ou
  fond neutre, jamais d’animation spectaculaire.
- Focus clavier : contour visible de `3px` terre cuite avec décalage d’environ
  `3px`.
- Menus et panneaux : bordure légère, fond papier et ombre douce uniquement si
  nécessaire pour les détacher.
- FAQ : lignes séparatrices et icône `+` qui pivote à l’ouverture.
- Respecter `prefers-reduced-motion` ; réduire transitions et défilement doux
  pour les personnes qui le demandent.

## 9. Direction de l’image

- La vitrine montre principalement de vraies captures du produit, non des
  illustrations génériques.
- Les captures sont présentées dans un cadre sobre et bien délimité. Leur
  ratio suit leur format natif ; la capture mobile est traitée comme un
  téléphone portrait.
- Préserver l’information visible de l’image, éviter les recadrages qui
  masquent les données utiles et fournir un texte alternatif descriptif.
- Une image doit prouver ou contextualiser une fonctionnalité ; ne pas ajouter
  de stock photo sans rôle explicite dans la compréhension.
- Les espaces réservés d’image sont signalés clairement plutôt que remplacés
  par une image arbitraire.

## 10. Voix éditoriale et rédaction

### Ton

- Français professionnel, calme, direct et humain.
- Privilégier la clarté et le vocabulaire du quotidien de l’entreprise du
  bâtiment.
- Parler de coordination, visibilité, suivi, préparation et vérification.
- Rassurer par une description honnête de ce que l’outil permet.
- Employer le « vous » dans les messages adressés à l’utilisateur.
- Les formulations mettent l’accent sur l’usage : « Le terrain renseigne. Le
  bureau suit. », « Les informations circulent. Le travail reste concret. »

### Structure des messages

- **Titre** : une idée principale, une formulation mémorisable, souvent en deux
  temps.
- **Introduction** : expliquer l’utilité concrète avant les détails techniques.
- **Description** : préciser qui agit, sur quel support et ce qui devient
  consultable ou vérifiable.
- **Action** : commencer par un verbe clair.
- **Question / aide** : répondre simplement, sans jargon inutile.

### À privilégier

- « suivre », « retrouver », « centraliser », « consulter », « vérifier »,
  « préparer », « piloter » ;
- des bénéfices modestes et observables, comme « plus facile à suivre » ou
  « une vue claire de l’activité » ;
- des descriptions exactes des limites et des étapes humaines de validation.

### À éviter

- superlatifs et promesses absolues (« révolutionnaire », « zéro erreur »,
  « tout automatique ») ;
- discours agressif, urgence artificielle, accumulation de points
  d’exclamation ou d’emojis ;
- jargon marketing et phrases longues qui masquent l’action ;
- présenter une aide à la préparation comme un remplacement de la décision ou
  de la validation humaine.

## 11. Responsive et accessibilité

- **Desktop** : conserver les compositions à deux colonnes, l’alternance des
  rangées visuelles et une lecture aérée.
- **Tablette (≤ 900px)** : faire passer le hero, les bénéfices et la section
  des publics en une colonne ; garder une largeur de lecture maîtrisée.
- **Mobile (≤ 640px)** : navigation compacte, textes et actions réorganisés en
  colonne, rangées de fonctionnalités empilées et listes simplifiées.
- Les CTA deviennent pleine largeur dans le hero mobile ; les liens secondaires
  restent visuellement moins importants.
- Ne pas faire dépendre la compréhension d’une disposition gauche/droite ou de
  la couleur seule.
- Maintenir des zones tactiles confortables, un focus clavier visible, des
  libellés accessibles, des attributs alternatifs descriptifs et une structure
  de titres cohérente.
- Respecter la réduction des animations et préserver un contraste suffisant
  pour tous les textes, y compris les petites métadonnées.

## 12. Transposition à l’application BTP Manager

Pour appliquer cette DA à une application desktop de gestion :

1. Reprendre les tokens de couleur, Geist / Geist Mono, les bordures fines et
   les rayons discrets comme fondation commune.
2. Utiliser le papier chaud pour le fond, les cartes blanches cassées pour les
   surfaces de travail, le charbon pour les éléments de structure et la terre
   cuite pour les actions principales.
3. Garder une hiérarchie éditoriale simple : titre de page, contexte bref,
   métrique ou état important, puis outils et contenu détaillé.
4. Transformer les espaces marketing en densité opérationnelle contrôlée :
   tableaux et listes peuvent être plus compacts, mais gardent des alignements,
   des séparateurs subtils et des libellés explicites.
5. Mettre les données prioritaires en évidence par taille, poids et placement,
   pas par une profusion de couleurs ou d’ombres.
6. Réserver les couleurs sémantiques aux états réels (succès, attente, alerte,
   erreur), avec texte ou icône explicite et contraste vérifié.
7. Garder l’accent terre cuite pour les actions importantes et la marque ;
   éviter de l’utiliser comme couleur universelle de tous les liens, statuts et
   indicateurs.
8. Préserver une interface prévisible : navigation stable, actions proches de
   leur contexte, filtres et formulaires clairement séparés des résultats.
9. Sur mobile, privilégier les tâches de terrain et les actions immédiates ;
   ne pas compresser simplement une grille desktop dans une petite largeur.
10. La direction visuelle n’autorise pas à déplacer la logique métier dans le
    frontend : les calculs, validations et règles restent dans l’API.

### À ne pas faire lors de la refonte

- Ne pas remplacer toute l’identité par une interface générique de dashboard
  SaaS en bleu/violet.
- Ne pas appliquer l’orange à toutes les surfaces interactives ou à tous les
  états de données.
- Ne pas multiplier cartes, ombres, rayons très arrondis, gradients et badges
  décoratifs.
- Ne pas réduire la lisibilité au nom d’une esthétique minimaliste : les
  actions, états, montants et erreurs doivent rester explicites.
- Ne pas confondre les contenus de démonstration des captures avec les règles
  de marque ou les couleurs sémantiques définitives de l’application.

## 13. Références analysées

Les choix ci-dessus sont tirés des sources du site vitrine :

- `app/globals.css` : tokens, typographie, couleurs, composants, états et
  responsive ;
- `app/layout.tsx` : fontes Geist, langue, métadonnées et thème navigateur ;
- `components/marketing/landing-page.tsx` : ordre des sections, contenus,
  bénéfices, usages et ton rédactionnel ;
- `components/marketing/site-header.tsx` : logotype, navigation et action
  principale ;
- `components/marketing/screenshot-frame.tsx` : présentation des captures ;
- `lib/site-config.ts` : nom de marque, destinations et images ;
- `public/Dashboard.png`, `public/Chantier.png`, `public/Finance.png` et
  `public/Mobile.png` : exemples d’écrans produit intégrés à la vitrine.
