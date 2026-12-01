const express = require('express');
const { body, param } = require('express-validator');
const {
  listLivreurs, createLivreur, updateLivreur, deleteLivreur,
  listClients, getClientDetails, blockClient, unblockClient,
  listAvailableLivreurs, updateMyLivreurProfile, resetPassword,
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');
const validate = require('../middleware/validate');
const { ROLES } = require('../utils/constants');

const router = express.Router();

router.use(protect);

// 🆕 Route accessible aux restaurant_admin ET admin
router.get(
  '/livreurs-available',
  authorize(ROLES.ADMIN, ROLES.RESTAURANT_ADMIN),
  listAvailableLivreurs
);
// PATCH /api/users/livreurs/me — livreur modifie son propre profil
router.patch(
  '/livreurs/me',
  authorize(ROLES.LIVREUR),
  updateMyLivreurProfile
);
// Routes admin uniquement (à partir d'ici)
router.use(authorize(ROLES.ADMIN));

// Réinitialiser le mot de passe d'un compte depuis l'administration
router.patch(
  '/:id/password',
  [
    param('id').isMongoId().withMessage('Identifiant utilisateur invalide'),
    body('password').isLength({ min: 6 }).withMessage('Mot de passe min 6 caractères'),
  ],
  validate,
  resetPassword
);

// Livreurs
router.get('/livreurs', listLivreurs);
router.post(
  '/livreurs',
  [
    body('name').trim().notEmpty().withMessage('Nom requis'),
    body('email').isEmail().withMessage('Email invalide'),
    body('password').isLength({ min: 6 }).withMessage('Mot de passe min 6 caractères'),
  ],
  validate,
  createLivreur
);
router.patch('/livreurs/:id', [param('id').isMongoId()], validate, updateLivreur);
router.delete('/livreurs/:id', [param('id').isMongoId()], validate, deleteLivreur);

// Clients
router.get('/clients', listClients);
router.get('/clients/:id', [param('id').isMongoId()], validate, getClientDetails);
router.patch('/clients/:id/block', [param('id').isMongoId()], validate, blockClient);
router.patch('/clients/:id/unblock', [param('id').isMongoId()], validate, unblockClient);

module.exports = router;