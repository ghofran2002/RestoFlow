import 'package:flutter/material.dart';
import 'package:dio/dio.dart';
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

  Future<void> checkAuth() async {
    _loading = true;
    notifyListeners();

    try {
      final prefs = await SharedPreferences.getInstance();
      final token = prefs.getString('restoflow_livreur_token');
      final userJson = prefs.getString('restoflow_livreur_user');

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

      if (user.role != 'livreur') {
        throw Exception('Ce compte n\'est pas un compte livreur.');
      }

      await _apiClient.setToken(token);

      final prefs = await SharedPreferences.getInstance();
      await prefs.setString('restoflow_livreur_user', jsonEncode(user.toJson()));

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

  Future<void> logout() async {
    await _apiClient.clearToken();
    _user = null;
    notifyListeners();
  }
  Future<bool> updateProfile({
  required String name,
  String? phone,
  String? vehicleType,
  String? vehiclePlate,
  Map<String, dynamic>? address,
  bool? isAvailable,
}) async {
  _loading = true;
  _error = null;
  notifyListeners();

  try {
    final payload = {
      'name': name,
      'phone': phone ?? '',
      if (vehicleType != null) 'vehicleType': vehicleType,
      if (vehiclePlate != null) 'vehiclePlate': vehiclePlate,
      if (address != null) 'address': address,
      if (isAvailable != null) 'isAvailable': isAvailable,
    };

    final response = await _apiClient.dio.patch(
      '/users/livreurs/me',
      data: payload,
    );

    final updatedUser = User.fromJson(
      response.data['user'] as Map<String, dynamic>,
    );

    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(
      'restoflow_livreur_user',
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

  String _extractError(dynamic e) {
    if (e is DioException) {
      if (e.response?.data is Map) {
        final data = Map<String, dynamic>.from(
          e.response!.data as Map,
        );
        if (data['message'] != null) {
          final message = data['message'].toString();
          if (data['errors'] is List) {
            final errors = List<dynamic>.from(data['errors'] as List);
            final validationMessages = errors
                .map((error) => error is Map
                    ? error['message']?.toString() ?? error.toString()
                    : error.toString())
                .join('\n');
            return validationMessages.isNotEmpty
                ? '$message\n$validationMessages'
                : message;
          }
          return message;
        }
      }

      if (e.type == DioExceptionType.connectionTimeout ||
          e.type == DioExceptionType.receiveTimeout ||
          e.type == DioExceptionType.sendTimeout) {
        return 'Le serveur met trop de temps à répondre. Réessayez.';
      }
      if (e.type == DioExceptionType.connectionError) {
        return 'Impossible de se connecter au serveur. Vérifiez votre connexion.';
      }
      if (e.response?.statusCode != null) {
        return 'Erreur serveur (${e.response!.statusCode})';
      }
    }

    if (e is Exception) {
      return e.toString().replaceAll('Exception: ', '');
    }
    return 'Une erreur est survenue';
  }
}