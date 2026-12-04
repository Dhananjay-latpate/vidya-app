/** Apply safe-area CSS variables (iOS/Android WebView). */
export const SafeArea = {
  async getSafeAreaInsets() {
    const parse = (name) => {
      const v = getComputedStyle(document.documentElement)
        .getPropertyValue(name)
        .trim();
      return parseInt(v, 10) || 0;
    };
    return {
      insets: {
        top: parse("--ion-safe-area-top") || 0,
        right: parse("--ion-safe-area-right") || 0,
        bottom: parse("--ion-safe-area-bottom") || 0,
        left: parse("--ion-safe-area-left") || 0,
      },
    };
  },
};