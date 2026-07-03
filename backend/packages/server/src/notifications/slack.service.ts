import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import { SlackCategory, SlackEvent, SlackFields } from './slack.types';

const RATE_LIMIT_WINDOWS_MS: Partial<Record<SlackCategory, number>> = {
  [SlackCategory.USAGE]: 60_000,
  [SlackCategory.COSTS]: 300_000,
};

const CATEGORY_EMOJI: Record<SlackCategory, string> = {
  [SlackCategory.CRITICAL]: ':rotating_light:',
  [SlackCategory.BUSINESS]: ':moneybag:',
  [SlackCategory.SECURITY]: ':lock:',
  [SlackCategory.USAGE]: ':bar_chart:',
  [SlackCategory.COSTS]: ':money_with_wings:',
};

@Injectable()
export class SlackNotificationService {
  private readonly logger = new Logger(SlackNotificationService.name);
  private readonly webhookUrl = process.env.SLACK_WEBHOOK_URL;
  private readonly environment = process.env.NODE_ENV ?? 'development';
  private readonly lastSentAt = new Map<string, number>();

  notify(
    category: SlackCategory,
    event: SlackEvent | string,
    fields: SlackFields = {},
    dedupeKey?: string,
  ): void {
    if (!this.webhookUrl) {
      this.logger.warn(`SLACK_WEBHOOK_URL not configured, skipping notification: ${event}`);
      return;
    }

    if (this.isRateLimited(category, event, dedupeKey)) {
      return;
    }

    const payload = this.buildPayload(category, event, fields);

    axios.post(this.webhookUrl, payload, { timeout: 5_000 }).catch((error) => {
      this.logger.error(
        `Slack notification failed for "${event}"`,
        error instanceof Error ? error.stack : String(error),
      );
    });
  }

  private isRateLimited(category: SlackCategory, event: string, dedupeKey?: string): boolean {
    const windowMs = RATE_LIMIT_WINDOWS_MS[category];
    if (!windowMs) {
      return false;
    }

    const key = `${category}:${event}:${dedupeKey ?? ''}`;
    const now = Date.now();
    const lastSent = this.lastSentAt.get(key);

    if (lastSent && now - lastSent < windowMs) {
      return true;
    }

    this.lastSentAt.set(key, now);
    return false;
  }

  private buildPayload(category: SlackCategory, event: string, fields: SlackFields) {
    const emoji = CATEGORY_EMOJI[category];
    const fieldBlocks = Object.entries(fields)
      .filter(([, value]) => value !== undefined && value !== null && value !== '')
      .map(([key, value]) => ({
        type: 'mrkdwn',
        text: `*${key}:*\n${String(value)}`,
      }));

    const blocks: unknown[] = [
      {
        type: 'header',
        text: {
          type: 'plain_text',
          text: `${emoji} [${category}] ${event}`,
          emoji: true,
        },
      },
    ];

    if (fieldBlocks.length > 0) {
      blocks.push({ type: 'section', fields: fieldBlocks });
    }

    blocks.push({
      type: 'context',
      elements: [
        {
          type: 'mrkdwn',
          text: `:gear: env: *${this.environment}* | :clock1: ${new Date().toISOString()}`,
        },
      ],
    });

    return { blocks };
  }
}
