export const isNativePlatform = () =>
  typeof window !== "undefined" && Boolean(window.ReactNativeWebView);

export const exitApp = () => {
  if (window.ReactNativeWebView?.postMessage) {
    window.ReactNativeWebView.postMessage(JSON.stringify({ type: "exit" }));
  }
};

export const onBackButton = (handler) => {
  if (!isNativePlatform()) {
    return { remove: () => {} };
  }
  const listener = (event) => {
    try {
      const data = JSON.parse(event.data || "{}");
      if (data.type === "back") {
        handler();
      }
    } catch {
      // ignore
    }
  };
  window.addEventListener("message", listener);
  document.addEventListener("message", listener);
  return {
    remove: () => {
      window.removeEventListener("message", listener);
      document.removeEventListener("message", listener);
    },
  };
};