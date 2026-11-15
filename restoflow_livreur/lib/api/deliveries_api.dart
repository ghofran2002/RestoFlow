import 'api_client.dart';
import '../models/delivery.dart';

class DeliveriesApi {
  final ApiClient _client = ApiClient();

  /// Liste des livraisons disponibles (non assignées)
  Future<List<Delivery>> available() async {
    final response = await _client.dio.get('/deliveries/available');
    final items = response.data['items'] as List;
    return items.map((j) => Delivery.fromJson(j)).toList();
  }

  /// Liste de mes livraisons (assignées à moi)
  Future<List<Delivery>> mine({String? status}) async {
    final response = await _client.dio.get(
      '/deliveries/mine',
      queryParameters: {if (status != null) 'status': status},
    );
    final items = response.data['items'] as List;
    return items.map((j) => Delivery.fromJson(j)).toList();
  }

  /// Accepter une livraison
  Future<Delivery> accept(String deliveryId) async {
    final response = await _client.dio.post('/deliveries/$deliveryId/accept');
    return Delivery.fromJson(response.data['delivery'] as Map<String, dynamic>);
  }

  /// Mettre à jour le statut
  Future<Delivery> updateStatus(String deliveryId, String status) async {
    final response = await _client.dio.patch(
      '/deliveries/$deliveryId/status',
      data: {'status': status},
    );
    return Delivery.fromJson(response.data['delivery'] as Map<String, dynamic>);
  }

  /// Partager la position GPS
  Future<void> updatePosition(String deliveryId, double lat, double lng) async {
    await _client.dio.patch(
      '/deliveries/$deliveryId/position',
      data: {'lat': lat, 'lng': lng},
    );
  }
}