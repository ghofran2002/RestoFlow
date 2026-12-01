# Sécurité et gestion des accès

## 1. Synthèse

Les sources implémentent une authentification par JWT et des rôles au niveau de l’API. Cette documentation est une revue statique des fichiers suivis; elle ne constitue ni un audit d’intrusion ni une validation dynamique. Les valeurs des fichiers `.env` n’ont pas été lues ou publiées.

## 2. Authentification

- L’API signe et vérifie des JWT à l’aide du secret `JWT_SECRET`; la durée par défaut observée est de sept jours, configurable.
- L’inscription publique crée un compte `client`; d’autres comptes sont créés par des parcours d’administration.
- Les mots de passe sont traités avec `bcryptjs`; le champ de mot de passe est configuré pour ne pas être sélectionné par défaut et le hachage est déclenché dans le modèle.
- Le middleware d’authentification recharge le compte et refuse un utilisateur désactivé.
- Le token est stocké dans `localStorage` par les applications Web et `SharedPreferences` par les applications Flutter.
- Aucun flux d’oubli de mot de passe autonome, de vérification email ou d’authentification multifactorielle n’a été trouvé. La réinitialisation admin n’équivaut pas à une récupération autonome.

## 3. Acteurs et rôles

| Rôle codé | Interface associée | Portée des permissions observées |
|---|---|---|
| `admin` | Admin Dashboard | Gestion globale, comptes, établissements, paiements/statistiques, demandes, paramètres et notifications |
| `restaurant_admin` | Restaurant Dashboard | Gestion de l’établissement associé, menu, commandes, portefeuille, promotions et notifications |
| `client` | Application client | Compte client, lecture des restaurants/menu, commande, historique et notifications personnelles |
| `livreur` | Application livreur | Profil livreur, missions disponibles/personnelles, acceptation, statut et position |

Les permissions de chaque endpoint sont détaillées dans [api_documentation.md](./api_documentation.md). La présence d’un rôle sur une route ne garantit pas que la ressource appartient bien au demandeur; le contrôle de propriété doit être vérifié séparément.

## 4. Protections et données

| Domaine | Contrôle identifié | Limite / statut |
|---|---|---|
| Validation des entrées | `express-validator` sur plusieurs opérations | La couverture varie selon les routes |
| En-têtes HTTP | Helmet activé | Content Security Policy désactivée; politique effective à définir |
| CORS | Liste d’origines depuis `CLIENT_URL` | En l’absence de variable, l’origine est permissive |
| Fichiers | Multer, stockage disque local, une image et limite 5 Mo observées | Contrôle de type réel, analyse antivirus, quotas et stockage distant à valider |
| Erreurs | Middleware central de traitement | Les clients mobiles absorbent certaines erreurs de polling/GPS sans message durable |
| Journaux | Morgan en développement | Politique de rétention, redaction et monitoring en production : À confirmer |
| Transport | URL API HTTP par défaut; clients mobiles construisent HTTP | TLS au reverse proxy/hébergement et HTTPS mobile : À confirmer |
| Secrets | Variables d’environnement, `.env.example` | Aucun coffre de secrets ou pipeline de provisionnement détecté |
| Données | Mot de passe haché; profils et commandes contiennent PII | Chiffrement au repos, sauvegardes, rétention et suppression : À confirmer |

Ne pas commiter les fichiers `.env`. Le README contient uniquement des valeurs d’exemple fictives et ne reprend aucune valeur réelle de configuration.

## 5. Points techniques à examiner

Les éléments suivants sont des risques ou incohérences à confirmer par les règles métier attendues et des tests ciblés; ils ne sont pas présentés comme une exploitation observée :

1. **Progression de commande :** `PATCH /api/orders/:id/status` requiert un JWT mais aucun rôle explicite n’est imposé par la route; la vérification d’autorisation métier doit être centralisée et testée.
2. **Statistiques :** les routes admettent l’exploitant; certaines lectures globales ou détaillées ne semblent pas toujours vérifier la propriété de l’établissement.
3. **Demandes de recharge :** la route « mine » repose sur un identifiant restaurant transmis par le client; vérifier l’appartenance à l’utilisateur authentifié.
4. **Promotions et affectation :** les permissions de routes et contrôles de propriété de service ne sont pas homogènes.
5. **Commandes multi-écritures :** débit de points, mouvement, commande et livraison ne sont pas couverts par une transaction MongoDB repérée; prévoir atomicité, idempotence ou compensation.
6. **Statut de paiement :** une livraison marquée terminée peut déclencher une mise à jour de statut payé, sans confirmation d’un prestataire externe identifié. La règle métier doit être confirmée.
7. **Données GPS :** une position est enregistrée, sans endpoint de lecture identifié pour le client; la finalité, le consentement, la fréquence et la durée de conservation sont à préciser.
8. **Promotions/frais :** les modèles/UI existent mais l’application au calcul de commande n’est pas identifiée.
9. **Disponibilité livreur :** le champ de disponibilité existe, mais il n’est pas appliqué uniformément aux chemins d’affectation.
10. **Upload :** les images sont stockées localement; les mesures de contrôle, purge, sauvegarde et accès public doivent être examinées.

## 6. Recommandations de validation

- Formaliser une matrice rôle × action × ressource et appliquer chaque contrôle côté serveur, y compris les contrôles de propriété.
- Ajouter des tests d’intégration négatifs pour les accès croisés entre clients, livreurs et restaurants.
- Restreindre CORS à des origines explicitement configurées dans tout environnement non local.
- Définir les paramètres Helmet/CSP, TLS, rotation du secret JWT et stratégie de stockage des secrets.
- Mettre en place journalisation avec redaction, audit des actions privilégiées et politique de conservation.
- Définir la politique de conservation et de protection des PII, des adresses et des positions GPS.
- Tester la cohérence des écritures multi-documents et les cas de retry/double soumission.
- Confirmer sauvegardes, restauration, contrôle des uploads et environnements de déploiement.

Ces recommandations ne signifient pas que les mécanismes sont déjà livrés. Les exigences de conformité et de sécurité attendues restent **À confirmer**.
