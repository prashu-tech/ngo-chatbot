// App-wide constants

export const APP_NAME = 'VSM Chatbot Admin';

export const ROUTES = {
  LOGIN: '/login',
  DASHBOARD: '/dashboard',
  RESPONSES: '/responses',
  RESPONSES_NEW: '/responses/new',
  RESPONSES_EDIT: '/responses/edit',
  TRAINING: '/training',
  ANALYTICS: '/analytics',
  CONVERSATIONS: '/analytics/conversations',
  TEAM: '/team',
  PROFILE: '/profile',
};

export const RESPONSE_CATEGORIES = [
  'general',
  'admission',
  'academics',
  'fees',
  'facilities',
  'donations',
  'contact',
  'other',
];

export const PERMISSIONS = {
  MANAGE_RESPONSES: 'canManageResponses',
  TRAIN_BOT: 'canTrainBot',
  VIEW_ANALYTICS: 'canViewAnalytics',
  MANAGE_ADMINS: 'canManageAdmins',
};

export const ROLES = {
  SUPER_ADMIN: 'super_admin',
  ADMIN: 'admin',
};
    