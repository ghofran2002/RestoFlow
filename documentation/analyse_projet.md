# Analyse du projet RestoFlow

## 1. Périmètre et méthode

Cette analyse repose sur la lecture statique du dépôt présent dans l’espace de travail : applications React, applications Flutter, API Node.js/Express, modèles Mongoose et fichiers de dépendances. Les valeurs des fichiers `.env` n’ont pas été consultées ni reproduites.

Le dépôt contenait déjà des modifications locales au début de cette passe documentaire. Les constats décrivent donc **l’état courant du code**, et non nécessairement le dernier commit. Aucun fichier source n’a été modifié pendant cette passe.

L’analyse ne constitue pas une recette d’exécution : aucun serveur, aucune base MongoDB et aucune application mobile n’ont été démarrés. Les deux fichiers de tests Flutter sont des tests « smoke » de substitution qui ne vérifient pas de parcours métier. En conséquence, une fonctionnalité reliée dans le code est classée « implémentée mais à vérifier » et non « fonctionnelle » tant que son comportement d’exécution n’a pas été contrôlé.

Des artefacts d’architecture préexistants se trouvent sous `.github/modernize/rearchitecture/artifacts/`. Ils ont été considérés comme contexte, pas comme preuve d’exécution : notamment, leur résumé du modèle de données mentionne des sessions transactionnelles, alors qu’aucun appel de transaction Mongoose (`startSession`/`withTransaction`) n’a été trouvé dans les services inspectés. Les livrables présents ici reflètent les sources examinées.

## 2. Identité et objectif

**Nom identifié dans le dépôt :** RestoFlow.

**Objectif :** fournir une plateforme de gestion de restaurants et de commandes avec quatre interfaces adaptées à des profils différents :

- un tableau de bord d’administration de la plateforme ;
- un tableau de bord pour l’exploitant d’un restaurant ;
- une application mobile pour les clients ;
- une application mobile pour les livreurs.

Les quatre clients échangent avec un backend REST partagé. Celui-ci persiste les données dans MongoDB. Le parcours métier central va de la consultation d’un menu à la création d’une commande, sa préparation, son attribution à un livreur et son passage aux états de livraison.

## 3. Type et structure générale

Le dépôt est un **monorepo applicatif multi-clients**, sans gestionnaire de monorepo commun observé. Chaque sous-projet dispose de ses propres dépendances et commandes de lancement.

| Sous-projet | Type et langage | Organisation observée | Fichiers source / lignes |
|---|---|---|---:|
| `restoflow-backend/` | API serveur JavaScript / Node.js | `src/config`, `controllers`, `middleware`, `models`, `routes`, `services`, `utils` | 60 fichiers JS / 4 882 lignes sous `src/` |
| `admin-dashboard/` | SPA React en JavaScript/JSX | `src/api`, `components`, `context`, `pages` | 39 fichiers JS/JSX / 3 799 lignes sous `src/` |
| `restaurant-dashboard/` | SPA React en JavaScript/JSX | `src/api`, `components`, `context`, `hooks`, `pages` | 37 fichiers JS/JSX / 3 967 lignes sous `src/` |
| `restoflow_client/` | Application Flutter / Dart | `lib/api`, `models`, `providers`, `screens`, `theme`, `utils`, `widgets` | 29 fichiers Dart / 4 660 lignes sous `lib/` |
| `restoflow_livreur/` | Application Flutter / Dart | `lib/api`, `models`, `providers`, `screens`, `theme`, `utils` | 15 fichiers Dart / 2 839 lignes sous `lib/` |

Les fichiers et lignes ont été comptés dans les répertoires indiqués le 29 novembre 2026; les lignes sont des lignes de fichiers, pas des lignes logiques ni un indicateur de couverture. Les dossiers de compilation et dépendances ne sont pas inclus.

### Entrées et configuration

- Backend : `restoflow-backend/server.js` charge l’environnement, connecte MongoDB puis démarre Express ; `restoflow-backend/src/app.js` configure les middlewares, le contrôle de santé et les routes.
- Frontends Web : `index.html` charge `src/main.jsx`, qui installe React, React Router et le contexte d’authentification.
- Apps mobiles : `lib/main.dart` initialise le client API, les fournisseurs d’état et le routeur GoRouter.
- Dépendances : `package.json` et `package-lock.json` pour chaque app Node ; `pubspec.yaml` et `pubspec.lock` pour chaque app Flutter.
- Configuration Web : Vite, Tailwind CSS et PostCSS sont déclarés dans les projets Web.
- Aucun fichier Docker, manifeste Kubernetes, pipeline CI/CD ou configuration d’hébergement n’a été identifié dans les fichiers suivis. **Hébergement et déploiement : À confirmer.**

## 4. Architecture et responsabilités

### Backend

Le backend suit une séparation par responsabilités :

| Couche | Responsabilité |
|---|---|
| `routes/` | Déclaration des chemins HTTP, méthodes, validations et contrôle d’accès par route |
| `controllers/` | Adaptation HTTP : lecture des paramètres, appel aux services, construction des réponses JSON/CSV |
| `services/` | Règles métier, contrôle de propriété, accès aux modèles et orchestration |
| `models/` | Schémas et relations Mongoose représentant les collections MongoDB |
| `middleware/` | Authentification JWT, rôles, validation, erreurs, upload |
| `config/` et `utils/` | Connexion MongoDB, constantes métier et gestion des JWT |

### Interfaces Web et mobiles

- Les tableaux de bord React séparent les pages, composants partagés, contexte d’authentification et modules API Axios.
- Les applications Flutter séparent écrans, modèles Dart, appels Dio et état local Provider. Le client dispose d’un `CartProvider`; les deux apps ont un `AuthProvider`.
- Le client mobile présente les restaurants, menus, panier, commande, historique, suivi d’état, profil et notifications.
- Le livreur consulte les missions disponibles et ses missions, accepte une livraison, signale les statuts et envoie sa position pendant l’écran de détail.

## 5. Acteurs et interfaces

| Acteur | Rôle backend | Interface prévue | Droits métier observés |
|---|---|---|---|
| Administrateur de plateforme | `admin` | Admin Dashboard | Administration globale : restaurants, comptes livreurs et clients, commandes, points, paiements/statistiques, demandes de recharge, notifications et commission |
| Exploitant de restaurant | `restaurant_admin` | Restaurant Dashboard | Gestion du restaurant associé, menu, commandes, clients liés, profil, portefeuille, promotions et notifications |
| Client | `client` | App Flutter Client | Inscription/connexion, consultation, commande, suivi, historique, profil et notifications |
| Livreur | `livreur` | App Flutter Livreur | Connexion, profil et disponibilité, consultation/acceptation de missions, progression et position GPS |

Le backend définit les quatre rôles. La création publique force le rôle `client`; le tableau de bord admin crée les livreurs et la création d’un restaurant peut créer un compte exploitant. L’attribution des rôles et des propriétaires initiaux en dehors de ces parcours est **À confirmer**.

## 6. Parcours et fonctionnalités repérés

### Administration

- Tableau de bord et graphiques globaux.
- Consultation et gestion des restaurants : création, changement d’état, modification, suppression sous conditions et crédit de points.
- Gestion des comptes clients : liste, détail, blocage et déblocage.
- Gestion des livreurs : création, modification, suppression et réinitialisation de mot de passe.
- Consultation des commandes, opérations de points et paiements.
- Notifications par rôle et traitement des demandes de recharge.
- Modification du taux de commission.

### Exploitant de restaurant

- Tableau de bord et statistiques de ventes.
- Gestion CRUD des catégories et produits ; activation/désactivation de disponibilité.
- Consultation et progression des commandes ; affectation manuelle d’un livreur.
- Consultation des clients ayant commandé au restaurant et de leur historique.
- Profil public, horaires, images et informations du restaurant.
- Consultation du portefeuille et demande de recharge.
- Gestion CRUD des promotions et de leur activation.
- Consultation et acquittement des notifications.

### Client

- Inscription et connexion ; le backend impose le rôle client à l’inscription publique.
- Consultation et recherche de restaurants et de menus.
- Panier mono-restaurant, ajustement des quantités, saisie de l’adresse et création d’une commande.
- Le téléphone du compte est requis pour commander.
- Historique et affichage d’une chronologie de statut.
- Profil et notifications.
- Le checkout n’expose que le paiement à la livraison (`cod`).

### Livreur

- Connexion depuis un compte créé côté administration.
- Consultation de livraisons disponibles et de ses livraisons.
- Acceptation d’une livraison ; la prise de mission est atomique au niveau de la mise à jour MongoDB filtrée par statut disponible.
- Progression `accepted` → `picked_up` → `delivered`.
- Envoi périodique de coordonnées GPS pendant l’écran de détail, toutes les 15 secondes.
- Consultation et modification du profil, véhicule, adresse et disponibilité.

## 7. API REST et communication

L’API expose des routes sous `/api`, en JSON pour les échanges métiers et en CSV pour l’export des ventes. Les interfaces Web utilisent Axios ; les applications Flutter utilisent Dio. Les tokens sont transmis comme `Authorization: Bearer …`.

Le catalogue des routes, avec les méthodes et les rôles, figure dans [architecture.md](./architecture.md). Points techniques notables :

- Les listes de restaurants et de produits peuvent être consultées sans authentification côté routes de menus ; les routes de restaurant principal sont authentifiées.
- Les commandes, livraisons, statistiques, portefeuille, notifications, utilisateurs, paramètres et uploads sont protégés par JWT et par rôle selon les routes.
- Il n’y a pas de WebSocket/SSE identifié. Le suivi client recharge l’état d’une commande par requêtes périodiques ; le tableau de bord Web recharge les notifications périodiquement.
- Une position GPS est écrite sur une livraison, mais aucun endpoint client de lecture de cette position ni affichage cartographique client n’a été identifié.
- Les notifications persistées sont des notifications internes à l’application. Aucun fournisseur de push, SMS ou courriel n’a été identifié.

## 8. Données et relations

MongoDB est accédé au moyen de Mongoose. Douze modèles sont déclarés dans `restoflow-backend/src/models/` :

`User`, `Restaurant`, `Category`, `Product`, `Order`, `Delivery`, `Wallet`, `PointMovement`, `WalletRequest`, `Promotion`, `Notification` et `PlatformSetting`.

Les principaux liens sont les suivants :

- un restaurant référence un propriétaire `User` et un portefeuille ;
- un restaurant possède des catégories, des produits et des promotions ;
- un produit référence sa catégorie et son restaurant ;
- une commande référence un client et un restaurant, contient des lignes avec instantané du nom et du prix, et peut référencer une livraison ;
- une livraison unique référence une commande, un restaurant, un client et éventuellement un livreur ;
- un portefeuille regroupe des mouvements de points ; les demandes de recharge sont persistées séparément ;
- les notifications référencent destinataire et auteur ;
- les paramètres de plateforme contiennent un taux de commission.

MongoDB ne matérialise pas de contraintes de clé étrangère SQL. Les champs `User.restaurantId` / `Restaurant.ownerId` et `Restaurant.walletId` / `Wallet.restaurantId` expriment des liens redondants dont la synchronisation est applicative. Le détail des champs et index est dans [architecture.md](./architecture.md).

Un modèle `Payment` distinct n’existe pas : les éléments de paiement apparaissent dans le modèle `Order` et dans des agrégations de rapports.

## 9. Authentification, sécurité et gestion des erreurs

### Contrôles constatés

- Mot de passe haché par `bcryptjs`, avec un coût de 10 dans le hook Mongoose.
- JWT signé et vérifié par `jsonwebtoken`, avec une durée issue de configuration et un défaut de sept jours.
- Middleware `protect` recharge le compte et refuse les comptes absents ou inactifs.
- Middleware `authorize` contrôle le rôle ; validations `express-validator` sur plusieurs entrées.
- `helmet`, CORS configurable, limite de taille d’upload de 5 Mo et filtre déclaratif sur le type MIME image.
- Un gestionnaire d’erreurs centralise les erreurs Mongoose usuelles et ne renvoie la pile qu’en dehors du mode production.
- Les clients Web conservent le JWT dans `localStorage`; les clients mobiles utilisent `SharedPreferences`.

### Anomalies et risques à examiner

1. **Contrôle de rôle insuffisant sur la mise à jour d’état d’une commande :** la route est authentifiée mais n’impose pas de rôle. Le service traite explicitement client et exploitant, mais ne refuse pas les autres rôles avant de poursuivre les transitions. C’est à corriger et à couvrir par des tests d’autorisation.
2. **Contrôle de propriété incomplet sur plusieurs ressources :** les routes statistiques globales et détaillées acceptent `restaurant_admin`; les statistiques globales ne sont pas filtrées par restaurant et les services détaillés ne vérifient pas la propriété de l’identifiant fourni. Les lectures `GET /api/restaurants/:id` et du portefeuille prennent aussi l’identifiant sans transmettre l’utilisateur à la couche de service; la lecture directe d’un restaurant ne réapplique donc pas le filtre de statut utilisé dans la liste client.
3. **Demandes de recharge :** la route « mes demandes » accepte un identifiant de restaurant en paramètre et le service le requête sans vérifier le propriétaire.
4. **Promotions :** les routes acceptent les rôles admin et exploitant, tandis que le service de création/modification/suppression exige que l’appelant soit propriétaire. Le listing ne réalise pas ce contrôle. Les permissions déclarées et le service ne sont donc pas alignés.
5. **Affectation de livreur :** la route accepte admin et exploitant, mais le service impose la propriété du restaurant sans exception admin.
6. **Annulation après acceptation :** certaines transitions autorisent l’annulation après consommation de points et création d’une livraison ; le chemin d’annulation ne rembourse pas les points et ne clôture pas la livraison.
7. **Paiement :** l’app client transmet le paiement comptant, mais le schéma `Order` ne déclare pas de champ `paymentMethod`. Le service de livraison marque le paiement `paid` au moment de la livraison sans preuve de confirmation externe. Le traitement est donc un suivi simplifié, pas une intégration de paiement.
8. **Workflows multi-écritures :** débit/crédit de portefeuille, mouvement, commande, livraison et demande sont persistés par opérations distinctes ; aucune transaction MongoDB n’a été repérée. Une panne intermédiaire peut laisser des états partiels.
9. **Transport et stockage :** les clients mobiles construisent par défaut des URL HTTP ; les tokens Web sont dans `localStorage`. TLS en production et mesures complémentaires de protection du stockage sont **À confirmer**.
10. **Autres contrôles :** aucun limiteur de débit ni mécanisme de révocation/renouvellement de JWT n’a été repéré. La configuration CORS est permissive si `CLIENT_URL` n’est pas défini. L’upload est servi publiquement sous `/uploads`; validation de contenu au-delà du type déclaré et stratégie de conservation sont **À confirmer**.

Ces constats sont des observations statiques destinées à l’évaluation et à la correction ; aucune procédure d’exploitation n’est détaillée ici.

## 10. Fonctionnalités partielles, absentes ou à confirmer

Les écarts les plus visibles entre l’interface et le traitement métier sont :

- Promotions gérées depuis le tableau de bord mais absentes du flux de commande et du calcul des prix.
- Frais de livraison configurables dans le profil du restaurant mais exclus du total de commande (le code fixe `totalAmount` au sous-total).
- Paiement réel absent ; le paiement comptant est affiché et l’état payé est affecté automatiquement lors de la livraison.
- GPS transmis par le livreur mais pas restitué au client en temps réel ni affiché sur une carte.
- Disponibilité du livreur enregistrée dans le profil ; les services d’acceptation et d’affectation ne semblent pas la consulter.
- Aucun parcours autonome de récupération/réinitialisation de mot de passe pour l’utilisateur ; une route admin existe.
- Un helper `UserApi.updateProfile` dans l’app client ne fait qu’une lecture de profil, mais l’écran de profil utilise le `AuthProvider` et sa route PATCH distincte. Ce helper est un stub non utilisé dans le parcours observé.
- Le contrôle des rôles et de propriété présente les incohérences détaillées ci-dessus.
- Les tests mobiles sont des placeholders ; aucun test d’intégration backend ou test automatisé de bout en bout n’a été repéré.
- Le déploiement, les sauvegardes, la supervision, les migrations de schéma et les environnements sont **À confirmer**.

Le tableau détaillé des états, avec distinction entre implémentation reliée, implémentation partielle et absence de preuve, est dans [fonctionnalites.md](./fonctionnalites.md).

## 11. Diagrammes

Les diagrammes Mermaid produits à partir des modèles et parcours observés sont disponibles dans `documentation/diagrammes/` :

- cas d’utilisation ;
- classes métier ;
- séquence de création/acceptation d’une commande ;
- séquence de livraison et mise à jour GPS ;
- activité de traitement d’une commande.

Ils décrivent l’implémentation observée, sauf les éléments explicitement étiquetés comme absents ou à confirmer.
