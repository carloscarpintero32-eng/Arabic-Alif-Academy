import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.alifacademy.alifacademyapp',
  appName: 'Alif Academy',
  webDir: 'dist',
  backgroundColor: '#F7F0E5',
  ios: {
    backgroundColor: '#F7F0E5',
    contentInset: 'never',
  },
  plugins: {
    StatusBar: {
      overlaysWebView: true,
      style: 'LIGHT',
    },
  },
};

export default config;
