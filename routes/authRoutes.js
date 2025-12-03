const express = require('express');
const authController = require('../Authcontrollers/authController');
const { verifyToken } = require('../Authcontrollers/authMiddleware');

const router = express.Router();

router.post('/register', authController.register);
router.post('/login', authController.login);
router.delete('/:id', verifyToken, authController.deleteUser);

module.exports = router;
