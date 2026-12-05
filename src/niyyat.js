// Niyyat of each sabaq: ur = Urdu (shown in Urdu mode and spoken),
// ro = Roman Urdu (shown in English mode), hi = Devanagari for phones with only a Hindi voice.
// A Shaikh can replace any of these from Settings; his text then takes their place.
import { SPOKEN } from "./data.js";

const L1 = [["لطیفۂ قلب", "lateefa-e-qalb", "लतीफ़ा-ए-क़ल्ब"], ["لطیفۂ روح", "lateefa-e-rooh", "लतीफ़ा-ए-रूह"], ["لطیفۂ سِر", "lateefa-e-sirr", "लतीफ़ा-ए-सिर्र"], ["لطیفۂ خفی", "lateefa-e-khafi", "लतीफ़ा-ए-ख़फ़ी"], ["لطیفۂ اخفیٰ", "lateefa-e-akhfa", "लतीफ़ा-ए-अख़फ़ा"], ["لطیفۂ نفس", "lateefa-e-nafs", "लतीफ़ा-ए-नफ़्स"]];
const lataif = L1.map(([u, r, h]) => ({
  ur: `اللہ کی رحمت آ رہی ہے، میرے ${u} میں سما رہی ہے، میرے ${u} سے گناہوں کی ظلمت دور ہو رہی ہے، اور میرا ${u} کہہ رہا ہے اللہ اللہ اللہ…`,
  ro: `Allah ki rehmat aa rahi hai, mere ${r} mein sama rahi hai, mere ${r} se gunahon ki zulmat door ho rahi hai, aur mera ${r} keh raha hai Allah, Allah, Allah…`,
  hi: `अल्लाह की रहमत आ रही है, मेरे ${h} में समा रही है, मेरे ${h} से गुनाहों की ज़ुल्मत दूर हो रही है, और मेरा ${h} कह रहा है अल्लाह, अल्लाह, अल्लाह`,
}));
const sultan = {
  ur: "اللہ کی رحمت آ رہی ہے، میرے سارے جسم کے ہر ہر بال میں سما رہی ہے، میرے سارے جسم سے گناہوں کی ظلمت دور ہو رہی ہے، اور میرے جسم کا ہر ہر بال کہہ رہا ہے اللہ اللہ اللہ…",
  ro: "Allah ki rehmat aa rahi hai, mere saare jism ke har har baal mein sama rahi hai, mere saare jism se gunahon ki zulmat door ho rahi hai, aur mere jism ka har har baal keh raha hai Allah, Allah, Allah…",
  hi: "अल्लाह की रहमत आ रही है, मेरे सारे जिस्म के हर हर बाल में समा रही है, मेरे सारे जिस्म से गुनाहों की ज़ुल्मत दूर हो रही है, और मेरे जिस्म का हर हर बाल कह रहा है अल्लाह, अल्लाह, अल्लाह",
};
const zikr = (ur, ro) => ({ ur: `${ur} ذکر کا سبق ہے؛ اس کا طریقہ اپنے شیخ سے معلوم کریں۔`, ro: `${ro} is a lesson of zikr; learn its method from your Shaikh.`, zikr: true });

// muraqabat 10–35: "Us zaat-e-be-misl se, jo …, peeran-e-kibaar ke waaste se mere … par faiz aa raha hai."
const zat = (urMid, urTo, roMid, roTo) => ({
  ur: `اس ذاتِ بے مثل سے، جو ${urMid}، پیرانِ کبار کے واسطے سے ${urTo} پر فیض آ رہا ہے۔`,
  ro: `Us zaat-e-be-misl se, jo ${roMid}, peeran-e-kibaar ke waaste se ${roTo} par faiz aa raha hai.`,
});
const HW = ["میری ہیئتِ وحدانی", "meri hai'at-e-wahdaani"];
const mashrab = (urL, roL, urVia, roVia) => ({
  ur: `یا اللہ! جو فیض تو نے آنحضرت ﷺ کے ${urL} سے ${urVia} کے ${urL} میں القا فرمایا، پیرانِ کبار کے طفیل وہی فیض میرے ${urL} میں القا فرما۔`,
  ro: `Ya Allah! Jo faiz Tu ne Aan-Hazrat ﷺ ke ${roL} se ${roVia} ke ${roL} mein ilqa farmaya, peeran-e-kibaar ke tufail wohi faiz mere ${roL} mein ilqa farma.`,
});

export const NIY = [
  ...lataif.slice(0, 6),
  sultan,
  zikr("نفی اثبات", "Nafi Isbaat"),
  zikr("تہلیلِ لسانی", "Tahleel-e-Lisani"),
  { ur: "اس ذاتِ بے مثل سے، جو تمام صفات و کمالات کی جامع ہے، تمام عیوب و نقائص سے پاک ہے اور بے مثل ہے، پیرانِ کبار کے واسطے سے میرے لطیفۂ قلب پر فیض آ رہا ہے۔",
    ro: "Us zaat-e-be-misl se, jo tamam sifaat o kamaalaat ki jaame hai, tamam uyoob o naqaais se paak hai aur be-misl hai, peeran-e-kibaar ke waaste se mere lateefa-e-qalb par faiz aa raha hai." },
  mashrab("لطیفۂ قلب", "lateefa-e-qalb", "حضرت آدم علیہ السلام", "Hazrat Adam alaihis-salaam"),
  mashrab("لطیفۂ روح", "lateefa-e-rooh", "حضرت نوح اور حضرت ابراہیم علیہما السلام", "Hazrat Nooh aur Hazrat Ibrahim alaihimas-salaam"),
  mashrab("لطیفۂ سِر", "lateefa-e-sirr", "حضرت موسیٰ علیہ السلام", "Hazrat Musa alaihis-salaam"),
  mashrab("لطیفۂ خفی", "lateefa-e-khafi", "حضرت عیسیٰ علیہ السلام", "Hazrat Isa alaihis-salaam"),
  { ur: "یا اللہ! جو فیض تو نے آنحضرت ﷺ کے لطیفۂ اخفیٰ میں القا فرمایا، پیرانِ کبار کے طفیل وہی فیض میرے لطیفۂ اخفیٰ میں القا فرما۔",
    ro: "Ya Allah! Jo faiz Tu ne Aan-Hazrat ﷺ ke lateefa-e-akhfa mein ilqa farmaya, peeran-e-kibaar ke tufail wohi faiz mere lateefa-e-akhfa mein ilqa farma." },
  zat("میرے ساتھ ہے اور تمام ممکنات بلکہ ہر ذرّے کے ساتھ اپنی بے کیف معیت سے ہے، جو آیت «وَهُوَ مَعَكُمْ أَيْنَ مَا كُنتُمْ» کا مفہوم ہے", "میرے لطائفِ خمسۂ عالمِ امر",
      "mere saath hai aur tamam mumkinaat balke har zarre ke saath apni be-kaif ma'iyyat se hai, jo aayat \"wa huwa ma'akum aynama kuntum\" ka mafhoom hai", "mere lataif-e-khamsa-e-aalam-e-amr"),
  zat("مجھ سے میری شہ رگ سے بھی زیادہ قریب ہے، جو آیت «نَحْنُ أَقْرَبُ إِلَيْهِ مِنْ حَبْلِ الْوَرِيدِ» کا مفہوم ہے", "میرے لطیفۂ نفس اور لطائفِ خمسہ",
      "mujh se meri shah-rag se bhi zyada qareeb hai, jo aayat \"nahnu aqrabu ilaihi min hablil wareed\" ka mafhoom hai", "mere lateefa-e-nafs aur lataif-e-khamsa"),
  ...[["دائرۂ ثانیہ", "daira-e-saniya"], ["دائرۂ ثالثہ", "daira-e-salisa"], ["قوس", "qaus"]].map(([u, r]) =>
    zat(`مجھ سے محبت رکھتی ہے اور میں اس سے محبت رکھتا ہوں، جو آیت «يُحِبُّهُمْ وَيُحِبُّونَهُ» کا مفہوم اور ${u} کا منشا ہے`, "میرے لطیفۂ نفس",
        `mujh se mohabbat rakhti hai aur main us se mohabbat rakhta hoon, jo aayat "yuhibbuhum wa yuhibboonahu" ka mafhoom aur ${r} ka mansha hai`, "mere lateefa-e-nafs")),
  zat("اسمِ «الظاہر» سے موسوم ہے", "میرے لطائف", "ism \"Az-Zaahir\" se mausoom hai", "mere lataif"),
  zat("اسمِ «الباطن» سے موسوم ہے", "میرے تین عناصر، یعنی پانی، ہوا اور آگ،", "ism \"Al-Baatin\" se mausoom hai", "mere teen anaasir, yaani paani, hawa aur aag,"),
  zat("کمالاتِ نبوت کا منشا ہے", "میرے عنصرِ خاک", "kamaalaat-e-nubuwwat ka mansha hai", "mere unsur-e-khaak"),
  zat("کمالاتِ رسالت کا منشا ہے", HW[0], "kamaalaat-e-risaalat ka mansha hai", HW[1]),
  zat("انبیائے اولوالعزم علیہم السلام کے کمالات کا منشا ہے", HW[0], "ambiya-e-ulul-azm alaihimus-salaam ke kamaalaat ka mansha hai", HW[1]),
  zat("تمام ممکنات کی مسجود ہے اور حقیقتِ کعبۂ ربانی کا منشا ہے", HW[0], "tamam mumkinaat ki masjood hai aur haqeeqat-e-Ka'ba-e-Rabbani ka mansha hai", HW[1]),
  zat("وسعتِ بے چون کا منشا اور حقیقتِ قرآنِ مجید کا منشا ہے", HW[0], "wus'at-e-be-choon ka mansha aur haqeeqat-e-Quran-e-Majeed ka mansha hai", HW[1]),
  zat("حقیقتِ صلوٰۃ کا منشا ہے", HW[0], "haqeeqat-e-Salaat ka mansha hai", HW[1]),
  zat("معبودیتِ صرفہ کا منشا ہے", HW[0], "ma'boodiyat-e-sirfa ka mansha hai", HW[1]),
  zat("اپنی صفات کی محب ہے اور حقیقتِ ابراہیمی علیہ السلام کا منشا ہے", HW[0], "apni sifaat ki muhib hai aur haqeeqat-e-Ibrahimi alaihis-salaam ka mansha hai", HW[1]),
  zat("اپنی ذات کی محب ہے اور حقیقتِ موسوی علیہ السلام کا منشا ہے", HW[0], "apni zaat ki muhib hai aur haqeeqat-e-Musawi alaihis-salaam ka mansha hai", HW[1]),
  zat("اپنی ذات کی محب بھی ہے اور محبوب بھی، اور حقیقتِ محمدی ﷺ کا منشا ہے", HW[0], "apni zaat ki muhib bhi hai aur mehboob bhi, aur haqeeqat-e-Muhammadi ﷺ ka mansha hai", HW[1]),
  zat("اپنی ذات کی محبوب ہے اور حقیقتِ احمدی کا منشا ہے", HW[0], "apni zaat ki mehboob hai aur haqeeqat-e-Ahmadi ka mansha hai", HW[1]),
  zat("حبِ صرف کا منشا ہے", HW[0], "hubb-e-sirf ka mansha hai", HW[1]),
  zat("لاتعین کا منشا ہے", HW[0], "la-ta'ayyun ka mansha hai", HW[1]),
];

// words a speech engine reads more reliably
export const speakable = s => String(s || "").replace(/ﷺ/g, " صلی اللہ علیہ وسلم ").replace(/[«»"…]/g, " ").replace(/\s+/g, " ").trim();
export const hiFallback = i => NIY[i]?.hi || `अब मुराक़बा ${SPOKEN[i][1]} की नीयत करें`;
