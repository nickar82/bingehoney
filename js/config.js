// BingeHoney settings (TV series sister site of Flickhoney).
// You can paste your keys here, OR leave them empty and enter them in the
// site's Settings window (they are then saved in your browser only).
//
// TMDB key (free): https://www.themoviedb.org/settings/api
//   Either the short "API Key" or the long "API Read Access Token" works.
// OMDb key (free, optional): https://www.omdbapi.com/apikey.aspx
//   Adds IMDb, Rotten Tomatoes and Metacritic scores.
//
// NOTE: when the site is public on the internet, anyone can read keys put
// in this file. That is normal for TMDB/OMDb free keys, but you can move
// the calls to a small server later if you want to hide them.

window.BINGEHONEY_CONFIG = {
  TMDB_KEY: "b1cb0268943576c44f7f7c1c0d82c066",
  OMDB_KEY: "c755acd3",
  COUNTRY: "GR",      // where-to-watch country (two-letter code)
  LANGUAGE: "en-US",  // series text language, e.g. "el-GR" for Greek
  FLICKHONEY_URL: "https://flickhoney.com", // "Movies" link to the sister site

  // ---- Ads (Google AdSense) ----
  // Leave CLIENT empty until your AdSense account is approved. Until then the
  // ad spaces show a small "Go Pro" banner instead. Pro members never see ads.
  ADS: {
    CLIENT: "ca-pub-9998734808633197",            // e.g. "ca-pub-1234567890123456"
    SLOTS: {               // ad unit IDs from AdSense > Ads > By ad unit
      home: "2935668299",            // wide banner under Discover
      grid: "7310027575",            // in-feed ad between series posters
      movie: "7992553851",           // on each series page
      footer: "1040132693"           // above the footer
    }
  },

  // ---- BingeHoney Pro (Polar, polar.sh/dashboard/nickar82) ----
  PRO: {
    PRICE_MONTHLY: "$1.99",
    PRICE_YEARLY: "$19.90",          // 10 x 1.99 = 2 months free
    PRICE_LIFETIME: "$39.99",        // one payment, Pro forever (set "" to hide this plan)
    MONTHLY_URL: "https://buy.polar.sh/polar_cl_q9ETz0JYFvLvJSzlKuKbFpwbmys5A8ztGZSCn0jB51M",   // Polar checkout link, monthly plan
    YEARLY_URL: "https://buy.polar.sh/polar_cl_ocr15ShQRwefrVTOSukl6nBANsRpNkdChoGDT0Xi24D",    // Polar checkout link, yearly plan
    LIFETIME_URL: "https://buy.polar.sh/polar_cl_V8CY6PV6tG13DzlHH6WnWlDwDZbADVJV9fqqp1DIHcW",  // Polar checkout link, lifetime (one payment)
    // Where license keys are checked. Leave as is; if browsers block it,
    // deploy worker/license-proxy.js on Cloudflare and put its URL here.
    POLAR_ORG: "9bf6cf5f-1a7b-48a4-8483-a93c405ffc34",   // Polar organization ID
    POLAR_BENEFIT: "a8db6496-d875-441d-9de5-ed0d42885ff8"   // this site's "BingeHoney Pro key" benefit
  }
};

// ---- Sign in + sync across devices (Firebase, free plan is enough) ----
// BingeHoney has its OWN Firebase project, so its accounts are separate from the other sites.
// Leave apiKey empty and the Sign in button stays hidden. Setup steps: README → "Sign in".
window.HONEY_SITE = {
  OWNERS: ["3b2be53a9e6e30ea2503122f492b3c54ef5cd0a1285cd491bd7096efbeb0d52f"],   // site owner: Pro on every device once signed in (SHA-256 of "google.com:<Google account ID>")
  GA_ID: "G-CX9ME19LWC",                             // Google Analytics 4 measurement ID (G-XXXXXXXXXX); empty = off. Only loads after the visitor accepts.
  ID: "bingehoney",
  NAME: "BingeHoney",
  DB_KEY: "bingehoney.db.v1",            // what gets synced: lists, diary, ratings, settings
  LIC_KEY: "bingehoney.pro.v1",          // and Pro
  AUTH: {
    FIREBASE: {                      // Firebase console → Project settings → Your apps → Web app → config
      apiKey: "AIzaSyCuadqQVcQaWB2Hdt6F7rd4UyjsDKGvDes",
      authDomain: "bingehoney-61352.firebaseapp.com",
      projectId: "bingehoney-61352",
      appId: "1:418655210819:web:782d3c75ed124fb1d5f3f6"
    },
    PROVIDERS: ["google"]           // add "facebook", "microsoft", "apple", "github", "twitter" once switched on in Firebase
  },
  // Weekly newsletter (Brevo) for signed-in people who tick the box in their account window.
  // FORM_URL: Brevo → Contacts → Forms → this site's form → Share → the form's action URL (…sibforms.com/serve/…)
  // LIST_ID: the number of this site's Brevo list. Sending runs from .github/workflows/newsletter.yml (needs the BREVO_KEY secret).
  NEWS: {
    FORM_URL: "https://36685711.sibforms.com/serve/MUIFACf4K9E74s_XbIxf4tRdHsf8BOVThFz9d-J2x5AKEsqYcTa-EpJAb-gp1K0ySKSqvMVxSPSlrzfj7JG7T3GYbHFDU7sgUfvS-v7-9MJ8p8RwNceIb6X8Q3aagchDDUguF3eso49PgFGcjxxnijfcLSkmHu3tNcWSGT2otbveyZD_ht5yLhflq4gz5eycWx0aTd-YK6yGUnBOQA",
    LIST_ID: 4,
    SENDER_EMAIL: "news@bingehoney.com",
    SENDER_NAME: "BingeHoney",
    LABEL: "Email me the weekly BingeHoney newsletter"
  }
};
