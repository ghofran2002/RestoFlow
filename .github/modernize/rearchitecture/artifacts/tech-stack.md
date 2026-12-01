# Existing technology stack

- Backend: CommonJS Node.js, Express 5, Mongoose 9, MongoDB, JWT, bcryptjs, express-validator, Multer, Helmet, CORS and Morgan.
- Web: React 19, React Router 7, Vite 8, Axios, Tailwind CSS, Framer Motion, Lucide React and Recharts.
- Mobile: Flutter/Dart SDK 3.13, Dio, GoRouter, Provider, SharedPreferences, Google Fonts, cached_network_image and (livreur only) Geolocator.
- Runtime configuration is supplied through `.env` files for the backend and Vite applications. Flutter API hosts are compiled in `lib/utils/constants.dart`.
- No backend automated test script is defined; web projects expose lint/build scripts and mobile projects use Flutter analyze/test.
