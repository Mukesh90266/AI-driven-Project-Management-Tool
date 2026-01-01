const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  description: {
    type: String,
    required: true,
    trim: true,
    maxlength: 2000
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  status: {
    type: String,
    enum: ['todo', 'in-progress', 'done'],
    default: 'todo'
  },
  deadline: {
    type: Date,
    required: true
  },
  assignedTo: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project'
  },
  estimatedHours: {
    type: Number,
    default: 0
  },
  actualHours: {
    type: Number,
    default: 0
  },
  complexity: {
    type: String,
    enum: ['simple', 'moderate', 'complex'],
    default: 'moderate'
  },
  tags: [{
    type: String,
    trim: true
  }],
  aiSuggestions: {
    suggestedAssignee: {
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      confidence: {
        type: Number,
        min: 0,
        max: 100
      },
      reasoning: String,
      accepted: {
        type: Boolean,
        default: false
      }
    },
    suggestedDeadline: {
      date: Date,
      confidence: {
        type: Number,
        min: 0,
        max: 100
      },
      reasoning: String,
      accepted: {
        type: Boolean,
        default: false
      }
    },
    suggestedPriority: {
      priority: {
        type: String,
        enum: ['low', 'medium', 'high']
      },
      confidence: {
        type: Number,
        min: 0,
        max: 100
      },
      reasoning: String,
      accepted: {
        type: Boolean,
        default: false
      }
    }
  },
  history: [{
    action: {
      type: String,
      required: true
    },
    field: String,
    oldValue: mongoose.Schema.Types.Mixed,
    newValue: mongoose.Schema.Types.Mixed,
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],
  completedAt: Date
}, {
  timestamps: true
});

// Indexes for performance
taskSchema.index({ status: 1 });
taskSchema.index({ priority: 1 });
taskSchema.index({ deadline: 1 });
taskSchema.index({ assignedTo: 1 });
taskSchema.index({ createdBy: 1 });
taskSchema.index({ project: 1 });
taskSchema.index({ createdAt: -1 });

// Compound indexes
taskSchema.index({ status: 1, priority: 1 });
taskSchema.index({ assignedTo: 1, status: 1 });

// Pre-save middleware to track changes
taskSchema.pre('save', function(next) {
  if (this.isNew) {
    this.history.push({
      action: 'created',
      changedBy: this.createdBy,
      timestamp: new Date()
    });
  } else {
    // Track field changes
    const modifiedFields = this.modifiedPaths();
    modifiedFields.forEach(field => {
      if (field !== 'history' && field !== 'updatedAt') {
        this.history.push({
          action: 'updated',
          field: field,
          oldValue: this.get(field),
          newValue: this.get(field),
          changedBy: this.modifiedBy || this.createdBy,
          timestamp: new Date()
        });
      }
    });
  }
  
  // Set completion date when status changes to done
  if (this.isModified('status') && this.status === 'done' && !this.completedAt) {
    this.completedAt = new Date();
  }
  
  next();
});

module.exports = mongoose.model('Task', taskSchema);