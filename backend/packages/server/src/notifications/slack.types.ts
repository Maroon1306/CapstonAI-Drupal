export enum SlackCategory {
  CRITICAL = 'CRITICAL',
  BUSINESS = 'BUSINESS',
  SECURITY = 'SECURITY',
  USAGE = 'USAGE',
  COSTS = 'COSTS',
}

export enum SlackEvent {
  PAYMENT_FAILED = 'Payment failed',
  WEBHOOK_SIGNATURE_INVALID = 'Webhook signature invalid',
  SERVER_ERROR = 'Server error',
  LICENSE_ACTIVATED = 'License activated',
  LICENSE_GENERATED = 'License generated',
  PLUGIN_INSTALLED = 'New plugin installed',
  PLUGIN_UNINSTALLED = 'Plugin uninstalled',
  SUBSCRIPTION_CREATED = 'New subscription',
  SUBSCRIPTION_CANCELED = 'Subscription canceled',
  UNAUTHORIZED_ACCESS = 'Unauthorized access',
  RATE_LIMIT_HIT = 'Rate limit hit',
  BOOST_BATCH_STARTED = 'Boost batch started',
  TOKENS_DEPLETED = 'Tokens depleted',
  OPENAI_USAGE_HIGH = 'OpenAI usage high',
}

export type SlackFields = Record<string, string | number | boolean | null | undefined>;
