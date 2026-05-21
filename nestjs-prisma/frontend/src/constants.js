export const TAG_LABELS = {
  signup: 'Welcome',
  login: 'Login',
  login_otp: 'OTP',
  password_reset: 'Security',
  payment_success: 'Payment',
  security_alert: 'Alert',
};

export const FLOW_STEPS = [
  {
    id: 1,
    title: 'React UI',
    detail: 'You click "Send 6 demo alerts" → POST /api/demo/seed',
  },
  {
    id: 2,
    title: 'NestJS API',
    detail: 'NotificationService publishes JSON to Kafka topic notification-triggers',
  },
  {
    id: 3,
    title: 'Kafka',
    detail: 'Broker queues messages (localhost:9092)',
  },
  {
    id: 4,
    title: 'Nest Consumer',
    detail: '@EventPattern listens → builds message text → Prisma save',
  },
  {
    id: 5,
    title: 'PostgreSQL',
    detail: 'Row inserted in NotificationLog table',
  },
  {
    id: 6,
    title: 'React poll',
    detail: 'GET /api/notifications every 3s → list updates in UI',
  },
];

export const DEMO_EVENTS = [
  { type: 'signup', label: 'Account created' },
  { type: 'login', label: 'New login' },
  { type: 'login_otp', label: 'OTP sent' },
  { type: 'password_reset', label: 'Password reset' },
  { type: 'payment_success', label: 'Payment done' },
  { type: 'security_alert', label: 'Security alert' },
];
