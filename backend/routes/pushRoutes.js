const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const webPushService = require('../services/webPushService');
const schedulerService = require('../services/schedulerService');

const router = express.Router();

router.get('/vapid-public-key', (req, res) => {
  const publicKey = webPushService.getVapidPublicKey();
  
  if (!publicKey) {
    return res.status(500).json({
      success: false,
      message: 'VAPID公钥未配置'
    });
  }

  res.json({
    success: true,
    publicKey
  });
});

router.post('/subscribe', protect, async (req, res) => {
  try {
    const userId = req.user._id;
    const { subscription } = req.body;
    const userAgent = req.headers['user-agent'] || '';

    if (!subscription || !subscription.endpoint || !subscription.keys) {
      return res.status(400).json({
        success: false,
        message: '无效的订阅信息'
      });
    }

    const result = await webPushService.subscribeUser(userId, subscription, userAgent);
    
    res.json(result);
  } catch (error) {
    console.error('订阅失败:', error);
    res.status(500).json({
      success: false,
      message: '订阅失败',
      error: error.message
    });
  }
});

router.post('/unsubscribe', protect, async (req, res) => {
  try {
    const userId = req.user._id;
    const { endpoint } = req.body;

    const result = await webPushService.unsubscribeUser(userId, endpoint);
    
    res.json(result);
  } catch (error) {
    console.error('取消订阅失败:', error);
    res.status(500).json({
      success: false,
      message: '取消订阅失败',
      error: error.message
    });
  }
});

router.get('/subscriptions', protect, async (req, res) => {
  try {
    const userId = req.user._id;
    const result = await webPushService.getUserSubscriptions(userId);
    
    res.json(result);
  } catch (error) {
    console.error('获取订阅失败:', error);
    res.status(500).json({
      success: false,
      message: '获取订阅失败',
      error: error.message
    });
  }
});

router.post('/test-notification', protect, async (req, res) => {
  try {
    const userId = req.user._id;
    const { title, body } = req.body;

    const result = await webPushService.sendNotificationToUser(userId, {
      title: title || '🔔 测试通知',
      body: body || '这是一条测试推送通知！',
      requireInteraction: true
    });
    
    res.json(result);
  } catch (error) {
    console.error('发送测试通知失败:', error);
    res.status(500).json({
      success: false,
      message: '发送测试通知失败',
      error: error.message
    });
  }
});

router.get('/scheduler/jobs', protect, async (req, res) => {
  try {
    const jobs = schedulerService.getActiveJobs();
    
    res.json({
      success: true,
      jobs
    });
  } catch (error) {
    console.error('获取定时任务失败:', error);
    res.status(500).json({
      success: false,
      message: '获取定时任务失败',
      error: error.message
    });
  }
});

router.post('/scheduler/custom', protect, async (req, res) => {
  try {
    const userId = req.user._id;
    const { cronExpression, title, body } = req.body;

    if (!cronExpression || !title || !body) {
      return res.status(400).json({
        success: false,
        message: '请提供完整的提醒配置'
      });
    }

    const jobName = schedulerService.scheduleCustomReminder(userId, cronExpression, {
      title,
      body,
      requireInteraction: true
    });
    
    res.json({
      success: true,
      jobName,
      message: '自定义提醒已创建'
    });
  } catch (error) {
    console.error('创建自定义提醒失败:', error);
    res.status(500).json({
      success: false,
      message: '创建自定义提醒失败',
      error: error.message
    });
  }
});

router.delete('/scheduler/jobs/:jobName', protect, async (req, res) => {
  try {
    const { jobName } = req.params;
    const success = schedulerService.cancelJob(jobName);
    
    res.json({
      success,
      message: success ? '任务已取消' : '任务不存在'
    });
  } catch (error) {
    console.error('取消定时任务失败:', error);
    res.status(500).json({
      success: false,
      message: '取消定时任务失败',
      error: error.message
    });
  }
});

module.exports = router;
