# Architecture Diagram

RestoFlow is composed of four user-facing applications and one shared API. The diagrams summarize the application layers and the principal interactions found in the repository.

## Application Architecture

<!-- mermaid-checked: no \n, no em-dash/en-dash, no {} in labels, subgraphs are id["label"], arrows are -->|"label"|, all subgraphs closed by end, ids unique -->
```mermaid
flowchart TD
    subgraph ClientLayer["Client applications"]
        AdminApp["Admin Dashboard React"]
        RestaurantApp["Restaurant Dashboard React"]
        CustomerApp["Customer Flutter app"]
        DriverApp["Driver Flutter app"]
    end
    subgraph ApiLayer["API application"]
        ExpressApi["Node.js Express REST API"]
        Middleware["JWT role and validation middleware"]
        Controllers["HTTP controllers"]
        Services["Business services"]
        Mongoose["Mongoose models"]
    end
    subgraph DataLayer["Data and file storage"]
        MongoDB[("MongoDB")]
        UploadFiles[("Local uploaded images")]
    end

    AdminApp -->|"HTTP JSON JWT"| ExpressApi
    RestaurantApp -->|"HTTP JSON JWT"| ExpressApi
    CustomerApp -->|"HTTP JSON JWT"| ExpressApi
    DriverApp -->|"HTTP JSON JWT"| ExpressApi
    ExpressApi --> Middleware
    Middleware --> Controllers
    Controllers --> Services
    Services --> Mongoose
    Mongoose -->|"MongoDB operations"| MongoDB
    ExpressApi -->|"Multer image storage"| UploadFiles
```

### Technology Stack Summary

| Layer | Technology | Version | Purpose |
|---|---|---|---|
| Admin Web | React, Vite, Axios | React `19.3.1`, Vite `8.3.4` resolved | Administration SPA and HTTP client |
| Restaurant Web | React, Vite, Axios | React `19.3.1`, Vite `8.3.5` resolved | Restaurant-management SPA |
| Mobile | Flutter, Dart, Dio, Provider, GoRouter | Flutter `3.47.9` and Dart `3.13.7` locally observed | Client and delivery applications |
| API | Node.js, Express | Node `24.21.0` locally observed; Express `5.3.0` resolved | REST endpoints and business operations |
| Persistence | MongoDB, Mongoose | Mongoose `9.12.1` resolved; MongoDB server version not declared | Document persistence |
| File storage | Multer and local filesystem | Multer `2.5.0` resolved | Image upload and static delivery |

Versions resolved from lockfiles are distinct from environment runtime versions. See `documentation/architecture.md` for declared ranges and details.

### Data Storage & External Services

MongoDB is the only persistent data store identified, accessed by the API through Mongoose. Uploaded images are stored on the backend filesystem and exposed through `/uploads`. No cache, message broker, external payment processor, email/SMS/push provider, map service, or remote object-storage integration was found. Hosting and any infrastructure outside the repository are **À confirmer**.

### Key Architectural Decisions

- Four independent clients share a single HTTP API and data model.
- The backend separates routes, controllers, services, Mongoose models, and middleware.
- Client updates for some order and notification views use periodic polling; no WebSocket/SSE channel was identified.

## Component Relationships

<!-- mermaid-checked: no \n, no em-dash/en-dash, no {} in labels, subgraphs are id["label"], arrows are -->|"label"|, all subgraphs closed by end, ids unique -->
```mermaid
flowchart LR
    subgraph cPresentation["Presentation"]
        cAdmin["Admin React pages"]
        cRestaurant["Restaurant React pages"]
        cCustomer["Customer Flutter screens"]
        cDriver["Driver Flutter screens"]
        cWebApi["Axios API clients"]
        cMobileApi["Dio API clients"]
    end
    subgraph cBusiness["API business layer"]
        cRoutes["Express route groups"]
        cControllers["Controllers"]
        cServices["Services"]
        cAuth["JWT authentication"]
        cRoles["Role authorization"]
        cValidation["Request validation"]
        cErrors["Error middleware"]
    end
    subgraph cPersistence["Persistence and files"]
        cModels["Mongoose models"]
        cMongo[("MongoDB")]
        cUploads[("Local uploads")]
    end

    cAdmin --> cWebApi
    cRestaurant --> cWebApi
    cCustomer --> cMobileApi
    cDriver --> cMobileApi
    cWebApi -->|"HTTP JSON"| cRoutes
    cMobileApi -->|"HTTP JSON"| cRoutes
    cRoutes --> cControllers
    cControllers --> cServices
    cServices --> cModels
    cModels -->|"CRUD queries"| cMongo
    cControllers -->|"file operations"| cUploads
    cAuth -.->|"protects requests"| cRoutes
    cRoles -.->|"checks role"| cRoutes
    cValidation -.->|"validates payloads"| cRoutes
    cErrors -.->|"handles failures"| cRoutes
```

### Component Inventory

| Component | Layer | Type | Responsibility |
|---|---|---|---|
| Admin Dashboard pages | Presentation | React SPA | Platform administration |
| Restaurant Dashboard pages | Presentation | React SPA | Restaurant operations |
| Client screens | Presentation | Flutter app | Restaurant browsing and ordering |
| Driver screens | Presentation | Flutter app | Delivery mission and status interaction |
| Axios / Dio clients | Presentation integration | HTTP clients | API requests and JWT transport |
| Express route groups | API | Routes | HTTP method/path mapping and route guards |
| Controllers | API | HTTP adapters | Parse requests and produce responses |
| Services | Business logic | Services | Coordinate business rules and model access |
| JWT and role middleware | Cross-cutting | Middleware | Authenticate requests and apply route roles |
| Validation middleware | Cross-cutting | Middleware | Return validation errors for configured routes |
| Error middleware | Cross-cutting | Middleware | Normalize uncaught API errors |
| Mongoose models | Data access | ODM schemas | Define documents and database queries |
| MongoDB | Data storage | Document database | Persist application records |
| Local uploads | Infrastructure | Filesystem | Store uploaded images |
