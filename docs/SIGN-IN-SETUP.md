# Sign-in setup (Firebase, free plan)

The Firebase project is set up and its keys are in `assets/js/config.js`. These steps explain how
to change it, or to redo it from scratch. If the keys are ever removed, accounts are saved on the
visitor's device only and the Google / Microsoft / Facebook buttons stay hidden.

Free on the Spark plan: email + password, email sign-in link, Google, Microsoft, Facebook.
Not used, because they are paid: Apple (Apple Developer account, 99 USD / year) and
SMS phone codes (Firebase "Blaze" billing).

## 1. Create the project (5 min)

1. Open https://console.firebase.google.com and sign in with the RIVOSHIELD Google account.
2. **Create a project** → name it `rivoshield` → Google Analytics: off → **Create**.
3. On the project home, click the **Web** icon `</>` → nickname `rivoshield-website`
   → do **not** tick Firebase Hosting → **Register app**.
4. Firebase shows a `firebaseConfig = { ... }` block. Copy the four values
   `apiKey`, `authDomain`, `projectId`, `appId` into `assets/js/config.js` → `firebase: { ... }`
   (or send them to Claude). These values are public by design; they are not passwords.

## 2. Allow the website address

Authentication → **Settings** → **Authorized domains** → **Add domain**:
`rivoshield.com` and `www.rivoshield.com`.

## 3. Turn on the sign-in methods

Authentication → **Get started** → **Sign-in method** → **Add new provider**:

| Method | What to do |
|---|---|
| **Email/Password** | Enable. Also enable **Email link (passwordless sign-in)**. Save. |
| **Google** | Enable, choose the support email, Save. Nothing else. |
| **Microsoft** | Needs a free Microsoft app: https://portal.azure.com → *App registrations* → *New registration* → name `RIVOSHIELD`, accounts: *Any organizational directory and personal Microsoft accounts*, Redirect URI (Web): the URL Firebase shows in the Microsoft dialog (`https://<project>.firebaseapp.com/__/auth/handler`). Then *Certificates & secrets* → *New client secret*. Paste the *Application (client) ID* and the secret *Value* into Firebase. Save. |
| **Facebook** | Needs a free Meta app: https://developers.facebook.com → *My Apps* → *Create app* → *Authenticate and request data from users with Facebook Login*. In *App settings → Basic* copy *App ID* and *App secret* into Firebase. In *Facebook Login → Settings* paste the OAuth redirect URI Firebase shows. In *App settings → Basic* set Privacy Policy URL `https://rivoshield.com/en/privacy.html` and User data deletion → *Data deletion instructions URL* `https://rivoshield.com/en/privacy.html#delete`, category *Business and pages*, app icon 1024×1024. Then switch the app to **Live**. Save. |

A method that is listed in `assets/js/config.js → authProviders` but not turned on in Firebase shows
"This sign-in method is not turned on yet" when clicked. To hide a button, remove it from
`authProviders`.

## 4. Emails in French / English / Arabic (optional)

Authentication → **Templates**: set the sender name to `RIVOSHIELD` and the reply-to address
to `contact@rivoshield.com`. The site already asks Firebase to send each email in the visitor's
language.

## 5. Publish

Run `node tools/build.mjs`, commit, push. Then test on https://rivoshield.com/en/account.html:
create an account, sign out, sign in with Google, try "Email me a sign-in link".
