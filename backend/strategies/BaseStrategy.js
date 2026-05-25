class BaseStrategy {
  constructor(type, config) {
    this.type = type;
    this.config = config;
    this.timers = [];
    this.isActive = false;
  }

  activate() {
    this.isActive = true;
    console.log(`策略 ${this.type} 已激活`);
  }

  deactivate() {
    this.clearAllTimers();
    this.isActive = false;
    console.log(`策略 ${this.type} 已停用`);
  }

  setTimer(callback, delay, description = '') {
    if (!this.isActive) {
      console.warn(`策略未激活，无法创建定时器: ${description}`);
      return null;
    }
    
    const timerId = setTimeout(callback, delay);
    this.timers.push({ id: timerId, description, type: 'timeout' });
    console.log(`策略 ${this.type} 创建定时器: ${description}, ID: ${timerId}`);
    return timerId;
  }

  setInterval(callback, interval, description = '') {
    if (!this.isActive) {
      console.warn(`策略未激活，无法创建定时器: ${description}`);
      return null;
    }
    
    const timerId = setInterval(callback, interval);
    this.timers.push({ id: timerId, description, type: 'interval' });
    console.log(`策略 ${this.type} 创建间隔定时器: ${description}, ID: ${timerId}`);
    return timerId;
  }

  clearTimer(timerId) {
    const index = this.timers.findIndex(t => t.id === timerId);
    if (index !== -1) {
      const timer = this.timers[index];
      if (timer.type === 'timeout') {
        clearTimeout(timerId);
      } else {
        clearInterval(timerId);
      }
      this.timers.splice(index, 1);
      console.log(`策略 ${this.type} 清除定时器: ${timer.description}, ID: ${timerId}`);
    }
  }

  clearAllTimers() {
    console.log(`策略 ${this.type} 清除全部 ${this.timers.length} 个定时器`);
    this.timers.forEach(timer => {
      if (timer.type === 'timeout') {
        clearTimeout(timer.id);
      } else {
        clearInterval(timer.id);
      }
      console.log(`  - 清除 ${timer.type}: ${timer.description} (ID: ${timer.id})`);
    });
    this.timers = [];
  }

  getStrategyInfo() {
    return {
      type: this.type,
      isActive: this.isActive,
      timerCount: this.timers.length,
      config: this.config
    };
  }

  getInterventionContent() {
    throw new Error('getInterventionContent must be implemented by subclass');
  }

  getReminderSchedule() {
    throw new Error('getReminderSchedule must be implemented by subclass');
  }

  executeTaskBreakdown(task) {
    throw new Error('executeTaskBreakdown must be implemented by subclass');
  }
}

module.exports = BaseStrategy;
