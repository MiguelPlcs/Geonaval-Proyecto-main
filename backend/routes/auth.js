const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const auth = require('../middlewares/auth');

// @route   POST api/auth/login
// @desc    Autenticar usuario y obtener token
// @access  Public
router.post('/login', authController.login);

// @route   GET api/auth/me
// @desc    Obtener datos del usuario logueado
// @access  Private
router.get('/me', auth, authController.getUsuario);

module.exports = router;
