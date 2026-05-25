const StrategyFactory = require('./StrategyFactory');

class StrategyManager {
  constructor() {
    this.userStrategies = new Map();
    this.reminderCallbacks = new Map();
  }

  activateStrategy(userId, strategyType, onReminder = null) {
    console.log(`\n========== 策略切换 ==========`);
    console.log(`用户 ${userId}: 尝试激活 ${strategyType} 策略`);
    
    if (!StrategyFactory.hasStrategy(strategyType)) {
      throw new Error(`无效的策略类型: ${strategyType}`);
    }

    if (this.userStrategies.has(userId)) {
      const oldStrategy = this.userStrategies.get(userId);
      console.log(`停用旧策略: ${oldStrategy.type}`);
      oldStrategy.deactivate();
      this.userStrategies.delete(userId);
      this.reminderCallbacks.delete(userId);
      console.log(`✓ 旧策略已完全停用，定时器已清除`);
    }

    const newStrategy = StrategyFactory.createStrategy(strategyType);
    
    if (onReminder) {
      this.reminderCallbacks.set(userId, onReminder);
    }

    const strategyInfo = newStrategy.activate(reminder => {
      const callback = this.reminderCallbacks.get(userId);
      if (callback) {
        callback(reminder);
      }
    });
    
    this.userStrategies.set(userId, newStrategy);
    
    console.log(`✓ 新策略 ${strategyType} 已激活`);
    console.log(`当前活跃策略: ${strategyInfo.type}, 定时器数量: ${strategyInfo.timerCount}`);
    console.log(`===============================\n`);
    
    return strategyInfo;
  }

  deactivateStrategy(userId) {
    console.log(`\n========== 停用策略 ==========`);
    console.log(`用户 ${userId}: 停用策略`);
    
    if (this.userStrategies.has(userId)) {
      const strategy = this.userStrategies.get(userId);
      strategy.deactivate();
      this.userStrategies.delete(userId);
      this.reminderCallbacks.delete(userId);
      console.log(`✓ 策略 ${strategy.type} 已停用，所有定时器已清除`);
      return true;
    }
    
    console.log(`! 用户 ${userId} 没有活跃策略`);
    console.log(`===============================\n`);
    return false;
  }

  getActiveStrategy(userId) {
    return this.userStrategies.get(userId);
  }

  getStrategyInfo(userId) {
    const strategy = this.userStrategies.get(userId);
    if (!strategy) {
      return null;
    }
    return strategy.getStrategyInfo();
  }

  executeTaskBreakdown(userId, task) {
    const strategy = this.userStrategies.get(userId);
    if (!strategy) {
      throw new Error('用户没有活跃策略，请先激活策略');
    }
    return strategy.executeTaskBreakdown(task);
  }

  getLockScreenReminders(userId) {
    const strategy = this.userStrategies.get(userId);
    if (!strategy) {
      return [];
    }
    const content = strategy.getInterventionContent();
    return content.lockScreenReminders || [];
  }

  getAllActiveStrategies() {
    const result = [];
    for (const [userId, strategy] of this.userStrategies.entries()) {
      result.push({
        userId,
        ...strategy.getStrategyInfo()
      });
    }
    return result;
  }

  getAllActiveUsers() {
    return Array.from(this.userStrategies.keys());
  }

  cleanupUserSession(userId) {
    console.log(`\n========== 清理用户会话 ==========`);
    console.log(`用户 ${userId}: 清理会话资源`);
    return this.deactivateStrategy(userId);
  }
}

module.exports = new StrategyManager();
