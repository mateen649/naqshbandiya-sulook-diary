// One small storage interface with two implementations:
//  - Firebase (real accounts, Firestore) when src/firebase-config.js is filled in
//  - Local demo (browser storage) for trying the app without an account
// Paths follow Firestore: even segments are documents, odd are collections.

import firebaseConfig from "./firebase-config.js";
import { Capacitor } from "@capacitor/core";

export const hasFirebase = !!(firebaseConfig && firebaseConfig.apiKey);
let impl = null;

/* ---------------- Local demo backend ---------------- */
const LKEY = "nsd.demo";
function lload() { try { return JSON.parse(localStorage.getItem(LKEY) || "{}"); } catch (e) { return {}; } }
function lsave(o) { try { localStorage.setItem(LKEY, JSON.stringify(o)); } catch (e) {} }
const local = {
  mode: "demo",
  user: null,
  listeners: [],
  onAuth(cb) { this.listeners.push(cb); const u = JSON.parse(sessionStorage.getItem("nsd.demoUser") || "null"); this.user = u; cb(u); },
  async signIn(role) {
    const u = role === "shaikh" ? { uid: "demo-shaikh", email: "shaikh@demo", name: "حضرت شیخ (نمونہ)" } : { uid: "demo-saalik", email: "saalik@demo", name: "محمد احمد" };
    seedDemo(); this.user = u; sessionStorage.setItem("nsd.demoUser", JSON.stringify(u)); this.listeners.forEach(f => f(u));
  },
  async signOut() { this.user = null; sessionStorage.removeItem("nsd.demoUser"); this.listeners.forEach(f => f(null)); },
  async deleteUser() {},
  async get(path) { const v = lload()[path]; return v ? JSON.parse(JSON.stringify(v)) : null; },
  async set(path, data, merge) { const o = lload(); o[path] = merge ? deepMerge(o[path] || {}, data) : data; lsave(o); },
  async del(path) { const o = lload(); delete o[path]; lsave(o); },
  async add(coll, data) { const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6); await this.set(coll + "/" + id, data); return id; },
  async list(coll, opt = {}) {
    const o = lload(), depth = coll.split("/").length + 1, out = [];
    for (const [p, v] of Object.entries(o)) {
      if (!p.startsWith(coll + "/") || p.split("/").length !== depth) continue;
      const id = p.slice(coll.length + 1);
      if (opt.gte && id < opt.gte) continue; if (opt.lte && id > opt.lte) continue;
      if (opt.where && (v[opt.where[0]] ?? null) !== opt.where[1]) continue;
      out.push({ id, ...v });
    }
    return out.sort((a, b) => a.id < b.id ? -1 : 1);
  },
  online: () => true,
};
function deepMerge(a, b) { const r = { ...a }; for (const [k, v] of Object.entries(b)) r[k] = v && typeof v === "object" && !Array.isArray(v) && a[k] && typeof a[k] === "object" && !Array.isArray(a[k]) ? deepMerge(a[k], v) : v; return r; }

function seedDemo() {
  const o = lload(); if (o.__seeded) return;
  const put = (p, v) => { o[p] = v; };
  put("users/demo-shaikh", { role: "shaikh", name: "حضرت شیخ (نمونہ)", email: "shaikh@demo" });
  put("shaikhs/demo-shaikh", { name: "حضرت شیخ (نمونہ)", code: "NQ7K2D", notice: "جمعرات کو بعد مغرب حلقۂ ذکر ہوگا، ان شاء اللہ۔", sifat: { "0": "ذکرِ قلبی میں دوام؛ غفلت سے بچنا", "1": "ذکر میں دوام اور دل کی نرمی؛ غصہ اور سخت کلامی سے بچنا" }, seen: {} });
  put("codes/NQ7K2D", { shaikhId: "demo-shaikh", name: "حضرت شیخ (نمونہ)" });
  const saaliks = [["demo-saalik", "محمد احمد", 1, 0], ["demo-s2", "عبداللہ خان", 4, 3], ["demo-s3", "یوسف قریشی", 0, 1]];
  const t = new Date();
  // a new saalik waiting for the admin to link him
  put("users/demo-s4", { role: "saalik", name: "حمزہ صدیقی", email: "demo-s4@demo", shaikhId: null, createdAt: Date.now() - 864e5, p: { name: "حمزہ صدیقی", city: "بنگلور", shName: "حضرت شیخ صاحب", tkAt: Date.now() - 864e5 } });
  saaliks.forEach(([uid, name, cur, gap], si) => {
    put("users/" + uid, { role: "saalik", admin: si === 0, name, email: uid + "@demo", shaikhId: "demo-shaikh", linkCode: "NQ7K2D", lastAhwaalAt: si === 0 ? Date.now() - 3600e3 : 0,
      p: { name, father: ["عبدالرشید", "محمد خان", "عبدالقادر"][si], age: String(28 + si * 7), city: ["حیدرآباد", "لکھنؤ", "دہلی"][si], work: ["انجینئر", "استاد", "تاجر"][si], family: "شادی شدہ، دو بچے", baitDate: "2020-03-1" + si, shName: "حضرت شیخ", prevSilsila: "", health: "", about: "", ann: "ur", setupDone: si !== 0, tkAt: si === 0 ? 0 : Date.now() - 40 * 864e5, plan: [{ s: cur, m: 30 }] } });
    if (si) put(`users/${uid}/tk/main`, { at: Date.now() - 40 * 864e5, t: "میں ایک " + ["انجینئر", "استاد", "تاجر"][si] + " ہوں۔ شادی شدہ ہوں، دو بچے ہیں۔ دوستوں کے ذریعے حلقۂ ذکر میں آیا اور ۲۰۲۰ میں بیعت ہوا۔ اس سے پہلے کسی سے بیعت نہیں تھی۔", a: "فجر کی نماز اکثر قضا ہو جاتی ہے۔ غصہ جلدی آتا ہے اور موبائل پر وقت ضائع ہوتا ہے۔ صحت ٹھیک ہے۔", k: "ذکر کے دوران دل میں حرکت محسوس ہوتی ہے، کبھی آنسو آ جاتے ہیں۔", add: [{ at: Date.now() - 5 * 864e5, s: "a", text: "الحمدللہ اس ماہ فجر کی پابندی بہتر ہوئی ہے۔" }] });
    put(`users/${uid}/guide/main`, { cur, history: [{ s: cur, date: "2026-10-0" + (si + 1), note: "روزانہ ۳۰ منٹ" }], mam: { dur: 100, ist: 100, extra: si === 0 ? [{ id: "muz", en: "Surah Muzzammil", ur: "سورۂ مزمل" }] : [] }, plan: [{ s: cur, m: 30 }] });
    for (let i = gap; i < 16; i++) {
      const d = new Date(t); d.setDate(d.getDate() - i);
      const k = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
      const day = { n: { fajr: i % 4 ? "j" : "q", zuhr: "j", asr: i % 3 ? "j" : "a", maghrib: "j", isha: i % 5 ? "j" : "a" }, c: { mAzkar: true, eAzkar: i % 3 != 0, mDurood: true, eDurood: i % 2 == 0, mIstighfar: true, eIstighfar: i % 4 != 0, yaseen: i % 2 == 0, mulk: true, waqiah: i % 3 == 0, kahf: true }, cnt: {}, q: { done: i % 3 != 1, amt: i % 3 != 1 ? "ایک پارہ" : "" }, mur: [{ s: cur, min: 25 + (i % 7) }], kai: i < 4 ? "مراقبہ کے دوران دل میں حرکت محسوس ہوئی اور ذکر جاری رہا۔ کچھ دیر خیالات آئے لیکن پھر توجہ واپس آ گئی۔" : "", muh: i < 4 ? "ایک بات پر غصہ آیا اور سخت لہجے میں جواب دیا۔ بعد میں معافی مانگی۔" : "" };
      put(`users/${uid}/days/${k}`, day);
      // most days were sent to the Shaikh; one saalik keeps muhasaba to himself
      if (i % 4 !== 3) { const inc = si === 1 ? ["n", "nw", "z", "t", "m", "kai"] : ["n", "nw", "z", "t", "m", "kai", "muh"]; const o = { ...day, inc, at: Date.now() }; if (!inc.includes("muh")) delete o.muh; put(`users/${uid}/shared/${k}`, o); }
    }
  });
  put("users/demo-saalik/ahwaal/a1", { shaikhId: "demo-shaikh", at: Date.now() - 3600e3, text: "حضرت، الحمدللہ اس ہفتے مراقبہ پابندی سے ہوا۔ فجر میں دو بار سستی ہوئی۔ ذکر کے دوران دل پر بوجھ سا محسوس ہوتا ہے، رہنمائی فرمائیں۔", reply: "", replyAt: 0 });
  put("users/demo-saalik/ahwaal/a0", { shaikhId: "demo-shaikh", at: Date.now() - 9 * 864e5, text: "لطیفۂ روح کا سبق ملا، کیفیت میں تبدیلی محسوس ہو رہی ہے۔", reply: "ماشاء اللہ۔ ذکر میں دوام رکھیں اور فجر کی جماعت کا خاص خیال کریں۔", replyAt: Date.now() - 8 * 864e5 });
  put("users/demo-saalik/comments/" + (t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(t.getDate() - 1 > 0 ? t.getDate() - 1 : 1).padStart(2, "0")), { text: "غصہ آنے پر وضو کر لیا کریں اور استغفار پڑھیں۔", at: Date.now() });
  o.__seeded = true; lsave(o);
}

/* ---------------- Firebase backend ---------------- */
async function makeFirebase() {
  const { initializeApp } = await import("firebase/app");
  const fa = await import("firebase/auth");
  const fs = await import("firebase/firestore");
  const app = initializeApp(firebaseConfig);
  const auth = Capacitor.isNativePlatform() ? fa.initializeAuth(app, { persistence: fa.indexedDBLocalPersistence }) : fa.getAuth(app);
  let db;
  try { db = fs.initializeFirestore(app, { localCache: fs.persistentLocalCache({ tabManager: fs.persistentSingleTabManager() }) }); }
  catch (e) { db = fs.getFirestore(app); }
  const clean = o => JSON.parse(JSON.stringify(o));
  return {
    mode: "firebase",
    user: null,
    onAuth(cb) { fa.onAuthStateChanged(auth, u => { this.user = u ? { uid: u.uid, email: u.email, name: u.displayName || "" } : null; cb(this.user); }); },
    async signIn() {
      if (Capacitor.isNativePlatform()) {
        const { FirebaseAuthentication } = await import("@capacitor-firebase/authentication");
        const r = await FirebaseAuthentication.signInWithGoogle({ skipNativeAuth: true });
        const cred = fa.GoogleAuthProvider.credential(r.credential?.idToken);
        await fa.signInWithCredential(auth, cred);
      } else {
        await fa.signInWithPopup(auth, new fa.GoogleAuthProvider());
      }
    },
    async signOut() {
      if (Capacitor.isNativePlatform()) { try { const { FirebaseAuthentication } = await import("@capacitor-firebase/authentication"); await FirebaseAuthentication.signOut(); } catch (e) {} }
      await fa.signOut(auth);
    },
    async deleteUser() { if (auth.currentUser) await fa.deleteUser(auth.currentUser); },
    async get(path) { const s = await fs.getDoc(fs.doc(db, path)); return s.exists() ? s.data() : null; },
    async set(path, data, merge) { await fs.setDoc(fs.doc(db, path), clean(data), merge ? { merge: true } : {}); },
    async del(path) { await fs.deleteDoc(fs.doc(db, path)); },
    async add(coll, data) { const r = await fs.addDoc(fs.collection(db, coll), clean(data)); return r.id; },
    async list(coll, opt = {}) {
      const c = [];
      if (opt.gte) c.push(fs.where(fs.documentId(), ">=", opt.gte));
      if (opt.lte) c.push(fs.where(fs.documentId(), "<=", opt.lte));
      if (opt.where) c.push(fs.where(opt.where[0], "==", opt.where[1]));
      const s = await fs.getDocs(fs.query(fs.collection(db, coll), ...c));
      return s.docs.map(d => ({ id: d.id, ...d.data() }));
    },
    online: () => navigator.onLine !== false,
  };
}

export async function backend(useDemo) {
  if (impl) return impl;
  impl = (!useDemo && hasFirebase) ? await makeFirebase() : local;
  return impl;
}
export function current() { return impl; }
