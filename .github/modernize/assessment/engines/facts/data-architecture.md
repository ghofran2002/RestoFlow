# Data Architecture & Persistence Layer

The persistence layer consists of one MongoDB database accessed by the Express backend through Mongoose. Twelve Mongoose models represent accounts, restaurants, menus, orders, delivery, wallets, promotions, notifications, and platform settings.

## Database Configuration

| Service/Module | DB Type | Profile | Driver | Connection | Migration Tool |
|---|---|---|---|---|---|
| Backend | MongoDB | Runtime configuration via `MONGO_URI` | Mongoose | Environment variable; actual deployment URI not inspected | None identified |

MongoDB server version, replica-set configuration, backup strategy, and production URI are **À confirmer**. No schema migration tool, seed script, cache, or Mongoose transaction session was identified. The example database URI is local-development configuration only.

## Data Ownership per Service

| Service | Tables/collections owned | ORM framework | Caching | Notes |
|---|---|---|---|---|
| `restoflow-backend` | `User`, `Restaurant`, `Category`, `Product`, `Order`, `Delivery`, `Wallet`, `PointMovement`, `WalletRequest`, `Promotion`, `Notification`, `PlatformSetting` | Mongoose | None identified | Single API service owns persistence and exposes it to clients |
| `admin-dashboard` | None | None | None identified | Reads/writes through Axios API client |
| `restaurant-dashboard` | None | None | None identified | Reads/writes through Axios API client |
| `restoflow_client` | None | None | None identified | Reads/writes through Dio API client |
| `restoflow_livreur` | None | None | None identified | Reads/writes through Dio API client |

## Entity Model

ObjectId references are application-level references, not SQL foreign keys. `Order.items` and delivery coordinates are embedded data, not separate MongoDB collections.

<!-- mermaid-checked: every attribute is `<type> <name> [<key>] ["<description>"]` with at most one of PK/FK/UK, no \n in descriptions, no {} in descriptions, every relationship label is double-quoted -->
```mermaid
erDiagram
    USER ||--o{ RESTAURANT : "owns"
    USER ||--o{ ORDER : "places"
    USER ||--o{ DELIVERY : "receives or delivers"
    USER ||--o{ NOTIFICATION : "receives or authors"
    USER ||--o{ POINT_MOVEMENT : "authors"
    RESTAURANT ||--o{ CATEGORY : "has"
    RESTAURANT ||--o{ PRODUCT : "offers"
    RESTAURANT ||--o{ ORDER : "receives"
    RESTAURANT ||--o{ DELIVERY : "serves"
    RESTAURANT ||--o| WALLET : "owns"
    RESTAURANT ||--o{ POINT_MOVEMENT : "records"
    RESTAURANT ||--o{ WALLET_REQUEST : "requests"
    RESTAURANT ||--o{ PROMOTION : "defines"
    CATEGORY ||--o{ PRODUCT : "groups"
    ORDER ||--o| DELIVERY : "is delivered by"
    ORDER o|--o{ POINT_MOVEMENT : "may cause"
    WALLET ||--o{ POINT_MOVEMENT : "tracks"
    USER o|--o{ WALLET_REQUEST : "reviews"
    USER o|--o{ NOTIFICATION : "is recipient"

    USER {
        objectId id PK
        string name
        string email UK
        string password "bcrypt hash; excluded by default"
        string role
        string phone
        objectId restaurantId FK
    }
    RESTAURANT {
        objectId id PK
        objectId ownerId FK
        string name
        string status
        objectId walletId FK
        string address
    }
    CATEGORY {
        objectId id PK
        objectId restaurantId FK
        string name
        bool isActive
    }
    PRODUCT {
        objectId id PK
        objectId restaurantId FK
        objectId categoryId FK
        string name
        decimal price
        bool isAvailable
    }
    ORDER {
        objectId id PK
        string orderNumber UK
        objectId clientId FK
        objectId restaurantId FK
        objectId deliveryId FK
        string items "embedded product snapshots"
        decimal totalAmount
        string status
    }
    DELIVERY {
        objectId id PK
        objectId orderId FK
        objectId restaurantId FK
        objectId clientId FK
        objectId livreurId FK
        string status
        string currentPosition "embedded coordinates"
    }
    WALLET {
        objectId id PK
        objectId restaurantId FK
        decimal balance
    }
    POINT_MOVEMENT {
        objectId id PK
        objectId walletId FK
        objectId restaurantId FK
        objectId authorId FK
        objectId orderId FK
        decimal amount
        string type
    }
    WALLET_REQUEST {
        objectId id PK
        objectId restaurantId FK
        objectId reviewedBy FK
        decimal amount
        string status
    }
    PROMOTION {
        objectId id PK
        objectId restaurantId FK
        string code
        decimal discountPercent
        bool isActive
    }
    NOTIFICATION {
        objectId id PK
        objectId recipientId FK
        objectId authorId FK
        string recipientRole
        string title
        bool isRead
    }
    PLATFORM_SETTING {
        objectId id PK
        string key UK
        decimal commissionRate
    }
```

## Key Repository Methods

No repository interfaces or dedicated repository layer were found. Mongoose model queries are called from services and controllers; representative query patterns include:

| Service/module | Repository | Notable methods/patterns | Purpose |
|---|---|---|---|
| Orders | `orderService` using `Order`, `Product`, `Restaurant`, `User` | `find`, `findById`, create/save, population | Load order inputs, calculate server-side price, persist and retrieve orders |
| Deliveries | `deliveryService` using `Delivery`, `Order` | `find`, conditional `findOneAndUpdate`, population | List missions and claim only when delivery is still available |
| Wallet/points | `walletService` and `pointService` using `Wallet`, `WalletRequest`, `PointMovement` | Find/update and create movement/request | Update balance and review recharge requests |
| Restaurants/menu | Restaurant and menu services using `Restaurant`, `Category`, `Product` | Find by identifier, filters, create/update/delete | Manage establishments and catalogue |
| Statistics | `statsService` using aggregate queries on orders and related models | Aggregation pipelines | Produce dashboard, sales, customer, and delivery aggregates |

No custom repository API, bulk repository method, or transaction annotation exists; multi-document write sequences are not wrapped in a transaction session in the inspected source.

## Caching Strategy

No Redis, in-process cache provider, Mongoose query cache, or explicit cache-aside/read-through layer was identified. Some clients retain session/profile state locally and periodically poll the API; this is client state and refresh behavior, not a shared data cache.

## Data Ownership Boundaries

All persistent collections are owned by one backend and one MongoDB connection. The four clients do not connect directly to MongoDB; they call the backend REST API. There are no independent microservices, database-per-service boundaries, cross-service REST calls, or CQRS read models identified. Some aggregate statistics are calculated from the shared MongoDB data through Mongoose aggregation.

### Data Classification & Sensitivity

| Entity | Sensitive fields | Classification | Controls in place |
|---|---|---|---|
| `User` | Name, email, phone, address, CIN, vehicle data, password hash | PII | Password hashed with bcryptjs and excluded from default selection; field-level encryption/masking not identified |
| `Restaurant` | Email, phone, address and coordinates | PII / location | Application access control; at-rest and field encryption **À confirmer** |
| `Order` | Customer reference, delivery address, phone, notes and history | PII | JWT-protected routes; resource isolation is inconsistent and needs validation |
| `Delivery` | Current position, customer and delivery details | Personal location data | Driver route authorization; retention and encryption **À confirmer** |
| Payment data | No separate payment model or card fields found | No PCI data detected in inspected schemas | Payment processor and card storage not identified |
| Health data | None found in inspected models | No PHI detected | Not applicable |

See `documentation/base_de_donnees.md` and `documentation/securite.md` for the French project-facing versions.
