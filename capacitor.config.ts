import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.boardscore.companion',
  appName: 'BoardScore',
  webDir: 'dist',
  android: {
    backgroundColor: '#25170e',
    allowMixedContent: false,
  },
  server: {
    androidScheme: 'https',
  },
};

export default config;
