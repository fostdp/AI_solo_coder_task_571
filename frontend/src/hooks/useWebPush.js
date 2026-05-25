import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api/push';

export const useWebPush = () => {
  const [isSupported, setIsSupported] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if ('serviceWorker' in navigator && 'PushManager' in window) {
      setIsSupported(true);
      checkExistingSubscription();
    } else {
      setIsSupported(false);
    }
  }, []);

  const urlBase64ToUint8Array = useCallback((base64String) => {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding)
      .replace(/-/g, '+')
      .replace(/_/g, '/');

    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);

    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  }, []);

  const getVapidPublicKey = useCallback(async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/vapid-public-key`);
      if (response.data.success) {
        return response.data.publicKey;
      }
      throw new Error('无法获取VAPID公钥');
    } catch (err) {
      console.error('获取VAPID公钥失败:', err);
      throw err;
    }
  }, []);

  const checkExistingSubscription = useCallback(async () => {
    try {
      const registration = await navigator.serviceWorker.ready;
      const existingSubscription = await registration.pushManager.getSubscription();
      
      if (existingSubscription) {
        setSubscription(existingSubscription);
        setIsSubscribed(true);
      }
    } catch (err) {
      console.error('检查订阅状态失败:', err);
    }
  }, []);

  const subscribe = useCallback(async () => {
    if (!isSupported) {
      setError('浏览器不支持推送通知');
      return false;
    }

    setLoading(true);
    setError(null);

    try {
      const registration = await navigator.serviceWorker.ready;
      const vapidPublicKey = await getVapidPublicKey();
      const applicationServerKey = urlBase64ToUint8Array(vapidPublicKey);

      const newSubscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: applicationServerKey
      });

      const token = localStorage.getItem('token');
      await axios.post(
        `${API_BASE_URL}/subscribe`,
        { subscription: newSubscription },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setSubscription(newSubscription);
      setIsSubscribed(true);
      console.log('[WebPush] 订阅成功');
      return true;
    } catch (err) {
      console.error('[WebPush] 订阅失败:', err);
      setError(err.message || '订阅失败');
      return false;
    } finally {
      setLoading(false);
    }
  }, [isSupported, urlBase64ToUint8Array, getVapidPublicKey]);

  const unsubscribe = useCallback(async () => {
    if (!subscription) {
      return true;
    }

    setLoading(true);
    setError(null);

    try {
      await subscription.unsubscribe();

      const token = localStorage.getItem('token');
      await axios.post(
        `${API_BASE_URL}/unsubscribe`,
        { endpoint: subscription.endpoint },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setSubscription(null);
      setIsSubscribed(false);
      console.log('[WebPush] 取消订阅成功');
      return true;
    } catch (err) {
      console.error('[WebPush] 取消订阅失败:', err);
      setError(err.message || '取消订阅失败');
      return false;
    } finally {
      setLoading(false);
    }
  }, [subscription]);

  const sendTestNotification = useCallback(async (title, body) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${API_BASE_URL}/test-notification`,
        { title, body },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (err) {
      console.error('[WebPush] 发送测试通知失败:', err);
      throw err;
    }
  }, []);

  return {
    isSupported,
    isSubscribed,
    subscription,
    loading,
    error,
    subscribe,
    unsubscribe,
    sendTestNotification
  };
};

export default useWebPush;
