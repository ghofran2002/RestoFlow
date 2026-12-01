import 'package:dio/dio.dart';
import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../utils/constants.dart';

class ApiClient {
  static final ApiClient _instance = ApiClient._internal();
  factory ApiClient() => _instance;
  ApiClient._internal();

  late final Dio dio;
  String? _token;

  Future<void> init() async {
    final prefs = await SharedPreferences.getInstance();
    _token = prefs.getString('restoflow_livreur_token');
    await ApiConstants.resolveBaseUrl();

    dio = Dio(
      BaseOptions(
        baseUrl: ApiConstants.baseUrl,
        headers: {
          'Content-Type': 'application/json',
          if (_token != null) 'Authorization': 'Bearer $_token',
        },
        connectTimeout: const Duration(seconds: 15),
        receiveTimeout: const Duration(seconds: 15),
        sendTimeout: const Duration(seconds: 15),
      ),
    );

    dio.interceptors.add(
      InterceptorsWrapper(
        onRequest: (options, handler) {
          if (_token != null) {
            options.headers['Authorization'] = 'Bearer $_token';
          }
          handler.next(options);
        },
        onError: (error, handler) {
          if (kDebugMode) {
            debugPrint(
              '[RestoFlow API] ${error.requestOptions.method} '
              '${error.requestOptions.path} -> '
              '${error.response?.statusCode ?? error.type}',
            );
            final responseData = error.response?.data;
            if (responseData is Map) {
              final safeData = <String, dynamic>{
                if (responseData['success'] != null)
                  'success': responseData['success'],
                if (responseData['message'] != null)
                  'message': responseData['message'],
              };
              debugPrint('[RestoFlow API] $safeData');
            }
          }
          if (error.response?.statusCode == 401) {
            clearToken();
          }
          handler.next(error);
        },
      ),
    );
  }

  Future<void> setToken(String? token) async {
    _token = token;
    final prefs = await SharedPreferences.getInstance();
    if (token != null) {
      await prefs.setString('restoflow_livreur_token', token);
    } else {
      await prefs.remove('restoflow_livreur_token');
    }
  }

  Future<void> clearToken() async {
    _token = null;
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove('restoflow_livreur_token');
    await prefs.remove('restoflow_livreur_user');
  }

  String? getToken() => _token;
}