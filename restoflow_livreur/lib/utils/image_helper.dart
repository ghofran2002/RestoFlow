import 'constants.dart';

class ImageHelper {
  static String? resolveUrl(String? imagePath) {
    if (imagePath == null || imagePath.isEmpty) return null;
    if (imagePath.startsWith('http://localhost') ||
        imagePath.startsWith('https://localhost')) {
      return imagePath.replaceFirst('localhost', ApiConstants.host);
    }
    if (imagePath.startsWith('/')) {
      return '${ApiConstants.serverUrl}$imagePath';
    }
    return imagePath;
  }
}