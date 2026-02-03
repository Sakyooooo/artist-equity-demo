
import { GAS_LOG_ENDPOINT } from '../config';

const STORAGE_KEY_USER = "aequity_user_id";

/**
 * Retrieves or generates a persistent anonymous user ID
 */
const getUserId = (): string => {
  let userId = localStorage.getItem(STORAGE_KEY_USER);
  if (!userId) {
    userId = 'u_' + Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
    localStorage.setItem(STORAGE_KEY_USER, userId);
  }
  return userId;
};

/**
 * Initializes tracking (generates ID on first run)
 */
export const initTracking = () => {
  getUserId();
};

/**
 * Main tracking function
 * 1. Logs to console
 * 2. POSTs to Google Apps Script endpoint if configured
 */
export const track = (event: string, data: any = {}) => {
  // Always console.log for debugging
  console.log(`[TRACK] ${event}`, data);

  if (!GAS_LOG_ENDPOINT) return;

  const userId = getUserId();
  const payload = {
    event,
    data,
    ts: Date.now(),
    userId
  };

  // Perform a simple fire-and-forget POST request
  fetch(GAS_LOG_ENDPOINT, {
    method: 'POST',
    mode: 'no-cors', // Use no-cors for GAS to avoid complex pre-flight issues
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  }).catch(error => {
    // Simple error handling as per requirement
    console.warn("log failed", error);
  });
};
