# Sentinel: On-Chain Monitoring & Alerting

[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-43853D?logo=node.js&logoColor=white)](https://nodejs.org/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](https://opensource.org/licenses/MIT)

Real-time monitoring and alerting system for DeFi protocols. Track on-chain events, detect anomalies, and receive instant notifications across multiple channels.

Built for security teams that need to respond in seconds when exploits happen.

## Features

### 🔗 Multi-Chain Support
- Ethereum, Arbitrum, Optimism, Base, Polygon
- WebSocket and HTTP provider support
- Automatic reconnection handling

### 🚨 Alert Channels
- Telegram bot notifications
- Slack webhooks
- Custom HTTP webhooks
- PagerDuty integration (enterprise)

### 📊 DeFi-Specific Monitors
- Large swap detection (sandwich attack indicators)
- Flash loan monitoring
- Oracle price deviation alerts
- Governance proposal tracking
- Liquidity pool imbalance detection

### ⚡ Real-Time Processing
- Sub-100ms event detection
- Configurable severity levels
- Alert aggregation and deduplication
- Historical event querying

## Installation

```bash
npm install sentinel-monitor
# or
yarn add sentinel-monitor
```

## Quick Start

```typescript
import { SentinelMonitor, AlertManager, TelegramChannel, DeFiMonitor } from 'sentinel-monitor';

const monitor = new SentinelMonitor();
const alerts = new AlertManager();
const defi = new DeFiMonitor(monitor);

// Add Ethereum provider
monitor.addProvider('ethereum', 'https://eth.llamarpc.com');

// Setup Telegram alerts
alerts.registerChannel('telegram', new TelegramChannel('BOT_TOKEN', 'CHAT_ID'));

// Monitor large swaps on Uniswap (>$100k)
defi.watchLargeSwaps('0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D', 100000);

// Handle alerts
monitor.on('alert', (alert) => {
  alerts.dispatchAlert({
    id: alert.ruleId,
    severity: alert.severity,
    title: 'Large Swap Detected',
    description: `Potential sandwich target: ${alert.data.hash}`,
    metadata: alert,
    timestamp: Date.now()
  });
});
```

## Architecture

```
sentinel/
├── monitors/
│   ├── SentinelMonitor.ts    # Core monitoring engine
│   └── DeFiMonitor.ts        # DeFi-specific rules
├── alerts/
│   └── AlertManager.ts       # Multi-channel alert dispatcher
└── utils/
    └── ...
```

## Development

```bash
# Install dependencies
npm install

# Build
npm run build

# Run tests
npm test

# Development mode
npm run dev
```

## Use Cases

- **Exchange Security**: Monitor for unusual withdrawal patterns
- **DeFi Protocols**: Track flash loans and large swaps
- **Oracle Monitoring**: Detect price manipulation attempts
- **Treasury Management**: Alert on governance proposals and large transfers

## Author

**Ahmad Rizal** - Blockchain Security Engineer  
Security Labs Malaysia

Developed while monitoring $500M+ TVL across multiple DeFi protocols.

## License

MIT License
