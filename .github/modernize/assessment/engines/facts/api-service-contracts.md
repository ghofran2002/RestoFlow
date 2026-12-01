# API & Service Communication Contracts

The repository contains one shared REST API with 81 Express route declarations plus one health endpoint. Four client applications communicate synchronously over HTTP; no asynchronous broker or external service contract was identified.

## Service Catalog

| Service | Port | Category | Purpose |
|---|---:|---|---|
| `restoflow-backend` | `5000` by default | API / business | Shared REST API, authentication and domain operations |
| `admin-dashboard` | Vite default; may auto-select next port | Client | Platform administration |
| `restaurant-dashboard` | Vite default; may auto-select next port | Client | Restaurant operations |
| `restoflow_client` | No server port | Client | Customer ordering application |
| `restoflow_livreur` | No server port | Client | Delivery application |
| MongoDB | **À confirmer** | Infrastructure | Persistent document store configured through `MONGO_URI` |

No separate deployable business services, gateway, container orchestration, or deployment manifest was found in the repository.

## API Endpoints Inventory

There are more than 30 routes, so this table groups them by Express route module and lists representative endpoints. The complete method/path/role table is maintained in [`documentation/api_documentation.md`](../../../../../documentation/api_documentation.md).

| Service / controller group | Method and representative path | Request type | Response type |
|---|---|---|---|
| Health | `GET /api/health` | None | JSON health message |
| Auth | `POST /api/auth/register`, `POST /api/auth/login` | JSON body | JSON user/session result |
| Restaurants | `GET /api/restaurants`, `PATCH /api/restaurants/:id/profile` | Path/body as applicable | JSON restaurant |
| Menu | `GET /api/restaurants/:restaurantId/products`, `POST /api/restaurants/:restaurantId/products` | Path/body | JSON category/product data |
| Orders | `POST /api/orders`, `GET /api/orders/:id`, `PATCH /api/orders/:id/status` | JSON body/path | JSON order or error |
| Deliveries | `GET /api/deliveries/available`, `POST /api/deliveries/:id/accept` | Path and authenticated identity | JSON delivery |
| Users | `GET /api/users/clients`, `PATCH /api/users/livreurs/me` | Query/path/body | JSON user data |
| Statistics | `GET /api/stats/dashboard`, `GET /api/stats/restaurants/:id/export` | Query/path | JSON aggregates or CSV |
| Payments | `GET /api/payments`, `GET /api/payments/stats` | Query | JSON results based on payment-related order fields |
| Notifications | `GET /api/notifications/mine`, `POST /api/notifications` | Body/path | JSON notification data |
| Upload | `POST /api/upload`, `DELETE /api/upload/:filename` | Multipart file/path | JSON local file reference or deletion result |
| Wallet | `POST /api/wallet/requests`, `PATCH /api/wallet/requests/:id/approve` | Body/path | JSON request result |
| Promotions | `GET /api/restaurants/:restaurantId/promotions`, `PATCH /api/promotions/:promotionId` | Path/body | JSON promotion data |
| Platform settings | `GET /api/settings/commission`, `PATCH /api/settings/commission` | Body | JSON setting |

Observed methods are `GET`, `POST`, `PATCH` and `DELETE`; no `PUT` route was found. There is no URL or header-based API versioning scheme. DTO/request class names are not defined; request validation is implemented on selected Express routes.

## Management & Observability Endpoints

| Service | Endpoint | Custom metrics |
|---|---|---|
| Backend | `GET /api/health` | None identified |

No metrics export, tracing endpoint, Swagger UI, or separate readiness probe was identified. The health handler only reports API process response and does not establish database readiness.

## DTOs & Contracts

The API does not define dedicated DTO classes or a generated schema in the files examined. Controllers accept JSON or multipart input and return controller-specific JSON values, frequently containing `success` and resource data. Mongoose documents are used in the domain/data layer; order line items are embedded snapshots. See [`documentation/base_de_donnees.md`](../../../../../documentation/base_de_donnees.md) for entities and fields.

The statistics export route returns CSV. No OpenAPI, Swagger, GraphQL, protobuf, or immutable contract type was found. Serialization is the standard Express JSON response path; no custom JSON serializer configuration was identified.

## Communication Patterns

- **Synchronous:** browser/mobile clients call the backend over HTTP; backend services call Mongoose models synchronously.
- **Asynchronous:** no message broker, event bus, webhook, or background queue was identified.
- **Polling:** some order and notification views periodically request updates. No WebSocket/SSE channel was found.
- **Resilience:** no retry policy, circuit breaker, bulkhead, service discovery, or client-side load balancing framework was identified.
- **Gateway:** no separate API gateway or downstream business service aggregation was found; Express is the single API entry point.
- **Startup:** MongoDB must be reachable before the backend completes database initialization; clients then call the API. No readiness/wait orchestration is configured in the repository.
- **Security:** JWT Bearer authentication and role guards are implemented. TLS termination is not configured in the app source; deployment TLS is **À confirmer**. Mobile clients currently form HTTP URLs.

## Service Technology Matrix

| Service | Web | Data access | Discovery | Gateway | Health | Cache | Metrics |
|---|---|---|---|---|---|---|---|
| Backend | Express | Mongoose | None identified | Single API entry | Custom `/api/health` | None identified | None identified |
| Admin dashboard | React/Vite | Axios to backend | None | None | None | None identified | None identified |
| Restaurant dashboard | React/Vite | Axios to backend | None | None | None | None identified | None identified |
| Client app | Flutter | Dio to backend | None | None | None | None identified | None identified |
| Driver app | Flutter | Dio to backend | None | None | None | None identified | None identified |

## Service Communication Sequence

<!-- mermaid-checked: every participant uses `participant Id as "Label"`, no \n in aliases/messages/notes, every alt/opt/loop closed by end, no `:` inside any alias -->
```mermaid
sequenceDiagram
    participant Client as "Customer application"
    participant API as "Express API"
    participant Auth as "JWT middleware"
    participant Order as "Order controller"
    participant Service as "Order service"
    participant DB as "MongoDB through Mongoose"

    Client->>API: POST /api/orders with Bearer token
    API->>Auth: Verify token and active account
    alt Authentication rejected
        Auth-->>API: Unauthorized result
        API-->>Client: HTTP error response
    else Authentication accepted
        Auth-->>API: Authenticated user
        API->>Order: Validate and dispatch request
        Order->>Service: Create order for user
        Service->>DB: Read restaurant and product data
        DB-->>Service: Current documents
        alt Business validation fails
            Service-->>Order: Domain error
            Order-->>API: Error response
            API-->>Client: HTTP error response
        else Business validation succeeds
            Service->>DB: Persist order with item snapshots
            DB-->>Service: Created order
            Service-->>Order: Created order data
            Order-->>API: JSON result
            API-->>Client: Created order response
        end
    end
```

The backend has no confirmed transaction boundary for the later point debit, delivery creation, and order status update. The diagram shows the creation request only; it does not imply a retry or atomicity guarantee.
