const HesitantStrategy = require('./HesitantStrategy');
const ImpulsiveStrategy = require('./ImpulsiveStrategy');
const PerfectionistStrategy = require('./PerfectionistStrategy');

class StrategyFactory {
  constructor() {
    this.strategies = new Map();
    this.strategies.set('hesitant', HesitantStrategy);
    this.strategies.set('impulsive', ImpulsiveStrategy);
    this.strategies.set('perfectionist', PerfectionistStrategy);
  }

  createStrategy(type) {
    const StrategyClass = this.strategies.get(type);
    if (!StrategyClass) {
      throw new Error(`未知的策略类型: ${type}`);
    }
    return new StrategyClass();
  }

  getAvailableTypes() {
    return Array.from(this.strategies.keys());
  }

  hasStrategy(type) {
    return this.strategies.has(type);
  }
}

module.exports = new StrategyFactory();
