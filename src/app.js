import { S, NZ, CK, SPOKEN, AYAT, DAYS, T, dk, pd, addD, today, ud, esc, normDay, dayHas, hijri } from "./data.js";
import { backend, hasFirebase } from "./backend.js";
import * as N from "./native.js";
import { NIY, speakable, hiFallback, defSifat } from "./niyyat.js";
import { WZ } from "./wazaif.js";
import { range, shift, rangeTitle, periodData, summary, summaryText, drawPdf, sn, dayName, PARTS } from "./report.js";

/* ---------------- state ---------------- */
const A = { seq: 0, be: null, user: null, me: null, role: null, shaikh: null, guide: null, myShaikh: null, seen: {}, days: {}, comments: {}, per: "w", anchor: today(), dayKey: today(), saaliks: null, sCache: {}, shared: {}, lang: "ur" };
try { A.lang = localStorage.getItem("nsd.lang") || "ur"; } catch (e) {}
const t = k => (T[k] || [k, k])[A.lang === "ur" ? 1 : 0];
const L = () => A.lang;
const app = document.getElementById("app");
const nfmt = v => A.lang === "ur" ? ud(v) : String(v);
const uidMe = () => A.user.uid;
const dayCache = uid => A.days[uid] || (A.days[uid] = {});
const cur = () => A.guide?.cur ?? A.me?.p?.cur ?? 0;
// the Shaikh's own sifat if he wrote one; without a Shaikh, the saalik's own; otherwise the app's (Urdu or Roman)
const sifatOf = (i, l = L()) => (A.shaikh?.sifat || {})[i] || (!A.me?.shaikhId ? (A.me?.p?.sifat || {})[i] : "") || defSifat(i, l);
const shSifat = (i, l = L()) => (A.myShaikh?.sifat || {})[i] || defSifat(i, l);
/* ---------------- the saalik's own items, sharing and report parts ---------------- */
const PART_L = { n: ["Namaz", "نماز"], nw: ["Nawafil", "نوافل"], z: ["Azkaar", "اذکار"], t: ["Tilawat", "تلاوت"], m: ["Muraqaba", "مراقبہ"], kai: ["Kaifiyat", "کیفیات"], muh: ["Muhasaba", "محاسبہ"] };
const partL = k => PART_L[k][A.lang === "ur" ? 1 : 0];
// every extra item for reports: the Shaikh's azkaar, then the saalik's own azkaar and nawafil
const extrasOf = (guide, p) => [...(guide?.mam?.extra || []),
  ...(p?.myZ || []).filter(x => x.name).map(x => ({ key: "y_" + x.id, en: x.name, ur: x.name, g: "x" })),
  ...(p?.myN || []).filter(x => x.name).map(x => ({ key: "w_" + x.id, en: x.name, ur: x.name, g: "n" }))];
const shareP = () => { const s = A.me?.p?.share || {}; return { mode: s.mode || "ask", items: s.items || PARTS }; };
// which part of the day a tick belongs to
const keyPart = key => { const c = CK.find(x => x[0] === key); if (c) return c[4] === "n" ? "nw" : c[4]; if (/^[xy]_/.test(key)) return "z"; if (/^w_/.test(key)) return "nw"; return null; };
// a copy of the day with only the parts the saalik chose to send
function filterDay(d, inc) {
  const o = { inc: [...inc], at: Date.now(), c: {}, cnt: {} };
  if (inc.includes("n")) o.n = d.n;
  for (const [k, v] of Object.entries(d.c || {})) if (inc.includes(keyPart(k))) o.c[k] = v;
  for (const [k, v] of Object.entries(d.cnt || {})) if (inc.includes(keyPart(k))) o.cnt[k] = v;
  if (inc.includes("t")) o.q = d.q;
  if (inc.includes("m")) o.mur = d.mur;
  if (inc.includes("kai")) o.kai = d.kai;
  if (inc.includes("muh")) o.muh = d.muh;
  return o;
}
async function shareDay(k, inc, quiet) {
  const uid = uidMe(), d = await getDay(uid, k), o = filterDay(d, inc);
  A.shared[k] = o; const r = await save(`users/${uid}/shared/${k}`, o, false, quiet); later("stats", updateStats, 1500); return r;
}
async function unshareDay(k) { const uid = uidMe(); delete A.shared[k]; await A.be.del(`users/${uid}/shared/${k}`).catch(() => {}); later("stats", updateStats, 1500); }
const opts = sel => S.map((x, i) => `<option value="${i}"${i === sel ? " selected" : ""}>${i + 1}. ${esc(sn(i, L()))}</option>`).join("");

/* ---------------- saving ---------------- */
let toastT;
function toast(msg) { const el = document.getElementById("toast"); if (!el) return; el.textContent = msg; el.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove("on"), 1800); }
// sync state: number of writes the server has not confirmed yet
A.pending = 0; A.syncErr = false;
function syncBadge() {
  const el = document.getElementById("sync"); if (!el) return;
  const U = A.lang === "ur", waiting = A.pending > 0 || Object.keys(deb).length > 0;
  el.className = "sync" + (A.syncErr ? " err" : waiting ? " wait" : "");
  el.textContent = A.syncErr ? (U ? "⚠ محفوظ نہیں" : "⚠ Not saved") : waiting ? (navigator.onLine === false ? (U ? "◌ آف لائن" : "◌ Offline") : (U ? "◌ بھیجا جا رہا ہے" : "◌ Sending")) : (U ? "✓ محفوظ" : "✓ Saved");
  el.title = waiting ? t("offline") : t("saved");
}
async function save(path, data, merge = true, quiet) {
  A.pending++; syncBadge();
  const p = A.be.set(path, data, merge).then(() => { A.syncErr = false; return 1; }, e => { console.error(e); A.syncErr = true; A.lastErr = String((e && (e.code || e.message)) || ""); return "err"; })
    .finally(() => { A.pending--; syncBadge(); });
  const r = await Promise.race([p, new Promise(res => setTimeout(() => res(0), 2500))]);
  if (!quiet || r === "err") toast(r === 1 ? t("saved") : r === "err" ? (A.lang === "ur" ? "محفوظ نہیں ہو سکا" : "Could not save") : t("offline"));
  return r;
}
// typing and ticking are gathered and written once after a pause (fewer writes for many users)
const deb = {};
function later(key, fn, ms = 800) { if (deb[key]) clearTimeout(deb[key].t); deb[key] = { fn, t: setTimeout(() => { delete deb[key]; fn(); }, ms) }; syncBadge(); }
function flushAll() { for (const [k, d] of Object.entries(deb)) { clearTimeout(d.t); delete deb[k]; try { d.fn(); } catch (e) {} } }
addEventListener("online", syncBadge); addEventListener("offline", syncBadge);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") flushAll(); });
const saveMe = patch => { Object.assign(A.me, patch); try { localStorage.setItem("nsd.me." + uidMe(), JSON.stringify(A.me)); } catch (e) {} later("me", () => save("users/" + uidMe(), patch.p ? { ...patch, p: A.me.p } : patch)); };
const saveDay = (uid, k) => later("day" + k, () => {
  save(`users/${uid}/days/${k}`, dayCache(uid)[k], false, true);
  if (uid !== uidMe()) return;
  // a day already sent to Hazrat stays in step with the diary; with "always", every day is sent
  const sp = shareP();
  if (A.me.shaikhId && (A.shared[k] || sp.mode === "always")) shareDay(k, A.shared[k]?.inc || sp.items, true);
  else later("stats", updateStats, 4000);
}, 2500);

// last 7 days, oldest first: q = a qaza that day, f = filled in, - = nothing written
const week7 = c => [6, 5, 4, 3, 2, 1, 0].map(i => { const d = c[addD(today(), -i)]; return !d ? "-" : Object.values(d.n || {}).includes("q") ? "q" : "f"; }).join("");
/* weekly summary kept on the saalik's own record, so the Shaikh's list needs one read per saalik.
   It is worked out from the shared days only: what the saalik did not send stays private. */
function statsNow() {
  const c = A.shared, r = periodData("w", today(), c, extrasOf(A.guide, A.me.p), true);
  const has = Object.keys(c).sort();
  const h = (A.guide?.history || []).filter(x => x.s === cur()).pop();
  return { v: 2, d7: week7(c), last: has[has.length - 1] || null, j: r.j, a: r.a, q: r.q, N: r.N, az: r.azPct, mur: r.mur, qd: r.qd, cd: r.cd, cur: cur(), since: h ? h.date : null, wk: range("w", today()).start };
}
function updateStats() {
  if (!A.me || A.role !== "saalik") return;
  const st = statsNow();
  if (JSON.stringify(st) === JSON.stringify(A.me.st)) return;
  A.me.st = st; save("users/" + uidMe(), { st }, true, true);
}

/* ---------------- boot ---------------- */
function loadingView(msg) { applyLang(); app.innerHTML = `<div class="loading"><div class="spin"></div><div>${esc(msg || "")}</div></div>`; }
export async function boot() {
  applyLang(); loadingView();
  const demo = !hasFirebase || new URLSearchParams(location.search).has("demo");
  A.be = await backend(demo);
  A.be.onAuth(async u => {
    A.user = u; A.seq++; A.comments = {}; A.days = {};
    if (!u) { A.me = null; return signInView(); }
    loadingView(A.lang === "ur" ? "ڈائری کھل رہی ہے…" : "Opening your diary…");
    try { await loadMe(); } catch (e) { console.error(e); }
    if (!A.user || A.user.uid !== u.uid) return;
    const home = A.role === "shaikh" ? "#saaliks" : "#today";
    const h = location.hash.slice(1).split("/")[0];
    const valid = (A.role === "shaikh" ? ["saaliks", "inbox", "settings", "s"] : ["today", "timer", "report", "ahwaal", "profile", "tk", "azkaar"]).concat(["privacy", "admin"]);
    if (run.on && A.role === "saalik") history.replaceState(null, "", "#timer");
    else if (!valid.includes(h)) { history.replaceState(null, "", home); }
    route();
  });
  addEventListener("hashchange", route);
  N.onBack(() => {
    if (document.querySelector(".tb")) return closeCounter();
    const h = location.hash;
    if (h.startsWith("#s/")) location.hash = "#saaliks";
    else if (h !== "#today" && h !== "#saaliks" && A.user) location.hash = A.role === "shaikh" ? "#saaliks" : "#today";
    else N.exitApp();
  });
  resumeRun();
}

async function loadMe() {
  const uid = uidMe(); let me = null, ok = true;
  try { me = await A.be.get("users/" + uid); } catch (e) { ok = false; try { me = JSON.parse(localStorage.getItem("nsd.me." + uid) || "null"); } catch (x) {} }
  if (!me && ok) {
    me = { role: "saalik", name: A.user.name || "", email: (A.user.email || "").toLowerCase(), shaikhId: null, createdAt: Date.now(), p: { name: A.user.name || "", ann: "ur", plan: [{ s: 0, m: 30 }] } };
    await save("users/" + uid, me, false, true);
  }
  A.me = me || { role: "saalik", p: {} }; A.me.p = A.me.p || {}; A.role = A.me.role === "shaikh" ? "shaikh" : "saalik"; A.admin = A.me.admin === true;
  try { localStorage.setItem("nsd.me." + uid, JSON.stringify(A.me)); } catch (e) {}
  if (A.role === "saalik") {
    await loadLink();
    const ds = await A.be.list(`users/${uid}/days`, { gte: addD(today(), -13) }).catch(() => []);
    const c = dayCache(uid); ds.forEach(x => { const { id, ...rest } = x; if (!(id in c)) c[id] = normDay(rest); });
    A.shared = {};
    (await A.be.list(`users/${uid}/shared`, { gte: addD(today(), -13) }).catch(() => [])).forEach(x => { const { id, ...rest } = x; A.shared[id] = rest; });
    setTimeout(updateStats, 1500);
  } else {
    A.myShaikh = await A.be.get("shaikhs/" + uid).catch(() => null);
    if (!A.myShaikh) { A.myShaikh = { name: A.me.name || "", sifat: {}, notice: "", code: "" }; await save("shaikhs/" + uid, A.myShaikh, false, true); }
    A.seen = (await A.be.get(`shaikhs/${uid}/private/seen`).catch(() => null)) || {};
  }
}
async function loadLink() {
  A.shaikh = null; A.guide = null;
  if (!A.me.shaikhId) return;
  [A.shaikh, A.guide] = await Promise.all([A.be.get("shaikhs/" + A.me.shaikhId).catch(() => null), A.be.get(`users/${uidMe()}/guide/main`).catch(() => null)]);
}

/* ---------------- shell ---------------- */
const ICON = {
  today: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
  timer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/></svg>',
  report: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  ahwaal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 6h18v12H3z"/><path d="m3 7 9 6 9-6"/></svg>',
  profile: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></svg>',
  saaliks: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="9" cy="8" r="3.5"/><path d="M2 20c.8-3.5 3.5-5 7-5s6.2 1.5 7 5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 15c2 .6 3.4 2.2 4 5"/></svg>',
  settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
};
function applyLang() { document.documentElement.lang = A.lang; document.documentElement.dir = A.lang === "ur" ? "rtl" : "ltr"; applySize(); }
function applySize() { let z = 1; try { z = +localStorage.getItem("nsd.fs") || 1; } catch (e) {} document.body.style.zoom = z === 1 ? "" : String(z); }
const sizeSel = id => { let z = 1; try { z = +localStorage.getItem("nsd.fs") || 1; } catch (e) {} return `<label class="f"><span>${t("textSize")}</span><select id="${id}">${[[1, "sizeN"], [1.15, "sizeL"], [1.3, "sizeXL"]].map(([v, k]) => `<option value="${v}"${z === v ? " selected" : ""}>${t(k)}</option>`).join("")}</select></label>`; };
const bindSize = (v, id) => { const el = v.querySelector("#" + id); if (el) el.onchange = e => { try { localStorage.setItem("nsd.fs", e.target.value); } catch (x) {} applySize(); }; };
function setLang(l) { if (A.lang === l) return; A.lang = l; try { localStorage.setItem("nsd.lang", l); } catch (e) {} applyLang(); window.scrollTo(0, 0); route(); }
function shell(title, body, opt = {}) {
  const tabs = A.role === "shaikh" ? [["saaliks", "tSaaliks"], ["inbox", "tAhwaal", "ahwaal"], ["settings", "tSettings"]] : [["today", "tToday"], ["timer", "tTimer"], ["report", "tReport"], ["ahwaal", "tAhwaal"], ["profile", "tProfile"]];
  const curTab = opt.tab || location.hash.slice(1).split("/")[0];
  const unread = A.role === "shaikh" && (A.saaliks || []).some(s => s.unread);
  app.innerHTML = `<header class="top"><div class="wrap">${opt.back ? `<button class="back" id="hBack" aria-label="${t("back")}"><span class="flip"><svg class="chev2" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span></button>` : ""}<h1>${esc(title)}</h1><span id="sync" class="sync"></span>
    <div class="lang" role="group" aria-label="Language"><button id="lur" aria-pressed="${A.lang === "ur"}">اردو</button><button id="len" aria-pressed="${A.lang === "en"}">EN</button></div></div></header>
    <main class="wrap view" id="v">${body}</main>
    <nav class="tabs">${tabs.map(([h, k, ic]) => `<a href="#${h}" ${curTab === h ? 'aria-current="page"' : ""}>${ICON[ic || h]}<span>${t(k)}</span>${h === "inbox" && unread ? '<i class="dot"></i>' : ""}</a>`).join("")}</nav>
    <div class="toast"><span id="toast"></span></div>`;
  document.getElementById("lur").onclick = () => setLang("ur");
  document.getElementById("len").onclick = () => setLang("en");
  if (opt.back) document.getElementById("hBack").onclick = () => { location.hash = opt.back; };
  syncBadge();
  return document.getElementById("v");
}
const on = (root, sel, ev, fn) => root.querySelectorAll(sel).forEach(el => el.addEventListener(ev, e => fn(e, el)));

function signInView() {
  applyLang();
  const demo = A.be.mode === "demo";
  app.innerHTML = `<div class="signin"><img class="star" src="icon.png" alt=""><h1>${t("app")}</h1><p class="hint">${t("signInNote")}</p>
    ${demo ? `<button class="btn pri" id="dSa">${t("demoSaalik")}</button><button class="btn" id="dSh">${t("demoShaikh")}</button>` : `<button class="btn pri" id="gIn">${t("signIn")}</button>`}
    <p class="hint" id="err"></p>
    <div class="lang" role="group"><button id="lur" aria-pressed="${A.lang === "ur"}">اردو</button><button id="len" aria-pressed="${A.lang === "en"}">EN</button></div></div>`;
  document.getElementById("lur").onclick = () => { A.lang = "ur"; localStorage.setItem("nsd.lang", "ur"); signInView(); };
  document.getElementById("len").onclick = () => { A.lang = "en"; localStorage.setItem("nsd.lang", "en"); signInView(); };
  const go = async (role, btn) => {
    const err = document.getElementById("err"), label = btn.innerHTML;
    app.querySelectorAll(".signin .btn").forEach(b => b.disabled = true);
    btn.innerHTML = `<span class="spin"></span>${A.lang === "ur" ? "داخل ہو رہے ہیں…" : "Signing in…"}`; err.textContent = "";
    try { await A.be.signIn(role); }
    catch (e) {
      if (!document.body.contains(btn)) return;
      app.querySelectorAll(".signin .btn").forEach(b => b.disabled = false); btn.innerHTML = label;
      const m = String((e && (e.message || e.code)) || "");
      err.textContent = /cancel/i.test(m) ? "" : (A.lang === "ur" ? "داخلہ نہیں ہو سکا۔ دوبارہ کوشش کریں۔ " : "Sign-in failed. Please try again. ") + m;
    }
  };
  if (demo) { const a = document.getElementById("dSa"), b = document.getElementById("dSh"); a.onclick = () => go("saalik", a); b.onclick = () => go("shaikh", b); }
  else { const g = document.getElementById("gIn"); g.onclick = () => go(undefined, g); }
}

function route() {
  if (!A.user || !A.me) return;
  A.seq++; closeCounterSilently(); flushAll();
  const hv = location.hash.slice(1).split("/")[0];
  if (hv === "privacy") return vPrivacy();
  if (hv === "admin" && A.admin) return vAdmin();
  // the ta'aruf, ahwaal and kaifiyat must be written before anything else
  if (A.role === "saalik" && !A.me.p.tkAt) return vTk(true);
  if (A.role === "saalik" && !A.me.p.setupDone) return vSetup();
  const [v, a, b] = location.hash.slice(1).split("/");
  if (A.role === "shaikh") {
    if (v === "s" && a) return vSaalik(a, b || "tk");
    if (v === "inbox") return vInbox();
    if (v === "settings") return vShaikhSettings();
    return vSaaliks();
  }
  if (v === "timer") return vTimer();
  if (v === "report") return vReport();
  if (v === "ahwaal") return vAhwaal();
  if (v === "profile") return vProfile();
  if (v === "tk") return vTk(false);
  if (v === "azkaar") return vAzkaar();
  return vToday();
}

/* ================= SAALIK: TODAY ================= */
async function getDay(uid, k) {
  const c = dayCache(uid);
  if (!(k in c)) { const d = await A.be.get(`users/${uid}/days/${k}`).catch(() => null); c[k] = normDay(d); }
  return c[k];
}
async function vToday() {
  const my = ++A.seq, uid = uidMe(), k = A.dayKey;
  const d = await getDay(uid, k);
  let cm = A.comments[k];
  if (cm === undefined && A.me.shaikhId) { cm = await Promise.race([A.be.get(`users/${uid}/comments/${k}`).catch(() => null), new Promise(r => setTimeout(() => r(null), 2500))]); A.comments[k] = cm; }
  if (my !== A.seq) return;
  const fri = pd(k).getDay() === 5, mam = A.guide?.mam || {}, tgt = { dur: +mam.dur || 100, ist: +mam.ist || 100 };
  const extra = mam.extra || [], grp = g => CK.filter(c => c[4] === g && (c[0] !== "kahf" || fri || d.c.kahf));
  const lab = (en, ur) => A.lang === "ur" ? ur : en, U = A.lang === "ur";
  // a tick chip; items with a count open the tasbeeh counter instead
  const chip = (key, label, tb, fixed) => {
    const target = fixed || (tb ? tgt[tb] : 0), c = d.cnt[key] || 0;
    return target ? `<button class="chip${d.c[key] ? " on" : ""}" data-tb="${key}" data-tg="${target}" data-lb="${esc(label)}">${esc(label)} <small>${nfmt(c)}/${nfmt(target)}</small></button>`
      : `<button class="chip${d.c[key] ? " on" : ""}" data-c="${key}" aria-pressed="${!!d.c[key]}">${esc(label)}</button>`;
  };
  const cnt = keys => keys.filter(x => d.c[x]).length + "/" + keys.length;
  const myZ = (A.me.p.myZ || []).filter(x => x.name), myN = (A.me.p.myN || []).filter(x => x.name);
  const zK = [...grp("z").map(c => c[0]), ...myZ.map(x => "y_" + x.id)], nK = [...grp("n").map(c => c[0]), ...myN.map(x => "w_" + x.id)], tK = grp("t").map(c => c[0]), xK = extra.map(x => "x_" + x.id);
  // "+ Add more" sits with the other buttons and opens a small form right there
  const addChip = g => `<button class="chip addc" data-own="${g}">${t("ownMore")}</button>`;
  const ownForm = g => `<div class="ownf" data-of="${g}" hidden><div class="mr"${g === "n" ? ' style="grid-template-columns:minmax(0,1fr) 44px"' : ""}><input type="text" class="ofN" placeholder="${t(g === "z" ? "ownZph" : "ownNph")}" aria-label="${t("ownName")}">${g === "z" ? `<input type="number" class="ofC" min="0" inputmode="numeric" placeholder="${t("countOpt")}" aria-label="${t("countOpt")}">` : ""}<button class="x ofX" aria-label="${t("cancel")}">×</button></div><button class="btn sm pri ofS">${t("ownSave")}</button><small class="err ofE"></small></div>`;
  // sending the day to Hazrat: off until the saalik sends it, with the parts he ticks
  const sp = shareP(), sh = A.shared[k], yest = addD(today(), -1);
  let pick = [...(sh?.inc || sp.items)];
  const sentAt = sh ? (() => { const d = new Date(sh.at || Date.now()); return nfmt(String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0")); })() : "";
  const shareCard = !A.me.shaikhId || sp.mode === "never" ? "" : `<div class="card sec" id="shareCard"><div class="sech"><h2>${t("shareH")}</h2><small>${sh ? "✓ " + t("shareSent") + " " + esc(sentAt) : ""}</small></div>
      <p class="hint">${sh ? (sp.mode === "always" ? t("shareAuto") : "") : t("shareNot")}</p>
      <div class="chips" id="spk">${PARTS.map(x => `<button class="chip${pick.includes(x) ? " on" : ""}" data-sp="${x}" aria-pressed="${pick.includes(x)}">${esc(partL(x))}</button>`).join("")}</div>
      <div class="row" style="margin-top:10px"><button class="btn pri" id="shGo">${sh ? t("shareUpd") : t("shareSend")}</button>${sh ? `<button class="btn" id="shUndo">${t("shareUndo")}</button>` : ""}</div></div>`;
  const nudge = A.me.shaikhId && sp.mode === "ask" && k === today() && !A.shared[yest] && dayHas(dayCache(uid)[yest]) ? `<div class="note"><b>${t("shareYest")}</b> <button class="btn sm" id="shYest">${t("shareSee")}</button></div>` : "";
  const prayed = NZ.filter(([n]) => d.n[n] === "j" || d.n[n] === "a").length, murMin = d.mur.reduce((a, m) => a + (+m.min || 0), 0);
  let open = {}; try { open = JSON.parse(localStorage.getItem("nsd.open") || "{}"); } catch (e) {}
  const fold = (id, title, sum, body, def) => `<details class="card fold" data-f="${id}"${(open[id] ?? def) ? " open" : ""}><summary><h2>${title}</h2><small>${sum} <span class="chev">⌄</span></small></summary><div class="fb">${body}</div></details>`;
  const ay = AYAT[Math.floor(pd(k).getTime() / 864e5) % AYAT.length];
  const greet = k === today() ? `<p class="greet">${U ? "السلام علیکم" : "Assalamu alaikum"}${A.me.p.name ? "، " + esc(A.me.p.name) : ""}</p>` : "";
  const nzBox = ([n, en, ur]) => { const v = d.n[n] || ""; return `<button class="nzb ${v || "e"}" data-n="${n}"><span>${lab(en, ur)}</span><b>${v ? t(v) : "—"}</b></button>`; };
  const v = shell(t("appShort"), `${greet}
    <div class="dbar"><button class="btn" id="dPrev" aria-label="Previous day"><span class="flip"><svg class="chev2" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span></button><div class="ttl"><h2 class="hj">${esc(hijri(k, L(), A.me.p.hadj))}</h2><small>${esc(dayName(k, L()))}${k === today() ? " · " + t("today") : ""}</small></div><button class="btn" id="dNext" aria-label="Next day"><span class="flip"><svg class="chev2" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span></button></div>
    <div class="ayah"><div class="ar" lang="ar" dir="rtl">${esc(ay[0])}</div><div class="tr">${esc(U ? ay[1] : ay[2])} <span>(${esc(ay[3])})</span></div></div>
    ${!A.me.shaikhId && k === today() ? `<div class="note">${t("waitLink")}</div>` : ""}${nudge}
    ${A.shaikh?.notice ? `<div class="banner"><b>${t("notice")}</b>${esc(A.shaikh.notice)}</div>` : ""}
    ${cm?.text ? `<div class="note"><span class="lb">${t("shaikhNote")}:</span> ${esc(cm.text)}</div>` : ""}
    <div class="prog"><div><b>${nfmt(prayed)}/${nfmt(5)}</b><span>${U ? "نمازیں" : "namaz"}</span></div><div><b>${nfmt(zK.filter(x => d.c[x]).length)}/${nfmt(zK.length)}</b><span>${t("azkarH")}</span></div><div><b>${nfmt(murMin)}</b><span>${U ? "منٹ مراقبہ" : "min muraqaba"}</span></div></div>
    <div class="card"><div class="sech"><h2>${t("namazH")}</h2><small>${U ? "دبائیں: جماعت ← انفرادی ← قضا" : "Tap: jamaat → alone → qaza"}</small></div><div class="nzrow">${NZ.map(nzBox).join("")}</div></div>
    ${fold("z", t("azkarH"), nfmt(cnt(zK)), `<a class="btn sm pri wzgo" href="#azkaar">${t("wzOpen")}</a><div class="chips">${grp("z").map(([key, en, ur, tb]) => chip(key, lab(en, ur), tb)).join("")}${myZ.map(x => chip("y_" + x.id, x.name, null, +x.n || 0)).join("")}${addChip("z")}</div>${ownForm("z")}`, true)}
    ${extra.length ? fold("x", t("extraH"), nfmt(cnt(xK)), `<div class="chips">${extra.map(x => chip("x_" + x.id, lab(x.en || x.ur, x.ur || x.en), null, +x.n || 0)).join("")}</div>`, true) : ""}
    ${fold("n", t("nawafilH"), nfmt(cnt(nK)), `<div class="chips">${grp("n").map(([key, en, ur]) => chip(key, lab(en, ur))).join("")}${myN.map(x => chip("w_" + x.id, x.name)).join("")}${addChip("n")}</div>${ownForm("n")}`, false)}
    ${fold("t", U ? "تلاوت" : "Tilawat", (d.q.amt ? esc(d.q.amt) + " · " : "") + nfmt(cnt(tK)), `<div class="chips"><button class="chip${d.q.done ? " on" : ""}" id="qDone">${t("quranDone")}</button>${grp("t").map(([key, en, ur]) => chip(key, lab(en, ur))).join("")}</div>
      <label class="f"><span>${t("quranAmt")}</span><input type="text" id="qAmt" value="${esc(d.q.amt)}"></label>`, false)}
    ${fold("m", t("murH"), nfmt(murMin) + " " + t("min"), `<p class="hint">${t("murHint")}</p><div id="mur">${d.mur.map((m, i) => `<div class="mr"><select data-mi="${i}" class="ms" aria-label="Sabaq">${opts(m.s)}</select><input class="mm" data-mi="${i}" type="number" inputmode="numeric" min="0" value="${m.min}" aria-label="${t("min")}"><button class="x" data-mx="${i}" aria-label="Remove">×</button></div>`).join("")}</div><button class="btn sm" id="mAdd">${t("addRow")}</button>`, false)}
    ${fold("k", U ? "کیفیات و محاسبہ" : "Kaifiyat and muhasaba", (d.kai || d.muh) ? "✓" : "", `<h3 class="lb">${t("kaiH")}</h3><textarea id="kai" placeholder="${t("kaiPh")}">${esc(d.kai)}</textarea>
      <h3 class="lb" style="margin-top:10px">${t("muhH")}</h3><div class="sifat"><b>${t("sifatOf")} ${esc(sn(cur(), L()))}:</b> ${sifatOf(cur()) ? esc(sifatOf(cur())) : `<span class="hint">${t("noSifat")}</span>`}</div><textarea id="muh" placeholder="${t("muhPh")}">${esc(d.muh)}</textarea>`, true)}
    ${shareCard}`);
  const ch = () => saveDay(uid, k);
  v.querySelector("#dPrev").onclick = () => { A.dayKey = addD(A.dayKey, -1); vToday(); };
  v.querySelector("#dNext").onclick = () => { A.dayKey = addD(A.dayKey, 1); vToday(); };
  on(v, "details.fold", "toggle", (e, el) => { open[el.dataset.f] = el.open; try { localStorage.setItem("nsd.open", JSON.stringify(open)); } catch (x) {} });
  // namaz box cycles: empty -> jamaat -> alone -> qaza -> empty
  on(v, ".nzb", "click", (e, b) => { const order = ["", "j", "a", "q"], n = b.dataset.n; d.n[n] = order[(order.indexOf(d.n[n] || "") + 1) % 4]; b.className = "nzb " + (d.n[n] || "e"); b.querySelector("b").textContent = d.n[n] ? t(d.n[n]) : "—"; N.tap(false); ch(); });
  on(v, ".chip[data-c]", "click", (e, b) => { const key = b.dataset.c; d.c[key] = !d.c[key]; b.classList.toggle("on", d.c[key]); b.setAttribute("aria-pressed", d.c[key]); N.tap(false); ch(); });
  on(v, ".chip[data-tb]", "click", (e, b) => openCounter(uid, k, b.dataset.tb, +b.dataset.tg, b.dataset.lb));
  v.querySelector("#qDone").onclick = e => { d.q.done = !d.q.done; e.currentTarget.classList.toggle("on", d.q.done); ch(); };
  v.querySelector("#qAmt").oninput = e => { d.q.amt = e.target.value; if (e.target.value && !d.q.done) { d.q.done = true; v.querySelector("#qDone").classList.add("on"); } ch(); };
  v.querySelector("#kai").oninput = e => { d.kai = e.target.value; ch(); };
  v.querySelector("#muh").oninput = e => { d.muh = e.target.value; ch(); };
  on(v, ".ms", "change", (e, s) => { d.mur[+s.dataset.mi].s = +s.value; ch(); });
  on(v, ".mm", "change", (e, s) => { d.mur[+s.dataset.mi].min = Math.max(0, +s.value || 0); ch(); });
  on(v, "[data-mx]", "click", (e, b) => { d.mur.splice(+b.dataset.mx, 1); ch(); vToday(); });
  v.querySelector("#mAdd").onclick = () => { d.mur.push({ s: cur(), min: 30 }); ch(); vToday(); };
  on(v, "[data-own]", "click", (e, b) => { const f = v.querySelector(`[data-of="${b.dataset.own}"]`); f.hidden = false; b.hidden = true; f.querySelector(".ofN").focus(); });
  on(v, ".ofX", "click", (e, b) => { const f = b.closest(".ownf"); f.hidden = true; v.querySelector(`[data-own="${f.dataset.of}"]`).hidden = false; });
  on(v, ".ofS", "click", (e, b) => {
    const f = b.closest(".ownf"), g = f.dataset.of, name = f.querySelector(".ofN").value.trim();
    if (!name) { f.querySelector(".ofE").textContent = t("tkNeedF"); return; }
    const key = g === "z" ? "myZ" : "myN", item = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name };
    if (g === "z") item.n = Math.max(0, +f.querySelector(".ofC").value || 0);
    open[g === "z" ? "z" : "n"] = true; try { localStorage.setItem("nsd.open", JSON.stringify(open)); } catch (x) {}
    saveMe({ p: { ...A.me.p, [key]: [...(A.me.p[key] || []), item] } }); toast(t("saved")); vToday();
  });
  on(v, ".ofN", "input", (e, i) => { i.closest(".ownf").querySelector(".ofE").textContent = ""; });
  on(v, "[data-sp]", "click", (e, b) => { const x = b.dataset.sp; pick = pick.includes(x) ? pick.filter(y => y !== x) : [...pick, x]; b.classList.toggle("on", pick.includes(x)); b.setAttribute("aria-pressed", pick.includes(x)); });
  const go = v.querySelector("#shGo");
  if (go) go.onclick = async () => { if (!pick.length) return; go.disabled = true; flushAll(); const r = await shareDay(k, PARTS.filter(x => pick.includes(x))); if (r !== "err" && my === A.seq) vToday(); else go.disabled = false; };
  const un = v.querySelector("#shUndo"); if (un) un.onclick = async () => { await unshareDay(k); if (my === A.seq) vToday(); };
  const ny = v.querySelector("#shYest"); if (ny) ny.onclick = () => { A.dayKey = yest; vToday(); };
}

/* tasbeeh counter */
function openCounter(uid, k, key, target, label) {
  const d = dayCache(uid)[k];
  const el = document.createElement("div"); el.className = "tb";
  const draw = () => { const c = d.cnt[key] || 0; el.querySelector(".big b").textContent = c; el.querySelector(".big").classList.toggle("done", c >= target); };
  el.innerHTML = `<h2>${esc(label)}</h2><button class="big" aria-label="${t("tapCount")}"><b>0</b><span>/ ${target}</span></button><div class="row"><button class="btn" id="tMinus">−1</button><button class="btn" id="tReset">0</button><button class="btn" id="tTick">${d.c[key] ? "✓ " : ""}${A.lang === "ur" ? "پڑھ لیا" : "Recited"}</button><button class="btn pri" id="tDone">${A.lang === "ur" ? "واپس" : "Back"}</button></div><p class="hint">${A.lang === "ur" ? "گنے بغیر پڑھ لیا ہو تو «پڑھ لیا» دبائیں۔" : "If you recited without counting, tap Recited."}</p>`;
  document.body.appendChild(el); draw();
  el.querySelector(".big").addEventListener("click", () => {
    const c = (d.cnt[key] || 0) + 1; d.cnt[key] = c;
    if (c === target) { N.tap(true); N.bell(1); d.c[key] = true; } else N.tap(false);
    draw(); saveDay(uid, k);
  });
  el.querySelector("#tMinus").onclick = () => { d.cnt[key] = Math.max(0, (d.cnt[key] || 0) - 1); draw(); saveDay(uid, k); };
  el.querySelector("#tReset").onclick = () => { d.cnt[key] = 0; draw(); saveDay(uid, k); };
  el.querySelector("#tTick").onclick = () => { d.c[key] = !d.c[key]; saveDay(uid, k); closeCounter(); };
  el.querySelector("#tDone").onclick = closeCounter;
}
function closeCounter() { document.querySelector(".tb")?.remove(); if (location.hash.startsWith("#today") || !location.hash) vToday(); }
function closeCounterSilently() { document.querySelector(".tb")?.remove(); }

/* ================= SAALIK: MURAQABA TIMER ================= */
const run = { on: false, paused: false, i: 0, acc: 0, t0: 0, plan: [], pre: 0, done: false };
let tick = null;
const segMs = k => run.plan[k].m * 60000;
const elapsed = () => run.acc + (run.on && !run.paused ? Date.now() - run.t0 : 0);
const plan = () => (A.me?.p?.plan && A.me.p.plan.length ? A.me.p.plan : (A.guide?.plan || [{ s: cur(), m: 30 }]));
function persistRun() { try { localStorage.setItem("nsd.run", JSON.stringify(run)); } catch (e) {} }
function resumeRun() { try { const r = JSON.parse(localStorage.getItem("nsd.run") || "null"); if (r && r.on) { Object.assign(run, r); tick = setInterval(step, 300); N.keepAwake(true); } } catch (e) {} }
async function logMinutes(s, ms) {
  const m = Math.round(ms / 60000); if (m < 1 || !A.user) return;
  const uid = uidMe(), k = today(); const d = await getDay(uid, k);
  const r = d.mur.find(x => x.s === s && x.auto); if (r) r.min += m; else d.mur.push({ s, min: m, auto: true });
  saveDay(uid, k);
}
const annMode = () => { const a = A.me?.p?.ann; return a === "en" || a === "off" ? a : "ur"; };
/* niyyat: the Shaikh's own text if he wrote one, otherwise the app's */
const niyText = (i, l) => { const o = (A.shaikh?.niyyat || A.myShaikh?.niyyat || {})[i] || {}; return (l === "ur" ? o.ur : o.ro) || (l === "ur" ? NIY[i]?.ur : NIY[i]?.ro) || ""; };
// what is spoken: the niyyat of the sabaq that is starting, or a closing line after the last
function voiceItem(next) {
  if (next == null) return { title: "آج کا مراقبہ مکمل ہوا", ur: "آج کا مراقبہ مکمل ہوا", hi: "आज का मुराक़बा मुकम्मल हुआ", en: "Your muraqaba sitting is complete" };
  const own = (A.shaikh?.niyyat || {})[next]?.ur;
  const ur = NIY[next]?.zikr ? "اب " + SPOKEN[next][0] + " کا سبق شروع کریں" : speakable(niyText(next, "ur"));
  return { title: "اب: " + sn(next, "ur"), ur, hi: own ? "अब मुराक़बा " + SPOKEN[next][1] + " की नीयत करें" : hiFallback(next), en: "Now begin the muraqaba of " + sn(next, "en") };
}
async function announce(next) {
  const mode = annMode(); if (mode === "off") return "off";
  const it = voiceItem(next), en = { lang: "en-US", text: it.en };
  if (mode === "en") return N.speakFirst([en]);
  return N.speakFirst([{ lang: "ur-PK", text: it.ur }, { lang: "ur-IN", text: it.ur }, { lang: "ur", text: it.ur }, { lang: "hi-IN", text: it.hi }, en]);
}
// bell, then the niyyat: natively on the phone (works locked, on alarm volume), in the page otherwise
function playNow(next) { if (N.isNative) N.playAnnounce(voiceItem(next), annMode()); else { N.bell(1); setTimeout(() => announce(next), 2600); } }
function scheduleRest() {
  const items = []; let at = Date.now() + (segMs(run.i) - elapsed());
  for (let k = run.i; k < run.plan.length; k++) {
    if (k > run.i) at += segMs(k);
    const next = k + 1 < run.plan.length ? run.plan[k + 1].s : null;
    items.push({ at, ...voiceItem(next) });
  }
  N.scheduleSegments(items, annMode());
}
function step() {
  if (run.pre) { if (Date.now() >= run.pre) { run.pre = 0; run.t0 = Date.now(); playNow(run.plan[0].s); scheduleRest(); persistRun(); } drawDial(); return; }
  if (!run.on || run.paused) return drawDial();
  let over = elapsed() - segMs(run.i), rang = false;
  while (run.on && over >= 0) {
    const k = run.i, s = run.plan[k].s, last = k >= run.plan.length - 1;
    logMinutes(s, segMs(k));
    if (!rang) {
      rang = true; const next = last ? null : run.plan[k + 1].s;
      if (!N.isNative) playNow(next);
      else if (over < 60000) checkAlarmPlayed(Date.now() - over, next); // only when the app was open at that moment
    }
    if (last) { finish(true); return; }
    run.i++; run.acc = over; run.t0 = Date.now(); over = elapsed() - segMs(run.i);
  }
  persistRun(); drawDial(); if (location.hash === "#timer") showNiyyat();
}
// safety net while the app is open: if the native alarm has not played within a few seconds
// of the sabaq ending, play the bell and niyyat from here and say so
function checkAlarmPlayed(endAt, next) {
  setTimeout(async () => {
    const st = await N.alarmStatus(); if (!st) return;
    if ((st.lastStart || 0) >= endAt - 3000) return;           // the alarm played: all good
    playNow(next);
    // say exactly which step failed, and keep it for the Muraqaba screen
    const U = A.lang === "ur", fired = (st.lastAlarm || 0) >= endAt - 3000;
    const why = st.schedErr ? (U ? "الارم لگ ہی نہیں سکا: " : "The alarm could not be set: ") + st.schedErr
      : !st.scheduled ? (U ? "الارم لگا ہی نہیں" : "No alarm was set")
      : fired ? (U ? "الارم بجا مگر اینڈرائیڈ نے آواز روک دی: " : "The alarm fired but Android blocked the player: ") + (st.alarmErr || "?")
      : (U ? "الارم لگا تھا مگر وقت پر نہیں بجا" : "The alarm was set but did not fire on time");
    const diag = `${why} · ${st.method || "-"} · sdk ${st.sdk || "?"} · set ${st.scheduled || 0} · exact ${st.exact}`;
    try { localStorage.setItem("nsd.diag", diag); } catch (e) {}
    toast((U ? "ایپ نے آواز چلا دی۔ " : "The app played it. ") + why);
  }, 6000);
}
function startRun() {
  run.plan = plan().map(x => ({ s: +x.s, m: Math.max(1, +x.m || 1) })); if (!run.plan.length) return;
  N.primeAudio();
  Object.assign(run, { on: true, paused: false, i: 0, acc: 0, done: false, t0: Date.now(), pre: A.me.p.quiet ? Date.now() + 10000 : 0 });
  if (!run.pre) { playNow(run.plan[0].s); scheduleRest(); }
  N.keepAwake(true); clearInterval(tick); tick = setInterval(step, 300); persistRun(); if (location.hash !== "#timer") location.hash = "#timer"; else vTimer();
}
function finish(done) { clearInterval(tick); run.on = false; run.paused = false; run.pre = 0; run.done = done; N.keepAwake(false); N.cancelSegments(); persistRun(); if (location.hash === "#timer" || document.querySelector(".sitv")) { if (location.hash !== "#timer") location.hash = "#timer"; else vTimer(); } }
function arc(cx, cy, r, a0, a1) { const p = a => [cx + r * Math.sin(a), cy - r * Math.cos(a)]; const [x0, y0] = p(a0), [x1, y1] = p(a1); return `M${x0.toFixed(2)} ${y0.toFixed(2)}A${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`; }
function drawDial() {
  const svg = document.getElementById("dsvg"); if (!svg) return;
  const W = svg.clientWidth, H = svg.clientHeight; if (!W) return;
  const P = run.on || run.done ? run.plan : plan(), tot = P.reduce((a, p) => a + +p.m, 0) || 1, cx = W / 2, cy = H / 2, R = Math.min(W, H) / 2 - 14, gap = P.length > 1 ? 0.035 : 0;
  let a = 0, out = `<circle cx="${cx}" cy="${cy}" r="${R - 22}" fill="none" stroke="var(--line)" stroke-width="1"/>`;
  const e = run.pre ? 0 : elapsed();
  P.forEach((p, k) => {
    const span = p.m / tot * Math.PI * 2, a0 = a + gap / 2, a1 = a + span - gap / 2;
    out += `<path d="${arc(cx, cy, R, a0, a1)}" fill="none" stroke="var(--line)" stroke-width="14" stroke-linecap="round"/>`;
    let f = 0; if (run.done || (run.on && k < run.i)) f = 1; else if (run.on && k === run.i) f = Math.min(1, e / (p.m * 60000));
    if (f > 0) out += `<path d="${arc(cx, cy, R, a0, a0 + (a1 - a0) * Math.max(f, .002))}" fill="none" stroke="${k === run.i && run.on ? "var(--sky)" : "var(--lap)"}" stroke-width="14" stroke-linecap="round"/>`;
    const mid = a + span / 2, lx = cx + (R - 36) * Math.sin(mid), ly = cy - (R - 36) * Math.cos(mid);
    if (W > 260 && P.length > 1) out += `<text x="${lx.toFixed(1)}" y="${(ly + 5).toFixed(1)}" text-anchor="middle" font-family="Hanken Grotesk" font-size="14" font-weight="700" fill="${run.on && k === run.i ? "var(--sky)" : "var(--mute)"}">${k + 1}</text>`;
    a += span;
  });
  svg.innerHTML = out;
  const k = run.on ? run.i : 0, c = P[k]; if (!c) return;
  const rem = run.pre ? run.pre - Date.now() : run.on ? Math.max(0, c.m * 60000 - e) : c.m * 60000, s = Math.ceil(rem / 1000);
  document.getElementById("dName").textContent = run.done ? t("done") : run.pre ? t("settling") : sn(c.s, L());
  document.getElementById("dTime").textContent = run.done ? "✓" : String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
  const nx = run.on && P[k + 1] ? " · " + (A.lang === "ur" ? "اگلا: " : "next: ") + sn(P[k + 1].s, L()) : "";
  document.getElementById("dStat").textContent = run.done ? "" : run.on ? (run.paused ? t("paused") + " · " : "") + (A.lang === "ur" ? "سبق " : "Sabaq ") + nfmt(k + 1) + " " + t("of") + " " + nfmt(P.length) + nx : t("ready") + " · " + nfmt(tot) + " " + t("min");
}
let dialRO = null;
function renderPlan() {
  const box = document.getElementById("plan"); if (!box) return;
  const P = run.on ? run.plan : plan();
  box.innerHTML = P.map((p, k) => `<div class="prow${run.on && run.i === k ? " cur" : ""}"><span class="ix">${k + 1}</span><select data-k="${k}" class="ps" aria-label="Sabaq"${run.on ? " disabled" : ""}>${opts(+p.s)}</select><input class="pm" data-k="${k}" type="number" inputmode="numeric" min="1" max="240" value="${p.m}" aria-label="${t("min")}"${run.on ? " disabled" : ""}><button class="x" data-k="${k}" aria-label="Remove"${run.on ? " disabled" : ""}>×</button></div>`).join("");
  document.getElementById("tot").textContent = t("total") + ": " + nfmt(P.reduce((a, p) => a + (+p.m || 0), 0)) + " " + t("min");
}
// which latifa receives the fayz in each sabaq, for the diagram
function latOf(s) {
  if (s <= 5) return [["qalb", "rooh", "sirr", "khafi", "akhfa", "nafs"][s]];
  if (s === 6) return ["qalibia", "body"];
  if (s >= 21) return ["body"];
  if (s >= 10 && s <= 14) return [["qalb", "rooh", "sirr", "khafi", "akhfa"][s - 10]];
  if (s === 15) return ["qalb", "rooh", "sirr", "khafi", "akhfa"];
  if (s >= 16 && s <= 19) return ["nafs"];
  if (s === 20) return ["qalb", "rooh", "sirr", "khafi", "akhfa", "nafs"];
  return ["qalb"];
}
// positions and colours as taught: qalb yellow (left side, below), rooh red (right side, below),
// sirr white and khafi black (higher, inside), akhfa green (centre, highest), nafs on the forehead, qalibia on the crown
const LAT = {
  qalb:    { x: 277, y: 268, c: "#f2c230", ur: "قلب",    en: "Qalb",    lx: 277, ly: 300 },
  rooh:    { x: 83,  y: 268, c: "#e5484d", ur: "روح",    en: "Rooh",    lx: 83,  ly: 300 },
  sirr:    { x: 225, y: 240, c: "#ffffff", ur: "سِر",     en: "Sirr",    lx: 236, ly: 222 },
  khafi:   { x: 135, y: 240, c: "#1d1d1f", ur: "خفی",    en: "Khafi",   lx: 124, ly: 222 },
  akhfa:   { x: 180, y: 226, c: "#2fb36b", ur: "اخفیٰ",  en: "Akhfa",   lx: 180, ly: 262 },
  nafs:    { x: 180, y: 84,  c: "#8a6a4f", ur: "نفس",    en: "Nafs",    lx: 262, ly: 90 },
  qalibia: { x: 180, y: 40,  c: "#8a6a4f", ur: "قالبیہ", en: "Qalibia", lx: 262, ly: 46 },
};
function latSvg(s) {
  const lit = latOf(s), U = A.lang === "ur", body = lit.includes("body");
  return `<svg viewBox="0 0 360 320" role="img" aria-label="${esc(lit.join(", "))}"><defs>
      <radialGradient id="lg"><stop offset="0" stop-color="#4c8dff" stop-opacity=".45"/><stop offset="1" stop-color="#4c8dff" stop-opacity="0"/></radialGradient>
      ${Object.entries(LAT).map(([k, p]) => `<radialGradient id="g_${k}"><stop offset="0" stop-color="${p.c === "#ffffff" ? "#9fb6e8" : p.c}" stop-opacity=".7"/><stop offset="1" stop-color="${p.c === "#ffffff" ? "#9fb6e8" : p.c}" stop-opacity="0"/></radialGradient>`).join("")}</defs>
    ${body ? `<ellipse cx="180" cy="200" rx="175" ry="135" fill="url(#lg)"/>` : ""}
    <path d="M40 320 C44 222 100 196 180 196 C260 196 316 222 320 320" fill="#fff" stroke="${body ? "#4c8dff" : "#c9d6f2"}" stroke-width="2"/>
    <ellipse cx="180" cy="96" rx="52" ry="64" fill="#fff" stroke="${body ? "#4c8dff" : "#c9d6f2"}" stroke-width="2"/>
    ${Object.entries(LAT).map(([k, p]) => { const on = lit.includes(k);
      return `${on ? `<circle cx="${p.x}" cy="${p.y}" r="26" fill="url(#g_${k})"/>` : ""}
      <circle cx="${p.x}" cy="${p.y}" r="${on ? 10 : 7}" fill="${p.c}" stroke="${p.c === "#ffffff" ? "#9aa7c7" : "none"}" stroke-width="1.5" opacity="${on || body ? 1 : .55}"/>
      <text x="${p.lx}" y="${p.ly}" text-anchor="middle" font-family="${U ? "Noto Nastaliq Urdu" : "Hanken Grotesk"}" font-size="${on ? 16 : 13}" font-weight="${on ? 700 : 400}" fill="${on ? "#1c5bc8" : "#5a6784"}">${U ? p.ur : p.en}</text>`; }).join("")}</svg>`;
}
function vTimer() {
  const my = ++A.seq;
  if (run.on || run.pre) return vSitting();
  const P = plan(), first = P[0] || { s: cur(), m: 30 }, tot = P.reduce((a, p) => a + (+p.m || 0), 0), U = A.lang === "ur";
  const summaryLine = P.map(p => (U ? SPOKEN[p.s][0] : sn(p.s, "en")) + " " + nfmt(p.m)).join(" · ") + " = " + nfmt(tot) + " " + t("min");
  const v = shell(t("tTimer"), `
    ${run.done ? `<div class="banner"><b>${t("done")}</b>${U ? "اللہ تعالیٰ قبول فرمائے۔" : "May Allah accept it."}</div>` : ""}
    <div class="lat">${latSvg(first.s)}</div>
    <div class="niy" id="niy"></div>
    <button class="btn pri bigb" id="bStart">${U ? "بسم اللہ — شروع کریں" : "Bismillah — Start"}</button>
    <div class="row sline"><span>${esc(summaryLine)}</span></div>
    <details class="card fold" id="planBox"><summary><h2>${U ? "ترتیب بدلیں" : "Change the plan"}</h2><small><span class="chev">⌄</span></small></summary><div class="fb">
      <p class="hint">${t("planHint")}</p><div class="plan" id="plan"></div>
      <div class="row" style="justify-content:space-between;margin-top:8px"><div class="row"><button class="btn sm" id="bAdd">${t("addSabaq")}</button>${A.guide?.plan?.length ? `<button class="btn sm" id="bSh">${t("shaikhPlan")}</button>` : ""}</div><strong id="tot"></strong></div>
      <label class="ckl" style="margin-top:8px"><input type="checkbox" id="bQuiet"${A.me.p.quiet ? " checked" : ""}> <span>${t("quiet")}</span></label></div></details>
    <div class="card"><div class="sech"><h2>🔔 ${U ? "گھنٹی اور نیت کی آواز" : "Bell and niyyat voice"}</h2><button class="btn sm" id="bTest">▶ ${U ? "سنیں" : "Listen"}</button></div><p class="hint" id="vMsg"></p><a class="hint" href="#profile">${t("voiceChoose")}</a></div>
    <div id="alarmBox"></div>
    ${(() => { let d = ""; try { d = localStorage.getItem("nsd.diag") || ""; } catch (e) {} return d ? `<p class="hint" style="direction:ltr;text-align:left;font-family:Hanken Grotesk">⚙ ${esc(d)}</p>` : ""; })()}
    <p class="note">${t("screenNote")}</p>`);
  renderPlan(); showNiyyat();
  const setPlan = P2 => { saveMe({ p: { ...A.me.p, plan: P2 } }); const o = v.querySelector("#planBox").open; vTimer(); const pb = document.getElementById("planBox"); if (pb) pb.open = o; };
  v.querySelector("#plan").addEventListener("change", e => { const k = +e.target.dataset.k, P2 = plan().map(x => ({ ...x })); if (e.target.classList.contains("ps")) P2[k].s = +e.target.value; if (e.target.classList.contains("pm")) P2[k].m = Math.max(1, Math.min(240, +e.target.value || 1)); setPlan(P2); });
  v.querySelector("#plan").addEventListener("click", e => { const b = e.target.closest(".x"); if (!b) return; const P2 = plan().map(x => ({ ...x })); P2.splice(+b.dataset.k, 1); setPlan(P2); });
  v.querySelector("#bAdd").onclick = () => { const P2 = plan().map(x => ({ ...x })); P2.push({ s: Math.min(34, (P2.length ? +P2[P2.length - 1].s : -1) + 1), m: 10 }); setPlan(P2); };
  if (v.querySelector("#bSh")) v.querySelector("#bSh").onclick = () => setPlan(A.guide.plan.map(x => ({ ...x })));
  v.querySelector("#bQuiet").onchange = e => saveMe({ p: { ...A.me.p, quiet: e.target.checked } });
  v.querySelector("#bStart").onclick = () => { run.done = false; startRun(); };
  Promise.race([N.exactAlarmOk(), new Promise(r => setTimeout(() => r(true), 3000))]).then(ok => {
    if (ok || my !== A.seq) return; const box = v.querySelector("#alarmBox"); if (!box) return;
    box.innerHTML = `<div class="note"><b>${t("alarmPerm")}</b> — ${t("alarmHint")} <button class="btn sm" id="bAlarm">${t("alarmPerm")}</button></div>`;
    box.querySelector("#bAlarm").onclick = async () => { await N.askExactAlarm(); setTimeout(() => { if (location.hash === "#timer") vTimer(); }, 1500); };
  });
  v.querySelector("#bTest").onclick = () => testVoice(v.querySelector("#vMsg"));
}
// the sitting itself: a calm full screen with only the time, the latifa, the niyyat, pause and end
function vSitting() {
  const U = A.lang === "ur";
  applyLang();
  app.innerHTML = `<div class="sitv"><div class="bism" lang="ar">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>
    <div class="dial"><svg id="dsvg" aria-hidden="true"></svg><div class="dc"><div class="nm" id="dName"></div><div class="tm" id="dTime">00:00</div><div class="st" id="dStat"></div></div></div>
    <div class="niy" id="niy"></div>
    <p class="hint">${U ? "آنکھیں بند کر لیں۔ سبق ختم ہونے پر گھنٹی بجے گی اور اگلے سبق کی نیت سنائی دے گی۔" : "Close your eyes. When a sabaq ends, the bell rings and the next niyyat is read."}</p>
    <div class="ctl2"><button class="btn" id="bPause">${run.paused ? t("resume") : t("pause")}</button><button class="btn" id="bStop">${t("stop")}</button></div>
    <div class="toast"><span id="toast"></span></div></div>`;
  dialRO?.disconnect(); dialRO = new ResizeObserver(drawDial); dialRO.observe(app.querySelector("#dsvg"));
  app.querySelector("#bPause").onclick = () => { if (run.pre) return; if (run.paused) { run.paused = false; run.t0 = Date.now(); N.keepAwake(true); scheduleRest(); } else { run.acc = elapsed(); run.paused = true; N.keepAwake(false); N.cancelSegments(); } persistRun(); vSitting(); };
  app.querySelector("#bStop").onclick = () => { if (!run.pre) logMinutes(run.plan[run.i].s, Math.min(elapsed(), segMs(run.i))); finish(false); };
  drawDial(); showNiyyat();
}
function showNiyyat() {
  const el = document.getElementById("niy"); if (!el) return;
  const P = run.on ? run.plan : plan(), c = P[run.on ? run.i : 0]; if (!c) { el.innerHTML = ""; return; }
  el.innerHTML = `<b>${t("niyyatOf")} ${esc(sn(c.s, L()))}</b><p>${esc(niyText(c.s, L()))}</p>`;
}

async function testVoice(m) {
    m.textContent = t("testing");
    let used, info;
    const first = (plan()[0] || { s: cur() }).s;
    if (N.isNative) { const st = await N.testAnnounce(voiceItem(first), annMode()).catch(e => ({ voice: "", error: String(e && (e.message || e)) })); used = annMode() === "off" ? "off" : st.voice ? (st.voice === "ur" ? "ur-PK" : st.voice) : null; info = st; }
    else { N.primeAudio(); N.bell(1); await new Promise(r => setTimeout(r, 2600)); used = await announce(first); info = N.voiceInfo(); }
    const U = A.lang === "ur";
    if (used === "off") { m.textContent = ""; return; }
    if (!used) {
      m.innerHTML = esc(U ? "آواز نہیں چل سکی۔ فون کی الارم والیوم بڑھائیں، پھر نیچے سے اردو آواز انسٹال کریں۔" : "No voice could play. Turn up the phone's alarm volume, then install the Urdu voice below.") + `<br><small>${esc(info.error)}</small><br><button class="btn sm" id="bInst">${U ? "آواز انسٹال کریں" : "Install voice"}</button>`;
      const b = m.querySelector("#bInst"); if (b) b.onclick = () => N.openVoiceInstall(); return;
    }
    m.textContent = (U ? "آواز: " : "Voice: ") + used + (used.startsWith("ur") ? "" : " — " + (used.startsWith("hi") ? t("hindiVoice") : t("noVoice")));
    if (!used.startsWith("ur")) { m.insertAdjacentHTML("beforeend", `<br><button class="btn sm" id="bInst">${U ? "اردو آواز انسٹال کریں" : "Install Urdu voice"}</button>`); m.querySelector("#bInst").onclick = () => N.openVoiceInstall(); }
  }

/* ================= REPORT (shared) ================= */
// the diary itself, or (for the Shaikh) only the days the saalik sent
async function loadRange(uid, per, anchor, shared) {
  const { start, n } = range(per, anchor), end = addD(start, n - 1);
  const list = await A.be.list(`users/${uid}/${shared ? "shared" : "days"}`, { gte: start, lte: end }).catch(() => []);
  if (shared) { const c = {}; list.forEach(x => { const { id, ...rest } = x; c[id] = { ...normDay(rest), inc: rest.inc || PARTS }; }); return c; }
  const c = dayCache(uid); list.forEach(x => { const { id, ...rest } = x; c[id] = normDay(rest); });
  return c;
}
// who: {uid, name, age, bait, shaikhName, cur, guide, sifat, extra, shared, after}
// shared: the Shaikh's view, built from the days the saalik sent; otherwise the saalik chooses the parts
async function reportInto(box, who) {
  const mine = !who.shared;
  const inc0 = mine ? (A.me.p.pdfInc || PARTS) : null;
  box.innerHTML = `<div class="seg" role="group" id="per" style="max-width:480px;margin:0 auto 12px">${[["w", "p1w"], ["2w", "p2w"], ["m", "p1m"]].map(([p, k]) => `<button data-p="${p}" aria-pressed="${A.per === p}">${t(k)}</button>`).join("")}</div>
    <div class="dbar"><button class="btn" id="wPrev" aria-label="Previous"><span class="flip"><svg class="chev2" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span></button><div class="ttl"><h2 style="font-size:18px">${esc(rangeTitle(A.per, A.anchor, L()))}</h2></div><button class="btn" id="wNext" aria-label="Next"><span class="flip"><svg class="chev2" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span></button></div>
    ${mine ? `<details class="card fold" id="incBox"><summary><h2 style="font-size:15px">${t("pdfInc")}</h2><small>${nfmt(inc0.length)}/${nfmt(PARTS.length)} <span class="chev">⌄</span></small></summary><div class="fb"><div class="chips">${PARTS.map(x => `<button class="chip${inc0.includes(x) ? " on" : ""}" data-inc="${x}" aria-pressed="${inc0.includes(x)}">${esc(partL(x))}</button>`).join("")}</div></div></details>` : ""}
    <div id="rbody"><p class="empty">…</p></div>`;
  if (mine) on(box, "[data-inc]", "click", (e, b) => { const x = b.dataset.inc, cur0 = A.me.p.pdfInc || PARTS, nx = cur0.includes(x) ? cur0.filter(y => y !== x) : PARTS.filter(y => cur0.includes(y) || y === x); if (!nx.length) return; saveMe({ p: { ...A.me.p, pdfInc: nx } }); reportInto(box, who).then(() => { const ib = box.querySelector("#incBox"); if (ib) ib.open = true; }); });
  box.querySelectorAll("#per button").forEach(b => b.onclick = () => { A.per = b.dataset.p; reportInto(box, who); });
  box.querySelector("#wPrev").onclick = () => { A.anchor = shift(A.per, A.anchor, -1); reportInto(box, who); };
  box.querySelector("#wNext").onclick = () => { A.anchor = shift(A.per, A.anchor, 1); reportInto(box, who); };
  const days = await loadRange(who.uid, A.per, A.anchor, who.shared);
  if (!box.isConnected) return;
  const extra = who.extra || [];
  const r = periodData(A.per, A.anchor, days, extra, !!who.shared);
  // the Shaikh sees the parts that were sent on at least one of these days
  const inc = mine ? inc0 : PARTS.filter(x => r.cks.some(k => (days[k].inc || PARTS).includes(x)));
  const secs = summary(r, L(), who.cur, who.sifat(L()), inc), has = x => inc.includes(x);
  const n = nfmt;
  const kps = [has("n") && [n(r.j) + "/" + n(r.N), t("kNamaz")], has("n") && [n(r.q), t("kQaza"), r.q > 0], has("z") && [n(r.azPct) + "%", t("kAzkar")], has("m") && [n(r.hrs), t("kMur")], has("t") && [n(r.qd) + "/" + n(r.td), t("kQuran")]].filter(Boolean);
  box.querySelector("#rbody").innerHTML = `<div class="kps">${(r.cd ? kps : []).map(([v, l, bad]) => `<div class="kp"><b class="${bad ? "bad" : ""}">${esc(v)}</b><span>${esc(l)}</span></div>`).join("")}</div>
    <div class="sum">${secs.map(sec => { let h = `<h3>${esc(sec.h)}</h3>`, ul = false; sec.items.forEach(x => { if (x.k === "li" && !ul) { h += "<ul>"; ul = true; } if (x.k !== "li" && ul) { h += "</ul>"; ul = false; } h += x.k === "li" ? `<li>${esc(x.t)}</li>` : x.k === "day" ? `<h4>${esc(x.t)}</h4>` : x.k === "lab" ? `<p><span class="lb">${esc(x.l)}:</span> ${esc(x.t)}</p>` : `<p>${esc(x.t)}</p>`; }); return h + (ul ? "</ul>" : ""); }).join("")}</div>
    <div class="row" style="margin-top:14px"><button class="btn pri" id="bPdf">${t("pdf")}</button><span id="pdfShareBox" class="row"></span></div><p class="hint" id="pdfMsg" style="overflow-wrap:anywhere"></p>`;
  box.querySelector("#bPdf").onclick = async () => {
    const msg = box.querySelector("#pdfMsg"), btn = box.querySelector("#bPdf"); msg.textContent = t("pdfDraw"); btn.disabled = true;
    try {
      const rUr = periodData(A.per, A.anchor, days, extra, !!who.shared);
      const blob = await Promise.race([drawPdf({ per: A.per, anchor: A.anchor, name: who.name, age: who.age, shaikh: who.shaikhName, bait: who.bait, cur: who.cur, r: rUr, inc, secs: summary(rUr, "ur", who.cur, who.sifat("ur"), inc), hadj: A.me?.p?.hadj }),
        new Promise((_, rej) => setTimeout(() => rej(new Error("Preparing pages timed out")), 60000))]);
      const { start, n: cnt } = range(A.per, A.anchor);
      const fname = `Sulook-report_${start}_to_${addD(start, cnt - 1)}.pdf`;
      msg.textContent = t("pdfSave");
      const r = await N.savePdf(blob, fname);
      msg.textContent = r.where ? t("pdfSaved") + " " + r.where : t("pdfOk");
      if (N.isNative && r.uri) {
        const mk = (label, fn) => { const b = document.createElement("button"); b.className = "btn"; b.textContent = label; b.onclick = () => fn(r.uri, fname).catch(e => { msg.textContent = t("pdfErr") + " (" + String(e && (e.message || e)).slice(0, 140) + ")"; }); return b; };
        box.querySelector("#pdfShareBox").replaceChildren(mk(A.lang === "ur" ? "شیئر (واٹس ایپ وغیرہ)" : "Share (WhatsApp etc.)", N.sharePdf), mk(A.lang === "ur" ? "کھولیں" : "Open", N.openPdf));
      }
    } catch (e) { console.error(e); msg.textContent = t("pdfErr") + " (" + String((e && (e.message || e)) || "").slice(0, 120) + ")"; }
    btn.disabled = false;
  };
  if (who.after) who.after(days, r);
}
const baitText = p => p?.baitDate ? (() => { const y = (Date.now() - pd(p.baitDate).getTime()) / (365.25 * 864e5); return (A.lang === "ur" ? ud(Math.max(0, Math.floor(y * 10) / 10)) + " سال" : Math.max(0, Math.floor(y * 10) / 10) + " years"); })() : "";
function vReport() {
  const v = shell(t("tReport"), `<div id="rep"></div>`);
  const p = A.me.p;
  reportInto(v.querySelector("#rep"), { uid: uidMe(), name: p.name || A.me.name, age: p.age, bait: p.baitDate ? ud(pd(p.baitDate).getFullYear()) : "", shaikhName: A.shaikh?.name || "", cur: cur(), guide: A.guide, extra: extrasOf(A.guide, p), sifat: l => sifatOf(cur(), l) });
}

/* ================= SAALIK: AHWAAL ================= */
async function vAhwaal() {
  const my = ++A.seq, uid = uidMe();
  const v = shell(t("tAhwaal"), `<div class="loading" style="min-height:40vh"><div class="spin"></div></div>`);
  if (!A.me.shaikhId) { v.innerHTML = `<p class="empty">${t("needShaikh")}</p><p style="text-align:center"><a class="btn pri" href="#profile" style="display:inline-flex;align-items:center;text-decoration:none">${t("tProfile")}</a></p>`; return; }
  const list = (await A.be.list(`users/${uid}/ahwaal`).catch(() => [])).sort((a, b) => b.at - a.at);
  if (my !== A.seq) return;
  let draft = ""; try { draft = localStorage.getItem("nsd.draft") || ""; } catch (e) {}
  v.innerHTML = `<div class="card"><h2 class="h2">${t("ahwaalH")}</h2><p class="hint">${t("ahwaalHint")}</p><textarea id="aTxt" style="min-height:170px">${esc(draft)}</textarea>
      <label class="ckl"><input type="checkbox" id="aAtt" checked> <span>${t("attach")}</span></label>
      <button class="btn pri" id="aSend">${t("send")}</button></div>
    <div id="aList">${list.length ? list.map(letterHtml).join("") : `<p class="empty">${t("noLetters")}</p>`}</div>`;
  v.querySelector("#aTxt").oninput = e => { try { localStorage.setItem("nsd.draft", e.target.value); } catch (x) {} };
  v.querySelector("#aSend").onclick = async () => {
    const text = v.querySelector("#aTxt").value.trim(); if (!text) return;
    v.querySelector("#aSend").disabled = true;
    let sumTxt = "";
    if (v.querySelector("#aAtt").checked) { const days = await loadRange(uid, "2w", today()); const r = periodData("2w", today(), days, extrasOf(A.guide, A.me.p)); sumTxt = rangeTitle("2w", today(), "ur") + "\n\n" + summaryText(summary(r, "ur", cur(), sifatOf(cur(), "ur"))); }
    const now = Date.now();
    const p = A.be.add(`users/${uid}/ahwaal`, { shaikhId: A.me.shaikhId, at: now, text, summary: sumTxt, reply: "", replyAt: 0 });
    await Promise.race([p, new Promise(r => setTimeout(r, 2500))]);
    await save("users/" + uid, { lastAhwaalAt: now }, true, true); A.me.lastAhwaalAt = now;
    try { localStorage.removeItem("nsd.draft"); } catch (e) {}
    toast(t("sent")); vAhwaal();
  };
}
function letterHtml(a) {
  const dt = new Date(a.at || 0); const ds = dayName(dk(dt), L()) + " · " + dt.toLocaleTimeString(A.lang === "ur" ? "ur-PK" : "en-GB", { hour: "2-digit", minute: "2-digit" });
  return `<div class="letter"><div class="meta">${esc(ds)}</div><div class="txt">${esc(a.text)}</div>${a.summary ? `<details><summary>${A.lang === "ur" ? "خلاصہ" : "Summary"}</summary><pre>${esc(a.summary)}</pre></details>` : ""}
    ${a.reply ? `<div class="rep"><span class="lb">${t("reply")}:</span>\n${esc(a.reply)}</div>` : `<div class="meta">${t("noReply")}</div>`}</div>`;
}

/* ================= SAALIK: PROFILE ================= */
function vProfile() {
  const p = A.me.p, g = A.guide;
  let rem = {}; try { rem = JSON.parse(localStorage.getItem("nsd.rem") || "{}"); } catch (e) {}
  const F = (id, k, type = "text", extra = "") => `<label class="f"><span>${t(k)}</span><input type="${type}" id="${id}" value="${esc(p[id] || "")}" ${extra}></label>`;
  const v = shell(t("tProfile"), `
    <div class="card"><h2 class="h2">${t("taarufH")}</h2><div class="grid2">
      ${F("name", "name")}${F("father", "father")}${F("age", "age", "number", 'inputmode="numeric" min="5" max="120"')}${F("city", "city")}${F("phone", "phone", "tel")}${F("work", "work")}${F("family", "family")}${F("baitDate", "baitDate", "date")}${F("prevSilsila", "prevSilsila")}${F("health", "health")}</div>
      <label class="f"><span>${t("about")}</span><textarea id="about">${esc(p.about || "")}</textarea></label></div>
    <div class="card sec"><div class="sech"><h2 class="h2" style="margin:0">${t("tkH")}</h2><a class="btn sm pri" href="#tk" style="display:inline-flex;align-items:center;text-decoration:none">${t("tkOpen")}</a></div><p class="hint">${t("tkGateHint")}</p></div>
    <div class="card sec"><h2 class="h2">${t("shaikhH")}</h2>
      ${A.me.shaikhId ? `<p><span class="lb">${t("linked")}:</span> ${esc(A.shaikh?.name || "")}</p>` : `<p class="hint">${t("waitLink")}</p>`}
      ${F("shName", "shName")}
      <label class="f"><span>${t("curSabaq")}${g ? " · " + t("givenBy") : ""}</span><select id="cur"${g ? " disabled" : ""}>${opts(cur())}</select></label></div>
    <div class="card sec" id="shareBox"><h2 class="h2">${t("sharePrefH")}</h2><p class="hint">${t("sharePrefHint")}</p>
      <label class="f"><span>${t("shareMode")}</span><select id="shMode">${[["ask", "mAsk"], ["always", "mAlways"], ["never", "mNever"]].map(([m, k]) => `<option value="${m}"${shareP().mode === m ? " selected" : ""}>${t(k)}</option>`).join("")}</select></label>
      <h3 class="lb" style="display:block;margin:12px 0 8px">${t("shareParts")}</h3><div class="chips">${PARTS.map(x => `<button class="chip${shareP().items.includes(x) ? " on" : ""}" data-shp="${x}" aria-pressed="${shareP().items.includes(x)}">${esc(partL(x))}</button>`).join("")}</div></div>
    <div class="card sec" id="ownBox"><h2 class="h2">${t("ownH")}</h2><p class="hint">${t("ownHint")}</p>
      <h3 class="lb" style="display:block;margin:4px 0 8px">${t("ownZ")}</h3>${(p.myZ || []).map((x, i) => `<div class="mr"><input type="text" data-oz="${i}" value="${esc(x.name || "")}" placeholder="${t("ownName")}" aria-label="${t("ownName")}"><input type="number" data-ozn="${i}" min="0" inputmode="numeric" value="${+x.n || ""}" placeholder="${t("countOpt")}" aria-label="${t("countOpt")}"><button class="x" data-ozx="${i}" aria-label="Remove">×</button></div>`).join("")}<button class="btn sm" id="ozAdd">${t("ownAdd")}</button>
      <h3 class="lb" style="display:block;margin:14px 0 8px">${t("ownN")}</h3>${(p.myN || []).map((x, i) => `<div class="mr"><input type="text" data-on="${i}" value="${esc(x.name || "")}" placeholder="${t("ownName")}" aria-label="${t("ownName")}" style="grid-column:span 2"><button class="x" data-onx="${i}" aria-label="Remove">×</button></div>`).join("")}<button class="btn sm" id="onAdd">${t("ownAdd")}</button></div>
    <div class="card sec"><h2 class="h2">${t("langH")}</h2><div class="grid2">
      <label class="f"><span>${t("lang")}</span><select id="lng"><option value="ur"${A.lang === "ur" ? " selected" : ""}>اردو</option><option value="en"${A.lang === "en" ? " selected" : ""}>English</option></select></label>
      <label class="f"><span>${t("annLang")}</span><select id="ann"><option value="ur">اردو</option><option value="en">English</option><option value="off">${t("annOff")}</option></select></label>
      <label class="f"><span>${t("hijriAdj")}</span><select id="hadj">${[-2, -1, 0, 1, 2].map(x => `<option value="${x}"${(+p.hadj || 0) === x ? " selected" : ""}>${x > 0 ? "+" : ""}${nfmt(x)} ${t("days")} · ${esc(hijri(today(), L(), x))}</option>`).join("")}</select></label></div>
      <div class="sec" id="voiceBox"><h3 class="lb">${t("voiceH")}</h3><p class="hint">${t("voiceHint")}</p><button class="btn sm" id="vList">${t("voiceChoose")}</button><div id="vRows"></div></div></div>
    <div class="card sec"><h2 class="h2">${t("remH")}</h2><div class="grid2">
      <label class="f"><span>${t("remM")}</span><input type="time" id="rM" value="${esc(rem.m || "")}"></label>
      <label class="f"><span>${t("remE")}</span><input type="time" id="rE" value="${esc(rem.e || "")}"></label>
      <label class="f"><span>${t("remK")}</span><input type="time" id="rK" value="${esc(rem.k || "")}"></label></div>
      <button class="btn sm" id="rSave" style="margin-top:10px">${t("remSave")}</button><span class="hint" id="rMsg"></span></div>
    ${!A.me.shaikhId ? `<div class="card sec"><h2 class="h2">${t("mySifatH")}</h2><p class="hint">${t("mySifatHint")}</p>${S.map((x, i) => `<details class="sf"${i === cur() ? " open" : ""}><summary>${i + 1}. ${esc(sn(i, L()))}</summary><textarea data-sf="${i}" placeholder="${esc(defSifat(i, L()))}">${esc((p.sifat || {})[i] || "")}</textarea></details>`).join("")}</div>` : ""}
    <div class="card sec">${sizeSel("fs")}</div>
    ${accountCard()}`);
  bindSize(v, "fs"); bindAccount(v);
  v.querySelector("#ann").value = annMode();
  v.querySelector("#vList").onclick = () => voicePicker(v.querySelector("#vRows"));
  v.querySelector("#hadj").onchange = e => saveMe({ p: { ...A.me.p, hadj: +e.target.value } });
  ["name", "father", "age", "city", "phone", "work", "family", "baitDate", "prevSilsila", "health", "about", "shName"].forEach(id => { const el = v.querySelector("#" + id); el.addEventListener("input", () => { const np = { ...A.me.p, [id]: el.value }; const patch = { p: np }; if (id === "name") patch.name = el.value; saveMe(patch); }); });
  v.querySelector("#ann").onchange = e => saveMe({ p: { ...A.me.p, ann: e.target.value } });
  v.querySelector("#lng").onchange = e => setLang(e.target.value);
  if (!g) v.querySelector("#cur").onchange = e => saveMe({ p: { ...A.me.p, cur: +e.target.value } });
  on(v, "[data-sf]", "input", (e, ta) => saveMe({ p: { ...A.me.p, sifat: { ...(A.me.p.sifat || {}), [ta.dataset.sf]: ta.value } } }));
  // sharing preferences
  v.querySelector("#shMode").onchange = e => saveMe({ p: { ...A.me.p, share: { ...shareP(), mode: e.target.value } } });
  on(v, "[data-shp]", "click", (e, b) => { const it = shareP().items, x = b.dataset.shp, nx = it.includes(x) ? it.filter(y => y !== x) : PARTS.filter(y => it.includes(y) || y === x); saveMe({ p: { ...A.me.p, share: { ...shareP(), items: nx } } }); b.classList.toggle("on", nx.includes(x)); b.setAttribute("aria-pressed", nx.includes(x)); });
  // own azkaar and nawafil
  const own = (key, fn, redraw) => { const list = (A.me.p[key] || []).map(x => ({ ...x })); fn(list); saveMe({ p: { ...A.me.p, [key]: list } }); if (redraw) { const y = window.scrollY; vProfile(); window.scrollTo(0, y); } };
  const nid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  on(v, "[data-oz]", "input", (e, i) => own("myZ", l => { l[+i.dataset.oz].name = i.value; }));
  on(v, "[data-ozn]", "input", (e, i) => own("myZ", l => { l[+i.dataset.ozn].n = Math.max(0, +i.value || 0); }));
  on(v, "[data-ozx]", "click", (e, b) => own("myZ", l => l.splice(+b.dataset.ozx, 1), true));
  on(v, "[data-on]", "input", (e, i) => own("myN", l => { l[+i.dataset.on].name = i.value; }));
  on(v, "[data-onx]", "click", (e, b) => own("myN", l => l.splice(+b.dataset.onx, 1), true));
  v.querySelector("#ozAdd").onclick = () => own("myZ", l => l.push({ id: nid(), name: "", n: 0 }), true);
  v.querySelector("#onAdd").onclick = () => own("myN", l => l.push({ id: nid(), name: "" }), true);
  if (location.hash === "#profile/own") setTimeout(() => v.querySelector("#ownBox")?.scrollIntoView({ block: "start" }), 50);
  v.querySelector("#rSave").onclick = async () => {
    const r = { m: v.querySelector("#rM").value, e: v.querySelector("#rE").value, k: v.querySelector("#rK").value };
    try { localStorage.setItem("nsd.rem", JSON.stringify(r)); } catch (e) {}
    const ok = await N.setReminders(r, { m: T.remM[1] + " · " + T.remM[0], e: T.remE[1] + " · " + T.remE[0], k: T.remK[1] + " · " + T.remK[0], body: "نقشبندیہ سلوک ڈائری" }).catch(() => false);
    v.querySelector("#rMsg").textContent = ok ? " " + t("remOk") : (N.isNative ? "" : " (Android app)");
  };

}

/* ================= SHAIKH ================= */
async function loadSaaliks(force) {
  if (A.saaliks && !force) return A.saaliks;
  const me = uidMe();
  const list = await A.be.list("users", { where: ["shaikhId", me] }).catch(e => { console.error(e); return []; });
  const wk = range("w", today()).start;
  await Promise.all(list.map(async u => {
    A.sCache[u.id] = u;
    let st = u.st;
    if (!st || st.wk !== wk || st.v !== 2) {
      // older app versions, or no entry yet this week: work it out from the days the saalik sent
      const ds = await A.be.list(`users/${u.id}/shared`, { gte: addD(today(), -13) }).catch(() => []);
      const c = {}; ds.forEach(x => { const { id, ...rest } = x; c[id] = { ...normDay(rest), inc: rest.inc || PARTS }; });
      const r = periodData("w", today(), c, [], true); const has = ds.map(x => x.id).sort();
      st = { ...(st || {}), d7: week7(c), last: has[has.length - 1] || null, j: r.j, a: r.a, q: r.q, N: r.N, az: r.azPct, mur: r.mur, qd: r.qd, cd: r.cd };
    }
    u.stv = st;
    u.last = st.last || null;
    u.gap = u.last ? Math.round((pd(today()) - pd(u.last)) / 864e5) : 99;
    u.wk = { q: st.q || 0, hrs: (Math.round((st.mur || 0) / 6) / 10).toString(), azPct: st.az || 0 };
    u.unread = (u.lastAhwaalAt || 0) > (A.seen[u.id] || 0);
    u.att = u.unread || u.gap >= 3 || u.wk.q >= 2;
  }));
  list.sort((a, b) => (b.att - a.att) || String(a.p?.name || a.name).localeCompare(String(b.p?.name || b.name)));
  A.saaliks = list; return list;
}
const sName = u => u.p?.name || u.name || u.email || "—";
const lastTxt = u => u.last == null ? t("never") : u.gap === 0 ? t("today") : nfmt(u.gap) + " " + t("daysAgo");
function sabaqSince(u) { const c = u.guide?.cur ?? u.stv?.cur ?? u.p?.cur; const h = (u.guide?.history || []).filter(x => x.s === c).pop(); const date = h ? h.date : u.stv?.since; if (!date) return ""; const d = Math.round((pd(today()) - pd(date)) / 864e5); return nfmt(d) + " " + (A.lang === "ur" ? "دن" : "days"); }
let sFilter = "all", sQuery = "";
async function vSaaliks() {
  const my = ++A.seq, U = A.lang === "ur";
  const v = shell(A.myShaikh?.name || t("tSaaliks"), `<div class="loading" style="min-height:40vh"><div class="spin"></div></div>`);
  const list = await loadSaaliks(true);
  if (my !== A.seq) return;
  if (!list.length) { v.innerHTML = `<div class="card" style="text-align:center"><p>${t("noSaaliks2")}</p></div>`; shellDot(); return; }
  const cities = [...new Set(list.map(u => (u.p?.city || "").trim()).filter(Boolean))].sort();
  const att = list.filter(u => u.att).length, unr = list.filter(u => u.unread).length;
  v.innerHTML = `<input type="search" id="q" class="search" placeholder="🔍 ${U ? "سالک کا نام تلاش کریں" : "Search by name"}" value="${esc(sQuery)}">
    <div class="chips" id="flt" style="margin-top:8px">${[["all", (U ? "سب " : "All ") + nfmt(list.length)], ["att", t("attention") + " " + nfmt(att)], ["new", t("newAhwaal") + " " + nfmt(unr)], ...cities.map(c => ["c:" + c, c])].map(([k, l]) => `<button class="chip${sFilter === k ? " on" : ""}" data-f="${esc(k)}">${esc(l)}</button>`).join("")}</div>
    <div class="sl" id="sl"></div>`;
  const draw = () => {
    const q = sQuery.trim().toLowerCase();
    const rows = list.filter(u => (!q || sName(u).toLowerCase().includes(q)) && (sFilter === "all" || (sFilter === "att" && u.att) || (sFilter === "new" && u.unread) || (sFilter.startsWith("c:") && (u.p?.city || "").trim() === sFilter.slice(2))));
    v.querySelector("#sl").innerHTML = rows.length ? rows.map(u => {
      const c = u.guide?.cur ?? u.stv?.cur ?? u.p?.cur ?? 0, w = u.wk, d7 = (u.stv?.d7 || "-------").split("");
      const quiet = u.gap >= 3 && u.gap < 99 ? `<span class="tag">${nfmt(u.gap)} ${U ? "دن سے خاموش" : "days quiet"}</span>` : "";
      return `<a class="sc row2${u.att ? " att" : ""}" href="#s/${esc(u.id)}/${u.unread ? "ahwaal" : "tk"}"><div class="av">${esc(sName(u).trim().charAt(0) || "؟")}</div><div class="b">
        <div><strong>${esc(sName(u))}</strong> ${u.unread ? `<span class="tag">${t("newAhwaal")}</span>` : ""} ${quiet}</div>
        <div class="m">${esc(sn(c, L()))}${sabaqSince(u) ? " · " + sabaqSince(u) : ""} · ${t("lastEntry")}: ${esc(lastTxt(u))}</div>
        <div class="d7" title="7">${d7.map(x => `<i class="${x === "q" ? "q" : x === "f" ? "" : "o"}"></i>`).join("")}</div>
        <div class="m">${t("kQaza")} <b>${nfmt(w.q)}</b> · ${t("kMur")} <b>${nfmt(w.hrs)}</b> · ${t("kAzkar")} <b>${nfmt(w.azPct)}%</b></div></div></a>`;
    }).join("") : `<p class="empty">—</p>`;
  };
  v.querySelector("#q").oninput = e => { sQuery = e.target.value; draw(); };
  on(v, "#flt .chip", "click", (e, b) => { sFilter = b.dataset.f; v.querySelectorAll("#flt .chip").forEach(x => x.classList.toggle("on", x === b)); draw(); });
  draw(); shellDot();
}
function shellDot() { const a = document.querySelector('nav.tabs a[href="#inbox"]'); if (a && (A.saaliks || []).some(s => s.unread) && !a.querySelector(".dot")) a.insertAdjacentHTML("beforeend", '<i class="dot"></i>'); }
async function vInbox() {
  const my = ++A.seq;
  const v = shell(t("tAhwaal"), `<div class="loading" style="min-height:40vh"><div class="spin"></div></div>`);
  const list = await loadSaaliks(false);
  const items = await Promise.all(list.map(async u => { const ls = await A.be.list(`users/${u.id}/ahwaal`).catch(() => []); ls.sort((a, b) => b.at - a.at); return { u, a: ls[0], open: ls.filter(x => !x.reply).length }; }));
  if (my !== A.seq) return;
  const rows = items.filter(x => x.a).sort((a, b) => (b.u.unread - a.u.unread) || (b.a.at - a.a.at));
  v.innerHTML = rows.length ? `<div class="sl">${rows.map(({ u, a, open }) => `<a class="sc${u.unread ? " att" : ""}" href="#s/${esc(u.id)}/ahwaal"><div class="t"><strong>${esc(sName(u))}</strong><span>${esc(dayName(dk(new Date(a.at)), L()))}</span></div><div class="txt" style="max-height:4.2em;overflow:hidden">${esc(a.text)}</div>${u.unread ? `<span class="tag">${t("newAhwaal")}</span> ` : ""}${open ? `<span class="tag blue">${nfmt(open)} ${t("noReply")}</span>` : ""}</a>`).join("")}</div>` : `<p class="empty">${t("noLetters")}</p>`;
}
async function vSaalik(uid, tab) {
  const my = ++A.seq;
  let u = A.sCache[uid];
  if (!u) { await loadSaaliks(true); u = A.sCache[uid]; }
  if (my !== A.seq) return;
  if (!u) { shell(t("tSaaliks"), `<p class="empty">—</p>`, { back: "#saaliks", tab: "saaliks" }); return; }
  if (u.guide === undefined) u.guide = await A.be.get(`users/${uid}/guide/main`).catch(() => null);
  if (my !== A.seq) return;
  const c = u.guide?.cur ?? u.p?.cur ?? 0;
  const tabs = [["tk", "sTk"], ["days", "sDays"], ["ahwaal", "sLetters"], ["guide", "sGuide"]];
  const v = shell(sName(u), `<div class="card"><div class="t"><strong>${esc(sn(c, L()))}</strong>${sabaqSince(u) ? ` <span class="hint">· ${esc(sabaqSince(u))} ${t("onSabaq")}</span>` : ""}</div><div class="hint">${t("lastEntry")}: ${esc(lastTxt(u))}</div></div>
    <nav class="stabs">${tabs.map(([k, l]) => `<a href="#s/${esc(uid)}/${k}" ${tab === k ? 'aria-current="page"' : ""}>${t(l)}${k === "ahwaal" && u.unread ? " •" : ""}</a>`).join("")}</nav><div id="sb" class="sec"></div>`, { back: "#saaliks", tab: "saaliks" });
  const sb = v.querySelector("#sb"), p = u.p || {};
  if (tab === "tk") {
    const tk = await A.be.get(`users/${uid}/tk/main`).catch(() => null);
    if (my !== A.seq) return;
    const adds = (tk?.add || []).map(x => x.at).sort((a, b) => b - a);
    const rows = [["name", p.name || u.name], ["father", p.father], ["age", p.age], ["city", p.city], ["phone", p.phone], ["work", p.work], ["family", p.family], ["baitDate", p.baitDate ? p.baitDate + (baitText(p) ? " (" + baitText(p) + ")" : "") : ""], ["prevSilsila", p.prevSilsila], ["health", p.health], ["about", p.about]];
    sb.innerHTML = `<div class="card"><dl class="kv">${rows.map(([k, val]) => `<dt>${t(k)}</dt><dd>${esc(val || "—")}</dd>`).join("")}<dt>Email</dt><dd style="direction:ltr;text-align:start">${esc(u.email || "")}</dd></dl></div>
      <div class="card sec">${tk ? `<p class="hint" style="margin:0">${esc(dateTxt(tk.at))}${adds.length ? " · " + t("tkAdds") + ": " + adds.map(dateTxt).map(esc).join("، ") : ""}</p>` : ""}${TKS.map(([sk, lk]) => tkSecHtml(tk, sk, lk)).join("")}</div>
      <div class="card sec"><h2 class="h2">${t("history")}</h2>${(u.guide?.history || []).length ? `<ul>${[...u.guide.history].reverse().map(h => `<li><b>${esc(sn(h.s, L()))}</b> · ${esc(dayName(h.date, L()))}${h.note ? "<br><span class='hint'>" + esc(h.note) + "</span>" : ""}</li>`).join("")}</ul>` : `<p class="hint">—</p>`}</div>`;
  } else if (tab === "ahwaal") {
    const ls = (await A.be.list(`users/${uid}/ahwaal`).catch(() => [])).sort((a, b) => b.at - a.at);
    if (my !== A.seq) return;
    if (u.unread) { A.seen[uid] = Date.now(); u.unread = false; save(`shaikhs/${uidMe()}/private/seen`, { [uid]: A.seen[uid] }, true, true); }
    sb.innerHTML = ls.length ? ls.map(a => `<div class="letter">${letterHtml(a).replace(/^<div class="letter">|<\/div>$/g, "")}
      <label class="f"><span>${t("writeReply")}</span><textarea data-rid="${esc(a.id)}">${esc(a.reply || "")}</textarea></label><button class="btn sm pri" data-send="${esc(a.id)}" style="margin-top:6px">${t("sendReply")}</button></div>`).join("") : `<p class="empty">${t("noLetters")}</p>`;
    on(sb, "[data-send]", "click", async (e, b) => { const id = b.dataset.send, txt = sb.querySelector(`[data-rid="${CSS.escape(id)}"]`).value.trim(); if (!txt) return; await save(`users/${uid}/ahwaal/${id}`, { reply: txt, replyAt: Date.now() }, true); vSaalik(uid, "ahwaal"); });
  } else if (tab === "days") {
    // only the days the saalik sent, with the parts he chose; a note can be left on any of them
    reportInto(sb, { uid, shared: true, name: p.name || u.name, age: p.age, bait: p.baitDate ? ud(pd(p.baitDate).getFullYear()) : "", shaikhName: A.myShaikh?.name || "", cur: c, guide: u.guide, extra: extrasOf(u.guide, p), sifat: l => shSifat(c, l),
      after: async days => {
        const ks = Object.keys(days).filter(k => days[k].kai || days[k].muh).sort().reverse(); if (!ks.length || my !== A.seq) return;
        const cms = await A.be.list(`users/${uid}/comments`, { gte: ks[ks.length - 1] }).catch(() => []); const cm = Object.fromEntries(cms.map(x => [x.id, x.text]));
        if (my !== A.seq || !sb.isConnected) return;
        sb.insertAdjacentHTML("beforeend", `<h2 class="h2 sec">${t("kaiH")} · ${t("comment")}</h2>` + ks.map(k => { const x = days[k]; return `<div class="letter"><div class="lb">${esc(dayName(k, L()))}</div>${x.kai ? `<p><span class="lb">${t("kaiH")}:</span> ${esc(x.kai)}</p>` : ""}${x.muh ? `<p><span class="lb">${t("muhH")}:</span> ${esc(x.muh)}</p>` : ""}
          <label class="f"><span>${t("comment")}</span><textarea data-cd="${esc(k)}" style="min-height:70px">${esc(cm[k] || "")}</textarea></label><button class="btn sm" data-cs="${esc(k)}" style="margin-top:6px">${t("saveNote")}</button></div>`; }).join(""));
        on(sb, "[data-cs]", "click", async (e, b) => { const id = b.dataset.cs, txt = sb.querySelector(`[data-cd="${id}"]`).value.trim(); await save(`users/${uid}/comments/${id}`, { text: txt, at: Date.now() }, false); });
      } });
  } else if (tab === "guide") {
    const g = JSON.parse(JSON.stringify(u.guide || { cur: c, history: [], mam: { dur: 100, ist: 100, extra: [] }, plan: [{ s: c, m: 30 }] }));
    g.mam = g.mam || { dur: 100, ist: 100, extra: [] }; g.mam.extra = g.mam.extra || []; g.plan = g.plan || [{ s: c, m: 30 }]; g.history = g.history || [];
    const draw = () => {
      sb.innerHTML = `<div class="card"><h2 class="h2">${t("giveSabaq")}</h2><label class="f"><span>${t("curSabaq")}</span><select id="gS">${opts(g.cur ?? c)}</select></label>
        <label class="f"><span>${t("sabaqNote")}</span><textarea id="gN" style="min-height:70px"></textarea></label><button class="btn pri" id="gGive" style="margin-top:8px">${t("giveSabaq")}</button></div>
        <div class="card sec"><h2 class="h2">${t("mamH")}</h2><div class="grid2"><label class="f"><span>${t("durCount")}</span><input type="number" id="gD" inputmode="numeric" min="1" value="${g.mam.dur || 100}"></label><label class="f"><span>${t("istCount")}</span><input type="number" id="gI" inputmode="numeric" min="1" value="${g.mam.ist || 100}"></label></div>
          <h3 class="hint" style="margin-top:12px">${t("extraH")}</h3>${g.mam.extra.map((x, i) => `<div class="mr"><input type="text" data-ex="${i}" value="${esc(x.ur || x.en)}" aria-label="${t("extraH")}"><input type="number" data-exn="${i}" min="0" inputmode="numeric" value="${+x.n || ""}" placeholder="${t("countOpt")}" aria-label="${t("countOpt")}"><button class="x" data-exx="${i}" aria-label="Remove">×</button></div>`).join("")}<button class="btn sm" id="gAddX">${t("addItem")}</button></div>
        <div class="card sec"><h2 class="h2">${t("planForSaalik")}</h2>${g.plan.map((x, i) => `<div class="mr"><select data-ps="${i}">${opts(+x.s)}</select><input type="number" data-pm="${i}" min="1" value="${x.m}"><button class="x" data-px="${i}" aria-label="Remove">×</button></div>`).join("")}<button class="btn sm" id="gAddP">${t("addSabaq")}</button></div>
        <button class="btn pri sec" id="gSave">${t("saveGuide")}</button>`;
      sb.querySelector("#gD").oninput = e => g.mam.dur = Math.max(1, +e.target.value || 100);
      sb.querySelector("#gI").oninput = e => g.mam.ist = Math.max(1, +e.target.value || 100);
      on(sb, "[data-ex]", "input", (e, i) => { const x = g.mam.extra[+i.dataset.ex]; x.ur = i.value; x.en = i.value; });
      on(sb, "[data-exn]", "input", (e, i) => { g.mam.extra[+i.dataset.exn].n = Math.max(0, +i.value || 0); });
      on(sb, "[data-exx]", "click", (e, b) => { g.mam.extra.splice(+b.dataset.exx, 1); draw(); });
      sb.querySelector("#gAddX").onclick = () => { g.mam.extra.push({ id: Date.now().toString(36), ur: "", en: "" }); draw(); };
      on(sb, "[data-ps]", "change", (e, s) => g.plan[+s.dataset.ps].s = +s.value);
      on(sb, "[data-pm]", "change", (e, s) => g.plan[+s.dataset.pm].m = Math.max(1, +s.value || 1));
      on(sb, "[data-px]", "click", (e, b) => { g.plan.splice(+b.dataset.px, 1); draw(); });
      sb.querySelector("#gAddP").onclick = () => { g.plan.push({ s: g.cur ?? c, m: 15 }); draw(); };
      const store = async () => { g.mam.extra = g.mam.extra.filter(x => (x.ur || "").trim()); g.updatedAt = Date.now(); const r = await save(`users/${uid}/guide/main`, g, false); u.guide = JSON.parse(JSON.stringify(g)); return r; };
      sb.querySelector("#gGive").onclick = async () => { const s = +sb.querySelector("#gS").value; g.cur = s; g.history.push({ s, date: today(), note: sb.querySelector("#gN").value.trim() }); g.plan = [{ s, m: g.plan[0]?.m || 30 }]; await store(); vSaalik(uid, "guide"); };
      sb.querySelector("#gSave").onclick = store;
    };
    draw();
  }
}
async function vShaikhSettings() {
  const s = A.myShaikh, uid = uidMe();
  const v = shell(t("tSettings"), `
    <div class="card"><label class="f" style="margin:0"><span>${t("shaikhName")}</span><input type="text" id="sn" value="${esc(s.name || "")}"></label></div>
    <div class="card sec"><h2 class="h2">${t("noticeH")}</h2><textarea id="nt">${esc(s.notice || "")}</textarea><button class="btn sm pri" id="ns" style="margin-top:8px">${t("saveNotice")}</button></div>
    <div class="card sec"><h2 class="h2">${t("sifatNiyH")}</h2><p class="hint">${t("sifatHint")} ${t("sifatNiyHint")}</p>${S.map((x, i) => { const n = (s.niyyat || {})[i] || {}; return `<details class="sf"><summary>${i + 1}. ${esc(sn(i, L()))}${(s.sifat || {})[i] ? " ✓" : ""}</summary>
      <label class="f"><span>${t("sifatOf")} ${esc(sn(i, L()))}</span><textarea data-sf="${i}" style="min-height:70px" placeholder="${esc(defSifat(i, L()))}">${esc((s.sifat || {})[i] || "")}</textarea></label>
      <label class="f"><span>${t("niyUr")}</span><textarea data-nu="${i}" dir="rtl" style="min-height:90px" placeholder="${esc(NIY[i].ur)}">${esc(n.ur || "")}</textarea></label>
      <label class="f"><span>${t("niyRo")}</span><textarea data-nr="${i}" dir="ltr" style="min-height:90px" placeholder="${esc(NIY[i].ro)}">${esc(n.ro || "")}</textarea></label></details>`; }).join("")}<button class="btn pri" id="ss" style="margin-top:10px">${t("saveSifat")}</button></div>
    <div class="card sec">${sizeSel("fs")}</div>
    ${accountCard()}`);
  bindSize(v, "fs"); bindAccount(v);
  v.querySelector("#sn").oninput = e => { s.name = e.target.value; later("sn", () => save("shaikhs/" + uid, { name: s.name })); };
  v.querySelector("#ns").onclick = () => { s.notice = v.querySelector("#nt").value.trim(); save("shaikhs/" + uid, { notice: s.notice }); };
  v.querySelector("#ss").onclick = () => {
    const sf = {}, ny = {};
    v.querySelectorAll("[data-sf]").forEach(ta => { if (ta.value.trim()) sf[ta.dataset.sf] = ta.value.trim(); });
    S.forEach((x, i) => { const u = v.querySelector(`[data-nu="${i}"]`).value.trim(), r = v.querySelector(`[data-nr="${i}"]`).value.trim(); if (u || r) ny[i] = { ur: u, ro: r }; });
    s.sifat = sf; s.niyyat = ny;
    save("shaikhs/" + uid, { ...s, sifat: sf, niyyat: ny }, false);
  };

}

/* ================= ACCOUNT: privacy, sign out, delete ================= */
function accountCard() {
  return `<div class="card sec"><p class="note" style="margin-top:0">${t("privacy")} <a href="#privacy">${t("privacyH")}</a></p>
    ${A.admin ? `<p><a class="btn sm" href="#admin" style="display:inline-flex;align-items:center;text-decoration:none">${t("adminH")}</a></p>` : ""}
    <p class="hint" style="direction:ltr;text-align:start">${esc(A.user.email || "")}</p>
    <div class="row"><button class="btn" id="out">${t("signOut")}</button><button class="btn" id="del" style="color:var(--red)">${t("delAcc")}</button></div></div>`;
}
function signOutNow() { flushAll(); if (run.on) finish(false); A.me = null; A.days = {}; A.saaliks = null; A.sCache = {}; A.be.signOut(); }
function bindAccount(v) {
  v.querySelector("#out").onclick = signOutNow;
  v.querySelector("#del").onclick = () => confirmBox(t("delAcc"), t("delWarn"), t("delWord"), async () => {
    loadingView(t("deleting"));
    try { await deleteMyData(); } catch (e) { console.error(e); }
    try { await A.be.deleteUser(); } catch (e) { console.error(e); }
    try { localStorage.removeItem("nsd.me." + uidMe()); localStorage.removeItem("nsd.run"); localStorage.removeItem("nsd.draft"); } catch (e) {}
    signOutNow();
  });
}
// a confirmation the person must type, built into the page
function confirmBox(title, text, word, onOk) {
  const el = document.createElement("div"); el.className = "tb"; el.style.justifyContent = "center";
  el.innerHTML = `<div class="card" style="max-width:420px;width:100%"><h2 class="h2" style="color:var(--red)">${esc(title)}</h2><p>${esc(text)}</p>
    <label class="f"><span>${esc(t("typeWord"))} <b>${esc(word)}</b></span><input type="text" id="cw" autocomplete="off"></label>
    <div class="row" style="margin-top:12px"><button class="btn" id="cNo">${t("cancel")}</button><button class="btn pri" id="cYes" style="background:var(--red);border-color:var(--red)" disabled>${esc(title)}</button></div></div>`;
  document.body.appendChild(el);
  const yes = el.querySelector("#cYes");
  el.querySelector("#cw").oninput = e => { yes.disabled = e.target.value.trim() !== word; };
  el.querySelector("#cNo").onclick = () => el.remove();
  yes.onclick = () => { el.remove(); onOk(); };
}
async function deleteMyData() {
  const uid = uidMe();
  for (const sub of ["days", "shared", "tk", "ahwaal", "comments", "guide"]) {
    const ls = await A.be.list(`users/${uid}/${sub}`).catch(() => []);
    for (const x of ls) await A.be.del(`users/${uid}/${sub}/${x.id}`).catch(() => {});
  }
  if (A.role === "shaikh") {
    if (A.myShaikh?.code) await A.be.del("codes/" + A.myShaikh.code).catch(() => {});
    await A.be.del(`shaikhs/${uid}/private/seen`).catch(() => {});
    await A.be.del("shaikhs/" + uid).catch(() => {});
  }
  await A.be.del("users/" + uid).catch(() => {});
}

/* ================= PRIVACY ================= */
function vPrivacy() {
  const U = A.lang === "ur";
  const back = A.role === "shaikh" ? "#settings" : "#profile";
  const v = shell(t("privacyH"), `<div class="card">${(U ? PRIVACY_UR : PRIVACY_EN).map(([h, p]) => `<h3 class="h2" style="font-size:17px;margin-top:12px">${h}</h3><p>${p}</p>`).join("")}</div>`, { back, tab: back.slice(1) });
}
const PRIVACY_EN = [
  ["What the app keeps", "Your Google name and email, the ta'aruf you write, your daily entries (namaz, azkaar, tilawat, muraqaba, kaifiyat, muhasaba), your letters of ahwaal, and your Shaikh's guidance and replies."],
  ["Who can see it", "Your diary is private. Your Shaikh reads your ta'aruf, ahwaal and kaifiyat write-up, your letters, and only the days you choose to send him, with only the parts you tick. Other saaliks see nothing of yours. The app's administrator sees your name, email, city and the Shaikh's name you wrote, to link you to him, but not your diary, write-up or letters."],
  ["Where it is kept", "In Google Firebase, in its Mumbai (asia-south1) data centre, protected by access rules that enforce the above. Some entries are also kept on your phone so the app works offline."],
  ["What the app does not do", "No advertising, no selling or sharing of data, and no tracking outside the app."],
  ["Deleting", "Profile → Delete my account removes your diary, the days you sent, your write-up, letters, guidance and profile. A day you sent can be taken back from the Today page."],
];
const PRIVACY_UR = [
  ["ایپ کیا محفوظ کرتی ہے", "آپ کا گوگل نام اور ای میل، آپ کا تعارف، روزانہ اندراجات (نماز، اذکار، تلاوت، مراقبہ، کیفیات، محاسبہ)، احوال نامے، اور شیخ کی رہنمائی و جوابات۔"],
  ["کون دیکھ سکتا ہے", "آپ کی ڈائری نجی ہے۔ آپ کے شیخ آپ کا تعارف، احوال و کیفیات، احوال نامے، اور صرف وہ دن پڑھتے ہیں جو آپ انہیں بھیجیں، اور ان میں بھی صرف وہ حصے جو آپ منتخب کریں۔ دوسرے سالکین آپ کا کچھ نہیں دیکھ سکتے۔ ایپ کے منتظم آپ کو شیخ سے منسلک کرنے کے لیے آپ کا نام، ای میل، شہر اور لکھا ہوا شیخ کا نام دیکھتے ہیں، لیکن ڈائری، تعارف نامہ یا خطوط نہیں۔"],
  ["کہاں محفوظ ہے", "گوگل فائربیس کے ممبئی (asia-south1) ڈیٹا سینٹر میں، رسائی کے قواعد کے ساتھ جو اوپر کی پابندیاں نافذ کرتے ہیں۔ کچھ اندراجات فون پر بھی رہتے ہیں تاکہ ایپ بغیر انٹرنیٹ کے چل سکے۔"],
  ["ایپ کیا نہیں کرتی", "کوئی اشتہار نہیں، ڈیٹا کی فروخت یا کسی کو دینا نہیں، اور ایپ سے باہر کوئی نگرانی نہیں۔"],
  ["حذف کرنا", "پروفائل ← اکاؤنٹ حذف کریں: آپ کی ڈائری، بھیجے گئے دن، تعارف نامہ، خطوط، رہنمائی اور پروفائل مٹا دیتا ہے۔ بھیجا ہوا دن آج کے صفحے سے واپس لیا جا سکتا ہے۔"],
];

/* ================= TA'ARUF, AHWAAL, KAIFIYAT (written once, added to later) ================= */
// users/{uid}/tk/main = { t, a, k, at, add: [{ at, s: "t"|"a"|"k", text }] }
const TKS = [["t", "tkT", "tkTph"], ["a", "tkA", "tkAph"], ["k", "tkK", "tkKph"]];
const dateTxt = ms => { const d = new Date(ms || 0); return dayName(dk(d), L()) + " " + (A.lang === "ur" ? ud(d.getFullYear()) : d.getFullYear()); };
// one section as read by the Shaikh or the saalik: the first text, then each dated addition
const tkSecHtml = (tk, sk, lk) => {
  const adds = (tk?.add || []).filter(x => x.s === sk);
  return `<h3 class="h2" style="font-size:17px;margin:14px 0 4px">${t(lk)}</h3>${tk?.[sk] ? `<p class="txt" style="white-space:pre-wrap;margin:0">${esc(tk[sk])}</p>` : `<p class="hint">${t("noTk")}</p>`}
    ${adds.map(x => `<div class="letter" style="margin-top:8px"><div class="meta">${t("tkAdded")} · ${esc(dateTxt(x.at))}</div><div class="txt" style="white-space:pre-wrap">${esc(x.text)}</div></div>`).join("")}`;
};
async function vTk(gate) {
  const my = ++A.seq, uid = uidMe(), p = A.me.p, U = A.lang === "ur";
  if (gate) {
    let dr = {}; try { dr = JSON.parse(localStorage.getItem("nsd.tkd." + uid) || "{}"); } catch (e) {}
    const val = id => dr[id] ?? p[id] ?? (id === "name" ? A.me.name || "" : "");
    const F = (id, k, type = "text", req = true, x = "") => `<label class="f"><span>${t(k)}${req ? " *" : ""}</span><input type="${type}" id="${id}" value="${esc(val(id))}" ${x}><small class="err" data-e="${id}"></small></label>`;
    const v = shell(t("appShort"), `<div class="card"><h2 class="h2">${t("tkGateH")}</h2><p class="hint">${t("tkGateHint")}</p>
      <div class="grid2">${F("name", "name")}${F("father", "father")}${F("age", "age", "number", true, 'inputmode="numeric" min="5" max="120"')}${F("city", "city")}${F("baitDate", "baitDate", "date")}${F("shName", "shName")}${F("phone", "phone", "tel", false, 'inputmode="tel" style="direction:ltr"')}
      <label class="f"><span>${t("curSabaq")}</span><select id="cur">${opts(+(dr.cur ?? p.cur ?? 0))}</select></label></div></div>
      ${TKS.map(([sk, lk, ph]) => `<div class="card sec"><h2 class="h2">${t(lk)} *</h2><textarea id="tk_${sk}" style="min-height:150px" placeholder="${esc(t(ph))}">${esc(dr["tk_" + sk] || "")}</textarea><small class="err" data-e="tk_${sk}"></small></div>`).join("")}
      <button class="btn pri bigb sec" id="tkGo">${t("tkSubmit")}</button><p class="hint" id="tkMsg"></p>`, { tab: "today" });
    v.querySelector("nav.tabs")?.remove(); document.querySelector("nav.tabs")?.remove();
    const ids = ["name", "father", "age", "city", "baitDate", "shName", "phone", "cur", "tk_t", "tk_a", "tk_k"];
    v.addEventListener("input", e => { const id = e.target.id; if (!ids.includes(id)) return; dr[id] = e.target.value; try { localStorage.setItem("nsd.tkd." + uid, JSON.stringify(dr)); } catch (x) {} const er = v.querySelector(`[data-e="${id}"]`); if (er) er.textContent = ""; });
    v.querySelector("#cur").onchange = e => { dr.cur = e.target.value; try { localStorage.setItem("nsd.tkd." + uid, JSON.stringify(dr)); } catch (x) {} };
    v.querySelector("#tkGo").onclick = async () => {
      const g = id => (v.querySelector("#" + id).value || "").trim();
      let bad = null;
      ["name", "father", "age", "city", "baitDate", "shName"].forEach(id => { if (!g(id)) { v.querySelector(`[data-e="${id}"]`).textContent = t("tkNeedF"); bad = bad || id; } });
      TKS.forEach(([sk]) => { if (g("tk_" + sk).length < 20) { v.querySelector(`[data-e="tk_${sk}"]`).textContent = t("tkNeed"); bad = bad || "tk_" + sk; } });
      if (bad) { v.querySelector("#" + bad).scrollIntoView({ block: "center" }); v.querySelector("#" + bad).focus(); return; }
      const btn = v.querySelector("#tkGo"); btn.disabled = true;
      const now = Date.now(), tk = { t: g("tk_t"), a: g("tk_a"), k: g("tk_k"), at: now, add: [] };
      const r1 = await save(`users/${uid}/tk/main`, tk, false, true);
      if (r1 === "err") { btn.disabled = false; v.querySelector("#tkMsg").textContent = (U ? "محفوظ نہیں ہو سکا، دوبارہ کوشش کریں۔" : "Could not save. Please try again.") + (A.lastErr ? " (" + A.lastErr + ")" : ""); return; }
      const np = { ...A.me.p, name: g("name"), father: g("father"), age: g("age"), city: g("city"), baitDate: g("baitDate"), shName: g("shName"), phone: g("phone"), tkAt: now };
      if (!A.guide) np.cur = +v.querySelector("#cur").value;
      Object.assign(A.me, { p: np, name: np.name }); A.tk = tk;
      await save("users/" + uid, { p: np, name: np.name }, true, true);
      try { localStorage.removeItem("nsd.tkd." + uid); localStorage.setItem("nsd.me." + uid, JSON.stringify(A.me)); } catch (e) {}
      toast(t("sent")); location.hash = "#today"; route();
    };
    return;
  }
  const v = shell(t("tkH"), `<div class="loading" style="min-height:30vh"><div class="spin"></div></div>`, { back: "#profile", tab: "profile" });
  const tk = A.tk || (A.tk = await A.be.get(`users/${uid}/tk/main`).catch(() => null)) || { t: "", a: "", k: "", add: [] };
  if (my !== A.seq) return;
  v.innerHTML = `<p class="hint">${t("tkGateHint")}</p>` + TKS.map(([sk, lk]) => `<div class="card sec">${tkSecHtml(tk, sk, lk)}
    <label class="f" style="margin-top:10px"><span>${t("tkAdd")}</span><textarea data-ta="${sk}" style="min-height:80px"></textarea></label><button class="btn sm pri" data-tadd="${sk}" style="margin-top:6px">${t("tkAddBtn")}</button></div>`).join("");
  on(v, "[data-tadd]", "click", async (e, b) => {
    const sk = b.dataset.tadd, ta = v.querySelector(`[data-ta="${sk}"]`), text = ta.value.trim(); if (!text) return;
    b.disabled = true; tk.add = [...(tk.add || []), { at: Date.now(), s: sk, text }];
    const r = await save(`users/${uid}/tk/main`, tk, false);
    if (r === "err") { tk.add.pop(); b.disabled = false; return; }
    A.tk = tk; vTk(false);
  });
}

/* ================= WAZAIF: morning, evening and bedtime azkaar to read ================= */
// progress is kept on the phone per day; finishing a set ticks it on the Today page
const wzKey = () => "nsd.wz." + today();
const wzLoad = () => { try { return JSON.parse(localStorage.getItem(wzKey()) || "{}"); } catch (e) { return {}; } };
const wzSave = o => { try { localStorage.setItem(wzKey(), JSON.stringify(o)); } catch (e) {} };
function vAzkaar() {
  const my = ++A.seq, U = A.lang === "ur", h = new Date().getHours();
  if (!A.wzF) A.wzF = h >= 4 && h < 13 ? "m" : h < 21 ? "e" : "s";
  const f = A.wzF, list = WZ.map((x, i) => ({ ...x, i })).filter(x => x.t.includes(f)), prog = wzLoad();
  const key = x => f + ":" + x.i, need = x => x.c || 1, got = x => Math.min(prog[key(x)] || 0, need(x)), done = x => got(x) >= need(x);
  const nDone = list.filter(done).length;
  const card = x => `<div class="wz${done(x) ? " done" : ""}" data-wz="${x.i}" role="button" tabindex="0">
      <div class="wzh"><span class="wzn">${nfmt(x.n)}</span>${need(x) > 1 ? `<span class="wzc">${nfmt(got(x))}/${nfmt(need(x))}</span>` : ""}${x.cNote ? `<small class="hint">${esc(x.cNote[U ? 1 : 0])}</small>` : ""}<span class="wzok">${done(x) ? "✓" : ""}</span></div>
      ${x.long ? `<p class="wzl">${esc(U ? x.ur : x.ro)}</p><p class="hint">${t("wzMushaf")}</p>` : `<p class="wza" lang="ar" dir="rtl">${esc((f === "e" && x.ae) || x.a).replace(/\n/g, "<br>")}</p><p class="wzf">${esc(U ? x.ur : x.ro)}${x.ref ? ` <span class="wzr">(${esc(x.ref)})</span>` : ""}</p>`}
    </div>`;
  const v = shell(t("wzH"), `<div class="seg" role="tablist">${[["m", "wzM"], ["e", "wzE"], ["s", "wzS"]].map(([k2, l]) => `<button role="tab" data-wf="${k2}" aria-pressed="${f === k2}" aria-selected="${f === k2}">${t(l)}</button>`).join("")}</div>
    <div class="wzp"><div class="bar"><i style="width:${Math.round(nDone / list.length * 100)}%"></i></div><small>${nfmt(nDone)}/${nfmt(list.length)} ${t("wzRead")}</small></div>
    <p class="hint">${t("wzHint")}</p>
    ${list.map(card).join("")}
    ${nDone ? `<button class="btn sm sec" id="wzReset">${t("wzReset")}</button>` : ""}`, { back: "#today", tab: "today" });
  on(v, "[data-wf]", "click", (e, b) => { A.wzF = b.dataset.wf; vAzkaar(); window.scrollTo(0, 0); });
  const tapCard = async el => {
    const x = list.find(y => y.i === +el.dataset.wz), o = wzLoad(), k2 = key(x);
    o[k2] = done(x) ? 0 : (o[k2] || 0) + 1; wzSave(o); prog[k2] = o[k2]; N.tap();
    // a finished item, and a finished set, are ticked on the Today page
    if (A.role === "saalik" && (x.ck && done(x) || f !== "s" && list.every(done))) {
      const uid = uidMe(), d = await getDay(uid, today());
      if (x.ck && done(x)) d.c[x.ck] = true;
      if (f !== "s" && list.every(done) && !d.c[f === "m" ? "mAzkar" : "eAzkar"]) { d.c[f === "m" ? "mAzkar" : "eAzkar"] = true; toast(t(f === "m" ? "wzMDone" : "wzEDone")); }
      saveDay(uid, today());
    }
    if (my !== A.seq) return;
    const y = window.scrollY; vAzkaar(); window.scrollTo(0, y);
  };
  on(v, "[data-wz]", "click", (e, el) => tapCard(el));
  on(v, "[data-wz]", "keydown", (e, el) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tapCard(el); } });
  const rs = v.querySelector("#wzReset"); if (rs) rs.onclick = () => { const o = wzLoad(); list.forEach(x => delete o[key(x)]); wzSave(o); vAzkaar(); };
}

/* ================= FIRST-TIME SETUP (saalik) ================= */
// after the ta'aruf: one step to hear the bell and voice and allow alarms
async function vSetup() {
  const v = shell(t("appShort"), `<div class="card"><div class="row" style="justify-content:space-between"><h2 class="h2">${t("setup3")}</h2><button class="btn sm" id="sSkip">${t("later")}</button></div><p class="hint">${t("setup3h")}</p>
    <button class="btn pri" id="sTest">${t("testVoice")}</button><p class="hint" id="vMsg"></p><div id="alarmBox"></div>
    ${sizeSel("fs")}<div class="row" style="margin-top:18px;justify-content:flex-end"><button class="btn pri" id="sNext">${t("finish")}</button></div></div>`, { tab: "today" });
  const done = () => { saveMe({ p: { ...A.me.p, setupDone: true } }); location.hash = "#today"; route(); };
  bindSize(v, "fs");
  v.querySelector("#sSkip").onclick = done; v.querySelector("#sNext").onclick = done;
  v.querySelector("#sTest").onclick = () => testVoice(v.querySelector("#vMsg"));
  N.exactAlarmOk().then(ok => { if (ok) return; const box = v.querySelector("#alarmBox"); if (!box) return; box.innerHTML = `<div class="note"><b>${t("alarmPerm")}</b> — ${t("alarmHint")} <button class="btn sm" id="bAlarm">${t("alarmPerm")}</button></div>`; box.querySelector("#bAlarm").onclick = () => N.askExactAlarm(); });
}
/* ================= ADMIN: link saaliks to their Shaikh, give or remove the Shaikh role ================= */
// guess the Shaikh from the name the saalik wrote: compare the words, ignoring titles
const nameWords = x => String(x || "").toLowerCase().replace(/[.,،()\-]/g, " ").split(/\s+/).filter(w => w.length > 1 && !["hazrat", "hz", "hzt", "sb", "sahab", "sahib", "shaikh", "sheikh", "maulana", "mufti", "حضرت", "صاحب", "شیخ", "مولانا", "مفتی", "جی"].includes(w));
function guessShaikh(typed, shs) {
  const tw = nameWords(typed); if (!tw.length) return "";
  let best = "", score = 0;
  shs.forEach(sh => { const sw = nameWords(sh.p?.name || sh.name); const sc = tw.filter(w => sw.some(x => x === w || x.startsWith(w) || w.startsWith(x))).length; if (sc > score) { score = sc; best = sh.id; } });
  return best;
}
async function vAdmin() {
  const my = ++A.seq, back = A.role === "shaikh" ? "#settings" : "#profile";
  const v = shell(t("adminH"), `<div class="card"><h2 class="h2">${t("newSaaliks")}</h2><p class="hint">${t("adminLinkHint")}</p><div id="nw"><div class="spin"></div></div></div>
    <div class="card sec"><h2 class="h2">${t("allSaaliks")}</h2><p class="hint">${t("adminHint")}</p><div class="row"><input type="text" id="em" placeholder="name@gmail.com" style="direction:ltr;max-width:280px" inputmode="email"><button class="btn pri" id="find">${t("find")}</button></div><div id="res"></div></div>
    <div class="card sec"><h2 class="h2">${t("shaikhsH")}</h2><div id="sh"><div class="spin"></div></div></div>`, { back, tab: back.slice(1) });
  const [shs, fresh] = await Promise.all([A.be.list("users", { where: ["role", "shaikh"] }).catch(() => []), A.be.list("users", { where: ["shaikhId", null] }).catch(() => [])]);
  if (my !== A.seq) return;
  const shName = id => { const x = shs.find(y => y.id === id); return x ? (x.p?.name || x.name || x.email) : ""; };
  const pickSel = (uid, sel) => `<select data-pick="${esc(uid)}" style="max-width:190px"><option value="">${t("noneSh")}</option>${shs.map(x => `<option value="${esc(x.id)}"${x.id === sel ? " selected" : ""}>${esc(x.p?.name || x.name || x.email)}</option>`).join("")}</select>`;
  const assignRow = u => `<div class="letter"><b>${esc(u.p?.name || u.name || "—")}</b> <span class="hint" style="direction:ltr">${esc(u.email || "")}</span>
    <div class="hint">${u.p?.city ? esc(u.p.city) + " · " : ""}${u.p?.shName ? t("typed") + ": " + esc(u.p.shName) : ""}${u.p?.tkAt ? "" : " · " + t("tkNotYet")}</div>
    <div class="row" style="margin-top:6px">${pickSel(u.id, u.shaikhId || guessShaikh(u.p?.shName, shs))}<button class="btn sm pri" data-assign="${esc(u.id)}">${t("assign")}</button></div></div>`;
  const row = u => `<div class="letter"><b>${esc(u.p?.name || u.name || "—")}</b> <span class="hint" style="direction:ltr">${esc(u.email || "")}</span><br><span class="tag ${u.role === "shaikh" ? "blue" : ""}">${u.role === "shaikh" ? t("roleShaikh") : t("roleSaalik")}</span>
    <button class="btn sm" data-role="${esc(u.id)}" data-to="${u.role === "shaikh" ? "saalik" : "shaikh"}" style="margin-inline-start:8px">${u.role === "shaikh" ? t("makeSaalik") : t("makeShaikh")}</button>
    ${u.role !== "shaikh" ? `<div class="hint" style="margin-top:6px">${t("linkedTo")}: ${esc(shName(u.shaikhId) || "—")}${u.p?.shName ? " · " + t("typed") + ": " + esc(u.p.shName) : ""}</div><div class="row" style="margin-top:4px">${pickSel(u.id, u.shaikhId || "")}<button class="btn sm pri" data-assign="${esc(u.id)}">${t("assign")}</button></div>` : ""}</div>`;
  const bind = box => {
    on(box, "[data-role]", "click", async (e, b) => { const r = await save("users/" + b.dataset.role, { role: b.dataset.to }, true); if (r !== "err") vAdmin(); });
    on(box, "[data-assign]", "click", async (e, b) => {
      const id = b.dataset.assign, sel = box.querySelector(`[data-pick="${CSS.escape(id)}"]`).value || null;
      b.disabled = true; const r = await save("users/" + id, { shaikhId: sel, linkCode: null }, true);
      if (r !== "err") { b.textContent = "✓ " + (sel ? shName(sel) : t("noneSh")); } else b.disabled = false;
    });
  };
  const waiting = fresh.filter(u => u.role !== "shaikh").sort((a, b) => (!!b.p?.tkAt - !!a.p?.tkAt) || ((b.p?.tkAt || b.createdAt || 0) - (a.p?.tkAt || a.createdAt || 0)));
  const nw = v.querySelector("#nw"); nw.innerHTML = waiting.length ? waiting.map(assignRow).join("") : `<p class="hint">${t("noNew")}</p>`; bind(nw);
  v.querySelector("#find").onclick = async () => {
    const em = v.querySelector("#em").value.trim().toLowerCase(), res = v.querySelector("#res");
    if (!em) return; res.innerHTML = `<div class="spin"></div>`;
    const ls = await A.be.list("users", { where: ["email", em] }).catch(() => []);
    res.innerHTML = ls.length ? ls.map(row).join("") : `<p class="hint">${t("notFound")}</p>`; bind(res);
  };
  const box = v.querySelector("#sh"); box.innerHTML = shs.length ? shs.map(row).join("") : `<p class="hint">—</p>`; bind(box);
}

/* ================= VOICE CHOOSER (e.g. a man's Urdu voice) ================= */
async function voicePicker(box) {
  box.innerHTML = `<div class="spin"></div>`;
  const all = await N.listVoices(), U = A.lang === "ur";
  const ur = all.filter(x => /^ur/i.test(x.lang)), list = (ur.length ? ur : all.filter(x => /^hi/i.test(x.lang))).sort((a, b) => (a.network - b.network) || a.name.localeCompare(b.name));
  let sel = ""; try { sel = localStorage.getItem("nsd.voice") || ""; } catch (e) {}
  if (!list.length) { box.innerHTML = `<p class="hint">${t("voiceNone")}</p><button class="btn sm" id="vInst">${U ? "اردو آواز انسٹال کریں" : "Install Urdu voice"}</button>`; box.querySelector("#vInst").onclick = () => N.openVoiceInstall(); return; }
  const first = (plan()[0] || { s: cur() }).s;
  box.innerHTML = (ur.length ? "" : `<p class="hint">${t("hindiVoice")}</p>`) + list.map((x, i) => `<div class="vrow${x.name === sel ? " on" : ""}"><span>${t("voiceN")} ${nfmt(i + 1)} <small>${esc(x.lang)}${x.network ? " · " + t("voiceNet") : ""}</small></span>
      <button class="btn sm" data-play="${esc(x.name)}">▶ ${t("listen")}</button><button class="btn sm${x.name === sel ? " pri" : ""}" data-pick="${esc(x.name)}">${x.name === sel ? "✓ " + t("chosen") : t("choose")}</button></div>`).join("")
    + `<button class="btn sm" id="vInst" style="margin-top:8px">${U ? "مزید آوازیں انسٹال کریں" : "Install more voices"}</button>`;
  on(box, "[data-play]", "click", (e, b) => N.playAnnounce(voiceItem(first), "ur", b.dataset.play));
  on(box, "[data-pick]", "click", (e, b) => { try { localStorage.setItem("nsd.voice", b.dataset.pick); } catch (x) {} toast(t("saved")); voicePicker(box); });
  box.querySelector("#vInst").onclick = () => N.openVoiceInstall();
}
