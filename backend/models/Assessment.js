const mongoose = require('mongoose');

const assessmentSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  answers: [{
    questionId: { type: String, required: true },
    answer: { type: Number, required: true, min: 1, max: 5 }
  }],
  scores: {
    hesitant: { type: Number, required: true },
    impulsive: { type: Number, required: true },
    perfectionist: { type: Number, required: true }
  },
  result: {
    type: String,
    enum: ['hesitant', 'impulsive', 'perfectionist'],
    required: true
  },
  interventionStrategy: {
    type: String,
    required: true
  },
  completedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Assessment', assessmentSchema);
