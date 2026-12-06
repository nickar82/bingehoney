# BingeHoney

TV series wiki, sister site of [Flickhoney](https://flickhoney.com): every series with seasons and episodes,
ratings (TMDB, IMDb, Rotten Tomatoes, Metacritic, Trakt), trailers, cast & crew with bios, soundtrack with previews,
pictures, reviews, where to watch, watchlists (To watch / Watching / Finished), likes, custom lists and stats.
A Nickar Electronic Games '82 project. Same design and code base as Flickhoney.

All settings are in `js/config.js`. User data stays in the browser (`bingehoney.db.v1`, `bingehoney.pro.v1`).

## What's different from Flickhoney
- **Seasons & episodes** on every series page: season tabs, episode list with stills, air dates, runtime, ratings.
- **Episode tracking (Pro)**: tick episodes, "up to here", mark a whole season. Ticking moves a series to
  *Watching*; finishing every episode of an ended series moves it to *Finished*.
- **Up next (Pro)** tab replaces Franchises: progress per series, next episode, and new episode air dates.
- Status filter (still running / ended / cancelled), episode-length filter, "Time to binge it all".
- Stats and Wrapped count episodes and hours of TV, biggest binge, top channels.
- Import from IMDb (series rows only) or any CSV with a `Title` column. (Letterboxd has no TV.)

## Hosting (GitHub Pages)
1. Repo **Settings > Pages**: Source "Deploy from a branch", branch `main`, folder `/ (root)`.
2. Custom domain: add a `CNAME` file with the domain (e.g. `series.nickar82.com` or `bingehoney.com`),
   and at Porkbun add a CNAME record pointing that name to `nickar82.github.io`.

## Ads (Google AdSense)
Same as Flickhoney: put your `ca-pub-...` ID in `ADS.CLIENT`, create ad units `home`, `grid`, `movie`
(series page), `footer`, add `ads.txt`, and turn on the EU consent message.
Until `ADS.CLIENT` is set, the ad spaces show a "Go Pro" banner. Pro members see no ads.

## Pro ($1.99/month, $19.90/year, $39.99 lifetime) with Polar
Payments, EU VAT and license keys are handled by Polar (polar.sh/dashboard/nickar82).
Each site has its own "<Site> Pro key" benefit (license keys, max 5 devices) and three products
(Monthly, Yearly, Lifetime) with checkout links. `PRO` in `js/config.js` holds the three checkout
links, the Polar organization ID and this site's benefit ID. Keys are checked in the browser with
Polar's public customer-portal API, so no server or secret is needed. After paying, buyers come back
to `/?pro=thanks` and paste the key from their receipt email.

## Credits
Data and images: TMDB (this product uses the TMDB API but is not endorsed or certified by TMDB),
streaming data: JustWatch, ratings: OMDb, soundtrack previews: Apple iTunes Search API.
Commercial use (ads, Pro) needs a TMDB commercial licence and a paid OMDb plan.

## Sign in (Google and social) with sync
Visitors can sign in to keep their BingeHoney lists, diary, ratings, settings and Pro on every browser and device.
BingeHoney uses its **own** Firebase project, so its accounts are independent of the other sites. Free Spark plan is enough.
The code is `js/account.js` (the same file on every site); the settings are `HONEY_SITE` in `js/config.js`.
Until `AUTH.FIREBASE.apiKey` is filled, the Sign in button doesn't show.

1. console.firebase.google.com → **Add project** (e.g. "BingeHoney"), Analytics off.
2. **Build → Authentication → Get started → Sign-in method**: turn on **Google** (public name "BingeHoney", your support email).
   Others (Facebook, Microsoft, Apple, GitHub, X) need an app at that company first; Firebase shows the steps for each.
3. **Authentication → Settings → Authorized domains**: add `bingehoney.com`, `www.bingehoney.com` and `nickar82.github.io`.
4. **Build → Firestore Database → Create database** (production mode, a European location), then **Rules**: paste
   `firestore.rules` from this repo and **Publish**.
5. **Project settings → Your apps → Web (</>)** → register "BingeHoney web" → copy `apiKey`, `authDomain`, `projectId`, `appId`
   into `AUTH.FIREBASE` in `js/config.js`. (These values are meant to be public; the rules keep each person's data private.)
6. Add more providers to `AUTH.PROVIDERS` after switching them on in step 2.

How sync works: one private document per person (`users/<their id>`) holds this site's saved lists and Pro. When two devices
changed things, the changes are merged item by item. Signing out keeps the copy in that browser. "Delete account" removes
the account and the synced copy.

## SEO (Google)
- Home page: title, description, share picture (`assets/og.jpg`), structured data, `robots.txt` and `sitemap.xml`.
- `tools/seo-build.mjs` builds one real page per popular title (about 1,000) under `/series/`,
  each with its own title, description, picture and structured data, which then opens the normal app on that title.
- `.github/workflows/seo.yml` runs it every Monday (or: repo → Actions → "SEO pages" → Run workflow) and updates `sitemap.xml`.
- Submit `sitemap.xml` in Google Search Console and Bing Webmaster Tools.
