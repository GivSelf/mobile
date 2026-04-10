# GivSelf Mobile

Expo (React Native) mobile app for iOS and Android.

<p align="center">
  <img src="https://givself.github.io/images/dashboard-mobile.png" alt="Dashboard" width="250">
  <img src="https://givself.github.io/images/analytics-mobile.png" alt="Analytics" width="250">
</p>

## Features

- **Dashboard** — Status banner, SOC gauge, power bars, boost controls, energy summary
- **Analytics** — Victory Native bar charts with solar forecast line, date navigation, perspective filters
- **Schedules** — Battery mode selector, 10 charge/discharge slots, SOC limits
- **Settings** — Configurable server URL, system info, Solcast credentials, theme picker
- **Theme** — System/Light/Dark with per-screen dynamic colors

## Setup

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go on your phone. Configure the server URL in Settings to point at your GivSelf server (e.g. `http://192.168.1.100:3032`).

## Configuration

The only setting needed is the **server URL**, configured in the app's Settings screen. No environment variables or build-time configuration required.

The app connects to the same REST API and WebSocket as the web dashboard.

## Building for App Stores

```bash
# Install EAS CLI
npm install -g eas-cli

# Build for both platforms
eas build --platform all

# Submit to stores
eas submit --platform ios
eas submit --platform android
```

Requires an Apple Developer ($99/year) and/or Google Play Developer ($25 one-time) account.

## License

MIT
