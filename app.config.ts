import { ExpoConfig, ConfigContext } from 'expo/config';

const EXPO_PUBLIC_ENV = 'development';
const EXPO_PUBLIC_BUNDLE_ID = '<your-app-package-name-here>';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'Test Background Task',
  slug: 'tbt',
  version: '0.1.0',
  platforms: ['ios', 'android'],
  scheme: EXPO_PUBLIC_BUNDLE_ID,
  ios: {
    supportsTablet: false,
    bundleIdentifier: EXPO_PUBLIC_BUNDLE_ID,
  },
  android: {
    package: EXPO_PUBLIC_BUNDLE_ID,
    googleServicesFile: './google-services.json',
  },
  extra: {
    expoPublicEnv: EXPO_PUBLIC_ENV,
  },
  plugins: [
    'expo-router',
    [
      'expo-notifications',
      {
        enableBackgroundRemoteNotifications: true,
      },
    ],
  ],
});
