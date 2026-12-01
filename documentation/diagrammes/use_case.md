# Diagramme de cas d’utilisation

Diagramme synthétique des rôles et parcours présents dans les interfaces et l’API. Il ne représente pas des permissions supplémentaires au-delà des contrôles du code.

<!-- mermaid-checked: no \n, no em-dash/en-dash, no {} in labels, subgraphs are id["label"], arrows are -->|"label"|, all subgraphs closed by end, ids unique -->
```mermaid
flowchart LR
    Admin["Administrateur"]
    Owner["Exploitant restaurant"]
    Client["Client"]
    Driver["Livreur"]

    subgraph System["Systeme RestoFlow"]
        Login["Se connecter"]
        ManageRestaurants["Gerer les restaurants"]
        ManageUsers["Gerer clients et livreurs"]
        GlobalStats["Consulter statistiques globales"]
        Wallet["Gerer points et demandes"]
        Commission["Configurer la commission"]
        Broadcast["Envoyer des notifications"]
        Menu["Gerer categories et produits"]
        Orders["Consulter et faire progresser les commandes"]
        Assign["Affecter un livreur"]
        Profile["Gerer le profil restaurant"]
        Promotions["Gerer les promotions"]
        RestaurantStats["Consulter ventes et clients"]
        Browse["Consulter restaurants et menus"]
        CreateOrder["Creer une commande"]
        Track["Consulter le statut de commande"]
        History["Consulter commandes et notifications"]
        DriverProfile["Gerer profil et disponibilite"]
        Accept["Consulter et accepter une livraison"]
        Progress["Mettre a jour la livraison"]
        Position["Partager une position GPS"]
    end

    Admin --> Login
    Admin --> ManageRestaurants
    Admin --> ManageUsers
    Admin --> GlobalStats
    Admin --> Wallet
    Admin --> Commission
    Admin --> Broadcast
    Admin --> Orders

    Owner --> Login
    Owner --> Menu
    Owner --> Orders
    Owner --> Assign
    Owner --> Profile
    Owner --> Promotions
    Owner --> RestaurantStats
    Owner --> Wallet
    Owner --> History

    Client --> Login
    Client --> Browse
    Client --> CreateOrder
    Client --> Track
    Client --> History

    Driver --> Login
    Driver --> DriverProfile
    Driver --> Accept
    Driver --> Progress
    Driver --> Position

    Track -.-> Progress
```

Le client consulte le statut de commande; aucune lecture de position du livreur côté client n’a été identifiée.
