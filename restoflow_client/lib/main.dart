import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import 'api/api_client.dart';
import 'providers/auth_provider.dart';
import 'providers/cart_provider.dart';
import 'screens/auth/login_screen.dart';
import 'screens/auth/register_screen.dart';
import 'screens/home/home_screen.dart';
import 'screens/restaurant/restaurant_detail_screen.dart';
import 'screens/cart/cart_screen.dart';
import 'screens/cart/checkout_screen.dart';
import 'screens/orders/order_tracking_screen.dart';
import 'screens/orders/my_orders_screen.dart';
import 'models/order.dart';
import 'theme/app_theme.dart';
import 'screens/profile/profile_screen.dart';
import 'screens/notifications/notifications_screen.dart';
import 'screens/profile/edit_profile_screen.dart';


void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await ApiClient().init();

  runApp(
    MultiProvider(
      providers: [
        ChangeNotifierProvider(create: (_) => AuthProvider()..checkAuth()),
        ChangeNotifierProvider(create: (_) => CartProvider()),
      ],
      child: const RestoFlowApp(),
    ),
  );
}

class RestoFlowApp extends StatefulWidget {
  const RestoFlowApp({super.key});

  @override
  State<RestoFlowApp> createState() => _RestoFlowAppState();
}

class _RestoFlowAppState extends State<RestoFlowApp> {
  late final GoRouter _router;

  @override
  void initState() {
    super.initState();
    _router = GoRouter(
      refreshListenable: context.read<AuthProvider>(),
      initialLocation: '/login',
      redirect: (context, state) {
        final auth = context.read<AuthProvider>();
        final isLoggedIn = auth.isLoggedIn;
        final isAuthRoute = state.matchedLocation == '/login' ||
            state.matchedLocation == '/register';

        if (!isLoggedIn && !isAuthRoute) return '/login';
        if (isLoggedIn && isAuthRoute) return '/';
        return null;
      },
      routes: [
        GoRoute(path: '/login', builder: (_, __) => const LoginScreen()),
        GoRoute(path: '/edit-profile', builder: (_, __) => const EditProfileScreen()),
        GoRoute(path: '/register', builder: (_, __) => const RegisterScreen()),
        GoRoute(path: '/', builder: (_, __) => const HomeScreen()),
        GoRoute(
          path: '/restaurant/:id',
          builder: (_, state) => RestaurantDetailScreen(
            restaurantId: state.pathParameters['id']!,
          ),
        ),
        GoRoute(path: '/cart', builder: (_, __) => const CartScreen()),
        GoRoute(path: '/checkout', builder: (_, __) => const CheckoutScreen()),

        // 🔥 NOUVELLES ROUTES
        GoRoute(
          path: '/order/:id',
          builder: (_, state) {
            final order = state.extra as Order?;
            if (order == null) {
              return const Scaffold(
                body: Center(child: Text('Commande introuvable')),
              );
            }
            return OrderTrackingScreen(order: order);
          },
        ),
        GoRoute(
          path: '/my-orders',
          builder: (_, __) => const MyOrdersScreen(),
        ),
        GoRoute(path: '/profile', builder: (_, __) => const ProfileScreen()),
        GoRoute(
          path: '/notifications',
          builder: (_, __) => const NotificationsScreen(),
        ),
      ],
    );
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp.router(
      title: 'RestoFlow',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.light,
      routerConfig: _router,
    );
  }
}