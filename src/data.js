// Fixed lists, translations and small helpers shared by every screen.

export const S = [["Latifa-e-Qalb","لطیفۂ قلب"],["Latifa-e-Rooh","لطیفۂ روح"],["Latifa-e-Sirr","لطیفۂ سِر"],["Latifa-e-Khafi","لطیفۂ خفی"],["Latifa-e-Akhfa","لطیفۂ اخفیٰ"],["Latifa-e-Nafs","لطیفۂ نفس"],["Sultan-ul-Azkar","سلطان الاذکار"],["Nafi Isbaat","نفی اثبات"],["Tahleel-e-Lisani","تہلیلِ لسانی"],["Muraqaba-e-Ahadiyat","مراقبۂ احدیت"],["Mashrab: Qalb","مراقبۂ مشربِ قلب"],["Mashrab: Rooh","مراقبۂ مشربِ روح"],["Mashrab: Sirr","مراقبۂ مشربِ سِر"],["Mashrab: Khafi","مراقبۂ مشربِ خفی"],["Mashrab: Akhfa","مراقبۂ مشربِ اخفیٰ"],["Ma'iyyat","مراقبۂ معیت"],["Aqrabiyat (Daira-e-Ula)","مراقبۂ اقربیت (دائرۂ اولیٰ)"],["Muhabbat (Daira-e-Saniya)","مراقبۂ محبت (دائرۂ ثانیہ)"],["Muhabbat (Daira-e-Salisa)","مراقبۂ محبت (دائرۂ ثالثہ)"],["Muhabbat (Qaus)","مراقبۂ محبت (قوس)"],["Ism-uz-Zahir","مراقبۂ اسم الظاہر"],["Ism-ul-Batin","مراقبۂ اسم الباطن"],["Kamalat-e-Nubuwwat","کمالاتِ نبوت"],["Kamalat-e-Risalat","کمالاتِ رسالت"],["Kamalat-e-Ulul-Azm","کمالاتِ اولوالعزم"],["Haqiqat-e-Ka'ba","حقیقتِ کعبہ"],["Haqiqat-e-Quran","حقیقتِ قرآن"],["Haqiqat-e-Salat","حقیقتِ صلوٰۃ"],["Ma'budiyat-e-Sirfa","معبودیتِ صرفہ"],["Haqiqat-e-Ibrahimi","حقیقتِ ابراہیمی"],["Haqiqat-e-Musawi","حقیقتِ موسوی"],["Haqiqat-e-Muhammadi","حقیقتِ محمدی"],["Haqiqat-e-Ahmadi","حقیقتِ احمدی"],["Hubb-e-Sirf","حبِ صرف"],["La Ta'ayyun","لاتعین"]];
export const NZ = [["fajr","Fajr","فجر"],["zuhr","Zuhr","ظہر"],["asr","Asr","عصر"],["maghrib","Maghrib","مغرب"],["isha","Isha","عشاء"]];
// key, en, ur, tasbeeh target key (null = plain tick)
export const CK = [["mAzkar","Morning azkaar","صبح کے اذکار",null],["eAzkar","Evening azkaar","شام کے اذکار",null],["mDurood","Morning durood","صبح درود شریف","dur"],["eDurood","Evening durood","شام درود شریف","dur"],["mIstighfar","Morning istighfar","صبح استغفار","ist"],["eIstighfar","Evening istighfar","شام استغفار","ist"],["yaseen","Surah Yaseen","سورۂ یٰسین",null],["mulk","Surah Mulk","سورۂ ملک",null],["waqiah","Surah Waqiah","سورۂ واقعہ",null],["kahf","Surah Kahf (Jumu'ah)","سورۂ کہف (جمعہ)",null]];
export const DAYS = [["Sun","اتوار"],["Mon","پیر"],["Tue","منگل"],["Wed","بدھ"],["Thu","جمعرات"],["Fri","جمعہ"],["Sat","ہفتہ"]];
export const MON = [["January","جنوری"],["February","فروری"],["March","مارچ"],["April","اپریل"],["May","مئی"],["June","جون"],["July","جولائی"],["August","اگست"],["September","ستمبر"],["October","اکتوبر"],["November","نومبر"],["December","دسمبر"]];

export const T = {
  app:["Naqshbandiya Sulook Diary","نقشبندیہ سلوک ڈائری"], appShort:["Sulook Diary","سلوک ڈائری"],
  signIn:["Sign in with Google","گوگل سے داخل ہوں"], signOut:["Sign out","لاگ آؤٹ"], signInNote:["Your diary is private. Only you and your own Shaikh can read it.","آپ کی ڈائری نجی ہے۔ اسے صرف آپ اور آپ کے شیخ پڑھ سکتے ہیں۔"],
  demo:["Try without an account","اکاؤنٹ کے بغیر آزمائیں"], demoSaalik:["Demo: saalik","نمونہ: سالک"], demoShaikh:["Demo: Shaikh","نمونہ: شیخ"],
  tToday:["Today","آج"], tTimer:["Muraqaba","مراقبہ"], tReport:["Reports","رپورٹ"], tAhwaal:["Ahwaal","احوال"], tProfile:["Profile","پروفائل"],
  tSaaliks:["Saaliks","سالکین"], tSettings:["Settings","ترتیبات"],
  start:["Start","شروع کریں"], pause:["Pause","وقفہ"], resume:["Resume","جاری رکھیں"], stop:["End session","ختم کریں"],
  quiet:["Settle for 10 seconds before the first sabaq","پہلے سبق سے پہلے ۱۰ سیکنڈ خاموشی"], settling:["Settle the heart…","دل کو متوجہ کریں…"],
  screenNote:["The screen stays on while the timer runs. If the phone locks, the bell still rings from a notification.","ٹائمر کے دوران اسکرین روشن رہے گی۔ فون لاک ہو جائے تو بھی اطلاع کے ذریعے گھنٹی بجے گی۔"],
  planH:["Asbaaq for this sitting","اس نشست کے اسباق"], planHint:["Each sabaq runs in turn. When one ends, the bell rings and its name is announced.","ہر سبق باری باری چلے گا۔ سبق ختم ہونے پر گھنٹی بجے گی اور اس کا نام سنایا جائے گا۔"],
  shaikhPlan:["Use Shaikh's plan","شیخ کا ترتیب دیا ہوا"], addSabaq:["+ Add sabaq","+ سبق شامل کریں"], testVoice:["Test bell and voice","گھنٹی اور آواز آزمائیں"],
  min:["min","منٹ"], total:["Total","کل"], ready:["Ready","تیار"], paused:["Paused","وقفہ"], of:["of","از"], done:["Session complete","مراقبہ مکمل ہوا"],
  namazH:["Namaz","نماز"], j:["Jamaat","باجماعت"], a:["Alone","انفرادی"], q:["Qaza","قضا"],
  azkarH:["Azkaar and surahs","اذکار و سورتیں"], extraH:["From your Shaikh","شیخ کی طرف سے"], tapCount:["Tap to count","گننے کے لیے دبائیں"],
  quranH:["Quran tilawat","تلاوتِ قرآن"], quranDone:["Recited Quran today","آج تلاوت کی"], quranAmt:["How much (e.g. 1 para, 2 ruku, 10 pages)","کتنی (مثلاً ایک پارہ، دو رکوع، دس صفحات)"],
  murH:["Muraqaba","مراقبہ"], murHint:["Sittings from the timer are added here. You can also add or correct them.","ٹائمر کے مراقبے یہاں خود درج ہوتے ہیں۔ آپ خود بھی درج یا درست کر سکتے ہیں۔"], addRow:["+ Add","+ شامل کریں"],
  kaiH:["Kaifiyat","کیفیات"], kaiPh:["What did you feel or notice during muraqaba and the day?","مراقبہ اور دن بھر میں کیا کیفیات محسوس ہوئیں؟"],
  muhH:["Muhasaba","محاسبہ"], muhPh:["Where did you fall short of this sifat today?","آج اس صفت کے خلاف کہاں کوتاہی ہوئی؟"],
  sifatOf:["Sifat for","صفت برائے"], noSifat:["Your Shaikh has not written this sifat yet.","شیخ نے ابھی یہ صفت درج نہیں کی۔"],
  saved:["Saved","محفوظ"], saving:["Saving…","محفوظ ہو رہا ہے…"], offline:["Saved on phone; will sync when online","فون پر محفوظ؛ انٹرنیٹ ملنے پر بھیج دیا جائے گا"],
  shaikhNote:["Shaikh's note","شیخ کی ہدایت"], notice:["Message from Shaikh","شیخ کا پیغام"],
  p1w:["1 week","ایک ہفتہ"], p2w:["2 weeks","دو ہفتے"], p1m:["1 month","ایک مہینہ"],
  kNamaz:["namaz with jamaat","نمازیں باجماعت"], kQaza:["qaza","قضا"], kAzkar:["azkaar done","اذکار مکمل"], kMur:["hours muraqaba","گھنٹے مراقبہ"], kQuran:["days of tilawat","دن تلاوت"],
  pdf:["PDF for Shaikh","شیخ کے لیے پی ڈی ایف"], making:["Making PDF…","پی ڈی ایف بن رہی ہے…"], pdfOk:["PDF ready","پی ڈی ایف تیار"], pdfErr:["Could not make the PDF.","پی ڈی ایف نہیں بن سکی۔"],
  ahwaalH:["Letter of ahwaal","احوال نامہ"], ahwaalHint:["Write your state, difficulties and questions for your Shaikh.","اپنے حالات، مشکلات اور سوالات شیخ کے لیے لکھیں۔"],
  attach:["Attach summary of the last 2 weeks","پچھلے دو ہفتوں کا خلاصہ ساتھ بھیجیں"], send:["Send to Shaikh","شیخ کو بھیجیں"], sent:["Sent","بھیج دیا"],
  reply:["Shaikh's reply","شیخ کا جواب"], noReply:["Awaiting reply","جواب کا انتظار"], noLetters:["No letters yet.","ابھی کوئی خط نہیں۔"], needShaikh:["Link your Shaikh in Profile first.","پہلے پروفائل میں اپنے شیخ سے منسلک ہوں۔"],
  taarufH:["Ta'aruf","تعارف"], name:["Name","نام"], age:["Age","عمر"], city:["City","شہر"], work:["Work / occupation","پیشہ"], family:["Family (married, children)","خاندان (شادی، بچے)"],
  baitDate:["Date of bai'at","تاریخِ بیعت"], prevSilsila:["Previous silsila or teacher (if any)","سابقہ سلسلہ یا استاد (اگر ہو)"], health:["Health notes","صحت کے بارے میں"], about:["Anything else the Shaikh should know","شیخ کے لیے مزید کوئی بات"],
  shaikhH:["Your Shaikh","آپ کے شیخ"], code:["Shaikh's code","شیخ کا کوڈ"], link:["Link","منسلک کریں"], linked:["Linked to","منسلک"], badCode:["No Shaikh found with this code.","اس کوڈ کا کوئی شیخ نہیں ملا۔"], unlink:["Unlink","علیحدہ کریں"],
  curSabaq:["Current sabaq","موجودہ سبق"], givenBy:["Given by your Shaikh","شیخ کا دیا ہوا"],
  langH:["Language and voice","زبان اور آواز"], lang:["App language","ایپ کی زبان"], annLang:["Announcement language","اعلان کی زبان"], both:["Urdu and English","اردو اور انگریزی"],
  remH:["Reminders","یاد دہانیاں"], remM:["Morning azkaar","صبح کے اذکار"], remE:["Evening azkaar","شام کے اذکار"], remK:["Surah Kahf on Friday","جمعہ کو سورۂ کہف"], remSave:["Save reminders","یاد دہانیاں محفوظ کریں"], remOk:["Reminders set","یاد دہانیاں لگ گئیں"],
  alarmPerm:["Allow exact alarms","درست وقت کی گھنٹی کی اجازت"], alarmHint:["Needed so the bell rings on time when the phone is locked.","تاکہ فون لاک ہونے پر بھی گھنٹی وقت پر بجے۔"],
  mySifatH:["Sifat for each sabaq","ہر سبق کی صفت"], mySifatHint:["Until you link a Shaikh, you can write the sifat yourself.","شیخ سے منسلک ہونے تک آپ خود صفت لکھ سکتے ہیں۔"],
  // Shaikh
  attention:["Needs attention","توجہ طلب"], lastEntry:["Last entry","آخری اندراج"], never:["never","کبھی نہیں"], daysAgo:["days ago","دن پہلے"], today:["today","آج"],
  newAhwaal:["new ahwaal","نیا احوال"], onSabaq:["on this sabaq","اس سبق پر"], noSaaliks:["No saaliks yet. Share your code with them:","ابھی کوئی سالک نہیں۔ اپنا کوڈ انہیں دیں:"],
  sTaaruf:["Ta'aruf","تعارف"], sAhwaal:["Ahwaal","احوال"], sKai:["Kaifiyat","کیفیات"], sReport:["Report","رپورٹ"], sGuide:["Guidance","رہنمائی"],
  writeReply:["Write your reply","جواب لکھیں"], sendReply:["Send reply","جواب بھیجیں"], comment:["Note for the saalik","سالک کے لیے ہدایت"], saveNote:["Save note","ہدایت محفوظ کریں"],
  giveSabaq:["Give sabaq","سبق دیں"], sabaqNote:["Instructions with this sabaq","اس سبق کے ساتھ ہدایات"], history:["Asbaaq given","دیے گئے اسباق"],
  mamH:["Ma'mulat counts","معمولات کی تعداد"], durCount:["Durood (each time)","درود (ہر بار)"], istCount:["Istighfar (each time)","استغفار (ہر بار)"], extraItems:["Extra daily items","اضافی روزانہ معمولات"], addItem:["+ Add item","+ معمول شامل کریں"], saveGuide:["Save guidance","رہنمائی محفوظ کریں"],
  planForSaalik:["Muraqaba plan for this saalik","اس سالک کے لیے مراقبہ کی ترتیب"],
  myCode:["Your code for saaliks","سالکین کے لیے آپ کا کوڈ"], newCode:["Make a new code","نیا کوڈ بنائیں"], codeHint:["Saaliks enter this code in their Profile to link to you.","سالکین یہ کوڈ اپنے پروفائل میں درج کر کے آپ سے منسلک ہوں گے۔"],
  noticeH:["Message to all saaliks","تمام سالکین کے لیے پیغام"], saveNotice:["Send message","پیغام بھیجیں"], sifatH:["Sifat for each sabaq","ہر سبق کی صفت"], sifatHint:["Every saalik sees the sifat of their current sabaq above their muhasaba.","ہر سالک اپنے موجودہ سبق کی صفت محاسبہ کے اوپر دیکھے گا۔"], saveSifat:["Save sifat","صفات محفوظ کریں"],
  shaikhName:["Your name as saaliks will see it","آپ کا نام جو سالکین دیکھیں گے"], back:["Back","واپس"], none:["—","—"],
  noVoice:["Urdu voice is not installed on this phone; English is used.","اس فون پر اردو آواز موجود نہیں؛ انگریزی استعمال ہوگی۔"], testing:["Playing…","چل رہا ہے…"],
  privacy:["Your entries are seen only by you and your own Shaikh.","آپ کے اندراجات صرف آپ اور آپ کے شیخ دیکھ سکتے ہیں۔"],
};

export const dk = d => d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
export const pd = s => { const [y,m,d] = s.split("-").map(Number); return new Date(y,m-1,d); };
export const addD = (s,n) => { const d = pd(s); d.setDate(d.getDate()+n); return dk(d); };
export const today = () => dk(new Date());
export const ud = v => String(v).replace(/\d/g, d => "۰۱۲۳۴۵۶۷۸۹"[d]).replace(/\./g, "٫");
export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export const blankDay = () => ({ n:{}, c:{}, cnt:{}, q:{done:false, amt:""}, mur:[], kai:"", muh:"" });
export const normDay = d => ({ ...blankDay(), ...(d||{}), n:{...(d?.n||{})}, c:{...(d?.c||{})}, cnt:{...(d?.cnt||{})}, q:{done:false, amt:"", ...(d?.q||{})}, mur:[...(d?.mur||[])] });
export const dayHas = d => !!d && (Object.values(d.n||{}).some(Boolean) || Object.values(d.c||{}).some(Boolean) || d.q?.done || (d.mur||[]).length || d.kai || d.muh);
export const hijri = (s, l) => { try { return new Intl.DateTimeFormat(l==="ur"?"ur-PK-u-ca-islamic-umalqura":"en-u-ca-islamic-umalqura",{day:"numeric",month:"long",year:"numeric"}).format(pd(s)); } catch(e){ return ""; } };
