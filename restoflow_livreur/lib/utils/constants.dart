
import 'package:dio/dio.dart';

class ApiConstants {
  static const String emulatorHost = '10.0.2.2';
  static const String deviceHost = '192.168.1.217';
  static const int port = int.fromEnvironment('API_PORT', defaultValue: 5000);

  static String _host = emulatorHost;
  static bool _resolved = false;

  static String get host => _host;
  static String get serverUrl => 'http://$_host:$port';
  static String get baseUrl => '$serverUrl/api';

  static Future<String> resolveBaseUrl() async {
    if (_resolved) return baseUrl;

    const configuredHost = String.fromEnvironment('API_HOST');
    const environment = String.fromEnvironment('API_ENV');

    if (configuredHost.isNotEmpty) {
      _host = configuredHost;
    } else if (environment == 'emulator') {
      _host = emulatorHost;
    } else if (environment == 'phone') {
      _host = deviceHost;
    } else {
      final candidates = <String>[emulatorHost, deviceHost];
      for (final candidate in candidates) {
        if (await _isReachable(candidate)) {
          _host = candidate;
          break;
        }
      }
    }

    _resolved = true;
    return baseUrl;
  }

  static Future<bool> _isReachable(String candidate) async {
    final dio = Dio(
      BaseOptions(
        connectTimeout: const Duration(seconds: 2),
        receiveTimeout: const Duration(seconds: 2),
        validateStatus: (status) => status != null && status >= 200 && status < 300,
      ),
    );

    try {
      await dio.get('http://$candidate:$port/api/health');
      return true;
    } on DioException {
      return false;
    } catch (_) {
      return false;
    }
  }
}
