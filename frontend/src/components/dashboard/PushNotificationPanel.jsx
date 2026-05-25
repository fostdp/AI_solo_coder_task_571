import React, { useEffect, useState } from 'react';
import useWebPush from '../../hooks/useWebPush';
import BasePanel from './BasePanel';

const PushNotificationPanel = () => {
  const {
    isSupported,
    isSubscribed,
    loading,
    error,
    subscribe,
    unsubscribe,
    sendTestNotification
  } = useWebPush();

  const [testTitle, setTestTitle] = useState('🔔 测试通知');
  const [testBody, setTestBody] = useState('这是一条测试推送通知！');
  const [serviceWorkerReady, setServiceWorkerReady] = useState(false);

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/service-worker.js')
        .then((registration) => {
          console.log('[PushPanel] Service Worker注册成功:', registration.scope);
          setServiceWorkerReady(true);
        })
        .catch((error) => {
          console.error('[PushPanel] Service Worker注册失败:', error);
        });
    }
  }, []);

  const handleSubscribe = async () => {
    const success = await subscribe();
    if (success) {
      alert('订阅成功！您将收到拖延干预提醒通知。');
    }
  };

  const handleUnsubscribe = async () => {
    const success = await unsubscribe();
    if (success) {
      alert('已取消订阅通知。');
    }
  };

  const handleSendTest = async () => {
    try {
      await sendTestNotification(testTitle, testBody);
      alert('测试通知已发送！请检查您的通知栏。');
    } catch (err) {
      alert('发送失败：' + err.message);
    }
  };

  return (
    <BasePanel title="推送通知设置" icon="🔔">
      {!isSupported ? (
        <div style={{ textAlign: 'center', padding: '24px', color: '#666' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>⚠️</div>
          <p>您的浏览器不支持推送通知功能。</p>
          <p style={{ fontSize: '12px' }}>请使用 Chrome、Firefox 或 Edge 浏览器。</p>
        </div>
      ) : !serviceWorkerReady ? (
        <div style={{ textAlign: 'center', padding: '24px', color: '#666' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>⏳</div>
          <p>正在初始化推送服务...</p>
        </div>
      ) : (
        <div>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px',
            backgroundColor: isSubscribed ? '#e8f5e9' : '#fff3e0',
            borderRadius: '8px',
            marginBottom: '20px'
          }}>
            <div>
              <div style={{ fontWeight: 600, color: '#333' }}>
                {isSubscribed ? '✅ 通知已开启' : '🔕 通知已关闭'}
              </div>
              <div style={{ fontSize: '12px', color: '#666' }}>
                {isSubscribed
                  ? '您将收到定时拖延干预提醒'
                  : '开启通知以接收及时提醒'}
              </div>
            </div>
            <button
              onClick={isSubscribed ? handleUnsubscribe : handleSubscribe}
              disabled={loading}
              style={{
                padding: '8px 20px',
                border: 'none',
                backgroundColor: isSubscribed ? '#ff5722' : '#4caf50',
                color: '#fff',
                borderRadius: '6px',
                cursor: loading ? 'not-allowed' : 'pointer',
                fontWeight: 500
              }}
            >
              {loading ? '处理中...' : isSubscribed ? '取消订阅' : '开启通知'}
            </button>
          </div>

          {error && (
            <div style={{
              padding: '12px',
              backgroundColor: '#ffebee',
              color: '#c62828',
              borderRadius: '6px',
              marginBottom: '20px',
              fontSize: '13px'
            }}>
              ⚠️ {error}
            </div>
          )}

          {isSubscribed && (
            <div>
              <h4 style={{ margin: '0 0 12px 0', color: '#333' }}>
                发送测试通知
              </h4>
              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', color: '#666' }}>
                  标题
                </label>
                <input
                  type="text"
                  value={testTitle}
                  onChange={(e) => setTestTitle(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    border: '1px solid #ddd',
                    borderRadius: '6px',
                    boxSizing: 'border-box'
                  }}
                />
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', color: '#666' }}>
                  内容
                </label>
                <input
                  type="text"
                  value={testBody}
                  onChange={(e) => setTestBody(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    border: '1px solid #ddd',
                    borderRadius: '6px',
                    boxSizing: 'border-box'
                  }}
                />
              </div>
              <button
                onClick={handleSendTest}
                disabled={loading}
                style={{
                  width: '100%',
                  padding: '10px',
                  border: 'none',
                  backgroundColor: '#6c5ce7',
                  color: '#fff',
                  borderRadius: '6px',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  fontWeight: 500
                }}
              >
                发送测试通知
              </button>
            </div>
          )}

          <div style={{
            marginTop: '20px',
            padding: '12px',
            backgroundColor: '#f5f5f5',
            borderRadius: '6px',
            fontSize: '12px',
            color: '#666'
          }}>
            <div style={{ fontWeight: 600, marginBottom: '8px' }}>📅 定时提醒计划</div>
            <ul style={{ margin: 0, paddingLeft: '16px' }}>
              <li>晨间激励 - 每天 08:00</li>
              <li>下午专注 - 每天 14:00</li>
              <li>晚间复盘 - 每天 20:00</li>
              <li>拖延检测 - 9:00-21:00 每30分钟</li>
            </ul>
          </div>
        </div>
      )}
    </BasePanel>
  );
};

export default PushNotificationPanel;
