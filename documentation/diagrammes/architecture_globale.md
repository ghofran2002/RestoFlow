# Diagramme d’architecture globale

Les quatre clients utilisent le backend partagé. MongoDB conserve les données; le téléversement d’images est stocké localement dans le backend.

<!-- mermaid-checked: no \n, no em-dash/en-dash, no {} in labels, subgraphs are id["label"], arrows are -->|"label"|, all subgraphs closed by end, ids unique -->
```mermaid
flowchart TD
    subgraph ClientApps["Applications clientes"]
        AdminApp["Admin Dashboard React"]
        RestaurantApp["Restaurant Dashboard React"]
        CustomerApp["Application client Flutter"]
        DriverApp["Application livreur Flutter"]
    end
    subgraph BackendApp["Backend applicatif"]
        ExpressAPI["API Node.js Express"]
        Middleware["JWT et controle des roles"]
        Controllers["Controleurs HTTP"]
        Services["Services metier"]
        Mongoose["Modeles Mongoose"]
    end
    subgraph DataStores["Stockage"]
        MongoDB[("MongoDB")]
        LocalFiles[("Uploads locaux")]
    end

    AdminApp -->|"HTTP JSON JWT"| ExpressAPI
    RestaurantApp -->|"HTTP JSON JWT"| ExpressAPI
    CustomerApp -->|"HTTP JSON JWT"| ExpressAPI
    DriverApp -->|"HTTP JSON JWT"| ExpressAPI
    ExpressAPI --> Middleware
    Middleware --> Controllers
    Controllers --> Services
    Services --> Mongoose
    Mongoose -->|"operations de persistance"| MongoDB
    ExpressAPI -->|"images televersees"| LocalFiles
```

Consulter [architecture technique](../architecture.md) pour les responsabilités, versions, configuration et limites.
