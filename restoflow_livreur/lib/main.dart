import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import 'api/api_client.dart';
import 'models/delivery.dart';
import 'providers/auth_provider.dart';
import 'screens/auth/login_screen.dart';
import 'screens/home/home_screen.dart';
import 'screens/profile/profile_screen.dart';
import 'screens/delivery/delivery_detail_screen.dart';
import 'theme/app_theme.dart';
import 'screens/profile/edit_profile_screen.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await ApiClient().init();

  runApp(
    ChangeNotifierProvider(
      create: (_) => AuthProvider()..checkAuth(),
      child: const RestoFlowLivreurApp(),
    ),
  );
}

class RestoFlowLivreurApp extends StatefulWidget {
  const RestoFlowLivreurApp({super.key});

  @override
  State<RestoFlowLivreurApp> createState() => _RestoFlowLivreurAppState();
}

class _RestoFlowLivreurAppState extends State<RestoFlowLivreurApp> {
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
        final isLoginRoute = state.matchedLocation == '/login';

        if (!isLoggedIn && !isLoginRoute) return '/login';
        if (isLoggedIn && isLoginRoute) return '/';
        return null;
      },
      routes: [
        GoRoute(path: '/login', builder: (_, __) => const LoginScreen()),
        GoRoute(path: '/', builder: (_, __) => const HomeScreen()),
        GoRoute(path: '/profile', builder: (_, __) => const ProfileScreen()),
        GoRoute(path: '/edit-profile',builder: (_, __) => const EditProfileScreen(),),
        GoRoute(
          path: '/delivery/:id',
          builder: (_, state) {
            final delivery = state.extra as Delivery?;
            if (delivery == null) {
              return const Scaffold(
                body: Center(child: Text('Livraison introuvable')),
              );
            }
            return DeliveryDetailScreen(delivery: delivery);
          },
        ),
      ],
    );
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp.router(
      title: 'RestoFlow Livreur',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.light,
      routerConfig: _router,
    );
  }
}