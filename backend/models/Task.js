const mongoose = require('mongoose');

const MAX_SUBTASKS = 20;
const MAX_SUBTASK_TITLE_LENGTH = 100;

const taskSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  deadline: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'in-progress', 'completed', 'cancelled'],
    default: 'pending'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  subtasks: {
    type: [{
      title: { 
        type: String, 
        required: true,
        trim: true,
        maxlength: MAX_SUBTASK_TITLE_LENGTH
      },
      completed: { type: Boolean, default: false },
      completedAt: { type: Date }
    }],
    validate: {
      validator: function(v) {
        return v.length <= MAX_SUBTASKS;
      },
      message: `子任务数量不能超过 ${MAX_SUBTASKS} 个`
    }
  },
  completedAt: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Task', taskSchema);
