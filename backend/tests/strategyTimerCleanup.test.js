const StrategyFactory = require('../strategies/StrategyFactory');
const StrategyManager = require('../strategies/StrategyManager');

describe('Strategy Timer Cleanup', () => {
  const TEST_USER_ID = 'test-user-123';

  beforeEach(() => {
    StrategyManager.deactivateStrategy(TEST_USER_ID);
    jest.clearAllTimers();
  });

  afterAll(() => {
    StrategyManager.deactivateStrategy(TEST_USER_ID);
  });

  test('BaseStrategy should clear all timers on deactivate', () => {
    const strategy = StrategyFactory.createStrategy('hesitant');
    
    strategy.setTimer(() => {}, 1000, 'test-timeout-1');
    strategy.setTimer(() => {}, 2000, 'test-timeout-2');
    strategy.setInterval(() => {}, 5000, 'test-interval-1');
    
    expect(strategy.timers.length).toBe(3);
    expect(strategy.isActive).toBe(true);
    
    strategy.deactivate();
    
    expect(strategy.timers.length).toBe(0);
    expect(strategy.isActive).toBe(false);
  });

  test('StrategyManager should clear old strategy timers when switching strategies', () => {
    StrategyManager.activateStrategy(TEST_USER_ID, 'hesitant');
    const oldStrategy = StrategyManager.getActiveStrategy(TEST_USER_ID);
    oldStrategy.setTimer(() => {}, 1000, 'old-timer');
    
    expect(oldStrategy.timers.length).toBeGreaterThan(0);
    expect(oldStrategy.isActive).toBe(true);
    
    StrategyManager.activateStrategy(TEST_USER_ID, 'impulsive');
    const newStrategy = StrategyManager.getActiveStrategy(TEST_USER_ID);
    
    expect(oldStrategy.isActive).toBe(false);
    expect(oldStrategy.timers.length).toBe(0);
    expect(newStrategy.type).toBe('impulsive');
    expect(newStrategy.isActive).toBe(true);
  });

  test('StrategyManager should clear all data when deactivating strategy', () => {
    StrategyManager.activateStrategy(TEST_USER_ID, 'perfectionist');
    const strategy = StrategyManager.getActiveStrategy(TEST_USER_ID);
    strategy.setTimer(() => {}, 1000, 'test-timer');
    
    expect(StrategyManager.getStrategyInfo(TEST_USER_ID)).not.toBeNull();
    expect(strategy.timers.length).toBeGreaterThan(0);
    
    const result = StrategyManager.deactivateStrategy(TEST_USER_ID);
    
    expect(result).toBe(true);
    expect(StrategyManager.getStrategyInfo(TEST_USER_ID)).toBeNull();
    expect(strategy.timers.length).toBe(0);
    expect(strategy.isActive).toBe(false);
  });

  test('Multiple strategy switches should properly clean up all previous timers', () => {
    const strategyTypes = ['hesitant', 'impulsive', 'perfectionist', 'hesitant'];
    const strategies = [];
    
    strategyTypes.forEach((type, index) => {
      StrategyManager.activateStrategy(TEST_USER_ID, type);
      const strategy = StrategyManager.getActiveStrategy(TEST_USER_ID);
      strategy.setTimer(() => {}, 1000 * (index + 1), `timer-${index}`);
      strategies.push(strategy);
    });
    
    for (let i = 0; i < strategies.length - 1; i++) {
      expect(strategies[i].isActive).toBe(false);
      expect(strategies[i].timers.length).toBe(0);
    }
    
    expect(strategies[strategies.length - 1].isActive).toBe(true);
    expect(strategies[strategies.length - 1].timers.length).toBeGreaterThan(0);
  });

  test('StrategyManager getStrategyInfo should return correct timer count', () => {
    StrategyManager.activateStrategy(TEST_USER_ID, 'hesitant');
    const strategy = StrategyManager.getActiveStrategy(TEST_USER_ID);
    strategy.setTimer(() => {}, 1000, 'timer-1');
    strategy.setTimer(() => {}, 2000, 'timer-2');
    
    const info = StrategyManager.getStrategyInfo(TEST_USER_ID);
    
    expect(info).not.toBeNull();
    expect(info.type).toBe('hesitant');
    expect(info.timerCount).toBe(2);
  });

  test('Timer tracking should include both setTimeout and setInterval', () => {
    const strategy = StrategyFactory.createStrategy('impulsive');
    
    strategy.setTimer(() => {}, 1000, 'timeout');
    strategy.setInterval(() => {}, 5000, 'interval');
    
    expect(strategy.timers.length).toBe(2);
    
    strategy.deactivate();
    
    expect(strategy.timers.length).toBe(0);
  });

  test('Deactivating non-existent strategy should return false', () => {
    const result = StrategyManager.deactivateStrategy('non-existent-user');
    expect(result).toBe(false);
  });

  test('Creating invalid strategy type should throw error', () => {
    expect(() => {
      StrategyFactory.createStrategy('invalid-type');
    }).toThrow('Unknown strategy type: invalid-type');
  });

  test('StrategyManager getAvailableTypes should return all strategy types', () => {
    const types = StrategyFactory.getAvailableTypes();
    expect(types).toEqual(expect.arrayContaining(['hesitant', 'impulsive', 'perfectionist']));
    expect(types.length).toBe(3);
  });
});
