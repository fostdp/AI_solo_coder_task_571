const express = require('express');
const Assessment = require('../models/Assessment');
const User = require('../models/User');
const { protect } = require('../middleware/authMiddleware');
const { 
  classifyProcrastination, 
  getSurveyQuestions,
  getInterventionStrategy
} = require('../utils/procrastinationClassifier');

const router = express.Router();

router.get('/questions', (req, res) => {
  const questions = getSurveyQuestions();
  res.json(questions);
});

router.post('/', protect, async (req, res) => {
  try {
    const { answers } = req.body;

    if (!answers || answers.length !== 12) {
      return res.status(400).json({ message: '请完成所有12道题目' });
    }

    const classification = classifyProcrastination(answers);

    const assessment = await Assessment.create({
      user: req.user._id,
      answers,
      scores: classification.scores,
      result: classification.result,
      interventionStrategy: JSON.stringify(classification.strategy)
    });

    await User.findByIdAndUpdate(req.user._id, {
      procrastinationType: classification.result,
      assessmentScores: classification.scores,
      lastAssessmentDate: new Date()
    });

    res.status(201).json({
      _id: assessment._id,
      scores: classification.scores,
      result: classification.result,
      strategy: classification.strategy,
      completedAt: assessment.completedAt
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/history', protect, async (req, res) => {
  try {
    const assessments = await Assessment.find({ user: req.user._id })
      .sort({ completedAt: -1 })
      .limit(10);

    const formattedAssessments = assessments.map(a => ({
      _id: a._id,
      scores: a.scores,
      result: a.result,
      completedAt: a.completedAt
    }));

    res.json(formattedAssessments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/strategy/:type', (req, res) => {
  const { type } = req.params;
  const strategy = getInterventionStrategy(type);
  
  if (strategy) {
    res.json(strategy);
  } else {
    res.status(400).json({ message: '无效的拖延类型' });
  }
});

module.exports = router;
