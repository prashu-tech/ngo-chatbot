/**
 * Validation Utilities
 */

export const isValidMessage = (message) => {
  return message && message.trim().length > 0 && message.length <= 500;
};

export const isValidRole = (role) => {
  const validRoles = ['student', 'donor', 'mentor', 'general'];
  return validRoles.includes(role);
};
