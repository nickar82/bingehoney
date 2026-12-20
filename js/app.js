/* BingeHoney — live TV series wiki on TMDB data (sister site of Flickhoney) */
(() => {
"use strict";

/* ---------- settings ---------- */
const SKEY = "bingehoney.settings.v1", DBKEY = "bingehoney.db.v1", LKEY = "bingehoney.pro.v1";
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
const base = window.BINGEHONEY_CONFIG || {};
const cfg = Object.assign({ TMDB_KEY: "", OMDB_KEY: "", COUNTRY: "GR", LANGUAGE: "en-US", FLICKHONEY_URL: "https://flickhoney.com" }, base);
const saved = store.get(SKEY, {});
if (saved.COUNTRY) cfg.COUNTRY = saved.COUNTRY; // API keys come only from js/config.js

const COUNTRIES = { GR: "Greece", CY: "Cyprus", BG: "Bulgaria", US: "United States", GB: "United Kingdom", DE: "Germany", FR: "France", IT: "Italy", ES: "Spain", NL: "Netherlands", BE: "Belgium", AT: "Austria", SE: "Sweden", NO: "Norway", DK: "Denmark", FI: "Finland", PL: "Poland", RO: "Romania", PT: "Portugal", IE: "Ireland", TR: "Türkiye", CA: "Canada", AU: "Australia", BR: "Brazil", MX: "Mexico", JP: "Japan", IN: "India" };

/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const IMG = (p, size = "w342") => p ? `https://image.tmdb.org/t/p/${size}${p}` : "";
const year = d => (d || "").slice(0, 4);
const pad = n => String(n).padStart(2, "0");
const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const THIS_YEAR = new Date().getFullYear();
const rnd = n => Math.floor(Math.random() * n);
const fmtNum = n => Number(n || 0).toLocaleString("en-US");
const ICON = {
  up: '<svg class="i" viewBox="0 0 24 24"><path d="M2 21h4V9H2v12zm20-11a2 2 0 0 0-2-2h-6.3l1-4.6v-.3c0-.4-.2-.8-.4-1.1L13.2 1 6.6 7.6C6.2 8 6 8.5 6 9v10a2 2 0 0 0 2 2h9c.8 0 1.5-.5 1.8-1.2l3-7.1c.1-.2.2-.5.2-.7v-2z"/></svg>',
  down: '<svg class="i" viewBox="0 0 24 24" style="transform:rotate(180deg)"><path d="M2 21h4V9H2v12zm20-11a2 2 0 0 0-2-2h-6.3l1-4.6v-.3c0-.4-.2-.8-.4-1.1L13.2 1 6.6 7.6C6.2 8 6 8.5 6 9v10a2 2 0 0 0 2 2h9c.8 0 1.5-.5 1.8-1.2l3-7.1c.1-.2.2-.5.2-.7v-2z"/></svg>',
  to: '<svg class="i" viewBox="0 0 24 24"><path d="M17 3H7a2 2 0 0 0-2 2v16l7-3 7 3V5a2 2 0 0 0-2-2z"/></svg>',
  seen: '<svg class="i" viewBox="0 0 24 24"><path d="M12 4.5C7 4.5 2.7 7.6 1 12c1.7 4.4 6 7.5 11 7.5s9.3-3.1 11-7.5C21.3 7.6 17 4.5 12 4.5zM12 17a5 5 0 1 1 0-10 5 5 0 0 1 0 10zm0-8a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/></svg>',
  share: '<svg class="i" viewBox="0 0 24 24"><path d="M18 16a3 3 0 0 0-2.2 1l-7-4.1a3 3 0 0 0 0-1.8l7-4A3 3 0 1 0 15 5.1l-7 4.1a3 3 0 1 0 0 5.6l7 4.1A3 3 0 1 0 18 16z"/></svg>',
  list: '<svg class="i" viewBox="0 0 24 24"><path d="M3 6h12v2H3zm0 5h12v2H3zm0 5h8v2H3zm14-2v-3h2v3h3v2h-3v3h-2v-3h-3v-2z"/></svg>',
  lock: '<svg class="i" viewBox="0 0 24 24" style="width:14px;height:14px"><path d="M17 9V7A5 5 0 0 0 7 7v2H5v13h14V9zM9 7a3 3 0 0 1 6 0v2H9z"/></svg>',
  check: '<svg class="i" viewBox="0 0 24 24"><path d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z"/></svg>',
  stats: '<svg class="i" viewBox="0 0 24 24"><path d="M4 20h4V10H4zm6 0h4V4h-4zm6 0h4v-7h-4z"/></svg>',
  play: '<svg class="i" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>',
  pause: '<svg class="i" viewBox="0 0 24 24"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>',
  cal: '<svg class="i" viewBox="0 0 24 24"><path d="M7 2v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2V2h-2v2H9V2zM5 9h14v11H5z"/></svg>',
  user: '<svg class="i" viewBox="0 0 24 24"><path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm0 2c-5 0-9 2.5-9 5.5V22h18v-2.5c0-3-4-5.5-9-5.5z"/></svg>',
  film: '<svg class="i" viewBox="0 0 24 24"><path d="M4 3h16a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zm1 2v2h2V5zm12 0v2h2V5zM5 9v2h2V9zm12 0v2h2V9zM5 13v2h2v-2zm12 0v2h2v-2zM5 17v2h2v-2zm12 0v2h2v-2zM9 5v14h6V5z"/></svg>',
  gift: '<svg class="i" viewBox="0 0 24 24"><path d="M20 7h-2.2A3 3 0 0 0 12 3.5 3 3 0 0 0 6.2 7H4a1 1 0 0 0-1 1v3h8V7h2v4h8V8a1 1 0 0 0-1-1zM9 7a1 1 0 1 1 1-1v1zm5 0V6a1 1 0 1 1 1 1zM4 13v7a1 1 0 0 0 1 1h6v-8zm9 8h6a1 1 0 0 0 1-1v-7h-7z"/></svg>',
  star: '<svg class="i" viewBox="0 0 24 24" style="width:14px;height:14px"><path d="M12 17.3l6.2 3.7-1.6-7 5.4-4.7-7.2-.6L12 2 9.2 8.7 2 9.3l5.4 4.7-1.6 7z"/></svg>',
  on: '<svg class="i" viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-2 14.5v-9l6 4.5z"/></svg>',
  tv: '<svg class="i" viewBox="0 0 24 24"><path d="M21 6h-7.6l3.3-3.3-.7-.7L12 6 8 2l-.7.7L10.6 6H3a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h18a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2zm0 13H3V8h18z"/></svg>',
  bell: '<svg class="i" viewBox="0 0 24 24"><path d="M12 22a2 2 0 0 0 2-2h-4a2 2 0 0 0 2 2zm6-6V11c0-3.1-1.6-5.6-4.5-6.3V4a1.5 1.5 0 0 0-3 0v.7C7.6 5.4 6 7.9 6 11v5l-2 2v1h16v-1z"/></svg>'
};
const nm = m => m.name || m.title || m.t || "";               // a show's name from TMDB or our saved copy
const air = m => m.first_air_date || m.release_date || "";    // first air date
const SE = (s, e) => `S${pad(s)}E${pad(e)}`;
$$("[data-icon]").forEach(e => e.innerHTML = ICON[e.dataset.icon]);

let toastT;
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 1800); }

/* ---------- API ---------- */
const cache = new Map();
async function tmdb(path, params = {}) {
  const u = new URL("https://api.themoviedb.org/3" + path);
  const p = Object.assign({ language: cfg.LANGUAGE }, params);
  const bearer = cfg.TMDB_KEY.length > 50;
  if (!bearer) p.api_key = cfg.TMDB_KEY;
  for (const [k, v] of Object.entries(p)) if (v !== "" && v != null) u.searchParams.set(k, v);
  const key = u.toString();
  if (cache.has(key)) return cache.get(key);
  const pr = fetch(key, { headers: bearer ? { Authorization: "Bearer " + cfg.TMDB_KEY, accept: "application/json" } : { accept: "application/json" } })
    .then(r => { if (!r.ok) { const e = new Error("TMDB " + r.status); e.status = r.status; throw e; } return r.json(); });
  cache.set(key, pr);
  pr.catch(() => cache.delete(key));
  return pr;
}
async function omdb(imdbId) {
  if (!cfg.OMDB_KEY || !imdbId) return null;
  const k = "omdb:" + imdbId;
  if (!cache.has(k)) cache.set(k, fetch(`https://www.omdbapi.com/?apikey=${encodeURIComponent(cfg.OMDB_KEY)}&i=${encodeURIComponent(imdbId)}`).then(r => r.json()).catch(() => null));
  return cache.get(k);
}

/* ---------- my lists database (saved in this browser) ---------- */
// db.shows[id] = { id, t: name, p: poster, y: first-air year, r: TMDB score, g: genres, ert: episode minutes,
//   ne: episodes, ns: seasons, sts: status, c: top cast, d: creators, net: networks,
//   w: "to" | "on" (watching) | "seen" (finished), v: 1 / -1, my: diary, eps: { season: { episode: "YYYY-MM-DD" } } }
let db = store.get(DBKEY, { shows: {} });
if (!db.shows) db = { shows: {} };
if (!db.lists) db.lists = {};
const MOV = new Map(); // id -> saved info for shows seen on screen, so buttons can save it
const remember = m => {
  if (!m || !m.id) return;
  const g = m.genres ? m.genres.map(x => x.name) : m.genre_ids ? m.genre_ids.map(gName).filter(Boolean) : m.g;
  const ac = m.aggregate_credits || m.credits;
  const info = { t: m.name || m.t, p: m.poster_path ?? m.p, y: year(m.first_air_date) || m.y, r: m.vote_average ?? m.r, g,
    ert: (m.episode_run_time && m.episode_run_time.length ? Math.round(m.episode_run_time.reduce((a, b) => a + b, 0) / m.episode_run_time.length) : m.last_episode_to_air?.runtime) || m.ert,
    ne: m.number_of_episodes ?? m.ne, ns: m.number_of_seasons ?? m.ns, sts: m.status || m.sts,
    net: m.networks ? m.networks.slice(0, 2).map(x => x.name) : m.net,
    c: ac?.cast ? ac.cast.slice(0, 5).map(x => x.name) : m.c,
    d: m.created_by ? m.created_by.map(x => x.name) : m.d };
  const old = MOV.get(String(m.id)) || {};
  for (const k in info) if (info[k] === undefined || info[k] === null || (Array.isArray(info[k]) && !info[k].length && old[k])) delete info[k];
  MOV.set(String(m.id), Object.assign(old, info));
};
const inLists = id => Object.values(db.lists).some(l => l.ids.includes(String(id)));
const st = id => db.shows[id] || {};
const epCount = s => Object.values(s.eps || {}).reduce((a, x) => a + Object.keys(x).length, 0);
function setState(id, patch) {
  id = String(id);
  const info = MOV.get(id) || {};
  const cur = Object.assign({ id }, db.shows[id] || {}, info, patch, { at: Date.now() });
  if (cur.my && !Object.values(cur.my).some(v => v !== undefined && v !== "" && v !== 0)) delete cur.my;
  if (cur.eps) { for (const s in cur.eps) if (!Object.keys(cur.eps[s]).length) delete cur.eps[s]; if (!Object.keys(cur.eps).length) delete cur.eps; }
  if (!cur.v && !cur.w && !cur.own && !cur.my && !cur.eps && !inLists(id)) delete db.shows[id]; else db.shows[id] = cur;
  store.set(DBKEY, db);
  syncButtons(id); counts();
  if (!$("#home").hidden) renderList();
}
const WMSG = { to: ["Added to To watch", "Removed from To watch"], on: ["Marked as watching", "Removed from Watching"], seen: ["Marked as finished", "Unmarked as finished"] };
function act(id, a) {
  const s = st(id);
  if (a === "up" || a === "down") {
    const v = a === "up" ? 1 : -1, nv = s.v === v ? 0 : v;
    setState(id, { v: nv });
    toast(nv === 1 ? "Liked" : nv === -1 ? "Disliked" : "Rating removed");
  } else {
    const nw = s.w === a ? "" : a;
    setState(id, { w: nw });
    toast(WMSG[a][nw ? 0 : 1]);
    if (curMovie && String(curMovie.id) === String(id)) renderSeasons(curMovie);
  }
}
function pressed(id, a) { const s = st(id); return a === "up" ? s.v === 1 : a === "down" ? s.v === -1 : s.w === a; }
function syncButtons(id) {
  $$(`[data-act][data-id="${id}"]`).forEach(b => b.setAttribute("aria-pressed", pressed(id, b.dataset.act)));
  $$(`.card[data-mid="${id}"] .flag`).forEach(f => f.remove());
  const w = st(id).w;
  if (w) $$(`.card[data-mid="${id}"] .poster`).forEach(p => p.insertAdjacentHTML("beforeend", flag(w)));
}
const FLAG = { seen: "Finished", to: "To watch", on: "Watching" };
const flag = w => w ? `<span class="flag${w === "on" ? " onf" : ""}">${FLAG[w]}</span>` : "";
function counts() {
  const all = Object.values(db.shows);
  $("#toCount").textContent = all.filter(m => m.w === "to" || m.w === "on").length;
}

/* ---------- cards ---------- */
const LABEL = { up: "Like", down: "Dislike", to: "To watch", on: "Watching", seen: "Finished" };
function card(m, rmList) {
  remember(m);
  const id = m.id, t = nm(m), p = m.poster_path ?? m.p, y = year(air(m)) || m.y || "", r = m.vote_average ?? m.r;
  const btns = ["up", "down", "to", "on", "seen"].map(a => `<button class="vb ${a}" data-act="${a}" data-id="${id}" aria-pressed="${pressed(String(id), a)}" aria-label="${LABEL[a]}" title="${LABEL[a]}">${ICON[a]}</button>`).join("");
  return `<a class="card" href="#show/${id}" data-mid="${id}"><div class="poster">${p ? `<img src="${esc(IMG(p))}" alt="" loading="lazy">` : `<div class="noimg">${esc(t)}</div>`}${r ? `<span class="badge">${ICON.star}${Number(r).toFixed(1)}</span>` : ""}${flag(st(String(id)).w)}${ownOf(id) ? `<span class="ownf" title="${esc(ownLabel(ownOf(id)))}">${ICON.own}</span>` : ""}<div class="votes">${btns}</div>${rmList ? `<button class="rm" data-rm="${id}" data-list="${rmList}" aria-label="Remove from list" title="Remove from list">✕</button>` : ""}</div><h3>${esc(t)}</h3><span class="yr">${esc(y)}</span></a>`;
}
const skeletons = n => Array.from({ length: n }, () => `<div><div class="skel"></div></div>`).join("");
const errBox = e => `<div class="empty">${e && e.status === 401 ? "Couldn't load right now. Please try again in a few minutes." : "Couldn't load series. Check your internet connection and try again."}</div>`;

document.addEventListener("click", e => {
  const b = e.target.closest("[data-act]");
  if (b) { e.preventDefault(); e.stopPropagation(); act(b.dataset.id, b.dataset.act); }
}, true);

/* ---------- genres ---------- */
let GENRES = [];
const gName = id => (GENRES.find(g => g.id === id) || {}).name || "";

/* ---------- hero ---------- */
let heroTimer;
async function loadHero() {
  const rail = $("#heroRail");
  try {
    const d = await tmdb("/trending/tv/week");
    const list = d.results.filter(m => m.backdrop_path).slice(0, 8);
    list.forEach(remember);
    rail.innerHTML = list.map((m, i) => `<a class="slide" href="#show/${m.id}"><img src="${esc(IMG(m.backdrop_path, "w1280"))}" alt="" ${i ? 'loading="lazy"' : ""}><div class="in">${m.poster_path ? `<img src="${esc(IMG(m.poster_path))}" alt="">` : ""}<div><div class="rank">#${i + 1} trending this week</div><h1>${esc(m.name)}</h1><div class="facts"><span>${year(m.first_air_date)}</span><span>★ ${m.vote_average.toFixed(1)}</span><span>${esc(m.genre_ids.slice(0, 2).map(gName).join(", "))}</span></div><p>${esc(m.overview)}</p></div></div></a>`).join("");
  } catch (e) { rail.innerHTML = `<div class="slide"><div class="in"><div><h1>BingeHoney</h1><p>${e.status === 401 ? "Couldn't load series right now. Please try again in a few minutes." : "Couldn't load trending series."}</p></div></div></div>`; }
  const step = d => { const w = rail.clientWidth, i = Math.round(rail.scrollLeft / w), n = rail.children.length; rail.scrollTo({ left: ((i + d + n) % n) * w, behavior: "smooth" }); };
  $("#heroPrev").onclick = () => step(-1);
  $("#heroNext").onclick = () => step(1);
  rail.onkeydown = e => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); };
  clearInterval(heroTimer);
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    let paused = false;
    $(".hero").onmouseenter = () => paused = true; $(".hero").onmouseleave = () => paused = false;
    heroTimer = setInterval(() => { if (!paused && !$("#home").hidden && document.visibilityState === "visible") step(1); }, 8000);
  }
}

/* ---------- discover ---------- */
let spinSrc = "pop";
/* fake slot-machine spin: flicks through posters already on the page, slowing down, then lands on the pick */
function spinReel(box) {
  if (!box || matchMedia("(prefers-reduced-motion: reduce)").matches) return Promise.resolve();
  const srcs = [...new Set([...document.querySelectorAll("#grid .poster img, .row .poster img, .card .poster img")]
    .map(i => i.currentSrc || i.src).filter(s => s && !s.startsWith("data:")))].sort(() => Math.random() - .5).slice(0, 16);
  if (srcs.length < 4) return Promise.resolve();
  srcs.forEach(s => { new Image().src = s; });
  box.classList.remove("landed"); box.classList.add("spinning");
  box.innerHTML = `<div class="spinreel"><div class="poster"><img alt=""></div></div><div><p class="small" style="margin:0">Spinning…</p><h3 class="reel-t">?</h3><div class="reel-bar"><i></i></div></div>`;
  const img = box.querySelector(".spinreel img"), fr = img.parentElement, t = box.querySelector(".reel-t");
  return (async () => {
    let d = 55;
    for (let i = 0; i < srcs.length; i++) {
      img.src = srcs[i]; fr.classList.remove("tick"); void fr.offsetWidth; fr.classList.add("tick");
      t.textContent = "?".repeat(1 + (i % 3));
      await new Promise(r => setTimeout(r, d)); d = Math.min(d * 1.17, 340);
    }
    box.classList.remove("spinning"); box.classList.add("landed");
  })();
}
async function spin() {
  window.honeyTrack?.("spin");
  const box = $("#spin"), src = isPro() ? spinSrc : "pop";
  const reel = spinReel(box);
  const sel = `<label class="spinsrc">Pick from <select id="spinSrc"><option value="pop" ${src === "pop" ? "selected" : ""}>Popular series</option><option value="to" ${src === "to" ? "selected" : ""}>My To-watch list${isPro() ? "" : " (Pro)"}</option><option value="svc" ${src === "svc" ? "selected" : ""}>On my services${isPro() ? "" : " (Pro)"}</option></select></label>`;
  try {
    let m;
    if (src === "to") {
      const pool = Object.values(db.shows).filter(x => x.w === "to");
      if (!pool.length) throw { msg: "Your To-watch list is empty. Add series with the bookmark button first." };
      const r = pool[rnd(pool.length)];
      m = { id: +r.id, name: r.t, poster_path: r.p, first_air_date: r.y ? r.y + "-01-01" : "", vote_average: r.r || 0 };
    } else {
      const p = { sort_by: "popularity.desc", "vote_count.gte": src === "svc" ? 100 : 400, include_adult: false, without_genres: NOT_SERIES, page: 1 + rnd(src === "svc" ? 5 : 20) };
      if (src === "svc") {
        if (!myServices().length) throw { msg: "Choose your streaming services in ⚙ Settings first." };
        Object.assign(p, { with_watch_providers: myServices().join("|"), watch_region: cfg.COUNTRY, with_watch_monetization_types: "flatrate|free|ads" });
      }
      let d = await tmdb("/discover/tv", p);
      if (!d.results.length && p.page > 1) { p.page = 1; d = await tmdb("/discover/tv", p); }
      if (!d.results.length) throw { msg: "No series found on your services." };
      m = d.results[rnd(d.results.length)];
    }
    remember(m);
    await reel;
    box.innerHTML = `<a class="card" href="#show/${m.id}" data-mid="${m.id}"><div class="poster">${m.poster_path ? `<img src="${esc(IMG(m.poster_path))}" alt="">` : `<div class="noimg">${esc(m.name)}</div>`}</div></a><div><p class="small" style="margin:0">Your next binge</p><h3>${esc(m.name)}</h3><span class="mut">${year(m.first_air_date)}${m.vote_average ? ` · ★ ${m.vote_average.toFixed(1)}` : ""}</span><div class="acts"><button class="btn" id="spinAgain">Spin again</button><a class="btn ghost" href="#show/${m.id}">Open page</a><button class="btn ghost" data-act="to" data-id="${m.id}" aria-pressed="${pressed(String(m.id), "to")}">${ICON.to}To watch</button></div>${sel}</div>`;
  } catch (e) { await reel; box.innerHTML = `<div class="spin-empty">${e && e.msg ? `<p class="mut">${esc(e.msg)}</p>` : errBox(e)}${sel}<div class="acts"><button class="btn" id="spinAgain">Spin again</button></div></div>`; }
  const sl = $("#spinSrc"); if (sl) sl.onchange = () => { if (sl.value !== "pop" && !isPro()) { sl.value = "pop"; return openPro("Smart spin is part of BingeHoney Pro."); } spinSrc = sl.value; spin(); };
  const ag = $("#spinAgain"); if (ag) ag.onclick = spin;
}
// TMDB TV genres: 10759 Action & Adventure, 16 Animation, 35 Comedy, 80 Crime, 99 Documentary, 18 Drama, 10751 Family,
// 10762 Kids, 9648 Mystery, 10763 News, 10764 Reality, 10765 Sci-Fi & Fantasy, 10766 Soap, 10767 Talk, 10768 War & Politics, 37 Western
const NOT_SERIES = "10763,10767"; // keep news and talk shows out of picks and charts
const MOODS = [
  { n: "Feel-good comedy", g: "35" }, { n: "Binge-worthy crime", g: "80" }, { n: "Mind-bending", g: "10765,9648" },
  { n: "Big drama", g: "18" }, { n: "Epic worlds", g: "10765,10759" }, { n: "Animated", g: "16" }, { n: "True stories", g: "99" }, { n: "Reality TV", g: "10764" }
];
let mood = 0;
async function loadMood() {
  $("#moods").innerHTML = MOODS.map((m, i) => `<button class="chip" data-mood="${i}" aria-pressed="${i === mood}">${m.n}</button>`).join("");
  const row = $("#moodRow"); row.innerHTML = skeletons(6);
  try {
    const d = await tmdb("/discover/tv", { with_genres: MOODS[mood].g, without_genres: MOODS[mood].g === "10764" ? NOT_SERIES : NOT_SERIES + (MOODS[mood].g === "16" ? "" : ",16"), sort_by: "vote_average.desc", "vote_count.gte": MOODS[mood].g === "10764" ? 30 : 300, include_adult: false, page: 1 + rnd(3) });
    row.innerHTML = d.results.sort(() => Math.random() - .5).slice(0, 12).map(m => card(m)).join("");
    markServiceBadges(row);
  } catch (e) { row.innerHTML = errBox(e); }
}
$("#moods").onclick = e => { const b = e.target.closest("[data-mood]"); if (b) { mood = +b.dataset.mood; loadMood(); } };

async function loadGenreChips() {
  const box = $("#genreChips");
  box.innerHTML = GENRES.map(g => `<button class="chip" data-genre="${g.id}">${esc(g.name)}<b data-gc="${g.id}"></b></button>`).join("");
  GENRES.forEach(g => tmdb("/discover/tv", { with_genres: g.id, include_adult: false }).then(d => { const b = $(`[data-gc="${g.id}"]`); if (b) b.textContent = fmtNum(d.total_results); }).catch(() => {}));
}
$("#genreChips").onclick = e => { const b = e.target.closest("[data-genre]"); if (b) { $("#fGenre").value = b.dataset.genre; $("#q").value = ""; browse(true); $("#browse").scrollIntoView(); } };

/* ---------- browse ---------- */
const fDecade = $("#fDecade"), fYear = $("#fYear");
for (let d = Math.floor(THIS_YEAR / 10) * 10; d >= 1940; d -= 10) fDecade.insertAdjacentHTML("beforeend", `<option value="${d}">${d}s</option>`);
fDecade.onchange = () => {
  const d = +fDecade.value;
  $("#yearWrap").hidden = !d;
  if (d) {
    let o = `<option value="">All of the ${d}s</option>`;
    for (let y = Math.min(d + 9, THIS_YEAR); y >= d; y--) o += `<option value="${y}">${y}</option>`;
    fYear.innerHTML = o;
  } else fYear.innerHTML = "";
  browse(true);
};
["#fGenre", "#fYear", "#fRating", "#fSort", "#fStatus"].forEach(s => $(s).onchange = () => browse(true));

let bPage = 1, bBusy = false;
function filters() {
  return { q: $("#q").value.trim(), g: $("#fGenre").value, d: fDecade.value, y: fYear.value, r: $("#fRating").value, s: $("#fSort").value, st: $("#fStatus").value };
}
let bAgain = false;
async function browse(reset) {
  if (bBusy) { if (reset) bAgain = true; return; }
  bBusy = true;
  const f = filters(), grid = $("#grid"), more = $("#loadMore");
  if (reset) { bPage = 1; grid.style.minHeight = grid.offsetHeight + "px"; grid.innerHTML = skeletons(12); }
  try {
    let d, list;
    if (f.q) {
      // a person's name (actor, director, writer, composer) also finds everything they worked on
      const retry = fn => fn().catch(() => new Promise(r => setTimeout(r, 900)).then(fn)); // one retry if TMDB hiccups
      const [dd, who] = await Promise.all([
        retry(() => tmdb("/search/tv", { query: f.q, page: bPage, include_adult: false, first_air_date_year: f.y })),
        bPage === 1 ? retry(() => tmdb("/search/person", { query: f.q, include_adult: false })).catch(() => null) : null
      ]);
      d = dd;
      const keep = m => (!f.g || (m.genre_ids || []).includes(+f.g)) && (!f.d || f.y || (+year(m.first_air_date) >= +f.d && +year(m.first_air_date) <= +f.d + 9)) && (!f.r || m.vote_average >= +f.r) && (!f.y || year(m.first_air_date) === String(f.y));
      let works = [], person = null;
      if (who) try {
        const qn = f.q.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim();
        const nm = p => (p.name || "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
        const people = (who.results || []).filter(p => p.popularity > 0.6 && (nm(p) === qn || (qn.length > 3 && nm(p).includes(qn)) || (qn.includes(" ") && qn.split(" ").every(w => nm(p).includes(w)))));
        person = people.sort((a, b) => (nm(b) === qn) - (nm(a) === qn) || b.popularity - a.popularity)[0] || null;
        $("#searchPeople").innerHTML = people.length ? `<div class="cast speople">${people.slice(0, 8).map(p => `<button class="person" data-person="${p.id}"><div class="ph">${p.profile_path ? `<img src="${esc(IMG(p.profile_path, "w185"))}" alt="" loading="lazy">` : `<span class="initial">${esc((p.name || "?")[0])}</span>`}</div><div class="t"><b>${esc(p.name)}</b><small>${esc(p.known_for_department || "")}</small></div></button>`).join("")}</div>` : "";
        if (person) {
          const c = await retry(() => tmdb(`/person/${person.id}/tv_credits`)).catch(() => null);
          const seen = new Set();
          works = [...(c?.cast || []), ...(c?.crew || []).filter(x => ["Director", "Writer", "Screenplay", "Creator", "Executive Producer", "Producer", "Original Music Composer"].includes(x.job))]
            .filter(m => m.poster_path && !seen.has(m.id) && seen.add(m.id) && keep(m) && !(m.genre_ids || []).some(g => [10763, 10767].includes(g)))
            .sort((a, b) => (b.vote_count || 0) * 0 + (b.popularity || 0) - (a.popularity || 0));
        }
      } catch (err) { console.warn("people search", err); works = []; person = null; }
      else if (bPage === 1) $("#searchPeople").innerHTML = "";
      const ids = new Set(works.map(m => m.id));
      list = advClient([...works, ...d.results.filter(m => keep(m) && !ids.has(m.id))], true);
      $("#browseTitle").textContent = person ? person.name : "Search results";
      $("#count").innerHTML = person
        ? `<span>${fmtNum(works.length)}</span> series with ${esc(person.name)}${d.total_results ? ` · plus ${fmtNum(d.total_results)} titles matching “${esc(f.q)}”` : ""}`
        : `<span>${fmtNum(d.total_results)}</span> results for “${esc(f.q)}”${list.length < d.results.length ? " (filters applied)" : ""}`;
    } else {
      const p = { sort_by: f.s, include_adult: false, page: bPage, with_genres: f.g, without_genres: f.g === "10763" || f.g === "10767" ? "" : NOT_SERIES, with_status: f.st };
      let minVotes = 0;
      if (f.y) p.first_air_date_year = f.y;
      else if (f.d) { p["first_air_date.gte"] = `${f.d}-01-01`; p["first_air_date.lte"] = `${+f.d + 9}-12-31`; }
      if (f.r) { p["vote_average.gte"] = f.r; minVotes = 100; }
      if (f.s === "vote_average.desc") minVotes = Math.max(minVotes, f.y || f.d ? 60 : 300);
      if (f.s === "first_air_date.desc") { minVotes = Math.max(minVotes, 5); if (!p["first_air_date.lte"] || p["first_air_date.lte"] > todayStr()) p["first_air_date.lte"] = todayStr(); }
      if (f.s === "name.asc") minVotes = Math.max(minVotes, 30);
      if (minVotes) p["vote_count.gte"] = minVotes;
      applyAdv(p, f);
      $("#searchPeople").innerHTML = "";
      d = await tmdb("/discover/tv", p);
      list = advClient(d.results, false);
      const gn = f.g ? gName(+f.g) + " " : "", when = f.y || (f.d ? f.d + "s" : ""), stn = f.st ? $("#fStatus").selectedOptions[0].textContent + " " : "";
      $("#browseTitle").textContent = `${stn}${gn}${gn || stn ? "series" : "All series"}${when ? " · " + when : ""}`;
      $("#count").innerHTML = `<span>${fmtNum(d.total_results)}</span> series found`;
    }
    const html = list.map((m, i) => card(m) + ((i + 1) % 10 === 0 ? `<div class="adtile" data-ad="grid"></div>` : "")).join("");
    if (reset) grid.innerHTML = html || `<div class="empty">No series match. Try other filters.</div>`;
    else grid.insertAdjacentHTML("beforeend", html);
    more.hidden = bPage >= Math.min(d.total_pages, 500);
    fillAds(); markServiceBadges(grid);
  } catch (e) { if (reset) grid.innerHTML = errBox(e); }
  grid.style.minHeight = "";
  bBusy = false;
  if (bAgain) { bAgain = false; browse(true); }
}
$("#loadMore").onclick = () => { bPage++; browse(false); };
let qT;
let qScrolled = false;
$("#q").oninput = () => {
  clearTimeout(qT);
  if (!qScrolled && $("#q").value.trim()) {
    qScrolled = true;
    if (location.hash.startsWith("#show/") || location.hash.startsWith("#list/")) go("browse");
    else { const r = $("#browse").getBoundingClientRect(); if (r.top > innerHeight * .6 || r.bottom < 0) $("#browse").scrollIntoView({ behavior: "smooth" }); }
  }
  if (!$("#q").value.trim()) qScrolled = false;
  qT = setTimeout(() => browse(true), 350);
};
$("#searchForm").onsubmit = e => { e.preventDefault(); clearTimeout(qT); go("browse"); browse(true); };

/* ---------- my lists ---------- */
let tab = "to", onlySvc = false;
const BASE_TABS = [["to", "To watch"], ["on", "Watching"], ["seen", "Finished"], ["up", "Liked"], ["down", "Disliked"], ["own", "Owned"]];
const SPECIAL = { upnext: ["Up next", "tv", () => upNextHTML()], diary: ["Diary", "cal", () => diaryHTML()], people: ["Following", "user", () => peopleHTML()], stats: ["My stats", "stats", () => statsHTML()], wrapped: ["Wrapped", "gift", () => wrappedHTML()] };
function renderTabs() {
  const all = Object.values(db.shows);
  const n = { to: all.filter(m => m.w === "to").length, on: all.filter(m => m.w === "on").length, seen: all.filter(m => m.w === "seen").length, up: all.filter(m => m.v === 1).length, down: all.filter(m => m.v === -1).length, own: all.filter(m => m.own).length };
  const lock = isPro() ? "" : `<span class="protag">${ICON.lock}PRO</span>`;
  $("#tabs").innerHTML = BASE_TABS.map(([k, l]) => `<button class="chip" data-tab="${k}" aria-pressed="${tab === k}">${ICON[k]}${l} <b>${n[k]}</b></button>`).join("")
    + Object.entries(db.lists).sort((x, y) => x[1].at - y[1].at).map(([k, l]) => `<button class="chip" data-tab="L:${k}" aria-pressed="${tab === "L:" + k}">${ICON.list}${esc(l.name)} <b>${l.ids.length}</b></button>`).join("")
    + `<button class="chip ghostchip" data-newlist>+ New list ${lock}</button>`
    + `<span class="tabsep"></span>` + Object.entries(SPECIAL).map(([k, [l, ic]]) => `<button class="chip" data-tab="${k}" aria-pressed="${tab === k}">${ICON[ic]}${l} ${lock}</button>`).join("");
}
$("#tabs").onclick = e => {
  if (e.target.closest("[data-newlist]")) { if (!isPro()) return openPro("Custom lists are part of BingeHoney Pro."); return openListModal(null); }
  const b = e.target.closest("[data-tab]"); if (!b) return;
  if (b.dataset.tab === "own" && !isPro()) return openPro("Your owned collection is part of BingeHoney Pro.");
  if (SPECIAL[b.dataset.tab] && !isPro()) return openPro(`${SPECIAL[b.dataset.tab][0]} is part of BingeHoney Pro.`);
  tab = b.dataset.tab; onlySvc = false; renderList();
};
function renderList() {
  if (tab.startsWith("L:") && !db.lists[tab.slice(2)]) tab = "to";
  if ((SPECIAL[tab] || tab.startsWith("L:") || tab === "own") && !isPro()) tab = "to";
  renderTabs(); counts();
  const grid = $("#listGrid"), sb = $("#statsBox"), tools = $("#listTools");
  tools.innerHTML = ""; sb.hidden = !SPECIAL[tab]; grid.hidden = !!SPECIAL[tab];
  if (SPECIAL[tab]) { sb.innerHTML = SPECIAL[tab][2](); if (tab === "wrapped") wireWrapped(); return; }
  const lock = isPro() ? "" : ` <span class="protag">${ICON.lock}PRO</span>`;
  let all, empty, rm = null, name;
  if (tab.startsWith("L:")) {
    const L = db.lists[tab.slice(2)]; rm = tab.slice(2); name = L.name;
    all = L.ids.map(id => db.shows[id]).filter(Boolean);
    empty = "This list is empty. Open any series and press “Add to list”.";
    tools.innerHTML = `<div class="ltools"><span class="mut">${all.length} series</span><button class="btn ghost" id="shareList">${ICON.share}Share list</button><button class="btn ghost" id="renameList">Rename</button><button class="btn ghost danger" id="delList">Delete list</button></div>`;
    $("#renameList").onclick = () => openListModal(null, rm);
    $("#delList").onclick = e => { const b = e.currentTarget; if (b.dataset.sure) { const ids = L.ids; delete db.lists[rm]; ids.forEach(id => setState(id, {})); store.set(DBKEY, db); tab = "to"; renderList(); toast("List deleted"); } else { b.dataset.sure = 1; b.textContent = "Click again to delete"; } };
  } else {
    name = BASE_TABS.find(t => t[0] === tab)[1];
    all = Object.values(db.shows).filter(m => tab === "own" ? !!m.own : tab === "up" ? m.v === 1 : tab === "down" ? m.v === -1 : m.w === tab).sort((a, b) => b.at - a.at);
    empty = { own: "Nothing in your collection yet. Open a title and press “Owned?” to add it with the format you own it on.", to: "Nothing to watch yet. Press the bookmark on any poster to add it here.", on: "You're not watching anything yet. Press ▶ on a poster, or tick off episodes on a series page.", seen: "No finished series yet. Press the eye on a poster to mark one.", up: "No liked series yet.", down: "No disliked series yet." }[tab];
    tools.innerHTML = all.length ? `<div class="ltools"><span class="mut">${all.length} series</span>${tab === "to" ? `<button class="chip" id="onlySvc" aria-pressed="${onlySvc}">Only on my services${lock}</button>` : ""}<button class="btn ghost" id="shareList">${ICON.share}Share list${lock}</button></div>` : "";
    const os = $("#onlySvc");
    if (os) os.onclick = () => { if (!isPro()) return openPro("Your streaming services are part of BingeHoney Pro."); if (!myServices().length) { toast("Choose your services in ⚙ Settings first"); return; } onlySvc = !onlySvc; renderList(); };
  }
  const sh = $("#shareList"); if (sh) sh.onclick = () => shareListLink(name, all.map(m => m.id));
  grid.innerHTML = all.length ? all.map(m => card(m, rm)).join("") : `<div class="empty">${empty}</div>`;
  markServiceBadges(grid);
  if (onlySvc && tab === "to" && all.length) {
    grid.classList.add("checking");
    Promise.all(all.map(m => enqueue(() => availability(m.id)).then(av => [m.id, av.length]).catch(() => [m.id, 0]))).then(res => {
      if (tab !== "to" || !onlySvc) return;
      const ok = new Set(res.filter(r => r[1]).map(r => String(r[0])));
      $$(".card[data-mid]", grid).forEach(c => c.hidden = !ok.has(c.dataset.mid));
      grid.classList.remove("checking");
      if (!ok.size) grid.insertAdjacentHTML("beforeend", `<div class="empty">None of your To-watch series are on your services right now.</div>`);
    });
  }
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-rm]"); if (!b) return;
  e.preventDefault(); e.stopPropagation();
  const L = db.lists[b.dataset.list]; if (!L) return;
  L.ids = L.ids.filter(x => x !== b.dataset.rm); store.set(DBKEY, db); setState(b.dataset.rm, {}); toast(`Removed from ${L.name}`);
}, true);

/* custom lists modal (Pro) */
let lmMovie = null;
function openListModal(showId, renameId) {
  lmMovie = showId ? String(showId) : null;
  const box = $("#listBox"), lists = Object.entries(db.lists).sort((x, y) => x[1].at - y[1].at);
  if (renameId) {
    box.innerHTML = `<button class="x" data-close aria-label="Close">✕</button><h2 class="mh">Rename list</h2><form id="lmForm" class="lmform"><input id="lmName" maxlength="40" required value="${esc(db.lists[renameId].name)}" aria-label="List name"><button class="btn">Save</button></form>`;
    $("#lmForm").onsubmit = e => { e.preventDefault(); db.lists[renameId].name = $("#lmName").value.trim() || db.lists[renameId].name; store.set(DBKEY, db); $("#listModal").hidden = true; renderList(); };
  } else {
    const info = lmMovie ? (MOV.get(lmMovie) || db.shows[lmMovie] || {}) : null;
    box.innerHTML = `<button class="x" data-close aria-label="Close">✕</button><h2 class="mh">${lmMovie ? "Add “" + esc(info.t || "series") + "” to a list" : "New list"}</h2>
      ${lmMovie ? (lists.length ? `<div class="lmlist">${lists.map(([k, l]) => `<label class="lmrow"><input type="checkbox" data-lk="${k}" ${l.ids.includes(lmMovie) ? "checked" : ""}><span>${esc(l.name)}</span><small>${l.ids.length}</small></label>`).join("")}</div>` : `<p class="mut">You have no lists yet. Make your first one:</p>`) : ""}
      <form id="lmForm" class="lmform"><input id="lmName" maxlength="40" required placeholder="List name, e.g. Cosy winter binges" aria-label="New list name"><button class="btn">${lmMovie ? "Create and add" : "Create list"}</button></form>`;
    $$("[data-lk]", box).forEach(c => c.onchange = () => {
      const L = db.lists[c.dataset.lk];
      L.ids = c.checked ? [...new Set([...L.ids, lmMovie])] : L.ids.filter(x => x !== lmMovie);
      store.set(DBKEY, db); setState(lmMovie, {}); toast(c.checked ? `Added to ${L.name}` : `Removed from ${L.name}`);
    });
    $("#lmForm").onsubmit = e => {
      e.preventDefault();
      const name = $("#lmName").value.trim(); if (!name) return;
      const k = "l" + Date.now().toString(36);
      db.lists[k] = { name, ids: lmMovie ? [lmMovie] : [], at: Date.now() };
      store.set(DBKEY, db);
      if (lmMovie) { setState(lmMovie, {}); toast(`Added to ${name}`); openListModal(lmMovie); }
      else { $("#listModal").hidden = true; tab = "L:" + k; renderList(); toast("List created"); }
    };
  }
  $("#listModal").hidden = false; setTimeout(() => $("#lmName")?.focus(), 30);
}

/* stats (Pro) */
// episodes and minutes watched for a show: ticked episodes, or all episodes if marked Finished without ticking
function watchedOf(m) {
  const n = m.w === "seen" ? Math.max(epCount(m), m.ne || 0) : epCount(m);
  return { eps: n, mins: n * (m.ert || 0), noRt: n && !m.ert };
}
function statsHTML() {
  const all = Object.values(db.shows), seen = all.filter(m => m.w === "seen"), started = all.filter(m => m.w === "seen" || m.w === "on" || epCount(m));
  let eps = 0, mins = 0, noRt = 0;
  started.forEach(m => { const x = watchedOf(m); eps += x.eps; mins += x.mins; if (x.noRt) noRt++; });
  const count = (arr, f) => { const c = {}; arr.forEach(m => [].concat(f(m) || []).forEach(k => { if (k) c[k] = (c[k] || 0) + 1; })); return Object.entries(c).sort((a, b) => b[1] - a[1]); };
  const bars = rows => { const max = Math.max(1, ...rows.map(r => r[1])); return rows.length ? rows.map(([k, v]) => `<div class="sbar"><span>${esc(k)}</span><div class="track"><i style="width:${v / max * 100}%"></i></div><b>${v}</b></div>`).join("") : `<p class="mut">Mark series as watching or finished to see this.</p>`; };
  const genres = count(started, m => m.g).slice(0, 8);
  const nets = count(started, m => m.net).slice(0, 8);
  const liked = all.filter(m => m.v === 1), favG = count(liked, m => m.g)[0];
  const days = Math.floor(mins / 1440);
  return `<div class="stats">
    <div class="kpis">
      <div class="kpi"><b>${fmtNum(eps)}</b><span>episodes watched</span></div>
      <div class="kpi"><b>${days ? `${days}<small>d</small> ` : ""}${Math.floor(mins % 1440 / 60)}<small>h</small> ${mins % 60}<small>m</small></b><span>watching time${noRt ? ` (+${noRt} series without runtime)` : ""}</span></div>
      <div class="kpi"><b>${seen.length}<small> / ${all.filter(m => m.w === "on").length}</small></b><span>finished / watching now</span></div>
      <div class="kpi"><b>${all.filter(m => m.w === "to").length}</b><span>still to watch</span></div>
      <div class="kpi"><b>${liked.length}<small> / ${all.filter(m => m.v === -1).length}</small></b><span>liked / disliked</span></div>
      <div class="kpi"><b class="sm">${favG ? esc(favG[0]) : "–"}</b><span>genre you like most</span></div>
    </div>
    <div class="two"><div><h3>Top genres you watch</h3>${bars(genres)}</div><div><h3>Your channels</h3>${bars(nets)}</div></div>
    <p class="small">Runtimes, genres and channels are saved when you open a series page. Finished series count all their episodes.</p>
  </div>`;
}
$("#csvBtn").onclick = () => exportCSV();
$("#csvLbl").onclick = e => { if (!isPro()) { e.preventDefault(); openPro("Importing from IMDb is part of BingeHoney Pro."); } };
$("#csvFile").onchange = e => { const f = e.target.files[0]; if (f) importCSV(f); e.target.value = ""; };
$("#exportBtn").onclick = () => {
  const blob = new Blob([JSON.stringify(db, null, 2)], { type: "application/json" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `bingehoney-lists-${todayStr()}.json`; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
};
$("#importFile").onchange = async e => {
  const f = e.target.files[0]; if (!f) return;
  try {
    const data = JSON.parse(await f.text());
    if (!data.shows) throw 0;
    Object.assign(db.shows, data.shows);
    for (const [k, l] of Object.entries(data.lists || {})) db.lists[k] = db.lists[k] ? { ...db.lists[k], ids: [...new Set([...db.lists[k].ids, ...l.ids])] } : l;
    store.set(DBKEY, db); counts(); renderList(); toast("Lists imported");
  } catch { toast("That file isn't a BingeHoney export"); }
  e.target.value = "";
};

/* ---------- series page ---------- */
let curMovie = null; // the series open right now
const yearsTxt = m => { const a = year(m.first_air_date), b = year(m.last_air_date); if (!a) return ""; if (m.status === "Ended" || m.status === "Canceled") return b && b !== a ? `${a}–${b}` : a; return `${a}–`; };
const STATUS = { "Returning Series": "Returning series", "Ended": "Ended", "Canceled": "Cancelled", "In Production": "In production", "Planned": "Planned", "Pilot": "Pilot" };
async function showMovie(id) {
  const pg = $("#moviePage");
  pg.innerHTML = `<div class="mhero"><div class="in"><div class="skel"></div><div><h1>Loading…</h1></div></div></div>`;
  window.scrollTo(0, 0);
  let m;
  try {
    m = await tmdb(`/tv/${id}`, { append_to_response: "aggregate_credits,videos,watch/providers,reviews,recommendations,similar,external_ids,images,content_ratings,alternative_titles", include_image_language: "en,null", include_video_language: "en,null" });
  } catch (e) { pg.innerHTML = `<div class="sec">${errBox(e)}<p><a class="btn" href="#">Back to BingeHoney</a></p></div>`; return; }
  curMovie = m; remember(m);
  if (db.shows[m.id]) { Object.assign(db.shows[m.id], MOV.get(String(m.id))); store.set(DBKEY, db); }
  document.title = `${m.name} (${yearsTxt(m)}) · BingeHoney`;
  const ac = m.aggregate_credits || {}, crew = ac.crew || [];
  const creators = (m.created_by || []).map(c => c.name);
  const nets = (m.networks || []).map(n => n.name);
  const cr = m.content_ratings?.results || [];
  const cert = (cr.find(r => r.iso_3166_1 === cfg.COUNTRY) || cr.find(r => r.iso_3166_1 === "US") || {}).rating;
  const ert = MOV.get(String(m.id))?.ert;
  const vids = (m.videos?.results || []).filter(v => v.site === "YouTube");
  const trailer = vids.find(v => v.type === "Trailer" && v.official) || vids.find(v => v.type === "Trailer") || vids.find(v => v.type === "Teaser") || vids.find(v => v.type === "Opening Credits") || vids[0];
  const shots = (m.images?.backdrops || []).slice(0, 16);
  const recs = (m.recommendations?.results?.length ? m.recommendations.results : m.similar?.results || []).slice(0, 14);
  const imdbId = m.external_ids?.imdb_id;
  const voteBtns = ["up", "down", "to", "on", "seen"].map(a => `<button class="btn ghost ${a}" data-act="${a}" data-id="${m.id}" aria-pressed="${pressed(String(m.id), a)}">${ICON[a]}${LABEL[a]}</button>`).join("");
  const nx = m.next_episode_to_air;

  pg.innerHTML = `
  <section class="mhero">${m.backdrop_path ? `<img class="bd" src="${esc(IMG(m.backdrop_path, "w1280"))}" alt="">` : ""}
    <div class="in">
      <div class="poster">${m.poster_path ? `<img src="${esc(IMG(m.poster_path, "w500"))}" alt="${esc(m.name)} poster">` : `<div class="noimg">${esc(m.name)}</div>`}</div>
      <div>
        <a class="back" href="#">‹ Back to all series</a>
        <h1>${esc(m.name)}</h1>
        ${m.tagline ? `<p class="tagline">${esc(m.tagline)}</p>` : ""}
        <div class="facts">${[yearsTxt(m), cert, m.number_of_seasons ? `${m.number_of_seasons} ${m.number_of_seasons === 1 ? "season" : "seasons"}` : "", m.number_of_episodes ? `${m.number_of_episodes} episodes` : "", ert ? `${ert}m per episode` : "", m.original_name !== m.name ? "Original title: " + m.original_name : ""].filter(Boolean).map(x => `<span>${esc(x)}</span>`).join("")}</div>
        <div class="tags"><span class="tag status ${m.status === "Returning Series" ? "live" : ""}">${esc(STATUS[m.status] || m.status || "")}</span>${(m.genres || []).map(g => `<a class="tag" href="#" data-genre-go="${g.id}">${esc(g.name)}</a>`).join("")}</div>
        ${nx ? `<p class="nextair">${ICON.bell}<span>Next episode: <b>${SE(nx.season_number, nx.episode_number)}${nx.name && !/^Episode \d+$/.test(nx.name) ? " · " + esc(nx.name) : ""}</b> on ${esc(longDate(nx.air_date))}</span></p>` : ""}
        <p class="overview">${esc(m.overview || "No description yet.")}</p>
        <div class="crew">${creators.length ? `<span>Created by <b>${esc(creators.join(", "))}</b></span>` : ""}${nets.length ? `<span>On <b>${esc(nets.slice(0, 3).join(", "))}</b></span>` : ""}</div>
        <div class="myvote">${voteBtns}<button class="btn ghost" id="addList">${ICON.list}Add to list${isPro() ? "" : ` <span class="protag">${ICON.lock}PRO</span>`}</button>${ownBtn(m.id, [])}<button class="btn" id="shareBtn">${ICON.share}Share</button></div>
      </div>
    </div>
  </section>

  <section class="sec" id="myDiary"></section>

  ${dykSection(m)}

  <section class="sec"><h2>Ratings</h2><div class="scores" id="scores">${scoreCards(m, null, imdbId)}</div>
</section>

  <section class="sec" id="seasonsSec"></section>

  <section class="sec two">
    <div><h2>Trailer</h2>${trailer ? `<div class="trailer" id="trailer"><button class="play" data-yt="${esc(trailer.key)}" aria-label="Play trailer"><img src="https://i.ytimg.com/vi/${esc(trailer.key)}/hqdefault.jpg" alt=""><span>▶</span></button></div>
      <div class="vids">${vids.slice(0, 5).map(v => `<a class="chip" href="https://www.youtube.com/watch?v=${esc(v.key)}" target="_blank" rel="noopener">${esc(v.type)}: ${esc(v.name.slice(0, 40))}</a>`).join("")}</div>`
      : `<div class="empty">No trailer on TMDB yet. <a href="https://www.youtube.com/results?search_query=${encodeURIComponent(m.name + " " + year(m.first_air_date) + " trailer")}" target="_blank" rel="noopener">Search YouTube</a></div>`}</div>
    <div class="watch"><div class="watchhead"><h2>Where to watch</h2><select id="wCountry" aria-label="Country">${Object.entries(COUNTRIES).map(([c, n]) => `<option value="${c}" ${c === cfg.COUNTRY ? "selected" : ""}>${n}</option>`).join("")}</select></div><div id="providers"></div></div>
  </section>

  <div class="sec"><div class="adband" data-ad="movie"></div></div>

  ${ac.cast?.length ? `<section class="sec"><h2>Cast</h2><div class="cast">${ac.cast.slice(0, 24).map(p => `<button class="person" data-person="${p.id}"><div class="ph">${p.profile_path ? `<img src="${esc(IMG(p.profile_path, "w185"))}" alt="" loading="lazy">` : `<span class="initial">${esc((p.name || "?")[0])}</span>`}</div><div class="t"><b>${esc(p.name)}</b><small>${esc((p.roles || []).map(r => r.character).filter(Boolean).slice(0, 2).join(" / "))}</small><small class="job">${p.total_episode_count ? `${p.total_episode_count} ${p.total_episode_count === 1 ? "episode" : "episodes"}` : ""}</small></div></button>`).join("")}</div></section>` : ""}

  ${crewHTML(crew, m.created_by || [])}

  <section class="sec" id="soundtrack"><h2>Soundtrack</h2><div id="stBox">${soundtrackShell(m, crew)}</div></section>

  ${shots.length ? `<section class="sec"><h2>Pictures</h2><div class="shots">${shots.map((s, i) => `<button class="shot" data-shot="${i}" aria-label="Open picture ${i + 1}"><img src="${esc(IMG(s.file_path, "w780"))}" alt="" loading="lazy"></button>`).join("")}</div></section>` : ""}

  <section class="sec"><h2>Reviews</h2>${reviews(m)}</section>

  <section class="sec" id="discuss" data-key="tv:${m.id}" data-title="${esc(m.name)}"></section>

  ${recs.length ? `<section class="sec"><h2>More like this</h2><div class="row">${recs.map(x => card(x)).join("")}</div></section>` : ""}

  ${details(m)}
  <div class="pad"></div>`;

  renderProviders(m);
  $("#shareBtn").onclick = () => share(m);
  $("#addList").onclick = () => isPro() ? openListModal(m.id) : openPro("Custom lists are part of BingeHoney Pro.");
  fillAds();
  $("#wCountry").onchange = e => { cfg.COUNTRY = e.target.value; saveSettings(); renderProviders(m); };
  const tr = $("#trailer");
  if (tr) tr.onclick = e => {
    const b = e.target.closest("[data-yt]"); if (!b) return;
    const k = encodeURIComponent(b.dataset.yt);
    // YouTube blocks embeds on pages opened as a local file (error 153): open on YouTube instead
    if (location.protocol === "file:") { window.open(`https://www.youtube.com/watch?v=${k}`, "_blank", "noopener"); return; }
    tr.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${k}?autoplay=1&rel=0&origin=${encodeURIComponent(location.origin)}" title="Trailer" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
  };
  $$(".shot", pg).forEach(b => b.onclick = () => openLightbox(shots, +b.dataset.shot));
  loadSoundtrack(m); renderDiaryBox(m); renderSeasons(m);
  if (imdbId && cfg.OMDB_KEY) omdb(imdbId).then(o => { if (curMovie === m && o && o.Response !== "False") $("#scores").innerHTML = scoreCards(m, o, imdbId); });
}

/* ---------- seasons, episodes and episode tracking (tracking is Pro) ---------- */
// aired regular episodes per season, from the show's season list and its last aired episode
function airedMap(m) {
  const last = m.last_episode_to_air, out = {};
  for (const s of (m.seasons || []).filter(x => x.season_number > 0).sort((a, b) => a.season_number - b.season_number)) {
    if (!last || s.season_number < last.season_number) out[s.season_number] = last ? s.episode_count : 0;
    else if (s.season_number === last.season_number) out[s.season_number] = last.episode_number;
  }
  return out;
}
// a series marked Finished counts every aired episode as watched, even ones not ticked
const epDone = (s, sn, e) => !!(s.eps?.[sn]?.[e] || s.w === "seen");
function progressOf(m, s) {
  const am = airedMap(m);
  let total = 0, done = 0, next = null;
  for (const [sn, n] of Object.entries(am).sort((a, b) => a[0] - b[0])) {
    total += n;
    for (let e = 1; e <= n; e++) { if (epDone(s, sn, e)) done++; else if (!next) next = { s: +sn, e }; }
  }
  return { total, done, next };
}
let seasonSel = {}; // show id -> open season number
function renderSeasons(m) {
  const sec = $("#seasonsSec"); if (!sec) return;
  const seasons = (m.seasons || []).filter(x => x.episode_count > 0).sort((a, b) => (a.season_number || 999) - (b.season_number || 999));
  if (!seasons.length) { sec.hidden = true; return; }
  const id = String(m.id), s = st(id), pr = progressOf(m, s);
  if (seasonSel[id] == null) seasonSel[id] = pr.next && isPro() && pr.done ? pr.next.s : (seasons.find(x => x.season_number > 0) || seasons[0]).season_number;
  const sel = seasonSel[id];
  const pct = pr.total ? pr.done / pr.total * 100 : 0;
  const prog = isPro()
    ? `<div class="colprog"><div class="ptxt">You've watched <b>${pr.done}</b> of ${pr.total} aired episodes${pr.next ? ` · next up: <button class="linkbtn" data-goto-ep="${pr.next.s}">${SE(pr.next.s, pr.next.e)}</button>` : pr.total && pr.done >= pr.total ? (m.next_episode_to_air ? " · all caught up!" : " · all done!") : ""}</div><div class="track"><i style="width:${pct}%"></i></div></div>`
    : `<p class="small"><button class="linkbtn" data-open-pro>Tick off episodes and track your progress with Pro</button></p>`;
  sec.innerHTML = `<h2>Seasons &amp; episodes</h2>${prog}
    <div class="chips seasontabs" role="tablist" aria-label="Seasons">${seasons.map(x => { const sd = s.w === "seen" && x.season_number > 0 ? Math.min(x.episode_count, airedMap(m)[x.season_number] ?? x.episode_count) : Object.keys(s.eps?.[x.season_number] || {}).length; return `<button class="chip" role="tab" data-season="${x.season_number}" aria-pressed="${x.season_number === sel}">${x.season_number ? "Season " + x.season_number : "Specials"}${isPro() && sd ? ` <b>${sd}/${x.episode_count}</b>` : ` <small>${x.episode_count}</small>`}</button>`; }).join("")}</div>
    <div id="seasonBox"><p class="mut">Loading episodes…</p></div>`;
  sec.onclick = e => {
    const t = e.target.closest("[data-season]"); if (t) { seasonSel[id] = +t.dataset.season; renderSeasons(m); return; }
    const g = e.target.closest("[data-goto-ep]"); if (g) { seasonSel[id] = +g.dataset.gotoEp; renderSeasons(m); setTimeout(() => $(".ep:not(.done):not(.future)", sec)?.scrollIntoView({ behavior: "smooth", block: "center" }), 400); return; }
    const c = e.target.closest("[data-ep]");
    if (c) { if (!isPro()) return openPro("Episode tracking is part of BingeHoney Pro."); toggleEps(m, sel, [+c.dataset.ep], !c.classList.contains("on")); return; }
    const u = e.target.closest("[data-upto]");
    if (u) { if (!isPro()) return openPro("Episode tracking is part of BingeHoney Pro."); const n = +u.dataset.upto; toggleEps(m, sel, Array.from({ length: n }, (_, i) => i + 1).filter(x => curSeasonAired.includes(x)), true); return; }
    const all = e.target.closest("[data-season-all]");
    if (all) { if (!isPro()) return openPro("Episode tracking is part of BingeHoney Pro."); toggleEps(m, sel, curSeasonAired, all.dataset.seasonAll === "1"); return; }
    const more = e.target.closest(".epmore"); if (more) { more.closest(".ep").classList.toggle("open"); more.textContent = more.closest(".ep").classList.contains("open") ? "Less" : "More"; }
  };
  loadSeason(m, sel);
}
let curSeasonAired = [];
async function loadSeason(m, n) {
  const box = $("#seasonBox"); if (!box) return;
  let se;
  try { se = await tmdb(`/tv/${m.id}/season/${n}`); } catch (e) { box.innerHTML = errBox(e); return; }
  if (curMovie !== m || seasonSel[String(m.id)] !== n || !$("#seasonBox")) return;
  const id = String(m.id), sv = st(id), today = todayStr(), pro = isPro();
  const done = new Proxy({}, { get: (_, e) => sv.eps?.[n]?.[e] || (sv.w === "seen" && n > 0 ? "?" : undefined) });
  const eps = se.episodes || [];
  curSeasonAired = eps.filter(e => e.air_date && e.air_date <= today).map(e => e.episode_number);
  const allDone = curSeasonAired.length && curSeasonAired.every(x => done[x]);
  box.innerHTML = `<div class="seasonhead">${se.poster_path ? `<img src="${esc(IMG(se.poster_path, "w185"))}" alt="" loading="lazy">` : ""}<div><h3>${esc(se.name || (n ? "Season " + n : "Specials"))}</h3><p class="mut">${[se.air_date ? year(se.air_date) : "", `${eps.length} episodes`, se.vote_average ? `★ ${se.vote_average.toFixed(1)}` : ""].filter(Boolean).join(" · ")}</p>${se.overview ? `<p class="sov">${esc(se.overview)}</p>` : ""}
    ${curSeasonAired.length ? `<button class="btn ghost sm" data-season-all="${allDone ? 0 : 1}">${pro ? "" : ICON.lock}${allDone ? "Unmark season" : "Mark season as watched"}</button>` : ""}</div></div>
    <ol class="eps">${eps.map(e => {
      const future = !e.air_date || e.air_date > today, on = !future && !!done[e.episode_number], ov = e.overview || "";
      return `<li class="ep${on ? " done" : ""}${future ? " future" : ""}">
        <div class="still">${e.still_path ? `<img src="${esc(IMG(e.still_path, "w300"))}" alt="" loading="lazy">` : `<span>${esc(n ? SE(n, e.episode_number) : "Special")}</span>`}</div>
        <div class="epi"><div class="eph"><span class="epn">${n ? "E" + e.episode_number : "#" + e.episode_number}</span><b>${esc(e.name || "Episode " + e.episode_number)}</b></div>
          <div class="epf">${[e.air_date ? (future ? "Airs " : "") + longDate(e.air_date) : "Air date not announced", e.runtime ? e.runtime + "m" : "", e.vote_average && !future ? "★ " + e.vote_average.toFixed(1) : "", on && done[e.episode_number] !== "?" ? "Watched " + longDate(done[e.episode_number]) : ""].filter(Boolean).map(esc).join(" · ")}</div>
          ${ov ? `<p class="epo">${esc(ov)}</p>${ov.length > 160 ? `<button class="linkbtn epmore">More</button>` : ""}` : ""}</div>
        ${future ? `<span class="epsoon">${ICON.bell}Soon</span>` : `<div class="epact"><button class="epchk${on ? " on" : ""}" data-ep="${e.episode_number}" aria-pressed="${on}" aria-label="${on ? "Unmark" : "Mark"} ${esc(e.name || "episode")} as watched" title="${pro ? (on ? "Watched. Click to unmark" : "Mark as watched") : "Episode tracking is Pro"}">${pro ? ICON.check : ICON.lock}</button>${pro && !on && e.episode_number > 1 ? `<button class="linkbtn upto" data-upto="${e.episode_number}" title="Mark this and every earlier episode as watched">up to here</button>` : ""}</div>`}
      </li>`; }).join("")}</ol>`;
}
function toggleEps(m, sn, list, on) {
  const id = String(m.id), cur = st(id), eps = JSON.parse(JSON.stringify(cur.eps || {}));
  // unticking an episode of a Finished series: keep all the others as watched (no date), move it back to Watching
  if (!on && cur.w === "seen") for (const [s2, n2] of Object.entries(airedMap(m))) { eps[s2] = eps[s2] || {}; for (let e = 1; e <= n2; e++) eps[s2][e] = eps[s2][e] || "?"; }
  const se = eps[sn] = eps[sn] || {}, today = todayStr();
  list.forEach(e => { if (on) se[e] = se[e] || today; else delete se[e]; });
  const patch = { eps };
  const pr = progressOf(m, { eps });
  const ended = m.status === "Ended" || m.status === "Canceled";
  if (on && pr.total && pr.done >= pr.total && ended) { patch.w = "seen"; toast(`You finished ${m.name}!`); }
  else if (on && cur.w !== "on" && cur.w !== "seen") { patch.w = "on"; toast(list.length > 1 ? `${list.length} episodes marked as watched` : "Episode watched · added to Watching"); }
  else if (!on && cur.w === "seen") { patch.w = "on"; toast("Moved back to Watching"); }
  else toast(on ? (list.length > 1 ? `${list.length} episodes marked as watched` : "Episode watched") : (list.length > 1 ? "Season unmarked" : "Episode unmarked"));
  setState(id, patch);
  renderSeasons(m);
  const vb = $$(`[data-act][data-id="${id}"]`); vb.forEach(b => b.setAttribute("aria-pressed", pressed(id, b.dataset.act)));
}

/* Up next (Pro): every series you're watching, with progress and the next episode */
function upNextHTML() {
  const list = Object.values(db.shows).filter(m => m.w === "on" || (epCount(m) && m.w !== "seen")).sort((a, b) => b.at - a.at);
  if (!list.length) return `<div class="empty">Nothing in progress. Open a series and tick off the episodes you've seen, or press ▶ Watching.</div>`;
  setTimeout(() => {
    for (const x of list) enqueue(() => tmdb(`/tv/${x.id}`)).then(m => {
      const pr = progressOf(m, st(String(m.id))), bar = $(`[data-cp="${m.id}"]`); if (!bar) return;
      bar.style.width = (pr.total ? pr.done / pr.total * 100 : 0) + "%";
      $(`[data-ct="${m.id}"]`).textContent = `${pr.done} of ${pr.total} episodes`;
      const nx = m.next_episode_to_air;
      $(`[data-cn="${m.id}"]`).innerHTML = (pr.next ? `Next up: <a href="#show/${m.id}">${SE(pr.next.s, pr.next.e)}</a>` : pr.total ? "All caught up!" : "")
        + (nx ? ` <span class="newep">${ICON.bell}New: ${SE(nx.season_number, nx.episode_number)} on ${esc(longDate(nx.air_date))}</span>` : m.status === "Ended" || m.status === "Canceled" ? ` <span class="mut">· ${esc(STATUS[m.status])}</span>` : "");
    }).catch(() => {});
  }, 0);
  return `<div class="cols">${list.map(m => `<div class="colrow upn"><a href="#show/${m.id}" class="upimg">${m.p ? `<img src="${esc(IMG(m.p, "w92"))}" alt="" loading="lazy">` : ""}</a><div class="upbody"><div class="ch"><a href="#show/${m.id}"><b>${esc(m.t)}</b></a><small data-ct="${m.id}">Checking…</small></div><div class="track"><i data-cp="${m.id}" style="width:0"></i></div><div class="cnext" data-cn="${m.id}"></div></div></div>`).join("")}</div>`;
}

/* ---------- theme music (Pro) ---------- */
let themeFade = null;
function pickTheme(tracks) {
  const ok = tracks.filter(t => t.previewUrl);
  for (const re of [/main title|main theme|opening (title|theme|credits)/i, /\btheme\b/i, /opening|intro|prologue|overture|suite/i]) { const t = ok.find(x => re.test(x.trackName)); if (t) return t; }
  return ok[0];
}
function playTheme(m, tracks) {
  const t = pickTheme(tracks); if (!t || curMovie !== m) return;
  stopAudio();
  const a = new Audio(t.previewUrl); a.volume = 0; stAudio = a;
  a.play().then(() => {
    let v = 0; clearInterval(themeFade);
    themeFade = setInterval(() => { v = Math.min(.4, v + .02); a.volume = v; if (v >= .4) clearInterval(themeFade); }, 80);
    const b = $(`.tplay[data-prev="${CSS.escape(t.previewUrl)}"]`); if (b) { b.classList.add("on"); b.innerHTML = ICON.pause; }
    showThemeBar(t.trackName);
  }).catch(() => { showThemeBar(t.trackName, true); }); // browser blocked autoplay: show a play button instead
  a.onended = () => { hideThemeBar(); $$(".tplay.on").forEach(x => { x.classList.remove("on"); x.innerHTML = ICON.play; }); };
  themeTrack = { m, tracks };
}
let themeTrack = null;
function showThemeBar(name, blocked) {
  let bar = $("#themeBar");
  if (!bar) { bar = document.createElement("div"); bar.id = "themeBar"; bar.className = "themebar"; document.body.appendChild(bar); }
  bar.innerHTML = `<span class="eq${blocked ? " off" : ""}" aria-hidden="true"><i></i><i></i><i></i></span><span class="tbn"><small>Theme music</small>${esc(name)}</span>${blocked ? `<button class="btn sm" id="tbPlay">${ICON.play}Play</button>` : ""}<button class="tbmute" id="tbMute" aria-label="Mute theme music" title="Mute theme music (remembered)"><svg class="i" viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9zm13.6 3 2.7-2.7-1.4-1.4-2.7 2.7-2.7-2.7-1.4 1.4 2.7 2.7-2.7 2.7 1.4 1.4 2.7-2.7 2.7 2.7 1.4-1.4z"/></svg></button>`;
  bar.hidden = false;
  $("#tbMute").onclick = () => { db.prefs.mute = true; saveDb(); stopAudio(); toast("Theme music muted. Turn it back on in ⚙ Settings."); };
  const pb = $("#tbPlay"); if (pb) pb.onclick = () => { if (themeTrack) playTheme(themeTrack.m, themeTrack.tracks); };
}
function hideThemeBar() { const b = $("#themeBar"); if (b) b.hidden = true; }
function stopAudio() {
  clearInterval(themeFade);
  if (stAudio) { stAudio.pause(); stAudio = null; }
  $$(".tplay.on").forEach(x => { x.classList.remove("on"); x.innerHTML = ICON.play; });
  hideThemeBar();
}

/* ---------- crew ---------- */
const JOBS = [
  ["Creator", "Creator"], ["Showrunner", "Showrunner"], ["Director", "Director"], ["Writer", "Writer"], ["Teleplay", "Teleplay"], ["Screenplay", "Screenplay"], ["Story", "Story"],
  ["Novel", "Novel"], ["Comic Book", "Comic book"], ["Characters", "Characters"], ["Original Music Composer", "Music"], ["Main Title Theme Composer", "Theme music"], ["Music", "Music"],
  ["Director of Photography", "Cinematography"], ["Editor", "Editor"], ["Production Design", "Production design"], ["Costume Design", "Costumes"], ["Casting", "Casting"],
  ["Visual Effects Supervisor", "Visual effects"], ["Producer", "Producer"], ["Executive Producer", "Executive producer"]
];
// TV credits come grouped per person with jobs[] and episode counts
function crewHTML(crew, creators = []) {
  const rank = j => { const i = JOBS.findIndex(x => x[0] === j); return i < 0 ? 99 : i; };
  const people = new Map();
  const add = (c, job, n) => {
    if (rank(job) >= 99) return;
    const p = people.get(c.id) || { id: c.id, name: c.name, img: c.profile_path, jobs: [], r: 99, eps: 0, pop: c.popularity || 0 };
    const label = JOBS[rank(job)][1];
    if (!p.jobs.includes(label)) p.jobs.push(label);
    p.r = Math.min(p.r, rank(job)); p.eps = Math.max(p.eps, n || 0); people.set(c.id, p);
  };
  creators.forEach(c => add(c, "Creator", 0));
  crew.forEach(c => (c.jobs || [{ job: c.job, episode_count: c.episode_count }]).forEach(j => add(c, j.job, j.episode_count)));
  const list = [...people.values()].sort((a, b) => a.r - b.r || b.eps - a.eps || b.pop - a.pop);
  // keep it short: max 4 directors, 4 writers, 3 producers / exec producers
  const cap = { Director: 4, Writer: 4, Teleplay: 2, Producer: 3, "Executive producer": 3 }, used = {};
  const out = list.filter(p => { const k = p.jobs[0]; if (cap[k] == null) return true; used[k] = (used[k] || 0) + 1; return used[k] <= cap[k]; }).slice(0, 18);
  if (!out.length) return "";
  return `<section class="sec"><h2>Crew</h2><div class="cast">${out.map(p => `<button class="person" data-person="${p.id}"><div class="ph">${p.img ? `<img src="${esc(IMG(p.img, "w185"))}" alt="" loading="lazy">` : `<span class="initial">${esc((p.name || "?")[0])}</span>`}</div><div class="t"><b>${esc(p.name)}</b><small class="job">${esc(p.jobs.join(", "))}</small>${p.eps > 1 ? `<small>${p.eps} episodes</small>` : ""}</div></button>`).join("")}</div></section>`;
}

/* ---------- soundtrack (iTunes Search API) ---------- */
let stAudio = null;
function stLinks(m) {
  const q = encodeURIComponent(`${m.name} soundtrack`);
  return `<div class="stlinks"><a class="chip" href="https://open.spotify.com/search/${q}" target="_blank" rel="noopener">Spotify</a><a class="chip" href="https://music.apple.com/search?term=${q}" target="_blank" rel="noopener">Apple Music</a><a class="chip" href="https://www.youtube.com/results?search_query=${q}" target="_blank" rel="noopener">YouTube</a><a class="chip" href="https://www.tunefind.com/search/site?q=${encodeURIComponent(m.name)}" target="_blank" rel="noopener">Songs in each episode</a></div>`;
}
function soundtrackShell(m, crew) {
  const comps = [...new Map(crew.filter(c => (c.jobs || [c]).some(j => /^(Original Music Composer|Main Title Theme Composer|Music)$/.test(j.job))).map(c => [c.id, c])).values()].slice(0, 4);
  return `${comps.length ? `<p class="composer">Music by ${comps.map(c => `<button class="linkbtn" data-person="${c.id}">${esc(c.name)}</button>`).join(", ")}</p>` : ""}<div id="stAlbum"><p class="mut">Looking for the soundtrack album…</p></div>${stLinks(m)}`;
}
async function loadSoundtrack(m) {
  const box = $("#stAlbum"); if (!box) return;
  const norm = t => t.toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();
  try {
    const sr = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(m.name + " soundtrack")}&entity=album&media=music&limit=20`).then(r => r.json());
    const t = norm(m.name), y = +year(m.first_air_date);
    const cands = (sr.results || []).filter(a => norm(a.collectionName).includes(t) && /soundtrack|score|music from|series|television|season|o\.s\.t|ost/i.test(a.collectionName));
    cands.sort((a, b) => Math.abs(+year(a.releaseDate) - y) - Math.abs(+year(b.releaseDate) - y));
    const al = cands[0];
    if (curMovie !== m || !$("#stAlbum")) return;
    if (!al) { box.innerHTML = `<p class="mut">No soundtrack album found automatically. Try the links below.</p>`; return; }
    const lr = await fetch(`https://itunes.apple.com/lookup?id=${al.collectionId}&entity=song`).then(r => r.json());
    const tracks = (lr.results || []).filter(x => x.wrapperType === "track");
    if (curMovie !== m || !$("#stAlbum")) return;
    const mmss = ms => ms ? `${Math.floor(ms / 60000)}:${pad(Math.floor(ms / 1000) % 60)}` : "";
    box.innerHTML = `<div class="album"><img src="${esc((al.artworkUrl100 || "").replace("100x100", "400x400"))}" alt="" loading="lazy"><div class="ainfo"><h3>${esc(al.collectionName)}</h3><p class="mut">${esc(al.artistName)} · ${esc(year(al.releaseDate))} · ${al.trackCount} tracks</p><a class="btn ghost" href="${esc(al.collectionViewUrl)}" target="_blank" rel="noopener">Open album</a></div>
      <ol class="tracks">${tracks.slice(0, 40).map(tr => `<li><button class="tplay" ${tr.previewUrl ? `data-prev="${esc(tr.previewUrl)}"` : "disabled"} aria-label="Play preview of ${esc(tr.trackName)}">${ICON.play}</button><span class="tn">${esc(tr.trackName)}<small>${esc(tr.artistName)}</small></span><span class="tt">${mmss(tr.trackTimeMillis)}</span></li>`).join("")}</ol></div>
      <p class="small">30-second previews from Apple Music.</p>`;
    if (isPro() && !db.prefs.mute) playTheme(m, tracks);
    box.onclick = e => {
      const b = e.target.closest("[data-prev]"); if (!b) return;
      const playing = b.classList.contains("on");
      hideThemeBar();
      if (stAudio) { stAudio.pause(); stAudio = null; }
      $$(".tplay.on").forEach(x => { x.classList.remove("on"); x.innerHTML = ICON.play; });
      if (playing) return;
      stAudio = new Audio(b.dataset.prev); stAudio.play().catch(() => {});
      b.classList.add("on"); b.innerHTML = ICON.pause;
      stAudio.onended = () => { b.classList.remove("on"); b.innerHTML = ICON.play; };
    };
  } catch { if ($("#stAlbum")) $("#stAlbum").innerHTML = `<p class="mut">Couldn't load the soundtrack right now. Try the links below.</p>`; }
}

function scoreCards(m, o, imdbId) {
  const card = (label, val, pct, href, note) => `<${href ? `a href="${esc(href)}" target="_blank" rel="noopener"` : "div"} class="sc"><small>${label}</small><b>${val}</b>${pct != null ? `<div class="bar"><i style="width:${Math.max(0, Math.min(100, pct))}%"></i></div>` : ""}<small>${note || ""}</small></${href ? "a" : "div"}>`;
  const get = src => (o?.Ratings || []).find(r => r.Source === src)?.Value;
  const out = [card("TMDB users", m.vote_count ? m.vote_average.toFixed(1) + "/10" : "–", m.vote_count ? m.vote_average * 10 : null, `https://www.themoviedb.org/tv/${m.id}`, fmtNum(m.vote_count) + " votes")];
  const imdb = o?.imdbRating && o.imdbRating !== "N/A" ? o.imdbRating : null;
  out.push(card("IMDb", imdb ? imdb + "/10" : "View", imdb ? imdb * 10 : null, imdbId ? `https://www.imdb.com/title/${imdbId}/` : null, imdb && o.imdbVotes ? o.imdbVotes + " votes" : ""));
  const rt = get("Rotten Tomatoes");
  out.push(card("Rotten Tomatoes", rt || "View", rt ? parseInt(rt) : null, `https://www.rottentomatoes.com/search?search=${encodeURIComponent(m.name)}`, rt ? (parseInt(rt) >= 60 ? "Fresh" : "Rotten") : "Tomatometer per season"));
  const mc = get("Metacritic");
  out.push(card("Metacritic", mc ? parseInt(mc) + "/100" : "View", mc ? parseInt(mc) : null, `https://www.metacritic.com/search/${encodeURIComponent(m.name)}/?category=1`, "Metascore"));
  out.push(card("Trakt", "View", null, `https://trakt.tv/search/tmdb/${m.id}?id_type=show`, "Ratings and lists"));
  return out.join("");
}

/* details, episodes and tech specs (IMDb style) */
const longDate = s => { if (!s) return ""; const [y, mo, d] = s.slice(0, 10).split("-").map(Number); return new Date(y, mo - 1, d).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }); };
function details(m) {
  const aka = (m.alternative_titles?.results || []).filter(t => t.iso_3166_1 === cfg.COUNTRY && t.title !== m.name).map(t => t.title);
  const row = (k, v) => v ? `<div class="dl"><dt>${k}</dt><dd>${v}</dd></div>` : "";
  const join = a => a.filter(Boolean).map(x => `<span>${esc(x)}</span>`).join("");
  const host = u => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return u; } };
  const ep = e => e ? `${SE(e.season_number, e.episode_number)}${e.name && !/^Episode \d+$/.test(e.name) ? " · " + esc(e.name) : ""} <span class="mut">(${esc(longDate(e.air_date))})</span>` : "";
  const ert = m.episode_run_time?.length ? m.episode_run_time : m.last_episode_to_air?.runtime ? [m.last_episode_to_air.runtime] : [];
  const avg = ert.length ? Math.round(ert.reduce((a, b) => a + b, 0) / ert.length) : 0;
  const total = avg && m.number_of_episodes ? avg * m.number_of_episodes : 0;
  const left = [
    row("First aired", esc(longDate(m.first_air_date))),
    row(m.status === "Ended" || m.status === "Canceled" ? "Last aired" : "Latest episode", m.last_air_date ? esc(longDate(m.last_air_date)) : ""),
    row("Status", esc(STATUS[m.status] || m.status || "")),
    row("Channels", (m.networks || []).map(n => n.logo_path ? `<span class="netlogo" title="${esc(n.name)}"><img src="${esc(IMG(n.logo_path, "w92"))}" alt="${esc(n.name)}"></span>` : `<span>${esc(n.name)}</span>`).join("")),
    row("Countries of origin", join((m.production_countries || []).map(c => c.name))),
    row("Official site", m.homepage ? `<a href="${esc(m.homepage)}" target="_blank" rel="noopener">${esc(host(m.homepage))} ↗</a>` : ""),
    row("Languages", join((m.spoken_languages || []).map(l => l.english_name || l.name))),
    row("Also known as", join(aka.slice(0, 3))),
    row("Production companies", join((m.production_companies || []).map(c => c.name).slice(0, 6))),
    row("IMDb page", (m.external_ids?.imdb_id) ? `<a href="https://www.imdb.com/title/${esc(m.external_ids.imdb_id)}/" target="_blank" rel="noopener">${esc(m.external_ids.imdb_id)} ↗</a>` : "")
  ].join("");
  const eps = [
    row("Seasons", m.number_of_seasons ? String(m.number_of_seasons) : ""),
    row("Episodes", m.number_of_episodes ? fmtNum(m.number_of_episodes) : ""),
    row("Last episode", ep(m.last_episode_to_air)),
    row("Next episode", ep(m.next_episode_to_air)),
    row("Time to binge it all", total ? `about ${total >= 1440 ? Math.floor(total / 1440) + " days " : ""}${Math.floor(total % 1440 / 60)}h ${total % 60}m` : "")
  ].join("");
  const tech = [
    row("Episode runtime", ert.length ? `${[...new Set(ert)].sort((a, b) => a - b).slice(0, 3).join(" / ")} min` : ""),
    row("Type", esc(m.type || "")),
    row("Original language", esc((m.spoken_languages || []).find(l => l.iso_639_1 === m.original_language)?.english_name || m.original_language)),
    row("In production", m.in_production ? "Yes" : "")
  ].join("");
  return `<section class="sec two details">
    <div><h2>Details</h2><dl>${left}</dl></div>
    <div><h2>Episodes</h2><dl>${eps}</dl>
      <h2 style="margin-top:28px">Tech specs</h2><dl>${tech}</dl></div>
  </section>`;
}

async function share(m) {
  const url = location.href, title = `${m.name} (${year(m.first_air_date)}) on BingeHoney`;
  try {
    if (navigator.share) { await navigator.share({ title, text: title, url }); return; }
  } catch (e) { if (e.name === "AbortError") return; }
  try { await navigator.clipboard.writeText(url); toast("Link copied"); }
  catch { prompt("Copy this link:", url); }
}

// Straight to the service: open its own search for the title (TMDB gives no deep links).
// Services not in this list fall back to the TMDB/JustWatch page.
const PROV_LINKS = [
  [/^netflix/i, q => `https://www.netflix.com/search?q=${q}`],
  [/amazon|prime video/i, q => `https://www.primevideo.com/search?phrase=${q}`],
  [/disney/i, q => `https://www.disneyplus.com/search?q=${q}`],
  [/apple tv/i, q => `https://tv.apple.com/search?term=${q}`],
  [/hbo max|^max\b/i, q => `https://play.hbomax.com/search?q=${q}`],
  [/google play/i, q => `https://play.google.com/store/search?q=${q}&c=movies`],
  [/youtube/i, q => `https://www.youtube.com/results?search_query=${q}`],
  [/paramount/i, q => `https://www.paramountplus.com/search/?q=${q}`],
  [/mubi/i, q => `https://mubi.com/search/films?query=${q}`],
  [/crunchyroll/i, q => `https://www.crunchyroll.com/search?q=${q}`],
  [/rakuten/i, q => `https://www.rakuten.tv/search?q=${q}`],
  [/plex/i, q => `https://watch.plex.tv/search?q=${q}`],
  [/pluto/i, q => `https://pluto.tv/search/details?query=${q}`]
];
function provLink(p, title, fallback) {
  const hit = PROV_LINKS.find(([re]) => re.test(p.provider_name || ""));
  return hit && title ? hit[1](encodeURIComponent(title)) : fallback;
}
function renderProviders(m) {
  const all = m["watch/providers"]?.results || {}, r = all[cfg.COUNTRY];
  const box = $("#providers"); if (!box) return;
  const groups = [["flatrate", "Stream"], ["free", "Free"], ["ads", "Free with ads"], ["rent", "Rent"], ["buy", "Buy"]];
  const q = m.name || m.title || "";
  const html = r ? groups.filter(([k]) => r[k]?.length).map(([k, n]) => `<h3>${n}</h3><div class="provs">${r[k].slice(0, 8).map(p => `<a class="prov" href="${esc(provLink(p, q, r.link))}" target="_blank" rel="noopener"><img src="${esc(IMG(p.logo_path, "w92"))}" alt="" loading="lazy">${esc(p.provider_name)}</a>`).join("")}</div>`).join("") : "";
  box.innerHTML = html ? html + `<p class="small">Buttons open each service's search for this title. <a href="${esc(r.link)}" target="_blank" rel="noopener">All options and prices</a> · Powered by JustWatch. Catalogues change often.</p>` : `<div class="empty">Not available to stream or rent in ${esc(COUNTRIES[cfg.COUNTRY] || cfg.COUNTRY)} right now.${Object.keys(all).length ? ` Available in ${Object.keys(all).length} other countries.` : ""}</div>`;
}

function reviews(m) {
  const rs = (m.reviews?.results || []).slice(0, 6);
  if (!rs.length) return `<div class="empty">No reviews on TMDB yet. <a href="https://trakt.tv/search/tmdb/${m.id}?id_type=show" target="_blank" rel="noopener">See comments on Trakt</a></div>`;
  const av = a => { const p = a.author_details?.avatar_path; if (!p) return ""; return `<img src="${esc(p.startsWith("/http") ? p.slice(1) : IMG(p, "w45"))}" alt="" loading="lazy">`; };
  const clean = t => t.replace(/<[^>]+>/g, "").replace(/[*_#>]+/g, "").replace(/\r/g, "").trim();
  return `<div class="reviews">${rs.map(r => { const txt = clean(r.content); const rating = r.author_details?.rating; return `<article class="rev"><header><span class="av">${av(r) || esc((r.author || "?")[0].toUpperCase())}</span><div><b>${esc(r.author)}</b><div class="small" style="margin:0">${esc((r.created_at || "").slice(0, 10))}</div></div>${rating ? `<span class="stars">★ ${rating}/10</span>` : ""}</header><p>${esc(txt.length > 520 ? txt.slice(0, 520).replace(/\s+\S*$/, "") + "…" : txt)}</p>${txt.length > 520 ? `<a href="${esc(r.url)}" target="_blank" rel="noopener">Read full review</a>` : ""}</article>`; }).join("")}</div>`;
}

/* ---------- person bio ---------- */
async function showPerson(id) {
  const modal = $("#personModal"), box = $("#personBox");
  box.innerHTML = `<button class="x" data-close aria-label="Close">✕</button><p>Loading…</p>`;
  modal.hidden = false;
  try {
    const p = await tmdb(`/person/${id}`, { append_to_response: "tv_credits" });
    const age = p.birthday ? (() => { const end = p.deathday ? new Date(p.deathday) : new Date(), b = new Date(p.birthday); let a = end.getFullYear() - b.getFullYear(); if (end < new Date(end.getFullYear(), b.getMonth(), b.getDate())) a--; return a; })() : null;
    const seen = new Set();
    const kn = p.known_for_department === "Acting" || !p.known_for_department ? (p.tv_credits?.cast || []) : [...(p.tv_credits?.crew || []), ...(p.tv_credits?.cast || [])];
    const known = kn.filter(c => !seen.has(c.id) && seen.add(c.id) && c.poster_path && !/^(10763|10767)$/.test(String((c.genre_ids || [])[0]))).sort((a, b) => b.vote_count - a.vote_count).slice(0, 12);
    box.innerHTML = `<button class="x" data-close aria-label="Close">✕</button>
      <div class="pbio"><div class="ph">${p.profile_path ? `<img src="${esc(IMG(p.profile_path, "w342"))}" alt="">` : `<span class="initial">${esc(p.name[0])}</span>`}</div>
      <div><h2>${esc(p.name)}</h2><div class="facts">${p.known_for_department ? `<span>${esc(p.known_for_department)}</span>` : ""}${p.birthday ? `<span>Born ${esc(p.birthday)}${p.deathday ? "" : ` (age ${age})`}${p.place_of_birth ? " in " + esc(p.place_of_birth) : ""}</span>` : ""}${p.deathday ? `<span>Died ${esc(p.deathday)} (age ${age})</span>` : ""}</div>
      <p class="biotext">${esc(p.biography || "No biography on TMDB yet.")}</p>
      <a class="small" style="color:var(--y)" href="https://www.themoviedb.org/person/${p.id}" target="_blank" rel="noopener">Full profile on TMDB</a></div></div>
      ${personExtras(p)}
      ${known.length ? `<div class="known"><h3>Known for on TV</h3><div class="row">${known.map(x => card(x)).join("")}</div></div>` : ""}`;
  } catch (e) { box.innerHTML = `<button class="x" data-close aria-label="Close">✕</button>${errBox(e)}`; }
  $(".x", box).focus();
}
document.addEventListener("click", e => {
  const p = e.target.closest("[data-person]"); if (p) showPerson(p.dataset.person);
  const g = e.target.closest("[data-genre-go]");
  if (g) { e.preventDefault(); $("#fGenre").value = g.dataset.genreGo; $("#q").value = ""; fDecade.value = ""; fDecade.onchange(); go("browse"); }
  if (e.target.closest("[data-close]") || e.target.classList.contains("modal")) closeModals();
  if (e.target.closest("#personBox .card")) closeModals();
});
function closeModals() { $$(".modal").forEach(m => { m.hidden = true; }); }

/* ---------- screenshots lightbox ---------- */
let lbList = [], lbI = 0;
function openLightbox(list, i) { lbList = list; lbI = i; $("#lightbox").hidden = false; lbShow(); }
function lbShow() { const s = lbList[lbI]; $("#lbImg").src = IMG(s.file_path, "w1280"); $("#lbCount").textContent = `${lbI + 1} / ${lbList.length}`; }
const lbStep = d => { lbI = (lbI + d + lbList.length) % lbList.length; lbShow(); };
$("#lbPrev").onclick = e => { e.stopPropagation(); lbStep(-1); };
$("#lbNext").onclick = e => { e.stopPropagation(); lbStep(1); };
document.addEventListener("keydown", e => {
  if (!$("#lightbox").hidden) { if (e.key === "ArrowRight") lbStep(1); if (e.key === "ArrowLeft") lbStep(-1); }
  if (e.key === "Escape") closeModals();
});

/* ---------- ads ---------- */
const ADS = Object.assign({ CLIENT: "", SLOTS: {} }, cfg.ADS || {});
let adsScript = false;
function houseAd() {
  return `<div class="house"><svg class="mark" aria-hidden="true"><use href="#remote"/></svg><div><b>Enjoy BingeHoney without ads</b><span>Pro: ${esc(PRO.PRICE_MONTHLY)}/month, or ${esc(PRO.PRICE_YEARLY)}/year with 2 months free</span></div><button class="btn" data-open-pro>Go Pro</button></div>`;
}
function fillAd(el) {
  if (isPro()) { el.innerHTML = ""; el.hidden = true; return; }
  el.hidden = false; el.dataset.filled = "1";
  const slot = (ADS.SLOTS || {})[el.dataset.ad];
  if (ADS.CLIENT && slot) {
    if (!adsScript) { adsScript = true; const sc = document.createElement("script"); sc.async = true; sc.crossOrigin = "anonymous"; sc.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + encodeURIComponent(ADS.CLIENT); document.head.appendChild(sc); }
    el.innerHTML = `<span class="adlabel">Advertisement</span><ins class="adsbygoogle" style="display:block" data-ad-client="${esc(ADS.CLIENT)}" data-ad-slot="${esc(slot)}" data-ad-format="auto" data-full-width-responsive="true"></ins>`;
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch {}
  } else el.innerHTML = houseAd();
}
function fillAds(all) { $$(all ? "[data-ad]" : "[data-ad]:not([data-filled])").forEach(fillAd); }

/* ---------- BingeHoney Pro (Polar license keys) ---------- */
const PRO = Object.assign({ PRICE_MONTHLY: "$1.99", PRICE_YEARLY: "$19.90", PRICE_LIFETIME: "$39.99", MONTHLY_URL: "", YEARLY_URL: "", LIFETIME_URL: "", STORE_ID: "", PRODUCT_IDS: [], POLAR_ORG: "", POLAR_BENEFIT: "" }, cfg.PRO || {});
let lic = store.get(LKEY, null);
function isPro() { return !!(lic && lic.ok); }
// owner mode: switched on and off by the owner's sign-in (js/account.js)
// Polar license keys (polar.sh): checked from the browser with the public customer-portal API.
// The key must belong to this site's benefit, so a key from a sister site doesn't unlock this one.
async function polarCall(ep, body) {
  let r;
  try { r = await fetch("https://api.polar.sh/v1/customer-portal/license-keys/" + ep, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json", "Polar-Version": "2026-10" }, body: JSON.stringify(Object.assign({ organization_id: PRO.POLAR_ORG }, body)) }); }
  catch { const e = new Error("Couldn't reach the license server. Check your connection and try again."); e.net = true; throw e; }
  if (r.status === 204) return {};
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(typeof j.detail === "string" ? j.detail : "HTTP " + r.status); e.status = r.status; throw e; }
  return j;
}
const keyLive = k => k && (k.status || "granted") === "granted" && !(k.expires_at && new Date(k.expires_at) < new Date());
async function activatePro(key) {
  key = String(key || "").trim();
  if (!key) throw new Error("Paste your license key first.");
  let v;
  try { v = await polarCall("validate", { key, benefit_id: PRO.POLAR_BENEFIT || undefined }); }
  catch (e) { if (e.net) throw e; throw new Error(e.status === 404 ? "That key wasn't found for BingeHoney Pro. Check that you copied the whole key, and that it's the BingeHoney one." : "That key wasn't accepted (" + e.message + ")."); }
  if (!keyLive(v)) throw new Error("That key is no longer active. If it was a subscription, it may have ended.");
  let a = null;
  if (v.limit_activations) {
    try { a = await polarCall("activate", { key, label: "BingeHoney web " + todayStr() }); }
    catch (e) { if (e.net) throw e; throw new Error(e.status === 403 ? "This key is already used on its maximum number of devices. Free one in your Polar customer portal (link in your receipt email), then try again." : "Couldn't activate that key (" + e.message + ")."); }
  }
  lic = { key, instance: a?.id || "", ok: true, status: v.status, plan: "BingeHoney Pro", email: v.customer?.email || "", expires: v.expires_at || "", checked: Date.now(), prov: "polar" };
  store.set(LKEY, lic); applyPro();
}
async function revalidatePro(force) {
  if (lic && lic.owner) return; // owner: Pro without a key
  if (!lic || (!force && Date.now() - lic.checked < 3 * 864e5)) return;
  try {
    const v = await polarCall("validate", { key: lic.key, activation_id: lic.instance || undefined, benefit_id: PRO.POLAR_BENEFIT || undefined });
    const live = keyLive(v);
    if (!live && lic.ok) toast("Your Pro has ended");
    lic.ok = live; lic.status = v.status; lic.expires = v.expires_at || "";
  } catch (e) {
    if (e.net) return; // offline: keep current state, try again next visit
    if (e.status === 404) { if (lic.ok) toast("Your Pro has ended"); lic.ok = false; }
  }
  lic.checked = Date.now(); store.set(LKEY, lic); applyPro();
}
async function removePro() {
  if (lic?.instance && lic.key) { try { await polarCall("deactivate", { key: lic.key, activation_id: lic.instance }); } catch {} }
  lic = null; store.set(LKEY, null); applyPro(); renderProModal(); toast("Pro removed from this browser");
}
addEventListener("honey:owner", e => {
  if (e.detail && !(lic && lic.ok && !lic.owner)) { lic = { owner: true, ok: true, plan: "Owner", checked: Date.now() }; store.set(LKEY, lic); applyPro(); }
  else if (!e.detail && lic && lic.owner) { lic = null; store.set(LKEY, null); applyPro(); }
});
function applyPro() {
  const p = isPro();
  document.body.classList.toggle("is-pro", p);
  const nb = $("#navPro"); nb.innerHTML = p ? `${ICON.check}PRO` : "Go Pro"; nb.classList.toggle("on", p);
  fillAds(true); applyPrefs();
  if ($("#moreFilters")) renderAdv();
  if (!$("#home").hidden) renderList();
  const al = $("#addList"); if (al) al.innerHTML = `${ICON.list}Add to list${p ? "" : ` <span class="protag">${ICON.lock}PRO</span>`}`;
}
const FEATURES = [
  ["Owned collection", "Mark what you own and where: Blu-ray, 4K, Apple TV, Prime Video and more."],
  ["No ads, anywhere", "A clean BingeHoney on every page."],
  ["Episode tracking", "Tick off every episode, mark whole seasons, see exactly where you left off."],
  ["Up next", "All the series you're watching in one place, with the next episode and new air dates."],
  ["My streaming services", "See what's on your Netflix, Prime, Disney+ and more, and filter by it."],
  ["Diary and your own ratings", "Rate series 1 to 10, log dates, rewatches and private notes."],
  ["Advanced filters", "Combine or hide genres, pick episode length and language, hide what you've seen."],
  ["Smart spin", "A random pick from your To-watch list or your services."],
  ["Follow actors and creators", "See how many of their series you've watched and what's coming next."],
  ["Your own lists, shareable", "Make lists and send them to friends with a link."],
  ["Stats and BingeHoney Wrapped", "Your year in series: episodes, hours, favourites, as an image to share."],
  ["Import and export", "Bring your history from IMDb or any CSV. Export to Excel."],
  ["Theme music", "Each series' opening theme plays softly when you open it. One tap to mute."],
  ["Themes", "Colour themes, pure black mode and a compact poster grid."],
  ["Support an indie developer", "Every subscription keeps BingeHoney growing."]
];
function renderProModal(reason) {
  const box = $("#proBox"), p = isPro();
  const plan = (name, price, per, url, note, best) => `<div class="plan${best ? " best" : ""}${per === "once" ? " life" : ""}">${best ? `<span class="ribbon">2 months free</span>` : ""}${per === "once" ? `<span class="ribbon dark">Best value</span>` : ""}<h3>${name}</h3><div class="price">${esc(price)}<small>/${per}</small></div><p class="mut">${note}</p>${url ? `<a class="btn" href="${esc(url)}" target="_blank" rel="noopener">Choose ${name.toLowerCase()}</a>` : `<button class="btn" disabled>Available soon</button>`}</div>`;
  const perMonth = (parseFloat(String(PRO.PRICE_YEARLY).replace(/[^\d.]/g, "")) / 12).toFixed(2);
  box.innerHTML = `<button class="x" data-close aria-label="Close">✕</button>
    <div class="prohead"><svg class="mark big" aria-hidden="true"><use href="#remote"/></svg><div><h2 id="proTitle">BingeHoney <b>Pro</b></h2>${reason ? `<p class="mut">${esc(reason)}</p>` : `<p class="mut">More honey, no ads.</p>`}</div></div>
    ${p ? `<div class="prook">${ICON.check}<div><b>You're Pro. Thank you!</b><span>${lic.owner ? "Owner mode on this browser" : `${lic.owner ? "Owner mode (signed in as the site owner)" : `${esc(lic.plan || "BingeHoney Pro")}${lic.email ? " · " + esc(lic.email) : ""} · key ending ${esc(String(lic.key).slice(-4))}`}`}</span></div></div>` : ""}
    <ul class="feats">${FEATURES.map(([t, d]) => `<li>${ICON.check}<div><b>${t}</b><span>${d}</span></div></li>`).join("")}<li class="soon"><span class="soontag">Coming later</span><div><b>Sync across devices and new-episode alerts</b><span>Get told when a new episode of a series you watch comes out, or when a series arrives on your services.</span></div></li></ul>
    ${p ? `<div class="proacts"><button class="btn ghost" id="proCheck">Check subscription</button><button class="btn ghost danger" id="proRemove">Remove Pro from this browser</button></div>` : `
    <div class="plans">${plan("Monthly", PRO.PRICE_MONTHLY, "month", PRO.MONTHLY_URL, "Cancel any time.", false)}${plan("Yearly", PRO.PRICE_YEARLY, "year", PRO.YEARLY_URL, `About $${perMonth} a month.`, true)}${PRO.PRICE_LIFETIME ? plan("Lifetime", PRO.PRICE_LIFETIME, "once", PRO.LIFETIME_URL, "Pay once, Pro forever.", false) : ""}</div>
    <form class="keyform" id="keyForm"><label for="proKey">Already bought Pro? Paste the license key from your receipt email:</label><div class="lmform"><input id="proKey" required placeholder="BINGE-XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX" autocomplete="off" spellcheck="false"><button class="btn" id="keyBtn">Activate</button></div><p class="err" id="keyErr" hidden></p></form>
    <p class="small">Payments are handled securely by Polar, who also take care of VAT. Prices in USD (EUR in Europe).</p>`}`;
  const kf = $("#keyForm");
  if (kf) kf.onsubmit = async e => {
    e.preventDefault(); const btn = $("#keyBtn"), err = $("#keyErr");
    btn.disabled = true; btn.textContent = "Checking…"; err.hidden = true;
    try { await activatePro($("#proKey").value.trim()); renderProModal(); toast("Welcome to BingeHoney Pro!"); }
    catch (x) { err.textContent = x.message; err.hidden = false; btn.disabled = false; btn.textContent = "Activate"; }
  };
  const pc = $("#proCheck"); if (pc) pc.onclick = async () => { pc.textContent = "Checking…"; await revalidatePro(true); renderProModal(); toast(isPro() ? "Subscription is active" : "Subscription not active"); };
  const pr = $("#proRemove"); if (pr) pr.onclick = () => { if (pr.dataset.sure) removePro(); else { pr.dataset.sure = 1; pr.textContent = "Click again to remove"; } };
}
function openPro(reason) { window.honeyTrack?.("pro_open"); renderProModal(typeof reason === "string" ? reason : ""); $("#proModal").hidden = false; }
document.addEventListener("click", e => { if (e.target.closest("[data-open-pro]")) { e.preventDefault(); openPro(); } });

/* ==========================================================
   Pro features: prefs/themes, services, filters, diary, follow,
   up next, wrapped, shareable lists, import/export
   ========================================================== */
const saveDb = () => store.set(DBKEY, db);
if (!db.prefs) db.prefs = { services: [], theme: "honey", oled: false, compact: false };
if (!db.prefs.services) db.prefs.services = [];
if (!db.people) db.people = {};

/* small request queue so we don't flood TMDB */
const queue = []; let qActive = 0;
function enqueue(fn) { return new Promise((res, rej) => { queue.push([fn, res, rej]); pump(); }); }
function pump() { while (qActive < 6 && queue.length) { const [fn, res, rej] = queue.shift(); qActive++; fn().then(res, rej).finally(() => { qActive--; pump(); }); } }
function download(blob, name) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 3000); }

/* ---------- themes ---------- */
const THEMES = { honey: ["#ffd60a", "#ffb703", "#3a3205"], orange: ["#ff9f1c", "#f08400", "#3b2505"], mint: ["#3ddc97", "#2bb47c", "#0f3326"], cyan: ["#33c3ff", "#1ea2dd", "#0b2c3b"], rose: ["#ff6b9a", "#e84f80", "#3b1222"] };
function applyPrefs() {
  const p = isPro() ? db.prefs : { theme: "honey", oled: false, compact: false };
  const t = THEMES[p.theme] || THEMES.honey, r = document.documentElement.style;
  r.setProperty("--y", t[0]); r.setProperty("--y2", t[1]); r.setProperty("--ydim", t[2]);
  document.body.classList.toggle("oled", !!p.oled);
  document.body.classList.toggle("compact", !!p.compact);
}

/* ---------- my streaming services ---------- */
let PROVIDERS = null;
async function loadProviders() {
  if (PROVIDERS && PROVIDERS.c === cfg.COUNTRY) return PROVIDERS.list;
  const d = await tmdb("/watch/providers/tv", { watch_region: cfg.COUNTRY });
  const pri = p => p.display_priorities?.[cfg.COUNTRY] ?? p.display_priority ?? 99;
  const list = (d.results || []).sort((a, b) => pri(a) - pri(b)).slice(0, 40);
  PROVIDERS = { c: cfg.COUNTRY, list };
  return list;
}
const myServices = () => isPro() ? (db.prefs.services || []) : [];
async function availability(id) {
  const d = await tmdb(`/tv/${id}/watch/providers`);
  const r = d.results?.[cfg.COUNTRY]; if (!r) return [];
  const svc = myServices(), out = [];
  for (const k of ["flatrate", "free", "ads"]) for (const p of r[k] || []) if (svc.includes(p.provider_id) && !out.some(x => x.provider_id === p.provider_id)) out.push(p);
  return out;
}
function markServiceBadges(container) {
  if (!container || !myServices().length) return;
  $$(".card[data-mid]", container).slice(0, 80).forEach(c => {
    if (c.dataset.svcChecked) return; c.dataset.svcChecked = "1";
    enqueue(() => availability(c.dataset.mid)).then(av => {
      if (!av.length || c.querySelector(".svc")) return;
      c.dataset.svc = "1";
      c.querySelector(".poster").insertAdjacentHTML("beforeend", `<span class="svc" title="On ${esc(av.map(p => p.provider_name).join(", "))}">${av.slice(0, 3).map(p => `<img src="${esc(IMG(p.logo_path, "w92"))}" alt="${esc(p.provider_name)}">`).join("")}</span>`);
    }).catch(() => {});
  });
}

/* ---------- advanced filters ---------- */
const adv = { inc: [], exc: [], rt: "", lang: "", svc: false, hideSeen: false, hideDown: false };
const LANGS = [["", "Any language"], ["en", "English"], ["el", "Greek"], ["fr", "French"], ["es", "Spanish"], ["it", "Italian"], ["de", "German"], ["ja", "Japanese"], ["ko", "Korean"], ["zh", "Chinese"], ["hi", "Hindi"], ["ru", "Russian"], ["tr", "Turkish"], ["sv", "Swedish"], ["da", "Danish"], ["no", "Norwegian"], ["pt", "Portuguese"], ["bg", "Bulgarian"]];
const RUNTIMES = [["", "Any episode length"], ["0-30", "Under 30 min"], ["30-45", "30 to 45 min"], ["45-60", "45 to 60 min"], ["60-999", "Over an hour"]];
const advCount = () => adv.inc.length + adv.exc.length + (adv.rt ? 1 : 0) + (adv.lang ? 1 : 0) + (adv.svc ? 1 : 0) + (adv.hideSeen ? 1 : 0) + (adv.hideDown ? 1 : 0);
function renderAdv() {
  const n = advCount();
  $("#moreFilters").innerHTML = `More filters${n && isPro() ? ` <b>${n}</b>` : ""}${isPro() ? "" : ` <span class="protag">${ICON.lock}PRO</span>`}`;
  const pnl = $("#advPanel"); if (pnl.hidden) return;
  const chips = (arr, key) => GENRES.map(g => `<button type="button" class="chip sm" data-adv="${key}" data-g="${g.id}" aria-pressed="${arr.includes(g.id)}">${esc(g.name)}</button>`).join("");
  pnl.innerHTML = `<div class="advgrid">
    <div><h3>Must have all of these genres</h3><div class="chips">${chips(adv.inc, "inc")}</div></div>
    <div><h3>Hide these genres</h3><div class="chips">${chips(adv.exc, "exc")}</div></div></div>
    <div class="advrow">
      <label>Episode length<select id="aRt">${RUNTIMES.map(([v, l]) => `<option value="${v}" ${adv.rt === v ? "selected" : ""}>${l}</option>`).join("")}</select></label>
      <label>Original language<select id="aLang">${LANGS.map(([v, l]) => `<option value="${v}" ${adv.lang === v ? "selected" : ""}>${l}</option>`).join("")}</select></label>
      <label class="tog"><input type="checkbox" id="aSvc" ${adv.svc ? "checked" : ""}> Only on my services${myServices().length ? "" : " (choose them in ⚙ Settings)"}</label>
      <label class="tog"><input type="checkbox" id="aSeen" ${adv.hideSeen ? "checked" : ""}> Hide series I've finished</label>
      <label class="tog"><input type="checkbox" id="aDown" ${adv.hideDown ? "checked" : ""}> Hide series I disliked</label>
      <button type="button" class="btn ghost" id="aReset">Reset</button>
    </div>`;
}
$("#moreFilters").onclick = () => {
  if (!isPro()) return openPro("Advanced filters are part of BingeHoney Pro.");
  const p = $("#advPanel"); p.hidden = !p.hidden; $("#moreFilters").setAttribute("aria-pressed", !p.hidden); renderAdv();
};
$("#advPanel").onclick = e => {
  const b = e.target.closest("[data-adv]");
  if (b) {
    const g = +b.dataset.g, key = b.dataset.adv, other = key === "inc" ? "exc" : "inc";
    adv[key] = adv[key].includes(g) ? adv[key].filter(x => x !== g) : [...adv[key], g];
    adv[other] = adv[other].filter(x => x !== g);
    renderAdv(); browse(true); return;
  }
  if (e.target.id === "aReset") { Object.assign(adv, { inc: [], exc: [], rt: "", lang: "", svc: false, hideSeen: false, hideDown: false }); renderAdv(); browse(true); }
};
$("#advPanel").onchange = e => {
  const t = e.target;
  if (t.id === "aRt") adv.rt = t.value; if (t.id === "aLang") adv.lang = t.value;
  if (t.id === "aSvc") adv.svc = t.checked; if (t.id === "aSeen") adv.hideSeen = t.checked; if (t.id === "aDown") adv.hideDown = t.checked;
  renderAdv(); browse(true);
};
function applyAdv(p, f) {
  if (!isPro()) return;
  const inc = [...new Set([f.g, ...adv.inc].filter(Boolean).map(String))];
  if (inc.length) p.with_genres = inc.join(",");
  if (adv.exc.length) p.without_genres = adv.exc.join(",");
  if (adv.rt) { const [a, b] = adv.rt.split("-").map(Number); if (a) p["with_runtime.gte"] = a; if (b < 999) p["with_runtime.lte"] = b; }
  if (adv.lang) p.with_original_language = adv.lang;
  if (adv.svc && myServices().length) { p.with_watch_providers = myServices().join("|"); p.watch_region = cfg.COUNTRY; p.with_watch_monetization_types = "flatrate|free|ads"; }
}
function advClient(list, searchMode) {
  if (!isPro()) return list;
  return list.filter(m => {
    const s = st(String(m.id));
    if (adv.hideSeen && s.w === "seen") return false;
    if (adv.hideDown && s.v === -1) return false;
    if (searchMode) {
      const g = m.genre_ids || [];
      if (adv.inc.some(x => !g.includes(x)) || adv.exc.some(x => g.includes(x))) return false;
      if (adv.lang && m.original_language !== adv.lang) return false;
    }
    return true;
  });
}

/* ---------- diary & my rating (series page) ---------- */
function renderDiaryBox(m) {
  const box = $("#myDiary"); if (!box) return;
  if (!isPro()) { box.innerHTML = `<div class="diary locked"><div><b>Your diary</b><span class="mut">Rate it 1 to 10, log the day you finished it and keep private notes.</span></div><button class="btn ghost" data-open-pro>${ICON.lock} Unlock with Pro</button></div>`; return; }
  const id = String(m.id), my = st(id).my || {};
  box.innerHTML = `<div class="diary"><div class="dhead"><h3>Your diary</h3><span class="mut">${my.rating ? `You rated it <b>${my.rating}/10</b>` : "Not rated yet"}</span></div>
    <div class="stars" role="group" aria-label="Your rating">${Array.from({ length: 10 }, (_, i) => `<button class="st${my.rating > i ? " on" : ""}" data-rate="${i + 1}" aria-label="${i + 1} out of 10" title="${i + 1}/10">${ICON.star}</button>`).join("")}${my.rating ? `<button class="linkbtn clr" data-rate="0">Clear</button>` : ""}</div>
    <div class="drow"><label>Finished on <input type="date" id="dDate" value="${esc(my.date || "")}" max="${todayStr()}"></label><button class="btn ghost sm" id="dToday">Today</button>
      <div class="rew"><span>Rewatched</span><button class="btn ghost sm" data-rew="-1" aria-label="One less">−</button><b>${my.rewatch || 0}</b><button class="btn ghost sm" data-rew="1" aria-label="One more">+</button></div></div>
    <textarea id="dNotes" rows="3" maxlength="2000" placeholder="Private notes: best episode, who you binged it with…">${esc(my.notes || "")}</textarea></div>`;
  const save = (patch, markSeen) => { const extra = { my: Object.assign({}, st(id).my || {}, patch) }; if (markSeen && st(id).w !== "seen") extra.w = "seen"; setState(id, extra); };
  box.onclick = e => {
    const r = e.target.closest("[data-rate]");
    if (r) { const v = +r.dataset.rate; save({ rating: v || undefined, date: (st(id).my || {}).date || (v ? todayStr() : undefined) }, !!v); renderDiaryBox(m); toast(v ? `Rated ${v}/10` : "Rating cleared"); }
    const w = e.target.closest("[data-rew]");
    if (w) { save({ rewatch: Math.max(0, ((st(id).my || {}).rewatch || 0) + +w.dataset.rew) }); renderDiaryBox(m); }
  };
  $("#dToday").onclick = () => { save({ date: todayStr() }, true); renderDiaryBox(m); toast("Logged as finished today"); };
  $("#dDate").onchange = e => save({ date: e.target.value || undefined }, !!e.target.value);
  let nt; $("#dNotes").oninput = e => { clearTimeout(nt); nt = setTimeout(() => save({ notes: e.target.value }), 500); };
}
function diaryHTML() {
  // series entries (rating / finished date / notes) plus one entry per day you watched episodes
  const rows = [];
  for (const m of Object.values(db.shows)) {
    if (m.my && (m.my.date || m.my.rating || m.my.notes)) rows.push({ m, date: m.my.date || "", kind: "show" });
    const byDay = {};
    for (const [sn, eps] of Object.entries(m.eps || {})) for (const [e, d] of Object.entries(eps)) if (/^\d{4}-/.test(d)) (byDay[d] = byDay[d] || []).push([+sn, +e]);
    for (const [d, list] of Object.entries(byDay)) rows.push({ m, date: d, kind: "eps", list: list.sort((a, b) => a[0] - b[0] || a[1] - b[1]) });
  }
  if (!rows.length) return `<div class="empty">Your diary is empty. Tick off episodes on a series page, or rate a series and log when you finished it.</div>`;
  rows.sort((a, b) => b.date.localeCompare(a.date) || (a.kind === "show" ? -1 : 1));
  let lastM = "";
  return `<div class="diarylist">${rows.slice(0, 400).map(({ m, date, kind, list }) => {
    const mon = date ? new Date(date + "T12:00").toLocaleDateString("en-US", { month: "long", year: "numeric" }) : "No date";
    const head = mon !== lastM ? `<h3 class="dmon">${mon}</h3>` : ""; lastM = mon;
    const what = kind === "eps" ? `<span class="dn">${list.length === 1 ? `Watched ${SE(...list[0])}` : `Watched ${list.length} episodes · ${SE(...list[0])} to ${SE(...list[list.length - 1])}`}</span>`
      : `<span class="dn">${m.w === "seen" ? "Finished the series" : "Series entry"}${m.my.notes ? " · " + esc(m.my.notes.slice(0, 160)) : ""}</span>`;
    return head + `<a class="dentry" href="#show/${m.id}"><span class="dday">${date ? +date.slice(8) : "–"}</span>${m.p ? `<img src="${esc(IMG(m.p, "w92"))}" alt="" loading="lazy">` : `<span class="dimg"></span>`}<span class="dt"><b>${esc(m.t)}</b> <small>${esc(m.y || "")}</small>${what}</span>${kind === "show" && m.my.rewatch ? `<span class="rwb" title="Rewatches">↻ ${m.my.rewatch}</span>` : ""}${kind === "show" && m.my.rating ? `<span class="myr">${ICON.star} ${m.my.rating}</span>` : ""}</a>`;
  }).join("")}</div>`;
}

/* ---------- follow actors & creators ---------- */
let curPerson = null;
const seenShow = id => { const s = st(String(id)); return s.w === "seen" || s.w === "on" || !!epCount(s); };
function filmography(p) {
  const dept = p.known_for_department || "Acting", seen = new Set();
  const src = dept === "Acting" ? (p.tv_credits?.cast || []) : (p.tv_credits?.crew || []).filter(c => c.department === dept || c.department === "Creator");
  return src.filter(c => !seen.has(c.id) && seen.add(c.id));
}
function followBtn(p) {
  const on = !!db.people[p.id];
  return `<button class="btn ${on ? "" : "ghost"}" data-follow="${p.id}">${on ? ICON.check + "Following" : "+ Follow"}${isPro() ? "" : ` <span class="protag">${ICON.lock}PRO</span>`}</button>`;
}
function personExtras(p) {
  curPerson = p;
  const films = filmography(p), today = todayStr();
  const released = films.filter(c => c.first_air_date && c.first_air_date <= today);
  const upcoming = films.filter(c => !c.first_air_date || c.first_air_date > today).sort((a, b) => (a.first_air_date || "9999").localeCompare(b.first_air_date || "9999")).slice(0, 6);
  const nSeen = released.filter(c => seenShow(c.id)).length, pct = released.length ? Math.round(nSeen / released.length * 100) : 0;
  const what = p.known_for_department === "Directing" ? "series they directed" : p.known_for_department === "Writing" ? "series they wrote for" : (!p.known_for_department || p.known_for_department === "Acting") ? "series they acted in" : "of their series";
  return `<div class="pextra"><span id="followWrap">${followBtn(p)}</span>${isPro() ? `<div class="prog"><div class="ptxt">You've seen <b>${nSeen}</b> of ${released.length} ${what}</div><div class="track"><i style="width:${pct}%"></i></div></div>` : ""}</div>
    ${isPro() && upcoming.length ? `<div class="upc"><h3>Coming soon</h3>${upcoming.map(c => `<a class="upr" href="#show/${c.id}"><b>${esc(c.name)}</b><span>${c.first_air_date ? esc(longDate(c.first_air_date)) : "Date not announced"}</span></a>`).join("")}</div>` : ""}`;
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-follow]"); if (!b) return;
  if (!isPro()) return openPro("Following actors and creators is part of BingeHoney Pro.");
  const id = b.dataset.follow;
  if (db.people[id]) { delete db.people[id]; toast("Unfollowed"); }
  else if (curPerson && String(curPerson.id) === id) { db.people[id] = { name: curPerson.name, img: curPerson.profile_path, dept: curPerson.known_for_department, at: Date.now() }; toast(`Following ${curPerson.name}`); }
  saveDb();
  const w = $("#followWrap"); if (w && curPerson) w.innerHTML = followBtn(curPerson);
  if (!$("#home").hidden) renderList();
});
function peopleHTML() {
  const ps = Object.entries(db.people).sort((a, b) => b[1].at - a[1].at);
  if (!ps.length) return `<div class="empty">You don't follow anyone yet. Open an actor or creator and press Follow.</div>`;
  setTimeout(fillPeopleProgress, 0);
  return `<div class="pgrid">${ps.map(([id, p]) => `<button class="pcard" data-person="${id}"><span class="pimg">${p.img ? `<img src="${esc(IMG(p.img, "w185"))}" alt="" loading="lazy">` : `<span class="initial">${esc((p.name || "?")[0])}</span>`}</span><span class="pinfo"><b>${esc(p.name)}</b><small>${esc(p.dept || "")}</small><span class="track"><i data-pp="${id}" style="width:0"></i></span><small data-pt="${id}">Checking…</small></span></button>`).join("")}</div>`;
}
function fillPeopleProgress() {
  for (const id of Object.keys(db.people)) enqueue(() => tmdb(`/person/${id}`, { append_to_response: "tv_credits" })).then(p => {
    const today = todayStr(), all = filmography(p), films = all.filter(c => c.first_air_date && c.first_air_date <= today);
    const n = films.filter(c => seenShow(c.id)).length;
    const nxt = all.filter(c => c.first_air_date > today).sort((a, b) => a.first_air_date.localeCompare(b.first_air_date))[0];
    const bar = $(`[data-pp="${id}"]`), t = $(`[data-pt="${id}"]`); if (!bar) return;
    bar.style.width = (films.length ? n / films.length * 100 : 0) + "%";
    t.textContent = `Watched ${n} of ${films.length}${nxt ? ` · next: ${nxt.name} (${year(nxt.first_air_date)})` : ""}`;
  }).catch(() => {});
}

/* ---------- BingeHoney Wrapped ---------- */
const seenYear = m => (m.my?.date || (m.w === "seen" && m.at ? String(new Date(m.at).getFullYear()) : "")).slice(0, 4);
const epYears = m => Object.values(m.eps || {}).flatMap(x => Object.values(x)).filter(d => /^\d{4}/.test(d)).map(d => d.slice(0, 4));
let wrapYear = String(THIS_YEAR);
function wrapData(y) {
  const rows = [];
  for (const m of Object.values(db.shows)) {
    let n = epYears(m).filter(x => x === y).length;
    if (!n && !epCount(m) && m.w === "seen" && seenYear(m) === y) n = m.ne || 0; // finished without ticking episodes
    if (n) rows.push({ m, n });
  }
  const shows = rows.map(r => r.m);
  const cnt = f => { const c = {}; shows.forEach(m => [].concat(f(m) || []).forEach(k => { if (k) c[k] = (c[k] || 0) + 1; })); return Object.entries(c).sort((a, b) => b[1] - a[1]); };
  const top = [...rows].sort((a, b) => ((b.m.my?.rating || 0) - (a.m.my?.rating || 0)) || (b.n - a.n) || ((b.m.v || 0) - (a.m.v || 0))).slice(0, 5).map(r => r.m);
  const binge = [...rows].sort((a, b) => b.n - a.n)[0];
  return { y, n: shows.length, eps: rows.reduce((a, r) => a + r.n, 0), mins: rows.reduce((a, r) => a + r.n * (r.m.ert || 0), 0), genres: cnt(m => m.g).slice(0, 3), actor: cnt(m => m.c)[0], creator: cnt(m => m.d)[0], top, binge, finished: shows.filter(m => m.w === "seen").length };
}
function wrappedHTML() {
  const years = [...new Set([String(THIS_YEAR), ...Object.values(db.shows).flatMap(m => [...epYears(m), m.w === "seen" ? seenYear(m) : ""]).filter(Boolean)])].sort().reverse();
  const w = wrapData(wrapYear);
  return `<div class="wraptools"><label>Year <select id="wrapYear">${years.map(y => `<option ${y === wrapYear ? "selected" : ""}>${y}</option>`).join("")}</select></label><button class="btn" id="wrapDl">Download image</button><button class="btn ghost" id="wrapShare">${ICON.share}Share</button></div>
  <div class="wrapcard"><div class="wtop"><svg class="mark big" aria-hidden="true"><use href="#remote"/></svg><div><div class="wy">${esc(w.y)}</div><div class="wsub">My year in series</div></div></div>
    ${w.n ? `<div class="kpis"><div class="kpi"><b>${fmtNum(w.eps)}</b><span>episodes watched</span></div><div class="kpi"><b>${Math.round(w.mins / 60)}<small>h</small></b><span>of TV</span></div><div class="kpi"><b>${w.n}<small> / ${w.finished}</small></b><span>series watched / finished</span></div></div>
    <div class="wfacts">${w.binge ? `<p>Biggest binge: <b>${esc(w.binge.m.t)}</b> (${w.binge.n} episodes)</p>` : ""}${w.genres.length ? `<p>Top genres: <b>${w.genres.map(g => esc(g[0])).join(", ")}</b></p>` : ""}${w.actor && w.actor[1] > 1 ? `<p>Most watched actor: <b>${esc(w.actor[0])}</b> (${w.actor[1]} series)</p>` : ""}${w.creator && w.creator[1] > 1 ? `<p>Favourite creator: <b>${esc(w.creator[0])}</b> (${w.creator[1]} series)</p>` : ""}</div>
    <h3>My top ${Math.min(5, w.top.length)}</h3><div class="wposters">${w.top.map((m, i) => `<a href="#show/${m.id}"><span class="wn">${i + 1}</span>${m.p ? `<img src="${esc(IMG(m.p))}" alt="">` : `<span class="noimg">${esc(m.t)}</span>`}<small>${esc(m.t)}</small></a>`).join("")}</div>`
    : `<p class="mut">No episodes watched in ${esc(w.y)} yet. Tick off episodes on series pages (Pro) to build your Wrapped.</p>`}
    <p class="small">Actor and creator stats count series whose page you opened.</p></div>`;
}
function wireWrapped() {
  const ys = $("#wrapYear"); if (!ys) return;
  ys.onchange = () => { wrapYear = ys.value; renderList(); };
  $("#wrapDl").onclick = async () => { const b = await wrapBlob(); if (b) download(b, `bingehoney-wrapped-${wrapYear}.png`); };
  $("#wrapShare").onclick = async () => {
    const b = await wrapBlob(); if (!b) return;
    const f = new File([b], `bingehoney-wrapped-${wrapYear}.png`, { type: "image/png" });
    try { if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: `My ${wrapYear} in series`, text: "My year in series on BingeHoney" }); return; } } catch (e) { if (e.name === "AbortError") return; }
    download(b, f.name); toast("Image downloaded. Share it from your files.");
  };
}
function loadImg(src) { return new Promise(res => { const i = new Image(); i.crossOrigin = "anonymous"; const t = setTimeout(() => res(null), 5000); i.onload = () => { clearTimeout(t); res(i); }; i.onerror = () => { clearTimeout(t); res(null); }; i.src = src; }); }
async function wrapBlob() {
  toast("Making your image…");
  try { await document.fonts.load("80px Anton"); } catch {}
  const w = wrapData(wrapYear);
  const make = async posters => {
    const W = 1080, H = 1350, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const x = cv.getContext("2d"), Y = getComputedStyle(document.documentElement).getPropertyValue("--y").trim() || "#ffd60a";
    const hex = (cx, cy, r) => { x.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i; x.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a)); } x.closePath(); };
    const rr = (a, b, c, d, r) => { x.beginPath(); x.roundRect ? x.roundRect(a, b, c, d, r) : x.rect(a, b, c, d); };
    x.fillStyle = "#0a0a0a"; x.fillRect(0, 0, W, H);
    x.strokeStyle = "rgba(255,214,10,.06)"; x.lineWidth = 3;
    for (let r = 0; r < 18; r++) for (let c = 0; c < 17; c++) { hex(c * 69, r * 80 + (c % 2 ? 40 : 0), 46); x.stroke(); }
    // the BingeHoney remote (same shapes as assets/logo.svg, scaled to 102px tall)
    x.save(); x.translate(84, 60); x.scale(.18, .18);
    x.fillStyle = "#FDBA12"; rr(0, 0, 288, 564, 74); x.fill();
    x.fillStyle = "#0a0a0a"; x.beginPath(); x.arc(143, 84, 50, 0, 7); x.fill();
    x.strokeStyle = "#FDBA12"; x.lineWidth = 10; x.lineCap = "round"; x.beginPath(); x.arc(143, 88, 26, -Math.PI / 2 + .66, -Math.PI / 2 - .66 + Math.PI * 2); x.stroke();
    x.beginPath(); x.moveTo(143, 55); x.lineTo(143, 87); x.stroke();
    const hexP = (cx, cy, r) => { x.beginPath(); for (let i = 0; i < 6; i++) { const a = (-90 + 60 * i) * Math.PI / 180; x.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a)); } x.closePath(); };
    x.fillStyle = "#0a0a0a"; x.strokeStyle = "#0a0a0a"; x.lineJoin = "round";
    [[143, 206, 42], [83, 294, 46], [204, 294, 46], [143, 381, 42], [83, 468, 47], [204, 468, 47]].forEach(([cx, cy, r]) => { hexP(cx, cy, r); x.fill(); x.stroke(); });
    x.restore();
    x.textBaseline = "middle"; x.font = "60px Anton, Impact, sans-serif"; x.fillStyle = "#fff"; x.fillText("BINGE", 156, 114); x.fillStyle = Y; x.fillText("HONEY", 156 + x.measureText("BINGE").width, 114);
    x.textBaseline = "alphabetic"; x.fillStyle = Y; x.font = "170px Anton, Impact, sans-serif"; x.fillText(w.y, 64, 360);
    x.fillStyle = "#fff"; x.font = "64px Anton, Impact, sans-serif"; x.fillText("MY YEAR IN SERIES", 66, 445);
    [[fmtNum(w.eps), w.eps === 1 ? "episode watched" : "episodes watched"], [Math.round(w.mins / 60) + "h", "of TV"], [String(w.n), w.n === 1 ? "series watched" : "series watched"]].forEach(([big, lab], i) => {
      const bx = 64 + i * 324, by = 490; x.fillStyle = "#181818"; rr(bx, by, 300, 170, 22); x.fill();
      x.fillStyle = Y; x.font = "86px Anton, Impact, sans-serif"; x.fillText(big, bx + 26, by + 104);
      x.fillStyle = "#b9b4a8"; x.font = "600 28px Inter, Arial, sans-serif"; x.fillText(lab, bx + 26, by + 146);
    });
    let ty = 730; x.font = "600 34px Inter, Arial, sans-serif";
    const line = (lab, val) => { if (!val) return; x.fillStyle = "#b9b4a8"; x.fillText(lab, 66, ty); x.fillStyle = "#fff"; x.fillText(val.length > 34 ? val.slice(0, 33) + "…" : val, 66 + x.measureText(lab).width + 12, ty); ty += 56; };
    line("Biggest binge:", w.binge ? `${w.binge.m.t} (${w.binge.n} eps)` : ""); line("Top genres:", w.genres.map(g => g[0]).join(", ")); line("Favourite actor:", w.actor?.[1] > 1 ? w.actor[0] : ""); line("Favourite creator:", w.creator?.[1] > 1 ? w.creator[0] : "");
    const py = 940, pw = 180, ph = 270;
    w.top.forEach((m, i) => {
      const px = 64 + i * 196; x.fillStyle = "#1d1d1d"; rr(px, py, pw, ph, 14); x.fill();
      const im = posters[i]; if (im) { x.save(); rr(px, py, pw, ph, 14); x.clip(); x.drawImage(im, px, py, pw, ph); x.restore(); }
      else { x.fillStyle = Y; x.font = "26px Anton, Impact, sans-serif"; x.fillText((m.t || "").slice(0, 12), px + 12, py + 140); }
      x.fillStyle = Y; x.beginPath(); x.arc(px + 26, py + 26, 22, 0, 7); x.fill(); x.fillStyle = "#000"; x.font = "28px Anton, Impact, sans-serif"; x.textAlign = "center"; x.fillText(i + 1, px + 26, py + 37); x.textAlign = "left";
    });
    x.fillStyle = "#8f8a7e"; x.font = "600 28px Inter, Arial, sans-serif"; x.fillText("bingehoney.com", 64, 1290);
    return new Promise(res => { try { cv.toBlob(b => res(b), "image/png"); } catch { res(null); } });
  };
  const posters = await Promise.all(w.top.map(m => m.p ? loadImg(IMG(m.p)) : null));
  return (await make(posters)) || (await make([])); // falls back to no posters if images can't be used
}

/* ---------- shareable lists ---------- */
const b64e = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const b64d = s => decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/"))));
async function shareListLink(name, ids) {
  if (!isPro()) return openPro("Sharing lists is part of BingeHoney Pro.");
  if (!ids.length) return toast("This list is empty");
  const url = location.origin + location.pathname + "#list/" + b64e(JSON.stringify({ n: name, i: ids.slice(0, 120).map(Number) }));
  try { if (navigator.share) { await navigator.share({ title: `${name} · BingeHoney`, url }); return; } } catch (e) { if (e.name === "AbortError") return; }
  try { await navigator.clipboard.writeText(url); toast("List link copied"); } catch { prompt("Copy this link:", url); }
}
async function showSharedList(code) {
  const pg = $("#moviePage"); let data;
  try { data = JSON.parse(b64d(code)); } catch { pg.innerHTML = `<div class="sec"><div class="empty">This list link is broken.</div><p><a class="btn" href="#">Back to BingeHoney</a></p></div>`; return; }
  const ids = (data.i || []).filter(n => Number.isInteger(n)).slice(0, 120), name = String(data.n || "Shared list").slice(0, 60);
  document.title = `${name} · BingeHoney`; window.scrollTo(0, 0);
  pg.innerHTML = `<section class="sec sharedhead"><a class="back" href="#">‹ Back to BingeHoney</a><p class="mut">A series list shared on BingeHoney</p><h1 class="lh">${esc(name)}</h1><p class="mut">${ids.length} series</p><div class="myvote"><button class="btn" id="saveShared">${ICON.list}Save to my lists${isPro() ? "" : ` <span class="protag">${ICON.lock}PRO</span>`}</button></div></section><section class="sec"><div class="grid" id="sharedGrid">${skeletons(Math.min(ids.length, 12))}</div></section><div class="pad"></div>`;
  const movies = (await Promise.all(ids.map(id => enqueue(() => tmdb(`/tv/${id}`)).catch(() => null)))).filter(Boolean);
  const g = $("#sharedGrid"); if (!g) return;
  g.innerHTML = movies.map(m => card(m)).join("") || `<div class="empty">No series found.</div>`;
  $("#saveShared").onclick = () => {
    if (!isPro()) return openPro("Saving lists is part of BingeHoney Pro.");
    const k = "l" + Date.now().toString(36);
    db.lists[k] = { name, ids: movies.map(m => String(m.id)), at: Date.now() };
    movies.forEach(m => { const id = String(m.id); db.shows[id] = Object.assign({ id }, db.shows[id] || {}, MOV.get(id), { at: db.shows[id]?.at || Date.now() }); });
    saveDb(); counts(); toast(`Saved “${name}” to your lists`);
  };
}

/* ---------- CSV export / IMDb & CSV import ---------- */
function exportCSV() {
  if (!isPro()) return openPro("Export to Excel is part of BingeHoney Pro.");
  const listsOf = id => Object.values(db.lists).filter(l => l.ids.includes(String(id))).map(l => l.name).join("; ");
  const lastEp = m => { let best = null; for (const [sn, eps] of Object.entries(m.eps || {})) for (const e of Object.keys(eps)) if (!best || +sn > best[0] || (+sn === best[0] && +e > best[1])) best = [+sn, +e]; return best ? SE(...best) : ""; };
  const rows = [["TMDB ID", "Title", "First aired", "Status", "Liked", "My rating", "Finished on", "Rewatches", "Notes", "Lists", "Episodes watched", "Furthest episode", "Seasons", "Episodes", "Genres", "Channels", "Episode runtime (min)", "TMDB score", "Link"]];
  Object.values(db.shows).forEach(m => rows.push([m.id, m.t, m.y, FLAG[m.w] || "", m.v === 1 ? "Liked" : m.v === -1 ? "Disliked" : "", m.my?.rating || "", m.my?.date || "", m.my?.rewatch || "", m.my?.notes || "", listsOf(m.id), epCount(m) || "", lastEp(m), m.ns || "", m.ne || "", (m.g || []).join("; "), (m.net || []).join("; "), m.ert || "", m.r ? Number(m.r).toFixed(1) : "", `https://www.themoviedb.org/tv/${m.id}`]));
  const csv = "﻿" + rows.map(r => r.map(v => { v = String(v ?? ""); return /[",\n;]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v; }).join(",")).join("\r\n");
  download(new Blob([csv], { type: "text/csv;charset=utf-8" }), `bingehoney-${todayStr()}.csv`);
}
function parseCSV(t) {
  const rows = []; let row = [], f = "", q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true; else if (c === ",") { row.push(f); f = ""; }
    else if (c === "\n") { row.push(f); rows.push(row); row = []; f = ""; } else if (c !== "\r") f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  return rows.filter(r => r.some(x => x.trim()));
}
async function importCSV(file) {
  let rows;
  try { rows = parseCSV((await file.text()).replace(/^﻿/, "")); } catch { return toast("Couldn't read that file"); }
  const head = (rows.shift() || []).map(h => h.trim()), ix = n => head.indexOf(n);
  const isImdb = ix("Const") >= 0, tcol = ["Title", "Name", "Series", "Show", "title", "name"].find(n => ix(n) >= 0), isGen = !isImdb && !!tcol;
  const box = $("#listBox"); $("#listModal").hidden = false;
  if (!isImdb && !isGen) { box.innerHTML = `<button class="x" data-close aria-label="Close">✕</button><h2 class="mh">Import</h2><p class="mut">This file doesn't look like an IMDb export or a list of series. Use ratings.csv or your watchlist export from IMDb, or any CSV with a “Title” column (and optionally “Year”).</p>`; return; }
  if (isImdb && ix("Title Type") >= 0) rows = rows.filter(r => /tv\s*(series|mini)/i.test(r[ix("Title Type")] || ""));
  rows = rows.slice(0, 3000);
  const src = isImdb ? "IMDb" : "your file", guessTo = /watchlist/i.test(file.name);
  box.innerHTML = `<button class="x" data-close aria-label="Close">✕</button><h2 class="mh">Import from ${src}</h2><p>Found <b>${rows.length}</b> series in <b>${esc(file.name)}</b>${isImdb ? " (movies are skipped)" : ""}. Add them as:</p><div class="proacts"><button class="btn${guessTo ? " ghost" : ""}" data-imp="seen">${ICON.seen}Finished</button><button class="btn ghost" data-imp="on">${ICON.on}Watching</button><button class="btn${guessTo ? "" : " ghost"}" data-imp="to">${ICON.to}To watch</button></div><p class="small">IMDb ratings and dates are copied into your diary.</p>`;
  box.onclick = async e => {
    const b = e.target.closest("[data-imp]"); if (!b) return; box.onclick = null;
    const as = b.dataset.imp; let done = 0, ok = 0; const miss = [];
    box.innerHTML = `<h2 class="mh">Importing from ${src}…</h2><div class="track big"><i id="impBar" style="width:0"></i></div><p class="mut" id="impTxt">Matching 0 of ${rows.length}</p>`;
    const val = (r, n) => (ix(n) >= 0 ? (r[ix(n)] || "").trim() : "");
    await Promise.all(rows.map(r => enqueue(async () => {
      let m = null; const title = isImdb ? val(r, "Title") : val(r, tcol), yr = val(r, "Year") || val(r, "year");
      try {
        if (isImdb) { const tt = val(r, "Const"); if (/^tt\d+$/.test(tt)) m = (await tmdb(`/find/${tt}`, { external_source: "imdb_id" })).tv_results?.[0]; }
        if (!m && title) { m = (yr ? (await tmdb("/search/tv", { query: title, first_air_date_year: yr.slice(0, 4) })).results?.[0] : null) || (await tmdb("/search/tv", { query: title })).results?.[0]; }
      } catch {}
      if (m) {
        remember(m); const id = String(m.id), cur = db.shows[id] || {};
        const rating = isImdb ? +val(r, "Your Rating") || 0 : Math.round(+val(r, "Rating") || 0);
        const date = (isImdb ? val(r, "Date Rated") : val(r, "Date")).slice(0, 10);
        const patch = { w: as === "to" && (cur.w === "seen" || cur.w === "on") ? cur.w : as };
        if (as === "seen" && (rating || date)) patch.my = Object.assign({}, cur.my || {}, rating ? { rating } : {}, /^\d{4}-\d\d-\d\d$/.test(date) ? { date } : {});
        db.shows[id] = Object.assign({ id }, cur, MOV.get(id), patch, { at: Date.now() }); ok++;
      } else miss.push(title + (yr ? ` (${yr})` : ""));
      done++;
      const bar = $("#impBar"); if (bar) { bar.style.width = done / rows.length * 100 + "%"; $("#impTxt").textContent = `Matching ${done} of ${rows.length}`; }
    })));
    saveDb(); counts(); renderList();
    box.innerHTML = `<button class="x" data-close aria-label="Close">✕</button><h2 class="mh">Import finished</h2><p>Added <b>${ok}</b> series to <b>${FLAG[as]}</b>.</p>${miss.length ? `<details><summary>${miss.length} couldn't be matched</summary><p class="small">${miss.slice(0, 200).map(esc).join("<br>")}</p></details>` : ""}`;
  };
}

/* ---------- Pro settings (inside ⚙ Settings) ---------- */
async function renderProSettings() {
  const box = $("#proSettings"); if (!box) return;
  if (!isPro()) { box.innerHTML = `<div class="diary locked"><div><b>Pro settings</b><span class="mut">Pick your streaming services, colour themes, pure black mode and a compact grid.</span></div><button type="button" class="btn ghost" data-open-pro>${ICON.lock} Pro</button></div>`; return; }
  box.innerHTML = `<h3 class="psh">My streaming services <small>${esc(COUNTRIES[cfg.COUNTRY] || cfg.COUNTRY)}</small></h3><div class="svcgrid" id="svcGrid"><p class="mut">Loading services…</p></div>
    <h3 class="psh">Theme colour</h3><div class="themes">${Object.entries(THEMES).map(([k, t]) => `<button type="button" class="sw${db.prefs.theme === k ? " on" : ""}" data-theme="${k}" style="--c:${t[0]}" aria-label="${k} theme" title="${k}"></button>`).join("")}</div>
    <label class="tog"><input type="checkbox" id="pOled" ${db.prefs.oled ? "checked" : ""}> Pure black background (saves battery on OLED phones)</label>
    <label class="tog"><input type="checkbox" id="pCompact" ${db.prefs.compact ? "checked" : ""}> Compact poster grid (more posters, no titles)</label>
    <label class="tog"><input type="checkbox" id="pMusic" ${db.prefs.mute ? "" : "checked"}> Play theme music on series pages</label>`;
  box.onclick = e => {
    const t = e.target.closest("[data-theme]");
    if (t) { db.prefs.theme = t.dataset.theme; saveDb(); applyPrefs(); $$(".sw", box).forEach(s => s.classList.toggle("on", s === t)); }
    const s = e.target.closest("[data-svc]");
    if (s) { const id = +s.dataset.svc, l = db.prefs.services, i = l.indexOf(id); if (i < 0) l.push(id); else l.splice(i, 1); s.classList.toggle("on", i < 0); saveDb(); }
  };
  $("#pOled").onchange = e => { db.prefs.oled = e.target.checked; saveDb(); applyPrefs(); };
  $("#pCompact").onchange = e => { db.prefs.compact = e.target.checked; saveDb(); applyPrefs(); };
  $("#pMusic").onchange = e => { db.prefs.mute = !e.target.checked; saveDb(); if (db.prefs.mute) stopAudio(); };
  try {
    const list = await loadProviders();
    const g = $("#svcGrid"); if (g) g.innerHTML = list.map(p => `<button type="button" class="svcb${db.prefs.services.includes(p.provider_id) ? " on" : ""}" data-svc="${p.provider_id}" title="${esc(p.provider_name)}"><img src="${esc(IMG(p.logo_path, "w92"))}" alt="" loading="lazy"><span>${esc(p.provider_name)}</span></button>`).join("");
  } catch { const g = $("#svcGrid"); if (g) g.innerHTML = `<p class="mut">Couldn't load services right now.</p>`; }
}

/* ---------- mouse drag scrolling for every row ---------- */
(() => {
  let el = null, x0 = 0, s0 = 0, dx = 0, moved = false;
  const SEL = ".rail,.row,.cast,.svcgrid";
  document.addEventListener("pointerdown", e => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const t = e.target.closest(SEL); if (!t || t.scrollWidth <= t.clientWidth + 2) return;
    el = t; x0 = e.clientX; s0 = t.scrollLeft; moved = false;
  });
  document.addEventListener("pointermove", e => {
    if (!el) return;
    dx = e.clientX - x0;
    if (!moved && Math.abs(dx) > 6) { moved = true; el.classList.add("dragging"); }
    if (moved) { el.scrollLeft = s0 - dx; e.preventDefault(); }
  });
  const end = () => {
    if (!el) return; const t = el; el = null;
    if (!moved) return;
    t.classList.remove("dragging");
    if (t.id === "heroRail") {
      const w = t.clientWidth, n = t.children.length, i = Math.round(s0 / w) + (dx < -60 ? 1 : dx > 60 ? -1 : 0);
      t.scrollTo({ left: Math.max(0, Math.min(n - 1, i)) * w, behavior: "smooth" });
    }
    setTimeout(() => { moved = false; }, 0);
  };
  document.addEventListener("pointerup", end);
  document.addEventListener("pointercancel", end);
  window.addEventListener("click", e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  document.addEventListener("dragstart", e => { if (e.target.closest(SEL)) e.preventDefault(); });
})();

/* ---------- settings ---------- */
const sCountry = $("#sCountry");
sCountry.innerHTML = Object.entries(COUNTRIES).map(([c, n]) => `<option value="${c}">${n}</option>`).join("");
function saveSettings() { store.set(SKEY, { COUNTRY: cfg.COUNTRY }); }
function openSettings() {
  sCountry.value = cfg.COUNTRY;
  $("#setErr").hidden = true; $("#settingsModal").hidden = false;
  renderProSettings();
}
$("#openSettings").onclick = () => openSettings(false);
sCountry.onchange = () => { if (!isPro()) return; const old = cfg.COUNTRY; cfg.COUNTRY = sCountry.value; renderProSettings().finally(() => { cfg.COUNTRY = old; }); };
$("#settingsForm").onsubmit = e => {
  e.preventDefault();
  const changed = cfg.COUNTRY !== sCountry.value;
  cfg.COUNTRY = sCountry.value; saveSettings(); $("#settingsModal").hidden = true; toast("Settings saved");
  if (changed) start();
};

/* ---------- routing ---------- */
let homeScroll = 0, pendingScroll = null;
function go(sec) {
  if (location.hash.startsWith("#show/") || location.hash.startsWith("#list/")) { pendingScroll = sec; location.hash = ""; }
  else $("#" + sec).scrollIntoView({ behavior: "smooth" });
}
$$("[data-go]").forEach(a => a.onclick = e => { e.preventDefault(); go(a.dataset.go); });
function route() {
  const h = location.hash, mm = h.match(/^#(?:show|tv)\/(\d+)/), ml = h.match(/^#list\/([\w-]+)/);
  closeModals();
  if (mm || ml) {
    stopAudio();
    if (!$("#home").hidden) homeScroll = scrollY;
    $("#home").hidden = true; $("#moviePage").hidden = false;
    if (mm) showMovie(mm[1]); else showSharedList(ml[1]);
  } else {
    const wasMovie = !$("#moviePage").hidden;
    stopAudio();
    $("#moviePage").hidden = true; $("#moviePage").innerHTML = ""; $("#home").hidden = false;
    document.title = "BingeHoney"; curMovie = null; renderList();
    if (pendingScroll) { const s = pendingScroll; pendingScroll = null; requestAnimationFrame(() => $("#" + s).scrollIntoView()); }
    else if (wasMovie) requestAnimationFrame(() => scrollTo(0, homeScroll));
  }
}
addEventListener("hashchange", route);

/* ---------- start ---------- */
let started = false;

/* ==========================================================
   Owned collection (Pro), On this day, Did you know
   ========================================================== */
ICON.own = '<svg class="i" viewBox="0 0 24 24"><path d="M21 7.5 12 3 3 7.5v9L12 21l9-4.5zM12 5.2l5.9 2.9L12 11 6.1 8.1zM5 9.7l6 3v6l-6-3zm8 9v-6l6-3v6z"/></svg>';
const OWN_FORMATS = ["Complete series box set", "4K Blu-ray", "Blu-ray", "DVD", "VHS", "Digital"];
const OWN_STORES = ["Apple TV", "Google Play / YouTube", "Prime Video", "Microsoft Store", "Fandango at Home", "Plex", "Other"];
const ownOf = id => st(String(id)).own || null;
const ownLabel = o => o ? [...(o.p || []), ...(o.s || [])].join(", ") : "";
function ownBtn(id, plats) {
  const o = ownOf(id);
  return `<button class="btn ghost own" data-own="${id}" data-plats="${esc((plats || []).join("|"))}" aria-pressed="${!!o}" title="${esc(o ? "Owned: " + ownLabel(o) : "Mark as owned")}">${ICON.own}${o ? "Owned" : "Owned?"}${isPro() ? "" : ` <span class="protag">${ICON.lock}PRO</span>`}</button>`;
}
function syncOwn(id) {
  $$(`[data-own="${id}"]`).forEach(b => { const o = ownOf(id); b.setAttribute("aria-pressed", !!o); b.title = o ? "Owned: " + ownLabel(o) : "Mark as owned"; b.innerHTML = `${ICON.own}${o ? "Owned" : "Owned?"}${isPro() ? "" : ` <span class="protag">${ICON.lock}PRO</span>`}`; });
  $$(`.card[data-mid="${id}"] .ownf`).forEach(f => f.remove());
  if (ownOf(id)) $$(`.card[data-mid="${id}"] .poster`).forEach(p => p.insertAdjacentHTML("beforeend", `<span class="ownf" title="${esc(ownLabel(ownOf(id)))}">${ICON.own}</span>`));
}
function openOwn(id, plats) {
  if (!isPro()) return openPro("Your owned collection is part of BingeHoney Pro.");
  let m = $("#ownModal");
  if (!m) { document.body.insertAdjacentHTML("beforeend", `<div class="modal" id="ownModal" role="dialog" aria-modal="true" aria-label="Owned" hidden><div class="mbox ownbox" id="ownBox"></div></div>`); m = $("#ownModal"); }
  const o = ownOf(id) || { p: [], s: [] }, info = MOV.get(String(id)) || st(String(id));
  const formats = [...new Set([...(plats || []).filter(Boolean), ...OWN_FORMATS, ...(o.p || [])])];
  const stores = [...new Set([...OWN_STORES, ...(o.s || [])])];
  const chips = (arr, sel, k) => arr.map(x => `<button type="button" class="chip" data-ok="${k}" data-v="${esc(x)}" aria-pressed="${sel.includes(x)}">${esc(x)}</button>`).join("");
  $("#ownBox").innerHTML = `<button class="x" data-close aria-label="Close">✕</button>
    <h2>${ICON.own} I own ${esc(info.t || info.title || info.name || "this")}</h2>
    <p class="mut">Where do you own it? Pick everything that applies.</p>
    <h3 class="ownh">Format</h3><div class="chips">${chips(formats, o.p || [], "p")}</div>
    <h3 class="ownh">Digital store</h3><div class="chips">${chips(stores, o.s || [], "s")}</div>
    <label class="ownh" for="ownNote">Note (edition, box set, who borrowed it…)</label>
    <input id="ownNote" maxlength="120" value="${esc(o.n || "")}" placeholder="e.g. Steelbook, signed copy">
    <div class="acts ownacts">${ownOf(id) ? `<button class="btn ghost danger" id="ownDel">Not owned any more</button>` : ""}<button class="btn" id="ownSave">Save</button></div>`;
  $("#ownBox").onclick = e => { const c = e.target.closest("[data-ok]"); if (c) c.setAttribute("aria-pressed", c.getAttribute("aria-pressed") !== "true"); };
  $("#ownSave").onclick = () => {
    const pick = k => $$(`#ownBox [data-ok="${k}"][aria-pressed="true"]`).map(c => c.dataset.v);
    const own = { p: pick("p"), s: pick("s"), n: $("#ownNote").value.trim(), at: Date.now() };
    if (!own.n) delete own.n;
    setState(id, { own }); syncOwn(String(id)); m.hidden = true; window.honeyTrack?.("own_saved", { where: ownLabel(own).slice(0, 90) });
    toast(own.p.length || own.s.length ? "Owned on " + ownLabel(own) : "Marked as owned");
  };
  const d = $("#ownDel"); if (d) d.onclick = () => { setState(id, { own: undefined }); syncOwn(String(id)); m.hidden = true; toast("Removed from your collection"); };
  m.hidden = false;
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-own]"); if (!b) return;
  e.preventDefault(); e.stopPropagation(); openOwn(b.dataset.own, (b.dataset.plats || "").split("|").filter(Boolean));
}, true);
let ownFilter = "";
function ownTools() {
  if (tab !== "own") { ownFilter = ""; return; }
  const all = Object.values(db.shows).filter(m => m.own), cnt = {};
  all.forEach(m => [...(m.own.p || []), ...(m.own.s || [])].forEach(x => cnt[x] = (cnt[x] || 0) + 1));
  const tags = Object.entries(cnt).sort((a, b) => b[1] - a[1]);
  if (ownFilter && !cnt[ownFilter]) ownFilter = "";
  const tools = $("#listTools");
  if (tags.length) tools.insertAdjacentHTML("beforeend", `<div class="chips ownfilter"><button class="chip" data-of="" aria-pressed="${!ownFilter}">All <b>${all.length}</b></button>${tags.map(([k, n]) => `<button class="chip" data-of="${esc(k)}" aria-pressed="${ownFilter === k}">${esc(k)} <b>${n}</b></button>`).join("")}</div>`);
  const apply = () => $$("#listGrid .card[data-mid]").forEach(c => { const o = ownOf(c.dataset.mid); c.hidden = !!ownFilter && !(o && [...(o.p || []), ...(o.s || [])].includes(ownFilter)); });
  $$(".ownfilter [data-of]").forEach(b => b.onclick = () => { ownFilter = b.dataset.of; $$(".ownfilter [data-of]").forEach(x => x.setAttribute("aria-pressed", x === b)); apply(); });
  apply();
}
{ const _rl = renderList; renderList = function () { _rl(); ownTools(); $$("#listGrid .card[data-mid]").forEach(c => { if (ownOf(c.dataset.mid) && !c.querySelector(".ownf")) c.querySelector(".poster")?.insertAdjacentHTML("beforeend", `<span class="ownf" title="${esc(ownLabel(ownOf(c.dataset.mid)))}">${ICON.own}</span>`); }); }; }

/* ---------- On this day ---------- */
const otdKey = () => { const d = new Date(); return `${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const otdDate = x => x.release_date || x.first_air_date || x.released || "";
const yearsAgo = x => THIS_YEAR - +otdDate(x).slice(0, 4);
const ago = n => n === 1 ? "1 year ago" : `${n} years ago`;
const MONTHLY_RENDER = items => {
  $("#mRow").innerHTML = items.slice(0, 20).map((e, i) => card(e.item).replace('<div class="poster">', `<div class="poster"><span class="rankno${i ? "" : " r1"}">${i + 1}</span>`)
    .replace('<span class="yr">', `<span class="yr">${e.best === 1 ? "Was #1" : "Best #" + e.best} · `)).join("");
};
/* ---------- Top of the month (data/charts, built daily by tools/charts.mjs) ---------- */
const monthName = m => new Date(m + "-15T12:00:00Z").toLocaleString("en", { month: "long", year: "numeric", timeZone: "UTC" });
async function loadMonthly(pick) {
  const sec = $("#monthly"); if (!sec) return;
  try {
    const idx = await fetch("data/charts/index.json", { cache: "no-cache" }).then(r => r.ok ? r.json() : null);
    const months = (idx?.months || []).slice(0, 6); if (!months.length) return;
    const m = pick || months[0], c = await fetch(`data/charts/${m}.json`, { cache: "no-cache" }).then(r => r.json());
    const items = c.items || []; if (!items.length) return;
    const live = m === months[0] && m === new Date().toISOString().slice(0, 7);
    $("#mMonths").innerHTML = months.map(x => `<button class="mchip" data-month="${x}" aria-pressed="${x === m}">${x === months[0] && live ? "This month" : esc(monthName(x).split(" ")[0])}</button>`).join("");
    $("#mTitle").textContent = `Top of ${monthName(m)}`;
    $("#mLead").textContent = live ? `The most popular right now, added up over ${c.days.length === 1 ? "today so far" : `the ${c.days.length} days of the month so far`}. Updated every day.` : `The most popular over the whole month (${c.days.length} days).`;
    MONTHLY_RENDER(items, live);
    sec.hidden = false;
  } catch (e) { console.warn("monthly", e); }
}
document.addEventListener("click", e => { const b = e.target.closest?.("[data-month]"); if (b) loadMonthly(b.dataset.month); });

async function loadOTD() {
  const sec = $("#otd"); if (!sec) return;
  try {
    const r = await fetch("data/otd.json", { cache: "no-cache" }); if (!r.ok) return;
    const items = ((await r.json()).days || {})[otdKey()] || [];
    if (!items.length) return;
    const top = items[0], nm0 = top.title || top.name;
    $("#otdLead").innerHTML = `<b>${esc(nm0)}</b> premiered today, ${ago(yearsAgo(top))}. ${items.length > 1 ? "Also on this date:" : ""}`;
    $("#otdRow").innerHTML = items.map(x => card(x).replace('<span class="yr">', `<span class="yr"><b class="ago">${ago(yearsAgo(x))}</b> · `)).join("");
    sec.hidden = false;
    loadHomeDYK(top);
  } catch (e) { console.warn("otd", e); }
}

/* ---------- Did you know ---------- */
const plural = (n, w) => `${fmtNum(n)} ${w}${n === 1 ? "" : "s"}`;
const bigMoney = n => n >= 1e9 ? `$${(n / 1e9).toFixed(n >= 1e10 ? 0 : 1)} billion` : n >= 1e6 ? `$${Math.round(n / 1e6)} million` : `$${fmtNum(n)}`;
function dykSection(m) {
  const f = dykFacts(m).slice(0, 4);
  return f.length ? `<section class="sec dyk"><h2>Did you know?</h2><ul>${f.map(x => `<li>${x}</li>`).join("")}</ul></section>` : "";
}
async function loadHomeDYK(top) {
  const box = $("#homeDyk"); if (!box) return;
  const ck = "bingehoney.dyk." + otdKey();
  try {
    let fact = sessionStorage.getItem(ck);
    if (!fact) {
      const facts = dykFacts(await (id => tmdb(`/tv/${id}`, { append_to_response: "aggregate_credits" }))(top.id));
      if (!facts.length) return;
      fact = facts[rnd(Math.min(facts.length, 3))];
      try { sessionStorage.setItem(ck, fact); } catch {}
    }
    box.innerHTML = `<span class="dykq">Did you know?</span> <a href="#show/${top.id}">${esc(top.title || top.name)}</a>: ${fact}`;
    box.hidden = false;
  } catch (e) { console.warn("dyk", e); }
}

function dykFacts(m) {
  if (!m) return [];
  const f = [], eps = m.number_of_episodes || 0, seasons = m.number_of_seasons || 0;
  const rt = (m.episode_run_time || []).length ? Math.round(m.episode_run_time.reduce((a, b) => a + b, 0) / m.episode_run_time.length) : m.last_episode_to_air?.runtime || 0;
  if (eps && rt) {
    const mins = eps * rt, d = Math.floor(mins / 1440), h = Math.round((mins % 1440) / 60);
    f.push(`Watching all <b>${plural(eps, "episode")}</b> takes about <b>${d ? `${plural(d, "day")}${h ? ` and ${plural(h, "hour")}` : ""}` : plural(Math.max(1, Math.round(mins / 60)), "hour")}</b> non-stop.`);
  }
  const y1 = (m.first_air_date || "").slice(0, 4), y2 = (m.last_air_date || "").slice(0, 4);
  if (y1 && (m.status === "Ended" || m.status === "Canceled") && y2) {
    const n = +y2 - +y1;
    f.push(m.status === "Canceled" ? `It was <b>cancelled</b> after ${plural(seasons, "season")} (${y1}–${y2}).` : n >= 1 ? `It ran for <b>${plural(n, "year")}</b>, from ${y1} to ${y2}.` : `It ran for just one year, ${y1}.`);
  } else if (y1 && +y1 < THIS_YEAR - 4 && m.in_production) f.push(`It has been on the air since <b>${y1}</b> and is still being made.`);
  if (seasons >= 8) f.push(`It has <b>${seasons} seasons</b>, more than most shows ever get.`);
  if ((m.networks || []).length) f.push(`It aired on <b>${esc(m.networks.slice(0, 2).map(n => n.name).join(" and "))}</b>.`);
  if ((m.created_by || []).length) f.push(`It was created by <b>${esc(m.created_by.slice(0, 3).map(c => c.name).join(", "))}</b>.`);
  const oc = (m.origin_country || [])[0];
  if (oc && oc !== "US") { try { f.push(`It comes from <b>${esc(new Intl.DisplayNames(["en"], { type: "region" }).of(oc))}</b>.`); } catch {} }
  const cast = (m.aggregate_credits?.cast || []).length;
  if (cast >= 80) f.push(`<b>${fmtNum(cast)} actors</b> have appeared in it.`);
  if (m.vote_count >= 1000) f.push(`<b>${fmtNum(m.vote_count)}</b> people have rated it on TMDB, averaging ★ ${m.vote_average.toFixed(1)}.`);
  return f;
}

async function start() {
  applyPro(); revalidatePro(); fillAds();
  try { GENRES = (await tmdb("/genre/tv/list")).genres.filter(g => g.id !== 10763 && g.id !== 10767); } catch (e) { console.warn("TMDB", e); }
  $("#fGenre").innerHTML = `<option value="">All</option>` + GENRES.map(g => `<option value="${g.id}">${esc(g.name)}</option>`).join("");
  renderAdv();
  loadHero(); spin(); loadOTD(); loadMonthly(); loadMood(); loadGenreChips(); browse(true);
  if (!started) { started = true; route(); }
}
start();
})();

// back from a Polar checkout: show where the key is
if (/[?&]pro=thanks/.test(location.search)) {
  try { history.replaceState(null, "", location.pathname + location.hash); } catch {}
  setTimeout(() => { if (isPro()) toast("Thanks for going Pro!"); else openPro("Thank you! Your license key is in the Polar receipt email (and your Polar customer portal). Paste it below to switch Pro on."); }, 900);
}
