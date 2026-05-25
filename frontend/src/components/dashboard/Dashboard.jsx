import React from 'react';
import { StrategyProvider } from '../../contexts/StrategyContext';
import StrategyControlPanel from './StrategyControlPanel';
import LockScreenRemindersPanel from './LockScreenRemindersPanel';
import TaskBreakdownPanel from './TaskBreakdownPanel';
import PushNotificationPanel from './PushNotificationPanel';

const Dashboard = () => {
  return (
    <StrategyProvider>
      <div style={{
        minHeight: '100vh',
        backgroundColor: '#f5f7fa',
        padding: '24px'
      }}>
        <div style={{
          maxWidth: '1400px',
          margin: '0 auto'
        }}>
          <div style={{
            marginBottom: '24px',
            padding: '20px',
            backgroundColor: '#fff',
            borderRadius: '12px',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
          }}>
            <h1 style={{
              margin: '0 0 8px 0',
              fontSize: '28px',
              fontWeight: 700,
              color: '#1a1a2e'
            }}>
              🎯 拖延行为干预系统
            </h1>
            <p style={{
              margin: 0,
              fontSize: '14px',
              color: '#666'
            }}>
              个性化策略 · 智能提醒 · 任务拆解 · 高效行动
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '24px',
            marginBottom: '24px'
          }}>
            <StrategyControlPanel />
            <PushNotificationPanel />
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '24px'
          }}>
            <LockScreenRemindersPanel />
            <TaskBreakdownPanel />
          </div>

          <div style={{
            marginTop: '24px',
            padding: '16px',
            backgroundColor: '#fff',
            borderRadius: '12px',
            textAlign: 'center',
            fontSize: '12px',
            color: '#999'
          }}>
            💡 提示：切换策略时，旧策略的所有定时器将被自动清除，确保不会出现重复提醒
          </div>
        </div>
      </div>
    </StrategyProvider>
  );
};

export default Dashboard;
