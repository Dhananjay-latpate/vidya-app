import { useCallback, useEffect, useRef } from "react";
import { BackHandler, Platform, StatusBar } from "react-native";
import { WebView, type WebViewNavigation } from "react-native-webview";
import Constants from "expo-constants";
import * as FileSystem from "expo-file-system";

const devWebUrl =
  process.env.EXPO_PUBLIC_DEV_WEB_URL || "http://localhost:3000";

const bundledWebIndex = `${FileSystem.bundleDirectory}web/index.html`;

export default function App() {
  const webViewRef = useRef<WebView>(null);
  const canGoBackRef = useRef(false);

  const webSource = __DEV__
    ? { uri: devWebUrl }
    : { uri: bundledWebIndex };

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
        onNavigationStateChange={(nav: WebViewNavigation) => {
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