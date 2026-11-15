import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';
import '../../providers/auth_provider.dart';
import '../../theme/app_theme.dart';

class ProfileScreen extends StatelessWidget {
  const ProfileScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final auth = context.watch<AuthProvider>();
    final user = auth.user;

    return Scaffold(
      backgroundColor: AppTheme.background,
      appBar: AppBar(
        title: const Text('Mon profil'),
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
          children: [
            Container(
              width: 100,
              height: 100,
              decoration: BoxDecoration(
                color: AppTheme.primary.withOpacity(0.1),
                shape: BoxShape.circle,
              ),
              child: Center(
                child: Text(
                  user?.name.substring(0, 1).toUpperCase() ?? 'L',
                  style: const TextStyle(
                    fontSize: 40,
                    fontWeight: FontWeight.bold,
                    color: AppTheme.primary,
                  ),
                ),
              ),
            ),
            const SizedBox(height: 16),
            Text(
              user?.name ?? 'Livreur',
              style: const TextStyle(
                fontSize: 24,
                fontWeight: FontWeight.bold,
                color: AppTheme.dark,
              ),
            ),
            Text(
              user?.email ?? '',
              style: const TextStyle(color: AppTheme.grey, fontSize: 14),
            ),
            const SizedBox(height: 32),

            _InfoTile(
              icon: Icons.person,
              label: 'Nom',
              value: user?.name ?? '—',
            ),
            const SizedBox(height: 8),
            _InfoTile(
              icon: Icons.email,
              label: 'Email',
              value: user?.email ?? '—',
            ),
            const SizedBox(height: 8),
            _InfoTile(
              icon: Icons.phone,
              label: 'Téléphone',
              value: user?.phone ?? 'Non renseigné',
            ),
            const SizedBox(height: 8),
            _InfoTile(
              icon: Icons.badge,
              label: 'CIN',
              value: user?.cin ?? 'Non renseigné',
            ),
            const SizedBox(height: 8),
            _InfoTile(
              icon: Icons.two_wheeler,
              label: 'Véhicule',
              value: user?.vehicleType != null
                  ? '${user!.vehicleType}${user.vehiclePlate != null ? ' (${user.vehiclePlate})' : ''}'
                  : 'Non renseigné',
            ),
            const SizedBox(height: 8),
            _InfoTile(
              icon: Icons.circle,
              label: 'Disponibilité',
              value: user?.isAvailable == true ? 'Disponible' : 'Indisponible',
              iconColor: user?.isAvailable == true
                  ? AppTheme.success
                  : AppTheme.grey,
            ),

            const SizedBox(height: 32),
            _ActionTile(
              icon: Icons.edit,
              label: 'Modifier le profil',
              onTap: () => context.go('/edit-profile'),
            ),
            _ActionTile(
              icon: Icons.logout,
              label: 'Se déconnecter',
              isDanger: true,
              onTap: () async {
                final confirm = await showDialog<bool>(
                  context: context,
                  builder: (ctx) => AlertDialog(
                    title: const Text('Déconnexion'),
                    content: const Text('Voulez-vous vraiment vous déconnecter ?'),
                    actions: [
                      TextButton(
                        onPressed: () => Navigator.pop(ctx, false),
                        child: const Text('Annuler'),
                      ),
                      TextButton(
                        onPressed: () => Navigator.pop(ctx, true),
                        style: TextButton.styleFrom(foregroundColor: Colors.red),
                        child: const Text('Déconnecter'),
                      ),
                    ],
                  ),
                );

                if (confirm == true && context.mounted) {
                  await auth.logout();
                  if (context.mounted) context.go('/login');
                }
              },
            ),
          ],
        ),
      ),
    );
  }
}

class _InfoTile extends StatelessWidget {
  final IconData icon;
  final String label;
  final String value;
  final Color? iconColor;

  const _InfoTile({
    required this.icon,
    required this.label,
    required this.value,
    this.iconColor,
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
        children: [
          Icon(icon, color: iconColor ?? AppTheme.primary, size: 22),
          const SizedBox(width: 12),
          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                label,
                style: const TextStyle(fontSize: 12, color: AppTheme.grey),
              ),
              const SizedBox(height: 2),
              Text(
                value,
                style: const TextStyle(
                  fontSize: 15,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _ActionTile extends StatelessWidget {
  final IconData icon;
  final String label;
  final VoidCallback onTap;
  final bool isDanger;

  const _ActionTile({
    required this.icon,
    required this.label,
    required this.onTap,
    this.isDanger = false,
  });

  @override
  Widget build(BuildContext context) {
    final color = isDanger ? Colors.red : AppTheme.dark;
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(12),
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(12),
        ),
        child: Row(
          children: [
            Icon(icon, color: color, size: 22),
            const SizedBox(width: 12),
            Expanded(
              child: Text(
                label,
                style: TextStyle(
                  fontSize: 15,
                  fontWeight: FontWeight.w600,
                  color: color,
                ),
              ),
            ),
            const Icon(Icons.chevron_right, color: AppTheme.grey),
          ],
        ),
      ),
    );
  }
}