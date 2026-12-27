import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'org.ibadanlife.voterchallenge',
  appName: 'Ibadan Life',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;
