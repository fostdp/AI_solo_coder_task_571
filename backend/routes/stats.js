const express = require('express');
const Task = require('../models/Task');
const Assessment = require('../models/Assessment');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/completion-rate', protect, async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const tasks = await Task.find({
      user: req.user._id,
      createdAt: { $gte: startDate, $lte: endDate }
    }).sort({ createdAt: 1 });

    const dailyData = [];
    const currentDate = new Date(startDate);

    while (currentDate <= endDate) {
      const dateStr = currentDate.toISOString().split('T')[0];
      const dayTasks = tasks.filter(t => {
        const taskDate = t.createdAt.toISOString().split('T')[0];
        return taskDate === dateStr;
      });

      const completedTasks = dayTasks.filter(t => t.status === 'completed');
      const totalSubtasks = dayTasks.reduce((sum, t) => sum + (t.subtasks?.length || 0), 0);
      const completedSubtasks = dayTasks.reduce((sum, t) => 
        sum + (t.subtasks?.filter(st => st.completed).length || 0), 0
      );

      const taskCompletionRate = dayTasks.length > 0 
        ? Math.round((completedTasks.length / dayTasks.length) * 100) 
        : 0;

      const subtaskCompletionRate = totalSubtasks > 0 
        ? Math.round((completedSubtasks / totalSubtasks) * 100) 
        : 0;

      dailyData.push({
        date: dateStr,
        totalTasks: dayTasks.length,
        completedTasks: completedTasks.length,
        taskCompletionRate,
        totalSubtasks,
        completedSubtasks,
        subtaskCompletionRate
      });

      currentDate.setDate(currentDate.getDate() + 1);
    }

    const overallTasks = await Task.find({ user: req.user._id });
    const overallCompleted = overallTasks.filter(t => t.status === 'completed');
    const overallCompletionRate = overallTasks.length > 0 
      ? Math.round((overallCompleted.length / overallTasks.length) * 100) 
      : 0;

    res.json({
      dailyData,
      summary: {
        totalTasks: overallTasks.length,
        completedTasks: overallCompleted.length,
        completionRate: overallCompletionRate
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/assessment-history', protect, async (req, res) => {
  try {
    const assessments = await Assessment.find({ user: req.user._id })
      .sort({ completedAt: 1 });

    const history = assessments.map(a => ({
      date: a.completedAt.toISOString().split('T')[0],
      scores: a.scores,
      result: a.result
    }));

    res.json(history);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/summary', protect, async (req, res) => {
  try {
    const totalTasks = await Task.countDocuments({ user: req.user._id });
    const completedTasks = await Task.countDocuments({ 
      user: req.user._id, 
      status: 'completed' 
    });
    const pendingTasks = await Task.countDocuments({ 
      user: req.user._id, 
      status: 'pending' 
    });
    const inProgressTasks = await Task.countDocuments({ 
      user: req.user._id, 
      status: 'in-progress' 
    });

    const overdueTasks = await Task.countDocuments({
      user: req.user._id,
      deadline: { $lt: new Date() },
      status: { $ne: 'completed' }
    });

    const latestAssessment = await Assessment.findOne({ user: req.user._id })
      .sort({ completedAt: -1 });

    res.json({
      tasks: {
        total: totalTasks,
        completed: completedTasks,
        pending: pendingTasks,
        inProgress: inProgressTasks,
        overdue: overdueTasks,
        completionRate: totalTasks > 0 
          ? Math.round((completedTasks / totalTasks) * 100) 
          : 0
      },
      latestAssessment: latestAssessment ? {
        result: latestAssessment.result,
        scores: latestAssessment.scores,
        date: latestAssessment.completedAt
      } : null
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
