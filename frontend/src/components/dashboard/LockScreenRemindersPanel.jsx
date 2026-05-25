import React, { useEffect, useState, useRef } from 'react';
import { useStrategy } from '../../contexts/StrategyContext';
import BasePanel from './BasePanel';

const LockScreenRemindersPanel = () => {
  const { reminders, activeStrategy } = useStrategy();
  const [activeReminders, setActiveReminders] = useState([]);
  const [dismissedReminders, setDismissedReminders] = useState(new Set());
  const intervalRef = useRef(null);

  useEffect(() => {
    if (reminders && reminders.length > 0) {
      setActiveReminders(reminders.filter(r => !dismissedReminders.has(r.id)));
    } else {
      setActiveReminders([]);
    }
  }, [reminders, dismissedReminders]);

  useEffect(() => {
    if (activeReminders.length > 0) {
      intervalRef.current = setInterval(() => {
        console.log(`[Reminders] 当前活跃提醒: ${activeReminders.length}个`);
      }, 60000);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        console.log('[Reminders] 清除提醒刷新定时器');
      }
    };
  }, [activeReminders.length]);

  const dismissReminder = (reminderId) => {
    setDismissedReminders(prev => new Set([...prev, reminderId]));
    console.log(`[Reminders] 已忽略提醒: ${reminderId}`);
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  };

  const getReminderIcon = (type) => {
    const icons = {
      decision: '🤔',
      focus: '🎯',
      progress: '📊',
      break: '☕',
      review: '🔍',
      motivation: '💪',
      default: '💡'
    };
    return icons[type] || icons.default;
  };

  return (
    <BasePanel title="锁屏提醒" icon="🔔">
      {!activeStrategy ? (
        <div style={{
          textAlign: 'center',
          padding: '40px 20px',
          color: '#999'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔕</div>
          <p style={{ margin: 0 }}>请先激活策略以启用提醒功能</p>
        </div>
      ) : activeReminders.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '40px 20px',
          color: '#999'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>✨</div>
          <p style={{ margin: 0 }}>暂无待办提醒</p>
          <p style={{ margin: '8px 0 0 0', fontSize: '12px' }}>
            系统将根据策略配置自动推送提醒
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {activeReminders.map(reminder => (
            <div
              key={reminder.id}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '12px',
                padding: '16px',
                backgroundColor: '#f8f9fa',
                borderRadius: '8px',
                borderLeft: '4px solid #6c5ce7'
              }}
            >
              <span style={{ fontSize: '24px' }}>
                {getReminderIcon(reminder.type)}
              </span>
              <div style={{ flex: 1 }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  marginBottom: '8px'
                }}>
                  <h4 style={{
                    margin: 0,
                    fontSize: '14px',
                    fontWeight: 600,
                    color: '#1a1a2e'
                  }}>
                    {reminder.title}
                  </h4>
                  <span style={{
                    fontSize: '12px',
                    color: '#999'
                  }}>
                    {formatTime(reminder.scheduledTime)}
                  </span>
                </div>
                <p style={{
                  margin: 0,
                  fontSize: '13px',
                  color: '#666',
                  lineHeight: 1.5
                }}>
                  {reminder.content}
                </p>
              </div>
              <button
                onClick={() => dismissReminder(reminder.id)}
                style={{
                  padding: '4px 8px',
                  border: 'none',
                  backgroundColor: 'transparent',
                  color: '#999',
                  cursor: 'pointer',
                  fontSize: '12px'
                }}
              >
                忽略
              </button>
            </div>
          ))}
        </div>
      )}

      {activeStrategy && (
        <div style={{
          marginTop: '16px',
          padding: '12px',
          backgroundColor: '#f0f4ff',
          borderRadius: '6px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <span style={{ fontSize: '16px' }}>⚙️</span>
          <span style={{ fontSize: '12px', color: '#6c5ce7' }}>
            策略已配置 {reminders?.length || 0} 个定时提醒
          </span>
        </div>
      )}
    </BasePanel>
  );
};

export default LockScreenRemindersPanel;
