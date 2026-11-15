import 'api_client.dart';
import '../models/restaurant.dart';

class RestaurantsApi {
  final ApiClient _client = ApiClient();

  Future<List<Restaurant>> list({String? search}) async {
    final response = await _client.dio.get(
      '/restaurants',
      queryParameters: {
        if (search != null && search.isNotEmpty) 'search': search,
        'status': 'active',
        'limit': 50,
      },
    );
    final items = response.data['items'] as List;
    return items.map((j) => Restaurant.fromJson(j)).toList();
  }
}