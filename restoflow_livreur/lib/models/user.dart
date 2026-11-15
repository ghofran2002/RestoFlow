class User {
  final String id;
  final String name;
  final String email;
  final String role;
  final String? phone;
  final String? cin;
  final String? vehicleType;
  final String? vehiclePlate;
  final bool isAvailable;
  final Map<String, dynamic>? address;

  User({
    required this.id,
    required this.name,
    required this.email,
    required this.role,
    this.phone,
    this.cin,
    this.vehicleType,
    this.vehiclePlate,
    this.isAvailable = true,
    this.address,
  });

  factory User.fromJson(Map<String, dynamic> json) {
    return User(
      id: json['id'] ?? json['_id'] ?? '',
      name: json['name'] ?? '',
      email: json['email'] ?? '',
      role: json['role'] ?? 'livreur',
      phone: json['phone'],
      cin: json['cin'],
      vehicleType: json['vehicleType'],
      vehiclePlate: json['vehiclePlate'],
      isAvailable: json['isAvailable'] ?? true,
      address: json['address'] != null ? Map<String, dynamic>.from(json['address']) : null,
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'name': name,
        'email': email,
        'role': role,
        'phone': phone,
        'cin': cin,
        'vehicleType': vehicleType,
        'vehiclePlate': vehiclePlate,
        'isAvailable': isAvailable,
        'address': address,
      };
}