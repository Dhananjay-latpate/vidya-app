/**
 * Capacitor Preferences-compatible API backed by localStorage (WebView / browser).
 */
export const Preferences = {
  async get({ key }) {
    try {
      if (typeof localStorage === "undefined") {
        return { value: null };
      }
      return { value: localStorage.getItem(key) };
    } catch (error) {
      console.error("Preferences.get failed:", error);
      return { value: null };
    }
  },
  async set({ key, value }) {
    localStorage.setItem(key, value);
  },
  async remove({ key }) {
    localStorage.removeItem(key);
  },
};