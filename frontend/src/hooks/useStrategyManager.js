import { useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';

export const useStrategyManager = () => {
  const [activeStrategy, setActiveStrategy] = useState(null);
  const [strategyContent, setStrategyContent] = useState(null);
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(false);
  const timerRefs = useRef([]);
  const intervalRefs = useRef([]);

  const clearAllTimers = useCallback(() => {
    console.log(`[StrategyManager] 清除所有定时器: ${timerRefs.current.length}个timeout, ${intervalRefs.current.length}个interval`);
    
    timerRefs.current.forEach(timerId => {
      clearTimeout(timerId);
      console.log(`  - 清除定时器: ${timerId}`);
    });
    timerRefs.current = [];
    
    intervalRefs.current.forEach(intervalId => {
      clearInterval(intervalId);
      console.log(`  - 清除间隔定时器: ${intervalId}`);
    });
    intervalRefs.current = [];
  }, []);

  const activateStrategy = useCallback(async (strategyType) => {
    setLoading(true);
    clearAllTimers();
    
    try {
      const response = await axios.post('/api/strategy/activate', {
        strategyType
      }, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.data.success) {
        setActiveStrategy(response.data.strategyInfo);
        setStrategyContent(response.data.content);
        setReminders(response.data.content.lockScreenReminders || []);
        console.log(`[StrategyManager] 策略 ${strategyType} 已激活`);
        return true;
      }
      return false;
    } catch (error) {
      console.error('[StrategyManager] 激活策略失败:', error);
      return false;
    } finally {
      setLoading(false);
    }
  }, [clearAllTimers]);

  const deactivateStrategy = useCallback(async () => {
    try {
      const response = await axios.post('/api/strategy/deactivate', {}, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.data.success) {
        clearAllTimers();
        setActiveStrategy(null);
        setStrategyContent(null);
        setReminders([]);
        console.log('[StrategyManager] 策略已停用');
        return true;
      }
      return false;
    } catch (error) {
      console.error('[StrategyManager] 停用策略失败:', error);
      return false;
    }
  }, [clearAllTimers]);

  const getStrategyStatus = useCallback(async () => {
    try {
      const response = await axios.get('/api/strategy/status', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.data.success && response.data.hasActiveStrategy) {
        setActiveStrategy(response.data.strategyInfo);
        setReminders(response.data.lockScreenReminders || []);
      }
    } catch (error) {
      console.error('[StrategyManager] 获取策略状态失败:', error);
    }
  }, []);

  const executeTaskBreakdown = useCallback(async (task) => {
    try {
      const response = await axios.post('/api/strategy/task-breakdown', {
        task
      }, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.data.success) {
        return response.data.data;
      }
      return null;
    } catch (error) {
      console.error('[StrategyManager] 任务拆解失败:', error);
      return null;
    }
  }, []);

  useEffect(() => {
    return () => {
      console.log('[StrategyManager] 组件卸载，清除所有定时器');
      clearAllTimers();
    };
  }, [clearAllTimers]);

  return {
    activeStrategy,
    strategyContent,
    reminders,
    loading,
    activateStrategy,
    deactivateStrategy,
    getStrategyStatus,
    executeTaskBreakdown
  };
};

export default useStrategyManager;
