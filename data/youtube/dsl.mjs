// YouTube lesson helpers. A step is { ko, en, s (screen spec), t (target name), tpl, hko, hen }.
// - tap/on/pick build their sentence from the word drawn on screen, so every language says exactly what the picture shows.
// - ic(): fixed sentences for buttons that are icons without words (magnifying glass, gear, CC …).
// - say(): any other sentence.
// '$MSG' stands for the messenger of the site: KakaoTalk on the Korean site, WhatsApp elsewhere.
const hint = (h) => (h ? { hko: h[0], hen: h[1] } : {});
/** visible word of a target ("Home tab" → "Home") */
export const wordOf = (t) => String(t).replace(/ (tab|chip|button)$/, '');
export const tap = (t, s, h, word) => ({ tpl: 'tap', word: word ?? wordOf(t), t, s, ...hint(h) });
export const on = (t, s, h) => ({ tpl: 'on', word: wordOf(t), t, s, ...hint(h) });
export const pick = (t, s, h) => ({ tpl: 'pick', word: wordOf(t), t, s, ...hint(h) });
export const say = (ko, en, s, t = null, h) => ({ ko, en, s, t, ...hint(h) });

export const ICON = {
  search: ['Search', '오른쪽 위의 돋보기(검색)를 누르세요.', 'Tap the magnifying glass (Search) at the top right.'],
  gear: ['Settings', '오른쪽 위의 톱니바퀴(설정)를 누르세요.', 'Tap the gear (Settings) at the top right.'],
  playerGear: ['Settings', '동영상 위쪽의 톱니바퀴(설정)를 누르세요.', 'Tap the gear (Settings) at the top of the video.'],
  cc: ['Captions', '동영상 위쪽의 CC(자막) 버튼을 누르세요.', 'Tap CC (Captions) at the top of the video.'],
  cast: ['Cast', '동영상 위쪽의 전송 버튼(네모에 물결 모양)을 누르세요.', 'Tap the Cast button (a square with waves) at the top of the video.'],
  bell: ['Notifications', '오른쪽 위의 종 모양(알림)을 누르세요.', 'Tap the bell (Notifications) at the top right.'],
  create: ['Create', '아래 가운데의 + 버튼을 누르세요.', 'Tap the + button at the bottom center.'],
  mic: ['Voice search', '검색창 옆의 마이크를 누르세요.', 'Tap the microphone next to the search box.'],
  filters: ['Search filters', '오른쪽 위의 필터 버튼(줄 두 개)을 누르세요.', 'Tap the filter button (two lines) at the top right.'],
  full: ['Full screen', '동영상 오른쪽 아래의 전체화면 버튼(네 모서리)을 누르세요.', 'Tap Full screen (four corners) at the bottom right of the video.'],
  pause: ['Pause', '동영상 가운데의 일시정지 버튼(두 줄)을 누르세요.', 'Tap Pause (two bars) in the middle of the video.'],
  play: ['Play', '동영상 가운데의 재생 버튼(세모)을 누르세요.', 'Tap Play (triangle) in the middle of the video.'],
  next: ['Next', '오른쪽의 다음 동영상 버튼을 누르세요.', 'Tap Next on the right.'],
  back: ['Back', '왼쪽 위의 뒤로 가기 화살표를 누르세요.', 'Tap the back arrow at the top left.'],
  progress: ['Progress bar', '동영상 아래의 빨간 줄을 원하는 곳까지 밀어 옮기세요.', 'Drag the red line under the video to where you want to watch.'],
  likeShort: ['Like', '오른쪽의 엄지 모양(좋아요)을 누르세요.', 'Tap the thumbs-up (Like) on the right.'],
  like: ['Like', '동영상 아래의 엄지 모양(좋아요)을 누르세요.', 'Tap the thumbs-up (Like) under the video.'],
  commentsShort: ['Comments', '오른쪽의 말풍선(댓글)을 누르세요.', 'Tap the speech bubble (Comments) on the right.'],
  shareShort: ['Share', '오른쪽의 화살표(공유)를 누르세요.', 'Tap the arrow (Share) on the right.'],
  moreShort: ['More', '오른쪽 위의 점 세 개를 누르세요.', 'Tap the three dots at the top right.'],
  more: ['More', '오른쪽 위의 점 세 개를 누르세요.', 'Tap the three dots at the top right.'],
  send: ['Send', '오른쪽의 보내기 버튼을 누르세요.', 'Tap Send on the right.'],
  close: ['Close', '오른쪽 위의 X를 누르세요.', 'Tap the X at the top right.'],
  record: ['Record', '아래 가운데의 빨간 동그라미를 누르세요. 다시 누르면 멈춰요.', 'Tap the red circle at the bottom. Tap it again to stop.'],
  done: ['Done', '오른쪽 아래의 체크 표시(완료)를 누르세요.', 'Tap the check mark (Done) at the bottom right.'],
  bellSub: ['Notification bell', '“구독중” 버튼 왼쪽의 종 모양을 누르세요.', 'Tap the bell on the “Subscribed” button.'],
  name: ['Your name', '맨 위의 내 이름을 누르세요.', 'Tap your name at the top.'],
  photo: ['Profile picture', '동그란 프로필 사진을 누르세요.', 'Tap the round profile picture.'],
};
/** icon step. key from ICON; t overrides the target (e.g. "More on <video>") */
export const ic = (key, s, h, t) => { const [target, ko, en] = ICON[key]; return { ko, en, s, t: t ?? target, icon: key, ...hint(h) }; };

/* ---------- screens ---------- */
export const V1 = { title: 'Easy kimchi stew at home', meta: 'Mom’s Kitchen · 25K views · 3 days ago', dur: '12:05' };
export const V2 = { title: 'Morning walk in the park', meta: 'Nature Walks · 8K views · 1 week ago', dur: '6:40' };
export const SONG = { title: 'Spring Rain (Official Audio)', meta: 'Mina Song · 1.2M views · 2 years ago', dur: '3:52' };
export const SONG2 = { title: 'Mina Song – Greatest Hits Playlist', meta: 'Mina Song · Playlist · 20 videos', dur: '20' };
export const home = (x = {}) => ({ v: 'home', ...x });
export const phone = (os = 'android') => ({ v: 'phone', os });
export const store = (x = {}) => ({ v: 'store', ...x });
export const search = (x = {}) => ({ v: 'search', ...x });
export const watch = (x = {}) => ({ v: 'watch', playing: true, ...x });
export const list = (title, rows, x = {}) => ({ v: 'list', title, rows: rows.map((r) => (typeof r === 'string' ? { label: r } : r)), ...x });
export const sheet = (rows, title, x = {}) => ({ title, rows: rows.map((r) => (typeof r === 'string' ? { label: r } : r)), ...x });
export const shorts = (x = {}) => ({ v: 'shorts', ...x });
export const you = (x = {}) => ({ v: 'you', ...x });
export const subs = (x = {}) => ({ v: 'subs', ...x });
export const form = (x) => ({ v: 'form', ...x });
export const camera = (x = {}) => ({ v: 'camera', ...x });
export const studio = (x = {}) => ({ v: 'studio', ...x });
export const channel = (x = {}) => ({ v: 'channel', ...x });
export const info = (title, lines, warn = false) => ({ v: 'info', title, lines, warn });
export const share = (x = {}) => ({ v: 'share', apps: ['$MSG', 'Messages', 'Email', 'More'], ...x });
export const chat = (x = {}) => ({ v: 'chat', app: '$MSG', name: 'Maria', ...x });

/* player menus */
export const PLAYER_SHEET = sheet([{ label: 'Quality', value: 'Auto (480p)', icon: 'gear' }, { label: 'Playback speed', value: 'Normal', icon: 'clock' }, { label: 'Captions', value: 'Off', icon: 'cc' }, { label: 'Additional settings', icon: 'list' }]);
export const QUALITY_SHEET = sheet(['Auto (recommended)', 'Higher picture quality', 'Data saver', 'Advanced'], 'Quality for current video');
export const SPEED_SHEET = sheet(['0.75x', 'Normal', '1.25x', '1.5x', '2x'], 'Playback speed');
export const CC_SHEET = sheet(['Turn off captions', 'English (auto-generated)', 'Korean (auto-translated)'], 'Captions');
export const VIDEO_MENU = ['Add to queue', 'Save to Watch later', 'Save to playlist', 'Download video', 'Share', 'Not interested', 'Don’t recommend channel', 'Report'];
export const SUB_SHEET = sheet([{ label: 'All', icon: 'bell' }, { label: 'Personalized', icon: 'bell' }, { label: 'None', icon: 'bell' }, { label: 'Unsubscribe', icon: 'user' }]);
export const YOU_SETTINGS = list('Settings', [{ label: 'General', icon: 'gear' }, { label: 'Notifications', icon: 'bell' }, { label: 'Data saving', icon: 'download' }, { label: 'Autoplay', icon: 'vid' }, { label: 'Video quality preferences', icon: 'tune' }, { label: 'Manage all history', icon: 'history' }, { label: 'Privacy', icon: 'lock' }, { label: 'Captions', icon: 'cc' }]);
export const GENERAL = list('General', [{ label: 'Appearance', sub: 'Use device theme' }, { label: 'App language', sub: 'Device language' }, { label: 'Restricted Mode', sub: 'Hides potentially mature videos', toggle: false }, { label: 'Remind me to take a break', toggle: false }]);
