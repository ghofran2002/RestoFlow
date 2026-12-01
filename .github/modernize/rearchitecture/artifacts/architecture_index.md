# Architecture index

## Implementation Guide

This index is not the full contract. Do not implement from this file alone; follow the artifact paths below.

### Global artifacts

- `unit_graph.yaml`: entrypoints, dependencies and API/page boundaries.
- `migration_boundary.yaml`: bounded correction scope; `must_rewrite` is authoritative and source anchors are not rewrite targets.
- `wire_contracts.yaml`: preserved REST and upload contracts; filter by `unit`.
- `shared_modules.yaml`: shared-module registry; currently empty because no source file is shared across analyzed deployables.
- `cross_unit_state.yaml`: implicit state flows; currently empty after static scan.

### Unit: backend-http-api

- Trigger: Express JSON API below `/api`.
- Read `units/backend-http-api/behavior.yaml` and `units/backend-http-api/bindings.yaml`.
- Filter `wire_contracts.yaml` where `unit: backend-http-api`.
- Completion evidence: report preserved route/error/auth contracts and backend syntax/runtime checks.

### Unit: admin-dashboard

- Trigger: React routes declared in `admin-dashboard/src/App.jsx`.
- Read the unit behavior, bindings and decomposition artifacts.
- Filter global rows where `unit: admin-dashboard` or where the unit depends on `backend-http-api`.
- Completion evidence: report route preservation and lint/build output.

### Unit: restaurant-dashboard

- Trigger: React routes declared in `restaurant-dashboard/src/App.jsx`.
- Read the unit behavior, bindings and decomposition artifacts.
- Filter global rows where `unit: restaurant-dashboard` or where the unit depends on `backend-http-api`.
- Completion evidence: report role guard preservation and lint/build output.

### Unit: client-mobile

- Trigger: GoRouter pages declared in `restoflow_client/lib/main.dart`.
- Read the unit behavior, bindings and decomposition artifacts.
- Filter global rows where `unit: client-mobile` or where the unit depends on `backend-http-api`.
- Completion evidence: report auth/cart/order behavior and Flutter analyze/test output.

### Unit: livreur-mobile

- Trigger: GoRouter pages declared in `restoflow_livreur/lib/main.dart`.
- Read the unit behavior, bindings and decomposition artifacts.
- Filter global rows where `unit: livreur-mobile` or where the unit depends on `backend-http-api`.
- Completion evidence: report delivery/auth behavior and Flutter analyze/test output.
