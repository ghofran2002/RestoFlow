import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'dart:convert';
import '../api/api_client.dart';
import '../api/auth_api.dart';
import '../models/user.dart';

class AuthProvider extends ChangeNotifier {
  final AuthApi _authApi = AuthApi();
  final ApiClient _apiClient = ApiClient();

  User? _user;
  bool _loading = false;
  String? _error;

  User? get user => _user;
  bool get loading => _loading;
  String? get error => _error;
  bool get isLoggedIn => _user != null;

  // Vérifier au démarrage si un user est déjà connecté
  Future<void> checkAuth() async {
    _loading = true;
    notifyListeners();

    try {
      final prefs = await SharedPreferences.getInstance();
      final token = prefs.getString('restoflow_token');
      final userJson = prefs.getString('restoflow_user');

      if (token != null && userJson != null) {
        await _apiClient.setToken(token);
        _user = User.fromJson(jsonDecode(userJson));
      }
    } catch (e) {
      _user = null;
    } finally {
      _loading = false;
      notifyListeners();
    }
  }

  Future<bool> login(String email, String password) async {
    _loading = true;
    _error = null;
    notifyListeners();

    try {
      final data = await _authApi.login(email, password);
      final token = data['token'] as String;
      final user = User.fromJson(data['user'] as Map<String, dynamic>);

      // Refuser si ce n'est pas un client
      if (user.role != 'client') {
        throw Exception('Ce compte n\'est pas un compte client.');
      }

      await _apiClient.setToken(token);

      final prefs = await SharedPreferences.getInstance();
      await prefs.setString('restoflow_user', jsonEncode(user.toJson()));

      _user = user;
      _loading = false;
      notifyListeners();
      return true;
    } catch (e) {
      _error = _extractError(e);
      _loading = false;
      notifyListeners();
      return false;
    }
  }

  Future<bool> register({
    required String name,
    required String email,
    required String password,
    String? phone,
  }) async {
    _loading = true;
    _error = null;
    notifyListeners();

    try {
      final data = await _authApi.register(
        name: name,
        email: email,
        password: password,
        phone: phone,
      );

      final token = data['token'] as String;
      final user = User.fromJson(data['user'] as Map<String, dynamic>);

      await _apiClient.setToken(token);

      final prefs = await SharedPreferences.getInstance();
      await prefs.setString('restoflow_user', jsonEncode(user.toJson()));

      _user = user;
      _loading = false;
      notifyListeners();
      return true;
    } catch (e) {
      _error = _extractError(e);
      _loading = false;
      notifyListeners();
      return false;
    }
  }

  // 🔥 UPDATE PROFILE — à l'intérieur de la classe
  Future<bool> updateProfile({
    required String name,
    String? phone,
  }) async {
    _loading = true;
    _error = null;
    notifyListeners();

    try {
      final response = await _apiClient.dio.patch(
        '/auth/me',
        data: {
          'name': name,
          if (phone != null) 'phone': phone,
        },
      );

      final updatedUser = User.fromJson(
        response.data['user'] as Map<String, dynamic>,
      );

      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(
        'restoflow_user',
        jsonEncode(updatedUser.toJson()),
      );

      _user = updatedUser;
      _loading = false;
      notifyListeners();
      return true;
    } catch (e) {
      _error = _extractError(e);
      _loading = false;
      notifyListeners();
      return false;
    }
  }

  Future<void> logout() async {
    await _apiClient.clearToken();
    _user = null;
    notifyListeners();
  }

  String _extractError(dynamic e) {
  // DioException → récupérer le message du backend
  if (e is DioException) {
    // 1. Le backend renvoie un message dans response.data
    if (e.response?.data is Map) {
      final data = e.response!.data as Map;
      if (data['message'] != null) {
        return data['message'].toString();
      }
      // Erreurs de validation (array)
      if (data['errors'] is List) {
        final errors = data['errors'] as List;
        if (errors.isNotEmpty) {
          return errors.map((err) => err['message'] ?? err.toString()).join('\n');
        }
      }
    }

    // 2. Erreur réseau / timeout
    if (e.type == DioExceptionType.connectionTimeout ||
        e.type == DioExceptionType.receiveTimeout ||
        e.type == DioExceptionType.sendTimeout) {
      return 'Le serveur met trop de temps à répondre. Réessayez.';
    }
    
    if (e.type == DioExceptionType.connectionError) {
      return 'Impossible de se connecter au serveur. Vérifiez votre connexion.';
    }

    // 3. Autre erreur HTTP
    if (e.response?.statusCode != null) {
      return 'Erreur serveur (${e.response!.statusCode})';
    }
  }

  // Exception classique
  if (e is Exception) {
    return e.toString().replaceAll('Exception: ', '');
  }

  return 'Une erreur est survenue';
}
}