# Existing data model

The backend persists MongoDB documents through Mongoose models. The principal entities are:

- `User`: identity, role, account status, restaurant association and livreur profile fields.
- `Restaurant`: restaurant profile, status and owner-related data.
- `Category` and `Product`: menu hierarchy and product details.
- `Order`: client, restaurant, items, delivery address, status and payment-related order data.
- `Delivery`: delivery assignment, status and geolocation data.
- `Notification`: recipient, message and read state.
- `Promotion`: restaurant promotion rules and active period.
- `Wallet`, `WalletRequest` and `PointMovement`: restaurant balances, recharge requests and point ledger.

Relationships are represented by MongoDB ObjectId references in the model schemas. Transactions are implemented in service workflows where the source explicitly starts a Mongoose session; no relational schema is present in the repository.
