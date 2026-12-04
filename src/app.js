import { S, NZ, CK, SPOKEN, DAYS, T, dk, pd, addD, today, ud, esc, normDay, dayHas, hijri } from "./data.js";
import { backend, hasFirebase } from "./backend.js";
import * as N from "./native.js";
import { range, shift, rangeTitle, periodData, summary, summaryText, drawPdf, sn, dayName } from "./report.js";

/* ---------------- state ---------------- */
const A = { seq: 0, be: null, user: null, me: null, role: null, shaikh: null, guide: null, myShaikh: null, seen: {}, days: {}, comments: {}, per: "w", anchor: today(), dayKey: today(), saaliks: null, sCache: {}, lang: "ur" };
try { A.lang = localStorage.getItem("nsd.lang") || "ur"; } catch (e) {}
const t = k => (T[k] || [k, k])[A.lang === "ur" ? 1 : 0];
const L = () => A.lang;
const app = document.getElementById("app");
const nfmt = v => A.lang === "ur" ? ud(v) : String(v);
const uidMe = () => A.user.uid;
const dayCache = uid => A.days[uid] || (A.days[uid] = {});
const cur = () => A.guide?.cur ?? A.me?.p?.cur ?? 0;
const sifatOf = i => (A.shaikh?.sifat || {})[i] || (!A.me?.shaikhId ? (A.me?.p?.sifat || {})[i] : "") || "";
const opts = sel => S.map((x, i) => `<option value="${i}"${i === sel ? " selected" : ""}>${i + 1}. ${esc(sn(i, L()))}</option>`).join("");

/* ---------------- saving ---------------- */
let toastT;
function toast(msg) { const el = document.getElementById("toast"); if (!el) return; el.textContent = msg; el.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove("on"), 1800); }
async function save(path, data, merge = true, quiet) {
  const p = A.be.set(path, data, merge).then(() => 1, e => { console.error(e); return "err"; });
  const r = await Promise.race([p, new Promise(res => setTimeout(() => res(0), 2500))]);
  if (!quiet || r !== 1) toast(r === 1 ? t("saved") : r === "err" ? (A.lang === "ur" ? "محفوظ نہیں ہو سکا" : "Could not save") : t("offline"));
  return r;
}
const deb = {};
function later(key, fn, ms = 800) { clearTimeout(deb[key]); deb[key] = setTimeout(fn, ms); }
const saveMe = patch => { Object.assign(A.me, patch); try { localStorage.setItem("nsd.me." + uidMe(), JSON.stringify(A.me)); } catch (e) {} later("me", () => save("users/" + uidMe(), patch.p ? { ...patch, p: A.me.p } : patch)); };
const saveDay = (uid, k) => later("day" + k, () => save(`users/${uid}/days/${k}`, dayCache(uid)[k], false, true), 700);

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
    const valid = A.role === "shaikh" ? ["saaliks", "inbox", "settings", "s"] : ["today", "timer", "report", "ahwaal", "profile"];
    if (!valid.includes(h)) { history.replaceState(null, "", home); }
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
    me = { role: "saalik", name: A.user.name || "", email: A.user.email || "", shaikhId: null, createdAt: Date.now(), p: { name: A.user.name || "", ann: "both", plan: [{ s: 0, m: 30 }] } };
    await save("users/" + uid, me, false, true);
  }
  A.me = me || { role: "saalik", p: {} }; A.me.p = A.me.p || {}; A.role = A.me.role === "shaikh" ? "shaikh" : "saalik";
  try { localStorage.setItem("nsd.me." + uid, JSON.stringify(A.me)); } catch (e) {}
  if (A.role === "saalik") await loadLink();
  else {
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
function applyLang() { document.documentElement.lang = A.lang; document.documentElement.dir = A.lang === "ur" ? "rtl" : "ltr"; }
function setLang(l) { if (A.lang === l) return; A.lang = l; try { localStorage.setItem("nsd.lang", l); } catch (e) {} applyLang(); window.scrollTo(0, 0); route(); }
function shell(title, body, opt = {}) {
  const tabs = A.role === "shaikh" ? [["saaliks", "tSaaliks"], ["inbox", "tAhwaal", "ahwaal"], ["settings", "tSettings"]] : [["today", "tToday"], ["timer", "tTimer"], ["report", "tReport"], ["ahwaal", "tAhwaal"], ["profile", "tProfile"]];
  const curTab = opt.tab || location.hash.slice(1).split("/")[0];
  const unread = A.role === "shaikh" && (A.saaliks || []).some(s => s.unread);
  app.innerHTML = `<header class="top"><div class="wrap">${opt.back ? `<button class="back" id="hBack" aria-label="${t("back")}"><span class="flip">‹</span></button>` : ""}<h1>${esc(title)}</h1>
    <div class="lang" role="group" aria-label="Language"><button id="lur" aria-pressed="${A.lang === "ur"}">اردو</button><button id="len" aria-pressed="${A.lang === "en"}">EN</button></div></div></header>
    <main class="wrap view" id="v">${body}</main>
    <nav class="tabs">${tabs.map(([h, k, ic]) => `<a href="#${h}" ${curTab === h ? 'aria-current="page"' : ""}>${ICON[ic || h]}<span>${t(k)}</span>${h === "inbox" && unread ? '<i class="dot"></i>' : ""}</a>`).join("")}</nav>
    <div class="toast"><span id="toast"></span></div>`;
  document.getElementById("lur").onclick = () => setLang("ur");
  document.getElementById("len").onclick = () => setLang("en");
  if (opt.back) document.getElementById("hBack").onclick = () => { location.hash = opt.back; };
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
  A.seq++; closeCounterSilently();
  const [v, a, b] = location.hash.slice(1).split("/");
  if (A.role === "shaikh") {
    if (v === "s" && a) return vSaalik(a, b || "taaruf");
    if (v === "inbox") return vInbox();
    if (v === "settings") return vShaikhSettings();
    return vSaaliks();
  }
  if (v === "timer") return vTimer();
  if (v === "report") return vReport();
  if (v === "ahwaal") return vAhwaal();
  if (v === "profile") return vProfile();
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
  const lab = (en, ur) => A.lang === "ur" ? ur : en;
  const ckRow = (key, label, tb, fixed) => {
    const c = d.cnt[key] || 0, target = fixed || (tb ? tgt[tb] : 0); tb = tb || (fixed ? "x" : null);
    return `<div class="ck"><label><input type="checkbox" data-c="${key}"${d.c[key] ? " checked" : ""}><span>${esc(label)}${tb ? " " + nfmt(target) : ""}</span></label>${tb ? `<button class="cnt" data-tb="${key}" data-tg="${target}" data-lb="${esc(label)}">${c}/${target}</button>` : ""}</div>`;
  };
  const v = shell(t("appShort"), `
    <div class="dbar"><button class="btn" id="dPrev" aria-label="Previous day"><span class="flip">‹</span></button><div class="ttl"><h2>${esc(dayName(k, L()))}${k === today() ? " · " + t("today") : ""}</h2><small>${esc(hijri(k, L(), A.me.p.hadj))}</small></div><button class="btn" id="dNext" aria-label="Next day"><span class="flip">›</span></button></div>
    ${A.shaikh?.notice ? `<div class="banner"><b>${t("notice")}</b>${esc(A.shaikh.notice)}</div>` : ""}
    ${cm?.text ? `<div class="note"><span class="lb">${t("shaikhNote")}:</span> ${esc(cm.text)}</div>` : ""}
    <div class="sec"><h2>${t("namazH")}</h2><div class="nz">${NZ.map(([n, en, ur]) => `<div class="nzr"><strong>${lab(en, ur)}</strong><div class="seg" role="group">${["j", "a", "q"].map(x => `<button data-n="${n}" data-v="${x}" class="${x}" aria-pressed="${d.n[n] === x}">${t(x)}</button>`).join("")}</div></div>`).join("")}</div></div>
    <div class="sec"><h2>${t("nawafilH")}</h2><div class="chk">${grp("n").map(([key, en, ur, tb]) => ckRow(key, lab(en, ur), tb)).join("")}</div></div>
    <div class="sec"><h2>${t("azkarH")}</h2><div class="chk">${grp("z").map(([key, en, ur, tb]) => ckRow(key, lab(en, ur), tb)).join("")}</div></div>
    ${extra.length ? `<div class="sec"><h2>${t("extraH")}</h2><div class="chk">${extra.map(x => ckRow("x_" + x.id, lab(x.en || x.ur, x.ur || x.en), null, +x.n || 0)).join("")}</div></div>` : ""}
    <div class="sec"><h2>${t("quranH")}</h2><div class="ck"><label><input type="checkbox" id="qDone"${d.q.done ? " checked" : ""}><span>${t("quranDone")}</span></label></div>
      <label class="f"><span>${t("quranAmt")}</span><input type="text" id="qAmt" value="${esc(d.q.amt)}"></label>
      <h3 class="hint" style="margin-top:12px">${t("surahsH")}</h3><div class="chk">${grp("t").map(([key, en, ur, tb]) => ckRow(key, lab(en, ur), tb)).join("")}</div></div>
    <div class="sec"><h2>${t("murH")}</h2><p class="hint">${t("murHint")}</p><div id="mur">${d.mur.map((m, i) => `<div class="mr"><select data-mi="${i}" class="ms" aria-label="Sabaq">${opts(m.s)}</select><input class="mm" data-mi="${i}" type="number" inputmode="numeric" min="0" value="${m.min}" aria-label="${t("min")}"><button class="x" data-mx="${i}" aria-label="Remove">×</button></div>`).join("")}</div><button class="btn sm" id="mAdd">${t("addRow")}</button></div>
    <div class="sec"><h2>${t("kaiH")}</h2><textarea id="kai" placeholder="${t("kaiPh")}">${esc(d.kai)}</textarea></div>
    <div class="sec"><h2>${t("muhH")}</h2><div class="sifat"><b>${t("sifatOf")} ${esc(sn(cur(), L()))}:</b> ${sifatOf(cur()) ? esc(sifatOf(cur())) : `<span class="hint">${t("noSifat")}</span>`}</div><textarea id="muh" placeholder="${t("muhPh")}">${esc(d.muh)}</textarea></div>`);
  const ch = () => saveDay(uid, k);
  v.querySelector("#dPrev").onclick = () => { A.dayKey = addD(A.dayKey, -1); vToday(); };
  v.querySelector("#dNext").onclick = () => { A.dayKey = addD(A.dayKey, 1); vToday(); };
  on(v, ".nz button", "click", (e, b) => { d.n[b.dataset.n] = d.n[b.dataset.n] === b.dataset.v ? "" : b.dataset.v; b.parentElement.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", d.n[b.dataset.n] === x.dataset.v)); ch(); });
  on(v, "[data-c]", "change", (e, i) => { d.c[i.dataset.c] = i.checked; ch(); });
  on(v, "[data-tb]", "click", (e, b) => openCounter(uid, k, b.dataset.tb, +b.dataset.tg, b.dataset.lb));
  v.querySelector("#qDone").onchange = e => { d.q.done = e.target.checked; ch(); };
  v.querySelector("#qAmt").oninput = e => { d.q.amt = e.target.value; if (e.target.value && !d.q.done) { d.q.done = true; v.querySelector("#qDone").checked = true; } ch(); };
  v.querySelector("#kai").oninput = e => { d.kai = e.target.value; ch(); };
  v.querySelector("#muh").oninput = e => { d.muh = e.target.value; ch(); };
  on(v, ".ms", "change", (e, s) => { d.mur[+s.dataset.mi].s = +s.value; ch(); });
  on(v, ".mm", "change", (e, s) => { d.mur[+s.dataset.mi].min = Math.max(0, +s.value || 0); ch(); });
  on(v, "[data-mx]", "click", (e, b) => { d.mur.splice(+b.dataset.mx, 1); ch(); vToday(); });
  v.querySelector("#mAdd").onclick = () => { d.mur.push({ s: cur(), min: 30 }); ch(); vToday(); };
}

/* tasbeeh counter */
function openCounter(uid, k, key, target, label) {
  const d = dayCache(uid)[k];
  const el = document.createElement("div"); el.className = "tb";
  const draw = () => { const c = d.cnt[key] || 0; el.querySelector(".big b").textContent = c; el.querySelector(".big").classList.toggle("done", c >= target); };
  el.innerHTML = `<h2>${esc(label)}</h2><button class="big" aria-label="${t("tapCount")}"><b>0</b><span>/ ${target}</span></button><div class="row"><button class="btn" id="tMinus">−1</button><button class="btn" id="tReset">0</button><button class="btn pri" id="tDone">${A.lang === "ur" ? "مکمل" : "Done"}</button></div>`;
  document.body.appendChild(el); draw();
  el.querySelector(".big").addEventListener("click", () => {
    const c = (d.cnt[key] || 0) + 1; d.cnt[key] = c;
    if (c === target) { N.tap(true); N.bell(1); d.c[key] = true; } else N.tap(false);
    draw(); saveDay(uid, k);
  });
  el.querySelector("#tMinus").onclick = () => { d.cnt[key] = Math.max(0, (d.cnt[key] || 0) - 1); draw(); saveDay(uid, k); };
  el.querySelector("#tReset").onclick = () => { d.cnt[key] = 0; draw(); saveDay(uid, k); };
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
const urLine = s => "مراقبہ " + SPOKEN[s][0] + " کا وقت ختم ہو چکا ہے";
const hiLine = s => "मुराक़बा " + SPOKEN[s][1] + " का वक़्त ख़त्म हो चुका है";
const enLine = s => "The time for muraqaba of " + sn(s, "en") + " has ended";
async function announce(s) {
  const mode = annMode(); if (mode === "off") return "off";
  const en = { lang: "en-US", text: "The time for muraqaba of " + sn(s, "en") + " has ended" };
  if (mode === "en") return N.speakFirst([en]);
  const ur = urLine(s), hi = "मुराक़बा " + SPOKEN[s][1] + " का वक़्त ख़त्म हो चुका है";
  return N.speakFirst([{ lang: "ur-PK", text: ur }, { lang: "ur-IN", text: ur }, { lang: "ur", text: ur }, { lang: "hi-IN", text: hi }, en]);
}
function scheduleRest() {
  const items = []; let at = Date.now() + (segMs(run.i) - elapsed());
  for (let k = run.i; k < run.plan.length; k++) {
    if (k > run.i) at += segMs(k);
    const s = run.plan[k].s, last = k === run.plan.length - 1;
    items.push({ at, title: urLine(s), ur: urLine(s), hi: hiLine(s), en: enLine(s) });
  }
  N.scheduleSegments(items, annMode());
}
function step() {
  if (run.pre) { if (Date.now() >= run.pre) { run.pre = 0; run.t0 = Date.now(); N.bell(1); scheduleRest(); persistRun(); } drawDial(); return; }
  if (!run.on || run.paused) return drawDial();
  let over = elapsed() - segMs(run.i), rang = false;
  while (run.on && over >= 0) {
    const k = run.i, s = run.plan[k].s, last = k >= run.plan.length - 1;
    logMinutes(s, segMs(k));
    if (!rang) { rang = true; if (!N.isNative) { N.bell(1); setTimeout(() => announce(s), 2600); } }
    if (last) { finish(true); return; }
    run.i++; run.acc = over; run.t0 = Date.now(); over = elapsed() - segMs(run.i);
  }
  persistRun(); drawDial(); if (location.hash === "#timer") renderPlan();
}
function startRun() {
  run.plan = plan().map(x => ({ s: +x.s, m: Math.max(1, +x.m || 1) })); if (!run.plan.length) return;
  N.primeAudio();
  Object.assign(run, { on: true, paused: false, i: 0, acc: 0, done: false, t0: Date.now(), pre: A.me.p.quiet ? Date.now() + 10000 : 0 });
  if (!run.pre) { N.bell(1); scheduleRest(); }
  N.keepAwake(true); clearInterval(tick); tick = setInterval(step, 300); persistRun(); vTimer();
}
function finish(done) { clearInterval(tick); run.on = false; run.paused = false; run.pre = 0; run.done = done; N.keepAwake(false); N.cancelSegments(); persistRun(); if (location.hash === "#timer") vTimer(); }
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
  document.getElementById("dStat").textContent = run.done ? "" : run.on ? (run.paused ? t("paused") + " · " : "") + nfmt(k + 1) + " " + t("of") + " " + nfmt(P.length) : t("ready") + " · " + nfmt(tot) + " " + t("min");
}
let dialRO = null;
function renderPlan() {
  const box = document.getElementById("plan"); if (!box) return;
  const P = run.on ? run.plan : plan();
  box.innerHTML = P.map((p, k) => `<div class="prow${run.on && run.i === k ? " cur" : ""}"><span class="ix">${k + 1}</span><select data-k="${k}" class="ps" aria-label="Sabaq"${run.on ? " disabled" : ""}>${opts(+p.s)}</select><input class="pm" data-k="${k}" type="number" inputmode="numeric" min="1" max="240" value="${p.m}" aria-label="${t("min")}"${run.on ? " disabled" : ""}><button class="x" data-k="${k}" aria-label="Remove"${run.on ? " disabled" : ""}>×</button></div>`).join("");
  document.getElementById("tot").textContent = t("total") + ": " + nfmt(P.reduce((a, p) => a + (+p.m || 0), 0)) + " " + t("min");
}
function vTimer() {
  const my = ++A.seq;
  const v = shell(t("tTimer"), `<div class="tgrid"><div>
      <div class="dial"><svg id="dsvg" aria-hidden="true"></svg><div class="dc"><div class="nm" id="dName"></div><div class="tm" id="dTime">00:00</div><div class="st" id="dStat"></div></div></div>
      <div class="ctl">${run.on ? `<button class="btn" id="bPause">${run.paused ? t("resume") : t("pause")}</button><button class="btn" id="bStop">${t("stop")}</button>` : `<button class="btn pri" id="bStart">${t("start")}</button>`}</div>
      <div id="alarmBox"></div>
      <p class="note">${t("screenNote")}</p></div>
    <div><h2 class="h2">${t("planH")}</h2><p class="hint">${t("planHint")}</p><div class="plan" id="plan"></div>
      <div class="row" style="justify-content:space-between;margin-top:8px"><div class="row"><button class="btn sm" id="bAdd"${run.on ? " disabled" : ""}>${t("addSabaq")}</button>${A.guide?.plan?.length ? `<button class="btn sm" id="bSh"${run.on ? " disabled" : ""}>${t("shaikhPlan")}</button>` : ""}</div><strong id="tot"></strong></div>
      <label class="ckl" style="margin-top:8px"><input type="checkbox" id="bQuiet"${A.me.p.quiet ? " checked" : ""}> <span>${t("quiet")}</span></label>
      <button class="btn sm" id="bTest" style="margin-top:6px">${t("testVoice")}</button><p class="hint" id="vMsg"></p></div></div>`);
  renderPlan(); dialRO?.disconnect(); dialRO = new ResizeObserver(drawDial); dialRO.observe(v.querySelector("#dsvg"));
  const setPlan = P => { saveMe({ p: { ...A.me.p, plan: P } }); renderPlan(); drawDial(); };
  v.querySelector("#plan").addEventListener("change", e => { const k = +e.target.dataset.k, P = plan().map(x => ({ ...x })); if (e.target.classList.contains("ps")) P[k].s = +e.target.value; if (e.target.classList.contains("pm")) P[k].m = Math.max(1, Math.min(240, +e.target.value || 1)); setPlan(P); });
  v.querySelector("#plan").addEventListener("click", e => { const b = e.target.closest(".x"); if (!b || run.on) return; const P = plan().map(x => ({ ...x })); P.splice(+b.dataset.k, 1); setPlan(P); });
  v.querySelector("#bAdd").onclick = () => { const P = plan().map(x => ({ ...x })); P.push({ s: Math.min(34, (P.length ? +P[P.length - 1].s : -1) + 1), m: 10 }); setPlan(P); };
  if (v.querySelector("#bSh")) v.querySelector("#bSh").onclick = () => setPlan(A.guide.plan.map(x => ({ ...x })));
  v.querySelector("#bQuiet").onchange = e => saveMe({ p: { ...A.me.p, quiet: e.target.checked } });
  if (v.querySelector("#bStart")) v.querySelector("#bStart").onclick = startRun;
  if (v.querySelector("#bPause")) v.querySelector("#bPause").onclick = () => { if (run.paused) { run.paused = false; run.t0 = Date.now(); N.keepAwake(true); scheduleRest(); } else { run.acc = elapsed(); run.paused = true; N.keepAwake(false); N.cancelSegments(); } persistRun(); vTimer(); };
  if (v.querySelector("#bStop")) v.querySelector("#bStop").onclick = () => { if (!run.pre) logMinutes(run.plan[run.i].s, Math.min(elapsed(), segMs(run.i))); finish(false); };
  Promise.race([N.exactAlarmOk(), new Promise(r => setTimeout(() => r(true), 3000))]).then(ok => {
    if (ok || my !== A.seq) return; const box = v.querySelector("#alarmBox"); if (!box) return;
    box.innerHTML = `<div class="note"><b>${t("alarmPerm")}</b> — ${t("alarmHint")} <button class="btn sm" id="bAlarm">${t("alarmPerm")}</button></div>`;
    box.querySelector("#bAlarm").onclick = async () => { await N.askExactAlarm(); setTimeout(() => { if (location.hash === "#timer") vTimer(); }, 1500); };
  });
  v.querySelector("#bTest").onclick = async () => {
    const m = v.querySelector("#vMsg"); m.textContent = t("testing");
    let used, info;
    if (N.isNative) { const s = cur(); const st = await N.testAnnounce({ title: urLine(s), ur: urLine(s), hi: hiLine(s), en: enLine(s) }, annMode()).catch(e => ({ voice: "", error: String(e && (e.message || e)) })); used = annMode() === "off" ? "off" : st.voice ? (st.voice === "ur" ? "ur-PK" : st.voice) : null; info = st; }
    else { N.primeAudio(); N.bell(1); await new Promise(r => setTimeout(r, 2600)); used = await announce(cur()); info = N.voiceInfo(); }
    const U = A.lang === "ur";
    if (used === "off") { m.textContent = ""; return; }
    if (!used) {
      m.innerHTML = esc(U ? "آواز نہیں چل سکی۔ فون کی آواز (میڈیا والیوم) بڑھائیں، پھر نیچے سے اردو آواز انسٹال کریں۔" : "No voice could play. Turn up the phone's media volume, then install the Urdu voice below.") + `<br><small>${esc(info.error)}</small><br><button class="btn sm" id="bInst">${U ? "آواز انسٹال کریں" : "Install voice"}</button>`;
      const b = m.querySelector("#bInst"); if (b) b.onclick = () => N.openVoiceInstall(); return;
    }
    m.textContent = (U ? "آواز: " : "Voice: ") + used + (used.startsWith("ur") ? "" : " — " + (used.startsWith("hi") ? t("hindiVoice") : t("noVoice")));
    if (!used.startsWith("ur")) { m.insertAdjacentHTML("beforeend", `<br><button class="btn sm" id="bInst">${U ? "اردو آواز انسٹال کریں" : "Install Urdu voice"}</button>`); m.querySelector("#bInst").onclick = () => N.openVoiceInstall(); }
  };
  drawDial();
}

/* ================= REPORT (shared) ================= */
async function loadRange(uid, per, anchor) {
  const { start, n } = range(per, anchor), end = addD(start, n - 1);
  const list = await A.be.list(`users/${uid}/days`, { gte: start, lte: end }).catch(() => []);
  const c = dayCache(uid); list.forEach(x => { const { id, ...rest } = x; c[id] = normDay(rest); });
  return c;
}
// who: {uid, name, age, bait, shaikhName, cur, guide, sifat}
async function reportInto(box, who) {
  box.innerHTML = `<div class="seg" role="group" id="per" style="max-width:480px;margin:0 auto 12px">${[["w", "p1w"], ["2w", "p2w"], ["m", "p1m"]].map(([p, k]) => `<button data-p="${p}" aria-pressed="${A.per === p}">${t(k)}</button>`).join("")}</div>
    <div class="dbar"><button class="btn" id="wPrev" aria-label="Previous"><span class="flip">‹</span></button><div class="ttl"><h2 style="font-size:18px">${esc(rangeTitle(A.per, A.anchor, L()))}</h2></div><button class="btn" id="wNext" aria-label="Next"><span class="flip">›</span></button></div>
    <div id="rbody"><p class="empty">…</p></div>`;
  box.querySelectorAll("#per button").forEach(b => b.onclick = () => { A.per = b.dataset.p; reportInto(box, who); });
  box.querySelector("#wPrev").onclick = () => { A.anchor = shift(A.per, A.anchor, -1); reportInto(box, who); };
  box.querySelector("#wNext").onclick = () => { A.anchor = shift(A.per, A.anchor, 1); reportInto(box, who); };
  const days = await loadRange(who.uid, A.per, A.anchor);
  if (!box.isConnected) return;
  const extra = who.guide?.mam?.extra || [];
  const r = periodData(A.per, A.anchor, days, extra), secs = summary(r, L(), who.cur, who.sifat);
  const n = nfmt;
  box.querySelector("#rbody").innerHTML = `<div class="kps">${[[n(r.j) + "/" + n(r.N), t("kNamaz")], [n(r.q), t("kQaza"), r.q > 0], [n(r.azPct) + "%", t("kAzkar")], [n(r.hrs), t("kMur")], [n(r.qd) + "/" + n(r.cd), t("kQuran")]].map(([v, l, bad]) => `<div class="kp"><b class="${bad ? "bad" : ""}">${esc(v)}</b><span>${esc(l)}</span></div>`).join("")}</div>
    <div class="sum">${secs.map(sec => { let h = `<h3>${esc(sec.h)}</h3>`, ul = false; sec.items.forEach(x => { if (x.k === "li" && !ul) { h += "<ul>"; ul = true; } if (x.k !== "li" && ul) { h += "</ul>"; ul = false; } h += x.k === "li" ? `<li>${esc(x.t)}</li>` : x.k === "day" ? `<h4>${esc(x.t)}</h4>` : x.k === "lab" ? `<p><span class="lb">${esc(x.l)}:</span> ${esc(x.t)}</p>` : `<p>${esc(x.t)}</p>`; }); return h + (ul ? "</ul>" : ""); }).join("")}</div>
    <div class="row" style="margin-top:14px"><button class="btn pri" id="bPdf">${t("pdf")}</button><span id="pdfShareBox" class="row"></span></div><p class="hint" id="pdfMsg" style="overflow-wrap:anywhere"></p>`;
  box.querySelector("#bPdf").onclick = async () => {
    const msg = box.querySelector("#pdfMsg"), btn = box.querySelector("#bPdf"); msg.textContent = t("pdfDraw"); btn.disabled = true;
    try {
      const rUr = periodData(A.per, A.anchor, days, extra);
      const blob = await Promise.race([drawPdf({ per: A.per, anchor: A.anchor, name: who.name, age: who.age, shaikh: who.shaikhName, bait: who.bait, cur: who.cur, r: rUr, secs: summary(rUr, "ur", who.cur, who.sifat), hadj: A.me?.p?.hadj }),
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
}
const baitText = p => p?.baitDate ? (() => { const y = (Date.now() - pd(p.baitDate).getTime()) / (365.25 * 864e5); return (A.lang === "ur" ? ud(Math.max(0, Math.floor(y * 10) / 10)) + " سال" : Math.max(0, Math.floor(y * 10) / 10) + " years"); })() : "";
function vReport() {
  const v = shell(t("tReport"), `<div id="rep"></div>`);
  const p = A.me.p;
  reportInto(v.querySelector("#rep"), { uid: uidMe(), name: p.name || A.me.name, age: p.age, bait: p.baitDate ? ud(pd(p.baitDate).getFullYear()) : "", shaikhName: A.shaikh?.name || "", cur: cur(), guide: A.guide, sifat: sifatOf(cur()) });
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
    if (v.querySelector("#aAtt").checked) { const days = await loadRange(uid, "2w", today()); const r = periodData("2w", today(), days, A.guide?.mam?.extra || []); sumTxt = rangeTitle("2w", today(), "ur") + "\n\n" + summaryText(summary(r, "ur", cur(), sifatOf(cur()))); }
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
      ${F("name", "name")}${F("age", "age", "number", 'inputmode="numeric" min="5" max="120"')}${F("city", "city")}${F("work", "work")}${F("family", "family")}${F("baitDate", "baitDate", "date")}${F("prevSilsila", "prevSilsila")}${F("health", "health")}</div>
      <label class="f"><span>${t("about")}</span><textarea id="about">${esc(p.about || "")}</textarea></label></div>
    <div class="card sec"><h2 class="h2">${t("shaikhH")}</h2>
      ${A.me.shaikhId ? `<p><span class="lb">${t("linked")}:</span> ${esc(A.shaikh?.name || "")}</p><button class="btn sm" id="unl">${t("unlink")}</button>`
        : `<div class="row"><input type="text" id="code" placeholder="${t("code")}" style="max-width:200px;text-transform:uppercase;direction:ltr" autocapitalize="characters"><button class="btn pri" id="lnk">${t("link")}</button></div><p class="hint" id="cMsg"></p>`}
      <label class="f"><span>${t("curSabaq")}${g ? " · " + t("givenBy") : ""}</span><select id="cur"${g ? " disabled" : ""}>${opts(cur())}</select></label></div>
    <div class="card sec"><h2 class="h2">${t("langH")}</h2><div class="grid2">
      <label class="f"><span>${t("lang")}</span><select id="lng"><option value="ur"${A.lang === "ur" ? " selected" : ""}>اردو</option><option value="en"${A.lang === "en" ? " selected" : ""}>English</option></select></label>
      <label class="f"><span>${t("annLang")}</span><select id="ann"><option value="ur">اردو</option><option value="en">English</option><option value="off">${t("annOff")}</option></select></label>
      <label class="f"><span>${t("hijriAdj")}</span><select id="hadj">${[-2, -1, 0, 1, 2].map(x => `<option value="${x}"${(+p.hadj || 0) === x ? " selected" : ""}>${x > 0 ? "+" : ""}${nfmt(x)} ${t("days")} · ${esc(hijri(today(), L(), x))}</option>`).join("")}</select></label></div></div>
    <div class="card sec"><h2 class="h2">${t("remH")}</h2><div class="grid2">
      <label class="f"><span>${t("remM")}</span><input type="time" id="rM" value="${esc(rem.m || "")}"></label>
      <label class="f"><span>${t("remE")}</span><input type="time" id="rE" value="${esc(rem.e || "")}"></label>
      <label class="f"><span>${t("remK")}</span><input type="time" id="rK" value="${esc(rem.k || "")}"></label></div>
      <button class="btn sm" id="rSave" style="margin-top:10px">${t("remSave")}</button><span class="hint" id="rMsg"></span></div>
    ${!A.me.shaikhId ? `<div class="card sec"><h2 class="h2">${t("mySifatH")}</h2><p class="hint">${t("mySifatHint")}</p>${S.map((x, i) => `<details class="sf"${i === cur() ? " open" : ""}><summary>${i + 1}. ${esc(sn(i, L()))}</summary><textarea data-sf="${i}">${esc((p.sifat || {})[i] || "")}</textarea></details>`).join("")}</div>` : ""}
    <p class="note">${t("privacy")}</p>
    <p class="hint">${esc(A.user.email || "")}</p><button class="btn" id="out">${t("signOut")}</button>`);
  v.querySelector("#ann").value = annMode();
  v.querySelector("#hadj").onchange = e => saveMe({ p: { ...A.me.p, hadj: +e.target.value } });
  ["name", "age", "city", "work", "family", "baitDate", "prevSilsila", "health", "about"].forEach(id => { const el = v.querySelector("#" + id); el.addEventListener("input", () => { const np = { ...A.me.p, [id]: el.value }; const patch = { p: np }; if (id === "name") patch.name = el.value; saveMe(patch); }); });
  v.querySelector("#ann").onchange = e => saveMe({ p: { ...A.me.p, ann: e.target.value } });
  v.querySelector("#lng").onchange = e => setLang(e.target.value);
  if (!g) v.querySelector("#cur").onchange = e => saveMe({ p: { ...A.me.p, cur: +e.target.value } });
  on(v, "[data-sf]", "input", (e, ta) => saveMe({ p: { ...A.me.p, sifat: { ...(A.me.p.sifat || {}), [ta.dataset.sf]: ta.value } } }));
  if (v.querySelector("#lnk")) v.querySelector("#lnk").onclick = async () => {
    const code = v.querySelector("#code").value.trim().toUpperCase(), msg = v.querySelector("#cMsg");
    if (!/^[A-Z0-9]{6}$/.test(code)) { msg.textContent = t("badCode"); return; }
    const c = await A.be.get("codes/" + code).catch(() => null);
    if (!c) { msg.textContent = t("badCode"); return; }
    const r = await save("users/" + uidMe(), { shaikhId: c.shaikhId, linkCode: code });
    if (r !== "err") { A.me.shaikhId = c.shaikhId; A.me.linkCode = code; await loadLink(); vProfile(); }
  };
  if (v.querySelector("#unl")) v.querySelector("#unl").onclick = async () => { await save("users/" + uidMe(), { shaikhId: null, linkCode: null }); A.me.shaikhId = null; await loadLink(); vProfile(); };
  v.querySelector("#rSave").onclick = async () => {
    const r = { m: v.querySelector("#rM").value, e: v.querySelector("#rE").value, k: v.querySelector("#rK").value };
    try { localStorage.setItem("nsd.rem", JSON.stringify(r)); } catch (e) {}
    const ok = await N.setReminders(r, { m: T.remM[1] + " · " + T.remM[0], e: T.remE[1] + " · " + T.remE[0], k: T.remK[1] + " · " + T.remK[0], body: "نقشبندیہ سلوک ڈائری" }).catch(() => false);
    v.querySelector("#rMsg").textContent = ok ? " " + t("remOk") : (N.isNative ? "" : " (Android app)");
  };
  v.querySelector("#out").onclick = () => { if (run.on) finish(false); A.me = null; A.days = {}; A.saaliks = null; A.be.signOut(); };
}

/* ================= SHAIKH ================= */
async function loadSaaliks(force) {
  if (A.saaliks && !force) return A.saaliks;
  const me = uidMe();
  const list = await A.be.list("users", { where: ["shaikhId", me] }).catch(e => { console.error(e); return []; });
  const from = addD(today(), -13);
  await Promise.all(list.map(async u => {
    A.sCache[u.id] = u;
    const ds = await A.be.list(`users/${u.id}/days`, { gte: from }).catch(() => []);
    const c = dayCache(u.id); ds.forEach(x => { const { id, ...rest } = x; c[id] = normDay(rest); });
    u.guide = await A.be.get(`users/${u.id}/guide/main`).catch(() => null);
    const has = ds.filter(x => dayHas(x)).map(x => x.id).sort();
    u.last = has[has.length - 1] || null;
    u.gap = u.last ? Math.round((pd(today()) - pd(u.last)) / 864e5) : 99;
    u.wk = periodData("w", today(), c, u.guide?.mam?.extra || []);
    u.unread = (u.lastAhwaalAt || 0) > (A.seen[u.id] || 0);
    u.att = u.unread || u.gap >= 3 || u.wk.q >= 2;
  }));
  list.sort((a, b) => (b.att - a.att) || String(a.p?.name || a.name).localeCompare(String(b.p?.name || b.name)));
  A.saaliks = list; return list;
}
const sName = u => u.p?.name || u.name || u.email || "—";
const lastTxt = u => u.last == null ? t("never") : u.gap === 0 ? t("today") : nfmt(u.gap) + " " + t("daysAgo");
function sabaqSince(u) { const h = (u.guide?.history || []).filter(x => x.s === (u.guide?.cur ?? u.p?.cur)).pop(); if (!h) return ""; const d = Math.round((pd(today()) - pd(h.date)) / 864e5); return nfmt(d) + " " + (A.lang === "ur" ? "دن" : "days"); }
async function vSaaliks() {
  const my = ++A.seq;
  const v = shell(A.myShaikh?.name || t("tSaaliks"), `<div class="loading" style="min-height:40vh"><div class="spin"></div></div>`);
  const list = await loadSaaliks(true);
  if (my !== A.seq) return;
  if (!list.length) { v.innerHTML = `<div class="card" style="text-align:center"><p>${t("noSaaliks")}</p><div class="code">${esc(A.myShaikh?.code || "—")}</div><a href="#settings" class="hint">${t("tSettings")}</a></div>`; shellDot(); return; }
  v.innerHTML = `<div class="sl">${list.map(u => {
    const c = u.guide?.cur ?? u.p?.cur ?? 0, w = u.wk;
    return `<a class="sc${u.att ? " att" : ""}" href="#s/${esc(u.id)}/${u.unread ? "ahwaal" : "taaruf"}"><div class="t"><strong>${esc(sName(u))}</strong><span>${esc(sn(c, L()))}${sabaqSince(u) ? " · " + sabaqSince(u) : ""}</span></div>
      <div class="m"><span>${t("lastEntry")}: <b>${esc(lastTxt(u))}</b></span><span>${t("kQaza")}: <b>${nfmt(w.q)}</b></span><span>${t("kMur")}: <b>${nfmt(w.hrs)}</b></span><span>${t("kAzkar")}: <b>${nfmt(w.azPct)}%</b></span></div>
      ${u.unread ? `<span class="tag">${t("newAhwaal")}</span> ` : ""}${u.att && !u.unread ? `<span class="tag">${t("attention")}</span>` : ""}</a>`;
  }).join("")}</div>`;
  shellDot();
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
  const tabs = [["taaruf", "sTaaruf"], ["ahwaal", "sAhwaal"], ["kai", "sKai"], ["report", "sReport"], ["guide", "sGuide"]];
  const v = shell(sName(u), `<div class="card"><div class="t"><strong>${esc(sn(c, L()))}</strong>${sabaqSince(u) ? ` <span class="hint">· ${esc(sabaqSince(u))} ${t("onSabaq")}</span>` : ""}</div><div class="hint">${t("lastEntry")}: ${esc(lastTxt(u))}</div></div>
    <nav class="stabs">${tabs.map(([k, l]) => `<a href="#s/${esc(uid)}/${k}" ${tab === k ? 'aria-current="page"' : ""}>${t(l)}${k === "ahwaal" && u.unread ? " •" : ""}</a>`).join("")}</nav><div id="sb" class="sec"></div>`, { back: "#saaliks", tab: "saaliks" });
  const sb = v.querySelector("#sb"), p = u.p || {};
  if (tab === "taaruf") {
    const rows = [["name", p.name || u.name], ["age", p.age], ["city", p.city], ["work", p.work], ["family", p.family], ["baitDate", p.baitDate ? p.baitDate + (baitText(p) ? " (" + baitText(p) + ")" : "") : ""], ["prevSilsila", p.prevSilsila], ["health", p.health], ["about", p.about]];
    sb.innerHTML = `<div class="card"><dl class="kv">${rows.map(([k, val]) => `<dt>${t(k)}</dt><dd>${esc(val || "—")}</dd>`).join("")}<dt>Email</dt><dd style="direction:ltr;text-align:start">${esc(u.email || "")}</dd></dl></div>
      <div class="card sec"><h2 class="h2">${t("history")}</h2>${(u.guide?.history || []).length ? `<ul>${[...u.guide.history].reverse().map(h => `<li><b>${esc(sn(h.s, L()))}</b> · ${esc(dayName(h.date, L()))}${h.note ? "<br><span class='hint'>" + esc(h.note) + "</span>" : ""}</li>`).join("")}</ul>` : `<p class="hint">—</p>`}</div>`;
  } else if (tab === "ahwaal") {
    const ls = (await A.be.list(`users/${uid}/ahwaal`).catch(() => [])).sort((a, b) => b.at - a.at);
    if (my !== A.seq) return;
    if (u.unread) { A.seen[uid] = Date.now(); u.unread = false; save(`shaikhs/${uidMe()}/private/seen`, { [uid]: A.seen[uid] }, true, true); }
    sb.innerHTML = ls.length ? ls.map(a => `<div class="letter">${letterHtml(a).replace(/^<div class="letter">|<\/div>$/g, "")}
      <label class="f"><span>${t("writeReply")}</span><textarea data-rid="${esc(a.id)}">${esc(a.reply || "")}</textarea></label><button class="btn sm pri" data-send="${esc(a.id)}" style="margin-top:6px">${t("sendReply")}</button></div>`).join("") : `<p class="empty">${t("noLetters")}</p>`;
    on(sb, "[data-send]", "click", async (e, b) => { const id = b.dataset.send, txt = sb.querySelector(`[data-rid="${CSS.escape(id)}"]`).value.trim(); if (!txt) return; await save(`users/${uid}/ahwaal/${id}`, { reply: txt, replyAt: Date.now() }, true); vSaalik(uid, "ahwaal"); });
  } else if (tab === "kai") {
    const from = addD(today(), -29);
    const ds = await A.be.list(`users/${uid}/days`, { gte: from }).catch(() => []);
    const cms = await A.be.list(`users/${uid}/comments`, { gte: from }).catch(() => []); const cm = Object.fromEntries(cms.map(x => [x.id, x.text]));
    if (my !== A.seq) return;
    const rows = ds.filter(x => x.kai || x.muh).sort((a, b) => a.id < b.id ? 1 : -1);
    const sf = (A.myShaikh?.sifat || {})[c];
    sb.innerHTML = (sf ? `<div class="sifat"><b>${t("sifatOf")} ${esc(sn(c, L()))}:</b> ${esc(sf)}</div>` : "") + (rows.length ? rows.map(x => `<div class="letter"><div class="lb">${esc(dayName(x.id, L()))}</div>${x.kai ? `<p><span class="lb">${t("kaiH")}:</span> ${esc(x.kai)}</p>` : ""}${x.muh ? `<p><span class="lb">${t("muhH")}:</span> ${esc(x.muh)}</p>` : ""}
      <label class="f"><span>${t("comment")}</span><textarea data-cd="${esc(x.id)}" style="min-height:70px">${esc(cm[x.id] || "")}</textarea></label><button class="btn sm" data-cs="${esc(x.id)}" style="margin-top:6px">${t("saveNote")}</button></div>`).join("") : `<p class="empty">—</p>`);
    on(sb, "[data-cs]", "click", async (e, b) => { const id = b.dataset.cs, txt = sb.querySelector(`[data-cd="${id}"]`).value.trim(); await save(`users/${uid}/comments/${id}`, { text: txt, at: Date.now() }, false); });
  } else if (tab === "report") {
    reportInto(sb, { uid, name: p.name || u.name, age: p.age, bait: p.baitDate ? ud(pd(p.baitDate).getFullYear()) : "", shaikhName: A.myShaikh?.name || "", cur: c, guide: u.guide, sifat: (A.myShaikh?.sifat || {})[c] || "" });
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
    <div class="card"><h2 class="h2">${t("myCode")}</h2><div class="code" id="cd">${esc(s.code || "—")}</div><p class="hint">${t("codeHint")}</p><button class="btn sm" id="nc">${t("newCode")}</button></div>
    <div class="card sec"><label class="f" style="margin:0"><span>${t("shaikhName")}</span><input type="text" id="sn" value="${esc(s.name || "")}"></label></div>
    <div class="card sec"><h2 class="h2">${t("noticeH")}</h2><textarea id="nt">${esc(s.notice || "")}</textarea><button class="btn sm pri" id="ns" style="margin-top:8px">${t("saveNotice")}</button></div>
    <div class="card sec"><h2 class="h2">${t("sifatH")}</h2><p class="hint">${t("sifatHint")}</p>${S.map((x, i) => `<details class="sf"><summary>${i + 1}. ${esc(sn(i, L()))}${(s.sifat || {})[i] ? " ✓" : ""}</summary><textarea data-sf="${i}">${esc((s.sifat || {})[i] || "")}</textarea></details>`).join("")}<button class="btn pri" id="ss" style="margin-top:10px">${t("saveSifat")}</button></div>
    <p class="hint">${esc(A.user.email || "")}</p><button class="btn" id="out">${t("signOut")}</button>`);
  v.querySelector("#nc").onclick = async () => {
    const ch = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; let code = ""; const a = crypto.getRandomValues(new Uint8Array(6)); a.forEach(x => code += ch[x % ch.length]);
    const old = s.code;
    const r = await save("codes/" + code, { shaikhId: uid, name: s.name || "" }, false);
    if (r === "err") return;
    if (old) A.be.del("codes/" + old).catch(() => {});
    s.code = code; await save("shaikhs/" + uid, { code }, true, true); v.querySelector("#cd").textContent = code;
  };
  v.querySelector("#sn").oninput = e => { s.name = e.target.value; later("sn", () => { save("shaikhs/" + uid, { name: s.name }); if (s.code) save("codes/" + s.code, { shaikhId: uid, name: s.name }, false, true); }); };
  v.querySelector("#ns").onclick = () => { s.notice = v.querySelector("#nt").value.trim(); save("shaikhs/" + uid, { notice: s.notice }); };
  v.querySelector("#ss").onclick = () => { const sf = {}; v.querySelectorAll("[data-sf]").forEach(ta => { if (ta.value.trim()) sf[ta.dataset.sf] = ta.value.trim(); }); s.sifat = sf; save("shaikhs/" + uid, { sifat: sf }); };
  v.querySelector("#out").onclick = () => { A.me = null; A.saaliks = null; A.days = {}; A.sCache = {}; A.be.signOut(); };
}
