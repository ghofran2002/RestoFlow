# Installation et lancement de RestoFlow

## 1. Périmètre et prérequis

Ce guide décrit le démarrage local des cinq sous-projets. Il n’atteste pas qu’une installation, un build ou un parcours fonctionnel a été exécuté pendant la rédaction.

| Outil | Version constatée | Remarque |
|---|---|---|
| Node.js | `24.21.0` | Relevé dans l’environnement local; aucune version minimale déclarée dans `package.json` |
| npm | `11.19.0` | Relevé localement; lockfiles npm présents |
| Flutter | `3.47.9` | Relevé localement |
| Dart | `3.13.7` | Contrainte `^3.13.7` dans les manifests mobiles |
| MongoDB | **À confirmer** | Le serveur doit être accessible via `MONGO_URI`; version serveur non déclarée |
| Android SDK | **À confirmer** | Requis pour émulateur/appareil Android |

Utilisez un terminal PowerShell par processus. Exécutez les commandes depuis `C:\Users\mejaouel\Desktop\globo`.

## 2. Installer le backend

```powershell
cd .\restoflow-backend
npm install
Copy-Item .env.example .env
```

Renseignez le `.env` localement à partir des besoins de développement. Exemple fictif :

```dotenv
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/restoflow
JWT_SECRET=replace-this-example-with-a-local-random-secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173,http://localhost:5174
```

Démarrez ensuite l’API :

```powershell
npm run dev
```

Le script `start` est également déclaré pour un démarrage sans Nodemon. Une fois le serveur lancé, le health check est `http://localhost:5000/api/health`.

## 3. Installer et lancer les dashboards Web

Dans un terminal :

```powershell
cd .\admin-dashboard
npm install
npm run dev
```

Dans un autre terminal :

```powershell
cd .\restaurant-dashboard
npm install
npm run dev
```

Les scripts `build`, `lint` et `preview` sont aussi déclarés dans ces deux applications. Vite choisit un port disponible; l’URL affichée au lancement fait foi. Les origines effectivement utilisées doivent être incluses dans `CLIENT_URL`.

La configuration API côté client Web utilise `VITE_API_URL`; le défaut observé est `http://localhost:5000/api`. Ne placez pas de secret dans une variable `VITE_*`, car ces variables peuvent être incorporées au bundle client.

## 4. Installer et lancer les applications Flutter

Dépendances :

```powershell
cd .\restoflow_client
flutter pub get
```

```powershell
cd .\restoflow_livreur
flutter pub get
```

Démarrage, chacun dans un terminal :

```powershell
flutter devices
flutter run
```

Les deux apps prennent les paramètres de connexion à l’API via `--dart-define=API_HOST=...`, `--dart-define=API_PORT=...` et `--dart-define=API_ENV=...`. Exemple pour reconstruire une application client avec l’hôte spécial de l’émulateur Android :

```powershell
flutter run --dart-define=API_HOST=10.0.2.2 --dart-define=API_PORT=5000
```

Pour un appareil physique, utilisez l’adresse LAN du poste qui exécute l’API et vérifiez le pare-feu. Les apps mobiles construisent une URL HTTP dans le code inspecté; l’usage HTTPS en production est **À confirmer** et peut nécessiter un changement applicatif.

## 5. Ordre de démarrage et diagnostic

1. Démarrer le service MongoDB et vérifier que l’URI configurée y donne accès.
2. Démarrer l’API backend.
3. Vérifier `GET /api/health`.
4. Démarrer les dashboards Web ou applications mobiles.
5. Vérifier l’URL API et les origines CORS adaptées à l’environnement.

L’endpoint de santé confirme uniquement que l’API répond; il ne constitue pas un contrôle de disponibilité de MongoDB. Aucun mécanisme de health probe de déploiement n’a été identifié.

## 6. Tests et scripts

| Projet | Commandes déclarées |
|---|---|
| Backend | `npm run dev`, `npm start`; pas de script test/lint identifié |
| Dashboards | `npm run dev`, `npm run build`, `npm run lint`, `npm run preview` |
| Flutter | `flutter pub get`, `flutter test`; tests actuels sont des placeholders |

Ces instructions ne signifient pas que les commandes ont été exécutées. Aucun test ou build n’a été effectué pendant la passe documentaire.

## 7. Configuration de production

Hébergement, domaine, TLS, stockage d’images distant, variables de production, sauvegardes et automatisation CI/CD : **À confirmer**. Les exemples ci-dessus sont strictement destinés au développement local.
