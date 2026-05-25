import React, { useState } from 'react';
import { useStrategy } from '../../contexts/StrategyContext';
import BasePanel from './BasePanel';

const STRATEGY_TYPES = [
  {
    type: 'hesitant',
    name: '犹豫型',
    icon: '🤔',
    color: '#ff7e67',
    description: '针对决策困难、过度分析的干预策略'
  },
  {
    type: 'impulsive',
    name: '冲动型',
    icon: '⚡',
    color: '#ff6b6b',
    description: '针对注意力分散、追求即时满足的干预策略'
  },
  {
    type: 'perfectionist',
    name: '完美型',
    icon: '✨',
    color: '#4ecdc4',
    description: '针对过度追求完美、害怕失败的干预策略'
  }
];

const StrategyControlPanel = () => {
  const { activeStrategy, strategyContent, loading, activateStrategy, deactivateStrategy } = useStrategy();
  const [showSwitchConfirm, setShowSwitchConfirm] = useState(false);
  const [targetStrategy, setTargetStrategy] = useState(null);

  const handleStrategySelect = (strategyType) => {
    if (activeStrategy && activeStrategy.type !== strategyType) {
      setTargetStrategy(strategyType);
      setShowSwitchConfirm(true);
    } else if (!activeStrategy) {
      activateStrategy(strategyType);
    }
  };

  const confirmSwitch = async () => {
    if (targetStrategy) {
      await activateStrategy(targetStrategy);
      setShowSwitchConfirm(false);
      setTargetStrategy(null);
    }
  };

  const cancelSwitch = () => {
    setShowSwitchConfirm(false);
    setTargetStrategy(null);
  };

  const getStrategyInfo = (type) => {
    return STRATEGY_TYPES.find(s => s.type === type);
  };

  return (
    <BasePanel title="策略控制中心" icon="🎯">
      {activeStrategy ? (
        <div>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '16px',
            backgroundColor: `${getStrategyInfo(activeStrategy.type)?.color}20`,
            borderRadius: '8px',
            marginBottom: '20px'
          }}>
            <span style={{ fontSize: '32px' }}>
              {getStrategyInfo(activeStrategy.type)?.icon}
            </span>
            <div>
              <div style={{ fontWeight: 600, color: '#1a1a2e' }}>
                {getStrategyInfo(activeStrategy.type)?.name}策略
              </div>
              <div style={{ fontSize: '14px', color: '#666' }}>
                当前活跃中 · {activeStrategy.timerCount} 个提醒定时器
              </div>
            </div>
          </div>

          {strategyContent && (
            <div style={{ marginBottom: '20px' }}>
              <h4 style={{ margin: '0 0 12px 0', color: '#1a1a2e' }}>
                策略说明
              </h4>
              <p style={{ margin: 0, fontSize: '14px', color: '#666', lineHeight: 1.6 }}>
                {strategyContent.description}
              </p>
            </div>
          )}

          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              onClick={deactivateStrategy}
              disabled={loading}
              style={{
                flex: 1,
                padding: '10px 20px',
                border: '1px solid #ff4757',
                backgroundColor: '#fff',
                color: '#ff4757',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: 500
              }}
            >
              停用策略
            </button>
          </div>
        </div>
      ) : (
        <div>
          <p style={{ margin: '0 0 16px 0', color: '#666', fontSize: '14px' }}>
            选择适合你的拖延干预策略
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {STRATEGY_TYPES.map(strategy => (
              <button
                key={strategy.type}
                onClick={() => handleStrategySelect(strategy.type)}
                disabled={loading}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '16px',
                  border: `2px solid ${strategy.color}40`,
                  backgroundColor: `${strategy.color}10`,
                  borderRadius: '8px',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  textAlign: 'left'
                }}
              >
                <span style={{ fontSize: '24px' }}>{strategy.icon}</span>
                <div>
                  <div style={{ fontWeight: 600, color: '#1a1a2e' }}>
                    {strategy.name}
                  </div>
                  <div style={{ fontSize: '12px', color: '#666' }}>
                    {strategy.description}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {showSwitchConfirm && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: '#fff',
            padding: '24px',
            borderRadius: '12px',
            maxWidth: '400px',
            width: '90%'
          }}>
            <h4 style={{ margin: '0 0 16px 0', color: '#1a1a2e' }}>
              确认切换策略
            </h4>
            <p style={{ margin: '0 0 20px 0', color: '#666', fontSize: '14px' }}>
              切换策略将清除当前策略的所有定时器，并激活新策略。确定要切换到
              <strong style={{ color: getStrategyInfo(targetStrategy)?.color }}>
                {' '}{getStrategyInfo(targetStrategy)?.name}
              </strong>策略吗？
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button
                onClick={cancelSwitch}
                style={{
                  padding: '10px 20px',
                  border: '1px solid #ddd',
                  backgroundColor: '#fff',
                  color: '#666',
                  borderRadius: '8px',
                  cursor: 'pointer'
                }}
              >
                取消
              </button>
              <button
                onClick={confirmSwitch}
                style={{
                  padding: '10px 20px',
                  border: 'none',
                  backgroundColor: '#6c5ce7',
                  color: '#fff',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: 500
                }}
              >
                确认切换
              </button>
            </div>
          </div>
        </div>
      )}
    </BasePanel>
  );
};

export default StrategyControlPanel;
