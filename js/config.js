/**
 * RIVOSHIELD site configuration.
 * Everything a non-developer may need to change lives here.
 */
export const CONFIG = {
  siteUrl: 'https://rivoshield.com',
  brand: 'RIVOSHIELD',

  // Business WhatsApp number: country code, no "+" and no spaces.
  whatsapp: '212625028762',
  whatsappDisplay: '+212 6 25 02 87 62',
  email: 'contact@rivoshield.com', // TODO-VERIFY
  city: 'Morocco',
  instagram: 'https://www.instagram.com/rivoshield', // TODO-VERIFY
  facebook: '',

  // Hero background.
  // 1) If `heroVideo` points to a local mp4 (made with tools/extract-shots.sh), it is used.
  // 2) Otherwise the YouTube video below plays muted in the background.
  heroVideo: '',              // e.g. '/assets/video/hero.mp4'
  heroPoster: '/assets/img/products/rack-8.jpg',
  youtubeId: 'VuXT27Czr2M',
  youtubeStart: 0,            // seconds: start on the off-road part of the clip

  // Google Search Console: choose "URL prefix" or "HTML tag" verification at
  // https://search.google.com/search-console, paste only the content="..." value here,
  // run `node tools/build.mjs`, push, then click Verify and submit /sitemap.xml.
  googleSiteVerification: 'Jko7jHNH2NzrWelwafM2PVej4ieFKuDXrk4AK9PLr8Y',
  bingSiteVerification: '',

  // Firebase Authentication (Google + email/password).
  // Create a project at https://console.firebase.google.com, add a Web app,
  // enable "Google" and "Email/Password" sign-in providers, then paste the config here.
  // While apiKey is empty, accounts are stored only on the visitor's device (local mode).
  firebase: {
    apiKey: '',
    authDomain: '',
    projectId: '',
    appId: '',
  },
};
