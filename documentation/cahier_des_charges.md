# Cahier des charges — RestoFlow (dépôt Globo)

| Métadonnée | Valeur |
|---|---|
| Produit | RestoFlow |
| Dépôt analysé | Globo |
| Nature | Cahier rétrospectif issu d’une analyse statique |
| Statut | Version de travail, validation métier à obtenir |
| Révision documentaire | 29 novembre 2026 |
| Cadre universitaire déclaré dans le README | Développement de systèmes informatiques, année 2026–2027 |

## 1. Introduction générale

Le présent document est une spécification rétrospective établie à partir du dépôt Globo, dont le produit est nommé **RestoFlow** dans le README et les applications. Il décrit l’implémentation observée et les décisions encore ouvertes; il ne constitue pas une expression de besoins validée par un commanditaire ou des utilisateurs.

**Périmètre étudié :** les quatre applications clientes (deux tableaux de bord Web et deux applications mobiles), l’API REST et les modèles MongoDB.

**Niveau de preuve :** analyse statique du code et des manifests. Les parcours n’ont pas été validés en exécution; la disponibilité, la charge, l’ergonomie sur terminaux réels et le fonctionnement en production restent à mesurer ou à confirmer. Les observations de code sont distinguées ci-dessous des propositions et des décisions métier non validées.

## 2. Présentation du projet

RestoFlow est une plateforme de gestion de restaurants et de livraison articulée autour d’un backend partagé. Le dépôt contient cinq sous-projets : quatre applications clientes et un serveur.

| Application | Projet dans le dépôt | Technologie | Utilisateur principal et périmètre |
|---|---|---|---|
| Admin Dashboard | `admin-dashboard/` | React, SPA Web | Administrateur de la plateforme : gestion des restaurants, comptes, commandes, points, paramètres et rapports |
| Restaurant Dashboard | `restaurant-dashboard/` | React, SPA Web | Exploitant : menu, commandes, profil du restaurant, portefeuille, promotions et notifications |
| App Client | `restoflow_client/` | Flutter, mobile | Client : consultation de l’offre, panier, commande, historique et suivi de statut |
| App Livreur | `restoflow_livreur/` | Flutter, mobile | Livreur : missions, progression de livraison, profil et envoi de position |
| API et persistance | `restoflow-backend/` | Node.js, Express, Mongoose | Services REST et règles métier, connectés à MongoDB |

L’API expose des routes REST en JSON; Mongoose assure la persistance documentaire dans MongoDB. Les quatre clients communiquent avec cette API. Les diagrammes et les sections techniques décrivent le serveur comme une composante de la plateforme, et non comme une cinquième application utilisateur.

## 3. Contexte et problématique

La gestion des restaurants, des menus, des commandes, des livreurs, des soldes de points et des communications est répartie entre plusieurs rôles. Le projet cherche à regrouper ces activités et à offrir aux utilisateurs des interfaces spécifiques.

La problématique fonctionnelle est de maintenir une chaîne cohérente entre :

- l’éligibilité d’un restaurant et son portefeuille de points ;
- la disponibilité d’un produit et le panier client ;
- l’acceptation d’une commande et la création d’une mission ;
- la progression de la commande et celle de sa livraison ;
- le suivi financier (montants, commission et statut de paiement).

Cette problématique est reconstruite à partir des domaines et des flux présents dans le code; aucune étude de terrain, entrevue d’utilisateur ni validation d’un commanditaire n’a été fournie. L’analyse révèle que certains liens ne sont pas terminés : paiement réel, promotions et frais intégrés au calcul des prix, affichage GPS au client, compensation d’annulation et contrôle cohérent de propriété des ressources. Ces écarts doivent faire l’objet de décisions métier avant toute mise en service.

## 4. Objectifs

### 4.1 Objectif général

Fournir un système multi-rôles permettant la gestion des restaurants, des menus, de la commande client, de la livraison et de l’administration de plateforme au moyen d’une API et de clients Web/mobile.

### 4.2 Objectifs spécifiques observés

- Authentifier les comptes et limiter les interfaces par rôle.
- Permettre à l’admin de gérer les restaurants, utilisateurs, points et paramètres.
- Permettre à l’exploitant de gérer son menu, ses commandes et son profil.
- Permettre au client de parcourir les restaurants, constituer un panier et soumettre une commande.
- Permettre au livreur de consulter, accepter et faire progresser une livraison.
- Conserver commandes, statuts, mouvements de points, notifications et données de restaurant dans MongoDB.

### 4.3 Objectifs de fiabilisation à valider

- Garantir les droits d’accès et l’isolation des données par restaurant.
- Empêcher les écarts entre commande, livraison, solde, historique et paiement.
- Définir les politiques de conservation et de sécurité des données personnelles et géographiques.
- Définir un déploiement reproductible et des tests métier automatisés.

## 5. Étude de l’existant et solution proposée

### 5.1 Existant

L’existant est constitué de cinq projets dans un même dépôt : un backend, deux dashboards React et deux apps Flutter. Les modules métier sont déjà regroupés par domaine et s’appuient sur une base MongoDB. Les détails d’état sont présentés dans [fonctionnalites.md](./fonctionnalites.md).

### 5.2 Solution existante

La solution actuelle repose sur une API Express commune, des requêtes JSON sur HTTP, des JWT Bearer et des écrans dédiés aux rôles. Les médias sont stockés sur disque local et servis comme ressources statiques.

### 5.3 Limites et distinction des propositions

Le présent document ne considère pas les fonctions suivantes comme acquises : paiement électronique, application de promotion au panier, calcul des frais de livraison, notification push, suivi cartographique client, déploiement cloud, tests métier complets.

Les règles nécessaires à ces fonctions restent à décider. Les correctifs d’autorisations, la cohérence transactionnelle et les tests décrits dans les documents d’analyse constituent des recommandations, non des fonctionnalités déjà en place.

La documentation de présentation du dépôt et les manifests ne sont pas entièrement alignés sur les versions de dépendances (notamment Express, React et Vite). Pour les constats techniques, les manifests et fichiers lock constituent les sources de référence; l’environnement effectivement installé et exécuté reste à confirmer.

## 6. Identification des acteurs

| Acteur | Objectifs | Accès |
|---|---|---|
| Administrateur (`admin`) | Piloter la plateforme, ses restaurants, comptes, règles et rapports | Admin Dashboard; opérations admin de l’API |
| Exploitant (`restaurant_admin`) | Administrer son établissement et suivre son activité | Restaurant Dashboard; opérations restaurant |
| Client (`client`) | Choisir un restaurant, commander et suivre la progression | Application Client |
| Livreur (`livreur`) | Recevoir une mission, la prendre en charge et la terminer | Application Livreur |

Un visiteur peut appeler certaines routes publiques de menu; l’application client redirige toutefois un utilisateur non connecté vers l’écran de connexion. L’accès invité aux écrans mobiles n’est donc pas un besoin actuellement établi.

### 6.1 Matrice des permissions observées

Cette matrice résume les capacités exposées par les interfaces et routes. Elle ne constitue pas une politique d’accès cible approuvée. Un contrôle d’interface n’équivaut pas à une autorisation serveur; la colonne « réserves » signale les divergences constatées.

| Rôle | Capacités présentes dans le parcours | Réserves d’autorisation ou de propriété |
|---|---|---|
| Administrateur (`admin`) | Gérer restaurants, comptes clients/livreurs, commandes, points et demandes de recharge; gérer commission, notifications et consulter rapports | L’affectation manuelle d’un livreur et certaines mutations de promotions sont admises par la route mais peuvent être refusées par le contrôle de propriété du service |
| Exploitant (`restaurant_admin`) | Gérer le menu et le profil de son restaurant; consulter ses commandes et statistiques; demander une recharge; gérer des promotions et notifications | Certaines statistiques globales ne sont pas limitées à son restaurant; les demandes « mine » reposent sur un identifiant fourni par le client; les routes d’état de commande et de promotions ne garantissent pas une vérification uniforme |
| Client (`client`) | S’inscrire, consulter l’offre, créer une commande, consulter ses commandes, modifier son profil et ses notifications | La route de changement d’état d’une commande est authentifiée sans restreindre le rôle à la route; la propriété doit être vérifiée pour chaque ressource |
| Livreur (`livreur`) | Consulter/ accepter une mission, modifier son statut, envoyer sa position et gérer son profil | Le champ de disponibilité existe mais n’est pas appliqué uniformément aux affectations; le client ne dispose pas d’une lecture de position identifiée |
| Visiteur non authentifié | Accéder à certaines routes publiques de consultation du menu | Les écrans de l’application client redirigent vers l’authentification; le parcours invité n’est pas défini comme exigence |

**Décisions requises :** valider la matrice cible rôle × ressource × opération; préciser les règles d’accès aux données personnelles; décider si les administrateurs peuvent agir sur les ressources de tous les restaurants; définir les droits sur annulation, paiement et affectation. Les incohérences détaillées figurent dans [architecture.md](./architecture.md).

## 7. Analyse des besoins fonctionnels

### 7.1 Fonctions observées et critères d’acceptation à confirmer

Les éléments ci-dessous décrivent des comportements retrouvés dans le code, et non des exigences métier déjà approuvées. Les critères sont des conditions de vérification dérivées de ce comportement. Aucun n’a été validé par un test d’exécution dans cette analyse.

| ID | Acteur(s) | Comportement observé / critère de vérification | État de l’implémentation |
|---|---|---|---|
| BF-01 Authentification | Tous; inscription publique client | Une connexion valide crée une session JWT; une inscription publique ne permet pas de choisir un rôle privilégié | Présente; à vérifier en exécution |
| BF-02 Administration des restaurants | Admin | L’admin peut créer, consulter, modifier l’état et supprimer un restaurant lorsque les garde-fous de commandes actives le permettent | Présente; à vérifier |
| BF-03 Gestion des comptes | Admin | L’admin peut consulter les clients, les bloquer/débloquer et gérer les comptes livreurs | Présente; à vérifier |
| BF-04 Gestion du menu | Admin, exploitant autorisé | Une catégorie ou un produit est rattaché au restaurant; un produit peut être rendu disponible/indisponible; une catégorie contenant des produits ne peut être supprimée | Présente; vérifier les contrôles de propriété |
| BF-05 Commandes | Client, exploitant, admin selon l’opération | Le serveur recalcule les prix depuis les produits, conserve les lignes snapshot et applique une transition définie | Partielle; contrôle de rôle/propriété et compensation d’annulation à corriger |
| BF-06 Livraisons | Livreur, exploitant/admin pour affectation | Une mission disponible peut être prise par un livreur; les statuts sont synchronisés avec la commande et une position peut être enregistrée | Partielle; disponibilité, droits d’affectation et lecture GPS client à confirmer |
| BF-07 Portefeuille et recharges | Admin, exploitant | Les mouvements de solde sont historisés; l’exploitant soumet une demande et l’admin la traite | Partielle; propriété de « mes demandes » et atomicité à corriger |
| BF-08 Statistiques | Admin, exploitant | Les écrans affichent les indicateurs exposés par l’API et un export de ventes peut être produit en CSV | Partielle; isoler les données par restaurant et vérifier les résultats |
| BF-09 Notifications | Admin, utilisateurs destinataires | Une notification interne peut être créée, consultée et marquée comme lue | Présente; à vérifier; aucun fournisseur externe observé |
| BF-10 Profils | Client, livreur, exploitant | Les champs de profil prévus sont lus ou modifiés via les écrans et routes dédiés | Présente; à vérifier selon le rôle et la propriété |
| BF-11 Promotions | Exploitant, route également ouverte à l’admin | Les documents de promotion peuvent être gérés dans l’interface et stockés | Partielle; permissions incohérentes et aucune application au checkout |
| BF-12 Commission | Admin | Le taux consulté/modifié est borné entre 0 et 100; la valeur déclarée par défaut est 12 % | Présente; à vérifier en exécution et dans le calcul métier |

L’inventaire par fonctionnalité et les limites détaillées figurent dans [fonctionnalites.md](./fonctionnalites.md). Avant homologation, chaque critère doit être complété par un résultat attendu, un jeu de données et un test associé.

### 7.2 Besoins fonctionnels proposés ou à confirmer

- **BF-P01 – Paiement :** choisir le moyen de paiement cible, définir son statut de confirmation et son rapprochement.
- **BF-P02 – Tarification :** décider si frais de livraison, promotions, minimums et autres frais doivent modifier le total serveur.
- **BF-P03 – Suivi cartographique :** confirmer si le client doit voir la position et définir la précision/fréquence/conservation.
- **BF-P04 – Notifications externes :** confirmer le besoin de push, SMS ou email, ainsi que les préférences et consentements.
- **BF-P05 – Annulation :** définir qui peut annuler, jusqu’à quel statut, et le remboursement de points associé.
- **BF-P06 – Affectation :** définir si l’affectation est manuelle, automatique ou les deux, et les critères de disponibilité.

## 8. Analyse des besoins non fonctionnels

| ID | Exigence | État/critère proposé |
|---|---|---|
| BNF-01 Sécurité d’accès | Toute opération protégée doit vérifier identité, rôle et propriété de la ressource côté serveur | Présence partielle; tests inter-rôles et inter-restaurants à exiger |
| BNF-02 Confidentialité | Les données client et la position ne sont accessibles qu’aux acteurs autorisés et pendant la durée définie | Politique de conservation et justification d’accès À confirmer |
| BNF-03 Transport | Les communications hors développement doivent utiliser TLS | Les clients contiennent des défauts HTTP de développement; déploiement À confirmer |
| BNF-04 Intégrité métier | Statuts, solde, mouvement, commande et livraison doivent rester cohérents malgré panne ou concurrence | Transactions/compensations à spécifier |
| BNF-05 Disponibilité | Le système doit expliciter les objectifs de disponibilité et reprise après incident | Valeurs, sauvegardes et RTO/RPO À confirmer |
| BNF-06 Performance | Fixer des seuils de réponse pour API, listes paginées et agrégations | Mesures et seuils À confirmer; pagination non homogène |
| BNF-07 Utilisabilité | Les parcours doivent être testés sur tailles d’écran Web et terminaux mobiles cibles | UI présente, validation utilisateur À confirmer |
| BNF-08 Maintenabilité | Garder les frontières route/controller/service/model et documenter les contrats d’API | Structure existante; cohérence de permissions à améliorer |
| BNF-09 Observabilité | Journaliser erreurs et opérations importantes sans divulguer secrets ou données inutiles | Morgan activé uniquement en développement; audit métier et supervision À confirmer |
| BNF-10 Compatibilité | Versions minimales Node, Flutter, Dart, navigateurs et plateformes mobiles à fixer | Node non fixé par `package.json`; SDK Dart déclaré, plateformes cibles À confirmer |
| BNF-11 Testabilité | Tester transitions, validations, permissions et intégrité des opérations financières | Suite représentative absente du dépôt |
| BNF-12 Capacité | Définir le nombre d’utilisateurs, requêtes, commandes et croissance de données supportés | À confirmer |
| BNF-13 Accessibilité | Définir les exigences d’accessibilité des interfaces Web et mobiles, puis vérifier navigation, contrastes et technologies d’assistance | Cible normative et résultats de tests À confirmer |
| BNF-14 Protection des données | Définir finalités, minimisation, accès, durée de conservation et suppression des données personnelles et géographiques | Politique et obligations applicables selon le contexte À confirmer |
| BNF-15 Exploitabilité | Définir procédure de configuration, déploiement, supervision, sauvegarde et restauration sans exposition de secrets | Aucun dispositif de production validé; À confirmer |

## 9. Description détaillée des principaux scénarios

### SC-01 – Création d’une commande

**Acteur principal :** Client.  
**Préconditions :** compte authentifié de rôle client; restaurant actif et portefeuille positif; produits disponibles; profil avec téléphone d’au moins six caractères.  
**Scénario nominal :**

1. Le client sélectionne un restaurant et consulte les catégories/produits disponibles.
2. Il ajoute des articles au panier; le panier est limité à un seul restaurant.
3. Il saisit une adresse de rue et une ville, avec code postal facultatif, et des notes facultatives.
4. L’application envoie les identifiants produit et quantités, pas les prix comme source de vérité.
5. Le backend vérifie restaurant, éligibilité, appartenance et disponibilité des produits.
6. Le backend relit les prix et noms courants et crée la commande `pending` avec les lignes snapshot.
7. L’application vide le panier et affiche l’écran de suivi.

**Variantes/erreurs :** téléphone insuffisant, restaurant inactif/à solde nul, produit invalide/indisponible, adresse ou articles invalides, échec réseau.  
**Limites observées :** méthode `cod` seulement; frais de livraison exclus; aucune remise appliquée; aucune transaction MongoDB couvrant l’ensemble.

### SC-02 – Acceptation et progression de la commande

**Acteur principal :** Exploitant.  
**Scénario nominal :**

1. L’exploitant consulte les commandes de son restaurant.
2. Il accepte une commande en attente.
3. Le service débite un point, écrit un mouvement, crée une livraison et passe la commande à `accepted`.
4. L’exploitant peut ensuite faire progresser la préparation selon les transitions déclarées.
5. Le client interroge périodiquement la commande afin d’afficher le statut.

**Variantes :** solde absent/insuffisant; transition interdite; annulation/refus.  
**Limites observées :** les écritures ne sont pas atomiques; l’annulation après débit n’est pas compensée; les permissions du endpoint d’état nécessitent une correction.

### SC-03 – Livraison d’une commande

**Acteur principal :** Livreur.  
**Préconditions :** livraison au statut `available`; livreur authentifié.  
**Scénario nominal :**

1. Le livreur consulte les missions disponibles.
2. Il accepte une livraison; le backend ne l’affecte que si elle est encore disponible.
3. Il passe à `picked_up`; le backend met la commande en `in_delivery`.
4. Pendant l’écran de détail, l’application envoie des coordonnées périodiquement.
5. Il passe à `delivered`; le backend met à jour livraison et commande et calcule une commission.

**Limites observées :** aucune confirmation de paiement n’est intégrée; l’état devient `paid` à la livraison. Le client ne lit pas la position et aucune carte n’est implémentée.

### SC-04 – Recharge du portefeuille restaurant

1. L’exploitant crée une demande avec restaurant, montant et note.
2. Un administrateur liste les demandes et approuve ou rejette la demande.
3. À l’approbation, le service crédite le portefeuille, enregistre un mouvement, synchronise le statut du restaurant puis marque la demande approuvée.

**Limite :** les écritures sont successives et non transactionnelles. L’endpoint « mes demandes » doit dériver et valider le restaurant du compte connecté plutôt que se fier à un identifiant transmis.

## 10. Règles de gestion

| Référence | Règle observée |
|---|---|
| RG-01 | L’inscription publique attribue le rôle `client`; les rôles opérationnels sont créés par des opérations privilégiées. |
| RG-02 | Un restaurant doit être au statut `active` pour recevoir une commande. |
| RG-03 | Le crédit direct du portefeuille et le traitement des demandes de recharge sont réservés à l’administrateur dans les routes observées. |
| RG-04 | La création de commande exige un solde de portefeuille positif; un point est débité au moment de l’acceptation par le restaurant. |
| RG-05 | La constante codée consomme actuellement un point par commande acceptée; le rapport entre cette unité, le montant du panier et le nombre de commandes reste une décision métier. |
| RG-06 | Le backend vérifie que les produits existent pour le restaurant demandé, sont disponibles et ont une quantité positive. |
| RG-07 | Les transitions de commande codées sont `pending` → `accepted`, `refused` ou `cancelled`; `accepted` → `preparing` ou `cancelled`; `preparing` → `ready` ou `cancelled`; `ready` → `in_delivery`; `in_delivery` → `delivered`. Les transitions de livraison observées suivent `available` → `accepted` → `picked_up` → `delivered`. |
| RG-08 | Une commande ne peut avoir qu’une livraison associée; l’acceptation d’une mission ne réussit que si son statut est encore `available`. |
| RG-09 | Une demande de recharge positive ne peut être traitée qu’une fois tant qu’elle n’est plus `pending`. |
| RG-10 | Les mouvements de points et l’historique de statuts conservent l’acteur et le motif/statut. |
| RG-11 | Le profil livreur conserve une position courante et un horodatage associé. |
| RG-12 | Les noms et prix des produits sont copiés dans chaque ligne de commande. |
| RG-13 | Les catégories ont un nom unique par restaurant; les codes promotionnels ont aussi une unicité par restaurant. |
| RG-14 | Le taux de commission est borné entre 0 et 100; valeur par défaut déclarée : 12 %; le montant de commission est calculé à la livraison selon le taux courant. |
| RG-15 | La commande exige une adresse avec rue et ville; le client doit disposer d’un téléphone d’au moins six caractères. |
| RG-16 | Les catégories ne peuvent pas être supprimées tant qu’elles contiennent des produits. |

**Décisions métier à prendre :** conséquences d’une annulation après acceptation ou préparation, fonctionnement des statuts `paused` et `pending` lors des changements de solde, critères de disponibilité et d’affectation du livreur, preuve de paiement, base et moment du calcul de commission, calcul des frais/remises. Les clients ne peuvent annuler que les commandes `pending` selon le service; l’exploitant peut annuler certaines commandes après acceptation, sans compensation observée. La route de changement d’état n’impose pas elle-même un rôle. La synchronisation automatique du statut restaurant ne préserve explicitement que certains statuts (`blocked`, `rejected`) dans le service de points; les autres cas doivent être validés.

## 11. Architecture technique

L’architecture observée comporte quatre clients distincts, un backend commun et une base MongoDB :

```text
Admin Dashboard ─────┐
Restaurant Dashboard ├── HTTP/JSON + JWT ──> Express ──> MongoDB via Mongoose
App Client Flutter ──┤
App Livreur Flutter ┘
```

Le backend est structuré en routes (méthodes, validation et middleware), contrôleurs (adaptation HTTP), services (règles et orchestration), modèles Mongoose (schémas et persistance) et middleware transverses (authentification, rôles, erreurs et téléversement). Les applications Web sont des SPA React avec routage client et Axios; les apps mobiles utilisent Flutter, Provider, GoRouter et Dio. Aucun échange WebSocket/SSE n’a été identifié; plusieurs rafraîchissements s’effectuent par polling.

Le backend recalcule les prix des produits lors de la commande et porte les règles métier. Cela n’établit pas à lui seul l’intégrité des workflows : certaines écritures successives ne sont pas transactionnelles et plusieurs contrôles de rôle/propriété sont incomplets. La description des routes et composants est détaillée dans [architecture.md](./architecture.md).

## 12. Technologies utilisées

Les technologies constatées sont Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs, React, Vite, React Router, Axios, Tailwind, Recharts, Framer Motion, Flutter, Dart, Dio, Provider, GoRouter, SharedPreferences et Geolocator. Versions et rôles sont détaillés dans [architecture.md](./architecture.md). Les contraintes des manifests ne prouvent pas à elles seules la version installée.

Les versions des dépendances sont rapportées à partir des manifests et lockfiles; elles ne prouvent pas à elles seules une exécution fonctionnelle. Le relevé local du 29 novembre 2026 indique Node.js 24.21.0, Flutter 3.47.9 et Dart 3.13.7; la version minimale requise de Node.js et celle du serveur MongoDB restent À confirmer. Pour les deux applications mobiles, `API_HOST`, `API_PORT` et `API_ENV` configurent la connexion de développement, qui construit actuellement une URL HTTP. La configuration et le transport sécurisés de production restent À confirmer.

## 13. Architecture de la base de données

La persistance est documentaire (MongoDB). Les douze modèles sont : `User`, `Restaurant`, `Category`, `Product`, `Order`, `Delivery`, `Wallet`, `PointMovement`, `WalletRequest`, `Promotion`, `Notification`, `PlatformSetting`.

| Domaine | Entités et relations principales |
|---|---|
| Identité et établissement | `User` porte un rôle et peut référencer un restaurant; `Restaurant.ownerId` référence son propriétaire |
| Menu | `Restaurant` possède des `Category` et `Product`; un produit référence sa catégorie |
| Commande et livraison | `Order` référence client et restaurant, embarque des lignes produit en snapshots nom/prix et peut référencer une `Delivery`; celle-ci référence commande et livreur |
| Points | `Restaurant` est associé à un `Wallet`, qui référence des `PointMovement`; `WalletRequest` conserve la demande et sa revue |
| Paramètres et communications | `Promotion` est rattachée à un restaurant; `Notification` conserve destinataire et auteur; `PlatformSetting` porte le taux de commission |

Les liens sont des références ObjectId Mongoose, pas des clés étrangères SQL. Les schémas et services assurent une partie des contrôles d’intégrité; les liens redondants (par exemple `User.restaurantId` et `Restaurant.ownerId`) nécessitent une synchronisation applicative. Aucun modèle `Payment` distinct n’est présent et `paymentMethod` n’est pas déclaré dans le schéma `Order`. Voir le diagramme [classes.mmd](./diagrammes/classes.mmd).

## 14. Diagrammes UML

Les diagrammes Mermaid suivants sont livrés dans `documentation/diagrammes/` :

- [cas_utilisation.mmd](./diagrammes/cas_utilisation.mmd) — acteurs et objectifs ;
- [classes.mmd](./diagrammes/classes.mmd) — modèles et relations ;
- [sequence_commande.mmd](./diagrammes/sequence_commande.mmd) — création et acceptation ;
- [sequence_livraison.mmd](./diagrammes/sequence_livraison.mmd) — acceptation, statut et position ;
- [activite_commande.mmd](./diagrammes/activite_commande.mmd) — décision d’éligibilité et cycle de commande.

Ces diagrammes représentent des parcours et relations observés, pas une spécification complète de tous les cas alternatifs. Le diagramme de cas d’utilisation est rendu sous forme de graphe Mermaid (`flowchart`), donc sa notation est illustrative plutôt qu’une notation UML stricte; sa liaison en pointillés entre suivi client et progression livreur signale une limite de suivi, et non une relation `include`/`extend`. La matrice de permissions de la section 6 et les contrôles serveur prévalent sur une association acteur-fonction du diagramme.

## 15. Interfaces et modules

| Interface | Modules fonctionnels |
|---|---|
| Admin Dashboard | Vue d’ensemble/analytics, restaurants, clients, livreurs, commandes, points, paiements, notifications, demandes wallet |
| Restaurant Dashboard | Vue d’ensemble, menu, commandes, clients, profil, portefeuille, promotions, notifications |
| App Client | Auth, accueil/recherche, détail restaurant, panier/checkout, commandes/suivi, profil, notifications |
| App Livreur | Auth, missions disponibles/en cours/terminées, détail livraison, GPS, profil et disponibilité |
| API | Auth, restaurants, menus, commandes, livraisons, utilisateurs, statistiques, paiements, notifications, upload, wallet, promotions, paramètres |

Les principales pages sont des écrans React/Flutter réels; leur état de vérification est précisé séparément et n’est pas déduit de leur seule existence.

## 16. Contraintes techniques

- Les clients et le backend doivent partager les mêmes chemins, statuts, rôles et formats de payload.
- Les quatre clients dépendent d’un même service API et d’une base MongoDB.
- Les chemins d’API et hôtes par défaut sont orientés développement local.
- Les médias sont stockés sur disque local; disponibilité multi-instance et persistance après redéploiement ne sont pas établies.
- Les opérations financières touchent plusieurs documents sans transaction observée.
- Les versions runtime Node et plateformes/versions mobiles supportées ne sont pas uniformément fixées.
- Aucune configuration de déploiement, pipeline, sauvegarde ou monitoring n’a été identifiée; à confirmer.
- Les deux apps Flutter ne partagent pas un package de code commun; certains utilitaires et modèles sont dupliqués.

## 17. Sécurité et gestion des accès

### Dispositifs en place

JWT Bearer, hachage de mot de passe par bcrypt, vérification de compte actif, middleware de rôle, validations de payloads, Helmet, CORS configurable et limite d’upload sont présents. Les interfaces séparent les espaces par rôle, mais cette séparation ne remplace pas les contrôles côté serveur. Les clients Web stockent le JWT dans `localStorage`; les clients mobiles utilisent `SharedPreferences`. Les tokens ne sont pas reproduits dans ce document.

### Exigences de sécurité

1. Vérifier côté serveur chaque opération selon rôle **et** propriétaire réel des données.
2. Exiger TLS hors développement; ne jamais placer de secrets dans les sources ni dans les livrables.
3. Définir stockage sécurisé des tokens, durée/révocation, limitation des tentatives et politique de mots de passe.
4. Limiter l’accès aux informations personnelles (téléphone, adresse, historique, CIN) aux usages nécessaires.
5. Définir consentement, usage et rétention des coordonnées GPS.
6. Vérifier fichiers reçus, accès et cycle de vie des médias; ne pas considérer le MIME déclaré comme une validation suffisante.
7. Utiliser des tests d’autorisation négatifs pour tous les rôles et identifiants croisés.

Les incohérences de droits identifiées sont listées dans [analyse_projet.md](./analyse_projet.md) et [architecture.md](./architecture.md). Leur correction est nécessaire avant une validation de sécurité. TLS hors développement, gestion/révocation des sessions, politique de conservation et réponse aux incidents ne sont pas démontrés par l’analyse statique et restent à confirmer.

## 18. Planning prévisionnel de réalisation

Estimation indicative pour une équipe et un périmètre confirmés; elle n’est pas issue d’un plan existant. Les durées dépendent des choix manquants de paiement, suivi GPS, exploitation et règles d’annulation.

| Phase | Durée indicative | Livrable / critère de sortie |
|---|---:|---|
| P1 — Validation des besoins, règles et rôles | 1 semaine | Acteurs, droits, statuts et calculs approuvés |
| P2 — Fiabilisation des permissions et des contrats API | 1 semaine | Tests négatifs rôle/propriétaire; routes et messages documentés |
| P3 — Intégrité des workflows commande, points et livraison | 1–2 semaines | Opérations atomiques/compensatoires; tests de transitions et d’annulation |
| P4 — Finalisation des besoins métier confirmés | 1–3 semaines | Prix, promotions, paiement ou suivi GPS selon décisions |
| P5 — Validation intégrée des cinq projets | 1–2 semaines | Tests API, parcours Web/mobile, builds et recette utilisateur |
| P6 — Exploitation et mise en production | 1–2 semaines | Environnements, TLS, logs, sauvegardes, procédures de reprise |

Les phases P1 et P2 conditionnent la planification détaillée. Le projet ne comporte pas de planning intégré ou de date de livraison confirmée dans les artefacts examinés.

## 19. Conclusion

RestoFlow dispose de quatre applications clientes et d’un serveur/API communs, organisés autour des domaines restaurant, commande, points, notifications et livraison. Plusieurs parcours sont raccordés des interfaces à l’API et aux modèles MongoDB; leur bon fonctionnement en environnement d’exécution reste à démontrer.

Les travaux prioritaires de clarification portent sur l’isolation par restaurant, la politique d’autorisation, la cohérence commande/livraison/points/paiement, l’intégration des promotions et frais, le suivi GPS côté client et la stratégie de déploiement/test. Les fonctions proposées doivent demeurer distinctes de l’existant jusqu’à validation de ces décisions.

### Informations nécessaires avant approbation du cahier

Les informations suivantes ne sont pas établies par le code et doivent être recueillies auprès du commanditaire et des utilisateurs. Leur absence empêche de considérer ce document comme un engagement contractuel complet.

| Domaine | Information à obtenir |
|---|---|
| Gouvernance et contexte | Commanditaire, parties prenantes, périmètre géographique, objectifs mesurables, utilisateurs cibles et processus métier de référence |
| Règles opérationnelles | Matrice de droits approuvée; transitions complètes commande/livraison; annulations, remboursements de points, disponibilité et affectation |
| Tarification et paiement | Devise, taxes, frais, règles promotionnelles, bénéficiaire des commissions, moyens de paiement et preuve de remise/encaissement |
| Données et conformité | Classification, finalités, accès, conservation/suppression, consentement GPS et obligations réglementaires applicables |
| Qualité de service | Volumétrie, seuils de performance, disponibilité, reprise après incident, objectifs RTO/RPO et critères d’accessibilité |
| Environnements et exploitation | Hébergement, réseau/TLS, gestion des secrets, stockage des médias, sauvegardes, supervision, support et procédures de mise en production |
| Validation et calendrier | Jeux de recette, critères de validation utilisateur, navigateurs/terminaux supportés, ressources, budget et échéances confirmées |
