const BaseStrategy = require('./BaseStrategy');

class HesitantStrategy extends BaseStrategy {
  constructor() {
    super('hesitant', {
      reminderInterval: 30 * 60 * 1000,
      decisionTimeLimit: 5 * 60 * 1000,
      maxSubtasks: 5
    });
  }

  getInterventionContent() {
    return {
      title: '犹豫型拖延干预策略',
      description: '针对决策困难、过度分析的特点，采用结构化决策方法帮助你快速行动',
      icon: '🤔',
      color: '#ff9800',
      strategies: [
        {
          name: '5分钟决策法',
          description: '给自己设定5分钟的时间限制，无论结果如何都必须做出选择',
          details: '当面临选择时，设置一个计时器。在5分钟内列出3个最重要的考虑因素，然后凭直觉做出决定。记住：没有完美的决定，只有行动后的调整。'
        },
        {
          name: '最小可行启动',
          description: '不要追求"完美的开始"，而是找到最小的、可以立即执行的第一步',
          details: '把任务拆解到最小单元。例如，写论文不需要整篇构思，只要写下第一句话；整理房间不需要规划全局，只要捡起第一件物品。'
        },
        {
          name: '决策矩阵',
          description: '使用简单的评分系统来量化选项，减少主观判断的困扰',
          details: '列出2-3个最重要的评价标准（如：重要性、紧急性、难易度），给每个选项打分，总分最高者即为选择。不要超过3个标准，避免过度分析。'
        }
      ],
      lockScreenReminders: [
        {
          title: '⏰ 决策时间到！',
          message: '给自己5分钟，快速做出一个选择。记住：完成比完美更重要。',
          type: 'decision-prompt'
        },
        {
          title: '⚡ 立即行动！',
          message: '找出任务的第一步是什么？现在就去做，只需要5分钟。',
          type: 'action-prompt'
        }
      ]
    };
  }

  getReminderSchedule() {
    return [
      {
        time: this.config.decisionTimeLimit,
        message: '5分钟决策时间到了！请立即做出选择并开始行动！',
        type: 'decision-reminder'
      },
      {
        time: this.config.reminderInterval,
        message: '时间在流逝，不要让犹豫阻碍你的进步！',
        type: 'progress-reminder'
      }
    ];
  }

  executeTaskBreakdown(task) {
    console.log(`[犹豫型策略] 拆解任务:', task.title);
    
    const subtasks = [];
    const words = task.title.split(' ');
    
    subtasks.push({
      title: `确定"${task.title}"的第一步行动`,
      completed: false,
      estimatedTime: '5分钟'
    });
    
    subtasks.push({
      title: '列出3个关键因素',
      completed: false,
      estimatedTime: '10分钟'
    });
    
    const mainSteps = Math.min(3, Math.ceil(words.length / 2));
    for (let i = 0; i < mainSteps; i++) {
      subtasks.push({
        title: `步骤 ${i + 1}: 执行核心任务部分 ${i + 1}`,
        completed: false,
        estimatedTime: '25分钟'
      });
    }
    
    return {
      task: task.title,
      subtasks,
      strategy: 'hesitant',
      recommendation: '建议从第一个子任务开始，5分钟行动，不要过度规划全局。'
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
      }, reminder.time, `犹豫型提醒 #${index + 1}`);
    });
    
    return this.getStrategyInfo();
  }
}

module.exports = HesitantStrategy;
