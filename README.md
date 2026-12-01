# RestoFlow

**Projet académique de développement des systèmes informatiques — 2026–2027**

**Auteur : Ghofran Mejaouel**

RestoFlow est une plateforme composée d’une API commune et de quatre applications clientes : administration, gestion de restaurant, commande client et livraison. Cette documentation décrit le code présent dans le dépôt; elle ne vaut pas validation d’un déploiement en production.

> **Méthode et limites :** inventaire statique des sources, manifestes, lockfiles et routes, relevé le 29 novembre 2026. Aucun compte n’a été testé, aucune base n’a été consultée et aucun parcours métier n’a été exécuté dans le cadre de cette passe. Les valeurs de fichiers `.env` ne sont pas publiées. Toute donnée non établie est marquée **À confirmer**.

## Sommaire

- [Présentation et objectifs](#présentation-et-objectifs)
- [Architecture globale](#architecture-globale)
- [Technologies et versions](#technologies-et-versions)
- [Structure du dépôt](#structure-du-dépôt)
- [Prérequis](#prérequis)
- [Installation et configuration](#installation-et-configuration)
- [Démarrage des cinq applications](#démarrage-des-cinq-applications)
- [Comptes de démonstration](#comptes-de-démonstration)
- [Fonctionnalités par application](#fonctionnalités-par-application)
- [API](#api)
- [Base de données et relations](#base-de-données-et-relations)
- [Sécurité et autorisations](#sécurité-et-autorisations)
- [Tests](#tests)
- [Captures d’écran](#captures-décran)
- [Statistiques vérifiées](#statistiques-vérifiées)
- [Documentation détaillée](#documentation-détaillée)
- [Auteur et année universitaire](#auteur-et-année-universitaire)
- [Licence](#licence)

## Présentation et objectifs

Le produit, nommé **RestoFlow**, répond au besoin de centraliser certaines opérations d’un restaurant et de sa livraison. Il met en relation quatre profils dans un même backend :

| Application | Utilisateur principal | Responsabilité observée |
|---|---|---|
| `admin-dashboard` | Administrateur | Administration de la plateforme, comptes, établissements, commandes, points et statistiques |
| `restaurant-dashboard` | Exploitant | Gestion d’un établissement, du menu, des commandes, du portefeuille et des promotions |
| `restoflow_client` | Client | Consultation des restaurants, panier, commande, historique et suivi de statut |
| `restoflow_livreur` | Livreur | Consultation et acceptation des missions, mise à jour des statuts et partage de position pendant le détail |

Objectifs correspondant au code observé : proposer des interfaces adaptées aux rôles; gérer restaurants et menus; enregistrer les commandes; suivre leur progression; et administrer des portefeuilles de points. Le paiement en ligne, l’application des promotions au prix de commande et le suivi cartographique côté client ne sont pas établis comme fonctionnalités complètes.

## Architecture globale

<!-- mermaid-checked: no \n, no em-dash/en-dash, no {} in labels, subgraphs are id["label"], arrows are -->|"label"|, all subgraphs closed by end, ids unique -->
```mermaid
flowchart TD
    subgraph Clients["Applications clientes"]
        Admin["Admin Dashboard React"]
        Restaurant["Restaurant Dashboard React"]
        Client["Application client Flutter"]
        Driver["Application livreur Flutter"]
    end
    subgraph Server["API centrale"]
        API["Node.js et Express"]
        Auth["JWT et autorisations"]
        Services["Services metier"]
        Models["Modeles Mongoose"]
    end
    subgraph Storage["Persistance et fichiers"]
        Mongo[("MongoDB")]
        Uploads[("Fichiers locaux uploads")]
    end

    Admin -->|"HTTP JSON et JWT"| API
    Restaurant -->|"HTTP JSON et JWT"| API
    Client -->|"HTTP JSON et JWT"| API
    Driver -->|"HTTP JSON et JWT"| API
    API --> Auth
    Auth --> Services
    Services --> Models
    Models -->|"operations MongoDB"| Mongo
    API -->|"stockage et exposition d'images"| Uploads
```

Il s’agit d’un dépôt multi-projets, sans orchestrateur de monorepo identifié. Le backend Express centralise les routes, les contrôleurs, les services, l’authentification JWT et les modèles Mongoose. Les deux applications Web communiquent avec Axios; les applications Flutter utilisent Dio. Les images téléversées sont stockées localement par Multer et servies sous `/uploads`.

## Technologies et versions

Les versions ci-dessous distinguent la contrainte des manifests, la résolution des lockfiles et le relevé de l’environnement local. Le dépôt ne fixe pas toutes les versions des runtimes.

| Projet / composant | Technologie | Version constatée |
|---|---|---|
| Backend | Node.js | `24.21.0` dans l’environnement de documentation; aucune contrainte `engines` dans le manifeste |
| Backend | Express | `^5.3.0` déclaré; `5.3.0` résolu |
| Backend | Mongoose | `^9.11.2` déclaré; `9.12.1` résolu |
| Backend | JWT / bcryptjs | `jsonwebtoken 9.0.3`; `bcryptjs 3.0.3` résolus |
| Admin Web | React / React DOM | `19.3.1` résolus |
| Admin Web | Vite / React Router DOM | `8.3.4` / `7.18.4` résolus |
| Restaurant Web | React / React DOM | `19.3.1` résolus |
| Restaurant Web | Vite / React Router DOM | `8.3.5` / `7.18.5` résolus |
| Applications mobiles | Flutter / Dart | `3.47.9` / `3.13.7` relevés localement; Dart `^3.13.7` déclaré |
| Applications mobiles | Dio / Provider / GoRouter | `5.11.1` / `6.1.5+1` / `14.8.1` résolus |
| Applications mobiles | Shared Preferences / Geolocator | `2.5.6`; Geolocator `13.0.4` résolu pour le livreur |
| Persistance | MongoDB | Version serveur non déclarée : **À confirmer** |

Autres dépendances et précisions : voir [architecture technique](documentation/architecture.md). Les versions de runtime observées localement ne sont pas une garantie de compatibilité ou de version minimale requise.

## Structure du dépôt

```text
globo/
├── restoflow-backend/       # API Express, modèles, routes et services
├── admin-dashboard/         # SPA React d'administration
├── restaurant-dashboard/    # SPA React de gestion restaurant
├── restoflow_client/        # Application Flutter client
├── restoflow_livreur/       # Application Flutter livreur
├── documentation/           # Analyse, spécifications, architecture et UML
└── README.md
```

Le détail par répertoire est disponible dans [l’analyse du projet](documentation/analyse_projet.md).

## Prérequis

- Node.js et npm. L’environnement inspecté dispose de Node.js `24.21.0` et npm `11.19.0`; le minimum officiellement pris en charge par le projet est **À confirmer**.
- Flutter et Dart. L’environnement inspecté dispose de Flutter `3.47.9` et Dart `3.13.7`.
- Un serveur MongoDB accessible. Sa version minimale et sa configuration sont **À confirmer**.
- Android SDK et un émulateur/appareil pour lancer les apps mobiles Android. La configuration iOS n’a pas été vérifiée.
- Git.

## Installation et configuration

Chaque sous-projet gère ses propres dépendances. Les commandes suivantes s’exécutent depuis la racine du dépôt dans PowerShell; gardez les applications dans des terminaux séparés.

### Backend

```powershell
cd .\restoflow-backend
npm install
Copy-Item .env.example .env
```

Configurez ensuite le fichier `.env` localement. Exemple **fictif**; remplacez les valeurs adaptées à votre poste et ne commitez jamais ce fichier :

```dotenv
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/restoflow
JWT_SECRET=replace-this-example-with-a-local-random-secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173,http://localhost:5174
```

Les variables lues par le backend sont listées dans [.env.example](restoflow-backend/.env.example). La version du serveur MongoDB et la configuration de production restent **À confirmer**. Les clés et valeurs des fichiers `.env` réels ne font pas partie de cette documentation.

### Dashboards Web

```powershell
cd .\admin-dashboard
npm install
```

```powershell
cd .\restaurant-dashboard
npm install
```

Les deux applications utilisent `VITE_API_URL` pour configurer l’URL de l’API; le défaut constaté est `http://localhost:5000/api`. Si une variable est nécessaire, configurez-la dans un fichier local non commité, par exemple `VITE_API_URL=http://localhost:5000/api`.

### Applications mobiles

```powershell
cd .\restoflow_client
flutter pub get
```

```powershell
cd .\restoflow_livreur
flutter pub get
```

Les deux applications lisent `API_HOST`, `API_PORT` et `API_ENV` via `--dart-define`. Les valeurs par défaut visent le développement local. Pour un émulateur Android, configurez l’adresse accessible depuis l’émulateur; pour un appareil physique, utilisez l’adresse LAN du poste qui héberge l’API. Les apps mobiles construisent actuellement une URL HTTP; un déploiement HTTPS côté mobile est **À confirmer**.

Voir le guide [installation détaillée](documentation/installation.md).

## Démarrage des cinq applications

Démarrez MongoDB avant l’API, puis les clients. Chaque application doit tourner dans un terminal distinct.

### 1. API backend

```powershell
cd .\restoflow-backend
npm run dev
```

Le serveur utilise le port `5000` par défaut. Vérification HTTP disponible à `http://localhost:5000/api/health`.

### 2. Dashboard administrateur

```powershell
cd .\admin-dashboard
npm run dev
```

Vite sélectionne le port libre à partir de son port par défaut; l’URL exacte affichée par la commande fait foi.

### 3. Dashboard restaurant

```powershell
cd .\restaurant-dashboard
npm run dev
```

Si le port par défaut est occupé par l’autre dashboard, Vite peut proposer le port suivant. Configurez les origines CORS (`CLIENT_URL`) pour les URL locales effectivement utilisées.

### 4. Application client

```powershell
cd .\restoflow_client
flutter run
```

### 5. Application livreur

```powershell
cd .\restoflow_livreur
flutter run
```

La détection des appareils se vérifie avec `flutter devices`. Pour les paramètres API mobiles exacts, consultez [installation détaillée](documentation/installation.md).

## Comptes de démonstration

**À confirmer.** Aucun compte n’a été vérifié contre une base de données et aucun script de seed de comptes de démonstration n’a été identifié. Les identifiants en clair de l’ancien README ont été retirés afin de ne pas publier de mots de passe non vérifiés. Pour obtenir un compte administrateur, exploitant ou livreur, il faut confirmer une procédure de création autorisée auprès de l’équipe du projet.

## Fonctionnalités par application

| Application | Capacités présentes dans le code | Limites importantes |
|---|---|---|
| Administration | Restaurants, clients, livreurs, commandes, statistiques, portefeuille/points, demandes de recharge, notifications et commission | Contrôles de propriété et règles d’autorisation à homogénéiser; paiements non intégrés à un fournisseur |
| Restaurant | Catégories, produits, commandes, profil, clients, portefeuille, demandes de recharge, promotions et notifications | Promos et frais de livraison non intégrés au total de commande; certaines routes statistiques et de portefeuille nécessitent une validation d’isolation |
| Client | Inscription/connexion, restaurants et menus, panier mono-restaurant, commande, historique, suivi d’état, profil et notifications | Paiement à la livraison seulement; pas de suivi cartographique client identifié |
| Livreur | Missions disponibles/personnelles, acceptation, statuts, profil/disponibilité et partage périodique de position | Position non exposée au client; la disponibilité n’est pas appliquée à tous les chemins d’affectation |

Ces constats ne signifient pas que chaque parcours a été exécuté. Consultez le [tableau d’état détaillé](documentation/fonctionnalites.md), qui distingue l’implémentation, les limitations et les éléments non trouvés.

## API

L’API expose **81 déclarations de routes Express dans 13 groupes**, plus `GET /api/health`, soit **82 déclarations observées**. Méthodes constatées : `GET`, `POST`, `PATCH` et `DELETE`; aucune route `PUT` n’a été identifiée.

| Groupe | Préfixe | Rôles principaux |
|---|---|---|
| Authentification | `/api/auth` | Inscription/connexion publiques; profil protégé par JWT |
| Restaurants et menus | `/api/restaurants` | Admin, exploitant, client selon la route; catégories et produits consultables publiquement |
| Commandes | `/api/orders` | Client pour créer; accès protégé pour consulter ou modifier |
| Livraisons | `/api/deliveries` | Livreur |
| Utilisateurs | `/api/users` | Admin, exploitant ou livreur selon la route |
| Statistiques | `/api/stats` | Admin et exploitant à la route; isolation des données à vérifier |
| Paiements | `/api/payments` | Admin |
| Notifications | `/api/notifications` | Rôle authentifié pour les siennes; admin pour l’administration |
| Upload | `/api/upload` | Admin et exploitant pour envoyer; admin pour supprimer |
| Portefeuille | `/api/wallet` | Exploitant pour ses demandes, admin pour les traiter |
| Promotions | `/api/restaurants/:restaurantId/promotions`, `/api/promotions` | Admin/exploitant à la route; contrôle de propriété à harmoniser |
| Paramètres | `/api/settings` | Admin |

L’inventaire complet des méthodes, chemins et accès est dans la [documentation API](documentation/api_documentation.md). La réponse est généralement JSON; l’export des ventes renvoie un fichier CSV. Aucun contrat OpenAPI n’a été trouvé.

### Méthodes et chemins observés

| Groupe | Déclarations de routes |
|---|---|
| Santé | `GET /api/health` |
| Authentification | `POST /api/auth/register`; `POST /api/auth/login`; `GET /api/auth/me`; `PATCH /api/auth/me`; `GET /api/auth/check-role` |
| Restaurants | `POST /api/restaurants`; `GET /api/restaurants`; `GET /api/restaurants/:id`; `PATCH /api/restaurants/:id`; `PATCH /api/restaurants/:id/profile`; `PATCH /api/restaurants/:id/status`; `DELETE /api/restaurants/:id`; `GET /api/restaurants/:id/wallet`; `POST /api/restaurants/:id/wallet/credit` |
| Menus | `GET /api/restaurants/:restaurantId/categories`; `GET /api/restaurants/:restaurantId/products`; `POST /api/restaurants/:restaurantId/categories`; `PATCH /api/restaurants/:restaurantId/categories/:categoryId`; `DELETE /api/restaurants/:restaurantId/categories/:categoryId`; `POST /api/restaurants/:restaurantId/products`; `PATCH /api/restaurants/:restaurantId/products/:productId`; `DELETE /api/restaurants/:restaurantId/products/:productId`; `PATCH /api/restaurants/:restaurantId/products/:productId/availability` |
| Commandes | `POST /api/orders`; `GET /api/orders`; `GET /api/orders/:id`; `PATCH /api/orders/:id/status`; `PATCH /api/orders/:id/assign-livreur` |
| Livraisons | `GET /api/deliveries/available`; `GET /api/deliveries/mine`; `POST /api/deliveries/:id/accept`; `PATCH /api/deliveries/:id/status`; `PATCH /api/deliveries/:id/position` |
| Utilisateurs | `GET /api/users/livreurs-available`; `PATCH /api/users/livreurs/me`; `PATCH /api/users/:id/password`; `GET /api/users/livreurs`; `POST /api/users/livreurs`; `PATCH /api/users/livreurs/:id`; `DELETE /api/users/livreurs/:id`; `GET /api/users/clients`; `GET /api/users/clients/:id`; `PATCH /api/users/clients/:id/block`; `PATCH /api/users/clients/:id/unblock` |
| Statistiques | `GET /api/stats/dashboard`; `GET /api/stats/orders-per-day`; `GET /api/stats/revenue-per-month`; `GET /api/stats/customer-growth`; `GET /api/stats/top-restaurants`; `GET /api/stats/top-products`; `GET /api/stats/deliveries`; `GET /api/stats/restaurants/:id`; `GET /api/stats/restaurants/:id/daily-sales`; `GET /api/stats/restaurants/:id/monthly-sales`; `GET /api/stats/restaurants/:id/status-breakdown`; `GET /api/stats/restaurants/:id/clients-count`; `GET /api/stats/restaurants/:id/clients`; `GET /api/stats/restaurants/:id/clients/:clientId`; `GET /api/stats/restaurants/:id/export` |
| Paiements | `GET /api/payments`; `GET /api/payments/stats` |
| Notifications | `GET /api/notifications/mine`; `PATCH /api/notifications/read-all`; `PATCH /api/notifications/:id/read`; `GET /api/notifications`; `GET /api/notifications/recipients`; `POST /api/notifications` |
| Upload | `POST /api/upload`; `DELETE /api/upload/:filename` |
| Portefeuille | `POST /api/wallet/requests`; `GET /api/wallet/requests/mine`; `GET /api/wallet/requests`; `PATCH /api/wallet/requests/:id/approve`; `PATCH /api/wallet/requests/:id/reject` |
| Promotions | `GET /api/restaurants/:restaurantId/promotions`; `POST /api/restaurants/:restaurantId/promotions`; `PATCH /api/promotions/:promotionId`; `DELETE /api/promotions/:promotionId` |
| Paramètres | `GET /api/settings/`; `GET /api/settings/commission`; `PATCH /api/settings/commission` |

## Base de données et relations

MongoDB est accédé avec Mongoose. Les 12 modèles identifiés sont : `User`, `Restaurant`, `Category`, `Product`, `Order`, `Delivery`, `Wallet`, `PointMovement`, `WalletRequest`, `Promotion`, `Notification` et `PlatformSetting`. Aucun modèle `Payment` distinct n’a été identifié. Les articles de commande sont des sous-documents/snapshots incorporés dans `Order`.

Relations structurantes : propriétaire-utilisateur et restaurant; restaurant-catégories-produits; restaurant-portefeuille-mouvements; client-commande-restaurant; commande-livraison-livreur; restaurant-promotions et demandes de portefeuille; notifications associées à des destinataires ou rôles. Les références Mongoose sont des ObjectId; elles ne constituent pas des clés étrangères SQL. Les détails et le diagramme se trouvent dans [base de données](documentation/base_de_donnees.md).

## Sécurité et autorisations

- Authentification par JWT Bearer; mots de passe hachés avec `bcryptjs`.
- Rôles backend observés : `admin`, `restaurant_admin`, `client`, `livreur`.
- Middleware de protection et d’autorisation par rôle; vérification de l’état du compte.
- Les dashboards stockent le token dans `localStorage`; les applications mobiles dans `SharedPreferences`.
- Helmet est utilisé, mais la CSP est désactivée. Si `CLIENT_URL` est absent, CORS accepte toute origine.
- Les images chargées sont exposées par `/uploads`; le stockage est local.
- Pas de fournisseur de paiement, email, SMS ou push externe identifié.
- Des contrôles de rôle/propriété, la gestion des erreurs silencieuses mobile et la politique TLS nécessitent revue. Aucun audit dynamique n’a été mené.

Les constats et recommandations sont détaillés dans [sécurité](documentation/securite.md).

## Tests

Scripts déclarés ou présents :

| Projet | Vérifications disponibles dans le dépôt |
|---|---|
| Backend | Scripts `start` et `dev`; aucun script de test ou lint déclaré |
| Dashboards Web | Scripts `lint`, `build`, `dev` et `preview` |
| Applications Flutter | `flutter test`; les tests présents sont des smoke tests à assertion constante, pas des tests métier |

Les commandes de vérification ne sont pas des résultats de test. **Aucun test, build ou démarrage de service n’a été exécuté pendant cette passe documentaire.**

## Captures d’écran

Aucune capture d’écran des interfaces n’a été repérée parmi les fichiers du dépôt. Les anciens liens vers `docs/screenshots/` ne correspondaient pas à des images vérifiées et ont été retirés. Les captures applicatives restent **À fournir / À confirmer**; aucun chemin d’image fictif n’est déclaré.

## Statistiques vérifiées

| Mesure | Valeur observée |
|---|---:|
| Sous-projets applicatifs | 5 (1 backend et 4 clients) |
| Fichiers JavaScript backend sous `src/` | 60 |
| Fichiers JS/JSX Admin / Restaurant sous `src/` | 39 / 37 |
| Fichiers Dart Client / Livreur sous `lib/` | 29 / 15 |
| Lignes de fichiers de sources backend / Admin / Restaurant | 4 882 / 3 799 / 3 967 |
| Lignes de fichiers Dart Client / Livreur | 4 660 / 2 839 |
| Groupes de routes backend / déclarations | 13 / 81 |
| Déclaration de santé incluse dans l’API | 1 |
| Modèles Mongoose | 12 |
| Pages Web Admin / Restaurant | 11 / 9 |
| Écrans Flutter Client / Livreur | 11 / 5 |

Comptage statique des fichiers de code présents dans `src/` ou `lib/`, relevé le 29 novembre 2026. Les lignes sont des lignes de fichiers, pas des lignes logiques; dépendances, artefacts de compilation et tests ne sont pas inclus.

## Documentation détaillée

- [Analyse du projet](documentation/analyse_projet.md)
- [Cahier des charges](documentation/cahier_des_charges.md)
- [Architecture technique](documentation/architecture.md)
- [Fonctionnalités et état](documentation/fonctionnalites.md)
- [API](documentation/api_documentation.md)
- [Base de données](documentation/base_de_donnees.md)
- [Sécurité](documentation/securite.md)
- [Installation](documentation/installation.md)
- [Diagrammes UML Mermaid](documentation/diagrammes/)

## Auteur et année universitaire

**Ghofran Mejaouel** — projet de développement des systèmes informatiques, année universitaire **2026–2027**. Établissement, encadrant et coordonnées : **À confirmer**.

## Licence

Aucun fichier `LICENSE` racine n’a été trouvé. Le manifeste backend déclare `ISC`, mais cela ne permet pas de déduire la licence de l’ensemble du monorepo. **Licence globale : À confirmer.**
