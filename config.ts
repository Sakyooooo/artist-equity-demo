/**
 * Application Configuration
 */

// Google Apps Script Web App URL for logging events
// Priority: Environment variable > Hardcoded fallback
// Fix: Cast import.meta to any to avoid 'Property env does not exist' TypeScript error.
export const GAS_LOG_ENDPOINT = (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_GAS_LOG_ENDPOINT) 
  ? (import.meta as any).env.VITE_GAS_LOG_ENDPOINT 
  : "https://script.google.com/macros/s/AKfycby6WgRLFoF0mA8ovElRHv9BApkMSZ-NVxy9AIEcUaqVhunrljGTouJWqX9i3NULp2I0oA/exec";