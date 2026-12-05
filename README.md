# BingeHoney

TV series wiki, sister site of [Flickhoney](https://films.nickar82.com): every series with seasons and episodes,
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

## Pro ($1.99/month, $19.90/year, $39.99 lifetime) with Lemon Squeezy
Same setup as Flickhoney (see its README). Two choices:
- **Separate product** "BingeHoney Pro": new checkout links in `PRO.*_URL`, its product ID in `PRO.PRODUCT_IDS`.
- **One Pro for both sites**: use the same checkout links and put the Flickhoney Pro product IDs in
  `PRO.PRODUCT_IDS` here too. The buyer pastes the same key on each site (each browser/site uses one activation,
  so set the activation limit high enough, e.g. 10).

If activating a key shows "Couldn't reach the license server", deploy `worker/license-proxy.js` on Cloudflare
(free; it already allows both domains) and set `PRO.LICENSE_API` to its URL.

## Credits
Data and images: TMDB (this product uses the TMDB API but is not endorsed or certified by TMDB),
streaming data: JustWatch, ratings: OMDb, soundtrack previews: Apple iTunes Search API.
Commercial use (ads, Pro) needs a TMDB commercial licence and a paid OMDb plan.
