// Fixed lists, translations and small helpers shared by every screen.

export const S = [["Latifa-e-Qalb","لطیفۂ قلب"],["Latifa-e-Rooh","لطیفۂ روح"],["Latifa-e-Sirr","لطیفۂ سِر"],["Latifa-e-Khafi","لطیفۂ خفی"],["Latifa-e-Akhfa","لطیفۂ اخفیٰ"],["Latifa-e-Nafs","لطیفۂ نفس"],["Sultan-ul-Azkar","سلطان الاذکار"],["Nafi Isbaat","نفی اثبات"],["Tahleel-e-Lisani","تہلیلِ لسانی"],["Muraqaba-e-Ahadiyat","مراقبۂ احدیت"],["Mashrab: Qalb","مراقبۂ مشربِ قلب"],["Mashrab: Rooh","مراقبۂ مشربِ روح"],["Mashrab: Sirr","مراقبۂ مشربِ سِر"],["Mashrab: Khafi","مراقبۂ مشربِ خفی"],["Mashrab: Akhfa","مراقبۂ مشربِ اخفیٰ"],["Ma'iyyat","مراقبۂ معیت"],["Aqrabiyat (Daira-e-Ula)","مراقبۂ اقربیت (دائرۂ اولیٰ)"],["Muhabbat (Daira-e-Saniya)","مراقبۂ محبت (دائرۂ ثانیہ)"],["Muhabbat (Daira-e-Salisa)","مراقبۂ محبت (دائرۂ ثالثہ)"],["Muhabbat (Qaus)","مراقبۂ محبت (قوس)"],["Ism-uz-Zahir","مراقبۂ اسم الظاہر"],["Ism-ul-Batin","مراقبۂ اسم الباطن"],["Kamalat-e-Nubuwwat","کمالاتِ نبوت"],["Kamalat-e-Risalat","کمالاتِ رسالت"],["Kamalat-e-Ulul-Azm","کمالاتِ اولوالعزم"],["Haqiqat-e-Ka'ba","حقیقتِ کعبہ"],["Haqiqat-e-Quran","حقیقتِ قرآن"],["Haqiqat-e-Salat","حقیقتِ صلوٰۃ"],["Ma'budiyat-e-Sirfa","معبودیتِ صرفہ"],["Haqiqat-e-Ibrahimi","حقیقتِ ابراہیمی"],["Haqiqat-e-Musawi","حقیقتِ موسوی"],["Haqiqat-e-Muhammadi","حقیقتِ محمدی"],["Haqiqat-e-Ahmadi","حقیقتِ احمدی"],["Hubb-e-Sirf","حبِ صرف"],["La Ta'ayyun","لاتعین"]];
export const NZ = [["fajr","Fajr","فجر"],["zuhr","Zuhr","ظہر"],["asr","Asr","عصر"],["maghrib","Maghrib","مغرب"],["isha","Isha","عشاء"]];
// key, en, ur, tasbeeh target key (null = plain tick), group: z = azkaar, t = tilawat surahs, n = nawafil
export const CK = [["mAzkar","Morning azkaar","صبح کے اذکار",null,"z"],["eAzkar","Evening azkaar","شام کے اذکار",null,"z"],["mDurood","Morning durood","صبح درود شریف","dur","z"],["eDurood","Evening durood","شام درود شریف","dur","z"],["mIstighfar","Morning istighfar","صبح استغفار","ist","z"],["eIstighfar","Evening istighfar","شام استغفار","ist","z"],
  ["yaseen","Surah Yaseen","سورۂ یٰسین",null,"t"],["mulk","Surah Mulk","سورۂ ملک",null,"t"],["waqiah","Surah Waqiah","سورۂ واقعہ",null,"t"],["kahf","Surah Kahf (Jumu'ah)","سورۂ کہف (جمعہ)",null,"t"],
  ["tahajjud","Tahajjud","تہجد",null,"n"],["ishraq","Ishraq","اشراق",null,"n"],["chasht","Chasht","چاشت",null,"n"],["awwabeen","Awwabeen","اوابین",null,"n"],["tasbeehSalat","Salat-ut-Tasbeeh","صلوٰۃ التسبیح",null,"n"]];
// spoken names for the announcement: Urdu, and Devanagari for phones that only have a Hindi voice
export const SPOKEN = [["لطیفۂ قلب","लतीफ़ा-ए-क़ल्ब"],["لطیفۂ روح","लतीफ़ा-ए-रूह"],["لطیفۂ سِر","लतीफ़ा-ए-सिर्र"],["لطیفۂ خفی","लतीफ़ा-ए-ख़फ़ी"],["لطیفۂ اخفیٰ","लतीफ़ा-ए-अख़फ़ा"],["لطیفۂ نفس","लतीफ़ा-ए-नफ़्स"],["سلطان الاذکار","सुल्तान-उल-अज़कार"],["نفی اثبات","नफ़ी इस्बात"],["تہلیلِ لسانی","तहलील-ए-लिसानी"],["احدیت","अहदियत"],["مشربِ قلب","मशरब-ए-क़ल्ब"],["مشربِ روح","मशरब-ए-रूह"],["مشربِ سِر","मशरब-ए-सिर्र"],["مشربِ خفی","मशरब-ए-ख़फ़ी"],["مشربِ اخفیٰ","मशरब-ए-अख़फ़ा"],["معیت","मइय्यत"],["اقربیت","अक़रबियत"],["محبت دائرۂ ثانیہ","मुहब्बत दायरा-ए-सानिया"],["محبت دائرۂ ثالثہ","मुहब्बत दायरा-ए-सालिसा"],["محبت قوس","मुहब्बत क़ौस"],["اسم الظاہر","इस्म-उज़-ज़ाहिर"],["اسم الباطن","इस्म-उल-बातिन"],["کمالاتِ نبوت","कमालात-ए-नुबुव्वत"],["کمالاتِ رسالت","कमालात-ए-रिसालत"],["کمالاتِ اولوالعزم","कमालात-ए-उलुल-अज़्म"],["حقیقتِ کعبہ","हक़ीक़त-ए-काबा"],["حقیقتِ قرآن","हक़ीक़त-ए-क़ुरआन"],["حقیقتِ صلوٰۃ","हक़ीक़त-ए-सलात"],["معبودیتِ صرفہ","माबूदियत-ए-सिर्फ़ा"],["حقیقتِ ابراہیمی","हक़ीक़त-ए-इब्राहीमी"],["حقیقتِ موسوی","हक़ीक़त-ए-मूसवी"],["حقیقتِ محمدی","हक़ीक़त-ए-मुहम्मदी"],["حقیقتِ احمدی","हक़ीक़त-ए-अहमदी"],["حبِ صرف","हुब्ब-ए-सिर्फ़"],["لاتعین","ला तअय्युन"]];
export const HMON = [["Muharram","محرم"],["Safar","صفر"],["Rabi al-Awwal","ربیع الاول"],["Rabi al-Thani","ربیع الثانی"],["Jumada al-Ula","جمادی الاول"],["Jumada al-Akhirah","جمادی الثانی"],["Rajab","رجب"],["Sha'ban","شعبان"],["Ramadan","رمضان"],["Shawwal","شوال"],["Dhu al-Qa'dah","ذوالقعدہ"],["Dhu al-Hijjah","ذوالحجہ"]];
export const DAYS = [["Sun","اتوار"],["Mon","پیر"],["Tue","منگل"],["Wed","بدھ"],["Thu","جمعرات"],["Fri","جمعہ"],["Sat","ہفتہ"]];
export const MON = [["January","جنوری"],["February","فروری"],["March","مارچ"],["April","اپریل"],["May","مئی"],["June","جون"],["July","جولائی"],["August","اگست"],["September","ستمبر"],["October","اکتوبر"],["November","نومبر"],["December","دسمبر"]];

export const T = {
  app:["Naqshbandiya Sulook Diary","نقشبندیہ سلوک ڈائری"], appShort:["Sulook Diary","سلوک ڈائری"],
  signIn:["Sign in with Google","گوگل سے داخل ہوں"], signOut:["Sign out","لاگ آؤٹ"], signInNote:["Your diary is private. Only you and your own Shaikh can read it.","آپ کی ڈائری نجی ہے۔ اسے صرف آپ اور آپ کے شیخ پڑھ سکتے ہیں۔"],
  demo:["Try without an account","اکاؤنٹ کے بغیر آزمائیں"], demoSaalik:["Demo: saalik","نمونہ: سالک"], demoShaikh:["Demo: Shaikh","نمونہ: شیخ"],
  tToday:["Today","آج"], tTimer:["Muraqaba","مراقبہ"], tReport:["Reports","رپورٹ"], tAhwaal:["Letters","احوال نامہ"], tProfile:["Profile","پروفائل"],
  tSaaliks:["Saaliks","سالکین"], tSettings:["Settings","ترتیبات"],
  start:["Start","شروع کریں"], pause:["Pause","وقفہ"], resume:["Resume","جاری رکھیں"], stop:["End session","ختم کریں"],
  quiet:["Settle for 10 seconds before the first sabaq","پہلے سبق سے پہلے ۱۰ سیکنڈ خاموشی"], settling:["Settle the heart…","دل کو متوجہ کریں…"],
  screenNote:["The screen stays on while the timer runs. If the phone locks, the bell still rings from a notification.","ٹائمر کے دوران اسکرین روشن رہے گی۔ فون لاک ہو جائے تو بھی اطلاع کے ذریعے گھنٹی بجے گی۔"],
  planH:["Asbaaq for this sitting","اس نشست کے اسباق"], planHint:["Each sabaq runs in turn. When one ends, the bell rings and its name is announced.","ہر سبق باری باری چلے گا۔ سبق ختم ہونے پر گھنٹی بجے گی اور اس کا نام سنایا جائے گا۔"],
  shaikhPlan:["Use Shaikh's plan","شیخ کا ترتیب دیا ہوا"], addSabaq:["+ Add sabaq","+ سبق شامل کریں"], testVoice:["Test bell and voice","گھنٹی اور آواز آزمائیں"],
  min:["min","منٹ"], total:["Total","کل"], ready:["Ready","تیار"], paused:["Paused","وقفہ"], of:["of","از"], done:["Session complete","مراقبہ مکمل ہوا"],
  namazH:["Namaz","نماز"], j:["Jamaat","باجماعت"], a:["Alone","انفرادی"], q:["Qaza","قضا"],
  azkarH:["Azkaar","اذکار"], extraH:["Azkaar from your Shaikh","شیخ کے بتائے ہوئے اذکار"], nawafilH:["Nawafil","نوافل"], surahsH:["Surahs","سورتیں"], tapCount:["Tap to count","گننے کے لیے دبائیں"],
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
  langH:["Language, voice and date","زبان، آواز اور تاریخ"], lang:["App language","ایپ کی زبان"], annLang:["Announcement voice","اعلان کی آواز"], both:["Urdu and English","اردو اور انگریزی"], annOff:["Bell only, no voice","صرف گھنٹی، آواز نہیں"],
  hijriAdj:["Hijri date adjustment (moon sighting)","ہجری تاریخ میں ردوبدل (رویتِ ہلال)"], days:["days","دن"],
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
  noticeH:["Message to all saaliks","تمام سالکین کے لیے پیغام"], saveNotice:["Send message","پیغام بھیجیں"], sifatH:["Sifat for each sabaq","ہر سبق کی صفت"], sifatHint:["Every saalik sees the sifat of their current sabaq above their muhasaba. The app already has one for each sabaq (shown faintly); write here only to change it.","ہر سالک اپنے موجودہ سبق کی صفت محاسبہ کے اوپر دیکھے گا۔ ایپ میں ہر سبق کی صفت پہلے سے موجود ہے (ہلکے رنگ میں)؛ بدلنے کے لیے ہی یہاں لکھیں۔"], saveSifat:["Save sifat and niyyat","صفت اور نیت محفوظ کریں"],
  shaikhName:["Your name as saaliks will see it","آپ کا نام جو سالکین دیکھیں گے"], back:["Back","واپس"], none:["—","—"],
  noVoice:["No Urdu voice on this phone. Install it: Settings → Text-to-speech → Speech Services by Google → Install voice data → Urdu.","اس فون پر اردو آواز موجود نہیں۔ انسٹال کریں: سیٹنگز ← ٹیکسٹ ٹو اسپیچ ← Speech Services by Google ← وائس ڈیٹا انسٹال کریں ← اردو۔"], hindiVoice:["Using the Hindi voice, which reads Urdu clearly. For a true Urdu voice, install Urdu in the phone's text-to-speech settings.","ہندی آواز استعمال ہو رہی ہے جو اردو صاف پڑھتی ہے۔ اصل اردو آواز کے لیے فون کی ٹیکسٹ ٹو اسپیچ سیٹنگز میں اردو انسٹال کریں۔"],
  countOpt:["Count (optional)","تعداد (اختیاری)"], pdfDraw:["Preparing pages…","صفحات تیار ہو رہے ہیں…"], pdfSave:["Saving…","محفوظ ہو رہی ہے…"], pdfShare:["Opening share…","شیئر کھل رہا ہے…"], pdfSaved:["Saved to Documents:","دستاویزات میں محفوظ:"], testing:["Playing…","چل رہا ہے…"],
  privacy:["Your entries are seen only by you and your own Shaikh.","آپ کے اندراجات صرف آپ اور آپ کے شیخ دیکھ سکتے ہیں۔"],
  voiceH:["Voice for the niyyat","نیت کی آواز"], voiceHint:["Listen to each Urdu voice on this phone and choose the one you like, for example a man's voice.","اس فون پر موجود ہر اردو آواز سنیں اور جو پسند ہو منتخب کریں، مثلاً مردانہ آواز۔"], voiceChoose:["Choose voice","آواز منتخب کریں"], voiceN:["Voice","آواز"], voiceNet:["needs internet","انٹرنیٹ ضروری"], listen:["Listen","سنیں"], choose:["Choose","منتخب کریں"], chosen:["Chosen","منتخب"], voiceNone:["No Urdu voice is installed on this phone yet.","اس فون پر ابھی کوئی اردو آواز موجود نہیں۔"],
  niyyatOf:["Niyyat:","نیت:"], niyH:["Niyyat","نیت"], niyUr:["Niyyat in Urdu","نیت اردو میں"], niyRo:["Niyyat in Roman Urdu","نیت رومن اردو میں"], sifatNiyH:["Sifat and niyyat for each sabaq","ہر سبق کی صفت اور نیت"], sifatNiyHint:["The app already has a niyyat for every sabaq. Write here only to change it; leave empty to keep the app's text.","ایپ میں ہر سبق کی نیت پہلے سے موجود ہے۔ صرف بدلنے کے لیے یہاں لکھیں؛ خالی چھوڑیں تو ایپ کا متن رہے گا۔"],
  privacyH:["Privacy","رازداری"], textSize:["Text size","تحریر کا سائز"], sizeN:["Normal","عام"], sizeL:["Large","بڑا"], sizeXL:["Extra large","بہت بڑا"],
  delAcc:["Delete my account","اکاؤنٹ حذف کریں"], delWarn:["This permanently deletes your diary, letters, guidance and profile. It cannot be undone.","یہ آپ کی ڈائری، خطوط، رہنمائی اور پروفائل ہمیشہ کے لیے مٹا دے گا۔ واپسی ممکن نہیں۔"], delWord:["DELETE","حذف"], typeWord:["To confirm, type","تصدیق کے لیے لکھیں"], cancel:["Cancel","منسوخ"], deleting:["Deleting…","حذف ہو رہا ہے…"],
  step:["Step","مرحلہ"], later:["Later","بعد میں"], next:["Next","آگے"], finish:["Finish","مکمل"],
  setup1:["Welcome — your ta'aruf","خوش آمدید — آپ کا تعارف"], setup1h:["Your Shaikh will see this. You can add more later in Profile.","یہ آپ کے شیخ دیکھیں گے۔ مزید بعد میں پروفائل میں لکھ سکتے ہیں۔"],
  setup2:["Link to your Shaikh","اپنے شیخ سے منسلک ہوں"], codeHintSaalik:["Ask your Shaikh for his 6-letter code. Only he will be able to read your diary.","اپنے شیخ سے ان کا چھ حرفی کوڈ لیں۔ صرف وہی آپ کی ڈائری پڑھ سکیں گے۔"],
  setup3:["Bell, voice and alarms","گھنٹی، آواز اور الارم"], setup3h:["Tap the test. If the phone asks to allow notifications or alarms, choose Allow, so the bell rings when the phone is locked.","آزمائیں پر دبائیں۔ اگر فون اطلاعات یا الارم کی اجازت مانگے تو اجازت دیں، تاکہ فون لاک ہونے پر بھی گھنٹی بجے۔"],
  adminH:["Admin: link and roles","منتظم: ربط اور ذمہ داریاں"], adminHint:["Find a person by the Gmail address they signed in with, then make them a Shaikh. They must have opened the app once.","جس جی میل سے داخل ہوئے ہوں اس سے تلاش کریں اور شیخ بنائیں۔ ضروری ہے کہ وہ ایک بار ایپ کھول چکے ہوں۔"],
  find:["Find","تلاش"], notFound:["No one with this email has opened the app yet.","اس ای میل سے ابھی کوئی ایپ میں داخل نہیں ہوا۔"], shaikhsH:["Shaikhs","مشائخ"], roleShaikh:["Shaikh","شیخ"], roleSaalik:["Saalik","سالک"], makeShaikh:["Make Shaikh","شیخ بنائیں"], makeSaalik:["Make saalik","سالک بنائیں"],
  // taaruf, ahwaal, kaifiyat write-up; sharing; own items; admin linking
  tkH:["My ta'aruf, ahwaal and kaifiyat","میرا تعارف، احوال اور کیفیات"], tkShort:["Ta'aruf · ahwaal · kaifiyat","تعارف · احوال · کیفیات"],
  tkGateH:["Before you begin: your ta'aruf","آغاز سے پہلے: آپ کا تعارف"], tkGateHint:["Hazrat will read this to know you. Fill every part. You can add more later, and each addition is dated.","حضرت اسے پڑھ کر آپ کو جانیں گے۔ ہر حصہ پُر کریں۔ بعد میں اضافہ کر سکتے ہیں، ہر اضافے پر تاریخ درج ہوگی۔"],
  tkT:["Ta'aruf","تعارف"], tkA:["Ahwaal","احوال"], tkK:["Kaifiyat","کیفیات"],
  tkTph:["Father's name, work, education, family, how you came to the silsila, any earlier bai'at…","والد کا نام، پیشہ، تعلیم، گھر والے، سلسلے میں کیسے آئے، کوئی سابقہ بیعت…"],
  tkAph:["Your life now: namaz and worship routine, health, difficulties, habits you want to leave…","موجودہ زندگی: نماز اور عبادت کا معمول، صحت، پریشانیاں، عادتیں جو چھوڑنی ہیں…"],
  tkKph:["What you have felt so far in muraqaba, dhikr or dreams…","اب تک مراقبہ، ذکر یا خواب میں جو محسوس ہوا…"],
  tkSubmit:["Present to Hazrat","حضرت کو پیش کریں"], tkNeed:["Please fill this part (a few lines at least).","یہ حصہ پُر کریں (کم از کم چند سطریں)۔"], tkNeedF:["Please fill this.","یہ پُر کریں۔"],
  tkAdd:["Add to this","اس میں اضافہ کریں"], tkAddBtn:["Add","اضافہ کریں"], tkAdded:["Added","اضافہ"], tkAdds:["Additions","اضافے"], tkOpen:["Open","کھولیں"],
  father:["Father's name","والد کا نام"], phone:["Phone (optional)","فون (اختیاری)"], shName:["Your Shaikh's name","آپ کے شیخ کا نام"],
  waitLink:["The admin will link you to your Shaikh soon. You can use the diary meanwhile.","منتظم جلد آپ کو آپ کے شیخ سے منسلک کر دیں گے۔ تب تک ڈائری استعمال کرتے رہیں۔"],
  shareH:["Send to Hazrat","حضرت کو بھیجیں"], shareSend:["Send this day","یہ دن بھیجیں"], shareUpd:["Update","تازہ کریں"], shareUndo:["Take back","واپس لیں"],
  shareSent:["Sent","بھیجا گیا"], shareNot:["Not sent · only you see this day","نہیں بھیجا · یہ دن صرف آپ دیکھتے ہیں"], shareAuto:["Sent automatically (Profile → Sharing)","خود بخود بھیجا جاتا ہے (پروفائل ← شیئرنگ)"],
  shareYest:["Yesterday has not been sent to Hazrat.","کل کا دن ابھی حضرت کو نہیں بھیجا گیا۔"], shareSee:["Open yesterday","کل کا دن کھولیں"],
  sharePrefH:["Sharing with Hazrat","حضرت کے ساتھ شیئرنگ"], sharePrefHint:["Your diary is private. Hazrat sees a day only when you send it, and only the parts you choose.","آپ کی ڈائری نجی ہے۔ حضرت صرف وہ دن دیکھتے ہیں جو آپ بھیجیں، اور صرف وہ حصے جو آپ چنیں۔"],
  shareMode:["When","کب"], mAsk:["Ask each day","ہر دن پوچھیں"], mAlways:["Send every day automatically","ہر دن خود بخود بھیجیں"], mNever:["Never","کبھی نہیں"], shareParts:["Parts ticked by default","پہلے سے منتخب حصے"],
  ownH:["My own azkaar and nawafil","میرے اپنے اذکار اور نوافل"], ownHint:["These appear on the Today page and in your reports.","یہ آج کے صفحے اور رپورٹ میں نظر آئیں گے۔"], ownZ:["Azkaar","اذکار"], ownN:["Nawafil","نوافل"], ownName:["Name","نام"], ownAdd:["+ Add","+ شامل کریں"], ownLink:["+ Add your own","+ اپنے شامل کریں"], wzH:["Wazaif","وظائف"], wzOpen:["Read the wazaif →","وظائف پڑھیں ←"], wzM:["Morning","صبح"], wzE:["Evening","شام"], wzS:["Before sleep","سونے سے پہلے"], wzRead:["read","پڑھ لیے"], wzHint:["Tap a card each time you read it.","ہر بار پڑھنے پر کارڈ دبائیں۔"], wzMushaf:["Read from the mushaf, then tap.","مصحف سے پڑھ کر دبائیں۔"], wzReset:["Start again","دوبارہ شروع کریں"], wzMDone:["Morning azkaar complete","صبح کے اذکار مکمل"], wzEDone:["Evening azkaar complete","شام کے اذکار مکمل"], ownMore:["+ Add more","+ مزید شامل کریں"], ownSave:["Add","شامل کریں"], ownZph:["e.g. Ya Lateefu","مثلاً یا لطیف"], ownNph:["e.g. Tahiyyat-ul-wudu","مثلاً تحیۃ الوضو"],
  pdfInc:["Include in report and PDF","رپورٹ اور پی ڈی ایف میں شامل کریں"],
  sTk:["Ta'aruf · ahwaal · kaifiyat","تعارف · احوال · کیفیات"], sDays:["Shared days","بھیجے گئے دن"], sLetters:["Letters","احوال نامے"], noTk:["Not written yet.","ابھی نہیں لکھا۔"],
  newSaaliks:["New saaliks to link","نئے سالکین (منسلک کریں)"], assign:["Assign","منسلک کریں"], typed:["Wrote","لکھا"], noNew:["No one is waiting.","کوئی منتظر نہیں۔"],
  allSaaliks:["Find a person","کسی کو تلاش کریں"], linkedTo:["Linked to","منسلک"], noneSh:["— no Shaikh —","— کوئی شیخ نہیں —"], tkNotYet:["has not finished the ta'aruf","تعارف مکمل نہیں کیا"],
  adminLinkHint:["Saaliks who have finished their ta'aruf appear here. Pick the Shaikh and tap Assign.","جن سالکین نے تعارف مکمل کر لیا وہ یہاں نظر آئیں گے۔ شیخ منتخب کریں اور منسلک کریں دبائیں۔"],
  noSaaliks2:["No saaliks yet. The admin links saaliks to you.","ابھی کوئی سالک نہیں۔ منتظم سالکین کو آپ سے منسلک کریں گے۔"],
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
// Hijri date by the tabular (civil) calendar, shifted by the user's moon-sighting adjustment (-2..+2 days)
export function hijriParts(s, adj = 0) {
  const g = pd(s); g.setDate(g.getDate() + (+adj || 0));
  const jd = Math.floor(Date.UTC(g.getFullYear(), g.getMonth(), g.getDate()) / 864e5) + 2440588;
  let l = jd - 1948440 + 10632; const n = Math.floor((l - 1) / 10631); l = l - 10631 * n + 354;
  const j = Math.floor((10985 - l) / 5316) * Math.floor(50 * l / 17719) + Math.floor(l / 5670) * Math.floor(43 * l / 15238);
  l = l - Math.floor((30 - j) / 15) * Math.floor(17719 * j / 50) - Math.floor(j / 16) * Math.floor(15238 * j / 43) + 29;
  const m = Math.floor(24 * l / 709), d = l - Math.floor(709 * m / 24);
  return { y: 30 * n + j - 30, m, d };
}
export const hijri = (s, l, adj) => { const h = hijriParts(s, adj); return l === "ur" ? ud(h.d) + " " + HMON[h.m - 1][1] + " " + ud(h.y) + "ھ" : h.d + " " + HMON[h.m - 1][0] + " " + h.y + " AH"; };

// ayat about dhikr and nearness, one shown each day: [Arabic, Urdu meaning, English meaning, reference]
export const AYAT = [
  ["أَلَا بِذِكْرِ ٱللَّهِ تَطْمَئِنُّ ٱلْقُلُوبُ", "سن لو! اللہ کے ذکر ہی سے دلوں کو اطمینان ملتا ہے۔", "Truly, in the remembrance of Allah do hearts find rest.", "الرعد ۱۳:۲۸"],
  ["فَٱذْكُرُونِىٓ أَذْكُرْكُمْ", "پس تم مجھے یاد کرو، میں تمہیں یاد کروں گا۔", "So remember Me; I will remember you.", "البقرة ۲:۱۵۲"],
  ["وَٱذْكُرِ ٱسْمَ رَبِّكَ وَتَبَتَّلْ إِلَيْهِ تَبْتِيلًا", "اور اپنے رب کا نام یاد کرو اور سب سے کٹ کر اسی کے ہو رہو۔", "Remember the name of your Lord and devote yourself to Him completely.", "المزمل ۷۳:۸"],
  ["وَهُوَ مَعَكُمْ أَيْنَ مَا كُنتُمْ", "اور وہ تمہارے ساتھ ہے جہاں کہیں تم ہو۔", "And He is with you wherever you are.", "الحدید ۵۷:۴"],
  ["وَنَحْنُ أَقْرَبُ إِلَيْهِ مِنْ حَبْلِ ٱلْوَرِيدِ", "اور ہم اس کی شہ رگ سے بھی زیادہ اس کے قریب ہیں۔", "And We are closer to him than his jugular vein.", "ق ۵۰:۱۶"],
  ["يَٰٓأَيُّهَا ٱلَّذِينَ ءَامَنُوا۟ ٱذْكُرُوا۟ ٱللَّهَ ذِكْرًا كَثِيرًا", "اے ایمان والو! اللہ کو کثرت سے یاد کیا کرو۔", "O you who believe, remember Allah often.", "الاحزاب ۳۳:۴۱"],
  ["قَدْ أَفْلَحَ مَن تَزَكَّىٰ", "یقیناً وہ کامیاب ہوا جس نے پاکیزگی اختیار کی۔", "Successful indeed is the one who purifies himself.", "الاعلیٰ ۸۷:۱۴"],
  ["إِنَّ ٱللَّهَ مَعَ ٱلصَّٰبِرِينَ", "بے شک اللہ صبر کرنے والوں کے ساتھ ہے۔", "Indeed, Allah is with the patient.", "البقرة ۲:۱۵۳"],
  ["وَٱذْكُر رَّبَّكَ فِى نَفْسِكَ تَضَرُّعًا وَخِيفَةً", "اور اپنے رب کو اپنے دل میں عاجزی اور خوف کے ساتھ یاد کرو۔", "And remember your Lord within yourself, humbly and with awe.", "الاعراف ۷:۲۰۵"],
  ["يُحِبُّهُمْ وَيُحِبُّونَهُۥٓ", "وہ ان سے محبت کرتا ہے اور وہ اس سے محبت کرتے ہیں۔", "He loves them and they love Him.", "المائدة ۵:۵۴"],
];
