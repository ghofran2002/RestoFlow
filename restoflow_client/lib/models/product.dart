class Category {
  final String id;
  final String name;
  final int order;

  Category({required this.id, required this.name, this.order = 0});

  factory Category.fromJson(Map<String, dynamic> json) {
    return Category(
      id: json['_id'] ?? '',
      name: json['name'] ?? '',
      order: json['order'] ?? 0,
    );
  }
}

class Product {
  final String id;
  final String name;
  final String? description;
  final double price;
  final String? image;
  final bool isAvailable;
  final String categoryId;

  Product({
    required this.id,
    required this.name,
    this.description,
    required this.price,
    this.image,
    required this.isAvailable,
    required this.categoryId,
  });

  factory Product.fromJson(Map<String, dynamic> json) {
    final catId = json['categoryId'];
    return Product(
      id: json['_id'] ?? '',
      name: json['name'] ?? '',
      description: json['description'],
      price: (json['price'] ?? 0).toDouble(),
      image: json['image'],
      isAvailable: json['isAvailable'] ?? true,
      categoryId: catId is Map ? (catId['_id'] ?? '') : (catId ?? ''),
    );
  }
}