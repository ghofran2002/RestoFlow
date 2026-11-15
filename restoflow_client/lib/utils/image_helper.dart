import 'constants.dart';

class ImageHelper {
  static String? resolveUrl(String? imagePath) {
    if (imagePath == null || imagePath.isEmpty) return null;

    // URL complète avec localhost → remplacer par l'IP émulateur
    if (imagePath.startsWith('http://localhost') ||
        imagePath.startsWith('https://localhost')) {
      return imagePath.replaceFirst('localhost', ApiConstants.host);
    }

    // Chemin relatif /uploads/... → préfixer avec l'URL serveur
    if (imagePath.startsWith('/')) {
      return '${ApiConstants.serverUrl}$imagePath';
    }

    // URL externe complète
    return imagePath;
  }
}