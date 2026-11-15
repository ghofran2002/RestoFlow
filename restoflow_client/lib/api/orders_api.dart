import 'api_client.dart';
import '../models/order.dart';
import '../models/product.dart';

class OrdersApi {
  final ApiClient _client = ApiClient();

  Future<Order> create({
    required String restaurantId,
    required List<CartItemInput> items,
    required Map<String, dynamic> deliveryAddress,
    String? notes,
    String paymentMethod = 'cod',
  }) async {
    final response = await _client.dio.post(
      '/orders',
      data: {
        'restaurantId': restaurantId,
        'items': items.map((i) => i.toJson()).toList(),
        'deliveryAddress': deliveryAddress,
        if (notes != null && notes.isNotEmpty) 'notes': notes,
        'paymentMethod': paymentMethod,
      },
    );
    return Order.fromJson(response.data['order'] as Map<String, dynamic>);
  }

  Future<List<Order>> list() async {
    final response = await _client.dio.get('/orders');
    final items = response.data['items'] as List;
    return items.map((j) => Order.fromJson(j)).toList();
  }

  Future<Order> getOne(String orderId) async {
    final response = await _client.dio.get('/orders/$orderId');
    return Order.fromJson(response.data['order'] as Map<String, dynamic>);
  }
}

class CartItemInput {
  final String productId;
  final int quantity;

  CartItemInput({required this.productId, required this.quantity});

  Map<String, dynamic> toJson() => {
        'productId': productId,
        'quantity': quantity,
      };
}