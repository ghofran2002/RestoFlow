# 🍽️ RestoFlow — Plateforme de gestion de restaurants et livraison

> **Projet :** — Développement de systèmes informatiques
> 
> **Réalisé par :** Ghofran Mejaouel
> 
> **Année :** 2026-2027

---

## 📋 Table des matières

- [Présentation](#-présentation)
- [Architecture](#-architecture)
- [Technologies](#-technologies)
- [Structure du projet](#-structure-du-projet)
- [Installation](#-installation)
- [Comptes de démonstration](#-comptes-de-démonstration)
- [Fonctionnalités](#-fonctionnalités)
- [API Endpoints](#-api-endpoints)
- [Base de données](#-base-de-données)
- [Sécurité](#-sécurité)
- [Captures d'écran](#-captures-décran)
- [Auteur](#-auteur)

---

## 🎯 Présentation

**RestoFlow** est une plateforme numérique complète dédiée à la gestion de restaurants et à la livraison de commandes. Elle centralise les opérations dans un écosystème multi-applications :

- **🖥️ Admin Dashboard** — Supervision globale de la plateforme
- **🍽️ Restaurant Dashboard** — Gestion d'un établissement
- **📱 Client App** — Commande et suivi de livraison
- **🛵 Livreur App** — Gestion des livraisons avec GPS

### 🎯 Objectifs

- ✅ Gestion centralisée des restaurants
- ✅ Système de points pour contrôler l'accès
- ✅ Commande en ligne avec suivi temps réel
- ✅ Affectation et suivi des livraisons
- ✅ Authentification sécurisée avec rôles

---

## 🏗️ Architecture
┌──────────────────────────────────────────────────────────┐
│ 4 APPLICATIONS                                           │
│                                                          │
│ ┌────────────┐ ┌────────────┐ ┌────────────┐             │
│ │ Admin      │ │ Restaurant │ │ Client     │             │
│ │ React      │ │ React      │ │ Flutter    │             │
│ │ :5173      │ │ :5174      │ │ Android    │             │
│ └────────────┘ └────────────┘ └────────────┘             │
│                                                          │
│ ┌────────────┐                                           │
│ │ Livreur    │                                           │
│ │ Flutter    │                                           │
│ │ Android    │                                           │
│ └────────────┘                                           │
└──────────────┬───────────────────────────────────────────┘
│
│ HTTP/HTTPS + JWT
▼
┌──────────────────────────────────────────────────────────┐
│ BACKEND API (Node.js/Express)                            │
│ localhost:5000                                           │
└──────────────┬───────────────────────────────────────────┘
│
│ Mongoose
▼
┌──────────────────────────────────────────────────────────┐
│ MongoDB (restoflow)                                      │
└──────────────────────────────────────────────────────────┘


## 🛠️ Technologies

### Backend
| Technologie       | Version | Usage                 |
|-------------------|---------|-----------------------|
| Node.js           | 20.x    | Runtime JavaScript    |
| Express           | 4.x     | Framework web         |
| MongoDB           | 7.x     | Base de données NoSQL |
| Mongoose          | 9.x     | ODM MongoDB           |
| JWT               | 9.x     | Authentification      |
| bcryptjs          | 2.x     | Hash mots de passe    |
| Multer            | 1.x     | Upload fichiers       |
| express-validator | 7.x     | Validation            |

### Frontend Web
| Technologie   | Version | Usage           |
|---------------|---------|-----------------|
| React         | 18.x    | Bibliothèque UI |
| Vite          | 6.x     | Build tool      |
| Tailwind CSS  | 3.4     | Framework CSS   |
| React Router  | 6.x     | Navigation      |
| Axios         | 1.x     | HTTP client     |
| Recharts      | 2.x     | Graphiques      |
| Framer Motion | 11.x    | Animations      |
| Lucide React  | 0.400   | Icônes          |

### Mobile
| Technologie          | Version | Usage            |
|----------------------|---------|------------------|
| Flutter              | 3.47    | Framework mobile |
| Dart                 | 3.x     | Langage          |
| Dio                  | 5.x     | HTTP client      |
| Provider             | 6.x     | State management |
| GoRouter             | 14.x    | Navigation       |
| Geolocator           | 13.x    | GPS              |
| Cached Network Image | 3.x     | Images cache     |
| Google Fonts         | 6.x     | Typographie      |

---

## 📁 Structure du projet
globo/
│
├── restoflow-backend/ # 🔧 Backend Node.js
│ ├── src/
│ │ ├── config/ # Configuration (DB)
│ │ ├── controllers/ # Contrôleurs HTTP
│ │ ├── middleware/ # Auth, RBAC, validation
│ │ ├── models/ # Modèles Mongoose
│ │ ├── routes/ # Routes API
│ │ ├── services/ # Logique métier
│ │ └── utils/ # Helpers
│ ├── uploads/ # Images uploadées
│ ├── .env # Variables d'environnement
│ ├── package.json
│ └── server.js
│
├── admin-dashboard/ # 🖥️ Dashboard Admin (React)
│ ├── src/
│ │ ├── api/ # Clients API
│ │ ├── components/ # Composants réutilisables
│ │ ├── context/ # Contextes React
│ │ ├── pages/ # Pages (10)
│ │ └── theme/ # Configuration Tailwind
│ └── package.json
│
├── restaurant-dashboard/ # 🍽️ Dashboard Restaurant (React)
│ ├── src/
│ │ ├── api/
│ │ ├── components/
│ │ ├── context/
│ │ ├── pages/ # Pages (9)
│ │ └── theme/
│ └── package.json
│
├── restoflow_client/ # 📱 App Client (Flutter)
│ ├── lib/
│ │ ├── api/ # Clients API
│ │ ├── models/ # Modèles
│ │ ├── providers/ # State management
│ │ ├── screens/ # Écrans
│ │ ├── theme/ # Thème premium
│ │ └── utils/ # Helpers
│ └── pubspec.yaml
│
├── restoflow_livreur/ # 🛵 App Livreur (Flutter)
│ ├── lib/
│ │ ├── api/
│ │ ├── models/
│ │ ├── providers/
│ │ ├── screens/
│ │ ├── theme/
│ │ └── utils/
│ └── pubspec.yaml
│
└── README.md 



## 🚀 Installation

### Prérequis

- **Node.js** 18+ ([télécharger](https://nodejs.org))
- **MongoDB** 6+ ([télécharger](https://www.mongodb.com/try/download/community))
- **Flutter** 3.47+ ([télécharger](https://flutter.dev))
- **Git**

### 1️⃣ Backend API

```bash
# 1. Clone le projet
git clone https://github.com/ton-repo/restoflow.git
cd restoflow/restoflow-backend

# 2. Installer les dépendances
npm install

# 3. Créer le fichier .env
copy .env.example .env
# Éditer .env avec tes valeurs :
# PORT=5000
# NODE_ENV=development
# MONGO_URI=mongodb://127.0.0.1:27017/restoflow
# JWT_SECRET=ta_clé_secrète_très_longue
# JWT_EXPIRES_IN=7d
# CLIENT_URL=http://localhost:5173,http://localhost:5174

# 4. Lancer MongoDB (si local)
# Windows : il tourne en service
# Mac/Linux : mongod --dbpath /path/to/data

# 5. Lancer le serveur
npm run dev
✅ API disponible sur : http://localhost:5000
🧪 Health check : http://localhost:5000/api/health

2️⃣ Admin Dashboard
bash
cd admin-dashboard
npm install
npm run dev
✅ Disponible sur : http://localhost:5173

3️⃣ Restaurant Dashboard
bash
cd restaurant-dashboard
npm install
npm run dev
✅ Disponible sur : http://localhost:5174

4️⃣ App Client (Flutter)
bash
cd restoflow_client
flutter pub get
flutter run -d emulator-5554
5️⃣ App Livreur (Flutter)
bash
cd restoflow_livreur
flutter pub get
flutter run -d emulator-5554
⚠️ Note émulateur : L'émulateur Android doit être lancé avant. Utilise flutter devices pour vérifier.

👥 Comptes de démonstration
🖥️ Admin Dashboard (http://localhost:5173)
Rôle	Email	Mot de passe
Super Admin	ghofran@restoflow.com	123456
🍽️ Restaurant Dashboard (http://localhost:5174)
Restaurant	Email	Mot de passe
Chez Ali	owner.chezali@restoflow.com	owner1234
Le Gourmet	marc.legourmet@restoflow.com	owner1234
Pizzeria Napoli	giovanni.napoli@restoflow.com	owner1234
Le Riad	salma.leriad@restoflow.com	owner1234
Sushi Zen	kenji.sushizen@restoflow.com	owner1234
Burger House	yassine.burger@restoflow.com	owner1234
📱 App Client (Flutter)
Email	Mot de passe
amine.client@restoflow.com	client123
fatma.client@restoflow.com	client123
amine.client@restoflow.com	client123
🛵 App Livreur (Flutter)
Email	Mot de passe
sami.livreur@restoflow.com	123456
ahmed.livreur@restoflow.com	123456
mohamed.livreur@restoflow.com	123456
✨ Fonctionnalités
🖥️ Admin Dashboard
✅ Dashboard : KPIs globaux + graphiques temps réel

✅ Analytics : 6 graphiques interactifs (commandes, revenus, croissance, top restaurants, top produits)

✅ Restaurants : CRUD complet + statuts + crédit points + suppression

✅ Clients : liste + blocage/déblocage + historique

✅ Livreurs : CRUD + CIN + véhicule + disponibilité

✅ Commandes : liste + filtres + détails + statuts

✅ Points : wallet global + crédit + historique

✅ Paiements : liste + KPIs par méthode

✅ Notifications : envoi par rôle + historique

✅ Demandes recharge : validation des demandes

🍽️ Restaurant Dashboard
✅ Dashboard : KPIs restaurant + graphiques

✅ Menu : catégories + produits (CRUD + disponibilité)

✅ Commandes : liste + filtres + détails + changement statut + affectation livreur

✅ Clients : liste + historique

✅ Profil : édition + upload logo/couverture

✅ Wallet : solde + demande recharge

✅ Promotions : CRUD + activation

✅ Notifications : liste

📱 Client App (Flutter)
✅ Login/Register avec animation

✅ Home : liste restaurants + recherche

✅ Restaurant detail : menu + catégories + images

✅ Panier : ajout/suppression + checkout

✅ Checkout : adresse + téléphone obligatoire

✅ Suivi commande : timeline + statuts

✅ Mes commandes : historique

✅ Profil : édition + logout

✅ Notifications : badge + liste

🛵 Livreur App (Flutter)
✅ Login sécurisé

✅ Home : 3 onglets (Dispo / En cours / Livrées)

✅ Détail livraison : client + adresse + articles

✅ Actions : "Récupéré" + "Livré"

✅ GPS : partage position toutes les 15s

✅ Profil : édition + statistiques

✅ Statistiques : gains + livraisons

🔌 API Endpoints
Authentification
Méthode	Endpoint	Description
POST	/api/auth/register	Inscription
POST	/api/auth/login	Connexion
GET	/api/auth/me	Profil actuel
GET	/api/auth/check-role	Vérifier rôle
PATCH	/api/auth/me	Modifier profil
Restaurants
Méthode	Endpoint	Description
GET	/api/restaurants	Liste (filtrée par rôle)
POST	/api/restaurants	Créer (admin)
GET	/api/restaurants/:id	Détails
PATCH	/api/restaurants/:id	Modifier
PATCH	/api/restaurants/:id/profile	Modifier profil (owner)
PATCH	/api/restaurants/:id/status	Changer statut (admin)
DELETE	/api/restaurants/:id	Supprimer (admin)
GET	/api/restaurants/:id/wallet	Wallet
POST	/api/restaurants/:id/wallet/credit	Créditer points (admin)
Menus
Méthode	Endpoint	Description
GET	/api/restaurants/:id/categories	Liste catégories
POST	/api/restaurants/:id/categories	Créer catégorie
PATCH	/api/restaurants/:id/categories/:catId	Modifier
DELETE	/api/restaurants/:id/categories/:catId	Supprimer
GET	/api/restaurants/:id/products	Liste produits
POST	/api/restaurants/:id/products	Créer produit
PATCH	/api/restaurants/:id/products/:prodId	Modifier
DELETE	/api/restaurants/:id/products/:prodId	Supprimer
PATCH	/api/restaurants/:id/products/:prodId/availability	Toggle dispo
Commandes
Méthode	Endpoint	Description
POST	/api/orders	Créer commande (client)
GET	/api/orders	Liste (filtrée)
GET	/api/orders/:id	Détails
PATCH	/api/orders/:id/status	Changer statut
PATCH	/api/orders/:id/assign-livreur	Affecter livreur
Livraisons
Méthode	Endpoint	Description
GET	/api/deliveries/available	Disponibles (livreur)
GET	/api/deliveries/mine	Mes livraisons (livreur)
POST	/api/deliveries/:id/accept	Accepter
PATCH	/api/deliveries/:id/status	Changer statut
PATCH	/api/deliveries/:id/position	Partager GPS
Statistiques
Méthode	Endpoint	Description
GET	/api/stats/dashboard	KPIs admin
GET	/api/stats/orders-per-day	Commandes/jour
GET	/api/stats/revenue-per-month	Revenus/mois
GET	/api/stats/top-restaurants	Top restaurants
GET	/api/stats/top-products	Top produits
GET	/api/stats/restaurants/:id	Stats restaurant
GET	/api/stats/restaurants/:id/daily-sales	Ventes/jour
GET	/api/stats/restaurants/:id/export	Export CSV
Autres
Méthode	Endpoint	Description
GET	/api/users/livreurs	Liste livreurs (admin)
GET	/api/users/livreurs-available	Livreurs dispo
POST	/api/users/livreurs	Créer livreur
PATCH	/api/users/livreurs/:id	Modifier
DELETE	/api/users/livreurs/:id	Supprimer
GET	/api/users/clients	Liste clients
PATCH	/api/users/clients/:id/block	Bloquer
PATCH	/api/users/clients/:id/unblock	Débloquer
GET	/api/payments	Liste paiements
GET	/api/payments/stats	KPIs paiements
POST	/api/notifications	Envoyer notification
GET	/api/notifications/mine	Mes notifications
GET	/api/wallet/requests	Demandes recharge
PATCH	/api/wallet/requests/:id/approve	Approuver
PATCH	/api/wallet/requests/:id/reject	Rejeter
POST	/api/upload	Upload image
🗄️ Base de données
Collections MongoDB
Collection	Description
users	Utilisateurs (4 rôles)
restaurants	Restaurants
categories	Catégories menu
products	Produits menu
orders	Commandes
deliveries	Livraisons
wallets	Portefeuilles points
pointmovements	Mouvements de points
promotions	Promotions
notifications	Notifications
payments	Paiements
Modèle Entité-Relation
text
User (1) ──── owns ──── (0..1) Restaurant
Restaurant (1) ──── has ──── (*) Category
Category (1) ──── has ──── (*) Product
Restaurant (1) ──── has ──── (1) Wallet
Wallet (1) ──── tracks ──── (*) PointMovement
Client (1) ──── places ──── (*) Order
Order (1) ──── has ──── (1) Delivery
Delivery (*) ──── assigned to ──── (1) Livreur
Order (1) ──── has ──── (0..1) Payment
Seeder la base
Via mongosh :

javascript
use restoflow

// Voir les collections
db.getCollectionNames()

// Compter les documents
db.users.countDocuments()
db.restaurants.countDocuments()
db.orders.countDocuments()
🔒 Sécurité
Authentification
✅ bcrypt pour hasher les mots de passe (rounds: 10)

✅ JWT avec expiration 7 jours

✅ Tokens stockés dans localStorage (web) / SharedPreferences (mobile)

Autorisation
✅ RBAC (Role-Based Access Control) sur chaque endpoint

✅ Middleware protect : vérifie JWT

✅ Middleware authorize : vérifie rôle

✅ Middleware attachRestaurant : filtre par restaurant

Bonnes pratiques
✅ Helmet : headers de sécurité

✅ CORS : origines whitelistées

✅ Validation : express-validator sur tous les inputs

✅ Error handler : pas de stack trace en production

✅ Secrets : variables d'environnement (.env)

Règles métier sensibles
Règle	Implémentation
RG-01	RBAC serveur
RG-02	Statut restaurant vérifié
RG-04	Auto-sync statut/points
RG-07	Transitions validées
RG-10	Audit trail (PointMovement, statusHistory)
📸 Captures d'écran
🖥️ Admin Dashboard
https://docs/screenshots/admin-dashboard.png
Dashboard avec KPIs, graphiques et analytics

https://docs/screenshots/admin-restaurants.png
Gestion des restaurants avec cards premium

https://docs/screenshots/admin-livreurs.png
Gestion des livreurs avec CIN et véhicule

🍽️ Restaurant Dashboard
https://docs/screenshots/resto-dashboard.png
Vue d'ensemble du restaurant

https://docs/screenshots/resto-menu.png
Gestion du menu avec catégories

📱 Client App (Flutter)
https://docs/screenshots/client-home.png
Liste des restaurants avec design premium

https://docs/screenshots/client-menu.png
Menu du restaurant avec catégories

https://docs/screenshots/client-cart.png
Panier et checkout

🛵 Livreur App (Flutter)
https://docs/screenshots/livreur-home.png
Livraisons disponibles

https://docs/screenshots/livreur-detail.png
Détails avec actions

🧪 Tests
Tests manuels
bash
# Backend health
curl http://localhost:5000/api/health

# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@test.com","password":"123456"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"123456"}'
Tests API avec Postman
Une collection Postman est disponible dans docs/postman/RestoFlow.postman_collection.json.

📊 Statistiques du projet
Métrique	Valeur
Fichiers backend	~30
Fichiers React	~40
Fichiers Flutter	~50
Endpoints API	40+
Modèles MongoDB	11
Pages web	19
Écrans Flutter	15+
Lignes de code	~15 000
Collections MongoDB	11
🤝 Contribution
Ce projet a été réalisé dans le cadre d'un Projet de Fin d'Études.

Pour contribuer :

Fork le projet

Créer une branche (git checkout -b feature/AmazingFeature)

Commit (git commit -m 'Add AmazingFeature')

Push (git push origin feature/AmazingFeature)

Ouvrir une Pull Request

📄 Licence
Projet académique — Tous droits réservés.

👩‍💻 Auteur
Ghofran Mejaouel

📧 Email : [ton-email@example.com]

💼 LinkedIn : [ton-linkedin]

🎓 Établissement : [Ton établissement]

📅 Année : 2026-2027

🙏 Remerciements
Encadrant académique : [Nom]

Établissement : [Nom de l'établissement]

Communauté open source : Pour les frameworks et librairies utilisés

<div align="center">
⭐ Si ce projet t'a aidé, n'hésite pas à lui donner une étoile ! ⭐

RestoFlow — Simplifiez la gestion de votre restaurant 🍽️

</div> ```
📁 Structure à créer pour le README
text
globo/
├── README.md                    # ← Le fichier ci-dessus
├── docs/
│   ├── screenshots/             # ← Captures d'écran
│   │   ├── admin-dashboard.png
│   │   ├── admin-restaurants.png
│   │   ├── admin-livreurs.png
│   │   ├── resto-dashboard.png
│   │   ├── resto-menu.png
│   │   ├── client-home.png
│   │   ├── client-menu.png
│   │   ├── client-cart.png
│   │   ├── livreur-home.png
│   │   └── livreur-detail.png
│   ├── cahier-des-charges.pdf
│   ├── diagrammes-uml/
│   └── postman/
│       └── RestoFlow.postman_collection.json
Commande pour créer la structure :
