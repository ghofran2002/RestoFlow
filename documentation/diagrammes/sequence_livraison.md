# Diagramme de séquence — prise en charge et livraison

La position est envoyée périodiquement pendant que l’écran de détail du livreur reste ouvert. Aucune route de lecture de cette position par l’application client n’a été identifiée.

<!-- mermaid-checked: every participant uses `participant Id as "Label"`, no \n in aliases/messages/notes, every alt/opt/loop closed by end, no `:` inside any alias -->
```mermaid
sequenceDiagram
    participant Driver as "Livreur"
    participant App as "Application Flutter livreur"
    participant API as "API Express"
    participant Service as "Delivery service"
    participant DB as "MongoDB via Mongoose"
    participant Client as "Application client"

    Driver->>App: Ouvrir les livraisons disponibles
    App->>API: GET /api/deliveries/available
    API->>Service: Lister les livraisons disponibles
    Service->>DB: Lire les livraisons disponibles
    DB-->>Service: Missions disponibles
    Service-->>API: Retourner la liste des missions
    API-->>App: Liste des livraisons
    Driver->>App: Accepter une livraison
    App->>API: POST /api/deliveries/:id/accept
    API->>Service: Accepter pour le livreur authentifie
    Service->>DB: Revendiquer si statut disponible
    DB-->>Service: Livraison acceptee ou conflit
    Service-->>API: Retourner livraison mise a jour
    API-->>App: Confirmation de livraison acceptee
    loop Tant que l'ecran de detail reste ouvert
        App->>API: PATCH /api/deliveries/:id/position
        API->>Service: Verifier affectation et enregistrer coordonnees
        Service->>DB: Enregistrer position courante
    end
    Driver->>App: Signaler prise en charge puis livraison
    App->>API: PATCH /api/deliveries/:id/status
    API->>Service: Mettre a jour livraison et commande
    Service->>DB: Enregistrer les statuts
    Service-->>API: Retourner livraison mise a jour
    API-->>App: Reponse avec statut mis a jour
    loop Rafraichissement periodique du statut
        Client->>API: GET /api/orders/:id
        API-->>Client: Statut de commande uniquement
    end
```

Le client peut rafraîchir le statut de commande; l’API inspectée n’expose pas de lecture client de la position GPS.
