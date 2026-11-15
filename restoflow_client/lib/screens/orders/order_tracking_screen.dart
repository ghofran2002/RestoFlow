import 'dart:async';
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../api/orders_api.dart';
import '../../models/order.dart';
import '../../theme/app_theme.dart';

class OrderTrackingScreen extends StatefulWidget {
  final Order order;

  const OrderTrackingScreen({super.key, required this.order});

  @override
  State<OrderTrackingScreen> createState() => _OrderTrackingScreenState();
}

class _OrderTrackingScreenState extends State<OrderTrackingScreen> {
  static const statusSteps = [
    'pending',
    'accepted',
    'preparing',
    'ready',
    'in_delivery',
    'delivered',
  ];

  static const statusLabels = {
    'pending': 'En attente',
    'accepted': 'Acceptée',
    'preparing': 'En préparation',
    'ready': 'Prête',
    'in_delivery': 'En livraison',
    'delivered': 'Livrée',
    'cancelled': 'Annulée',
    'refused': 'Refusée',
  };

  static const statusIcons = {
    'pending': Icons.schedule,
    'accepted': Icons.check_circle_outline,
    'preparing': Icons.restaurant,
    'ready': Icons.room_service,
    'in_delivery': Icons.delivery_dining,
    'delivered': Icons.check_circle,
  };

  late Order _order;
  Timer? _timer;
  final _api = OrdersApi();

  @override
  void initState() {
    super.initState();
    _order = widget.order;
    _startAutoRefresh();
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  void _startAutoRefresh() {
    _timer = Timer.periodic(const Duration(seconds: 10), (_) async {
      if (_order.status == 'delivered' ||
          _order.status == 'cancelled' ||
          _order.status == 'refused') {
        return; // Stop refresh si statut final
      }
      try {
        final fresh = await _api.getOne(_order.id);
        if (mounted) setState(() => _order = fresh);
      } catch (_) {}
    });
  }

  int get _currentStep {
    final idx = statusSteps.indexOf(_order.status);
    return idx < 0 ? 0 : idx;
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.background,
      appBar: AppBar(
        title: const Text('Suivi de commande'),
        backgroundColor: Colors.white,
        elevation: 0,
        leading: IconButton(
          icon: const Icon(Icons.close),
          onPressed: () => context.go('/'),
        ),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Carte commande
            Container(
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(16),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      const Icon(Icons.receipt_long, color: AppTheme.primary),
                      const SizedBox(width: 8),
                      Text(
                        _order.orderNumber,
                        style: const TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  Text(
                    'Total : ${_order.totalAmount.toStringAsFixed(2)} DT',
                    style: const TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                      color: AppTheme.primary,
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 24),

            const Text(
              'Statut',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 16),

            // Timeline
            ...List.generate(statusSteps.length, (i) {
              final step = statusSteps[i];
              final isDone = i <= _currentStep;
              final isActive = i == _currentStep;

              return Padding(
                padding: const EdgeInsets.only(bottom: 4),
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Column(
                      children: [
                        Container(
                          width: 32,
                          height: 32,
                          decoration: BoxDecoration(
                            color: isDone
                                ? AppTheme.primary
                                : Colors.grey.shade300,
                            shape: BoxShape.circle,
                          ),
                          child: Icon(
                            statusIcons[step] ?? Icons.circle,
                            color: Colors.white,
                            size: 18,
                          ),
                        ),
                        if (i < statusSteps.length - 1)
                          Container(
                            width: 2,
                            height: 32,
                            color: isDone
                                ? AppTheme.primary.withOpacity(0.3)
                                : Colors.grey.shade300,
                          ),
                      ],
                    ),
                    const SizedBox(width: 16),
                    Padding(
                      padding: const EdgeInsets.only(top: 6),
                      child: Text(
                        statusLabels[step] ?? step,
                        style: TextStyle(
                          fontSize: 15,
                          fontWeight: isActive
                              ? FontWeight.bold
                              : FontWeight.normal,
                          color: isDone ? AppTheme.dark : AppTheme.grey,
                        ),
                      ),
                    ),
                  ],
                ),
              );
            }),

            const SizedBox(height: 24),

            const Text(
              'Articles',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 12),
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(12),
              ),
              child: Column(
                children: _order.items
                    .map((item) => Padding(
                          padding: const EdgeInsets.symmetric(vertical: 4),
                          child: Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Text('${item.quantity}× ${item.name}'),
                              Text(
                                '${(item.price * item.quantity).toStringAsFixed(2)} DT',
                                style: const TextStyle(
                                    fontWeight: FontWeight.w600),
                              ),
                            ],
                          ),
                        ))
                    .toList(),
              ),
            ),

            const SizedBox(height: 24),
            SizedBox(
              width: double.infinity,
              child: OutlinedButton(
                onPressed: () => context.go('/'),
                child: const Text('Retour à l\'accueil'),
              ),
            ),
          ],
        ),
      ),
    );
  }
}