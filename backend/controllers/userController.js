const User = require('../models/User');
const Task = require('../models/Task');

const userController = {
  async getAllUsers(req, res) {
    try {
      const { page = 1, limit = 20, role, isActive = true } = req.query;

      const query = {};
      if (role) query.role = role;
      if (isActive !== undefined) query.isActive = isActive === 'true';

      const users = await User.find(query)
        .select('-password')
        .sort({ name: 1 })
        .limit(limit * 1)
        .skip((page - 1) * limit);

      const total = await User.countDocuments(query);

      res.json({
        users,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      });
    } catch (error) {
      console.error('Get all users error:', error);
      res.status(500).json({ message: 'Server error while fetching users' });
    }
  },

  async getUserById(req, res) {
    try {
      const user = await User.findById(req.params.id).select('-password');
      
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      res.json({ user });
    } catch (error) {
      console.error('Get user error:', error);
      res.status(500).json({ message: 'Server error while fetching user' });
    }
  },

  async updateUser(req, res) {
    try {
      const userId = req.params.id;
      const updates = req.body;
      const currentUserId = req.user.id;

      // Check permissions - users can only update themselves unless admin
      if (userId !== currentUserId && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Not authorized to update this user' });
      }

      // Prevent non-admins from changing role
      if (updates.role && req.user.role !== 'admin') {
        delete updates.role;
      }

      // Prevent password updates through this endpoint
      delete updates.password;

      const user = await User.findByIdAndUpdate(
        userId,
        updates,
        { new: true, runValidators: true }
      ).select('-password');

      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      res.json({
        message: 'User updated successfully',
        user
      });
    } catch (error) {
      console.error('Update user error:', error);
      res.status(500).json({ message: 'Server error while updating user' });
    }
  },

  async deactivateUser(req, res) {
    try {
      const userId = req.params.id;

      // Only admins can deactivate users
      if (req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Admin access required' });
      }

      // Prevent self-deactivation
      if (userId === req.user.id) {
        return res.status(400).json({ message: 'Cannot deactivate your own account' });
      }

      const user = await User.findByIdAndUpdate(
        userId,
        { isActive: false },
        { new: true }
      ).select('-password');

      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      res.json({
        message: 'User deactivated successfully',
        user
      });
    } catch (error) {
      console.error('Deactivate user error:', error);
      res.status(500).json({ message: 'Server error while deactivating user' });
    }
  },

  async getUserDashboard(req, res) {
    try {
      const userId = req.user.id;

      // Get user's task statistics
      const taskStats = await Task.aggregate([
        {
          $match: { assignedTo: userId }
        },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 }
          }
        }
      ]);

      // Get overdue tasks
      const overdueTasks = await Task.countDocuments({
        assignedTo: userId,
        deadline: { $lt: new Date() },
        status: { $ne: 'done' }
      });

      // Get recent tasks
      const recentTasks = await Task.find({ assignedTo: userId })
        .populate('createdBy', 'name avatar')
        .populate('project', 'name')
        .sort({ updatedAt: -1 })
        .limit(5);

      // Get upcoming deadlines
      const upcomingDeadlines = await Task.find({
        assignedTo: userId,
        status: { $ne: 'done' },
        deadline: {
          $gte: new Date(),
          $lte: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // Next 7 days
        }
      })
      .populate('project', 'name')
      .sort({ deadline: 1 })
      .limit(5);

      // Calculate workload
      const currentWorkload = await Task.aggregate([
        {
          $match: {
            assignedTo: userId,
            status: { $in: ['todo', 'in-progress'] }
          }
        },
        {
          $group: {
            _id: null,
            totalHours: { $sum: '$estimatedHours' }
          }
        }
      ]);

      const user = await User.findById(userId).select('-password');

      res.json({
        user,
        taskStats,
        overdueTasks,
        recentTasks,
        upcomingDeadlines,
        workload: {
          current: currentWorkload[0]?.totalHours || 0,
          capacity: user.workload?.capacity || 40
        }
      });
    } catch (error) {
      console.error('Get user dashboard error:', error);
      res.status(500).json({ message: 'Server error while fetching dashboard data' });
    }
  },

  async getTeamDashboard(req, res) {
    try {
      // Get all active team members
      const teamMembers = await User.find({ 
        isActive: true,
        role: 'team_member' 
      }).select('-password');

      // Get task distribution by user
      const taskDistribution = await Task.aggregate([
        {
          $match: { status: { $ne: 'done' } }
        },
        {
          $unwind: '$assignedTo'
        },
        {
          $group: {
            _id: '$assignedTo',
            totalTasks: { $sum: 1 },
            totalHours: { $sum: '$estimatedHours' }
          }
        },
        {
          $lookup: {
            from: 'users',
            localField: '_id',
            foreignField: '_id',
            as: 'user'
          }
        },
        {
          $unwind: '$user'
        },
        {
          $project: {
            userId: '$_id',
            name: '$user.name',
            avatar: '$user.avatar',
            totalTasks: 1,
            totalHours: 1,
            capacity: '$user.workload.capacity'
          }
        }
      ]);

      // Get overall project statistics
      const overallStats = await Task.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 }
          }
        }
      ]);

      // Get performance metrics
      const performanceMetrics = await User.aggregate([
        {
          $match: { isActive: true, role: 'team_member' }
        },
        {
          $project: {
            name: 1,
            avatar: 1,
            completedTasks: '$performance.completedTasks',
            averageCompletionTime: '$performance.averageCompletionTime',
            onTimeDelivery: '$performance.onTimeDelivery'
          }
        },
        {
          $sort: { completedTasks: -1 }
        }
      ]);

      res.json({
        teamMembers,
        taskDistribution,
        overallStats,
        performanceMetrics
      });
    } catch (error) {
      console.error('Get team dashboard error:', error);
      res.status(500).json({ message: 'Server error while fetching team dashboard data' });
    }
  },

  async updateWorkload(req, res) {
    try {
      const userId = req.params.id;
      const { current, capacity } = req.body;

      // Check permissions
      if (userId !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Not authorized to update this user\'s workload' });
      }

      const user = await User.findByIdAndUpdate(
        userId,
        {
          'workload.current': current,
          'workload.capacity': capacity
        },
        { new: true, runValidators: true }
      ).select('-password');

      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      res.json({
        message: 'Workload updated successfully',
        user
      });
    } catch (error) {
      console.error('Update workload error:', error);
      res.status(500).json({ message: 'Server error while updating workload' });
    }
  },

  async getUserPerformance(req, res) {
    try {
      const userId = req.params.id;

      // Get detailed performance data
      const completedTasks = await Task.find({
        assignedTo: userId,
        status: 'done',
        completedAt: { $exists: true }
      })
      .populate('project', 'name')
      .sort({ completedAt: -1 })
      .limit(20);

      // Calculate performance metrics
      const performanceData = await Task.aggregate([
        {
          $match: {
            assignedTo: userId,
            status: 'done',
            completedAt: { $exists: true }
          }
        },
        {
          $group: {
            _id: null,
            totalCompleted: { $sum: 1 },
            avgActualHours: { $avg: '$actualHours' },
            avgEstimatedHours: { $avg: '$estimatedHours' },
            onTimeCount: {
              $sum: {
                $cond: [
                  { $lte: ['$completedAt', '$deadline'] },
                  1,
                  0
                ]
              }
            }
          }
        }
      ]);

      const metrics = performanceData[0] || {
        totalCompleted: 0,
        avgActualHours: 0,
        avgEstimatedHours: 0,
        onTimeCount: 0
      };

      const onTimeDeliveryRate = metrics.totalCompleted > 0 
        ? (metrics.onTimeCount / metrics.totalCompleted) * 100 
        : 0;

      res.json({
        completedTasks,
        metrics: {
          ...metrics,
          onTimeDeliveryRate: Math.round(onTimeDeliveryRate * 100) / 100
        }
      });
    } catch (error) {
      console.error('Get user performance error:', error);
      res.status(500).json({ message: 'Server error while fetching performance data' });
    }
  }
};

module.exports = userController;