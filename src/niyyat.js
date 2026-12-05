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

// The sifat (quality) each sabaq is to develop, shown above the muhasaba.
// Lataif 1-7, Ahadiyat, Mashrab-e-Qalb, Aqrabiyat, Muhabbat, Qaus, Zahir, Batin and the Haqaiq of love follow
// "35 Lessons of the Naqshbandi Mujaddidi Tariqah" and the Urdu lesson books; the rest are drawn from the meaning of the muraqaba.
// A Shaikh's own sifat (Settings) always takes their place.
export const SIFAT = [
  ["غفلت، دنیا کی محبت اور شہوت سے بچنا؛ اللہ کی محبت اور سنت کی پیروی کا شوق", "Ghaflat, dunya ki mohabbat aur shehwat se bachna; Allah ki mohabbat aur Sunnat ki pairwi ka shauq"],
  ["غصے کے بجائے صبر، حلم اور نرمی", "Ghusse ke bajaye sabr, hilm aur narmi"],
  ["حرص و لالچ کے بجائے قناعت، اور اللہ کی راہ میں خرچ کرنا", "Hirs o laalach ke bajaye qana'at, aur Allah ki raah mein kharch karna"],
  ["حسد اور بخل سے بیزاری؛ دوسروں کی خیر پر خوش ہونا", "Hasad aur bukhl se bezaari; doosron ki khair par khush hona"],
  ["فخر و تکبر کے بجائے تواضع اور عاجزی", "Fakhr o takabbur ke bajaye tawazo aur aajizi"],
  ["نفس کی سرکشی اور انانیت کے بجائے نفس کی مخالفت اور عاجزی", "Nafs ki sarkashi aur anaaniyat ke bajaye nafs ki mukhalifat aur aajizi"],
  ["جسم کا ہر عضو اللہ کی یاد میں؛ ہر عضو کو گناہ سے بچانا", "Jism ka har uzw Allah ki yaad mein; har uzw ko gunah se bachana"],
  ["دل سے غیر اللہ کی نفی؛ صرف اللہ کی رضا، محبت اور معرفت مقصود", "Dil se ghair-Allah ki nafi; sirf Allah ki raza, mohabbat aur ma'rifat maqsood"],
  ["زبان کی حفاظت؛ غیبت، جھوٹ اور فضول گوئی سے بچنا", "Zubaan ki hifazat; ghibat, jhoot aur fuzool-goi se bachna"],
  ["خیالات کی کثرت کے بجائے یکسوئی؛ دل کی توجہ صرف اللہ کی طرف", "Khayalaat ki kasrat ke bajaye yaksoi; dil ki tawajjuh sirf Allah ki taraf"],
  ["ہر کام کو اللہ کی طرف سے دیکھنا اور تقدیر پر راضی رہنا", "Har kaam ko Allah ki taraf se dekhna aur taqdeer par raazi rehna"],
  ["اللہ کی صفات (حیات، علم، قدرت) کا استحضار اور اسی پر توکل", "Allah ki sifaat (hayaat, ilm, qudrat) ka istehzaar aur usi par tawakkul"],
  ["ہر حال میں اللہ کی حضوری کا دھیان", "Har haal mein Allah ki huzoori ka dhyaan"],
  ["اللہ کو ہر نقص اور مثال سے پاک ماننا (تنزیہ)", "Allah ko har naqs aur misaal se paak maanna (tanzeeh)"],
  ["تمام اچھی صفات کو اتباعِ سنت میں جمع کرنا", "Tamaam achhi sifaat ko ittiba-e-Sunnat mein jama karna"],
  ["اللہ ہر لمحہ ساتھ ہے؛ حیا، اور تنہائی میں بھی گناہ سے بچنا", "Allah har lamha saath hai; haya, aur tanhaai mein bhi gunah se bachna"],
  ["اللہ کی قربت کا استحضار؛ دنیاوی خیالات سے کٹ کر اسی میں محو رہنا", "Allah ki qurbat ka istehzaar; dunyawi khayalaat se kat kar usi mein mehw rehna"],
  ["اللہ کی محبت کو ہر محبت پر غالب رکھنا", "Allah ki mohabbat ko har mohabbat par ghaalib rakhna"],
  ["اللہ کی محبت میں اضافہ؛ اس کی رضا کو اپنی خواہش پر ترجیح", "Allah ki mohabbat mein izafa; uski raza ko apni khwahish par tarjeeh"],
  ["صبر و شکر اور یقین؛ حرص، تکبر اور حسد کا ازالہ؛ «میں» کا مٹنا", "Sabr o shukr aur yaqeen; hirs, takabbur aur hasad ka izaala; \"main\" ka mitna"],
  ["ہر چیز میں اللہ کی قدرت دیکھنا اور دل کو مخلوق سے بے تعلق رکھنا", "Har cheez mein Allah ki qudrat dekhna aur dil ko makhlooq se be-ta'alluq rakhna"],
  ["بشری تقاضوں (کھانا، نیند، غصہ) میں اعتدال؛ فرشتوں جیسی پاکیزگی", "Bashari taqazon (khana, neend, ghussa) mein e'tidaal; farishton jaisi paakeezgi"],
  ["اتباعِ سنت میں کمال؛ ظاہر و باطن میں شریعت کی پابندی", "Ittiba-e-Sunnat mein kamaal; zaahir o baatin mein Shariat ki paabandi"],
  ["دین کی دعوت اور خیر خواہی کا جذبہ؛ کامل اتباع", "Deen ki da'wat aur khair-khwahi ka jazba; kaamil ittiba"],
  ["عزیمت پر عمل؛ مشکلات میں ثابت قدمی", "Azeemat par amal; mushkilaat mein saabit-qadmi"],
  ["ہر حال میں کامل توجہ الی اللہ", "Har haal mein kaamil tawajjuh ilallah"],
  ["تلاوت میں حضوری، تدبر اور عمل", "Tilawat mein huzoori, tadabbur aur amal"],
  ["نماز میں خشوع و خضوع", "Namaz mein khushu o khuzu"],
  ["عبادت میں اخلاص؛ صرف اللہ کی بندگی", "Ibadat mein ikhlaas; sirf Allah ki bandagi"],
  ["اللہ سے دوستی (خلّت) اور اس کی صفات سے محبت", "Allah se dosti (khullat) aur uski sifaat se mohabbat"],
  ["خالص محبتِ الٰہی", "Khaalis mohabbat-e-ilaahi"],
  ["رسول اللہ ﷺ کی گہری محبت", "Rasoolullah ﷺ ki gehri mohabbat"],
  ["آپ ﷺ کی ذاتِ مبارکہ سے محبت", "Aap ﷺ ki zaat-e-mubaraka se mohabbat"],
  ["خالص محبت جس میں کوئی غرض نہ ہو", "Khaalis mohabbat jis mein koi gharaz na ho"],
  ["انتہائی عاجزی اور فنائیت", "Intihaai aajizi aur fanaaiyat"],
];
export const defSifat = (i, l) => (SIFAT[i] || [])[l === "ur" ? 0 : 1] || "";
