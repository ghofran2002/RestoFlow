class OrderItem {
  final String name;
  final int quantity;
  final double price;

  OrderItem({required this.name, required this.quantity, required this.price});

  factory OrderItem.fromJson(Map<String, dynamic> json) {
    return OrderItem(
      name: json['name'] ?? '',
      quantity: json['quantity'] ?? 1,
      price: (json['price'] ?? 0).toDouble(),
    );
  }
}

class Delivery {
  final String id;
  final String status;
  final DateTime createdAt;
  final Map<String, dynamic>? restaurant;
  final Map<String, dynamic>? client;
  final Map<String, dynamic>? order;
  final DateTime? acceptedAt;
  final DateTime? pickedUpAt;
  final DateTime? deliveredAt;

  Delivery({
    required this.id,
    required this.status,
    required this.createdAt,
    this.restaurant,
    this.client,
    this.order,
    this.acceptedAt,
    this.pickedUpAt,
    this.deliveredAt,
  });

  factory Delivery.fromJson(Map<String, dynamic> json) {
    return Delivery(
      id: json['_id'] ?? '',
      status: json['status'] ?? 'available',
      createdAt: DateTime.tryParse(json['createdAt'] ?? '') ?? DateTime.now(),
      restaurant: json['restaurantId'] is Map
          ? Map<String, dynamic>.from(json['restaurantId'])
          : null,
      client: json['clientId'] is Map
          ? Map<String, dynamic>.from(json['clientId'])
          : null,
      order: json['orderId'] is Map
          ? Map<String, dynamic>.from(json['orderId'])
          : null,
      acceptedAt: json['acceptedAt'] != null
          ? DateTime.tryParse(json['acceptedAt'])
          : null,
      pickedUpAt: json['pickedUpAt'] != null
          ? DateTime.tryParse(json['pickedUpAt'])
          : null,
      deliveredAt: json['deliveredAt'] != null
          ? DateTime.tryParse(json['deliveredAt'])
          : null,
    );
  }

  List<OrderItem> get items {
    if (order == null) return [];
    final itemsJson = order!['items'] as List? ?? [];
    return itemsJson.map((j) => OrderItem.fromJson(j)).toList();
  }

  double get totalAmount {
    if (order == null) return 0;
    return (order!['totalAmount'] ?? 0).toDouble();
  }
}