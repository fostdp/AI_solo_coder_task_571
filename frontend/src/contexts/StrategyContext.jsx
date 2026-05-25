import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import useStrategyManager from '../hooks/useStrategyManager';

const StrategyContext = createContext();

export const useStrategy = () => {
  const context = useContext(StrategyContext);
  if (!context) {
    throw new Error('useStrategy must be used within a StrategyProvider');
  }
  return context;
};

export const StrategyProvider = ({ children }) => {
  const {
    activeStrategy,
    strategyContent,
    reminders,
    loading,
    activateStrategy,
    deactivateStrategy,
    getStrategyStatus,
    executeTaskBreakdown
  } = useStrategyManager();

  useEffect(() => {
    getStrategyStatus();
  }, [getStrategyStatus]);

  const switchStrategy = useCallback(async (newStrategyType) => {
    console.log(`[StrategyContext] 切换策略: ${activeStrategy?.type} -> ${newStrategyType}`);
    
    if (activeStrategy?.type === newStrategyType) {
      console.log('[StrategyContext] 策略相同，无需切换');
      return false;
    }
    
    const success = await activateStrategy(newStrategyType);
    return success;
  }, [activeStrategy, activateStrategy]);

  const value = {
    activeStrategy,
    strategyContent,
    reminders,
    loading,
    activateStrategy: switchStrategy,
    deactivateStrategy,
    executeTaskBreakdown
  };

  return (
    <StrategyContext.Provider value={value}>
      {children}
    </StrategyContext.Provider>
  );
};

export default StrategyContext;
