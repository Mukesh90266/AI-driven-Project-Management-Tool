const mongoose = require('mongoose');

const aiSuggestionSchema = new mongoose.Schema({
  task: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Task',
    required: true
  },
  suggestionType: {
    type: String,
    enum: ['assignment', 'deadline', 'priority'],
    required: true
  },
  suggestion: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },
  confidence: {
    type: Number,
    min: 0,
    max: 100,
    required: true
  },
  reasoning: {
    type: String,
    required: true,
    maxlength: 1000
  },
  inputData: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'rejected', 'modified'],
    default: 'pending'
  },
  acceptedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  acceptedAt: Date,
  modifiedValue: mongoose.Schema.Types.Mixed,
  feedback: {
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    comment: String
  },
  modelUsed: {
    type: String,
    default: 'gpt-3.5-turbo'
  },
  processingTime: {
    type: Number // in milliseconds
  }
}, {
  timestamps: true
});

// Indexes
aiSuggestionSchema.index({ task: 1 });
aiSuggestionSchema.index({ suggestionType: 1 });
aiSuggestionSchema.index({ status: 1 });
aiSuggestionSchema.index({ createdAt: -1 });
aiSuggestionSchema.index({ confidence: -1 });

// Compound indexes
aiSuggestionSchema.index({ task: 1, suggestionType: 1 });
aiSuggestionSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('AISuggestion', aiSuggestionSchema);