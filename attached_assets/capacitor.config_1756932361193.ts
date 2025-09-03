import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.undershep',
  appName: 'UnderShep',
  webDir: 'dist/public',
  // If you prefer loading the live site instead of bundled assets, comment webDir above
  // and uncomment the server block below, then point to your HTTPS production URL:
  // server: {
  //   url: 'https://your-production-domain.com',
  //   cleartext: false
  // },
  ios: {
    contentInset: 'always'
  },
  android: {
    allowMixedContent: false
  }
};

export default config;
