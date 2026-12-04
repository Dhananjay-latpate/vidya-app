import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, BackHandler, Platform, StatusBar, View } from "react-native";
import { WebView } from "react-native-webview";
import Constants from "expo-constants";

const devWebUrl =
  process.env.EXPO_PUBLIC_DEV_WEB_URL || "http://localhost:3000";

const productionWebUrl = (
  Constants.expoConfig?.extra?.defaultServerUrl ||
  process.env.EXPO_PUBLIC_DEFAULT_SERVER_URL ||
  "https://vidya-production-93473c3d.up.railway.app"
).replace(/\/$/, "");

/**
 * Release builds load the hosted SPA over HTTPS. Android WebView often fails to
 * run the embedded file:// CRA bundle (CSS loads → blank peach screen, no JS UI).
 */
function getReleaseWebUri() {
  const useBundled =
    String(process.env.EXPO_PUBLIC_USE_BUNDLED_WEB || "").toLowerCase() ===
    "true";
  if (useBundled && Platform.OS === "android") {
    return "file:///android_asset/web/index.html";
  }
  return productionWebUrl;
}

function buildWebSource(uri) {
  if (uri.startsWith("file:///android_asset/")) {
    return {
      uri,
      baseUrl: "file:///android_asset/web/",
    };
  }
  return { uri };
}

export default function App() {
  const webViewRef = useRef(null);
  const canGoBackRef = useRef(false);
  const reloadAttemptsRef = useRef(0);

  const [webSource, setWebSource] = useState(null);

  useEffect(() => {
    if (__DEV__) {
      setWebSource(buildWebSource(devWebUrl));
      return;
    }
    setWebSource(buildWebSource(getReleaseWebUri()));
  }, []);

  const reloadHostedApp = useCallback(() => {
    if (reloadAttemptsRef.current >= 2) return;
    reloadAttemptsRef.current += 1;
    setWebSource(buildWebSource(productionWebUrl));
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

  if (!webSource) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <>
      <StatusBar barStyle="light-content" />
      <WebView
        ref={webViewRef}
        source={webSource}
        style={{ flex: 1, backgroundColor: "#f8edeb" }}
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        allowsFullscreenVideo
        domStorageEnabled
        javaScriptEnabled
        thirdPartyCookiesEnabled
        sharedCookiesEnabled
        originWhitelist={["*"]}
        allowFileAccess
        allowUniversalAccessFromFileURLs
        allowFileAccessFromFileURLs
        mixedContentMode="always"
        setSupportMultipleWindows={false}
        onNavigationStateChange={(nav) => {
          canGoBackRef.current = nav.canGoBack;
        }}
        onError={reloadHostedApp}
        onHttpError={reloadHostedApp}
        onContentProcessDidTerminate={reloadHostedApp}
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
        injectedJavaScriptBeforeContentLoaded={`
          window.isExpoNativeShell = true;
          true;
        `}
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