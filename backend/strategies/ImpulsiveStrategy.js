const BaseStrategy = require('./BaseStrategy');

class ImpulsiveStrategy extends BaseStrategy {
  constructor() {
    super('impulsive', {
      focusInterval: 25 * 60 * 1000,
      breakInterval: 5 * 60 * 1000,
      reminderInterval: 15 * 60 * 1000,
      maxSubtasks: 8
    });
  }

  getInterventionContent() {
    return {
      title: '冲动型拖延干预策略',
      description: '针对追求即时满足、时间管理薄弱的特点，采用结构化时间管理和环境控制',
      icon: '⚡',
      color: '#f44336',
      strategies: [
        {
          name: '番茄工作法',
          description: '使用25分钟专注 + 5分钟休息的时间管理技术，建立节奏感',
          details: '设置25分钟计时器，期间专注于单一任务，不做任何分心的事。时间到后休息5分钟。每4个番茄周期后休息15-30分钟。逐步延长专注时间。'
        },
        {
          name: '环境干扰控制',
          description: '主动减少环境中的诱惑源，创造有利于专注的工作环境',
          details: '工作时将手机调至静音并放在视线外；使用网站屏蔽工具阻止社交媒体访问；清理桌面，只保留当前任务相关物品。'
        },
        {
          name: '诱惑捆绑策略',
          description: '把你喜欢的活动与需要完成的任务绑定在一起',
          details: '例如：只在跑步时听你最喜欢的播客；完成重要任务后才能看一集电视剧；整理文件时可以吃喜欢的零食。'
        }
      ],
      lockScreenReminders: [
        {
          title: '🍅 番茄时间开始！',
          message: '接下来的25分钟，全神贯注于你的任务。专注=自由。',
          type: 'pomodoro-start'
        },
        {
          title: '🔇 环境控制提醒',
          message: '现在就检查你的工作环境。手机静音了吗？诱惑源都移除了吗？',
          type: 'environment-check'
        },
        {
          title: '🎯 专注提醒',
          message: '你正在分心吗？深呼吸，重新聚焦到当前任务。',
          type: 'focus-reminder'
        }
      ]
    };
  }

  getReminderSchedule() {
    return [
      {
        time: this.config.focusInterval,
        message: '25分钟专注时间到了！休息5分钟吧！',
        type: 'pomodoro-complete'
      },
      {
        time: this.config.reminderInterval,
        message: '专注检查：你在做什么？回到当前任务！',
        type: 'focus-check'
      },
      {
        time: this.config.breakInterval,
        message: '休息时间结束！准备开始下一个番茄钟！',
        type: 'break-end'
      }
    ];
  }

  executeTaskBreakdown(task) {
    console.log(`[冲动型策略] 拆解任务: ${task.title}`);
    
    const subtasks = [];
    
    subtasks.push({
      title: '环境准备：移除所有干扰源',
      completed: false,
      estimatedTime: '5分钟'
    });
    
    subtasks.push({
      title: '设置第一个25分钟番茄钟',
      completed: false,
      estimatedTime: '1分钟'
    });
    
    for (let i = 0; i < 6; i++) {
      subtasks.push({
        title: `番茄钟 ${i + 1}: 专注执行任务部分`,
        completed: false,
        estimatedTime: '25分钟'
      });
    }
    
    return {
      task: task.title,
      subtasks,
      strategy: 'impulsive',
      recommendation: '使用番茄工作法，25分钟专注 + 5分钟休息。确保环境无干扰！'
    };
  }

  activate(onReminder) {
    super.activate();
    
    const reminders = this.getReminderSchedule();
    
    reminders.forEach((reminder, index) => {
      this.setInterval(() => {
        if (this.isActive && onReminder) {
          onReminder(reminder);
        }
      }, reminder.time, `冲动型提醒 #${index + 1}`);
    });
    
    return this.getStrategyInfo();
  }
}

module.exports = ImpulsiveStrategy;
