class OrderItem {
  final String productId;
  final String name;
  final double price;
  final int quantity;

  OrderItem({
    required this.productId,
    required this.name,
    required this.price,
    required this.quantity,
  });

  factory OrderItem.fromJson(Map<String, dynamic> json) {
    return OrderItem(
      productId: json['productId']?.toString() ?? '',
      name: json['name'] ?? '',
      price: (json['price'] ?? 0).toDouble(),
      quantity: json['quantity'] ?? 1,
    );
  }

  Map<String, dynamic> toJson() => {
        'productId': productId,
        'name': name,
        'price': price,
        'quantity': quantity,
      };
}

class Order {
  final String id;
  final String orderNumber;
  final String status;
  final String paymentStatus;
  final double totalAmount;
  final List<OrderItem> items;
  final DateTime createdAt;
  final Map<String, dynamic>? restaurant;
  final Map<String, dynamic>? delivery;

  Order({
    required this.id,
    required this.orderNumber,
    required this.status,
    required this.paymentStatus,
    required this.totalAmount,
    required this.items,
    required this.createdAt,
    this.restaurant,
    this.delivery,
  });

  factory Order.fromJson(Map<String, dynamic> json) {
    final itemsJson = json['items'] as List? ?? [];
    final restaurantJson = json['restaurantId'];

    return Order(
      id: json['_id'] ?? '',
      orderNumber: json['orderNumber'] ?? '',
      status: json['status'] ?? 'pending',
      paymentStatus: json['paymentStatus'] ?? 'pending',
      totalAmount: (json['totalAmount'] ?? 0).toDouble(),
      items: itemsJson.map((i) => OrderItem.fromJson(i)).toList(),
      createdAt: DateTime.tryParse(json['createdAt'] ?? '') ?? DateTime.now(),
      restaurant: restaurantJson is Map
          ? Map<String, dynamic>.from(restaurantJson)
          : null,
      delivery: json['deliveryId'] is Map
          ? Map<String, dynamic>.from(json['deliveryId'])
          : null,
    );
  }
}