const Task = require('../models/Task');
const User = require('../models/User');
const Project = require('../models/Project');
const notificationService = require('../services/notificationService');

const taskController = {
  async createTask(req, res) {
    try {
      const {
        title,
        description,
        priority = 'medium',
        deadline,
        assignedTo = [],
        project,
        estimatedHours = 0,
        complexity = 'moderate',
        tags = []
      } = req.body;

      const task = new Task({
        title,
        description,
        priority,
        deadline,
        assignedTo,
        createdBy: req.user.id,
        project,
        estimatedHours,
        complexity,
        tags
      });

      await task.save();

      // Populate task data
      await task.populate([
        { path: 'assignedTo', select: 'name email avatar' },
        { path: 'createdBy', select: 'name email avatar' },
        { path: 'project', select: 'name' }
      ]);

      // Send notifications to assigned users
      if (assignedTo.length > 0) {
        await notificationService.notifyTaskAssigned(task, assignedTo, req.user.id);
      }

      res.status(201).json({
        message: 'Task created successfully',
        task
      });
    } catch (error) {
      console.error('Create task error:', error);
      res.status(500).json({ message: 'Server error while creating task' });
    }
  },

  async getTasks(req, res) {
    try {
      const {
        page = 1,
        limit = 20,
        status,
        priority,
        assignedTo,
        project,
        search,
        sortBy = 'createdAt',
        sortOrder = 'desc'
      } = req.query;

      // Build query
      const query = {};
      
      if (status) query.status = status;
      if (priority) query.priority = priority;
      if (assignedTo) query.assignedTo = assignedTo;
      if (project) query.project = project;
      
      if (search) {
        query.$or = [
          { title: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } }
        ];
      }

      // Sort configuration
      const sort = {};
      sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

      const tasks = await Task.find(query)
        .populate('assignedTo', 'name email avatar')
        .populate('createdBy', 'name email avatar')
        .populate('project', 'name status')
        .sort(sort)
        .limit(limit * 1)
        .skip((page - 1) * limit);

      const total = await Task.countDocuments(query);

      res.json({
        tasks,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      });
    } catch (error) {
      console.error('Get tasks error:', error);
      res.status(500).json({ message: 'Server error while fetching tasks' });
    }
  },

  async getTaskById(req, res) {
    try {
      const task = await Task.findById(req.params.id)
        .populate('assignedTo', 'name email avatar skills workload performance')
        .populate('createdBy', 'name email avatar')
        .populate('project', 'name status deadline')
        .populate('history.changedBy', 'name avatar');

      if (!task) {
        return res.status(404).json({ message: 'Task not found' });
      }

      res.json({ task });
    } catch (error) {
      console.error('Get task error:', error);
      res.status(500).json({ message: 'Server error while fetching task' });
    }
  },

  async updateTask(req, res) {
    try {
      const taskId = req.params.id;
      const updates = req.body;
      const userId = req.user.id;

      const task = await Task.findById(taskId);
      if (!task) {
        return res.status(404).json({ message: 'Task not found' });
      }

      // Check permissions
      const canEdit = task.createdBy.toString() === userId || 
                     task.assignedTo.includes(userId) || 
                     req.user.role === 'admin';

      if (!canEdit) {
        return res.status(403).json({ message: 'Not authorized to update this task' });
      }

      // Track changes for notifications
      const changes = {};
      Object.keys(updates).forEach(key => {
        if (task[key] !== updates[key]) {
          changes[key] = { old: task[key], new: updates[key] };
        }
      });

      // Set modifier for history tracking
      task.modifiedBy = userId;

      // Update task
      Object.assign(task, updates);
      await task.save();

      // Populate updated task
      await task.populate([
        { path: 'assignedTo', select: 'name email avatar' },
        { path: 'createdBy', select: 'name email avatar' },
        { path: 'project', select: 'name' }
      ]);

      // Send notifications for significant changes
      if (Object.keys(changes).length > 0) {
        await notificationService.notifyTaskUpdated(task, userId, changes);
      }

      // Special notification for deadline changes
      if (changes.deadline) {
        await notificationService.notifyDeadlineChanged(task, updates.deadline, userId);
      }

      // Notification for task completion
      if (changes.status && updates.status === 'done') {
        await notificationService.notifyTaskCompleted(task, userId);
      }

      res.json({
        message: 'Task updated successfully',
        task
      });
    } catch (error) {
      console.error('Update task error:', error);
      res.status(500).json({ message: 'Server error while updating task' });
    }
  },

  async deleteTask(req, res) {
    try {
      const taskId = req.params.id;
      const userId = req.user.id;

      const task = await Task.findById(taskId);
      if (!task) {
        return res.status(404).json({ message: 'Task not found' });
      }

      // Check permissions
      const canDelete = task.createdBy.toString() === userId || req.user.role === 'admin';
      if (!canDelete) {
        return res.status(403).json({ message: 'Not authorized to delete this task' });
      }

      await Task.findByIdAndDelete(taskId);

      res.json({ message: 'Task deleted successfully' });
    } catch (error) {
      console.error('Delete task error:', error);
      res.status(500).json({ message: 'Server error while deleting task' });
    }
  },

  async getMyTasks(req, res) {
    try {
      const userId = req.user.id;
      const { status, priority } = req.query;

      const query = { assignedTo: userId };
      if (status) query.status = status;
      if (priority) query.priority = priority;

      const tasks = await Task.find(query)
        .populate('createdBy', 'name email avatar')
        .populate('project', 'name status')
        .sort({ deadline: 1, priority: -1 });

      res.json({ tasks });
    } catch (error) {
      console.error('Get my tasks error:', error);
      res.status(500).json({ message: 'Server error while fetching tasks' });
    }
  },

  async getTaskStats(req, res) {
    try {
      const userId = req.user.id;

      const stats = await Task.aggregate([
        {
          $facet: {
            byStatus: [
              { $group: { _id: '$status', count: { $sum: 1 } } }
            ],
            byPriority: [
              { $group: { _id: '$priority', count: { $sum: 1 } } }
            ],
            myTasks: [
              { $match: { assignedTo: userId } },
              { $group: { _id: '$status', count: { $sum: 1 } } }
            ],
            overdue: [
              {
                $match: {
                  deadline: { $lt: new Date() },
                  status: { $ne: 'done' }
                }
              },
              { $count: 'count' }
            ]
          }
        }
      ]);

      res.json({ stats: stats[0] });
    } catch (error) {
      console.error('Get task stats error:', error);
      res.status(500).json({ message: 'Server error while fetching task statistics' });
    }
  },

  async assignTask(req, res) {
    try {
      const { taskId } = req.params;
      const { userIds } = req.body;
      const assignedBy = req.user.id;

      const task = await Task.findById(taskId);
      if (!task) {
        return res.status(404).json({ message: 'Task not found' });
      }

      // Check permissions
      const canAssign = task.createdBy.toString() === assignedBy || req.user.role === 'admin';
      if (!canAssign) {
        return res.status(403).json({ message: 'Not authorized to assign this task' });
      }

      // Update task assignment
      task.assignedTo = userIds;
      task.modifiedBy = assignedBy;
      await task.save();

      // Send notifications
      await notificationService.notifyTaskAssigned(task, userIds, assignedBy);

      await task.populate('assignedTo', 'name email avatar');

      res.json({
        message: 'Task assigned successfully',
        task
      });
    } catch (error) {
      console.error('Assign task error:', error);
      res.status(500).json({ message: 'Server error while assigning task' });
    }
  }
};

module.exports = taskController;