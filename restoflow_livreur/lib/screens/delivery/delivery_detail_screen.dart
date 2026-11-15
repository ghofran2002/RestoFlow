import 'dart:async';
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:geolocator/geolocator.dart';

import '../../api/deliveries_api.dart';
import '../../models/delivery.dart';
import '../../theme/app_theme.dart';

class DeliveryDetailScreen extends StatefulWidget {
  final Delivery delivery;

  const DeliveryDetailScreen({super.key, required this.delivery});

  @override
  State<DeliveryDetailScreen> createState() => _DeliveryDetailScreenState();
}

class _DeliveryDetailScreenState extends State<DeliveryDetailScreen> {
  final _api = DeliveriesApi();
  late Delivery _delivery;
  Timer? _gpsTimer;
  bool _updating = false;
  String? _error;

  @override
  void initState() {
    super.initState();
    _delivery = widget.delivery;
    _startGpsSharing();
  }

  @override
  void dispose() {
    _gpsTimer?.cancel();
    super.dispose();
  }

  Future<void> _startGpsSharing() async {
    try {
      final permission = await Geolocator.checkPermission();
      if (permission == LocationPermission.denied) {
        await Geolocator.requestPermission();
      }

      // Envoyer immédiatement
      _sendGps();

      // Puis toutes les 15s
      _gpsTimer = Timer.periodic(const Duration(seconds: 15), (_) => _sendGps());
    } catch (_) {}
  }

  Future<void> _sendGps() async {
    if (_delivery.status == 'delivered') return;
    try {
      final pos = await Geolocator.getCurrentPosition(
        desiredAccuracy: LocationAccuracy.high,
      );
      await _api.updatePosition(_delivery.id, pos.latitude, pos.longitude);
    } catch (_) {}
  }

  Future<void> _updateStatus(String newStatus) async {
    setState(() {
      _updating = true;
      _error = null;
    });

    try {
      final updated = await _api.updateStatus(_delivery.id, newStatus);
      setState(() {
        _delivery = updated;
        _updating = false;
      });

      if (newStatus == 'delivered' && mounted) {
        _gpsTimer?.cancel();
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('✅ Livraison terminée !'),
            backgroundColor: AppTheme.success,
          ),
        );
        Future.delayed(const Duration(seconds: 2), () {
          if (mounted) context.go('/');
        });
      }
    } catch (e) {
      setState(() {
        _updating = false;
        _error = 'Impossible de mettre à jour le statut';
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final restaurant = _delivery.restaurant;
    final client = _delivery.client;
    final order = _delivery.order;

    return Scaffold(
      backgroundColor: AppTheme.background,
      appBar: AppBar(
        title: const Text('Détail livraison'),
        backgroundColor: Colors.white,
        elevation: 0,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          onPressed: () => context.go('/'),
        ),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Statut
            _StatusCard(status: _delivery.status),
            const SizedBox(height: 16),

            // Restaurant (pickup)
            _InfoCard(
              icon: Icons.restaurant,
              title: 'Restaurant',
              subtitle: restaurant?['name'] ?? 'Restaurant',
              detail: restaurant?['address'] is Map
                  ? '${restaurant!['address']['street'] ?? ''}\n${restaurant['address']['city'] ?? ''}'
                  : 'Adresse inconnue',
              phone: restaurant?['phone'],
              color: AppTheme.primary,
            ),
            const SizedBox(height: 12),

            // Client (livraison)
            _InfoCard(
              icon: Icons.person_pin_circle,
              title: 'Livrer à',
              subtitle: client?['name'] ?? 'Client',
              detail: order?['deliveryAddress'] is Map
                  ? '${order!['deliveryAddress']['street'] ?? ''}\n${order['deliveryAddress']['city'] ?? ''} ${order['deliveryAddress']['zip'] ?? ''}'
                  : 'Adresse inconnue',
              phone: client?['phone'],
              color: AppTheme.success,
            ),

            const SizedBox(height: 16),

            // Articles
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(12),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'Articles à livrer',
                    style: TextStyle(
                      fontWeight: FontWeight.bold,
                      fontSize: 15,
                    ),
                  ),
                  const SizedBox(height: 12),
                  ..._delivery.items.map(
                    (item) => Padding(
                      padding: const EdgeInsets.only(bottom: 4),
                      child: Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Text('${item.quantity}× ${item.name}'),
                          Text(
                            '${(item.price * item.quantity).toStringAsFixed(2)} DT',
                            style: const TextStyle(fontWeight: FontWeight.w500),
                          ),
                        ],
                      ),
                    ),
                  ),
                  const Divider(),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text(
                        'Total à encaisser',
                        style: TextStyle(fontWeight: FontWeight.bold),
                      ),
                      Text(
                        '${_delivery.totalAmount.toStringAsFixed(2)} DT',
                        style: const TextStyle(
                          fontWeight: FontWeight.bold,
                          fontSize: 18,
                          color: AppTheme.primary,
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),

            if (_error != null) ...[
              const SizedBox(height: 16),
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: Colors.red.shade50,
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Text(
                  _error!,
                  style: const TextStyle(color: Colors.red),
                ),
              ),
            ],

            const SizedBox(height: 24),

            // Action
            _buildActionButton(),
          ],
        ),
      ),
    );
  }

  Widget _buildActionButton() {
    if (_delivery.status == 'delivered') {
      return Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: AppTheme.success.withOpacity(0.1),
          borderRadius: BorderRadius.circular(12),
          border: Border.all(color: AppTheme.success),
        ),
        child: const Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.check_circle, color: AppTheme.success),
            SizedBox(width: 8),
            Text(
              'Livraison terminée',
              style: TextStyle(
                color: AppTheme.success,
                fontWeight: FontWeight.bold,
                fontSize: 16,
              ),
            ),
          ],
        ),
      );
    }

    if (_delivery.status == 'accepted') {
      return SizedBox(
        width: double.infinity,
        child: ElevatedButton(
          onPressed: _updating ? null : () => _updateStatus('picked_up'),
          style: ElevatedButton.styleFrom(
            padding: const EdgeInsets.symmetric(vertical: 18),
            backgroundColor: AppTheme.warning,
          ),
          child: _updating
              ? const SizedBox(
                  height: 20,
                  width: 20,
                  child: CircularProgressIndicator(
                    color: Colors.white,
                    strokeWidth: 2,
                  ),
                )
              : const Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Icon(Icons.shopping_bag, color: Colors.white),
                    SizedBox(width: 8),
                    Text(
                      'J\'ai récupéré la commande',
                      style: TextStyle(color: Colors.white, fontSize: 16),
                    ),
                  ],
                ),
        ),
      );
    }

    if (_delivery.status == 'picked_up') {
      return SizedBox(
        width: double.infinity,
        child: ElevatedButton(
          onPressed: _updating ? null : () => _updateStatus('delivered'),
          style: ElevatedButton.styleFrom(
            padding: const EdgeInsets.symmetric(vertical: 18),
            backgroundColor: AppTheme.success,
          ),
          child: _updating
              ? const SizedBox(
                  height: 20,
                  width: 20,
                  child: CircularProgressIndicator(
                    color: Colors.white,
                    strokeWidth: 2,
                  ),
                )
              : const Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Icon(Icons.check_circle, color: Colors.white),
                    SizedBox(width: 8),
                    Text(
                      'J\'ai livré la commande',
                      style: TextStyle(color: Colors.white, fontSize: 16),
                    ),
                  ],
                ),
        ),
      );
    }

    return const SizedBox.shrink();
  }
}

class _StatusCard extends StatelessWidget {
  final String status;

  const _StatusCard({required this.status});

  Map<String, dynamic> _getStatusData() {
    switch (status) {
      case 'accepted':
        return {
          'label': 'À récupérer au restaurant',
          'icon': Icons.restaurant,
          'color': AppTheme.warning,
        };
      case 'picked_up':
        return {
          'label': 'En cours de livraison',
          'icon': Icons.delivery_dining,
          'color': AppTheme.primary,
        };
      case 'delivered':
        return {
          'label': 'Livraison terminée',
          'icon': Icons.check_circle,
          'color': AppTheme.success,
        };
      default:
        return {
          'label': status,
          'icon': Icons.info,
          'color': AppTheme.grey,
        };
    }
  }

  @override
  Widget build(BuildContext context) {
    final data = _getStatusData();
    final color = data['color'] as Color;

    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: color.withOpacity(0.1),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: color),
      ),
      child: Row(
        children: [
          Icon(data['icon'] as IconData, color: color, size: 28),
          const SizedBox(width: 12),
          Expanded(
            child: Text(
              data['label'] as String,
              style: TextStyle(
                fontWeight: FontWeight.bold,
                fontSize: 16,
                color: color,
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _InfoCard extends StatelessWidget {
  final IconData icon;
  final String title;
  final String subtitle;
  final String detail;
  final String? phone;
  final Color color;

  const _InfoCard({
    required this.icon,
    required this.title,
    required this.subtitle,
    required this.detail,
    required this.color,
    this.phone,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(12),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            width: 44,
            height: 44,
            decoration: BoxDecoration(
              color: color.withOpacity(0.1),
              borderRadius: BorderRadius.circular(10),
            ),
            child: Icon(icon, color: color),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  title,
                  style: const TextStyle(fontSize: 11, color: AppTheme.grey),
                ),
                const SizedBox(height: 2),
                Text(
                  subtitle,
                  style: const TextStyle(
                    fontWeight: FontWeight.bold,
                    fontSize: 15,
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  detail,
                  style: const TextStyle(fontSize: 13, color: AppTheme.grey),
                ),
                if (phone != null) ...[
                  const SizedBox(height: 4),
                  Row(
                    children: [
                      const Icon(Icons.phone, size: 14, color: AppTheme.grey),
                      const SizedBox(width: 4),
                      Text(
                        phone!,
                        style: const TextStyle(
                          fontSize: 13,
                          color: AppTheme.primary,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                    ],
                  ),
                ],
              ],
            ),
          ),
        ],
      ),
    );
  }
}