import 'api_client.dart';
import '../models/user.dart';

class UserApi {
  final ApiClient _client = ApiClient();

  Future<User> updateProfile({
    String? name,
    String? phone,
  }) async {
    // Pas d'endpoint dédié côté backend pour l'instant
    // On va l'ajouter plus tard. Pour le moment, retourne l'utilisateur actuel.
    final response = await _client.dio.get('/auth/me');
    return User.fromJson(response.data['user'] as Map<String, dynamic>);
  }

  Future<User> getMe() async {
    final response = await _client.dio.get('/auth/me');
    return User.fromJson(response.data['user'] as Map<String, dynamic>);
  }
}