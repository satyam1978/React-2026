# DryPad Mobile

This Expo app displays the existing DryPad React website in a native WebView. That lets the phone use the same routes, components, styling, and website workflows instead of maintaining a second interface that can drift from the site. The WebView package is supported by Expo Go.

## Run on a phone

1. Keep the phone and computer on the same Wi-Fi network.
2. In the repository root, start the website with npm run dev -- --host 0.0.0.0.
3. Set EXPO_PUBLIC_WEBSITE_URL in this folder .env to http://<computer-wifi-ipv4>:5173. For the current network, that is http://192.168.31.173:5173.
4. In mobile-app, run npm start -- --lan and open the Expo project in Expo Go.

The website server and Expo Metro server both need to stay running while you use the app. The website API URL is configured by the repository root .env as VITE_API_URL.
