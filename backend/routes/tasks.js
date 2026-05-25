const express = require('express');
const Task = require('../models/Task');
const { protect } = require('../middleware/authMiddleware');

const MAX_SUBTASKS = 20;
const MAX_SUBTASK_TITLE_LENGTH = 100;

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const tasks = await Task.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/', protect, async (req, res) => {
  try {
    const { title, description, deadline, priority, subtasks } = req.body;

    if (subtasks && subtasks.length > MAX_SUBTASKS) {
      return res.status(400).json({ 
        message: `子任务数量不能超过 ${MAX_SUBTASKS} 个` 
      });
    }

    if (subtasks) {
      for (let i = 0; i < subtasks.length; i++) {
        if (!subtasks[i].title || subtasks[i].title.trim() === '') {
          return res.status(400).json({ 
            message: '子任务标题不能为空' 
          });
        }
        if (subtasks[i].title.length > MAX_SUBTASK_TITLE_LENGTH) {
          return res.status(400).json({ 
            message: `子任务标题长度不能超过 ${MAX_SUBTASK_TITLE_LENGTH} 个字符` 
          });
        }
      }
    }

    const cleanedSubtasks = (subtasks || []).map(st => ({
      title: st.title.trim(),
      completed: false
    }));

    const task = await Task.create({
      user: req.user._id,
      title,
      description,
      deadline,
      priority,
      subtasks: cleanedSubtasks
    });

    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/:id', protect, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: '任务不存在' });
    }

    if (task.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: '未授权' });
    }

    if (req.body.subtasks && req.body.subtasks.length > MAX_SUBTASKS) {
      return res.status(400).json({ 
        message: `子任务数量不能超过 ${MAX_SUBTASKS} 个` 
      });
    }

    if (req.body.subtasks) {
      for (let i = 0; i < req.body.subtasks.length; i++) {
        const st = req.body.subtasks[i];
        if (!st.title || st.title.trim() === '') {
          return res.status(400).json({ message: '子任务标题不能为空' });
        }
        if (st.title.length > MAX_SUBTASK_TITLE_LENGTH) {
          return res.status(400).json({ 
            message: `子任务标题长度不能超过 ${MAX_SUBTASK_TITLE_LENGTH} 个字符` 
          });
        }
      }
    }

    const updatedTask = await Task.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json(updatedTask);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/:id/subtasks/:subtaskId', protect, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: '任务不存在' });
    }

    if (task.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: '未授权' });
    }

    const subtask = task.subtasks.id(req.params.subtaskId);
    if (!subtask) {
      return res.status(404).json({ message: '子任务不存在' });
    }

    subtask.completed = req.body.completed;
    if (req.body.completed) {
      subtask.completedAt = new Date();
    } else {
      subtask.completedAt = undefined;
    }

    await task.save();
    res.json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete('/:id', protect, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: '任务不存在' });
    }

    if (task.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: '未授权' });
    }

    await Task.findByIdAndDelete(req.params.id);
    res.json({ message: '任务已删除' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
