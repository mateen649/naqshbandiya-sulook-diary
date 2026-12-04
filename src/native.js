// Phone features with browser fallbacks: bell, voice, keep screen on,
// scheduled alarms and reminders, vibration, saving and sharing files.
import { Capacitor } from "@capacitor/core";

export const isNative = Capacitor.isNativePlatform();
const plug = {};
async function P(name) {
  if (plug[name]) return plug[name];
  const m = {
    ln: () => import("@capacitor/local-notifications").then(x => x.LocalNotifications),
    tts: () => import("@capacitor-community/text-to-speech").then(x => x.TextToSpeech),
    ka: () => import("@capacitor-community/keep-awake").then(x => x.KeepAwake),
    hap: () => import("@capacitor/haptics").then(x => x.Haptics),
    fsys: () => import("@capacitor/filesystem"),
    share: () => import("@capacitor/share").then(x => x.Share),
    app: () => import("@capacitor/app").then(x => x.App),
  }[name];
  plug[name] = await m();
  return plug[name];
}

/* bell: an <audio> element of the same bell sound the notifications use */
let bellEl = null;
export function primeAudio() {
  if (!bellEl) { bellEl = new Audio("bell.wav"); bellEl.preload = "auto"; }
  try { bellEl.load(); } catch (e) {}
}
export function bell(times = 1) {
  primeAudio();
  for (let i = 0; i < times; i++) setTimeout(() => { try { const a = bellEl.cloneNode(); a.play().catch(() => {}); } catch (e) {} }, i * 1700);
}

/* voice */
let urOk = null;
export async function urduVoice() {
  if (urOk !== null) return urOk;
  try {
    if (isNative) { const t = await P("tts"); const r = await t.isLanguageSupported({ lang: "ur-PK" }); urOk = !!r.supported; }
    else { const v = speechSynthesis.getVoices(); urOk = v.some(x => x.lang.toLowerCase().startsWith("ur")); }
  } catch (e) { urOk = false; }
  return urOk;
}
export async function speak(text, lang) {
  try {
    if (isNative) { const t = await P("tts"); await t.speak({ text, lang: lang === "ur" ? "ur-PK" : "en-US", rate: 0.9, volume: 1, category: "playback" }); return true; }
    return await new Promise(res => {
      const u = new SpeechSynthesisUtterance(text); const v = speechSynthesis.getVoices().find(x => x.lang.toLowerCase().startsWith(lang));
      if (v) u.voice = v; u.lang = lang === "ur" ? "ur-PK" : "en-US"; u.rate = .9; u.onend = () => res(true); u.onerror = () => res(false); speechSynthesis.speak(u);
    });
  } catch (e) { return false; }
}

/* keep the screen on during muraqaba */
let wl = null;
export async function keepAwake(on) {
  try {
    if (isNative) { const k = await P("ka"); on ? await k.keepAwake() : await k.allowSleep(); return; }
    if (on) wl = await navigator.wakeLock?.request("screen"); else { await wl?.release(); wl = null; }
  } catch (e) {}
}

/* notifications */
let chReady = false;
async function ln() {
  const l = await P("ln");
  if (!chReady) {
    try { await l.requestPermissions(); } catch (e) {}
    try {
      await l.createChannel({ id: "muraqaba", name: "Muraqaba bell", description: "Rings when a sabaq ends", importance: 5, sound: "bell.wav", vibration: true, visibility: 1 });
      await l.createChannel({ id: "reminders", name: "Reminders", description: "Azkaar and Kahf reminders", importance: 4, vibration: true });
    } catch (e) {}
    chReady = true;
  }
  return l;
}
export async function exactAlarmOk() {
  if (!isNative) return true;
  try { const l = await P("ln"); const r = await l.checkExactNotificationSetting(); return r.exact_alarm === "granted"; } catch (e) { return true; }
}
export async function askExactAlarm() { if (!isNative) return; try { const l = await P("ln"); await l.changeExactNotificationSetting(); } catch (e) {} }

const MUR_IDS = Array.from({ length: 40 }, (_, i) => 1001 + i);
// items: [{at: ms, title, body}]
export async function scheduleSegments(items) {
  if (!isNative) return;
  try {
    const l = await ln(); await cancelSegments();
    await l.schedule({ notifications: items.slice(0, 40).map((x, i) => ({ id: MUR_IDS[i], title: x.title, body: x.body, channelId: "muraqaba", sound: "bell.wav", smallIcon: "ic_stat_notify", schedule: { at: new Date(x.at), allowWhileIdle: true } })) });
  } catch (e) {}
}
export async function cancelSegments() { if (!isNative) return; try { const l = await P("ln"); await l.cancel({ notifications: MUR_IDS.map(id => ({ id })) }); } catch (e) {} }

// rem: {m:"05:30"|"", e:"17:30"|"", k:"09:00"|""}, texts by key
export async function setReminders(rem, texts) {
  if (!isNative) return false;
  const l = await ln();
  await l.cancel({ notifications: [{ id: 2001 }, { id: 2002 }, { id: 2003 }] }).catch(() => {});
  const n = [];
  const hm = s => { const [h, m] = s.split(":").map(Number); return { hour: h, minute: m }; };
  if (rem.m) n.push({ id: 2001, title: texts.m, body: texts.body, channelId: "reminders", smallIcon: "ic_stat_notify", schedule: { on: hm(rem.m), allowWhileIdle: true } });
  if (rem.e) n.push({ id: 2002, title: texts.e, body: texts.body, channelId: "reminders", smallIcon: "ic_stat_notify", schedule: { on: hm(rem.e), allowWhileIdle: true } });
  if (rem.k) n.push({ id: 2003, title: texts.k, body: texts.body, channelId: "reminders", smallIcon: "ic_stat_notify", schedule: { on: { weekday: 6, ...hm(rem.k) }, allowWhileIdle: true } });
  if (n.length) await l.schedule({ notifications: n });
  return true;
}

/* vibration */
export async function tap(strong) {
  try {
    if (isNative) { const h = await P("hap"); strong ? await h.vibrate({ duration: 400 }) : await h.impact({ style: "LIGHT" }); }
    else navigator.vibrate?.(strong ? 400 : 15);
  } catch (e) {}
}

/* save + share a PDF */
export async function savePdf(blob, filename) {
  if (isNative) {
    const { Filesystem, Directory } = await P("fsys");
    const b64 = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(String(fr.result).split(",")[1]); fr.readAsDataURL(blob); });
    const w = await Filesystem.writeFile({ path: filename, data: b64, directory: Directory.Cache });
    const sh = await P("share");
    await sh.share({ title: filename, url: w.uri, dialogTitle: filename });
    return;
  }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = filename; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
}

/* Android back button */
export async function onBack(fn) { if (!isNative) return; try { const a = await P("app"); a.addListener("backButton", fn); } catch (e) {} }
export async function exitApp() { if (!isNative) return; try { const a = await P("app"); a.exitApp(); } catch (e) {} }
