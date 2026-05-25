import React, { useState } from 'react';
import { useStrategy } from '../../contexts/StrategyContext';
import BasePanel from './BasePanel';

const TaskBreakdownPanel = () => {
  const { activeStrategy, strategyContent, executeTaskBreakdown } = useStrategy();
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDescription, setTaskDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [breakdownResult, setBreakdownResult] = useState(null);

  const handleBreakdown = async () => {
    if (!taskTitle.trim()) return;
    
    setLoading(true);
    try {
      const result = await executeTaskBreakdown({
        title: taskTitle.trim(),
        description: taskDescription.trim()
      });
      if (result) {
        setBreakdownResult(result);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setTaskTitle('');
    setTaskDescription('');
    setBreakdownResult(null);
  };

  const getStepIcon = (index) => {
    const icons = ['📋', '🔍', '⚡', '✅', '🎯', '📝', '🚀', '💫'];
    return icons[index % icons.length];
  };

  return (
    <BasePanel title="智能任务拆解" icon="📊">
      {!activeStrategy ? (
        <div style={{
          textAlign: 'center',
          padding: '40px 20px',
          color: '#999'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔒</div>
          <p style={{ margin: 0 }}>请先激活策略以使用任务拆解功能</p>
        </div>
      ) : !breakdownResult ? (
        <div>
          {strategyContent && strategyContent.taskBreakdown && (
            <div style={{
              padding: '12px 16px',
              backgroundColor: '#fff9e6',
              borderRadius: '8px',
              marginBottom: '20px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <span>💡</span>
                <span style={{ fontSize: '13px', fontWeight: 600, color: '#f39c12' }}>
                  {strategyContent.taskBreakdown.title}
                </span>
              </div>
              <p style={{ margin: 0, fontSize: '12px', color: '#666' }}>
                {strategyContent.taskBreakdown.description}
              </p>
              <p style={{ margin: '8px 0 0 0', fontSize: '11px', color: '#999' }}>
                最大子任务数量: {strategyContent.taskBreakdown.maxSubtasks}个
              </p>
            </div>
          )}

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: '#333' }}>
              任务名称
            </label>
            <input
              type="text"
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="例如：完成项目报告"
              style={{
                width: '100%',
                padding: '10px 12px',
                border: '1px solid #ddd',
                borderRadius: '8px',
                fontSize: '14px',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: '#333' }}>
              任务描述 (可选)
            </label>
            <textarea
              value={taskDescription}
              onChange={(e) => setTaskDescription(e.target.value)}
              placeholder="添加任务的详细描述..."
              rows={3}
              style={{
                width: '100%',
                padding: '10px 12px',
                border: '1px solid #ddd',
                borderRadius: '8px',
                fontSize: '14px',
                resize: 'vertical',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <button
            onClick={handleBreakdown}
            disabled={loading || !taskTitle.trim()}
            style={{
              width: '100%',
              padding: '12px 20px',
              border: 'none',
              backgroundColor: taskTitle.trim() ? '#6c5ce7' : '#ddd',
              color: '#fff',
              borderRadius: '8px',
              cursor: taskTitle.trim() ? 'pointer' : 'not-allowed',
              fontSize: '14px',
              fontWeight: 500
            }}
          >
            {loading ? '拆解中...' : '开始智能拆解'}
          </button>
        </div>
      ) : (
        <div>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '20px',
            paddingBottom: '16px',
            borderBottom: '1px solid #f0f0f0'
          }}>
            <div>
              <h4 style={{ margin: '0 0 4px 0', color: '#1a1a2e' }}>
                📌 {breakdownResult.originalTask?.title}
              </h4>
              <p style={{ margin: 0, fontSize: '12px', color: '#666' }}>
                已拆解为 {breakdownResult.subtasks?.length || 0} 个子任务
              </p>
            </div>
            <button
              onClick={handleReset}
              style={{
                padding: '8px 16px',
                border: '1px solid #ddd',
                backgroundColor: '#fff',
                color: '#666',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '12px'
              }}
            >
              重新拆解
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {breakdownResult.subtasks?.map((subtask, index) => (
              <div
                key={index}
                style={{
                  display: 'flex',
                  gap: '12px',
                  padding: '16px',
                  backgroundColor: '#f8f9fa',
                  borderRadius: '8px',
                  borderLeft: `3px solid ${['#6c5ce7', '#ff7e67', '#4ecdc4', '#ff6b6b', '#feca57'][index % 5]}`
                }}
              >
                <span style={{ fontSize: '20px' }}>{getStepIcon(index)}</span>
                <div style={{ flex: 1 }}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '8px'
                  }}>
                    <h5 style={{
                      margin: 0,
                      fontSize: '14px',
                      fontWeight: 600,
                      color: '#1a1a2e'
                    }}>
                      步骤 {index + 1}: {subtask.title}
                    </h5>
                    {subtask.estimatedTime && (
                      <span style={{
                        fontSize: '11px',
                        padding: '2px 8px',
                        backgroundColor: '#e8f5e9',
                        color: '#2e7d32',
                        borderRadius: '10px'
                      }}>
                        ⏱️ {subtask.estimatedTime}
                      </span>
                    )}
                  </div>
                  {subtask.description && (
                    <p style={{ margin: 0, fontSize: '12px', color: '#666', lineHeight: 1.5 }}>
                      {subtask.description}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>

          {breakdownResult.strategyTip && (
            <div style={{
              marginTop: '20px',
              padding: '12px 16px',
              backgroundColor: '#e8f4fd',
              borderRadius: '8px',
              display: 'flex',
              gap: '8px',
              alignItems: 'flex-start'
            }}>
              <span>💡</span>
              <div>
                <div style={{ fontSize: '13px', fontWeight: 500, color: '#1976d2', marginBottom: '4px' }}>
                  策略建议
                </div>
                <p style={{ margin: 0, fontSize: '12px', color: '#424242', lineHeight: 1.5 }}>
                  {breakdownResult.strategyTip}
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </BasePanel>
  );
};

export default TaskBreakdownPanel;
