# Diagramme de classes métier

Le diagramme reprend les modèles Mongoose et la structure imbriquée des articles de commande. `OrderItem` est un sous-document incorporé et non une collection autonome. Aucun modèle de paiement distinct n’a été trouvé.

```mermaid
classDiagram
    class User {
      +ObjectId _id
      +string name
      +string email
      +string password
      +string role
      +string phone
      +ObjectId restaurantId
      +boolean isActive
      +string cin
      +object address
      +string vehicleType
      +string vehiclePlate
      +boolean isAvailable
    }

    class Restaurant {
      +ObjectId _id
      +string name
      +string email
      +string status
      +ObjectId ownerId
      +ObjectId walletId
      +object address
      +number deliveryFee
      +object openingHours
    }

    class Category {
      +ObjectId _id
      +ObjectId restaurantId
      +string name
      +number order
      +boolean isActive
    }

    class Product {
      +ObjectId _id
      +ObjectId restaurantId
      +ObjectId categoryId
      +string name
      +number price
      +boolean isAvailable
    }

    class Order {
      +ObjectId _id
      +string orderNumber
      +ObjectId clientId
      +ObjectId restaurantId
      +OrderItem[] items
      +number subtotal
      +number totalAmount
      +number commissionRate
      +number commissionAmount
      +string status
      +string paymentStatus
      +ObjectId deliveryId
    }

    class OrderItem {
      +ObjectId productId
      +string nameSnapshot
      +number priceSnapshot
      +number quantity
    }

    class Delivery {
      +ObjectId _id
      +ObjectId orderId
      +ObjectId restaurantId
      +ObjectId clientId
      +ObjectId livreurId
      +string status
      +object currentPosition
      +Date acceptedAt
      +Date deliveredAt
    }

    class Wallet {
      +ObjectId _id
      +ObjectId restaurantId
      +number balance
    }

    class PointMovement {
      +ObjectId _id
      +ObjectId walletId
      +ObjectId restaurantId
      +string type
      +number amount
      +string reason
      +ObjectId authorId
      +ObjectId orderId
    }

    class WalletRequest {
      +ObjectId _id
      +ObjectId restaurantId
      +number amount
      +string status
      +ObjectId reviewedBy
      +Date reviewedAt
    }

    class Promotion {
      +ObjectId _id
      +ObjectId restaurantId
      +string code
      +number discountPercent
      +Date startDate
      +Date endDate
      +boolean isActive
    }

    class Notification {
      +ObjectId _id
      +ObjectId recipientId
      +string recipientRole
      +string title
      +string message
      +ObjectId authorId
      +boolean isRead
    }

    class PlatformSetting {
      +ObjectId _id
      +string key
      +number commissionRate
    }

    User "1" --> "0..*" Order : clientId
    User "1" --> "0..*" Delivery : livreurId
    User "1" --> "0..*" Notification : recipient or author
    User "1" --> "0..*" Restaurant : ownerId
    Restaurant "1" --> "0..*" Category : restaurantId
    Restaurant "1" --> "0..*" Product : restaurantId
    Restaurant "1" --> "0..*" Order : restaurantId
    Restaurant "1" --> "0..*" Delivery : restaurantId
    Restaurant "1" --> "0..*" Promotion : restaurantId
    Restaurant "1" --> "0..1" Wallet : walletId or restaurantId
    Category "1" --> "0..*" Product : categoryId
    Order "1" *-- "1..*" OrderItem : embedded items
    Product "1" --> "0..*" OrderItem : productId snapshot
    Order "1" --> "0..1" Delivery : deliveryId and unique orderId
    Wallet "1" --> "0..*" PointMovement : walletId
    Order "0..1" --> "0..*" PointMovement : orderId
    Restaurant "1" --> "0..*" WalletRequest : restaurantId

    note for Order "Aucun champ paymentMethod ni modele Payment separe n'est declare."
    note for User "Les references ObjectId ne sont pas des cles etrangeres SQL."
```

Pour le diagramme de données et la classification des champs personnels, voir [base_de_donnees.md](../base_de_donnees.md).
