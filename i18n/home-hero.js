// 첫 화면 상단 소개 영역(슬로건·제목·소개·교육 특징 5가지) — 한국어 앱(#/)과 19개 언어 첫 화면(/<lang>/)
// 해외 사이트에는 갤럭시·아이폰·WhatsApp 과정만 있으므로, 해외 소개 문구는 실제 있는 과정만 말한다.
// 음성 설명: 기기(휴대폰·브라우저)에 들어 있는 그 언어 목소리로 읽어 준다 → 해외 문구에 지원 범위를 적는다.
// feats 순서: 무료 교육 · 그림 설명 · 음성 설명 · 큰 글씨 · 자유 학습 (아이콘 순서와 같다)
export const HERO = {
  ko: {
    slogan: '하루 한 걸음, 새로운 디지털 세상',
    title: '누구나 쉽게 배우는 디지털 세상',
    intro: '스마트폰부터 인공지능, 생활 디지털, 창작, 취업과 창업까지 쉽고 재미있게 배워보세요.',
    feats: [
      ['무료 교육', '회원 가입 없이 누구나 무료로 배워요.'],
      ['그림 설명', '화면을 보면서 한 단계씩 따라 해요.'],
      ['음성 설명', '편안하게 음성으로 설명을 들을 수 있어요.'],
      ['큰 글씨', '보기 편한 크기로 글씨를 조절할 수 있어요.'],
      ['자유 학습', '언제 어디서나 원하는 속도로 배워요.'],
    ],
  },
  en: {
    slogan: 'One step a day into a new digital world',
    title: 'The digital world, made easy for everyone',
    intro: 'Learn to use Samsung Galaxy phones, iPhone and WhatsApp in simple, friendly steps.',
    feats: [
      ['Free lessons', 'Anyone can learn for free, with no sign-up.'],
      ['Picture guides', 'Follow along one step at a time while looking at the screen.'],
      ['Listen', 'Each step can be read aloud by your device’s voice, where your phone or browser has a voice for English.'],
      ['Big text', 'Set the text to a size that is comfortable to read.'],
      ['Learn freely', 'Learn anytime, anywhere, at your own pace.'],
    ],
  },
  es: {
    slogan: 'Un paso al día hacia un nuevo mundo digital',
    title: 'El mundo digital, fácil para todos',
    intro: 'Aprende a usar celulares Samsung Galaxy, iPhone y WhatsApp con pasos sencillos y amables.',
    feats: [
      ['Clases gratis', 'Cualquiera puede aprender gratis, sin registrarse.'],
      ['Guía con imágenes', 'Sigue los pasos uno a uno mirando la pantalla.'],
      ['Escuchar', 'Cada paso se puede leer en voz alta con la voz de tu dispositivo, si tu teléfono o navegador tiene voz en español.'],
      ['Letra grande', 'Ajusta el tamaño de la letra para leer cómodamente.'],
      ['A tu ritmo', 'Aprende cuando quieras, donde quieras y a tu ritmo.'],
    ],
  },
  pt: {
    slogan: 'Um passo por dia rumo a um novo mundo digital',
    title: 'O mundo digital fácil para todos',
    intro: 'Aprenda a usar celulares Samsung Galaxy, iPhone e WhatsApp com passos simples e tranquilos.',
    feats: [
      ['Aulas grátis', 'Qualquer pessoa aprende de graça, sem cadastro.'],
      ['Guia com imagens', 'Siga um passo de cada vez olhando a tela.'],
      ['Ouvir', 'Cada passo pode ser lido em voz alta pela voz do seu aparelho, se o celular ou navegador tiver voz em português.'],
      ['Letra grande', 'Ajuste a letra para um tamanho confortável.'],
      ['No seu ritmo', 'Aprenda quando e onde quiser, no seu ritmo.'],
    ],
  },
  de: {
    slogan: 'Jeden Tag ein Schritt in die neue digitale Welt',
    title: 'Die digitale Welt – einfach für alle',
    intro: 'Lernen Sie Samsung Galaxy, iPhone und WhatsApp in einfachen, verständlichen Schritten.',
    feats: [
      ['Kostenlos', 'Alle lernen kostenlos, ohne Anmeldung.'],
      ['Bildanleitung', 'Schritt für Schritt mit Blick auf den Bildschirm folgen.'],
      ['Vorlesen', 'Jeder Schritt kann mit der Stimme Ihres Geräts vorgelesen werden, wenn Telefon oder Browser eine deutsche Stimme haben.'],
      ['Große Schrift', 'Stellen Sie die Schrift auf eine angenehme Größe ein.'],
      ['Freies Lernen', 'Lernen Sie jederzeit und überall in Ihrem Tempo.'],
    ],
  },
  fr: {
    slogan: 'Un pas par jour vers un nouveau monde numérique',
    title: 'Le monde numérique, facile pour tous',
    intro: 'Apprenez à utiliser un Samsung Galaxy, un iPhone et WhatsApp en étapes simples et claires.',
    feats: [
      ['Cours gratuits', 'Tout le monde apprend gratuitement, sans inscription.'],
      ['Guide illustré', 'Suivez une étape à la fois en regardant l’écran.'],
      ['Écouter', 'Chaque étape peut être lue à voix haute par la voix de votre appareil, si votre téléphone ou navigateur a une voix française.'],
      ['Gros caractères', 'Réglez la taille du texte pour lire confortablement.'],
      ['À votre rythme', 'Apprenez quand vous voulez, où vous voulez, à votre rythme.'],
    ],
  },
  hi: {
    slogan: 'हर दिन एक कदम, नई डिजिटल दुनिया की ओर',
    title: 'सबके लिए आसान डिजिटल दुनिया',
    intro: 'Samsung Galaxy, iPhone और WhatsApp चलाना आसान, सरल कदमों में सीखें।',
    feats: [
      ['मुफ़्त पाठ', 'कोई भी बिना साइन-अप के मुफ़्त सीख सकता है।'],
      ['चित्रों से समझें', 'स्क्रीन देखते हुए एक-एक कदम करके सीखें।'],
      ['सुनें', 'अगर आपके फ़ोन या ब्राउज़र में हिन्दी आवाज़ है, तो हर कदम आपके डिवाइस की आवाज़ में पढ़कर सुनाया जा सकता है।'],
      ['बड़े अक्षर', 'पढ़ने में आसान आकार में अक्षर बदलें।'],
      ['अपनी गति से', 'कभी भी, कहीं भी, अपनी गति से सीखें।'],
    ],
  },
  id: {
    slogan: 'Selangkah setiap hari menuju dunia digital baru',
    title: 'Dunia digital yang mudah untuk semua',
    intro: 'Belajar menggunakan HP Samsung Galaxy, iPhone, dan WhatsApp dengan langkah sederhana.',
    feats: [
      ['Gratis', 'Siapa pun bisa belajar gratis tanpa daftar.'],
      ['Panduan gambar', 'Ikuti langkah demi langkah sambil melihat layar.'],
      ['Dengarkan', 'Setiap langkah bisa dibacakan dengan suara perangkat Anda, jika HP atau browser punya suara bahasa Indonesia.'],
      ['Huruf besar', 'Atur ukuran huruf agar nyaman dibaca.'],
      ['Belajar bebas', 'Belajar kapan saja, di mana saja, sesuai kecepatan Anda.'],
    ],
  },
  vi: {
    slogan: 'Mỗi ngày một bước vào thế giới số mới',
    title: 'Thế giới số dễ dàng cho mọi người',
    intro: 'Học cách dùng điện thoại Samsung Galaxy, iPhone và Zalo qua từng bước đơn giản.',
    feats: [
      ['Miễn phí', 'Ai cũng học miễn phí, không cần đăng ký.'],
      ['Hướng dẫn bằng hình', 'Vừa nhìn màn hình vừa làm theo từng bước.'],
      ['Nghe đọc', 'Mỗi bước có thể được đọc to bằng giọng của thiết bị, nếu điện thoại hoặc trình duyệt có giọng tiếng Việt.'],
      ['Chữ lớn', 'Chỉnh cỡ chữ cho dễ đọc.'],
      ['Học tự do', 'Học mọi lúc, mọi nơi, theo tốc độ của bạn.'],
    ],
  },
  th: {
    slogan: 'วันละก้าว สู่โลกดิจิทัลใหม่',
    title: 'โลกดิจิทัลที่ทุกคนเรียนรู้ได้ง่าย',
    intro: 'เรียนวิธีใช้ Samsung Galaxy, iPhone และ LINE ทีละขั้นตอนแบบง่าย ๆ',
    feats: [
      ['เรียนฟรี', 'ทุกคนเรียนได้ฟรี ไม่ต้องสมัครสมาชิก'],
      ['ภาพประกอบ', 'ดูหน้าจอแล้วทำตามทีละขั้นตอน'],
      ['ฟังเสียง', 'อ่านแต่ละขั้นตอนออกเสียงด้วยเสียงของอุปกรณ์ได้ หากโทรศัพท์หรือเบราว์เซอร์มีเสียงภาษาไทย'],
      ['ตัวอักษรใหญ่', 'ปรับขนาดตัวอักษรให้อ่านสบาย'],
      ['เรียนอิสระ', 'เรียนได้ทุกที่ทุกเวลา ตามจังหวะของคุณ'],
    ],
  },
  ja: {
    slogan: '1日1歩、新しいデジタルの世界へ',
    title: 'だれでもやさしく学べるデジタルの世界',
    intro: 'Galaxy、iPhone、LINEの使い方を、やさしい手順で学びましょう。',
    feats: [
      ['無料', '会員登録なしで、だれでも無料で学べます。'],
      ['絵で説明', '画面を見ながら一歩ずつまねして進めます。'],
      ['音声で説明', 'スマホやブラウザに日本語の音声があれば、各手順を端末の声で読み上げます。'],
      ['大きな文字', '読みやすい大きさに文字を変えられます。'],
      ['自由に学習', 'いつでもどこでも、自分のペースで学べます。'],
    ],
  },
  'zh-Hans': {
    slogan: '每天一小步，走进新的数字世界',
    title: '人人都能轻松学会的数字世界',
    intro: '用简单的步骤学习三星 Galaxy、iPhone 和微信的使用方法。',
    feats: [
      ['免费学习', '无需注册，人人都能免费学习。'],
      ['图解说明', '看着屏幕一步一步跟着做。'],
      ['语音讲解', '如果手机或浏览器有中文语音，每一步都可以用设备的声音朗读。'],
      ['大字体', '把文字调到看着舒服的大小。'],
      ['自由学习', '随时随地，按自己的节奏学习。'],
    ],
  },
  'zh-Hant': {
    slogan: '每天一小步，走進新的數位世界',
    title: '人人都能輕鬆學會的數位世界',
    intro: '用簡單的步驟學習三星 Galaxy、iPhone 和 LINE 的使用方法。',
    feats: [
      ['免費學習', '不用註冊，人人都能免費學習。'],
      ['圖解說明', '看著螢幕一步一步跟著做。'],
      ['語音講解', '如果手機或瀏覽器有中文語音，每一步都可以用裝置的聲音朗讀。'],
      ['大字體', '把文字調到看著舒服的大小。'],
      ['自由學習', '隨時隨地，按自己的步調學習。'],
    ],
  },
  it: {
    slogan: 'Un passo al giorno verso un nuovo mondo digitale',
    title: 'Il mondo digitale, facile per tutti',
    intro: 'Impara a usare Samsung Galaxy, iPhone e WhatsApp con passaggi semplici e chiari.',
    feats: [
      ['Lezioni gratuite', 'Chiunque può imparare gratis, senza registrazione.'],
      ['Guida illustrata', 'Segui un passo alla volta guardando lo schermo.'],
      ['Ascolta', 'Ogni passo può essere letto ad alta voce con la voce del dispositivo, se telefono o browser hanno una voce italiana.'],
      ['Testo grande', 'Regola il testo a una dimensione comoda da leggere.'],
      ['Al tuo ritmo', 'Impara quando e dove vuoi, al tuo ritmo.'],
    ],
  },
  ar: {
    slogan: 'خطوة كل يوم نحو عالم رقمي جديد',
    title: 'عالم رقمي سهل للجميع',
    intro: 'تعلّم استخدام هاتف Samsung Galaxy وiPhone وWhatsApp بخطوات بسيطة وواضحة.',
    feats: [
      ['دروس مجانية', 'يمكن للجميع التعلّم مجانًا دون تسجيل.'],
      ['شرح بالصور', 'اتبع الخطوات واحدة تلو الأخرى وأنت تنظر إلى الشاشة.'],
      ['استماع', 'يمكن قراءة كل خطوة بصوت جهازك إذا كان في هاتفك أو متصفحك صوت عربي.'],
      ['خط كبير', 'اضبط حجم الخط ليكون مريحًا للقراءة.'],
      ['تعلّم بحرية', 'تعلّم في أي وقت ومكان وبالسرعة التي تناسبك.'],
    ],
  },
  ru: {
    slogan: 'Каждый день — шаг в новый цифровой мир',
    title: 'Цифровой мир — просто для всех',
    intro: 'Научитесь пользоваться Samsung Galaxy, iPhone и WhatsApp с помощью простых шагов.',
    feats: [
      ['Бесплатно', 'Учиться может каждый, бесплатно и без регистрации.'],
      ['С картинками', 'Повторяйте по одному шагу, глядя на экран.'],
      ['Озвучка', 'Каждый шаг можно прослушать голосом устройства, если в телефоне или браузере есть русский голос.'],
      ['Крупный шрифт', 'Настройте удобный размер текста.'],
      ['Свободно', 'Учитесь когда и где угодно, в своём темпе.'],
    ],
  },
  tr: {
    slogan: 'Her gün bir adım, yeni bir dijital dünya',
    title: 'Herkes için kolay dijital dünya',
    intro: 'Samsung Galaxy, iPhone ve WhatsApp kullanmayı basit adımlarla öğrenin.',
    feats: [
      ['Ücretsiz', 'Üye olmadan herkes ücretsiz öğrenebilir.'],
      ['Resimli anlatım', 'Ekrana bakarak adım adım takip edin.'],
      ['Sesli anlatım', 'Telefonunuzda veya tarayıcınızda Türkçe ses varsa her adım cihazınızın sesiyle okunabilir.'],
      ['Büyük yazı', 'Yazıyı rahat okunan bir boyuta ayarlayın.'],
      ['Özgür öğrenme', 'İstediğiniz zaman, her yerde, kendi hızınızda öğrenin.'],
    ],
  },
  ms: {
    slogan: 'Selangkah setiap hari ke dunia digital baharu',
    title: 'Dunia digital yang mudah untuk semua',
    intro: 'Belajar guna telefon Samsung Galaxy, iPhone dan WhatsApp dengan langkah mudah.',
    feats: [
      ['Percuma', 'Sesiapa sahaja boleh belajar percuma tanpa mendaftar.'],
      ['Panduan bergambar', 'Ikut langkah demi langkah sambil melihat skrin.'],
      ['Dengar', 'Setiap langkah boleh dibacakan dengan suara peranti anda, jika telefon atau pelayar ada suara bahasa Melayu.'],
      ['Tulisan besar', 'Laraskan saiz tulisan supaya selesa dibaca.'],
      ['Belajar bebas', 'Belajar bila-bila masa, di mana sahaja, ikut rentak anda.'],
    ],
  },
  fil: {
    slogan: 'Isang hakbang bawat araw sa bagong digital na mundo',
    title: 'Madaling digital na mundo para sa lahat',
    intro: 'Matutong gumamit ng Samsung Galaxy, iPhone at Messenger sa simpleng mga hakbang.',
    feats: [
      ['Libre', 'Kahit sino ay puwedeng matuto nang libre, walang sign-up.'],
      ['May larawan', 'Sundan isa-isa ang mga hakbang habang tinitingnan ang screen.'],
      ['Pakinggan', 'Mababasa nang malakas ang bawat hakbang gamit ang boses ng iyong device, kung may boses ang iyong phone o browser para sa wikang ito.'],
      ['Malaking letra', 'Ayusin ang laki ng letra para madaling basahin.'],
      ['Malayang pag-aaral', 'Matuto kahit kailan, kahit saan, sa sarili mong bilis.'],
    ],
  },
  bn: {
    slogan: 'প্রতিদিন এক পা, নতুন ডিজিটাল দুনিয়ায়',
    title: 'সবার জন্য সহজ ডিজিটাল দুনিয়া',
    intro: 'সহজ ধাপে Samsung Galaxy, iPhone ও WhatsApp চালানো শিখুন।',
    feats: [
      ['বিনামূল্যে', 'সাইন-আপ ছাড়াই যে কেউ বিনামূল্যে শিখতে পারেন।'],
      ['ছবিসহ ব্যাখ্যা', 'স্ক্রিন দেখে দেখে এক ধাপ করে করুন।'],
      ['শুনুন', 'আপনার ফোন বা ব্রাউজারে বাংলা কণ্ঠ থাকলে প্রতিটি ধাপ ডিভাইসের কণ্ঠে পড়ে শোনানো যায়।'],
      ['বড় লেখা', 'পড়তে আরামদায়ক আকারে লেখা বদলান।'],
      ['স্বাধীন শেখা', 'যখন খুশি, যেখানে খুশি, নিজের গতিতে শিখুন।'],
    ],
  },
};

// Lucide 아이콘(ISC): gift · image · volume-2(스피커) · type · clock — 24 격자, 선 굵기 2
const ic = (d) => `<svg class="hero-feat__ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${d}</svg>`;
export const HERO_ICONS = [
  ic('<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/>'),
  ic('<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>'),
  ic('<path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"/><path d="M16 9a5 5 0 0 1 0 6"/><path d="M19.364 18.364a9 9 0 0 0 0-12.728"/>'),
  ic('<polyline points="4 7 4 4 20 4 20 7"/><line x1="9" x2="15" y1="20" y2="20"/><line x1="12" x2="12" y1="4" y2="20"/>'),
  ic('<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>'),
];

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/** 상단 소개 영역 본문(슬로건·제목·소개·특징). 띠 배경·로고·글씨 크기 버튼은 각 페이지 틀이 그린다. */
export function heroInner(lang, { extra = '' } = {}) {
  const h = HERO[lang] ?? HERO.en;
  return `<p class="hero-slogan">${esc(h.slogan)}</p>
<h1 class="hero-title">${esc(h.title)}</h1>
<p class="hero-intro">${esc(h.intro)}</p>
<ul class="hero-feats">
${h.feats.map(([label, text], i) => `  <li class="hero-feat"><span class="hero-feat__tile">${HERO_ICONS[i]}</span><span class="hero-feat__body"><b>${esc(label)}</b> <span>${esc(text)}</span></span></li>`).join('\n')}
</ul>${extra}`;
}

// 해외 첫 화면: 한국어 첫 화면과 같은 구성(숫자 블록 + ‘배우고 싶은 교육을 고르세요’ + 과정 카드).
// 해외에 있는 과정은 갤럭시·아이폰·WhatsApp 세 가지뿐이다. 아이폰·WhatsApp 카드 제목은 각 과정 페이지 제목을 그대로 쓴다.
// num: 숫자 블록 위·아래 글(한국어 ‘한 번에 / 1 / 동작씩’)
export const HOME_CARDS = {
  en: { num: ['Just', 'step at a time'], choose: 'Choose what you want to learn', galaxy: ['How to Use Samsung Galaxy', 'From turning it on to sending photos and fixing problems'], iphone: 'From turning it on to calls, photos, bigger text and Siri', wa: 'Messages, photos, voice and video calls, and groups' },
  es: { num: ['Solo', 'paso a la vez'], choose: 'Elige lo que quieres aprender', galaxy: ['Cómo usar Samsung Galaxy', 'Desde encenderlo hasta enviar fotos y resolver problemas'], iphone: 'Desde encenderlo hasta llamadas, fotos, letra grande y Siri', wa: 'Mensajes, fotos, llamadas de voz y video, y grupos' },
  pt: { num: ['Só', 'passo por vez'], choose: 'Escolha o que quer aprender', galaxy: ['Como usar Samsung Galaxy', 'De ligar o celular a enviar fotos e resolver problemas'], iphone: 'De ligar o iPhone a ligações, fotos, letra grande e Siri', wa: 'Mensagens, fotos, chamadas de voz e vídeo, e grupos' },
  de: { num: ['Nur', 'Schritt auf einmal'], choose: 'Wählen Sie, was Sie lernen möchten', galaxy: ['Samsung Galaxy bedienen', 'Vom Einschalten bis zum Fotos senden und Probleme lösen'], iphone: 'Vom Einschalten bis zu Anrufen, Fotos, großer Schrift und Siri', wa: 'Nachrichten, Fotos, Sprach- und Videoanrufe und Gruppen' },
  fr: { num: ['Juste', 'étape à la fois'], choose: 'Choisissez ce que vous voulez apprendre', galaxy: ['Utiliser un Samsung Galaxy', 'De l’allumage à l’envoi de photos et à la résolution de problèmes'], iphone: 'De l’allumage aux appels, photos, gros caractères et Siri', wa: 'Messages, photos, appels vocaux et vidéo, et groupes' },
  hi: { num: ['एक बार में', 'कदम'], choose: 'आप क्या सीखना चाहते हैं, चुनें', galaxy: ['Samsung Galaxy कैसे चलाएं', 'फ़ोन चालू करने से लेकर फ़ोटो भेजने और समस्याएँ सुलझाने तक'], iphone: 'चालू करने से लेकर कॉल, फ़ोटो, बड़े अक्षर और Siri तक', wa: 'संदेश, फ़ोटो, वॉइस और वीडियो कॉल, और ग्रुप' },
  id: { num: ['Hanya', 'langkah sekali'], choose: 'Pilih yang ingin Anda pelajari', galaxy: ['Cara Menggunakan Samsung Galaxy', 'Dari menyalakan HP sampai mengirim foto dan mengatasi masalah'], iphone: 'Dari menyalakan iPhone sampai telepon, foto, huruf besar, dan Siri', wa: 'Pesan, foto, panggilan suara dan video, serta grup' },
  vi: { num: ['Mỗi lần', 'bước'], choose: 'Chọn điều bạn muốn học', galaxy: ['Cách dùng Samsung Galaxy', 'Từ bật máy đến gửi ảnh và khắc phục sự cố'], iphone: 'Từ bật máy đến gọi điện, ảnh, chữ lớn và Siri', wa: 'Tin nhắn, ảnh, gọi thoại và gọi video, và nhóm' },
  th: { num: ['ครั้งละ', 'ขั้นตอน'], choose: 'เลือกสิ่งที่อยากเรียน', galaxy: ['วิธีใช้ Samsung Galaxy', 'ตั้งแต่เปิดเครื่อง ส่งรูป ไปจนถึงแก้ปัญหา'], iphone: 'ตั้งแต่เปิดเครื่อง โทร รูปภาพ ตัวอักษรใหญ่ ไปจนถึง Siri', wa: 'ข้อความ รูปภาพ โทรด้วยเสียงและวิดีโอ และกลุ่ม' },
  ja: { num: ['一度に', 'ステップ'], choose: '学びたいものを選んでください', galaxy: ['Galaxyの使い方', '電源の入れ方から写真の送り方、困ったときの対処まで'], iphone: '電源の入れ方から電話、写真、大きな文字、Siriまで', wa: 'メッセージ、写真、音声・ビデオ通話、グループ' },
  'zh-Hans': { num: ['每次', '步'], choose: '选择你想学的内容', galaxy: ['三星 Galaxy 使用方法', '从开机到发送照片、解决问题'], iphone: '从开机到打电话、照片、大字体和 Siri', wa: '消息、照片、语音和视频通话以及群组' },
  'zh-Hant': { num: ['每次', '步'], choose: '選擇你想學的內容', galaxy: ['三星 Galaxy 使用方法', '從開機到傳送照片、解決問題'], iphone: '從開機到打電話、照片、大字體和 Siri', wa: '訊息、照片、語音和視訊通話以及群組' },
  it: { num: ['Solo', 'passo alla volta'], choose: 'Scegli cosa vuoi imparare', galaxy: ['Come usare Samsung Galaxy', 'Dall’accensione all’invio di foto e alla soluzione dei problemi'], iphone: 'Dall’accensione a chiamate, foto, testo grande e Siri', wa: 'Messaggi, foto, chiamate vocali e video, e gruppi' },
  ar: { num: ['خطوة', 'في كل مرة'], choose: 'اختر ما تريد تعلّمه', galaxy: ['طريقة استخدام Samsung Galaxy', 'من تشغيل الهاتف إلى إرسال الصور وحل المشكلات'], iphone: 'من التشغيل إلى المكالمات والصور والخط الكبير وSiri', wa: 'الرسائل والصور والمكالمات الصوتية والمرئية والمجموعات' },
  ru: { num: ['По', 'шагу за раз'], choose: 'Выберите, чему хотите научиться', galaxy: ['Как пользоваться Samsung Galaxy', 'От включения до отправки фото и решения проблем'], iphone: 'От включения до звонков, фото, крупного шрифта и Siri', wa: 'Сообщения, фото, аудио- и видеозвонки, группы' },
  tr: { num: ['Her seferde', 'adım'], choose: 'Öğrenmek istediğinizi seçin', galaxy: ['Samsung Galaxy Nasıl Kullanılır', 'Açmaktan fotoğraf göndermeye ve sorun çözmeye kadar'], iphone: 'Açmaktan aramalara, fotoğraflara, büyük yazıya ve Siri’ye kadar', wa: 'Mesajlar, fotoğraflar, sesli ve görüntülü aramalar ve gruplar' },
  ms: { num: ['Hanya', 'langkah sekali'], choose: 'Pilih apa yang anda mahu pelajari', galaxy: ['Cara Guna Samsung Galaxy', 'Dari menghidupkan telefon hingga menghantar foto dan menyelesaikan masalah'], iphone: 'Dari menghidupkan iPhone hingga panggilan, foto, tulisan besar dan Siri', wa: 'Mesej, foto, panggilan suara dan video, serta kumpulan' },
  fil: { num: ['Bawat beses', 'hakbang'], choose: 'Piliin ang gusto mong matutunan', galaxy: ['Paano Gamitin ang Samsung Galaxy', 'Mula sa pag-on hanggang sa pagpapadala ng larawan at pag-aayos ng problema'], iphone: 'Mula sa pag-on hanggang sa tawag, larawan, malaking letra at Siri', wa: 'Mensahe, larawan, voice at video call, at mga grupo' },
  bn: { num: ['একবারে', 'ধাপ'], choose: 'কী শিখতে চান, বেছে নিন', galaxy: ['Samsung Galaxy কীভাবে চালাবেন', 'চালু করা থেকে ছবি পাঠানো আর সমস্যা সমাধান পর্যন্ত'], iphone: 'চালু করা থেকে কল, ছবি, বড় লেখা আর Siri পর্যন্ত', wa: 'মেসেজ, ছবি, ভয়েস ও ভিডিও কল, আর গ্রুপ' },
};

// 과정 카드 아이콘(Lucide, 한국어 첫 화면 카드와 같은 모양): 갤럭시 · 아이폰 · WhatsApp(말풍선)
const lu = (d) => `<svg class="gc__ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${d}</svg>`;
const CARD_ICONS = {
  galaxy: lu('<rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/>'),
  iphone: lu('<rect width="14" height="20" x="5" y="2" rx="3" ry="3"/><path d="M10 5h4"/>'),
  wa: lu('<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>'),
  msg: lu('<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/><path d="M8 12h.01M12 12h.01M16 12h.01"/>'),
  yt: lu('<circle cx="12" cy="12" r="10"/><path d="M9 9.003a1 1 0 0 1 1.517-.859l4.997 2.997a1 1 0 0 1 0 1.718l-4.997 2.997A1 1 0 0 1 9 14.996z"/>'),
};
const CHEV = '<svg class="gc__chev" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/** 숫자 블록(한국어 첫 화면과 같은 초록 블록) */
export function heroNum(lang) {
  const n = (HOME_CARDS[lang] ?? HOME_CARDS.en).num;
  return `<p class="numblock numblock--hero" aria-hidden="true"><small>${esc(n[0])}</small><b>1</b><small>${esc(n[1])}</small></p>`;
}

/** ‘배우고 싶은 교육을 고르세요’ + 과정 카드. items: [{ key: 'galaxy'|'iphone'|'wa', href, title, desc, fam }] */
export function homeCards(lang, items) {
  const c = HOME_CARDS[lang] ?? HOME_CARDS.en;
  return `<h2 class="gc-h">${esc(c.choose)}</h2>
<ul class="gc-grid">
${items.map((it, i) => `  <li><a class="gc gc--${it.fam}" href="${it.href}"${it.attrs ?? ''}><span class="gc__tile">${CARD_ICONS[it.key]}<span class="gc__num" aria-hidden="true">${i + 1}</span></span><span class="gc__body"><span class="gc__title">${esc(it.title)}</span><span class="gc__desc">${esc(it.desc)}</span></span>${CHEV}</a></li>`).join('\n')}
</ul>`;
}
