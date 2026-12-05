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

  // Firebase Authentication (free "Spark" plan). Step-by-step setup: docs/SIGN-IN-SETUP.md.
  // Paste the Web app config here (it is public by design; Firebase protects accounts with
  // the "Authorized domains" list, so add rivoshield.com there).
  // While apiKey is empty, accounts are stored only on the visitor's device (local mode)
  // and the social buttons stay hidden.
  firebase: {
    apiKey: 'AIzaSyBCIcevPhD7oU5qPKxLNqgHaLjvxGkjzs8',
    authDomain: 'rivoshield.firebaseapp.com',
    projectId: 'rivoshield',
    appId: '1:84022256427:web:289be916da0bce2f6f5b6e',
  },
  // Social sign-in buttons, in display order. Turn each one on in Firebase first
  // (Authentication > Sign-in method), otherwise its button shows "not turned on yet".
  // 'google' and 'microsoft' and 'facebook' are free. 'apple' needs a paid Apple Developer
  // account (99 USD / year), so it is left out.
  authProviders: ['google', 'facebook'], // add 'microsoft' once it is set up in Firebase (docs/SIGN-IN-SETUP.md),
  // "Email me a sign-in link" (passwordless). Turn on "Email link" under Email/Password in Firebase.
  authEmailLink: true,
};
