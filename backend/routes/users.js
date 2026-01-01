const express = require('express');
const userController = require('../controllers/userController');
const { auth, adminAuth } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(auth);

// User management
router.get('/', userController.getAllUsers);
router.get('/dashboard', userController.getUserDashboard);
router.get('/team-dashboard', userController.getTeamDashboard);
router.get('/:id', userController.getUserById);
router.put('/:id', userController.updateUser);
router.put('/:id/workload', userController.updateWorkload);
router.get('/:id/performance', userController.getUserPerformance);

// Admin only routes
router.put('/:id/deactivate', adminAuth, userController.deactivateUser);

module.exports = router;