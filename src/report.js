// Period summaries (1 week, 2 weeks, 1 month) as plain sentences, and the Urdu PDF.
// The PDF is drawn line by line on canvas so Nastaliq never collides with lines.
import { NZ, CK, DAYS, MON, S, dk, pd, addD, ud, today } from "./data.js";

export const sn = (i, l) => S[i] ? S[i][l === "ur" ? 1 : 0] : "";

export function range(per, anchor) {
  const d = pd(anchor);
  if (per === "m") return { start: dk(new Date(d.getFullYear(), d.getMonth(), 1)), n: new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate() };
  d.setDate(d.getDate() + ((5 - d.getDay() + 7) % 7)); // period ends on Friday
  const n = per === "w" ? 7 : 14;
  return { start: addD(dk(d), -(n - 1)), n };
}
export function shift(per, anchor, dir) {
  if (per === "m") { const d = pd(anchor); return dk(new Date(d.getFullYear(), d.getMonth() + dir, 1)); }
  return addD(anchor, dir * (per === "w" ? 7 : 14));
}
export function rangeTitle(per, anchor, l) {
  const { start, n } = range(per, anchor), a = pd(start), b = pd(addD(start, n - 1));
  if (per === "m") return l === "ur" ? MON[a.getMonth()][1] + " " + ud(a.getFullYear()) : MON[a.getMonth()][0] + " " + a.getFullYear();
  const f = d => l === "ur" ? ud(d.getDate()) + " " + MON[d.getMonth()][1] : d.getDate() + " " + MON[d.getMonth()][0].slice(0, 3);
  return l === "ur" ? f(a) + " تا " + f(b) + " " + ud(b.getFullYear()) : f(a) + " – " + f(b) + " " + b.getFullYear();
}
export const dayName = (k, l) => { const d = pd(k); return l === "ur" ? DAYS[d.getDay()][1] + "، " + ud(d.getDate()) + " " + MON[d.getMonth()][1] : DAYS[d.getDay()][0] + " " + d.getDate() + " " + MON[d.getMonth()][0].slice(0, 3); };
const hrs = m => (Math.round(m / 6) / 10).toString();
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;

// days: {date: day}; extra: the Shaikh's azkaar [{id,en,ur}] and the saalik's own ({key, g:"x"|"n"});
// only: count just the days present (the days a saalik chose to share)
export function periodData(per, anchor, days, extra = [], only = false) {
  const { start, n } = range(per, anchor), t = today();
  const ks = [...Array(n)].map((_, i) => addD(start, i)), cks = ks.filter(k => k <= t && (!only || days[k])), cd = cks.length;
  const items = [...CK.map(c => ({ key: c[0], en: c[1], ur: c[2], g: c[4] })), ...extra.map(x => ({ key: x.key || "x_" + x.id, en: x.en || x.ur, ur: x.ur || x.en, g: x.g || "x" }))];
  const r = { only, past: ks.filter(k => k <= t).length, ks, cks, cd, j: 0, a: 0, q: 0, qBy: {}, items: items.map(x => ({ ...x, D: 0, d: 0 })), qd: 0, qAmt: [], mur: 0, md: 0, per: {}, notes: [] };
  const gp = g => g === "n" ? "nw" : g === "x" ? "z" : g;
  let nd = 0, td = 0, mdd = 0;
  cks.forEach(k => {
    const d = days[k] || {}, fri = pd(k).getDay() === 5, n2 = d.n || {}, c = d.c || {};
    // a shared day carries the parts the saalik chose; only those are counted
    const inc = only && d.inc, has = p => !inc || inc.includes(p);
    if (has("n")) { nd++; NZ.forEach(([nm]) => { const v = n2[nm]; if (v === "j") r.j++; else if (v === "a") r.a++; else if (v === "q") { r.q++; r.qBy[nm] = (r.qBy[nm] || 0) + 1; } }); }
    r.items.forEach(x => { if (x.key === "kahf" && !fri) return; if (!has(gp(x.g))) return; x.D++; if (c[x.key]) x.d++; });
    if (has("t")) { td++; if (d.q?.done) { r.qd++; if (d.q.amt) r.qAmt.push([k, d.q.amt]); } }
    if (has("m")) { mdd++; const m = (d.mur || []).reduce((a, x) => a + (+x.min || 0), 0); r.mur += m; if (m) r.md++;
      (d.mur || []).forEach(x => { r.per[x.s] = (r.per[x.s] || 0) + (+x.min || 0); }); }
    if (d.kai || d.muh) r.notes.push([k, d.kai, d.muh]);
  });
  r.N = nd * 5; r.b = r.N - r.j - r.a - r.q; r.td = td; r.mdd = mdd;
  const az = r.items.filter(x => x.g === "z" || x.g === "x"); r.azD = az.reduce((a, x) => a + x.D, 0); r.azd = az.reduce((a, x) => a + x.d, 0);
  r.hrs = hrs(r.mur); r.azPct = pct(r.azd, r.azD);
  return r;
}

// sections of plain text, shared by the screen and the PDF
// inc: which parts to include (n namaz, nw nawafil, z azkaar, t tilawat, m muraqaba, kai, muh); null = all
export const PARTS = ["n", "nw", "z", "t", "m", "kai", "muh"];
export function summary(r, l, cur, sifat, inc) {
  const U = l === "ur", n = v => U ? ud(v) : String(v), has = p => !inc || inc.includes(p);
  if (!r.cd) return [{ h: U ? "خلاصہ" : "Summary", items: [{ k: "p", t: r.only ? (U ? "اس مدت میں کوئی دن شیئر نہیں کیا گیا۔" : "No days were shared in this period.") : (U ? "اس مدت کے دن ابھی شروع نہیں ہوئے۔" : "This period has not started yet.") }] }];
  const secs = r.only ? [{ h: U ? "شیئر کیے گئے دن" : "Shared days", items: [{ k: "p", t: U ? `اس مدت کے ${n(r.past)} دنوں میں سے ${n(r.cd)} دن سالک نے شیئر کیے۔ نیچے کا خلاصہ صرف انہی دنوں کا ہے۔` : `The saalik shared ${r.cd} of the ${r.past} days in this period. The summary below covers only those days.` }] }] : [];
  const nzName = nm => { const z = NZ.find(x => x[0] === nm); return U ? z[2] : z[1]; };
  let it = !has("n") ? [] : [{ k: "p", t: U ? `کل ${n(r.N)} نمازوں میں سے ${n(r.j)} باجماعت اور ${n(r.a)} انفرادی ادا کی گئیں، جبکہ ${n(r.q)} قضا ہوئیں۔` : `Of ${r.N} namaz, ${r.j} were prayed with jamaat and ${r.a} alone; ${r.q} became qaza.` }];
  if (has("n") && r.b) it.push({ k: "p", t: U ? `${n(r.b)} نمازوں کا اندراج نہیں کیا گیا۔` : `${r.b} were not recorded.` });
  if (has("n") && r.q) it.push({ k: "p", t: (U ? "قضا نمازیں: " : "Qaza: ") + Object.entries(r.qBy).map(([k, v]) => nzName(k) + " " + n(v)).join(U ? "، " : ", ") });
  const itemLine = x => { const { D, d } = x, m = D - d, fr = x.key === "kahf", nf = x.g === "n";
    return { k: "li", t: U ? `${x.ur}: ${n(D)} ${fr ? "جمعوں" : "دنوں"} میں سے ${n(d)}${nf ? " دن ادا کیے" : " مکمل"}${!nf ? (m ? `، ${n(m)} ناغہ` : "، کوئی ناغہ نہیں") : ""}` : `${x.en}: ${d} of ${D} ${fr ? "Fridays" : "days"}${nf ? "" : m ? `, ${m} missed` : ", none missed"}` }; };
  if (has("nw")) r.items.filter(x => x.g === "n" && x.D).forEach(x => it.push(itemLine(x)));
  if (it.length) secs.push({ id: "n", h: has("n") ? (has("nw") ? (U ? "نماز و نوافل" : "Namaz and nawafil") : (U ? "نماز" : "Namaz")) : (U ? "نوافل" : "Nawafil"), items: it });
  if (has("z")) { it = [{ k: "p", t: U ? `کل ${n(r.azD)} اذکار میں سے ${n(r.azd)} مکمل ہوئے (${n(r.azPct)}٪)۔` : `${r.azd} of ${r.azD} azkaar completed (${r.azPct}%).` }];
  r.items.filter(x => (x.g === "z" || x.g === "x") && x.D).forEach(x => it.push(itemLine(x)));
  secs.push({ id: "z", h: U ? "اذکار" : "Azkaar", items: it }); }
  const qm = r.td - r.qd;
  if (has("t")) { it = [{ k: "p", t: U ? `${n(r.td)} دنوں میں سے ${n(r.qd)} دن قرآن کی تلاوت کی${qm ? `، ${n(qm)} دن ناغہ ہوا` : ""}۔` : `Recited Quran on ${r.qd} of ${r.td} days${qm ? `; ${qm} missed` : ""}.` }];
  r.items.filter(x => x.g === "t" && x.D).forEach(x => it.push(itemLine(x)));
  r.qAmt.forEach(([k, a]) => it.push({ k: "li", t: dayName(k, l) + ": " + a }));
  secs.push({ id: "t", h: U ? "تلاوت" : "Tilawat", items: it }); }
  if (has("m")) { it = [{ k: "p", t: U ? `کل ${n(r.hrs)} گھنٹے (${n(r.mur)} منٹ) مراقبہ کیا، ${n(r.mdd)} میں سے ${n(r.md)} دن۔ روزانہ اوسط ${n(Math.round(r.mur / (r.mdd || 1)))} منٹ۔` : `${r.hrs} hours (${r.mur} min) of muraqaba, on ${r.md} of ${r.mdd} days. Average ${Math.round(r.mur / (r.mdd || 1))} min a day.` }];
  Object.entries(r.per).sort((a, b) => b[1] - a[1]).forEach(([s, m]) => it.push({ k: "li", t: sn(+s, l) + ": " + (U ? n(m) + " منٹ" : m + " min") }));
  secs.push({ id: "m", h: U ? "مراقبہ" : "Muraqaba", items: it }); }
  if (!has("kai") && !has("muh")) return secs;
  it = [];
  if (sifat && has("muh")) it.push({ k: "lab", l: (U ? "صفت برائے " : "Sifat for ") + sn(cur, l), t: sifat });
  const notes = r.notes.map(([k, kai, muh]) => [k, has("kai") ? kai : "", has("muh") ? muh : ""]).filter(x => x[1] || x[2]);
  notes.forEach(([k, kai, muh]) => { it.push({ k: "day", t: dayName(k, l) }); if (kai) it.push({ k: "lab", l: U ? "کیفیات" : "Kaifiyat", t: kai }); if (muh) it.push({ k: "lab", l: U ? "محاسبہ" : "Muhasaba", t: muh }); });
  if (!notes.length) it.push({ k: "p", t: U ? "اس مدت میں کوئی کیفیت یا محاسبہ درج نہیں۔" : "No kaifiyat or muhasaba written in this period." });
  secs.push({ id: "k", h: has("kai") && has("muh") ? (U ? "کیفیات و محاسبہ" : "Kaifiyat and muhasaba") : has("kai") ? (U ? "کیفیات" : "Kaifiyat") : (U ? "محاسبہ" : "Muhasaba"), items: it });
  return secs;
}
export function summaryText(secs) {
  return secs.map(s => s.h + "\n" + s.items.map(x => x.k === "li" ? "• " + x.t : x.k === "lab" ? x.l + ": " + x.t : x.t).join("\n")).join("\n\n");
}

// info: {per, anchor, name, age, shaikh, bait, cur, r, secs}
export async function drawPdf(info) {
  const F = '"Noto Nastaliq Urdu"';
  await Promise.all([document.fonts.load(`400 26px ${F}`, "اردو"), document.fonts.load(`700 26px ${F}`, "اردو")]);
  const { r, secs } = info;
  const PW = 1240, PH = 1754, M = 100, BOT = PH - 130, BLUE = "#1c5bc8", DEEP = "#0f2f6b", INK = "#16213a", MUTE = "#5a6784", LINE = "#dbe5f8", TINT = "#f4f6fc", pages = [];
  let c, x, y;
  const font = (s, b) => { x.font = `${b ? 700 : 400} ${s}px ${F}`; };
  const lh = s => Math.round(s * 2.55);
  function np() { c = document.createElement("canvas"); c.width = PW; c.height = PH; x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, PW, PH); x.fillStyle = BLUE; x.fillRect(0, 0, PW, 10); x.direction = "rtl"; x.textAlign = "right"; x.textBaseline = "alphabetic"; pages.push(c); y = M; }
  function wrap(str, s, b, w) { font(s, b); const out = []; String(str).split(/\n+/).forEach(pa => { let ln = ""; pa.split(/\s+/).filter(Boolean).forEach(wd => { const tt = ln ? ln + " " + wd : wd; if (x.measureText(tt).width > w && ln) { out.push(ln); ln = wd; } else ln = tt; }); if (ln) out.push(ln); }); return out; }
  function line(txt, s, b, col, ind) { const h = lh(s); if (y + h > BOT) np(); font(s, b); x.fillStyle = col; x.fillText(txt, PW - M - (ind || 0), y + h * 0.66); y += h; }
  function para(str, s, b, col, ind) { wrap(str, s, b, PW - 2 * M - (ind || 0)).forEach(l => line(l, s, b, col, ind)); }
  np();
  x.fillStyle = TINT; x.fillRect(0, 10, PW, 250); x.fillStyle = BLUE; x.fillRect(0, 258, PW, 4);
  y = 40; line("نقشبندیہ سلوک رپورٹ", 52, true, DEEP);
  y -= 8; line(({ w: "ہفتہ وار", "2w": "دو ہفتے", m: "ماہانہ" })[info.per] + " · " + rangeTitle(info.per, info.anchor, "ur"), 26, false, MUTE);
  y = 290;
  const pv = v => v ? String(v) : "—";
  const rows = [["سالک", pv(info.name)], ["عمر", info.age ? ud(info.age) + " سال" : "—"], ["شیخ", pv(info.shaikh)], ["بیعت", pv(info.bait)], ["موجودہ سبق", sn(info.cur, "ur")]];
  const colW = (PW - 2 * M) / 2;
  rows.forEach((rw, i) => { const cx = PW - M - (i % 2) * colW, yy = y + Math.floor(i / 2) * lh(26); font(26, true); x.fillStyle = BLUE; x.fillText(rw[0] + ":", cx, yy + lh(26) * .66); const lw = x.measureText(rw[0] + ": ").width; font(26, false); x.fillStyle = INK; x.fillText(rw[1], cx - lw, yy + lh(26) * .66); });
  y += Math.ceil(rows.length / 2) * lh(26) + 24;
  const inc = info.inc, has = p => !inc || inc.includes(p);
  const tiles = [has("n") && [ud(r.j) + "/" + ud(r.N), "نمازیں باجماعت"], has("n") && [ud(r.q), "قضا", r.q > 0], has("z") && [ud(r.azPct) + "٪", "اذکار مکمل"], has("m") && [ud(r.hrs), "گھنٹے مراقبہ"]].filter(Boolean), g = 20, tw = (PW - 2 * M - 3 * g) / 4, th = 170;
  tiles.forEach(([v, l, bad], i) => {
    const tx = PW - M - (i + 1) * tw - i * g; x.fillStyle = TINT; x.strokeStyle = LINE; x.lineWidth = 2; x.beginPath(); x.roundRect ? x.roundRect(tx, y, tw, th, 16) : x.rect(tx, y, tw, th); x.fill(); x.stroke();
    x.textAlign = "center"; font(44, true); x.fillStyle = bad ? "#c23b22" : BLUE; x.fillText(v, tx + tw / 2, y + 82); font(22, false); x.fillStyle = MUTE; x.fillText(l, tx + tw / 2, y + 142); x.textAlign = "right";
  });
  if (tiles.length) y += th + 20;
  secs.forEach(sec => {
    if (y + lh(34) + lh(25) * 2 > BOT) np();
    y += 14; line(sec.h, 34, true, BLUE); x.fillStyle = LINE; x.fillRect(M, y + 2, PW - 2 * M, 3); y += 14;
    sec.items.forEach(it => {
      if (it.k === "li") { const ls = wrap(it.t, 25, false, PW - 2 * M - 36); ls.forEach((l, i) => { if (i === 0) { if (y + lh(25) > BOT) np(); x.fillStyle = BLUE; x.beginPath(); x.arc(PW - M - 10, y + lh(25) * .5, 6, 0, 7); x.fill(); } line(l, 25, false, INK, 36); }); }
      else if (it.k === "day") { if (y + lh(25) * 4 > BOT) np(); y += 8; para(it.t, 25, true, BLUE); }
      else if (it.k === "lab") { para(it.l + ":", 23, true, MUTE, 0); para(it.t, 25, false, INK, 0); }
      else para(it.t, 25, false, INK);
    });
  });
  if (y + 340 > BOT) np();
  y += 30; x.save(); x.setLineDash([10, 8]); x.strokeStyle = BLUE; x.lineWidth = 2; x.strokeRect(M, y, PW - 2 * M, 300); x.restore();
  font(26, true); x.fillStyle = BLUE; x.fillText("شیخ کی ہدایات:", PW - M - 24, y + lh(26) * .7);
  pages.forEach((pg, i) => { const cx = pg.getContext("2d"); cx.direction = "rtl"; cx.textAlign = "center"; cx.font = `400 20px ${F}`; cx.fillStyle = MUTE; cx.fillText(`صفحہ ${ud(i + 1)} از ${ud(pages.length)}${info.name ? " · " + info.name : ""}`, PW / 2, PH - 60); cx.fillStyle = LINE; cx.fillRect(M, PH - 110, PW - 2 * M, 2); });
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ unit: "pt", format: "a4", compress: true });
  pages.forEach((cv, i) => { if (i) pdf.addPage(); pdf.addImage(cv.toDataURL("image/jpeg", .9), "JPEG", 0, 0, 595.28, 841.89); });
  return pdf.output("blob");
}
