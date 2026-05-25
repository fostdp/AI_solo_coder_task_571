const BaseStrategy = require('./BaseStrategy');

class PerfectionistStrategy extends BaseStrategy {
  constructor() {
    super('perfectionist', {
      checkInterval: 20 * 60 * 1000,
      progressCheckInterval: 30 * 60 * 1000,
      maxSubtasks: 6
    });
  }

  getInterventionContent() {
    return {
      title: '完美型拖延干预策略',
      description: '针对过度追求完美、害怕失败的特点，采用认知重构和渐进式完成方法',
      icon: '✨',
      color: '#2196f3',
      strategies: [
        {
          name: '80分法则',
          description: '接受"足够好"的标准，将目标从100分调整到80分',
          details: '在开始任务前，明确"80分"的标准是什么。当达到这个标准时，就可以认为任务完成了。记住：过度追求完美会导致永远无法完成，而完成比完美更重要。'
        },
        {
          name: '渐进式迭代',
          description: '采用"先完成，再完善"的策略，分多个版本迭代改进',
          details: '第一版：只求完成，不管质量；第二版：修正明显的错误；第三版：进行优化。这样你始终有一个可交付的成果，避免因追求一步到位而停滞不前。'
        },
        {
          name: '失败正常化',
          description: '重新定义失败，将其视为学习和成长的必要部分',
          details: '每周设定一个"允许失败"的小目标。记录每次"失败"中学到的东西。提醒自己：即使最成功的人，也经历过无数次失败。失败不是终点，而是反馈。'
        }
      ],
      lockScreenReminders: [
        {
          title: '🎯 80分就够了！',
          message: '追求完美会让你停滞不前。现在就提交你的80分版本，我们可以稍后再优化。',
          type: '80-percent-reminder'
        },
        {
          title: '🚀 完成胜于完美',
          message: '完成比完美更重要。现在就行动，我们可以在接下来的迭代中继续改进。',
          type: 'completion-over-perfection'
        },
        {
          title: '💪 失败是学习的机会',
          message: '不要害怕不完美。每次尝试都是一次学习的机会。勇敢迈出第一步！',
          type: 'failure-normalization'
        }
      ]
    };
  }

  getReminderSchedule() {
    return [
      {
        time: this.config.checkInterval,
        message: '进度检查：任务进展如何？80分就可以交付了！',
        type: 'progress-check'
      },
      {
        time: this.config.progressCheckInterval,
        message: '完美主义检查：你是否在不必要的细节上浪费太多时间？',
        type: 'perfectionism-check'
      }
    ];
  }

  executeTaskBreakdown(task) {
    console.log(`[完美型策略] 拆解任务: ${task.title}`);
    
    const subtasks = [];
    
    subtasks.push({
      title: '定义"80分"标准：什么是足够好？',
      completed: false,
      estimatedTime: '15分钟'
    });
    
    subtasks.push({
      title: '创建第一版：只追求完成，不追求质量',
      completed: false,
      estimatedTime: '30分钟'
    });
    
    subtasks.push({
      title: '修正明显错误：第二版优化',
      completed: false,
      estimatedTime: '20分钟'
    });
    
    subtasks.push({
      title: '最终检查：达到80分即交付',
      completed: false,
      estimatedTime: '10分钟'
    });
    
    return {
      task: task.title,
      subtasks,
      strategy: 'perfectionist',
      recommendation: '采用渐进式迭代：先完成，再完善。不要一开始就追求100分。'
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
      }, reminder.time, `完美型提醒 #${index + 1}`);
    });
    
    return this.getStrategyInfo();
  }
}

module.exports = PerfectionistStrategy;
