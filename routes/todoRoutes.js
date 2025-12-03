const express = require('express');
const todoController = require('../controllers/todoController');
const { verifyToken } = require('../Authcontrollers/authMiddleware');

const router = express.Router();

// All todo routes require authentication
router.post('/', verifyToken, todoController.createTodo);
router.get('/', verifyToken, todoController.getTodos);
router.get('/:id', verifyToken, todoController.getTodo);
router.put('/:id', verifyToken, todoController.updateTodo);
router.delete('/:id', verifyToken, todoController.deleteTodo);

module.exports = router;
