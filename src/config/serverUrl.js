import { Preferences } from "../platform/preferences.js";

export const CACHE_KEY_IP = "IP";

const trimTrailingSlash = (url) => url.replace(/\/$/, "");

/**
 * Railway production API. Override: REACT_APP_DEFAULT_SERVER_URL or EXPO_PUBLIC_DEFAULT_SERVER_URL.
 */
export const DEFAULT_SERVER_URL = trimTrailingSlash(
  (
    process.env.REACT_APP_DEFAULT_SERVER_URL ||
    process.env.REACT_APP_FIXED_SERVER_URL ||
    process.env.EXPO_PUBLIC_DEFAULT_SERVER_URL ||
    ""
  ).trim() || "https://vidya-production-93473c3d.up.railway.app",
);

export const getStoredServerUrl = async () => {
  try {
    const { value } = await Preferences.get({ key: CACHE_KEY_IP });
    return value?.trim() ? trimTrailingSlash(value.trim()) : null;
  } catch {
    return null;
  }
};

/** Active API base: saved preference, else build default. */
export const getConfiguredServerUrl = async () => {
  const stored = await getStoredServerUrl();
  if (stored) return stored;
  return DEFAULT_SERVER_URL || null;
};

export const persistServerUrl = async (url) => {
  const normalized = trimTrailingSlash(url.trim());
  await Preferences.set({ key: CACHE_KEY_IP, value: normalized });
  localStorage.setItem(
    CACHE_KEY_IP,
    JSON.stringify({
      value: normalized,
      timestamp: Date.now(),
    }),
  );
  return normalized;
};

/** First launch only: seed preferences when nothing is saved yet. */
export const ensureDefaultServerUrlIfEmpty = async () => {
  const stored = await getStoredServerUrl();
  if (stored) return stored;
  if (!DEFAULT_SERVER_URL) return null;
  await persistServerUrl(DEFAULT_SERVER_URL);
  return DEFAULT_SERVER_URL;
};

export const resetServerUrlToDefault = async () => {
  if (!DEFAULT_SERVER_URL) return null;
  await persistServerUrl(DEFAULT_SERVER_URL);
  return DEFAULT_SERVER_URL;
};