import { EventEmitter } from 'events';

export interface Alert {
  id: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  title: string;
  description: string;
  metadata: Record<string, any>;
  timestamp: number;
}

export class AlertManager extends EventEmitter {
  private alerts: Map<string, Alert>;
  private channels: Map<string, AlertChannel>;

  constructor() {
    super();
    this.alerts = new Map();
    this.channels = new Map();
  }

  registerChannel(name: string, channel: AlertChannel) {
    this.channels.set(name, channel);
  }

  async dispatchAlert(alert: Alert) {
    this.alerts.set(alert.id, alert);
    this.emit('new_alert', alert);

    for (const [name, channel] of this.channels) {
      try {
        await channel.send(alert);
      } catch (err) {
        console.error(`Failed to send alert via ${name}:`, err);
      }
    }
  }

  getAlerts(severity?: string): Alert[] {
    const alerts = Array.from(this.alerts.values());
    return severity ? alerts.filter(a => a.severity === severity) : alerts;
  }
}

export interface AlertChannel {
  send(alert: Alert): Promise<void>;
}

export class TelegramChannel implements AlertChannel {
  constructor(private botToken: string, private chatId: string) {}

  async send(alert: Alert): Promise<void> {
    const message = `🚨 <b>${alert.severity.toUpperCase()}</b>: ${alert.title}\n\n${alert.description}`;
    // Telegram API implementation
    console.log(`[Telegram] ${message}`);
  }
}

export class SlackChannel implements AlertChannel {
  constructor(private webhookUrl: string) {}

  async send(alert: Alert): Promise<void> {
    const payload = {
      text: `🚨 *${alert.severity.toUpperCase()}*: ${alert.title}`,
      attachments: [{ text: alert.description }]
    };
    console.log(`[Slack] ${JSON.stringify(payload)}`);
  }
}

export class WebhookChannel implements AlertChannel {
  constructor(private url: string) {}

  async send(alert: Alert): Promise<void> {
    console.log(`[Webhook] POST to ${this.url}:`, JSON.stringify(alert));
  }
}
