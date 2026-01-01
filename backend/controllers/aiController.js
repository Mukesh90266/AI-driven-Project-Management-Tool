const aiService = require('../services/aiService');
const Task = require('../models/Task');
const User = require('../models/User');
const Project = require('../models/Project');
const AISuggestion = require('../models/AISuggestion');
const notificationService = require('../services/notificationService');

const aiController = {
  async suggestAssignment(req, res) {
    try {
      const { taskId } = req.body;

      const task = await Task.findById(taskId);
      if (!task) {
        return res.status(404).json({ message: 'Task not found' });
      }

      // Get available users (active team members)
      const availableUsers = await User.find({ 
        isActive: true, 
        role: 'team_member' 
      });

      if (availableUsers.length === 0) {
        return res.status(400).json({ message: 'No available team members found' });
      }

      const suggestion = await aiService.suggestTaskAssignment(task, availableUsers);

      res.json({
        message: 'Assignment suggestion generated successfully',
        suggestion: {
          type: 'assignment',
          recommendedUser: suggestion.recommendedUser,
          confidence: suggestion.confidence,
          reasoning: suggestion.reasoning,
          suggestionId: suggestion.suggestionId
        }
      });
    } catch (error) {
      console.error('AI assignment suggestion error:', error);
      res.status(500).json({ 
        message: 'Failed to generate assignment suggestion',
        error: error.message 
      });
    }
  },

  async suggestDeadline(req, res) {
    try {
      const { taskId, projectId } = req.body;

      const task = await Task.findById(taskId);
      if (!task) {
        return res.status(404).json({ message: 'Task not found' });
      }

      let projectContext = {};
      if (projectId || task.project) {
        const project = await Project.findById(projectId || task.project);
        if (project) {
          projectContext = {
            deadline: project.deadline,
            priority: project.priority
          };
        }
      }

      const suggestion = await aiService.suggestDeadline(task, projectContext);

      res.json({
        message: 'Deadline suggestion generated successfully',
        suggestion: {
          type: 'deadline',
          recommendedDeadline: suggestion.recommendedDeadline,
          confidence: suggestion.confidence,
          reasoning: suggestion.reasoning,
          suggestionId: suggestion.suggestionId
        }
      });
    } catch (error) {
      console.error('AI deadline suggestion error:', error);
      res.status(500).json({ 
        message: 'Failed to generate deadline suggestion',
        error: error.message 
      });
    }
  },

  async suggestPriority(req, res) {
    try {
      const { taskId, projectId } = req.body;

      const task = await Task.findById(taskId);
      if (!task) {
        return res.status(404).json({ message: 'Task not found' });
      }

      let projectContext = {};
      if (projectId || task.project) {
        const project = await Project.findById(projectId || task.project);
        if (project) {
          projectContext = {
            priority: project.priority,
            deadline: project.deadline
          };
        }
      }

      const suggestion = await aiService.suggestPriority(task, projectContext);

      res.json({
        message: 'Priority suggestion generated successfully',
        suggestion: {
          type: 'priority',
          recommendedPriority: suggestion.recommendedPriority,
          confidence: suggestion.confidence,
          reasoning: suggestion.reasoning,
          suggestionId: suggestion.suggestionId
        }
      });
    } catch (error) {
      console.error('AI priority suggestion error:', error);
      res.status(500).json({ 
        message: 'Failed to generate priority suggestion',
        error: error.message 
      });
    }
  },

  async getAllSuggestions(req, res) {
    try {
      const { taskId } = req.params;

      const task = await Task.findById(taskId);
      if (!task) {
        return res.status(404).json({ message: 'Task not found' });
      }

      // Get available users for assignment suggestions
      const availableUsers = await User.find({ 
        isActive: true, 
        role: 'team_member' 
      });

      // Get project context if available
      let projectContext = {};
      if (task.project) {
        const project = await Project.findById(task.project);
        if (project) {
          projectContext = {
            deadline: project.deadline,
            priority: project.priority
          };
        }
      }

      // Generate all suggestions in parallel
      const [assignmentSuggestion, deadlineSuggestion, prioritySuggestion] = await Promise.all([
        availableUsers.length > 0 ? aiService.suggestTaskAssignment(task, availableUsers) : null,
        aiService.suggestDeadline(task, projectContext),
        aiService.suggestPriority(task, projectContext)
      ]);

      const suggestions = {
        assignment: assignmentSuggestion ? {
          type: 'assignment',
          recommendedUser: assignmentSuggestion.recommendedUser,
          confidence: assignmentSuggestion.confidence,
          reasoning: assignmentSuggestion.reasoning,
          suggestionId: assignmentSuggestion.suggestionId
        } : null,
        deadline: {
          type: 'deadline',
          recommendedDeadline: deadlineSuggestion.recommendedDeadline,
          confidence: deadlineSuggestion.confidence,
          reasoning: deadlineSuggestion.reasoning,
          suggestionId: deadlineSuggestion.suggestionId
        },
        priority: {
          type: 'priority',
          recommendedPriority: prioritySuggestion.recommendedPriority,
          confidence: prioritySuggestion.confidence,
          reasoning: prioritySuggestion.reasoning,
          suggestionId: prioritySuggestion.suggestionId
        }
      };

      res.json({
        message: 'All suggestions generated successfully',
        suggestions
      });
    } catch (error) {
      console.error('AI all suggestions error:', error);
      res.status(500).json({ 
        message: 'Failed to generate suggestions',
        error: error.message 
      });
    }
  },

  async applySuggestion(req, res) {
    try {
      const { suggestionId, taskId } = req.body;
      const userId = req.user.id;

      const suggestion = await AISuggestion.findById(suggestionId);
      if (!suggestion) {
        return res.status(404).json({ message: 'Suggestion not found' });
      }

      const task = await Task.findById(taskId);
      if (!task) {
        return res.status(404).json({ message: 'Task not found' });
      }

      // Check permissions
      const canApply = task.createdBy.toString() === userId || 
                      task.assignedTo.includes(userId) || 
                      req.user.role === 'admin';

      if (!canApply) {
        return res.status(403).json({ message: 'Not authorized to apply suggestions to this task' });
      }

      // Apply the suggestion based on type
      let updateData = {};
      switch (suggestion.suggestionType) {
        case 'assignment':
          updateData.assignedTo = [suggestion.suggestion.userId];
          break;
        case 'deadline':
          updateData.deadline = suggestion.suggestion.deadline;
          break;
        case 'priority':
          updateData.priority = suggestion.suggestion.priority;
          break;
        default:
          return res.status(400).json({ message: 'Invalid suggestion type' });
      }

      // Update task
      task.modifiedBy = userId;
      Object.assign(task, updateData);
      await task.save();

      // Update suggestion status
      suggestion.status = 'accepted';
      suggestion.acceptedBy = userId;
      suggestion.acceptedAt = new Date();
      await suggestion.save();

      // Send notification
      await notificationService.notifyAISuggestionApplied(task, suggestion.suggestionType, userId);

      await task.populate([
        { path: 'assignedTo', select: 'name email avatar' },
        { path: 'createdBy', select: 'name email avatar' },
        { path: 'project', select: 'name' }
      ]);

      res.json({
        message: 'Suggestion applied successfully',
        task,
        appliedSuggestion: suggestion
      });
    } catch (error) {
      console.error('Apply suggestion error:', error);
      res.status(500).json({ 
        message: 'Failed to apply suggestion',
        error: error.message 
      });
    }
  },

  async rejectSuggestion(req, res) {
    try {
      const { suggestionId } = req.body;
      const userId = req.user.id;

      const suggestion = await AISuggestion.findById(suggestionId);
      if (!suggestion) {
        return res.status(404).json({ message: 'Suggestion not found' });
      }

      suggestion.status = 'rejected';
      suggestion.acceptedBy = userId;
      suggestion.acceptedAt = new Date();
      await suggestion.save();

      res.json({
        message: 'Suggestion rejected successfully',
        suggestion
      });
    } catch (error) {
      console.error('Reject suggestion error:', error);
      res.status(500).json({ 
        message: 'Failed to reject suggestion',
        error: error.message 
      });
    }
  },

  async getSuggestionHistory(req, res) {
    try {
      const { taskId } = req.params;
      const { page = 1, limit = 10 } = req.query;

      const suggestions = await AISuggestion.find({ task: taskId })
        .populate('acceptedBy', 'name avatar')
        .sort({ createdAt: -1 })
        .limit(limit * 1)
        .skip((page - 1) * limit);

      const total = await AISuggestion.countDocuments({ task: taskId });

      res.json({
        suggestions,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      });
    } catch (error) {
      console.error('Get suggestion history error:', error);
      res.status(500).json({ 
        message: 'Failed to get suggestion history',
        error: error.message 
      });
    }
  },

  async getAIStats(req, res) {
    try {
      const stats = await aiService.getAISuggestionStats();
      
      // Additional stats
      const totalSuggestions = await AISuggestion.countDocuments();
      const recentSuggestions = await AISuggestion.countDocuments({
        createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
      });

      res.json({
        stats,
        summary: {
          totalSuggestions,
          recentSuggestions,
          generatedAt: new Date()
        }
      });
    } catch (error) {
      console.error('Get AI stats error:', error);
      res.status(500).json({ 
        message: 'Failed to get AI statistics',
        error: error.message 
      });
    }
  },

  async suggestTaskBreakdown(req, res) {
    try {
      const { taskId } = req.body;

      const task = await Task.findById(taskId);
      if (!task) {
        return res.status(404).json({ message: 'Task not found' });
      }

      const breakdown = await aiService.suggestTaskBreakdown(task);

      res.json({
        message: 'Task breakdown generated successfully',
        breakdown: {
          type: 'task_breakdown',
          subtasks: breakdown.subtasks,
          totalEstimatedHours: breakdown.totalEstimatedHours,
          reasoning: breakdown.reasoning,
          processingTime: breakdown.processingTime
        }
      });
    } catch (error) {
      console.error('AI task breakdown error:', error);
      res.status(500).json({ 
        message: 'Failed to generate task breakdown',
        error: error.message 
      });
    }
  },

  async suggestTaskOptimization(req, res) {
    try {
      const { projectId } = req.body;

      // Get all tasks for the project or user's tasks
      const tasks = projectId 
        ? await Task.find({ project: projectId })
        : await Task.find({ assignedTo: req.user.id });

      // Get team members
      const teamMembers = await User.find({ 
        isActive: true, 
        role: 'team_member' 
      });

      const optimization = await aiService.suggestTaskOptimization(tasks, teamMembers);

      res.json({
        message: 'Task optimization suggestions generated successfully',
        optimization: {
          type: 'task_optimization',
          ...optimization
        }
      });
    } catch (error) {
      console.error('AI task optimization error:', error);
      res.status(500).json({ 
        message: 'Failed to generate task optimization',
        error: error.message 
      });
    }
  },

  async suggestNewTasks(req, res) {
    try {
      const { projectContext, teamContext } = req.body;

      const suggestions = await aiService.suggestTaskCreation(projectContext, teamContext);

      res.json({
        message: 'New task suggestions generated successfully',
        suggestions: {
          type: 'new_tasks',
          ...suggestions
        }
      });
    } catch (error) {
      console.error('AI new task suggestions error:', error);
      res.status(500).json({ 
        message: 'Failed to generate new task suggestions',
        error: error.message 
      });
    }
  },

  async analyzeTaskRisks(req, res) {
    try {
      const { taskId, projectContext } = req.body;

      const task = await Task.findById(taskId);
      if (!task) {
        return res.status(404).json({ message: 'Task not found' });
      }

      const riskAnalysis = await aiService.analyzeTaskRisks(task, projectContext || {});

      res.json({
        message: 'Task risk analysis completed successfully',
        riskAnalysis: {
          type: 'risk_analysis',
          taskId: taskId,
          ...riskAnalysis
        }
      });
    } catch (error) {
      console.error('AI risk analysis error:', error);
      res.status(500).json({ 
        message: 'Failed to generate risk analysis',
        error: error.message 
      });
    }
  },

  async getSmartInsights(req, res) {
    try {
      const userId = req.user.id;

      // Get user's tasks
      const userTasks = await Task.find({ assignedTo: userId })
        .populate('assignedTo', 'name workload performance')
        .sort({ deadline: 1 });

      // Generate multiple AI insights
      const insights = [];

      // 1. Workload analysis
      const overdueTasks = userTasks.filter(task => 
        new Date(task.deadline) < new Date() && task.status !== 'done'
      );

      if (overdueTasks.length > 0) {
        insights.push({
          type: 'warning',
          title: 'Overdue Tasks Detected',
          message: `You have ${overdueTasks.length} overdue tasks. Consider reprioritizing or requesting help.`,
          action: 'Review overdue tasks',
          priority: 'high'
        });
      }

      // 2. Upcoming deadlines
      const upcomingTasks = userTasks.filter(task => {
        const daysUntilDeadline = (new Date(task.deadline) - new Date()) / (1000 * 60 * 60 * 24);
        return daysUntilDeadline <= 3 && daysUntilDeadline > 0 && task.status !== 'done';
      });

      if (upcomingTasks.length > 0) {
        insights.push({
          type: 'info',
          title: 'Upcoming Deadlines',
          message: `${upcomingTasks.length} tasks due within 3 days. Plan your time accordingly.`,
          action: 'View upcoming tasks',
          priority: 'medium'
        });
      }

      // 3. Workload balance
      const totalWorkload = userTasks
        .filter(task => task.status !== 'done')
        .reduce((sum, task) => sum + (task.estimatedHours || 0), 0);

      const user = await User.findById(userId);
      const capacity = user.workload?.capacity || 40;

      if (totalWorkload > capacity * 1.2) {
        insights.push({
          type: 'warning',
          title: 'Workload Overcommitment',
          message: `Your current workload (${totalWorkload}h) exceeds capacity (${capacity}h) by ${Math.round(((totalWorkload / capacity) - 1) * 100)}%.`,
          action: 'Request task redistribution',
          priority: 'high'
        });
      }

      // 4. Productivity insights
      const completedTasks = await Task.find({ 
        assignedTo: userId, 
        status: 'done',
        completedAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
      });

      if (completedTasks.length > 0) {
        insights.push({
          type: 'success',
          title: 'Great Progress!',
          message: `You completed ${completedTasks.length} tasks this week. Keep up the excellent work!`,
          action: 'View completed tasks',
          priority: 'low'
        });
      }

      res.json({
        message: 'Smart insights generated successfully',
        insights,
        summary: {
          totalTasks: userTasks.length,
          overdueTasks: overdueTasks.length,
          upcomingDeadlines: upcomingTasks.length,
          workloadUtilization: Math.round((totalWorkload / capacity) * 100),
          completedThisWeek: completedTasks.length
        }
      });
    } catch (error) {
      console.error('Smart insights error:', error);
      res.status(500).json({ 
        message: 'Failed to generate smart insights',
        error: error.message 
      });
    }
  },

  async provideFeedback(req, res) {
    try {
      const { suggestionId, rating, comment } = req.body;

      const suggestion = await AISuggestion.findById(suggestionId);
      if (!suggestion) {
        return res.status(404).json({ message: 'Suggestion not found' });
      }

      suggestion.feedback = {
        rating,
        comment
      };
      await suggestion.save();

      res.json({
        message: 'Feedback provided successfully',
        suggestion
      });
    } catch (error) {
      console.error('Provide feedback error:', error);
      res.status(500).json({ 
        message: 'Failed to provide feedback',
        error: error.message 
      });
    }
  }
};

module.exports = aiController;