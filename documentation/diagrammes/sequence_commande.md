# Diagramme de séquence — création et acceptation d’une commande

Le diagramme décrit le parcours implémenté dans les sources, y compris les écritures successives non transactionnelles à l’acceptation.

<!-- mermaid-checked: every participant uses `participant Id as "Label"`, no \n in aliases/messages/notes, every alt/opt/loop closed by end, no `:` inside any alias -->
```mermaid
sequenceDiagram
    participant Client as "Client"
    participant App as "Application Flutter client"
    participant API as "API Express"
    participant Auth as "Middleware JWT"
    participant Service as "Order service"
    participant DB as "MongoDB via Mongoose"
    participant Owner as "Exploitant"

    Client->>App: Choisir restaurant articles et adresse
    App->>API: POST /api/orders avec jeton Bearer
    API->>Auth: Verifier jeton et compte actif
    Auth-->>API: Identite client authentifiee
    API->>Service: Creer commande pour le client
    Service->>DB: Lire client restaurant et produits
    DB-->>Service: Donnees persistantes actuelles
    Service->>Service: Verifier telephone points et produits
    alt Validation ou regle metier refusee
        Service-->>API: Retourner erreur metier
        API-->>App: Reponse HTTP en erreur
        App-->>Client: Afficher erreur
    else Validation acceptee
        Service->>DB: Enregistrer commande et snapshots articles
        DB-->>Service: Commande persistee
        Service-->>API: Retourner commande creee
        API-->>App: Reponse de commande creee
        App-->>Client: Afficher statut de commande
        Owner->>API: PATCH /api/orders/:id/status avec accepted
        API->>Service: Mettre a jour statut commande
        Service->>DB: Debiter portefeuille et creer mouvement points
        Service->>DB: Creer livraison disponible
        Service->>DB: Enregistrer commande acceptee
        Note over Service,DB: Ces ecritures ne sont pas dans une transaction MongoDB.
    end
```

Les promotions et frais de livraison ne sont pas inclus dans le total observé de la commande. Le paiement à la livraison ne démontre pas qu’un encaissement a été confirmé.
