# Naqshbandiya Sulook Diary

An Android app for saaliks of the Naqshbandiya silsila and their Shaikh.

**Saalik:** daily log (namaz, azkaar with tasbeeh counter, surahs, tilawat, muraqaba, kaifiyat, muhasaba), muraqaba timer with bell and voice for each sabaq, written reports for 1 week, 2 weeks or 1 month with an Urdu PDF, letters of ahwaal to the Shaikh, ta'aruf, and reminders.

**Shaikh:** dashboard of his saaliks with who needs attention, each saalik's ta'aruf, ahwaal (with replies), kaifiyat (with notes), reports and PDF, giving the next sabaq, ma'mulat counts and extra items, muraqaba plan, sifat for all 35 asbaaq, a message to all saaliks, and an invite code.

## Getting the app

Every push to `main` builds the app on GitHub. When the build finishes (about 10 minutes), open **Releases** on this repository's page, download the newest `.apk` on the Android phone and tap it to install. Android will ask once to allow installing from this source.

## One-time setup

1. **Signing password.** In this repository: Settings → Secrets and variables → Actions → New repository secret. Name: `KEYSTORE_PASSWORD`; value: the password you were given. Without it the app builds, but Google sign-in will not work.
2. **Security rules.** In the Firebase console: Databases & Storage → Firestore → Rules. Replace everything with the contents of `firestore.rules` and click Publish.
3. **Make yourself the administrator (once).** Sign in to the app once. In Firestore → Data → `users`, open your own document, click **Add field**: name `admin`, type **boolean**, value **true**. After that, Shaikhs are made from inside the app: Profile → Admin: roles.
4. **Or make the Shaikh's account a Shaikh by hand.** The Shaikh installs the app and signs in once with his Google account. Then in Firestore → Data → `users`, open his document (find it by his email), change the field `role` from `saalik` to `shaikh`, and save. He closes and reopens the app, opens Settings and taps **Make a new code**.
5. **Saaliks link to the Shaikh.** Each saalik signs in, opens Profile, enters the Shaikh's 6-letter code and taps Link.

Keep `android/app/release.jks` and its password safe. Every future update of the app must be signed with the same key.

## For developers

```
npm install
npm run dev            # browser; add ?demo to try both roles without an account
npm run build && npx cap sync android
```

- `src/app.js` screens, `src/report.js` summaries and PDF, `src/native.js` phone features, `src/backend.js` Firebase and demo storage, `src/data.js` asbaaq, translations.
- Data: `users/{uid}` (profile and ta'aruf in `p`), `users/{uid}/days/{yyyy-mm-dd}`, `users/{uid}/ahwaal/{id}`, `users/{uid}/guide/main` and `users/{uid}/comments/{date}` (written by the Shaikh), `shaikhs/{uid}`, `codes/{code}`.
