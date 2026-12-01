# Architecture de la base de données

## 1. Système de persistance

Le backend utilise MongoDB au moyen de Mongoose. Douze modèles sont déclarés sous `restoflow-backend/src/models/`. Le nom de la base, sa version serveur et les paramètres réels de connexion en environnement ne sont pas vérifiés; la configuration utilise `MONGO_URI`, dont seule la valeur d’exemple est documentée.

| Aspect | Constat |
|---|---|
| Stockage | MongoDB, documents BSON |
| ODM | Mongoose |
| Collections | Une collection par modèle selon la convention Mongoose |
| Identifiants | ObjectId Mongoose |
| Relations | Références ObjectId et sous-documents; pas de clés étrangères SQL |
| Horodatage | Plusieurs schémas activent `timestamps` |
| Migrations | Aucun outil de migration de schéma identifié |
| Transactions | Aucun usage de session transactionnelle MongoDB repéré |
| Cache | Aucun cache dédié identifié |
| Seed | Aucun script de seed de comptes de démonstration identifié |

## 2. Modèles et responsabilités

| Modèle | Responsabilité | Associations observées |
|---|---|---|
| `User` | Identité, rôle, coordonnées, association restaurant et profil livreur | Peut être propriétaire d’un restaurant; référence également un restaurant associé |
| `Restaurant` | Établissement, propriétaire, statut, adresse, informations de livraison et portefeuille | Propriétaire, catégories, produits, commandes, livraison, wallet, promotions |
| `Category` | Catégorie de menu | Restaurant parent; produits associés |
| `Product` | Élément de menu, prix et disponibilité | Restaurant et catégorie |
| `Order` | Commande, articles en snapshot, prix, état et informations de livraison | Client, restaurant, livraison |
| `Delivery` | Mission de livraison, état, livreur et position | Commande, restaurant, client et livreur |
| `Wallet` | Solde de points d’un restaurant | Restaurant et mouvements |
| `PointMovement` | Historique de crédit/débit de points | Wallet, restaurant, auteur et éventuellement commande |
| `WalletRequest` | Demande de recharge à examiner | Restaurant et utilisateur ayant effectué la revue |
| `Promotion` | Code de réduction et période de validité | Restaurant |
| `Notification` | Notification ciblée par utilisateur ou rôle | Auteur et destinataire(s) |
| `PlatformSetting` | Paramètre de plateforme, dont le taux de commission | Clé unique |

Les éléments de commande sont des sous-documents/snapshots incorporés à `Order`, pas une collection Mongoose autonome. Le backend expose des fonctions de consultation de paiement, mais aucun modèle `Payment` distinct n’a été identifié; `paymentMethod` n’est pas défini dans le schéma `Order`.

## 3. Diagramme des relations

Les cardinalités ci-dessous représentent les références et contraintes observées dans les schémas. Elles ne constituent pas une garantie d’intégrité relationnelle équivalente à une base SQL.

<!-- mermaid-checked: every attribute is `<type> <name> [<key>] ["<description>"]` with at most one of PK/FK/UK, no \n in descriptions, no {} in descriptions, every relationship label is double-quoted -->
```mermaid
erDiagram
    USER ||--o{ RESTAURANT : "owns"
    USER ||--o{ ORDER : "places"
    USER ||--o{ DELIVERY : "receives or delivers"
    USER ||--o{ NOTIFICATION : "receives or authors"
    USER ||--o{ POINT_MOVEMENT : "authors"
    RESTAURANT ||--o{ CATEGORY : "has"
    RESTAURANT ||--o{ PRODUCT : "offers"
    RESTAURANT ||--o{ ORDER : "receives"
    RESTAURANT ||--o{ DELIVERY : "serves"
    RESTAURANT ||--o| WALLET : "owns"
    RESTAURANT ||--o{ POINT_MOVEMENT : "records"
    RESTAURANT ||--o{ WALLET_REQUEST : "requests"
    RESTAURANT ||--o{ PROMOTION : "defines"
    CATEGORY ||--o{ PRODUCT : "groups"
    ORDER ||--o| DELIVERY : "is delivered by"
    ORDER o|--o{ POINT_MOVEMENT : "may cause"
    WALLET ||--o{ POINT_MOVEMENT : "tracks"
    USER o|--o{ WALLET_REQUEST : "reviews"
    USER o|--o{ NOTIFICATION : "is recipient"

    USER {
        objectId id PK
        string name
        string email UK
        string password "bcrypt hash; excluded by default"
        string role
        string phone
        objectId restaurantId FK
    }
    RESTAURANT {
        objectId id PK
        objectId ownerId FK
        string name
        string status
        objectId walletId FK
        string address
    }
    CATEGORY {
        objectId id PK
        objectId restaurantId FK
        string name
        bool isActive
    }
    PRODUCT {
        objectId id PK
        objectId restaurantId FK
        objectId categoryId FK
        string name
        decimal price
        bool isAvailable
    }
    ORDER {
        objectId id PK
        string orderNumber UK
        objectId clientId FK
        objectId restaurantId FK
        objectId deliveryId FK
        string items "embedded product snapshots"
        decimal totalAmount
        string status
    }
    DELIVERY {
        objectId id PK
        objectId orderId FK
        objectId restaurantId FK
        objectId clientId FK
        objectId livreurId FK
        string status
        string currentPosition "embedded coordinates"
    }
    WALLET {
        objectId id PK
        objectId restaurantId FK
        decimal balance
    }
    POINT_MOVEMENT {
        objectId id PK
        objectId walletId FK
        objectId restaurantId FK
        objectId authorId FK
        objectId orderId FK
        decimal amount
        string type
    }
    WALLET_REQUEST {
        objectId id PK
        objectId restaurantId FK
        objectId reviewedBy FK
        decimal amount
        string status
    }
    PROMOTION {
        objectId id PK
        objectId restaurantId FK
        string code
        decimal discountPercent
        bool isActive
    }
    NOTIFICATION {
        objectId id PK
        objectId recipientId FK
        objectId authorId FK
        string recipientRole
        string title
        bool isRead
    }
    PLATFORM_SETTING {
        objectId id PK
        string key UK
        decimal commissionRate
    }
```

Le champ `items` d’`Order` contient une liste de sous-documents qui conservent notamment les informations du produit au moment de la commande. `Order` et `Delivery` se référencent mutuellement; `Delivery.orderId` est unique dans le schéma. Les associations utilisateur/restaurant peuvent aussi être facultatives selon les rôles.

## 4. Données sensibles et classification

| Modèle | Données pertinentes | Classification | Contrôles observés |
|---|---|---|---|
| `User` | Nom, email, téléphone, adresse, CIN, données de véhicule et mot de passe haché | PII | Mot de passe haché par bcryptjs et sélectionné hors requête par défaut; chiffrement au niveau champ ou masquage non identifié |
| `Restaurant` | Adresse, téléphone, email, coordonnées et horaires | PII / localisation professionnelle | Contrôle d’accès applicatif; chiffrement au niveau champ non identifié |
| `Order` | Identité client, adresse de livraison, téléphone, notes et historique de commande | PII | Accès via API protégée; contrôle d’isolation à vérifier selon les routes |
| `Delivery` | Coordonnées de position et informations d’adresse de livraison | Donnée de localisation personnelle | Contrôle d’accès livreur observé sur les routes; chiffrement/expiration de la position non identifiés |
| `Payment` | Aucun modèle séparé; états de paiement seulement dans les données de commande | Pas de données carte détectées | Aucun numéro de carte ni fournisseur de paiement identifié |

Aucune donnée de santé (PHI) ou donnée de carte bancaire (PCI) n’a été repérée dans les modèles inspectés. La configuration de chiffrement au repos dépend du serveur MongoDB et de son hébergement, qui sont **À confirmer**.

## 5. Index, contraintes et cohérence

Les modèles déclarent notamment des champs uniques (email utilisateur, numéro de commande, clé de paramètre), index texte pour certaines recherches et index composés pour les catégories ou mouvements. Les références Mongoose ne garantissent pas seules l’existence de la ressource liée. Plusieurs processus métier écrivent successivement dans plusieurs documents sans transaction MongoDB identifiée; les stratégies d’atomicité et de compensation sont à concevoir/valider.

Pour les limites d’autorisation, de prix et d’intégrité relevées, consulter [sécurité](./securite.md) et le [cahier des charges](./cahier_des_charges.md).
