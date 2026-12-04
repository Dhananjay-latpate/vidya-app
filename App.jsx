import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, BackHandler, Platform, StatusBar, View } from "react-native";
import { WebView } from "react-native-webview";
import Constants from "expo-constants";
import * as FileSystem from "expo-file-system";

const devWebUrl =
  process.env.EXPO_PUBLIC_DEV_WEB_URL || "http://localhost:3000";

const bundledServerUrl =
  Constants.expoConfig?.extra?.defaultServerUrl ||
  "https://vidya-production-93473c3d.up.railway.app";

const ANDROID_BUNDLED_URI = "file:///android_asset/web/index.html";

function getIosBundledUri() {
  const base = FileSystem.bundleDirectory;
  if (!base) return null;
  const filePath = `${base}web/index.html`;
  return filePath.startsWith("file://") ? filePath : `file://${filePath}`;
}

function buildWebSource(uri, useAndroidBase) {
  if (Platform.OS === "android" && useAndroidBase && uri.startsWith("file:///android_asset/")) {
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
  const usingRemoteFallbackRef = useRef(false);

  const [webSource, setWebSource] = useState(null);

  useEffect(() => {
    if (__DEV__) {
      setWebSource(buildWebSource(devWebUrl, false));
      return;
    }
    if (Platform.OS === "android") {
      setWebSource(buildWebSource(ANDROID_BUNDLED_URI, true));
      return;
    }
    const iosUri = getIosBundledUri();
    setWebSource(
      buildWebSource(iosUri ?? bundledServerUrl, Boolean(iosUri)),
    );
  }, []);

  const switchToRemoteUi = useCallback(() => {
    if (usingRemoteFallbackRef.current) return;
    usingRemoteFallbackRef.current = true;
    setWebSource(buildWebSource(bundledServerUrl.replace(/\/$/, ""), false));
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
        style={{ flex: 1 }}
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        allowsFullscreenVideo
        domStorageEnabled
        javaScriptEnabled
        originWhitelist={["*"]}
        allowFileAccess
        allowUniversalAccessFromFileURLs
        allowFileAccessFromFileURLs
        mixedContentMode="always"
        onNavigationStateChange={(nav) => {
          canGoBackRef.current = nav.canGoBack;
        }}
        onError={() => {
          if (!__DEV__) switchToRemoteUi();
        }}
        onHttpError={() => {
          if (!__DEV__) switchToRemoteUi();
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