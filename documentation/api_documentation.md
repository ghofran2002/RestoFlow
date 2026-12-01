# Documentation de l’API RestoFlow

## 1. Périmètre

L’API est exposée par le backend Express. L’inventaire statique recense 81 déclarations réparties dans 13 groupes de routes, auxquelles s’ajoute `GET /api/health`. Les méthodes observées sont `GET`, `POST`, `PATCH` et `DELETE`; aucune route `PUT` n’a été identifiée. Aucun schéma OpenAPI/Swagger, GraphQL ou fichier de contrat généré n’a été trouvé.

Les contrôles listés ci-dessous décrivent les middlewares de route. Ils ne garantissent pas qu’un contrôle de propriété métier soit complet dans le service.

## 2. Authentification et format commun

- Les routes privées utilisent un JWT Bearer, généralement fourni dans l’en-tête `Authorization`.
- Les réponses sont majoritairement JSON. Plusieurs contrôleurs renvoient une enveloppe contenant `success` et des données ou un message; les propriétés varient selon le contrôleur.
- L’export des ventes du restaurant renvoie un fichier CSV.
- Les erreurs de route inconnue renvoient un JSON avec `success: false` et un message. Le gestionnaire global traduit également certaines erreurs de validation et de persistance.
- Les corps JSON sont traités par Express; l’upload utilise `multipart/form-data` pour un fichier image unique, limité à 5 Mo selon la configuration observée.
- Les noms de DTO dédiés ne sont pas définis dans les sources examinées; les contrôleurs exposent des objets issus des services et modèles Mongoose.
- Les statuts HTTP exacts dépendent du contrôleur; l’inventaire ci-dessous ne prétend pas définir un contrat stable et versionné.

## 3. Inventaire des routes

` :id `, `:restaurantId`, `:categoryId`, `:productId`, `:promotionId`, `:clientId` et `:filename` désignent des paramètres de chemin. Les valeurs d’accès indiquent les rôles du middleware; pour les routes marquées « JWT », consulter aussi les contrôles métier signalés plus bas.

| Groupe | Méthode | Chemin | Accès observé |
|---|---|---|---|
| Santé | GET | `/api/health` | Public |
| Authentification | POST | `/api/auth/register` | Public; création de rôle client |
| Authentification | POST | `/api/auth/login` | Public |
| Authentification | GET | `/api/auth/me` | JWT |
| Authentification | PATCH | `/api/auth/me` | JWT |
| Authentification | GET | `/api/auth/check-role` | JWT |
| Restaurants | POST | `/api/restaurants` | Admin |
| Restaurants | GET | `/api/restaurants` | Admin, exploitant, client |
| Restaurants | GET | `/api/restaurants/:id` | Admin, exploitant, client |
| Restaurants | PATCH | `/api/restaurants/:id` | Admin, exploitant |
| Restaurants | PATCH | `/api/restaurants/:id/profile` | Admin, exploitant |
| Restaurants | PATCH | `/api/restaurants/:id/status` | Admin |
| Restaurants | DELETE | `/api/restaurants/:id` | Admin |
| Portefeuille restaurant | GET | `/api/restaurants/:id/wallet` | Admin, exploitant |
| Portefeuille restaurant | POST | `/api/restaurants/:id/wallet/credit` | Admin |
| Menus | GET | `/api/restaurants/:restaurantId/categories` | Public |
| Menus | GET | `/api/restaurants/:restaurantId/products` | Public |
| Menus | POST | `/api/restaurants/:restaurantId/categories` | Admin, exploitant |
| Menus | PATCH | `/api/restaurants/:restaurantId/categories/:categoryId` | Admin, exploitant |
| Menus | DELETE | `/api/restaurants/:restaurantId/categories/:categoryId` | Admin, exploitant |
| Menus | POST | `/api/restaurants/:restaurantId/products` | Admin, exploitant |
| Menus | PATCH | `/api/restaurants/:restaurantId/products/:productId` | Admin, exploitant |
| Menus | DELETE | `/api/restaurants/:restaurantId/products/:productId` | Admin, exploitant |
| Menus | PATCH | `/api/restaurants/:restaurantId/products/:productId/availability` | Admin, exploitant |
| Commandes | POST | `/api/orders` | Client |
| Commandes | GET | `/api/orders` | JWT; filtrage selon rôle dans le service |
| Commandes | GET | `/api/orders/:id` | JWT |
| Commandes | PATCH | `/api/orders/:id/status` | JWT; restriction de rôle à vérifier |
| Commandes | PATCH | `/api/orders/:id/assign-livreur` | Admin, exploitant; service contrôle l’association restaurant |
| Livraisons | GET | `/api/deliveries/available` | Livreur |
| Livraisons | GET | `/api/deliveries/mine` | Livreur |
| Livraisons | POST | `/api/deliveries/:id/accept` | Livreur |
| Livraisons | PATCH | `/api/deliveries/:id/status` | Livreur |
| Livraisons | PATCH | `/api/deliveries/:id/position` | Livreur |
| Utilisateurs | GET | `/api/users/livreurs-available` | Admin, exploitant |
| Utilisateurs | PATCH | `/api/users/livreurs/me` | Livreur |
| Utilisateurs | PATCH | `/api/users/:id/password` | Admin |
| Utilisateurs | GET | `/api/users/livreurs` | Admin |
| Utilisateurs | POST | `/api/users/livreurs` | Admin |
| Utilisateurs | PATCH | `/api/users/livreurs/:id` | Admin |
| Utilisateurs | DELETE | `/api/users/livreurs/:id` | Admin |
| Utilisateurs | GET | `/api/users/clients` | Admin |
| Utilisateurs | GET | `/api/users/clients/:id` | Admin |
| Utilisateurs | PATCH | `/api/users/clients/:id/block` | Admin |
| Utilisateurs | PATCH | `/api/users/clients/:id/unblock` | Admin |
| Statistiques | GET | `/api/stats/dashboard` | Admin, exploitant |
| Statistiques | GET | `/api/stats/orders-per-day` | Admin, exploitant |
| Statistiques | GET | `/api/stats/revenue-per-month` | Admin, exploitant |
| Statistiques | GET | `/api/stats/customer-growth` | Admin, exploitant |
| Statistiques | GET | `/api/stats/top-restaurants` | Admin, exploitant |
| Statistiques | GET | `/api/stats/top-products` | Admin, exploitant |
| Statistiques | GET | `/api/stats/deliveries` | Admin, exploitant |
| Statistiques | GET | `/api/stats/restaurants/:id` | Admin, exploitant |
| Statistiques | GET | `/api/stats/restaurants/:id/daily-sales` | Admin, exploitant |
| Statistiques | GET | `/api/stats/restaurants/:id/monthly-sales` | Admin, exploitant |
| Statistiques | GET | `/api/stats/restaurants/:id/status-breakdown` | Admin, exploitant |
| Statistiques | GET | `/api/stats/restaurants/:id/clients-count` | Admin, exploitant |
| Statistiques | GET | `/api/stats/restaurants/:id/clients` | Admin, exploitant |
| Statistiques | GET | `/api/stats/restaurants/:id/clients/:clientId` | Admin, exploitant |
| Statistiques | GET | `/api/stats/restaurants/:id/export` | Admin, exploitant; CSV |
| Paiements | GET | `/api/payments` | Admin |
| Paiements | GET | `/api/payments/stats` | Admin |
| Notifications | GET | `/api/notifications/mine` | JWT |
| Notifications | PATCH | `/api/notifications/read-all` | JWT |
| Notifications | PATCH | `/api/notifications/:id/read` | JWT |
| Notifications | GET | `/api/notifications` | Admin |
| Notifications | GET | `/api/notifications/recipients` | Admin |
| Notifications | POST | `/api/notifications` | Admin |
| Upload | POST | `/api/upload` | Admin, exploitant; image unique |
| Upload | DELETE | `/api/upload/:filename` | Admin |
| Portefeuille | POST | `/api/wallet/requests` | Exploitant |
| Portefeuille | GET | `/api/wallet/requests/mine` | Exploitant; filtre d’appartenance à valider |
| Portefeuille | GET | `/api/wallet/requests` | Admin |
| Portefeuille | PATCH | `/api/wallet/requests/:id/approve` | Admin |
| Portefeuille | PATCH | `/api/wallet/requests/:id/reject` | Admin |
| Promotions | GET | `/api/restaurants/:restaurantId/promotions` | Admin, exploitant à la route; portée à vérifier |
| Promotions | POST | `/api/restaurants/:restaurantId/promotions` | Admin, exploitant à la route; propriété à vérifier |
| Promotions | PATCH | `/api/promotions/:promotionId` | Admin, exploitant à la route; propriété à vérifier |
| Promotions | DELETE | `/api/promotions/:promotionId` | Admin, exploitant à la route; propriété à vérifier |
| Paramètres | GET | `/api/settings/` | Admin |
| Paramètres | GET | `/api/settings/commission` | Admin |
| Paramètres | PATCH | `/api/settings/commission` | Admin |

### Routes statiques complémentaires

Les images téléversées sont servies par Express sous `/uploads`. Il s’agit d’un répertoire statique, pas d’un groupe de routes API documenté par un contrôleur.

## 4. Paramètres et corps de requête

Les validations sont mises en œuvre au niveau de certaines routes par `express-validator`; les règles diffèrent suivant l’opération. Les identifiants MongoDB sont transmis en paramètres de chemin. Les paramètres de requêtes utilisés pour les listes et statistiques ne sont pas formalisés par un contrat OpenAPI.

| Opération | Entrée principale | Résultat observé |
|---|---|---|
| Connexion / inscription | Corps JSON d’authentification | Objet utilisateur et jeton selon le contrôleur |
| Création de commande | Corps JSON contenant les références produits, quantités et informations de livraison; jeton client | Commande calculée côté serveur |
| Mise à jour d’état | Paramètre d’identifiant et corps JSON avec l’état cible; jeton autorisé par la route | Ressource mise à jour ou erreur métier |
| Mise à jour position | Paramètre d’identifiant et coordonnées dans le corps | Livraison mise à jour |
| Upload d’image | `multipart/form-data`, fichier unique, limite 5 Mo | Référence/URL locale d’image |
| Export statistiques | Paramètre de chemin restaurant | Fichier CSV |

Les schémas détaillés des ressources sont documentés dans [base_de_donnees.md](./base_de_donnees.md).

## 5. Dépendances et flux de communication

Les appels sont synchrones sur HTTP entre les quatre clients et une API unique. Les interactions avec MongoDB sont réalisées par Mongoose. Aucun broker, webhook, gRPC, WebSocket, SSE, fournisseur de paiement, service email/SMS/push ou politique de retry/circuit breaker n’a été identifié. Les interfaces rafraîchissent certaines données par polling.

L’authentification JWT et les rôles sont contrôlés au backend. TLS n’est pas configuré dans le serveur Express lui-même; une terminaison TLS en amont ou un domaine de production est **À confirmer**. Les deux clients mobiles construisent actuellement une URL HTTP.

## 6. Santé et observabilité

| Endpoint | Usage | Authentification |
|---|---|---|
| `GET /api/health` | Confirme que le processus API répond | Public |

Aucun endpoint de métriques, de tracing ou de diagnostic opérationnel distinct n’a été repéré. Le health check ne prouve pas à lui seul que MongoDB est joignable.

## 7. Séquence de création d’une commande

Le parcours ci-dessous représente les appels observés; il ne prétend pas que les écritures successives sont atomiques. Le backend recalcule les prix à partir des produits. Des erreurs d’authentification, de validation ou de règle métier interrompent le parcours.

<!-- mermaid-checked: every participant uses `participant Id as "Label"`, no \n in aliases/messages/notes, every alt/opt/loop closed by end, no `:` inside any alias -->
```mermaid
sequenceDiagram
    participant Client as "Application client"
    participant API as "API Express"
    participant Auth as "Middleware JWT"
    participant Controller as "Order controller"
    participant Service as "Order service"
    participant DB as "MongoDB via Mongoose"

    Client->>API: POST /api/orders avec jeton Bearer
    API->>Auth: Verifier jeton et compte actif
    Auth-->>API: Identite client authentifiee
    API->>Controller: Valider et traiter la requete
    Controller->>Service: Creer commande pour le client
    Service->>DB: Lire client restaurant et produits
    DB-->>Service: Donnees persistantes actuelles
    alt Validation ou regle metier refusee
        Service-->>Controller: Retourner erreur metier
        Controller-->>API: Reponse en erreur
        API-->>Client: Reponse HTTP et message
    else Requete acceptee
        Service->>DB: Enregistrer commande et snapshots articles
        DB-->>Service: Commande persistee
        Service-->>Controller: Retourner commande creee
        Controller-->>API: Reponse JSON de commande
        API-->>Client: Commande creee et statut
    end
```

Cette liste est une lecture du code et non une garantie de stabilité du contrat. Tout changement d’API doit être confirmé dans les routes et contrôleurs backend.
