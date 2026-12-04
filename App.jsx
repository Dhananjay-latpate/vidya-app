import { useCallback, useEffect, useMemo, useRef } from "react";
import { BackHandler, Platform, StatusBar } from "react-native";
import { WebView } from "react-native-webview";
import Constants from "expo-constants";
import * as FileSystem from "expo-file-system";

const devWebUrl =
  process.env.EXPO_PUBLIC_DEV_WEB_URL || "http://localhost:3000";

/** Production WebView entry (plugin copies CRA build into native assets). */
function getBundledWebIndexUri() {
  if (Platform.OS === "android") {
    return "file:///android_asset/web/index.html";
  }
  const base = FileSystem.bundleDirectory;
  if (!base) {
    return null;
  }
  const path = `${base}web/index.html`;
  return path.startsWith("file://") ? path : `file://${path}`;
}

export default function App() {
  const webViewRef = useRef(null);
  const canGoBackRef = useRef(false);

  const webSource = useMemo(() => {
    if (__DEV__) {
      return { uri: devWebUrl };
    }
    const uri = getBundledWebIndexUri();
    if (!uri) {
      console.error("[App] Bundled web index URI could not be resolved");
    }
    return { uri: uri ?? devWebUrl };
  }, []);

  const onAndroidBack = useCallback(() => {
    if (canGoBackRef.current && webViewRef.current) {
      webViewRef.current.goBack();
      return true;
    }
    webViewRef.current?.postMessage(JSON.stringify({ type: "back" }));
    return true;
  }, []);

  useEffect(() => {
    if (Platform.OS !== "android") return;
    const sub = BackHandler.addEventListener("hardwareBackPress", onAndroidBack);
    return () => sub.remove();
  }, [onAndroidBack]);

  return (
    <>
      <StatusBar barStyle="light-content" />
      <WebView
        ref={webViewRef}
        source={webSource}
        style={{ flex: 1 }}
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        allowsFullscreenVideo
        domStorageEnabled
        javaScriptEnabled
        originWhitelist={["*"]}
        allowFileAccess
        allowUniversalAccessFromFileURLs
        onNavigationStateChange={(nav) => {
          canGoBackRef.current = nav.canGoBack;
        }}
        onMessage={(event) => {
          try {
            const data = JSON.parse(event.nativeEvent.data);
            if (data.type === "exit" && Platform.OS === "android") {
              BackHandler.exitApp();
            }
          } catch {
            // ignore
          }
        }}
        injectedJavaScript={`
          (function() {
            var meta = document.querySelector('meta[name=viewport]');
            if (!meta) {
              meta = document.createElement('meta');
              meta.name = 'viewport';
              document.head.appendChild(meta);
            }
            meta.content = 'width=device-width, initial-scale=1, viewport-fit=cover';
            true;
          })();
        `}
        {...(Constants.expoConfig?.extra?.webViewProps || {})}
      />
    </>
  );
}