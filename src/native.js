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

/* voice: try Urdu, then the Hindi voice (reads Urdu clearly), then English, until one actually speaks.
   The Android speech engine starts in the background, so wait for it instead of giving up. */
let lastVoice = null, lastErr = "";
export const voiceInfo = () => ({ voice: lastVoice, error: lastErr });
async function ttsReady(t) {
  for (let i = 0; i < 12; i++) { try { await t.getSupportedLanguages(); return true; } catch (e) { lastErr = String(e && (e.message || e)); await new Promise(r => setTimeout(r, 500)); } }
  return false;
}
async function nativeSpeak(text, lang) {
  const t = await P("tts");
  if (!(await ttsReady(t))) return false;
  try { await t.speak({ text, lang, rate: 0.85, pitch: 1, volume: 1, queueStrategy: 0 }); lastVoice = lang; lastErr = ""; return true; }
  catch (e) { lastErr = lang + ": " + String(e && (e.message || e)); return false; }
}
function webSpeak(text, lang) {
  return new Promise(res => {
    try {
      const vs = speechSynthesis.getVoices(), want = chosenVoice();
      const v = vs.find(x => x.name === want && x.lang.toLowerCase().startsWith(lang.slice(0, 2).toLowerCase())) || vs.find(x => x.lang.toLowerCase().replace("_", "-").startsWith(lang.slice(0, 2).toLowerCase()));
      if (!v && !lang.startsWith("en")) return res(false);
      speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); if (v) u.voice = v; u.lang = lang; u.rate = .85;
      u.onend = () => { lastVoice = lang; res(true); }; u.onerror = e => { lastErr = lang + ": " + (e.error || "error"); res(false); }; speechSynthesis.speak(u);
    } catch (e) { res(false); }
  });
}
// lines: [{lang, text}] in order of preference; speaks the first that works
export async function speakFirst(lines) {
  for (const l of lines) { if (await (isNative ? nativeSpeak(l.text, l.lang) : webSpeak(l.text, l.lang))) return l.lang; }
  return null;
}
export async function openVoiceInstall() { if (!isNative) return; try { const t = await P("tts"); await t.openInstall(); } catch (e) { lastErr = String(e && (e.message || e)); } }
export async function voiceLangs() { if (!isNative) return speechSynthesis.getVoices().map(v => v.lang); try { const t = await P("tts"); await ttsReady(t); return (await t.getSupportedLanguages()).languages || []; } catch (e) { return []; } }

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
  try { const r = await Alarm.status(); return r.exact !== false; } catch (e) { return true; }
}
export async function askExactAlarm() { if (!isNative) return; try { await Alarm.openExactSettings(); } catch (e) {} }

// End-of-sabaq bell and voice run natively (exact alarm + short foreground service),
// so they work with the screen locked and on the alarm volume.
import { registerPlugin as regPlugin } from "@capacitor/core";
const Alarm = regPlugin("MuraqabaAlarm");
const MUR_IDS = Array.from({ length: 40 }, (_, i) => 1001 + i);
// items: [{at, title, ur, hi, en}], mode: "ur" | "en" | "off"
const chosenVoice = () => { try { return localStorage.getItem("nsd.voice") || ""; } catch (e) { return ""; } };
export async function listVoices() {
  if (!isNative) return speechSynthesis.getVoices().filter(v => /^(ur|hi)/i.test(v.lang)).map(v => ({ name: v.name, lang: v.lang, installed: true, network: !v.localService }));
  try { const r = await Alarm.voices(); return (r.voices || []).filter(v => v.installed); } catch (e) { lastErr = String(e && (e.message || e)); return []; }
}
export async function scheduleSegments(items, mode) {
  if (!isNative) return;
  // set the alarms first; the notification permission check must not hold them up
  setTimeout(() => { ln().catch(() => {}); }, 1500);
  try { await Alarm.schedule({ items: items.slice(0, 40), mode, voice: chosenVoice() }); }
  catch (e) {
    lastErr = String(e && (e.message || e));
    try { const l = await ln(); await l.schedule({ notifications: items.slice(0, 40).map((x, i) => ({ id: MUR_IDS[i], title: x.title, body: x.en, channelId: "muraqaba", sound: "bell.wav", smallIcon: "ic_stat_notify", schedule: { at: new Date(x.at), allowWhileIdle: true } })) }); } catch (x) {}
  }
}
export async function cancelSegments() {
  if (!isNative) return;
  try { await Alarm.cancel(); } catch (e) {}
  try { const l = await P("ln"); await l.cancel({ notifications: MUR_IDS.map(id => ({ id })) }); } catch (e) {}
}
// when did the native player last start? (used to check the alarm really played)
export async function alarmStatus() { if (!isNative) return null; try { return await Alarm.status(); } catch (e) { return { error: String(e && (e.message || e)) }; } }
export async function lastPlayed() { if (!isNative) return 0; try { const r = await Alarm.status(); return r.lastStart || 0; } catch (e) { return 0; } }
export async function alarmExact() { if (!isNative) return true; try { const r = await Alarm.status(); return r.exact !== false; } catch (e) { return true; } }
// bell + niyyat right now (start of the sitting), through the same native player
export async function playAnnounce(item, mode, voice) { if (!isNative) return; try { await Alarm.test({ ...item, mode, voice: voice ?? chosenVoice() }); } catch (e) { lastErr = String(e && (e.message || e)); bell(1); } }
// plays the real end-of-sabaq announcement now and reports the voice used
export async function testAnnounce(item, mode, voice) {
  await Alarm.test({ ...item, mode, voice: voice ?? chosenVoice() });
  const t0 = Date.now();
  for (let i = 0; i < 24; i++) {
    await new Promise(r => setTimeout(r, 750));
    const st = await Alarm.status().catch(() => null);
    if (st && st.at >= t0 - 1000 && (st.voice || st.error)) return st;
  }
  return await Alarm.status().catch(() => ({ voice: "", error: "no answer from the phone" }));
}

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

/* PDF: save first (Documents/Sulook Diary, or app storage if that fails), share separately */
const within = (p, ms, what) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error(what + " timed out")), ms))]);
export async function savePdf(blob, filename) {
  if (!isNative) {
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = filename; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
    return { where: "Downloads/" + filename, uri: null };
  }
  const { Filesystem, Directory } = await P("fsys");
  const b64 = await within(new Promise((r, j) => { const fr = new FileReader(); fr.onload = () => r(String(fr.result).split(",")[1]); fr.onerror = () => j(new Error("read failed")); fr.readAsDataURL(blob); }), 20000, "Reading PDF");
  try {
    const w = await within(Filesystem.writeFile({ path: "Sulook Diary/" + filename, data: b64, directory: Directory.Documents, recursive: true }), 20000, "Saving PDF");
    return { where: "Documents/Sulook Diary/" + filename, uri: w.uri };
  } catch (e) {
    const w = await within(Filesystem.writeFile({ path: filename, data: b64, directory: Directory.Cache }), 20000, "Saving PDF");
    return { where: null, uri: w.uri };
  }
}
import { registerPlugin } from "@capacitor/core";
const PdfShare = registerPlugin("PdfShare");
export async function sharePdf(uri, filename) { if (isNative && uri) return PdfShare.share({ url: uri, title: filename }); }
export async function openPdf(uri, filename) { if (isNative && uri) return PdfShare.open({ url: uri, title: filename }); }

/* Android back button */
export async function onBack(fn) { if (!isNative) return; try { const a = await P("app"); a.addListener("backButton", fn); } catch (e) {} }
export async function exitApp() { if (!isNative) return; try { const a = await P("app"); a.exitApp(); } catch (e) {} }
