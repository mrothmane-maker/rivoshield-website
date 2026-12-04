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
  facebook: 'https://www.facebook.com/profile.php?id=61575867934991',

  // Hero background.
  // 1) If `heroVideo` points to a local mp4, it is used (heroVideoSmall on phones).
  //    The current montage (2 min 13 s, 18 different shots, no repeat) is cut from Mixkit
  //    stock footage (Mixkit Free License: free for commercial use, no attribution needed).
  // 2) Otherwise the YouTube video below plays muted in the background.
  heroVideo: '/assets/video/hero.mp4',
  heroVideoSmall: '/assets/video/hero-sm.mp4',
  heroPoster: '/assets/img/shots/hero-poster.jpg',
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
