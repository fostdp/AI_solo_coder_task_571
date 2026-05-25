const cron = require('node-cron');
const StrategyManager = require('../strategies/StrategyManager');
const webPushService = require('./webPushService');

class SchedulerService {
  constructor() {
    this.jobs = new Map();
    this.isRunning = false;
  }

  start() {
    if (this.isRunning) {
      console.log('[Scheduler] 调度器已在运行中');
      return;
    }

    console.log('[Scheduler] 启动定时任务调度器');
    
    this.scheduleMorningMotivation();
    this.scheduleAfternoonFocus();
    this.scheduleEveningReview();
    this.scheduleProcrastinationReminders();
    
    this.isRunning = true;
    console.log('[Scheduler] 所有定时任务已启动');
  }

  stop() {
    console.log('[Scheduler] 停止定时任务调度器');
    
    for (const [jobName, job] of this.jobs) {
      if (job.stop) {
        job.stop();
      }
      console.log(`[Scheduler] 已停止任务: ${jobName}`);
    }
    
    this.jobs.clear();
    this.isRunning = false;
  }

  scheduleJob(jobName, cronExpression, task) {
    if (this.jobs.has(jobName)) {
      const existingJob = this.jobs.get(jobName);
      if (existingJob.stop) {
        existingJob.stop();
      }
    }

    const job = cron.schedule(cronExpression, task, {
      scheduled: true,
      timezone: 'Asia/Shanghai'
    });

    this.jobs.set(jobName, job);
    console.log(`[Scheduler] 任务已调度: ${jobName} (${cronExpression})`);
  }

  scheduleMorningMotivation() {
    this.scheduleJob('morning-motivation', '0 8 * * *', async () => {
      console.log('[Scheduler] 执行晨间激励提醒');
      
      const users = StrategyManager.getAllActiveUsers();
      
      for (const userId of users) {
        const strategy = StrategyManager.getActiveStrategy(userId);
        if (!strategy) continue;

        const content = strategy.getInterventionContent();
        const morningTip = content.morningTip || {
          title: '🌅 新的一天开始了！',
          body: '设定3个今日最重要的目标，专注完成它们吧！'
        };

        await webPushService.sendNotificationToUser(userId, {
          title: morningTip.title,
          body: morningTip.body,
          tag: 'morning-motivation',
          requireInteraction: true
        });
      }
    });
  }

  scheduleAfternoonFocus() {
    this.scheduleJob('afternoon-focus', '0 14 * * *', async () => {
      console.log('[Scheduler] 执行下午专注提醒');
      
      const users = StrategyManager.getAllActiveUsers();
      
      for (const userId of users) {
        const strategy = StrategyManager.getActiveStrategy(userId);
        if (!strategy) continue;

        await webPushService.sendNotificationToUser(userId, {
          title: '⚡ 专注时间到！',
          body: '现在是最佳工作时间，来个25分钟番茄工作法吧！',
          tag: 'afternoon-focus',
          requireInteraction: true
        });
      }
    });
  }

  scheduleEveningReview() {
    this.scheduleJob('evening-review', '0 20 * * *', async () => {
      console.log('[Scheduler] 执行晚间复盘提醒');
      
      const users = StrategyManager.getAllActiveUsers();
      
      for (const userId of users) {
        const strategy = StrategyManager.getActiveStrategy(userId);
        if (!strategy) continue;

        const content = strategy.getInterventionContent();
        const eveningTip = content.eveningTip || {
          title: '🌙 今日复盘时间',
          body: '回顾今天的成就，为明天做好规划！'
        };

        await webPushService.sendNotificationToUser(userId, {
          title: eveningTip.title,
          body: eveningTip.body,
          tag: 'evening-review',
          requireInteraction: true
        });
      }
    });
  }

  scheduleProcrastinationReminders() {
    this.scheduleJob('procrastination-check', '*/30 9-21 * * *', async () => {
      console.log('[Scheduler] 执行拖延检测提醒');
      
      const users = StrategyManager.getAllActiveUsers();
      
      for (const userId of users) {
        const strategy = StrategyManager.getActiveStrategy(userId);
        if (!strategy) continue;

        const content = strategy.getInterventionContent();
        const reminders = content.lockScreenReminders || [];
        
        if (reminders.length > 0) {
          const randomReminder = reminders[Math.floor(Math.random() * reminders.length)];
          
          await webPushService.sendNotificationToUser(userId, {
            title: randomReminder.title,
            body: randomReminder.content,
            tag: 'procrastination-reminder',
            requireInteraction: true
          });
        }
      }
    });
  }

  scheduleCustomReminder(userId, cronExpression, reminderConfig) {
    const jobName = `custom-${userId}-${Date.now()}`;
    
    this.scheduleJob(jobName, cronExpression, async () => {
      await webPushService.sendNotificationToUser(userId, {
        title: reminderConfig.title,
        body: reminderConfig.body,
        tag: reminderConfig.tag || 'custom-reminder',
        requireInteraction: reminderConfig.requireInteraction || false
      });
    });

    return jobName;
  }

  cancelJob(jobName) {
    if (this.jobs.has(jobName)) {
      const job = this.jobs.get(jobName);
      if (job.stop) {
        job.stop();
      }
      this.jobs.delete(jobName);
      console.log(`[Scheduler] 已取消任务: ${jobName}`);
      return true;
    }
    return false;
  }

  getActiveJobs() {
    return Array.from(this.jobs.keys());
  }
}

module.exports = new SchedulerService();
