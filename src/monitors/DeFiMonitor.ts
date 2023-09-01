import { SentinelMonitor, MonitoringRule } from '../monitors/SentinelMonitor';

export class DeFiMonitor {
  private monitor: SentinelMonitor;

  constructor(monitor: SentinelMonitor) {
    this.monitor = monitor;
  }

  // Monitor for large swaps (potential sandwich targets)
  watchLargeSwaps(dexAddress: string, thresholdUSD: number) {
    const rule: MonitoringRule = {
      id: `large_swap_${dexAddress}`,
      chain: 'ethereum',
      contractAddress: dexAddress,
      eventSignature: 'event Swap(address indexed sender, uint amount0In, uint amount1In, uint amount0Out, uint amount1Out, address indexed to)',
      conditions: [{
        type: 'value_threshold',
        params: { index: 1, threshold: thresholdUSD.toString(), decimals: 18, operator: 'gt' }
      }],
      severity: 'medium'
    };
    this.monitor.addRule(rule);
  }

  // Monitor for flash loans
  watchFlashLoans(lendingPool: string) {
    const rule: MonitoringRule = {
      id: `flash_loan_${lendingPool}`,
      chain: 'ethereum', 
      contractAddress: lendingPool,
      eventSignature: 'event FlashLoan(address indexed target, address indexed initiator, address indexed asset, uint amount, uint premium)',
      conditions: [],
      severity: 'high'
    };
    this.monitor.addRule(rule);
  }

  // Monitor for oracle price updates
  watchOracleUpdates(oracle: string, maxDeviation: number) {
    const rule: MonitoringRule = {
      id: `oracle_${oracle}`,
      chain: 'ethereum',
      contractAddress: oracle,
      eventSignature: 'event AnswerUpdated(int256 indexed current, uint256 indexed roundId, uint256 updatedAt)',
      conditions: [{
        type: 'pattern_match',
        params: { maxDeviationPercent: maxDeviation }
      }],
      severity: 'high'
    };
    this.monitor.addRule(rule);
  }

  // Monitor for governance proposals
  watchGovernance(governanceContract: string) {
    const rule: MonitoringRule = {
      id: `governance_${governanceContract}`,
      chain: 'ethereum',
      contractAddress: governanceContract,
      eventSignature: 'event ProposalCreated(uint256 id, address proposer, address[] targets, uint256[] values, string[] signatures, bytes[] calldatas, uint256 startBlock, uint256 endBlock, string description)',
      conditions: [],
      severity: 'medium'
    };
    this.monitor.addRule(rule);
  }
}
