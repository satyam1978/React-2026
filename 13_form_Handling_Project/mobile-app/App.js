import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, BackHandler, SafeAreaView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { WebView } from 'react-native-webview';

const WEBSITE_URL = process.env.EXPO_PUBLIC_WEBSITE_URL || 'https://drypad.site.je';

export default function App() {
  const webView = useRef(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [canGoBack, setCanGoBack] = useState(false);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (canGoBack && webView.current) {
        webView.current.goBack();
        return true;
      }
      return false;
    });
    return () => subscription.remove();
  }, [canGoBack]);

  const retry = () => {
    setFailed(false);
    setLoading(true);
    webView.current?.reload();
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor="#0e1018" />
      <WebView
        ref={webView}
        source={{ uri: WEBSITE_URL }}
        style={styles.webview}
        javaScriptEnabled
        domStorageEnabled
        sharedCookiesEnabled
        thirdPartyCookiesEnabled
        allowsBackForwardNavigationGestures
        pullToRefreshEnabled
        setSupportMultipleWindows={false}
        onLoadStart={() => {
          setFailed(false);
          setLoading(true);
        }}
        onLoadEnd={() => setLoading(false)}
        onNavigationStateChange={(state) => setCanGoBack(state.canGoBack)}
        onError={() => {
          setLoading(false);
          setFailed(true);
        }}
        onHttpError={(event) => {
          if (event.nativeEvent.isForMainFrame && event.nativeEvent.statusCode >= 400) {
            setLoading(false);
            setFailed(true);
          }
        }}
        onRenderProcessGone={() => {
          setFailed(true);
          setLoading(false);
        }}
        onContentProcessDidTerminate={() => {
          setFailed(true);
          setLoading(false);
        }}
      />
      {loading && !failed && (
        <View style={styles.overlay}>
          <ActivityIndicator size="large" color="#66aaff" />
          <Text style={styles.loadingText}>Loading DryPad…</Text>
        </View>
      )}
      {failed && (
        <View style={styles.error}>
          <Text style={styles.title}>Can’t open DryPad</Text>
          <Text style={styles.message}>
            Check that the website server is running and your phone is on the same Wi‑Fi network.
          </Text>
          <TouchableOpacity onPress={retry} style={styles.retry}>
            <Text style={styles.retryText}>Try again</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0e1018' },
  webview: { flex: 1, backgroundColor: '#0e1018' },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0e1018',
  },
  loadingText: { color: '#a0a8b8', fontSize: 14, marginTop: 12 },
  error: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0e1018',
    padding: 28,
  },
  title: { color: '#f4f2eb', fontSize: 22, fontWeight: '700', marginBottom: 8 },
  message: { color: '#a0a8b8', fontSize: 14, lineHeight: 21, textAlign: 'center' },
  retry: {
    marginTop: 20,
    borderRadius: 12,
    backgroundColor: '#66aaff',
    paddingHorizontal: 22,
    paddingVertical: 12,
  },
  retryText: { color: '#0e1018', fontWeight: '700' },
});
