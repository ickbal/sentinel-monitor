import { ethers } from 'ethers';
import { EventEmitter } from 'events';

export interface MonitoringRule {
  id: string;
  chain: string;
  contractAddress: string;
  eventSignature: string;
  conditions: Condition[];
  severity: 'critical' | 'high' | 'medium' | 'low';
}

export interface Condition {
  type: 'value_threshold' | 'frequency' | 'pattern_match';
  params: Record<string, any>;
}

export class SentinelMonitor extends EventEmitter {
  private providers: Map<string, ethers.Provider>;
  private rules: Map<string, MonitoringRule>;
  private activeListeners: Map<string, Function>;

  constructor() {
    super();
    this.providers = new Map();
    this.rules = new Map();
    this.activeListeners = new Map();
  }

  addProvider(chain: string, rpcUrl: string) {
    this.providers.set(chain, new ethers.JsonRpcProvider(rpcUrl));
  }

  addRule(rule: MonitoringRule) {
    this.rules.set(rule.id, rule);
    this.startMonitoring(rule);
  }

  private startMonitoring(rule: MonitoringRule) {
    const provider = this.providers.get(rule.chain);
    if (!provider) return;

    const contract = new ethers.Contract(
      rule.contractAddress,
      [rule.eventSignature],
      provider
    );

    const listener = (...args: any[]) => {
      const event = args[args.length - 1];
      if (this.checkConditions(rule.conditions, event)) {
        this.emit('alert', {
          ruleId: rule.id,
          severity: rule.severity,
          timestamp: Date.now(),
          data: event
        });
      }
    };

    const eventName = rule.eventSignature.split('(')[0];
    contract.on(eventName, listener);
    this.activeListeners.set(rule.id, () => contract.off(eventName, listener));
  }

  private checkConditions(conditions: Condition[], event: any): boolean {
    return conditions.every(cond => {
      switch (cond.type) {
        case 'value_threshold':
          return this.checkThreshold(event, cond.params);
        case 'frequency':
          return this.checkFrequency(cond.params);
        case 'pattern_match':
          return this.checkPattern(event, cond.params);
        default:
          return true;
      }
    });
  }

  private checkThreshold(event: any, params: any): boolean {
    const value = ethers.getBigInt(event.args?.[params.index] || 0);
    const threshold = ethers.parseUnits(params.threshold, params.decimals || 18);
    return params.operator === 'gt' ? value > threshold : value < threshold;
  }

  private checkFrequency(params: any): boolean {
    // Implementation for frequency-based conditions
    return true;
  }

  private checkPattern(event: any, params: any): boolean {
    // Implementation for pattern matching
    return true;
  }

  stopMonitoring(ruleId: string) {
    const stop = this.activeListeners.get(ruleId);
    if (stop) {
      stop();
      this.activeListeners.delete(ruleId);
    }
    this.rules.delete(ruleId);
  }
}
