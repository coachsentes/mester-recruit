# Mester Recruit — Simple Setup Checklist

Written for someone using **iPhone, GitHub, and Firebase for the first time.**
Follow these in order. You do not need to understand the code. Take your time —
each step is small. Total time: about 30–45 minutes.

> Tip: do steps 1–6 on a computer (it's easier than a phone). Step 9 is on your iPhone.

---

## 1. Which file to download

Download **`mester-recruit.zip`** (the file shared with this project).

After it downloads, **double-click it to unzip**. You'll get a folder called
`mester-recruit`. That folder is your whole app.

> Ignore the file named `MesterRecruit-Preview.jsx`. That's only for previewing
> in chat — it is **not** used for the real app.

---

## 2. What should appear in GitHub after upload

1. Go to <https://github.com> and sign in (create a free account if needed).
2. Click the **+** in the top-right → **New repository**.
3. Name it `mester-recruit`. Leave it **Public**. Click **Create repository**.
4. On the next page click **uploading an existing file**.
5. Open your unzipped `mester-recruit` folder, select **everything inside it**,
   and drag it into the browser. **Important:** upload the *contents* of the
   folder, not the folder itself.

When you're done, the **top level of your repository** should show these items:

```
.github/          ← folder (deployment robot)
public/           ← folder (icons, logo, splash)
scripts/          ← folder (setup helpers)
src/              ← folder (the app)
.gitignore
README.md
SETUP-CHECKLIST.md
firebase.json
firestore.indexes.json
firestore.rules
index.html
package.json
vite.config.js
```

If you instead see a single `mester-recruit` folder and nothing else, you
uploaded the wrong level — delete it and re-upload the *contents*.

6. Scroll down, click **Commit changes**.

---

## 3. Where to paste your Firebase config

1. Go to <https://console.firebase.google.com> → **Add project** → name it
   `Mester Recruit` → finish the wizard (you can turn Analytics off).
2. In the left menu click the **gear icon → Project settings**.
3. Scroll to **Your apps**, click the **`</>` (Web)** icon, nickname it
   `Mester Recruit`, click **Register app**.
4. Firebase shows a block of text that looks like `const firebaseConfig = { ... }`.
   **Copy the whole `{ ... }` part.**
5. Back in GitHub, open **`src/lib/firebase.js`**, click the **pencil** to edit,
   and replace the placeholder values (the lines with `YOUR_API_KEY`, etc.) with
   your real values. Keep the quotes and commas. Click **Commit changes**.

> Until you do this, the app runs in "demo mode" (great for trying it out, but
> data is only on your own device). After pasting real values, it uses the
> shared Firestore database.

---

## 4. What to change in `vite.config.js`

In GitHub open **`vite.config.js`**, click the pencil, and find this line:

```js
base: "/mester-recruit/",
```

Make sure the name between the slashes **exactly matches your repository name**.
If you named your repo `mester-recruit`, leave it as is. Commit changes.

---

## 5. What to change in `package.json`

Open **`package.json`**, click the pencil, find the line:

```json
"homepage": "https://YOUR_GITHUB_USERNAME.github.io/mester-recruit",
```

Replace `YOUR_GITHUB_USERNAME` with your actual GitHub username. Commit changes.

---

## 6. Turn on GitHub Pages (with GitHub Actions)

1. In your repository click **Settings** (top bar).
2. In the left menu click **Pages**.
3. Under **Build and deployment → Source**, choose **GitHub Actions**.
4. That's it. GitHub will now build and publish the app automatically every time
   you change a file. The first build takes 1–2 minutes.
5. Go to the **Actions** tab to watch it. When the green check appears, your app
   is live. Settings → Pages shows the live web address (it looks like
   `https://yourname.github.io/mester-recruit/`).

> One more Firebase step so login works on that web address: in Firebase Console
> → **Authentication → Settings → Authorized domains → Add domain**, and add
> `yourname.github.io`.

---

## 7. Create Scotti and Jason as Owners

First turn on email login:

1. Firebase Console → **Authentication → Get started**.
2. **Sign-in method → Email/Password → Enable → Save.**
3. **Users tab → Add user**, create these two (pick any passwords you'll share
   with them):
   - **coachsentes@gmail.com**  (Scotti Sentes)
   - **jason@mesterroofing.com**  (Jason Mester)
4. For each user Firebase shows a **User UID** (a long code). Copy both.

Now mark them as Owners. The easy, no-code way:

1. Firebase Console → **Firestore Database → Create database** (Production mode).
2. Click **Start collection**, name it `users`.
3. Add a document. For **Document ID**, paste **Scotti's UID**. Add these fields
   (all type *string* unless noted):
   - `uid` = Scotti's UID
   - `name` = `Scotti Sentes`
   - `email` = `coachsentes@gmail.com`
   - `role` = `owner`
   - `status` = `approved`
4. Save. Repeat for Jason using **jason@mesterroofing.com** and his UID.

> Owners are permanent and protected: once set this way, **no one inside the app
> can disable them, change their role, or create another Owner.** New people who
> sign up always start as *Pending* and need an Owner or Admin to approve them.

(There's also a script, `scripts/seedFirestore.mjs`, that does this plus loads
sample data — see the main README if you're comfortable running a command.)

Finally, publish the security rules so the database is protected:

- The file `firestore.rules` in your repo already contains the correct rules.
  In Firebase Console → **Firestore → Rules**, paste the contents of that file
  and click **Publish**. (Or use the `firebase deploy` command from the README.)

---

## 8. Test that the shared database is working

1. Open your live app web address. Sign in as **jason@mesterroofing.com**.
2. Tap the **+** button and add a test recruit (any name + phone).
3. On a **second device** (or a private/incognito browser window), open the same
   address and sign in as **coachsentes@gmail.com**.
4. The test recruit you just added should appear for Scotti **within a second,
   without refreshing.** Change the recruit's status on one device and watch it
   update on the other.

If both people see the same data live, the shared database is working. ✅

> If the recruit only shows on one device, you're still in demo mode — re-check
> that you pasted the real Firebase config in step 3.

---

## 9. Add the app to an iPhone home screen

1. On the iPhone, open **Safari** (must be Safari, not Chrome).
2. Go to your live app address (`https://yourname.github.io/mester-recruit/`).
3. Tap the **Share** button (the square with an up-arrow at the bottom).
4. Scroll down and tap **Add to Home Screen**.
5. Tap **Add** in the top-right.

The Mester Roofing icon now sits on the home screen. Tapping it opens the app
full-screen with its own splash screen — just like a normal app. Do the same on
Scotti's and Jason's phones.

---

## You're done

- Owners: Scotti (coachsentes@gmail.com) and Jason (jason@mesterroofing.com) —
  permanent and protected.
- Everyone else signs up and waits for approval.
- All data is shared live through Firestore.

If something doesn't work, the most common fix is re-checking step 3 (Firebase
config) and the step-7 Authorized domain.
