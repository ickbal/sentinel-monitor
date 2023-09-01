import { SentinelMonitor } from './monitors/SentinelMonitor';
import { AlertManager, TelegramChannel, SlackChannel } from './alerts/AlertManager';
import { DeFiMonitor } from './monitors/DeFiMonitor';

export {
  SentinelMonitor,
  AlertManager,
  TelegramChannel,
  SlackChannel,
  DeFiMonitor
};

// Example usage
async function main() {
  const monitor = new SentinelMonitor();
  const alerts = new AlertManager();
  const defi = new DeFiMonitor(monitor);

  // Add providers
  monitor.addProvider('ethereum', 'https://eth.llamarpc.com');
  monitor.addProvider('arbitrum', 'https://arb1.arbitrum.io/rpc');

  // Setup alert channels
  alerts.registerChannel('telegram', new TelegramChannel('BOT_TOKEN', 'CHAT_ID'));
  alerts.registerChannel('slack', new SlackChannel('WEBHOOK_URL'));

  // Monitor large swaps on Uniswap
  defi.watchLargeSwaps('0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D', 100000);

  // Handle alerts
  monitor.on('alert', (alert) => {
    alerts.dispatchAlert({
      id: alert.ruleId,
      severity: alert.severity,
      title: 'On-chain Event Detected',
      description: JSON.stringify(alert.data),
      metadata: alert,
      timestamp: alert.timestamp
    });
  });

  console.log('Sentinel monitoring started...');
}

if (require.main === module) {
  main();
}
