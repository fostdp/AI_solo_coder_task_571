const webpush = require('web-push');
const PushSubscription = require('../models/PushSubscription');

class WebPushService {
  constructor() {
    this.vapidPublicKey = process.env.VAPID_PUBLIC_KEY;
    this.vapidPrivateKey = process.env.VAPID_PRIVATE_KEY;
    this.vapidEmail = process.env.VAPID_EMAIL || 'contact@example.com';
    
    if (this.vapidPublicKey && this.vapidPrivateKey) {
      webpush.setVapidDetails(
        `mailto:${this.vapidEmail}`,
        this.vapidPublicKey,
        this.vapidPrivateKey
      );
    }
  }

  getVapidPublicKey() {
    return this.vapidPublicKey;
  }

  async subscribeUser(userId, subscription, userAgent = '') {
    try {
      const existingSubscription = await PushSubscription.findOne({
        userId,
        endpoint: subscription.endpoint
      });

      if (existingSubscription) {
        return { success: true, message: '用户已订阅', existed: true };
      }

      const newSubscription = new PushSubscription({
        userId,
        endpoint: subscription.endpoint,
        keys: subscription.keys,
        userAgent
      });

      await newSubscription.save();
      
      await this.sendNotificationToUser(userId, {
        title: '🔔 订阅成功！',
        body: '您将收到拖延干预提醒通知',
        icon: '/icon.png',
        badge: '/badge.png'
      });

      return { success: true, message: '订阅成功' };
    } catch (error) {
      console.error('订阅用户失败:', error);
      return { success: false, error: error.message };
    }
  }

  async unsubscribeUser(userId, endpoint) {
    try {
      await PushSubscription.deleteOne({ userId, endpoint });
      return { success: true, message: '取消订阅成功' };
    } catch (error) {
      console.error('取消订阅失败:', error);
      return { success: false, error: error.message };
    }
  }

  async getUserSubscriptions(userId) {
    try {
      const subscriptions = await PushSubscription.find({ userId });
      return { success: true, subscriptions };
    } catch (error) {
      console.error('获取用户订阅失败:', error);
      return { success: false, error: error.message };
    }
  }

  async sendNotification(subscription, payload) {
    try {
      const pushPayload = JSON.stringify({
        title: payload.title || '提醒',
        body: payload.body,
        icon: payload.icon || '/icon.png',
        badge: payload.badge || '/badge.png',
        data: payload.data || {},
        tag: payload.tag,
        requireInteraction: payload.requireInteraction || false
      });

      await webpush.sendNotification(subscription, pushPayload);
      return { success: true };
    } catch (error) {
      if (error.statusCode === 410) {
        await PushSubscription.deleteOne({ endpoint: subscription.endpoint });
        console.log('订阅已过期，已删除:', subscription.endpoint);
      }
      return { success: false, error: error.message };
    }
  }

  async sendNotificationToUser(userId, payload) {
    try {
      const result = await this.getUserSubscriptions(userId);
      if (!result.success) {
        return result;
      }

      const subscriptions = result.subscriptions;
      const results = [];

      for (const subscription of subscriptions) {
        const pushSubscription = {
          endpoint: subscription.endpoint,
          keys: subscription.keys
        };
        
        const result = await this.sendNotification(pushSubscription, payload);
        results.push(result);
      }

      return {
        success: true,
        sentCount: results.filter(r => r.success).length,
        totalCount: subscriptions.length
      };
    } catch (error) {
      console.error('发送通知给用户失败:', error);
      return { success: false, error: error.message };
    }
  }

  async broadcastNotification(payload) {
    try {
      const subscriptions = await PushSubscription.find({});
      const results = [];

      for (const subscription of subscriptions) {
        const pushSubscription = {
          endpoint: subscription.endpoint,
          keys: subscription.keys
        };
        
        const result = await this.sendNotification(pushSubscription, payload);
        results.push(result);
      }

      return {
        success: true,
        sentCount: results.filter(r => r.success).length,
        totalCount: subscriptions.length
      };
    } catch (error) {
      console.error('广播通知失败:', error);
      return { success: false, error: error.message };
    }
  }
}

module.exports = new WebPushService();
