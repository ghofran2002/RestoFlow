import 'api_client.dart';
import '../models/product.dart';

class MenuApi {
  final ApiClient _client = ApiClient();

  Future<List<Category>> listCategories(String restaurantId) async {
    final response = await _client.dio.get(
      '/restaurants/$restaurantId/categories',
    );
    final list = response.data['categories'] as List;
    return list.map((j) => Category.fromJson(j)).toList();
  }

  Future<List<Product>> listProducts(
    String restaurantId, {
    String? categoryId,
  }) async {
    final response = await _client.dio.get(
      '/restaurants/$restaurantId/products',
      queryParameters: {
        if (categoryId != null) 'categoryId': categoryId,
        'available': 'true',
      },
    );
    final list = response.data['products'] as List;
    return list.map((j) => Product.fromJson(j)).toList();
  }
}