# Project structure

Globo is a full-stack monorepo composed of one central Express/Mongoose backend, two React/Vite web applications, and two Flutter mobile applications.

## Deployable applications

- `restoflow-backend`: HTTP API, authentication, role authorization, persistence, uploads and domain services.
- `admin-dashboard`: Super Admin React interface.
- `restaurant-dashboard`: Restaurant Owner React interface.
- `restoflow_client`: Client Flutter application for browsing, checkout and order tracking.
- `restoflow_livreur`: Delivery driver Flutter application for accepting and updating deliveries.

## Backend layers

- `src/routes`: route declarations and request validation.
- `src/controllers`: HTTP adapters and response envelopes.
- `src/services`: business workflows and persistence orchestration.
- `src/models`: Mongoose schemas and persisted entities.
- `src/middleware`: authentication, roles, validation, uploads and error handling.
- `src/config`, `src/utils`: database, JWT and domain constants.

## Frontend layers

Both React applications use `src/pages`, `src/components`, `src/api`, `src/context` and `src/hooks`.
Both Flutter applications use `lib/api`, `lib/models`, `lib/providers`, `lib/screens`, `lib/theme` and `lib/utils`.
