// src/lib/notifications.js
"use client";

import toast from "react-hot-toast";

/**
 * Show a success message.
 */
export function showSuccess(message, options = {}) {
  toast.success(message, options);
}

/**
 * Show an info/neutral message.
 */
export function showInfo(message, options = {}) {
  toast(message, options);
}

/**
 * Main error handler: convert any error object into a user-friendly toast.
 * You will call this everywhere: showError(error, contextMessage?)
 */
export function showError(error, contextMessage = null, options = {}) {
  const msg = buildErrorMessage(error, contextMessage);
  toast.error(msg, options);
}

/**
 * Build a human-readable error message based on error shape.
 * Customize this function to match your API / project.
 */
function buildErrorMessage(error, contextMessage) {
  // If you pass a plain string, just use it.
  if (typeof error === "string") {
    return error;
  }

  // Axios / fetch error with response from backend
  const status = error?.response?.status;
  const data = error?.response?.data;

  // Backend message if available
  const backendMessage =
    data?.message ||
    data?.error ||
    data?.detail ||
    data?.errors?.[0]?.message ||
    null;

  // Common status-based messages
  if (status === 401 || status === 403) {
    return (
      contextMessage ||
      "You are not authorized to perform this action. Please check your login and permissions."
    );
  }

  if (status === 404) {
    return (
      contextMessage ||
      "The requested resource was not found. Please check if it still exists or refresh the page."
    );
  }

  if (status === 400) {
    // Bad request – often validation or user input issue
    if (backendMessage) {
      return backendMessage;
    }
    return (
      contextMessage ||
      "There seems to be an issue with the data you submitted. Please check and try again."
    );
  }

  if (status >= 500 && status < 600) {
    return (
      contextMessage ||
      "The server encountered an error. Please try again later or contact the VSM admin team."
    );
  }

  // Network error (no response)
  if (error?.message === "Network Error" || error?.code === "ECONNABORTED") {
    return (
      contextMessage ||
      "Unable to connect to the server. Please check your internet connection and try again."
    );
  }

  // Fallback: use backend message if there is one
  if (backendMessage) {
    return backendMessage;
  }

  // Final generic fallback
  return (
    contextMessage ||
    "Something went wrong. Please try again, and contact the VSM admin team if the issue persists."
  );
}