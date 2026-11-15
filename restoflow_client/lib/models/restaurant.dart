class Restaurant {
  final String id;
  final String name;
  final String? description;
  final String? logo;
  final String? coverImage;
  final String? cuisineType;
  final String? phone;
  final RestaurantAddress? address;

  Restaurant({
    required this.id,
    required this.name,
    this.description,
    this.logo,
    this.coverImage,
    this.cuisineType,
    this.phone,
    this.address,
  });

  factory Restaurant.fromJson(Map<String, dynamic> json) {
    return Restaurant(
      id: json['_id'] ?? '',
      name: json['name'] ?? '',
      description: json['description'],
      logo: json['logo'],
      coverImage: json['coverImage'],
      cuisineType: json['cuisineType'],
      phone: json['phone'],
      address: json['address'] != null
          ? RestaurantAddress.fromJson(json['address'])
          : null,
    );
  }
}

class RestaurantAddress {
  final String? street;
  final String? city;
  final String? zip;

  RestaurantAddress({this.street, this.city, this.zip});

  factory RestaurantAddress.fromJson(Map<String, dynamic> json) {
    return RestaurantAddress(
      street: json['street'],
      city: json['city'],
      zip: json['zip'],
    );
  }

  String get fullAddress {
    final parts = [street, city, zip].where((p) => p != null && p.isNotEmpty);
    return parts.join(', ');
  }
}