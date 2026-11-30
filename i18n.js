// UI strings. Default language: Darija ("dar"). Alternative: Modern Standard Arabic ("msa").
const UI = {
  dar: {
    kicker:"موقف النهار", hero:"كل نهار موقف واحد.\nقرار واحد.\nحكمة تبقى معاك.",
    start:"بدا موقف النهار", review:"شوف موقف النهار", done:"كملتي موقف النهار. ارجع غدا لموقف جديد.",
    ask:"كيفاش نتصرف؟", bestTag:"أحسن تصرف", back:"رجوع", share:"شارك الموقف", copied:"تنسخ",
    good:"برافو، اخترتي الأحكم", meh:"فكرة زوينة، ولكن كاين تصرف أحكم",
    streak:"السلسلة ديالك: ", day:" نهار", days:" أيام", cat:"موقف النهار",
    stats:function(b,c,p){return "أحسن سلسلة: "+b+" | جوابات صحيحة: "+c+" من "+p;}, first:"بدا أول موقف ليك",
    piLogin:"دخل بحساب Pi", piWait:"جاري الدخول...", piHello:"مرحبا ", piFail:"ما نجحش الدخول بـ Pi. تقدر تلعب بلا حساب.", piOnly:"الدخول بـ Pi كيخدم غير فـ Pi Browser",
    shareHead:"كيف أتصرف؟", shareTail:"آش كتشوف؟ كيفاش غادي تتصرف؟"
  },
  msa: {
    kicker:"موقف اليوم", hero:"كل يوم موقف واحد.\nقرار واحد.\nحكمة تبقى معك.",
    start:"ابدأ موقف اليوم", review:"راجع موقف اليوم", done:"أنهيت موقف اليوم. عد غدا لموقف جديد.",
    ask:"كيف أتصرف؟", bestTag:"أفضل تصرف", back:"رجوع", share:"شارك الموقف", copied:"تم النسخ",
    good:"أحسنت، اخترت الأحكم", meh:"فكرة جيدة، لكن هناك تصرف أحكم",
    streak:"سلسلتك: ", day:" يوم", days:" أيام", cat:"موقف اليوم",
    stats:function(b,c,p){return "أفضل سلسلة: "+b+" | إجابات صحيحة: "+c+" من "+p;}, first:"ابدأ أول موقف لك",
    piLogin:"الدخول بحساب Pi", piWait:"جاري الدخول...", piHello:"مرحبا ", piFail:"تعذر الدخول عبر Pi. يمكنك اللعب دون حساب.", piOnly:"الدخول عبر Pi يعمل داخل متصفح Pi فقط",
    shareHead:"كيف أتصرف؟", shareTail:"ما رأيك؟ كيف تتصرف؟"
  }
};
UI.dar.langName="الدارجة";UI.msa.langName="الفصحى";
UI.en={kicker:"Today's situation",hero:"One situation a day.\nOne decision.\nWisdom that stays with you.",
 start:"Start today's situation",review:"Review today's situation",done:"You finished today's situation. Come back tomorrow.",
 ask:"How do I act?",bestTag:"Best response",back:"Back",share:"Share",copied:"Copied",
 good:"Well done, you chose the wisest",meh:"A fair idea, but there is a wiser move",
 streak:"Your streak: ",day:" day",days:" days",cat:"Today's situation",
 stats:function(b,c,p){return "Best streak: "+b+" | Correct: "+c+" of "+p;},first:"Start your first situation",
 piLogin:"Sign in with Pi",piWait:"Signing in...",piHello:"Hello ",piFail:"Pi sign-in failed. You can play without an account.",piOnly:"Pi sign-in works inside Pi Browser only",
 langName:"English",shareHead:"How do I act?",shareTail:"What do you think? What would you do?"};
UI.fr={kicker:"La situation du jour",hero:"Une situation par jour.\nUne décision.\nUne sagesse qui reste.",
 start:"Commencer la situation du jour",review:"Revoir la situation du jour",done:"Vous avez terminé la situation du jour. Revenez demain.",
 ask:"Comment agir ?",bestTag:"Meilleure réaction",back:"Retour",share:"Partager",copied:"Copié",
 good:"Bravo, vous avez choisi le plus sage",meh:"Bonne idée, mais il existe une réaction plus sage",
 streak:"Votre série : ",day:" jour",days:" jours",cat:"La situation du jour",
 stats:function(b,c,p){return "Meilleure série : "+b+" | Bonnes réponses : "+c+" sur "+p;},first:"Commencez votre première situation",
 piLogin:"Se connecter avec Pi",piWait:"Connexion...",piHello:"Bonjour ",piFail:"Échec de la connexion Pi. Vous pouvez jouer sans compte.",piOnly:"La connexion Pi ne fonctionne que dans Pi Browser",
 langName:"Français",shareHead:"Comment agir ?",shareTail:"Qu'en pensez-vous ? Que feriez-vous ?"};
UI.id={kicker:"Situasi hari ini",hero:"Satu situasi sehari.\nSatu keputusan.\nHikmah yang tinggal bersama Anda.",
 start:"Mulai situasi hari ini",review:"Lihat situasi hari ini",done:"Anda sudah menyelesaikan situasi hari ini. Kembali lagi besok.",
 ask:"Bagaimana saya bersikap?",bestTag:"Tindakan terbaik",back:"Kembali",share:"Bagikan",copied:"Tersalin",
 good:"Bagus, Anda memilih yang paling bijak",meh:"Ide yang baik, tetapi ada tindakan yang lebih bijak",
 streak:"Rangkaian Anda: ",day:" hari",days:" hari",cat:"Situasi hari ini",
 stats:function(b,c,p){return "Rangkaian terbaik: "+b+" | Benar: "+c+" dari "+p;},first:"Mulai situasi pertama Anda",
 piLogin:"Masuk dengan Pi",piWait:"Sedang masuk...",piHello:"Halo ",piFail:"Gagal masuk dengan Pi. Anda tetap bisa bermain tanpa akun.",piOnly:"Masuk dengan Pi hanya berfungsi di Pi Browser",
 langName:"Indonesia",shareHead:"Bagaimana saya bersikap?",shareTail:"Menurut Anda bagaimana? Apa yang akan Anda lakukan?"};
const LANGS=["dar","msa","en","fr","id"];
const RTL={dar:true,msa:true,en:false,fr:false,id:false};
const CATS = {
  dar:{work:"الخدمة",family:"العائلة",money:"الفلوس",friend:"الصحبة",anger:"الغضب",honesty:"الصدق"},
  msa:{work:"العمل",family:"الأسرة",money:"المال",friend:"الصداقة",anger:"الغضب",honesty:"الصدق"},
  en:{work:"Work",family:"Family",money:"Money",friend:"Friendship",anger:"Anger",honesty:"Honesty"},
  id:{work:"Pekerjaan",family:"Keluarga",money:"Uang",friend:"Persahabatan",anger:"Amarah",honesty:"Kejujuran"},
  fr:{work:"Travail",family:"Famille",money:"Argent",friend:"Amitié",anger:"Colère",honesty:"Honnêteté"}
};

// Streak note strings (intro screen). {n} = streak length.
UI.dar.streakKept='🔥 سلسلتك {n} ديال الأيام. ارجع غدا باش تكمل.';UI.dar.streakRisk='🔥 عندك سلسلة {n} ديال الأيام. دير موقف النهار باش ما تضيعهاش.';
UI.msa.streakKept='🔥 سلسلتك {n} من الأيام. عد غدا لتواصلها.';UI.msa.streakRisk='🔥 لديك سلسلة {n} من الأيام. أنهِ موقف اليوم كي لا تفقدها.';
UI.en.streakKept='🔥 {n}-day streak. Come back tomorrow to keep it going.';UI.en.streakRisk='🔥 You have a {n}-day streak. Finish today\'s situation to keep it.';
UI.fr.streakKept='🔥 Série de {n} jours. Revenez demain pour la continuer.';UI.fr.streakRisk='🔥 Vous avez une série de {n} jours. Terminez la situation du jour pour la garder.';
UI.id.streakKept='🔥 Rangkaian {n} hari. Kembali besok untuk melanjutkannya.';UI.id.streakRisk='🔥 Anda punya rangkaian {n} hari. Selesaikan situasi hari ini agar tidak terputus.';

// Testnet-only claim strings (A2U test payment). Shown only in the Testnet build.
Object.assign(UI.dar,{claim:'خد 0.01 π ديال التجربة',claiming:'جاري الإرسال...',claimOk:'وصلك 0.01 π ديال التجربة 🎉',claimDone:'سبق ليك خديتي 0.01 π ديال التجربة',claimFail:'ما نجحش الإرسال. عاود من بعد.'});
Object.assign(UI.msa,{claim:'احصل على 0.01 π تجريبية',claiming:'جار الإرسال...',claimOk:'وصلك 0.01 π تجريبية 🎉',claimDone:'سبق أن حصلت على 0.01 π التجريبية',claimFail:'تعذر الإرسال. حاول لاحقا.'});
Object.assign(UI.en,{claim:'Claim 0.01 test π',claiming:'Sending...',claimOk:'0.01 test π sent to you 🎉',claimDone:'You already claimed your 0.01 test π',claimFail:'Could not send. Try again later.'});
Object.assign(UI.fr,{claim:'Recevoir 0,01 π de test',claiming:'Envoi...',claimOk:'0,01 π de test envoyé 🎉',claimDone:'Vous avez déjà reçu vos 0,01 π de test',claimFail:'Envoi impossible. Réessayez plus tard.'});
Object.assign(UI.id,{claim:'Klaim 0,01 π uji coba',claiming:'Mengirim...',claimOk:'0,01 π uji coba telah dikirim 🎉',claimDone:'Anda sudah mengklaim 0,01 π uji coba',claimFail:'Gagal mengirim. Coba lagi nanti.'});
