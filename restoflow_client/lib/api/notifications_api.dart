import 'api_client.dart';

class NotificationModel {
  final String id;
  final String title;
  final String message;
  final bool isRead;
  final DateTime createdAt;

  NotificationModel({
    required this.id,
    required this.title,
    required this.message,
    required this.isRead,
    required this.createdAt,
  });

  factory NotificationModel.fromJson(Map<String, dynamic> json) {
    return NotificationModel(
      id: json['_id'] ?? '',
      title: json['title'] ?? '',
      message: json['message'] ?? '',
      isRead: json['isRead'] ?? false,
      createdAt: DateTime.tryParse(json['createdAt'] ?? '') ?? DateTime.now(),
    );
  }
}

class NotificationsApi {
  final ApiClient _client = ApiClient();

  Future<Map<String, dynamic>> mine() async {
    final response = await _client.dio.get('/notifications/mine');
    final notifs = (response.data['notifications'] as List)
        .map((j) => NotificationModel.fromJson(j))
        .toList();
    return {
      'notifications': notifs,
      'unreadCount': response.data['unreadCount'] ?? 0,
    };
  }

  Future<void> markAsRead(String id) async {
    await _client.dio.patch('/notifications/$id/read');
  }

  Future<void> markAllAsRead() async {
    await _client.dio.patch('/notifications/read-all');
  }
}