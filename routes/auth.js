const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/AuthController');

router.post('/register', (req, res) => AuthController.register(req, res));
router.post('/login', (req, res) => AuthController.login(req, res));
router.post('/logout', (req, res) => AuthController.logout(req, res));
router.get('/me', (req, res) => AuthController.getCurrentUser(req, res));

module.exports = router;

