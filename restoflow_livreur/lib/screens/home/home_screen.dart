import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';
import 'package:google_fonts/google_fonts.dart';

import '../../api/deliveries_api.dart';
import '../../models/delivery.dart';
import '../../providers/auth_provider.dart';
import '../../theme/app_theme.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen>
    with SingleTickerProviderStateMixin {
  late TabController _tabController;
  final _api = DeliveriesApi();

  List<Delivery> _available = [];
  List<Delivery> _mine = [];
  bool _loadingAvailable = true;
  bool _loadingMine = true;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 3, vsync: this);
    _loadAll();
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  Future<void> _loadAll() async {
    _loadAvailable();
    _loadMine();
  }

  Future<void> _loadAvailable() async {
    setState(() => _loadingAvailable = true);
    try {
      final list = await _api.available();
      setState(() {
        _available = list;
        _loadingAvailable = false;
      });
    } catch (e) {
      setState(() => _loadingAvailable = false);
    }
  }

  Future<void> _loadMine() async {
    setState(() => _loadingMine = true);
    try {
      final list = await _api.mine();
      setState(() {
        _mine = list;
        _loadingMine = false;
      });
    } catch (e) {
      setState(() => _loadingMine = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final auth = context.watch<AuthProvider>();

    final inProgress = _mine.where((d) => d.status != 'delivered').toList();
    final delivered = _mine.where((d) => d.status == 'delivered').toList();

    return Scaffold(
      backgroundColor: AppTheme.background,
      body: SafeArea(
        child: CustomScrollView(
          slivers: [
            // ─── Header premium ─────────────────────
            SliverToBoxAdapter(
              child: Padding(
                padding: const EdgeInsets.fromLTRB(20, 16, 20, 0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                'Bonjour 👋',
                                style: GoogleFonts.inter(
                                  fontSize: 13,
                                  color: AppTheme.grey,
                                  fontWeight: FontWeight.w500,
                                ),
                              ),
                              Text(
                                auth.user?.name.split(' ').first ?? 'Livreur',
                                style: GoogleFonts.playfairDisplay(
                                  fontSize: 26,
                                  fontWeight: FontWeight.bold,
                                  color: AppTheme.dark,
                                ),
                              ),
                            ],
                          ),
                        ),
                        GestureDetector(
                          onTap: () => context.go('/profile'),
                          child: Container(
                            width: 44,
                            height: 44,
                            decoration: BoxDecoration(
                              gradient: AppTheme.primaryGradient,
                              borderRadius: BorderRadius.circular(12),
                              boxShadow: [
                                BoxShadow(
                                  color: AppTheme.primary.withOpacity(0.3),
                                  blurRadius: 12,
                                  offset: const Offset(0, 4),
                                ),
                              ],
                            ),
                            child: Center(
                              child: Text(
                                auth.user?.name
                                        .substring(0, 1)
                                        .toUpperCase() ??
                                    'L',
                                style: GoogleFonts.inter(
                                  color: Colors.white,
                                  fontWeight: FontWeight.bold,
                                  fontSize: 16,
                                ),
                              ),
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 24),

                    // Hero banner
                    Container(
                      width: double.infinity,
                      padding: const EdgeInsets.all(24),
                      decoration: BoxDecoration(
                        gradient: AppTheme.heroGradient,
                        borderRadius: BorderRadius.circular(24),
                        boxShadow: [
                          BoxShadow(
                            color: AppTheme.primary.withOpacity(0.3),
                            blurRadius: 30,
                            offset: const Offset(0, 15),
                          ),
                        ],
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Container(
                            padding: const EdgeInsets.symmetric(
                                horizontal: 12, vertical: 6),
                            decoration: BoxDecoration(
                              color: Colors.white.withOpacity(0.2),
                              borderRadius: BorderRadius.circular(20),
                            ),
                            child: Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                Container(
                                  width: 8,
                                  height: 8,
                                  decoration: const BoxDecoration(
                                    color: AppTheme.success,
                                    shape: BoxShape.circle,
                                  ),
                                ),
                                const SizedBox(width: 6),
                                Text(
                                  'En ligne',
                                  style: GoogleFonts.inter(
                                    fontSize: 11,
                                    color: Colors.white,
                                    fontWeight: FontWeight.w600,
                                  ),
                                ),
                              ],
                            ),
                          ),
                          const SizedBox(height: 16),
                          Text(
                            'Prêt à livrer ?',
                            style: GoogleFonts.playfairDisplay(
                              fontSize: 28,
                              fontWeight: FontWeight.bold,
                              color: Colors.white,
                              height: 1.1,
                            ),
                          ),
                          const SizedBox(height: 8),
                          Text(
                            '${_available.length} livraisons disponibles',
                            style: GoogleFonts.inter(
                              fontSize: 13,
                              color: Colors.white.withOpacity(0.8),
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 16),
                  ],
                ),
              ),
            ),

            // ─── Tabs premium ────────────────────────
            SliverToBoxAdapter(
              child: Container(
                margin: const EdgeInsets.symmetric(horizontal: 20),
                padding: const EdgeInsets.all(4),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(16),
                  boxShadow: [
                    BoxShadow(
                      color: Colors.black.withOpacity(0.04),
                      blurRadius: 12,
                    ),
                  ],
                ),
                child: TabBar(
                  controller: _tabController,
                  labelColor: Colors.white,
                  unselectedLabelColor: AppTheme.grey,
                  labelStyle: GoogleFonts.inter(
                    fontSize: 12,
                    fontWeight: FontWeight.w700,
                  ),
                  unselectedLabelStyle: GoogleFonts.inter(
                    fontSize: 12,
                    fontWeight: FontWeight.w600,
                  ),
                  indicator: BoxDecoration(
                    gradient: AppTheme.primaryGradient,
                    borderRadius: BorderRadius.circular(12),
                  ),
                  indicatorSize: TabBarIndicatorSize.tab,
                  dividerColor: Colors.transparent,
                  padding: EdgeInsets.zero,
                  tabs: [
                    Tab(text: 'Dispo (${_available.length})'),
                    Tab(text: 'En cours (${inProgress.length})'),
                    Tab(text: 'Livrées (${delivered.length})'),
                  ],
                ),
              ),
            ),

            // ─── Contenu des tabs ────────────────────
            SliverFillRemaining(
              child: TabBarView(
                controller: _tabController,
                children: [
                  _AvailableTab(
                    deliveries: _available,
                    loading: _loadingAvailable,
                    onRefresh: _loadAvailable,
                    onAccept: (id) async {
                      try {
                        await _api.accept(id);
                        _loadAll();
                        _tabController.animateTo(1);
                      } catch (e) {
                        ScaffoldMessenger.of(context).showSnackBar(
                          SnackBar(
                            content: Text('Impossible d\'accepter cette livraison'),
                            backgroundColor: AppTheme.danger,
                          ),
                        );
                      }
                    },
                  ),
                  _MineTab(
                    deliveries: inProgress,
                    loading: _loadingMine,
                    onRefresh: _loadMine,
                  ),
                  _MineTab(
                    deliveries: delivered,
                    loading: _loadingMine,
                    onRefresh: _loadMine,
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _AvailableTab extends StatelessWidget {
  final List<Delivery> deliveries;
  final bool loading;
  final Future<void> Function() onRefresh;
  final Function(String) onAccept;

  const _AvailableTab({
    required this.deliveries,
    required this.loading,
    required this.onRefresh,
    required this.onAccept,
  });

  @override
  Widget build(BuildContext context) {
    if (loading) {
      return const Center(child: CircularProgressIndicator());
    }

    if (deliveries.isEmpty) {
      return RefreshIndicator(
        onRefresh: onRefresh,
        child: ListView(
          children: [
            SizedBox(height: 80),
            Container(
              width: 80,
              height: 80,
              margin: EdgeInsets.symmetric(horizontal: 120),
              decoration: BoxDecoration(
                color: AppTheme.cream,
                shape: BoxShape.circle,
              ),
              child: const Icon(Icons.delivery_dining,
                  size: 40, color: AppTheme.primary),
            ),
            const SizedBox(height: 16),
            Center(
              child: Text(
                'Aucune livraison disponible',
                style: GoogleFonts.inter(
                  color: AppTheme.grey,
                  fontSize: 15,
                ),
              ),
            ),
          ],
        ),
      );
    }

    return RefreshIndicator(
      onRefresh: onRefresh,
      child: ListView.builder(
        padding: const EdgeInsets.all(16),
        itemCount: deliveries.length,
        itemBuilder: (context, i) => _DeliveryCard(
          delivery: deliveries[i],
          onAccept: () => onAccept(deliveries[i].id),
        ),
      ),
    );
  }
}

class _MineTab extends StatelessWidget {
  final List<Delivery> deliveries;
  final bool loading;
  final Future<void> Function() onRefresh;

  const _MineTab({
    required this.deliveries,
    required this.loading,
    required this.onRefresh,
  });

  @override
  Widget build(BuildContext context) {
    if (loading) {
      return const Center(child: CircularProgressIndicator());
    }

    if (deliveries.isEmpty) {
      return RefreshIndicator(
        onRefresh: onRefresh,
        child: ListView(
          children: [
            SizedBox(height: 80),
            Center(
              child: Text(
                'Aucune livraison',
                style: GoogleFonts.inter(
                  color: AppTheme.grey,
                  fontSize: 15,
                ),
              ),
            ),
          ],
        ),
      );
    }

    return RefreshIndicator(
      onRefresh: onRefresh,
      child: ListView.builder(
        padding: const EdgeInsets.all(16),
        itemCount: deliveries.length,
        itemBuilder: (context, i) => _MyDeliveryCard(
          delivery: deliveries[i],
        ),
      ),
    );
  }
}

class _DeliveryCard extends StatelessWidget {
  final Delivery delivery;
  final VoidCallback onAccept;

  const _DeliveryCard({required this.delivery, required this.onAccept});

  @override
  Widget build(BuildContext context) {
    final restaurant = delivery.restaurant;
    final client = delivery.client;

    return Container(
      margin: const EdgeInsets.only(bottom: 14),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(20),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.06),
            blurRadius: 16,
            offset: const Offset(0, 6),
          ),
        ],
      ),
      child: Padding(
        padding: const EdgeInsets.all(18),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Header restaurant
            Row(
              children: [
                Container(
                  width: 48,
                  height: 48,
                  decoration: BoxDecoration(
                    gradient: AppTheme.primaryGradient,
                    borderRadius: BorderRadius.circular(14),
                  ),
                  child: const Icon(
                    Icons.restaurant,
                    color: Colors.white,
                    size: 22,
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        restaurant?['name'] ?? 'Restaurant',
                        style: GoogleFonts.inter(
                          fontWeight: FontWeight.w700,
                          fontSize: 15,
                          color: AppTheme.dark,
                        ),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                      ),
                      const SizedBox(height: 2),
                      Text(
                        restaurant?['address']?['city'] ?? 'Adresse',
                        style: GoogleFonts.inter(
                          fontSize: 12,
                          color: AppTheme.grey,
                        ),
                      ),
                    ],
                  ),
                ),
                Container(
                  padding: const EdgeInsets.symmetric(
                      horizontal: 10, vertical: 4),
                  decoration: BoxDecoration(
                    color: AppTheme.accent.withOpacity(0.15),
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Text(
                    '${delivery.totalAmount.toStringAsFixed(0)} DT',
                    style: GoogleFonts.playfairDisplay(
                      fontSize: 14,
                      fontWeight: FontWeight.bold,
                      color: AppTheme.accentDark,
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 14),
            const Divider(height: 1),
            const SizedBox(height: 14),

            // Client
            Row(
              children: [
                const Icon(Icons.person, color: AppTheme.grey, size: 18),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(
                    client?['name'] ?? 'Client',
                    style: GoogleFonts.inter(
                      fontSize: 13,
                      fontWeight: FontWeight.w600,
                      color: AppTheme.dark,
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 6),
            Row(
              children: [
                const Icon(Icons.location_on_outlined,
                    color: AppTheme.grey, size: 18),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(
                    delivery.order?['deliveryAddress']?['city'] ??
                        'Adresse de livraison',
                    style: GoogleFonts.inter(
                      fontSize: 12,
                      color: AppTheme.grey,
                    ),
                  ),
                ),
              ],
            ),

            const SizedBox(height: 16),
            SizedBox(
              width: double.infinity,
              height: 48,
              child: ElevatedButton(
                onPressed: onAccept,
                style: ElevatedButton.styleFrom(
                  backgroundColor: AppTheme.primary,
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(12),
                  ),
                  elevation: 0,
                ),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    const Icon(Icons.check, color: Colors.white, size: 18),
                    const SizedBox(width: 6),
                    Text(
                      'Accepter la livraison',
                      style: GoogleFonts.inter(
                        fontSize: 14,
                        fontWeight: FontWeight.w700,
                        color: Colors.white,
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _MyDeliveryCard extends StatelessWidget {
  final Delivery delivery;

  const _MyDeliveryCard({required this.delivery});

  Color _statusColor() {
    switch (delivery.status) {
      case 'accepted':
        return AppTheme.warning;
      case 'picked_up':
        return AppTheme.primary;
      case 'delivered':
        return AppTheme.success;
      default:
        return AppTheme.grey;
    }
  }

  String _statusLabel() {
    switch (delivery.status) {
      case 'accepted':
        return 'À récupérer';
      case 'picked_up':
        return 'En livraison';
      case 'delivered':
        return 'Livrée';
      default:
        return delivery.status;
    }
  }

  IconData _statusIcon() {
    switch (delivery.status) {
      case 'accepted':
        return Icons.restaurant;
      case 'picked_up':
        return Icons.delivery_dining;
      case 'delivered':
        return Icons.check_circle;
      default:
        return Icons.info;
    }
  }

  @override
  Widget build(BuildContext context) {
    final color = _statusColor();

    return GestureDetector(
      onTap: () => context.go('/delivery/${delivery.id}', extra: delivery),
      child: Container(
        margin: const EdgeInsets.only(bottom: 14),
        padding: const EdgeInsets.all(18),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(20),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(0.06),
              blurRadius: 16,
              offset: const Offset(0, 6),
            ),
          ],
        ),
        child: Row(
          children: [
            Container(
              width: 48,
              height: 48,
              decoration: BoxDecoration(
                color: color.withOpacity(0.15),
                borderRadius: BorderRadius.circular(14),
              ),
              child: Icon(_statusIcon(), color: color, size: 24),
            ),
            const SizedBox(width: 14),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    delivery.restaurant?['name'] ?? 'Restaurant',
                    style: GoogleFonts.inter(
                      fontWeight: FontWeight.w700,
                      fontSize: 15,
                      color: AppTheme.dark,
                    ),
                  ),
                  const SizedBox(height: 2),
                  Text(
                    _statusLabel(),
                    style: GoogleFonts.inter(
                      fontSize: 12,
                      color: color,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                ],
              ),
            ),
            Column(
              crossAxisAlignment: CrossAxisAlignment.end,
              children: [
                Text(
                  '${delivery.totalAmount.toStringAsFixed(0)} DT',
                  style: GoogleFonts.playfairDisplay(
                    fontWeight: FontWeight.bold,
                    fontSize: 16,
                    color: AppTheme.primary,
                  ),
                ),
                const SizedBox(height: 4),
                Icon(Icons.chevron_right, color: AppTheme.grey, size: 20),
              ],
            ),
          ],
        ),
      ),
    );
  }
}