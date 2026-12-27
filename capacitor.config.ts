import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'org.nigeriadecides.voterchallenge',
  appName: 'Nigeria Decides',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;
