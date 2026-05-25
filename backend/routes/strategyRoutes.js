const express = require('express');
const StrategyManager = require('../strategies/StrategyManager');
const StrategyFactory = require('../strategies/StrategyFactory');

const router = express.Router();

router.post('/activate', async (req, res) => {
  try {
    const { strategyType } = req.body;
    const userId = req.user._id.toString();
    
    console.log(`[API] 用户 ${userId} 请求激活策略: ${strategyType}`);
    
    const strategyInfo = StrategyManager.activateStrategy(userId, strategyType);
    
    const strategy = StrategyManager.getActiveStrategy(userId);
    const content = strategy.getInterventionContent();
    
    res.json({
      success: true,
      message: `策略 ${strategyType} 已激活`,
      strategyInfo,
      content
    });
  } catch (error) {
    console.error('激活策略失败:', error);
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

router.post('/deactivate', async (req, res) => {
  try {
    const userId = req.user._id.toString();
    
    const result = StrategyManager.deactivateStrategy(userId);
    
    res.json({
      success: true,
      message: result ? '策略已停用' : '没有活跃策略',
      deactivated: result
    });
  } catch (error) {
    console.error('停用策略失败:', error);
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

router.get('/status', async (req, res) => {
  try {
    const userId = req.user._id.toString();
    
    const strategyInfo = StrategyManager.getStrategyInfo(userId);
    const lockScreenReminders = StrategyManager.getLockScreenReminders(userId);
    
    res.json({
      success: true,
      hasActiveStrategy: !!strategyInfo,
      strategyInfo,
      lockScreenReminders
    });
  } catch (error) {
    console.error('获取策略状态失败:', error);
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

router.post('/task-breakdown', async (req, res) => {
  try {
    const { task } = req.body;
    const userId = req.user._id.toString();
    
    if (!task || !task.title) {
      return res.status(400).json({
        success: false,
        message: '请提供有效的任务信息'
      });
    }
    
    const breakdownResult = StrategyManager.executeTaskBreakdown(userId, task);
    
    res.json({
      success: true,
      data: breakdownResult
    });
  } catch (error) {
    console.error('任务拆解失败:', error);
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

router.get('/reminders', async (req, res) => {
  try {
    const userId = req.user._id.toString();
    
    const reminders = StrategyManager.getLockScreenReminders(userId);
    
    res.json({
      success: true,
      reminders
    });
  } catch (error) {
    console.error('获取提醒失败:', error);
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

router.get('/types', async (req, res) => {
  try {
    const types = StrategyFactory.getAvailableTypes();
    
    const strategiesInfo = types.map(type => {
      const strategy = StrategyFactory.createStrategy(type);
      return {
        type,
        ...strategy.getInterventionContent()
      };
    });
    
    res.json({
      success: true,
      strategies: strategiesInfo
    });
  } catch (error) {
    console.error('获取策略类型失败:', error);
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
