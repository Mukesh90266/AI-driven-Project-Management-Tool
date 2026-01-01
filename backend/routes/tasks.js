const express = require('express');
const taskController = require('../controllers/taskController');
const { auth } = require('../middleware/auth');
const { validateTask } = require('../middleware/validation');

const router = express.Router();

// All routes require authentication
router.use(auth);

// Task CRUD operations
router.post('/', validateTask, taskController.createTask);
router.get('/', taskController.getTasks);
router.get('/my-tasks', taskController.getMyTasks);
router.get('/stats', taskController.getTaskStats);
router.get('/:id', taskController.getTaskById);
router.put('/:id', validateTask, taskController.updateTask);
router.delete('/:id', taskController.deleteTask);

// Task assignment
router.put('/:taskId/assign', taskController.assignTask);

module.exports = router;