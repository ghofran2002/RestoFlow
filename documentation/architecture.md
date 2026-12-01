# Architecture technique de RestoFlow

## 1. Vue d’ensemble

RestoFlow est une plateforme applicative multi-clients organisée autour d’une API REST :

```text
Admin Dashboard ─────┐
Restaurant Dashboard ├── HTTP JSON + JWT ──> Node.js / Express ── Mongoose ──> MongoDB
App Client Flutter ──┤
App Livreur Flutter ─┘
```

Le dépôt regroupe cinq projets indépendamment installables : quatre clients et un serveur. Aucun orchestrateur de monorepo ni déploiement automatisé n’est identifié.

## 2. Applications et couches

### API Node.js

Entrée : `restoflow-backend/server.js`.

| Répertoire | Responsabilité |
|---|---|
| `src/routes/` | 13 groupes de routes : authentification, restaurants, menu, commandes, livraisons, utilisateurs, statistiques, paiements, notifications, upload, portefeuille, promotions, paramètres |
| `src/controllers/` | Adaptation HTTP et formatage de réponses ; export CSV dans le contrôleur de statistiques |
| `src/services/` | Règles de gestion et orchestration des opérations métier |
| `src/models/` | 12 schémas Mongoose |
| `src/middleware/` | Authentification, rôles, validation, erreurs et upload |
| `src/config/` | Connexion MongoDB |
| `src/utils/` | Constantes de rôles/statuts et fonctions JWT |

`src/app.js` configure CORS, Helmet, JSON et form-urlencoded, journalisation Morgan en développement, `/api/health`, les fichiers statiques `/uploads`, les routes `/api/*`, le 404 et le gestionnaire d’erreurs.

### Tableaux de bord React

Les deux frontends suivent une architecture SPA :

```text
index.html → src/main.jsx → BrowserRouter + AuthProvider → App.jsx / pages
                                                   └────→ API Axios → /api
```

| Projet | Entrée/navigation | Pages principales | Modules transversaux |
|---|---|---|---|
| `admin-dashboard/` | `src/main.jsx`, `src/App.jsx` | Dashboard, Analytics, Restaurants, Clients, Livreurs, Orders, Points, Payments, Notifications, WalletRequests, Login | `api/`, `components/`, `context/AuthContext.jsx` |
| `restaurant-dashboard/` | `src/main.jsx`, `src/App.jsx` | Dashboard, Menu, Orders, Clients, Profile, Wallet, Promotions, Notifications, Login | `api/`, `components/`, `context/AuthContext.jsx`, `hooks/useGlobalSearch.js` |

Axios utilise `VITE_API_URL` ou le défaut `http://localhost:5000/api`, ajoute le Bearer token depuis `localStorage` et efface la session à la réception d’un 401.

### Applications Flutter

| Projet | Assemblage et navigation | Domaine |
|---|---|---|
| `restoflow_client/` | `lib/main.dart`, Provider, GoRouter | Authentification client, restaurants, menu, panier, commande, historique, suivi d’état, profil, notifications |
| `restoflow_livreur/` | `lib/main.dart`, Provider, GoRouter | Authentification livreur, missions disponibles/en cours/terminées, GPS, profil |

Les deux apps utilisent un `ApiClient` singleton basé sur Dio, un `AuthProvider` et `SharedPreferences`. Les paramètres de compilation lus par les utilitaires réseau sont `API_HOST`, `API_PORT` et `API_ENV`; en l’absence de surcharge, l’application essaie des hôtes locaux de développement. L’URL est actuellement construite en HTTP; le transport HTTPS mobile de production est **À confirmer**.

## 3. Technologies et dépendances

Les versions ci-dessous sont les contraintes déclarées par les manifests (`^` signifie une plage compatible, pas une garantie de version installée). Les fichiers lock existent, mais le runtime courant n’a pas été installé ni exécuté pendant cette analyse.

### Backend

| Technologie | Version déclarée | Rôle |
|---|---:|---|
| Node.js | Aucune contrainte `engines` déclarée | Runtime JavaScript; Node.js 24.21.0 est installé dans l’environnement de documentation, sans minimum projet confirmé |
| Express | `^5.3.0` | Serveur et routage HTTP |
| Mongoose | `^9.11.2` | ODM MongoDB et schémas |
| `jsonwebtoken` | `^9.0.3` | Signature et vérification JWT |
| `bcryptjs` | `^3.0.3` | Hachage/comparaison de mots de passe |
| `express-validator` | `^7.3.2` | Validation de paramètres et payloads |
| Helmet | `^8.3.0` | En-têtes HTTP de sécurité |
| CORS | `^2.8.6` | Politique d’origine et d’accès cross-origin |
| Multer | `^2.5.0` | Réception et stockage local d’images |
| Morgan | `^1.12.1` | Journalisation des requêtes en développement |
| dotenv | `^18.0.8` | Chargement des variables d’environnement |
| Nodemon (développement) | `^3.1.14` | Redémarrage du serveur en développement |

Le package backend est CommonJS (`type: commonjs`). Ses scripts sont `start` et `dev`; aucun script de test ou de lint n’est déclaré.
Le `package-lock.json` résout notamment Express `5.3.0`, Mongoose `9.12.1`, `jsonwebtoken 9.0.3` et `bcryptjs 3.0.3`. MongoDB lui-même n’a pas de version déclarée dans le dépôt.

### Frontends Web

| Technologie | Admin | Restaurant | Rôle constaté |
|---|---:|---:|---|
| React / React DOM | `^19.2.8` | `^19.3.1` | UI à composants |
| Vite | `^8.3.0` | `^8.3.5` | Serveur de développement et build |
| React Router DOM | `^7.18.4` | `^7.18.5` | Navigation SPA |
| Axios | `^1.20.0` | `^1.21.0` | Client HTTP |
| Tailwind CSS | `^3.4.19` | `^3.4.19` | Styles utilitaires |
| Recharts | `^3.10.1` | `^3.10.1` | Graphiques et visualisations |
| Framer Motion | `^14.14.0` | `^14.13.0` | Animations UI |
| Lucide React | `^1.72.0` | `^1.72.0` | Icônes |
| ESLint | `^10.10.0` | `^10.13.0` | Lint déclaré |

PostCSS, Autoprefixer, plugin React Vite, ESLint React Hooks et React Refresh sont également déclarés dans les dépendances de développement. Les commandes `build`, `lint`, `dev` et `preview` sont déclarées.

Versions résolues dans les lockfiles : les deux applications utilisent React/React DOM `19.3.1`; Admin résout Vite `8.3.4` et React Router DOM `7.18.4`, Restaurant Vite `8.3.5` et React Router DOM `7.18.5`.

### Mobile Flutter

Les deux applications déclarent Dart SDK `^3.13.7`, Flutter SDK, Flutter Test et `flutter_lints ^6.0.0`. L’environnement de documentation dispose de Flutter `3.47.9` et Dart `3.13.7`.

| Dépendance | Client | Livreur | Usage |
|---|---:|---:|---|
| Dio | `^5.7.0` | `^5.7.0` | Requêtes REST |
| Provider | `^6.1.2` | `^6.1.2` | État partagé |
| GoRouter | `^14.6.2` | `^14.6.2` | Routes et redirections |
| Shared Preferences | `^2.3.3` | `^2.3.3` | Persistance du token et du profil |
| Google Fonts | `^6.2.1` | `^6.2.1` | Typographie |
| Cached Network Image | `^3.4.1` | `^3.4.1` | Images réseau |
| Intl | `^0.19.0` | `^0.19.0` | Formats/localisation |
| Geolocator | — | `^13.0.1` | Localisation du livreur |
| Cupertino Icons | `^1.0.8` | `^1.0.8` | Icônes |

Les versions résolues principales dans les deux `pubspec.lock` sont Dio `5.11.1`, Provider `6.1.5+1`, GoRouter `14.8.1`, Shared Preferences `2.5.6`, Google Fonts `6.3.3` et Cached Network Image `3.4.1`. Geolocator résout `13.0.4` dans l’application livreur.

## 4. Contrats API REST

Toutes les routes sont préfixées par `/api`, sauf le health check indiqué. Les rôles indiqués sont ceux imposés par la route; certains contrôles de propriété métier supplémentaires sont mentionnés dans « Contrôles à corriger ». Les chemins `:id` et `:restaurantId` sont des paramètres.

| Groupe | Méthode et chemins | Accès |
|---|---|---|
| Santé | `GET /api/health` | Public |
| Authentification | `POST /api/auth/register`, `POST /api/auth/login` | Public |
|  | `GET /api/auth/me`, `PATCH /api/auth/me`, `GET /api/auth/check-role` | JWT |
| Restaurants | `GET /api/restaurants`, `GET /api/restaurants/:id` | Admin, exploitant, client |
|  | `POST /api/restaurants`, `PATCH /api/restaurants/:id/status`, `DELETE /api/restaurants/:id`, `POST /api/restaurants/:id/wallet/credit` | Admin |
|  | `PATCH /api/restaurants/:id`, `PATCH /api/restaurants/:id/profile` | Admin, exploitant; service contrôle la propriété exploitant |
|  | `GET /api/restaurants/:id/wallet` | Admin, exploitant |
| Menus | `GET /api/restaurants/:restaurantId/categories`, `GET /api/restaurants/:restaurantId/products` | Public |
|  | `POST /api/restaurants/:restaurantId/categories`, `PATCH /api/restaurants/:restaurantId/categories/:categoryId`, `DELETE /api/restaurants/:restaurantId/categories/:categoryId` | Admin, exploitant; propriété contrôlée par service |
|  | `POST /api/restaurants/:restaurantId/products`, `PATCH /api/restaurants/:restaurantId/products/:productId`, `DELETE /api/restaurants/:restaurantId/products/:productId`, `PATCH /api/restaurants/:restaurantId/products/:productId/availability` | Admin, exploitant; propriété contrôlée par service |
| Commandes | `POST /api/orders` | Client |
|  | `GET /api/orders`, `GET /api/orders/:id`, `PATCH /api/orders/:id/status` | JWT; filtrage par rôle métier variable |
|  | `PATCH /api/orders/:id/assign-livreur` | Admin, exploitant; le service impose actuellement l’appartenance au restaurant |
| Livraisons | `GET /api/deliveries/available`, `GET /api/deliveries/mine`, `POST /api/deliveries/:id/accept`, `PATCH /api/deliveries/:id/status`, `PATCH /api/deliveries/:id/position` | Livreur |
| Utilisateurs | `GET /api/users/livreurs-available` | Admin, exploitant |
|  | `PATCH /api/users/livreurs/me` | Livreur |
|  | `GET /api/users/livreurs`, `POST /api/users/livreurs`, `PATCH /api/users/livreurs/:id`, `DELETE /api/users/livreurs/:id`, `PATCH /api/users/:id/password` | Admin |
|  | `GET /api/users/clients`, `GET /api/users/clients/:id`, `PATCH /api/users/clients/:id/block`, `PATCH /api/users/clients/:id/unblock` | Admin |
| Statistiques | `GET /api/stats/dashboard`, `GET /api/stats/orders-per-day`, `GET /api/stats/revenue-per-month`, `GET /api/stats/customer-growth`, `GET /api/stats/top-restaurants`, `GET /api/stats/top-products`, `GET /api/stats/deliveries` | Admin, exploitant |
|  | `GET /api/stats/restaurants/:id`, `GET /api/stats/restaurants/:id/daily-sales`, `GET /api/stats/restaurants/:id/monthly-sales`, `GET /api/stats/restaurants/:id/status-breakdown`, `GET /api/stats/restaurants/:id/clients-count`, `GET /api/stats/restaurants/:id/clients`, `GET /api/stats/restaurants/:id/clients/:clientId`, `GET /api/stats/restaurants/:id/export` | Admin, exploitant |
| Paiements | `GET /api/payments`, `GET /api/payments/stats` | Admin |
| Notifications | `GET /api/notifications/mine`, `PATCH /api/notifications/read-all`, `PATCH /api/notifications/:id/read` | JWT |
|  | `GET /api/notifications`, `GET /api/notifications/recipients`, `POST /api/notifications` | Admin |
| Upload | `POST /api/upload` | Admin, exploitant; image unique, limite 5 Mo |
|  | `DELETE /api/upload/:filename` | Admin |
| Portefeuille | `POST /api/wallet/requests`, `GET /api/wallet/requests/mine` | Exploitant |
|  | `GET /api/wallet/requests`, `PATCH /api/wallet/requests/:id/approve`, `PATCH /api/wallet/requests/:id/reject` | Admin |
| Promotions | `GET /api/restaurants/:restaurantId/promotions`, `POST /api/restaurants/:restaurantId/promotions`, `PATCH /api/promotions/:promotionId`, `DELETE /api/promotions/:promotionId` | Admin, exploitant à la route; vérification service incohérente |
| Paramètres | `GET /api/settings/`, `GET /api/settings/commission`, `PATCH /api/settings/commission` | Admin |

**Verbes observés :** GET, POST, PATCH et DELETE. Aucun endpoint PUT n’a été repéré. Les contrôleurs répondent généralement avec `{ success, ... }`; les listes exposent parfois `items`, des objets nommés (`orders`, `restaurants`, etc.) et une pagination.

## 5. Modèle de données persistant

Les collections MongoDB dérivent des modèles Mongoose. Les références Mongoose utilisent des ObjectId; les champs de temps sont généralement gérés par `timestamps: true`.

| Modèle | Champs/attributs notables | Relations et contraintes observées |
|---|---|---|
| `User` | nom, email, mot de passe, rôle, téléphone, restaurant associé, actif, CIN, adresse, véhicule, disponibilité | email unique; rôle énuméré; mot de passe `select: false`, hash au `save`; rôles client/admin/exploitant/livreur |
| `Restaurant` | nom, email, téléphone, description, logo, adresse/coordonnées, statut, propriétaire, portefeuille, couverture, horaires, frais de livraison, cuisine | `ownerId` requis et indexé; statut enum; index texte nom/ville |
| `Category` | restaurant, nom, ordre, actif | index composé unique restaurant + nom |
| `Product` | restaurant, catégorie, nom, description, prix, image, disponibilité | références restaurant/catégorie; index texte nom/description |
| `Order` | numéro, client, restaurant, articles snapshot, sous-total, total, commission, adresse, notes, statut, paiement, historique, livraison | numéro unique; références client/restaurant/livraison; historique imbriqué |
| `Delivery` | commande, restaurant, client, livreur, statut, position, horodatages | commande unique; coordonnées de position; index sur identifiants/statut |
| `Wallet` | restaurant, solde | restaurant unique et sparse |
| `PointMovement` | portefeuille, restaurant, type, montant, raison, auteur, commande, note | types crédit/débit et motifs enum |
| `WalletRequest` | restaurant, montant, note, statut, auteur de revue, date de revue, raison de rejet | statuts pending/approved/rejected |
| `Promotion` | restaurant, nom, code, remise %, validité, actif, compteur, maximum d’usage | code unique par restaurant |
| `Notification` | destinataire utilisateur/rôle, lot, titre, message, auteur, lu/date | index destinataire/rôle |
| `PlatformSetting` | clé, taux de commission | clé unique; défaut métier 12 dans le service et le schéma |

### Relations conceptuelles

- `User` propriétaire — `Restaurant` : un propriétaire est référencé par `Restaurant.ownerId`; un champ `User.restaurantId` conserve aussi une association.
- `Restaurant` — `Category` — `Product` : relation de menu.
- `Restaurant` — `Wallet` — `PointMovement` : suivi du solde et de son historique.
- `User` client — `Order` — `Restaurant` : commande et snapshots de lignes de produits.
- `Order` — `Delivery` — `User` livreur : affectation et progression.
- `Restaurant` — `Promotion`.
- `WalletRequest` — `Restaurant`, avec revue par un `User` admin.
- `Notification` relie auteur et destinataire(s).

Les champs exacts sont ceux visibles dans les schémas ; aucune relation SQL, migration ou transaction globale n’a été repérée. Voir le diagramme [classes.mmd](./diagrammes/classes.mmd).

## 6. Règles métier codées

- L’inscription publique crée toujours un client.
- Pour créer une commande, le client doit avoir un téléphone d’au moins six caractères ; les produits doivent appartenir au restaurant, être disponibles et avoir une quantité positive.
- Le restaurant doit être actif et son portefeuille doit avoir un solde strictement positif pour accepter une commande.
- À l’acceptation, un point est débité et une livraison disponible est créée.
- Les transitions de commande et de livraison sont limitées par des listes de statuts définies côté service.
- Les changements de solde créent des mouvements et déclenchent une synchronisation de statut du restaurant.
- Une catégorie ne peut être supprimée tant qu’elle contient des produits.
- Une commande conserve le nom et le prix du produit au moment de sa création.
- Le taux de commission est modifiable entre 0 et 100 ; la valeur par défaut déclarée est 12.
- Les restaurants et livreurs ayant des commandes/livraisons actives ne peuvent pas être supprimés selon les garde-fous présents.

## 7. Authentification, transport et erreurs

- Authentification par JWT Bearer, signé avec un secret de configuration ; défaut de durée de token : 7 jours.
- Les clients Web stockent le token et l’objet utilisateur dans `localStorage`. Les clients mobiles stockent token et utilisateur dans `SharedPreferences`.
- La vérification backend recharge l’utilisateur à chaque requête protégée et refuse un compte désactivé.
- L’autorisation s’effectue par middleware `authorize`; plusieurs services ajoutent des contrôles de propriétaire.
- CORS s’appuie sur `CLIENT_URL` (liste séparée par des virgules), ou utilise une configuration permissive lorsque la variable n’est pas renseignée.
- Helmet est configuré, avec Content Security Policy désactivée et `crossOriginResourcePolicy: cross-origin`.
- Les erreurs sont centralisées et les erreurs Mongoose d’identifiant, unicité et validation sont converties. Certaines erreurs d’authentification renvoient un 401 générique.
- Le client mobile journalise en mode debug la méthode, la route, le code et un sous-ensemble des messages, sans afficher les tokens dans ces traces.

## 8. Intégrations et synchronisation

| Intégration | État constaté |
|---|---|
| MongoDB | Intégration applicative via Mongoose et URI d’environnement |
| API HTTP interne | Axios et Dio avec JSON, Bearer JWT |
| Images | Stockage disque local par Multer, exposition statique `/uploads` |
| Géolocalisation livreur | API native via Geolocator ; envoi HTTP périodique durant l’écran de détail |
| Paiement externe | Aucun SDK, fournisseur ou endpoint de paiement observé |
| Courriel/SMS/push | Aucun fournisseur ou envoi observé |
| Cartographie/navigation | Aucun SDK cartographique ou rendu de position observé |
| Hébergement/stockage distant | Aucun manifeste de déploiement ou stockage distant observé |

Les mises à jour d’état sont synchronisées par polling (commande client environ toutes les dix secondes; notifications Web toutes les trente secondes dans les en-têtes). Les erreurs de rafraîchissement du suivi client et d’envoi GPS sont absorbées dans certaines vues, sans notification persistante.

## 9. Configuration technique et déploiement

Variables dont le **nom** est utilisé par le code ou les clients (aucune valeur n’est reproduite) :

- Backend : `PORT`, `NODE_ENV`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL`.
- Frontends Web : `VITE_API_URL`.
- Flutter à la compilation : `API_HOST`, `API_PORT`, `API_ENV`.

Le backend écoute sur `0.0.0.0` et utilise le port 5000 par défaut. Les dashboards Vite disposent de scripts de développement et de build, mais aucune configuration de déploiement n’a été trouvée. **Cible d’hébergement, TLS, sauvegardes, restauration, observabilité et séparation des environnements : À confirmer.**

Documents complémentaires : [inventaire des routes API](./api_documentation.md), [modèle de données](./base_de_donnees.md), [sécurité](./securite.md) et [guide d’installation](./installation.md).

## 10. Anomalies techniques à corriger ou valider

| Constat | Preuve dans le code | Conséquence possible / suite |
|---|---|---|---|
| Vérification de rôle manquante sur `PATCH /orders/:id/status` | `src/routes/orderRoutes.js` n’impose que `protect`; `src/services/orderService.js` ne rejette pas explicitement les autres rôles | Ajouter une politique de rôle explicite et des tests de refus pour chaque rôle non autorisé |
| Portée restaurant non contrôlée dans certaines statistiques et lectures | `src/routes/statsRoutes.js` autorise l’exploitant aux routes globales; `src/services/statsService.js` ne filtre pas ces données et accepte les IDs détaillés sans propriétaire; `src/services/restaurantService.js` et `src/controllers/pointController.js` reçoivent un ID sans appelant | Vérifier propriétaire à chaque opération, isoler les agrégations et tester les accès inter-restaurants |
| Endpoint demandes « mine » piloté par `restaurantId` reçu | `src/controllers/walletController.js` lit `req.query.restaurantId`; `src/services/walletService.js` filtre uniquement sur cet identifiant | Dériver le restaurant du compte authentifié côté serveur |
| Contrats de rôle promotions incohérents | `src/routes/promotionRoutes.js` accepte admin/exploitant; `src/services/promotionService.js` exige le propriétaire pour les mutations et ne vérifie pas le propriétaire au listing | Harmoniser les droits et isoler la lecture par propriétaire |
| Affectation manuelle admin contradictoire | `src/routes/orderRoutes.js` accepte admin/exploitant; `src/services/orderService.js` impose que le restaurant soit celui de l’appelant | Définir le comportement attendu puis aligner le service |
| Annulation sans opérations compensatoires | `src/services/orderService.js` autorise des transitions d’annulation après débit/création de livraison sans remboursement/clôture | Définir et implémenter la compensation de points et de livraison |
| Synchronisation du statut restaurant surprenante | `src/services/pointService.js` préserve `blocked` et `rejected`, mais un changement de solde peut remplacer `paused` par `active` ou `pending` | Formaliser les transitions admin/automatiques et tester les modifications de portefeuille |
| Statut de paiement déclaré payé automatiquement à livraison | `src/services/deliveryService.js` affecte `paymentStatus: 'paid'`; `restoflow_client/lib/screens/cart/checkout_screen.dart` ne propose que du cash | Exiger un rapprochement/confirmation métier avant d’enregistrer le paiement comme payé |
| `paymentMethod` absent du schéma `Order` | `src/controllers/paymentController.js` lit/filtre ce champ; `src/models/Order.js` ne le déclare pas | Persistance et filtre par méthode non garantis sous le schéma strict Mongoose |
| Workflows multi-écritures non transactionnels | `src/services/orderService.js`, `walletService.js` et `pointService.js`; pas d’appel `startSession`/`withTransaction` repéré dans `src/` | Évaluer les transactions MongoDB ou des opérations idempotentes/compensatoires |
| Promotions et frais absents du prix de commande | `src/services/orderService.js` utilise le prix produit et fixe le total au sous-total; checkout sans application promo | Le checkout ne bénéficie pas des promotions et frais configurés |
| GPS collecté sans livraison temps réel au client | `src/services/deliveryService.js` écrit `currentPosition`; `restoflow_client/lib/screens/orders/order_tracking_screen.dart` ne lit que la commande | Définir un contrat de lecture/rafraîchissement si le suivi cartographique fait partie du besoin |
| Disponibilité livreur pas intégrée aux affectations | `src/models/User.js` déclare `isAvailable`; `src/services/deliveryService.js` et `src/services/orderService.js` ne le testent pas | Intégrer le statut de disponibilité et son invariant avec une livraison active |
| Middleware `attachRestaurant` sans usage repéré | `src/middleware/attachRestaurant.js` est exporté, aucune importation/appel trouvé dans `src/` | Supprimer ultérieurement ou l’intégrer après clarification; il n’apporte pas de protection actuellement |
| Tests insuffisants | `restoflow_client/test/widget_test.dart` et `restoflow_livreur/test/widget_test.dart` sont des assertions constantes; scripts backend sans test | Ajouter tests d’intégration et de permission avant validation fonctionnelle |

Ces éléments sont des résultats d’inspection statique. La priorité, les politiques attendues et la présence éventuelle de contrôles au niveau d’un reverse proxy sont **À confirmer**.
