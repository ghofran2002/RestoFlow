# Inventaire des fonctionnalités RestoFlow

## Échelle d’état

- **Implémentée mais à vérifier** : le parcours et les appels correspondants sont présents dans le code, mais aucun test d’exécution représentatif n’a été effectué dans cette analyse.
- **Partiellement implémentée** : l’écran ou le stockage existe, mais un maillon métier important est absent, incohérent ou explicitement simplifié.
- **Non implémentée (non trouvée)** : aucune implémentation n’a été identifiée dans les sources examinées. Une intégration hors dépôt demeure **À confirmer**.
- **Implémentée et fonctionnelle** : réservée à un comportement exécuté et vérifié; aucune fonctionnalité n’est déclarée dans cet état dans le cadre de cette analyse statique.

> Les fonctionnalités décrites ici sont séparées des évolutions proposées. La présence d’une page seule ne suffit pas à les qualifier d’implémentées.

## 1. Authentification et comptes

| ID | Fonctionnalité | Acteur | État | Éléments observés / limite |
|---|---|---|---|---|
| F-01 | Inscription d’un compte client | Visiteur | Implémentée mais à vérifier | `POST /api/auth/register`; le backend force le rôle client |
| F-02 | Connexion par email/mot de passe et émission JWT | Tous les rôles | Implémentée mais à vérifier | Auth service, mot de passe bcrypt et JWT |
| F-03 | Récupération du profil et modification nom/téléphone | Client | Implémentée mais à vérifier | `GET/PATCH /api/auth/me`; utilisé par l’écran de profil client |
| F-04 | Connexion et restriction d’accès aux espaces par rôle | Tous les rôles | Partiellement implémentée | Contrôles dans les interfaces et middlewares; plusieurs routes métier manquent ou contredisent la vérification d’accès |
| F-05 | Création/gestion de compte livreur par l’admin | Admin | Implémentée mais à vérifier | CRUD de livreurs et réinitialisation admin dans `/api/users` |
| F-06 | Récupération autonome de mot de passe | Tous les rôles | Non implémentée (non trouvée) | Une réinitialisation par admin existe; aucun flux autonome par courriel/SMS repéré |
| F-07 | Vérification de l’adresse email / confirmation d’inscription | Client | Non implémentée (non trouvée) | Aucun jeton ou service d’email repéré |

## 2. Administration de plateforme

| ID | Fonctionnalité | État | Éléments observés / limite |
|---|---|---|---|
| F-08 | Tableau de bord, KPIs et graphiques | Implémentée mais à vérifier | Pages Dashboard/Analytics et routes statistiques globales |
| F-09 | Création, modification et suivi des restaurants | Implémentée mais à vérifier | Endpoints CRUD/status et formulaires admin |
| F-10 | Suppression d’un restaurant avec garde-fou de commandes actives | Implémentée mais à vérifier | Suppression en cascade présente; absence de transaction à valider |
| F-11 | Gestion des clients, historique, blocage/déblocage | Implémentée mais à vérifier | Endpoints et pages Clients |
| F-12 | Gestion des livreurs et réinitialisation admin du mot de passe | Implémentée mais à vérifier | Endpoints et formulaires CRUD |
| F-13 | Consultation des commandes et détail | Implémentée mais à vérifier | Liste, recherche et endpoint de détail |
| F-14 | Gestion directe des paiements | Partiellement implémentée | Page de liste et statistiques; aucun fournisseur ni paiement réel; méthode de paiement non déclarée dans `Order` |
| F-15 | Crédit du portefeuille restaurant et consultation des mouvements | Implémentée mais à vérifier | Wallet, mouvement et synchronisation de statut |
| F-16 | Approbation/rejet des demandes de recharge | Implémentée mais à vérifier | Workflow de demande et actions admin présents; écritures non transactionnelles |
| F-17 | Envoi et historique de notifications | Implémentée mais à vérifier | Persistance par destinataire/rôle; pas de fournisseur push, SMS ou email repéré |
| F-18 | Gestion du taux de commission | Implémentée mais à vérifier | Paramètre singleton logique, défaut 12 %, administration bornée de 0 à 100 |

## 3. Tableau de bord restaurant

| ID | Fonctionnalité | État | Éléments observés / limite |
|---|---|---|---|
| F-19 | Vue d’ensemble et statistiques restaurant | Implémentée mais à vérifier | KPIs, ventes et statistiques; contrôle de propriété des routes statistiques incomplet |
| F-20 | Gestion des catégories de menu | Implémentée mais à vérifier | Création, modification, suppression; suppression bloquée si produits rattachés |
| F-21 | Gestion des produits et disponibilité | Implémentée mais à vérifier | CRUD, recherche et activation/désactivation |
| F-22 | Gestion des commandes et transitions de statut | Partiellement implémentée | Parcours présent; contrôle de rôle à la route d’état incomplet et annulation non compensée |
| F-23 | Affectation manuelle d’un livreur | Partiellement implémentée | UI/endpoint présents; admin admis par la route mais refusé par le contrôle propriétaire du service; disponibilité du livreur ignorée |
| F-24 | Consultation des clients ayant commandé et historique | Partiellement implémentée | Statistiques détaillées exposées; contrôle propriétaire du restaurant à compléter |
| F-25 | Modification du profil, horaires, images, frais et cuisine | Implémentée mais à vérifier | Champs persistés; upload disque local; frais configurés non ajoutés aux commandes |
| F-26 | Demande de recharge de points | Partiellement implémentée | Création et historique présents; endpoint « mes demandes » dépend d’un ID transmis par le client sans preuve d’appartenance |
| F-27 | Gestion CRUD des promotions | Partiellement implémentée | UI et modèle présents; autorisation admin/exploitant incohérente et promotion non appliquée au checkout |
| F-28 | Réception/lecture des notifications | Implémentée mais à vérifier | Liste, lecture, polling dans l’interface Web; pas de push natif identifié |

## 4. Application client

| ID | Fonctionnalité | État | Éléments observés / limite |
|---|---|---|---|
| F-29 | Recherche et liste de restaurants | Implémentée mais à vérifier | API restaurant et écran d’accueil; accès exige une session dans l’app |
| F-30 | Consultation d’un restaurant, catégories et produits disponibles | Implémentée mais à vérifier | API menus, détails et images réseau |
| F-31 | Panier et quantités | Implémentée mais à vérifier | État Provider en mémoire; un panier ne peut contenir que les articles d’un restaurant |
| F-32 | Passage d’une commande avec adresse et téléphone obligatoire | Implémentée mais à vérifier | Validation Flutter et backend; téléphone doit être préalablement enregistré |
| F-33 | Paiement en ligne ou carte bancaire | Non implémentée (non trouvée) | Seul `cod` est présenté au checkout; aucun fournisseur de paiement |
| F-34 | Application d’un code promotionnel au panier | Non implémentée (non trouvée) | Aucune validation/calcul de promotion dans `createOrder` ou checkout |
| F-35 | Application des frais de livraison configurés | Non implémentée (non trouvée) | Total backend défini au sous-total, commentaire indique que les frais sont à ajouter |
| F-36 | Historique des commandes | Implémentée mais à vérifier | `GET /api/orders` filtré client et écran My Orders |
| F-37 | Suivi de statut d’une commande | Partiellement implémentée | Rafraîchissement périodique d’état; erreurs absorbées et route de détail dépend d’un objet transmis en navigation |
| F-38 | Suivi cartographique de position livreur | Non implémentée (non trouvée) | Position écrite côté backend, mais aucun endpoint de lecture client/carte identifié |
| F-39 | Modification de profil et notifications internes | Implémentée mais à vérifier | PATCH profil et endpoints de notifications; aucun service push identifié |

## 5. Application livreur

| ID | Fonctionnalité | État | Éléments observés / limite |
|---|---|---|---|
| F-40 | Connexion d’un livreur | Implémentée mais à vérifier | Compte créé par admin; rôle contrôlé par l’app |
| F-41 | Liste des missions disponibles et personnelles | Implémentée mais à vérifier | Endpoints `/available` et `/mine`; écrans à onglets |
| F-42 | Acceptation de mission en premier arrivé | Implémentée mais à vérifier | Mise à jour atomique conditionnée au statut `available` |
| F-43 | Mise à jour des statuts de livraison | Implémentée mais à vérifier | `accepted` → `picked_up` → `delivered` et synchronisation d’état commande |
| F-44 | Partage périodique de coordonnées GPS | Partiellement implémentée | Envoi toutes les 15 s uniquement sur l’écran de détail; permission et erreurs sont traitées de façon incomplète/silencieuse |
| F-45 | Disponibilité du livreur respectée par l’affectation | Partiellement implémentée | Le profil persiste `isAvailable`, mais les chemins acceptation/affectation ne la vérifient pas |
| F-46 | Revenus/gains du livreur | Non implémentée (non trouvée) | L’écran fournit statut et montant à encaisser; aucune comptabilité/relevé de gains dédié identifié |

## 6. Notifications, paiements et fonctions transverses

| ID | Fonctionnalité | État | Éléments observés / limite |
|---|---|---|---|
| F-47 | Notifications internes historisées et marquées comme lues | Implémentée mais à vérifier | Documents MongoDB et endpoints |
| F-48 | Push mobile, email ou SMS | Non implémentée (non trouvée) | Aucun fournisseur externe repéré |
| F-49 | Transaction ou atomicité pour les opérations portefeuille/commande | Non implémentée (non trouvée) | Aucune transaction MongoDB identifiée; plusieurs écritures séparées |
| F-50 | Export CSV de ventes restaurant | Implémentée mais à vérifier | Endpoint et téléchargement CSV |
| F-51 | Hébergement et déploiement documentés/configurés | Non implémentée (non trouvée) | Aucun fichier de plateforme/CI/CD trouvé dans l’inventaire suivi |
| F-52 | Suite de tests de parcours métier | Non implémentée (non trouvée) | Seuls les tests Flutter scaffoldés sont présents; backend et Web sans script de test déclaré |

## 7. Évolutions proposées — distinctes de l’existant

Ces éléments ne sont **pas décrits comme déjà développés** :

1. Définir les droits par rôle et par ressource, puis les appliquer de manière homogène dans chaque service.
2. Ajouter des tests d’intégration couvrant les rôles, l’isolation des restaurants, les transitions, les annulations et les écritures de points.
3. Décider si les promotions et frais de livraison s’appliquent aux commandes; les intégrer seulement après validation des règles tarifaires.
4. Décider du moyen de paiement cible et du contrat de confirmation/rapprochement; ne pas assimiler livraison à encaissement confirmé.
5. Définir un contrat de suivi de position avec consentement, confidentialité, durée de conservation et affichage côté client.
6. Ajouter les transactions/compensations nécessaires aux opérations distribuées dans MongoDB.
7. Formaliser et tester la configuration de déploiement, TLS, sauvegardes et journalisation.
