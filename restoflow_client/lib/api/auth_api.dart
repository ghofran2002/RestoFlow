import 'api_client.dart';
import '../models/user.dart';

class AuthApi {
  final ApiClient _client = ApiClient();

  Future<Map<String, dynamic>> login(String email, String password) async {
    final response = await _client.dio.post(
      '/auth/login',
      data: {'email': email, 'password': password},
    );
    return response.data as Map<String, dynamic>;
  }

  Future<Map<String, dynamic>> register({
    required String name,
    required String email,
    required String password,
    String? phone,
  }) async {
    final response = await _client.dio.post(
      '/auth/register',
      data: {
        'name': name,
        'email': email,
        'password': password,
        if (phone != null) 'phone': phone,
        'role': 'client',
      },
    );
    return response.data as Map<String, dynamic>;
  }

  Future<User> getMe() async {
    final response = await _client.dio.get('/auth/me');
    return User.fromJson(response.data['user'] as Map<String, dynamic>);
  }
}