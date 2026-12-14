// YouTube lessons, chapters 11–20 (everyday use, safety and settings, Premium, creating).
// Based on YouTube Help (support.google.com/youtube) and the YouTube / YouTube Studio apps on Galaxy and iPhone.
import { tap, on, pick, say, ic, home, phone, store, search, watch, list, sheet, shorts, you, info, share, camera, studio, channel, form, V1, V2, VIDEO_MENU, YOU_SETTINGS, GENERAL } from './dsl.mjs';

const W1 = watch();
const HOME_MENU = home({ menu: VIDEO_MENU });
const SAVE_SHEET = (checked = false) => sheet([{ label: 'Watch later', checkbox: false }, { label: 'Cooking', checkbox: checked }, { label: 'New playlist', icon: 'list' }], 'Save video to…');
const HISTORY = list('History', [{ label: V1.title, sub: 'Mom’s Kitchen · 12:05', icon: 'vid' }, { label: V2.title, sub: 'Nature Walks · 6:40', icon: 'vid' }], { icons: ['search', 'dots'] });
const HISTORY_MENU = list('History', [{ label: V1.title, sub: 'Mom’s Kitchen · 12:05', icon: 'vid' }], { icons: ['search', 'dots'], sheet: sheet([{ label: 'Clear all watch history', icon: 'history' }, { label: 'Pause watch history', icon: 'clock' }, { label: 'Manage all history', icon: 'gear' }]) });
const PLAYLIST = list('Cooking', [{ label: V1.title, sub: 'Mom’s Kitchen · 12:05', icon: 'vid' }, { label: 'Soft tofu stew for beginners', sub: 'Mom’s Kitchen · 9:30', icon: 'vid' }], { icons: ['dots'] });
const TV_SETTINGS = list('Settings', [{ label: 'General', icon: 'gear' }, { label: 'Watch on TV', icon: 'tv' }, { label: 'Notifications', icon: 'bell' }, { label: 'Data saving', icon: 'download' }]);
const PRIVACY = list('Privacy', [{ label: 'Keep all my subscriptions private', toggle: false }, { label: 'Keep all my saved playlists private', toggle: true }]);
const EDIT = form({ title: 'Edit channel', photo: true, fields: [{ label: 'Name', value: 'Anna’s Garden', raw: true }, { label: 'Handle', value: '@annasgarden', raw: true }, { label: 'Description', placeholder: 'Tell viewers about your channel', tall: true }] });
const DETAILS = (x = {}) => form({ title: 'Add details', button: 'Next', thumb: 2, fields: [{ label: 'Title', placeholder: 'Create a title', ...(x.title ?? {}) }, { label: 'Description', placeholder: 'Add description', ...(x.desc ?? {}) }, { label: 'Visibility', value: 'Private', select: true, ...(x.vis ?? {}) }], sheet: x.sheet });
const MY_CH = channel({});

export const CHAPTERS_B = [
  { key: 'library', ko: '동영상 저장하고 다시 보기', en: 'Saving videos to watch again', lessons: [
    { slug: 'watch-later', ko: '나중에 볼 동영상에 저장하기', en: 'Save to Watch later', steps: [
      ic('more', home(), null, `More on ${V1.title}`),
      tap('Save to Watch later', HOME_MENU),
      say('저장한 동영상은 내 페이지의 “나중에 볼 동영상”에서 볼 수 있어요.', 'Find it later under “Watch later” on your “You” page.', you(), 'Watch later'),
    ] },
    { slug: 'watch-history', ko: '시청 기록 보기', en: 'See your watch history', steps: [
      tap('You tab', home()),
      tap('View all', you(), ['“기록” 오른쪽에 있어요.', 'It is next to “History”.']),
      say('본 동영상이 최근 것부터 나와요. 누르면 다시 볼 수 있어요.', 'Videos you watched are listed, newest first. Tap one to watch again.', HISTORY, V1.title),
    ] },
    { slug: 'create-playlist', ko: '재생목록 만들기', en: 'Create a playlist', steps: [
      tap('Save', W1),
      tap('New playlist', watch({ sheet: SAVE_SHEET() })),
      say('재생목록 이름을 쓰세요. 예: 요리', 'Type a name for the playlist. For example: Cooking', form({ title: 'New playlist', button: 'Create', fields: [{ label: 'Title', value: 'Cooking', active: true }, { label: 'Visibility', value: 'Private', select: true }] }), 'Title', ['“비공개”로 두면 나만 볼 수 있어요.', '“Private” means only you can see it.']),
      tap('Create', form({ title: 'New playlist', button: 'Create', fields: [{ label: 'Title', value: 'Cooking' }, { label: 'Visibility', value: 'Private', select: true }] })),
    ] },
    { slug: 'add-to-playlist', ko: '재생목록에 동영상 넣기', en: 'Add a video to a playlist', steps: [
      tap('Save', W1),
      pick('Cooking', watch({ sheet: SAVE_SHEET(true) }), ['네모에 체크 표시가 생기면 저장된 거예요.', 'A check mark means it is saved.']),
    ] },
    { slug: 'remove-from-playlist', ko: '재생목록에서 동영상 빼기', en: 'Remove a video from a playlist', steps: [
      tap('Playlists', you()),
      say('재생목록 안에서 뺄 동영상을 꾹 누르거나, 오른쪽 점 세 개를 누르세요.', 'In the playlist, touch and hold the video, or tap the three dots next to it.', PLAYLIST, V1.title),
      tap('Remove from Cooking', list('Cooking', [{ label: V1.title, sub: 'Mom’s Kitchen · 12:05', icon: 'vid' }], { sheet: sheet(['Add to queue', 'Save to playlist', 'Remove from Cooking', 'Share']) })),
    ] },
  ] },

  { key: 'tv', ko: 'TV에서 유튜브 보기', en: 'Watching YouTube on a TV', lessons: [
    { slug: 'link-tv', ko: '스마트TV와 휴대전화 연결하기(TV 코드)', en: 'Link your phone to a smart TV (TV code)', note: ['TV에 유튜브 앱이 있어야 해요. TV 메뉴 이름은 TV 회사마다 조금 달라요.', 'Your TV needs the YouTube app. TV menu names differ a little by brand.'], steps: [
      say('TV에서 유튜브 앱을 열고 설정의 “TV 코드로 연결”을 고르세요. TV에 숫자 코드가 나와요.', 'On the TV, open YouTube, go to Settings and choose “Link with TV code”. A number code appears.', info('On your TV', ['Open the YouTube app on the TV.', 'Settings › Link with TV code', 'Write down the blue number code.'])),
      tap('You tab', home()),
      ic('gear', you()),
      tap('Watch on TV', TV_SETTINGS),
      tap('Enter TV code', list('Watch on TV', [{ label: 'Enter TV code', icon: 'tv' }, { label: 'Linked TVs', icon: 'cast' }])),
    ] },
    { slug: 'cast-to-tv', ko: 'TV로 동영상 보내기(전송)', en: 'Send a video to the TV (Cast)', note: ['휴대전화와 TV가 같은 와이파이에 연결되어 있어야 해요.', 'Your phone and TV must be on the same Wi-Fi.'], steps: [
      ic('cast', W1),
      tap('Living room TV', { v: 'tv' }),
      say('TV에서 동영상이 재생돼요. 휴대전화로 다른 앱을 써도 계속 나와요.', 'The video plays on the TV. It keeps playing even if you use other apps on your phone.', info('Playing on Living room TV', ['The phone works like a remote control.', 'You can lock your phone.'])),
    ] },
    { slug: 'tv-control', ko: '휴대전화로 TV 화면 조작하기', en: 'Control the TV with your phone', steps: [
      ic('pause', W1, ['TV에 나오는 동영상이 멈춰요.', 'The video on the TV pauses.']),
      ic('progress', W1),
      say('소리는 휴대전화 옆의 음량 버튼으로 줄이고 키울 수 있어요.', 'Use the volume buttons on the side of your phone to change the TV sound.', info('Volume', ['Press the volume buttons on your phone.', 'The TV sound changes.'])),
    ] },
    { slug: 'disconnect-tv', ko: 'TV 연결 끊기', en: 'Stop casting to the TV', steps: [
      ic('cast', W1),
      tap('Disconnect', { v: 'tv', rows: [{ label: 'Living room TV', icon: 'tv' }, { label: 'Disconnect', icon: 'cast' }] }),
    ] },
    { slug: 'tv-problems', ko: 'TV 연결이 안 될 때', en: 'When the TV will not connect', steps: [
      say('휴대전화와 TV가 같은 와이파이에 연결되어 있는지 확인하세요.', 'Check that the phone and TV use the same Wi-Fi.', info('Check 1: Wi-Fi', ['Phone and TV on the same Wi-Fi network.', 'Mobile data alone does not work for casting.'])),
      say('휴대전화와 TV의 유튜브 앱을 최신 버전으로 업데이트하세요.', 'Update the YouTube app on the phone and on the TV.', info('Check 2: Update', ['Update YouTube on your phone.', 'Update YouTube on your TV.'])),
      say('TV와 인터넷 공유기를 껐다가 1분 뒤 다시 켜 보세요.', 'Turn the TV and the Wi-Fi router off, wait 1 minute, then turn them on.', info('Check 3: Restart', ['Turn off the TV and router.', 'Wait 1 minute.', 'Turn them on and try again.'])),
      say('그래도 안 되면 “TV 코드로 연결”로 다시 연결하세요.', 'If it still fails, link again with “Link with TV code”.', list('Watch on TV', [{ label: 'Enter TV code', icon: 'tv' }, { label: 'Linked TVs', icon: 'cast' }]), 'Enter TV code'),
    ] },
  ] },

  { key: 'settings', ko: '유튜브 설정 관리하기', en: 'Managing YouTube settings', lessons: [
    { slug: 'app-language', ko: '유튜브 언어 바꾸기', en: 'Change the YouTube language', note: ['유튜브 앱은 보통 휴대전화의 언어를 그대로 따라요.', 'The YouTube app usually follows your phone’s language.'], steps: [
      tap('You tab', home()),
      ic('gear', you()),
      tap('General', YOU_SETTINGS),
      tap('App language', GENERAL),
      say('원하는 언어를 고르세요.', 'Choose the language you want.', list('App language', [{ label: 'Device language' }, { label: '한국어', }, { label: 'English' }, { label: 'Español' }]), 'Device language'),
    ], ios: [
      say('아이폰의 “설정” 앱을 여세요.', 'Open the iPhone “Settings” app.', phone('ios'), 'Settings'),
      say('아래로 내려 “앱”을 누른 뒤 “YouTube”를 누르세요.', 'Scroll down, tap “Apps”, then tap “YouTube”.', info('iPhone Settings', ['Settings › Apps › YouTube', 'Older iOS: Settings › YouTube'])),
      say('“언어”를 눌러 원하는 언어를 고르세요.', 'Tap “Language” and choose a language.', info('YouTube › Language', ['Choose a language for this app only.', 'Other apps keep the iPhone language.'])),
    ] },
    { slug: 'notifications', ko: '알림 켜고 끄기', en: 'Turn notifications on or off', steps: [
      tap('You tab', home()),
      ic('gear', you()),
      tap('Notifications', YOU_SETTINGS),
      on('Subscriptions', list('Notifications', [{ label: 'Scheduled digest', sub: 'Get all notifications once a day', toggle: false }, { label: 'Subscriptions', sub: 'Activity from channels you subscribe to', toggle: true }, { label: 'Recommended videos', toggle: false }, { label: 'Activity on my comments', toggle: true }]), ['너무 많으면 “맞춤 동영상”은 끄세요.', 'Too many alerts? Turn off “Recommended videos”.']),
    ] },
    { slug: 'autoplay', ko: '자동재생 끄기', en: 'Turn off Autoplay', steps: [
      tap('You tab', home()),
      ic('gear', you()),
      tap('Autoplay', YOU_SETTINGS),
      say('“다음 동영상 자동재생”을 눌러 끄세요. 동영상이 끝나면 멈춰요.', 'Tap “Autoplay next video” to turn it off. Videos stop when they end.', list('Autoplay', [{ label: 'Autoplay next video', sub: 'Mobile phone/tablet', toggle: false }]), 'Autoplay next video'),
    ] },
    { slug: 'data-saving', ko: '데이터 절약하기', en: 'Save mobile data', steps: [
      tap('You tab', home()),
      ic('gear', you()),
      tap('Data saving', YOU_SETTINGS),
      on('Data saving mode', list('Data saving', [{ label: 'Data saving mode', sub: 'Uses less mobile data', toggle: true }, { label: 'Reduce video quality', toggle: true }, { label: 'Download over Wi-Fi only', toggle: true }]), ['와이파이가 없을 때 화질을 낮춰 데이터를 아껴요.', 'Lowers quality on mobile data to save data.']),
    ] },
    { slug: 'dark-theme', ko: '어두운 화면(테마) 바꾸기', en: 'Use the dark theme', steps: [
      tap('You tab', home()),
      ic('gear', you()),
      tap('General', YOU_SETTINGS),
      tap('Appearance', GENERAL),
      pick('Dark theme', list('General', [{ label: 'Appearance' }], { sheet: sheet(['Use device theme', 'Dark theme', 'Light theme'], 'Appearance') }), ['“기기 테마 사용”은 휴대전화 설정을 따라요.', '“Use device theme” follows your phone setting.']),
    ] },
  ] },

  { key: 'privacy', ko: '개인정보와 시청 기록 관리', en: 'Privacy and history', lessons: [
    { slug: 'clear-watch-history', ko: '시청 기록 지우기', en: 'Clear your watch history', caution: ['시청 기록을 지우면 되돌릴 수 없어요. 추천 동영상도 처음부터 다시 맞춰져요.', 'Clearing history cannot be undone. Recommendations start over.'], steps: [
      tap('You tab', home()),
      tap('View all', you()),
      ic('more', HISTORY),
      tap('Clear all watch history', HISTORY_MENU),
    ] },
    { slug: 'clear-search-history', ko: '검색 기록 지우기', en: 'Clear your search history', steps: [
      ic('search', home()),
      say('지울 검색어를 꾹 누르세요.', 'Touch and hold the search you want to remove.', search({ suggest: [{ label: 'kimchi stew recipe', history: true }, { label: 'morning stretching', history: true }] }), 'kimchi stew recipe'),
      tap('Remove', search({ suggest: [{ label: 'kimchi stew recipe', history: true }, { label: 'morning stretching', history: true }], dialog: { title: 'kimchi stew recipe', text: 'Remove from search history?', buttons: ['Cancel', 'Remove'] } }), ['한꺼번에 지우려면 내 페이지 › 설정 › “모든 기록 관리”에서 지워요.', 'To clear everything, go to You › Settings › “Manage all history”.']),
    ] },
    { slug: 'pause-history', ko: '시청 기록 중지하기', en: 'Pause watch history', steps: [
      tap('You tab', home()),
      tap('View all', you()),
      ic('more', HISTORY),
      tap('Pause watch history', HISTORY_MENU, ['중지하는 동안 본 동영상은 기록에 남지 않아요.', 'Videos you watch while paused are not saved.']),
    ] },
    { slug: 'privacy-settings', ko: '구독·재생목록 비공개 설정', en: 'Keep subscriptions and playlists private', steps: [
      tap('You tab', home()),
      ic('gear', you()),
      tap('Privacy', YOU_SETTINGS),
      on('Keep all my subscriptions private', PRIVACY),
    ] },
    { slug: 'account-security', ko: '구글 계정 보안 지키기', en: 'Protect your Google Account', note: ['유튜브는 구글 계정을 써요. 계정 보안은 구글 계정에서 관리해요.', 'YouTube uses your Google Account. Security is managed in your Google Account.'], steps: [
      tap('You tab', home()),
      ic('name', you()),
      tap('Google Account', list('Accounts', [{ label: 'anna@example.com', sub: 'Anna Lee', icon: 'user' }, { label: 'Google Account', icon: 'lock' }, { label: 'Switch account', icon: 'user' }])),
      say('“보안”에서 “2단계 인증”을 켜세요. 비밀번호가 새도 내 휴대전화로 한 번 더 확인해요.', 'In “Security”, turn on “2-Step Verification”. Even if someone learns your password, your phone must confirm.', info('Google Account › Security', ['Turn on 2-Step Verification.', 'Never tell anyone a verification code.', 'Use a password you use nowhere else.'], true)),
    ] },
  ] },

  { key: 'safety', ko: '안전하게 유튜브 이용하기', en: 'Using YouTube safely', lessons: [
    { slug: 'recognize-ads', ko: '광고 알아보기', en: 'Recognize ads', steps: [
      say('노란 “광고” 표시가 있으면 광고예요. 동영상 내용이 아니에요.', 'A yellow “Ad” label means it is an advertisement, not the video.', watch({ ad: true }), 'Ad label'),
      tap('Skip', watch({ ad: true }), ['몇 초 뒤 “건너뛰기”가 나오는 광고도 있고, 건너뛸 수 없는 광고도 있어요.', 'Some ads show “Skip” after a few seconds. Some cannot be skipped.']),
      say('광고 속 링크로 물건을 사거나 돈을 보내기 전에 꼭 한 번 더 확인하세요.', 'Think twice before buying or sending money through an ad.', info('Ads', ['Ads pay for free YouTube.', '“Sponsored” and “Ad” mean paid content.', 'Check the shop yourself before buying.'])),
    ] },
    { slug: 'avoid-scams', ko: '유튜브 사기 예방하기', en: 'Avoid scams on YouTube', steps: [
      say('“당첨되셨습니다”, “원금 보장 투자” 같은 댓글이나 동영상은 사기일 수 있어요.', '“You won a prize” or “guaranteed investment” comments and videos may be scams.', info('Warning signs', ['Prizes you never entered', 'Guaranteed profits or “double your money”', 'Asking you to message them on another app'], true)),
      say('유명인이나 유튜브 직원이라며 연락처로 연락하라는 댓글은 무시하세요.', 'Ignore comments that claim to be a celebrity or YouTube staff and ask you to contact them.', info('Never share', ['Passwords or verification codes', 'Bank or card numbers', 'Money transfers to strangers'], true)),
      say('의심되면 혼자 결정하지 말고 가족이나 경찰(112)에 먼저 물어보세요.', 'If unsure, ask your family or the police before you decide.', info('If in doubt', ['Stop and do not reply.', 'Ask someone you trust.', 'Report the comment or video.'])),
    ] },
    { slug: 'report-video', ko: '나쁜 동영상 신고하기', en: 'Report a harmful video', steps: [
      ic('more', home(), null, `More on ${V1.title}`),
      tap('Report', HOME_MENU),
      pick('Spam or misleading', list('Report video', [{ label: 'Sexual content' }, { label: 'Violent or repulsive content' }, { label: 'Hateful or abusive content' }, { label: 'Harmful or dangerous acts' }, { label: 'Spam or misleading' }])),
      say('“다음”, “신고”를 차례로 누르면 신고가 끝나요. 누가 신고했는지는 상대에게 알리지 않아요.', 'Tap “Next”, then “Report”. The uploader is not told who reported.', info('Report sent', ['YouTube reviews the video.', 'Your name is not shown to the uploader.'])),
    ] },
    { slug: 'block-channel', ko: '보기 싫은 채널 피하기·사용자 차단', en: 'Avoid a channel and block users', note: ['유튜브에는 특정 채널의 동영상을 완전히 숨기는 버튼이 없어요. “채널 추천 안함”을 쓰면 추천에 잘 나오지 않아요.', 'YouTube has no button that hides a channel completely. “Don’t recommend channel” keeps it out of your recommendations.'], steps: [
      ic('more', home(), null, `More on ${V1.title}`),
      tap('Don’t recommend channel', HOME_MENU),
      say('내 채널에 나쁜 댓글을 다는 사람은 그 사람 채널에서 점 세 개를 누르세요.', 'For someone who leaves bad comments on your channel, open their channel and tap the three dots.', channel({ mine: false, name: 'Spam Account 77', handle: '@spam77 · 0 subscribers', videoTitle: 'Free gift for you' }), 'More'),
      tap('Block user', channel({ mine: false, name: 'Spam Account 77', sheet: sheet(['Share channel', 'Block user', 'Report user']) }), ['차단하면 그 사람이 내 동영상에 댓글을 달 수 없어요.', 'They can no longer comment on your videos.']),
    ] },
    { slug: 'restricted-mode', ko: '제한 모드 켜기', en: 'Turn on Restricted Mode', note: ['제한 모드는 성인용일 수 있는 동영상을 가려 줘요. 모든 동영상을 완벽하게 거르지는 못해요.', 'Restricted Mode hides videos that may be for adults. It is not perfect.'], steps: [
      tap('You tab', home()),
      ic('gear', you()),
      tap('General', YOU_SETTINGS),
      on('Restricted Mode', list('General', [{ label: 'Appearance', sub: 'Use device theme' }, { label: 'App language', sub: 'Device language' }, { label: 'Restricted Mode', sub: 'Hides potentially mature videos', toggle: true }])),
    ] },
  ] },

  { key: 'premium', ko: '유튜브 프리미엄 알아보기', en: 'About YouTube Premium', lessons: [
    { slug: 'free-vs-premium', ko: '무료와 프리미엄(유료) 차이', en: 'Free YouTube vs Premium', prem: true, note: ['요금·혜택은 나라와 가입 방법에 따라 달라요. 가입 화면의 금액을 꼭 확인하세요.', 'Prices and benefits differ by country and how you sign up. Always check the price on the sign-up screen.'], steps: [
      say('무료 유튜브: 동영상 보기, 검색, 구독, 댓글, 쇼츠, 채널 만들기를 모두 할 수 있어요. 대신 광고가 나와요.', 'Free YouTube: watch, search, subscribe, comment, Shorts and your own channel. Ads are shown.', info('Free YouTube', ['Watch and search videos', 'Subscribe, like and comment', 'Make Shorts and videos', 'Ads appear'])),
      say('유튜브 프리미엄(매달 돈을 내요): 광고 없이 보기, 오프라인 저장, 화면을 꺼도 듣기(백그라운드 재생)가 돼요.', 'YouTube Premium (monthly fee): no ads, downloads, and playing with the screen off (background play).', info('YouTube Premium (paid)', ['No ads', 'Download videos to watch offline', 'Background play', 'YouTube Music Premium included'])),
    ] },
    { slug: 'premium-signup', ko: '프리미엄 가입 화면 살펴보기', en: 'The Premium sign-up screen', prem: true, caution: ['가입하면 무료 체험이 끝난 뒤 매달 요금이 나가요. 연습할 때는 결제 버튼을 누르지 마세요.', 'After any free trial, you are charged every month. Do not tap the payment button while practising.'], steps: [
      tap('You tab', home()),
      tap('Get YouTube Premium', you({ rows: [['Get YouTube Premium', 'play'], ['Downloads', 'download']] })),
      say('요금과 무료 체험 기간을 읽어 보세요. 가입하려면 결제 정보가 필요해요.', 'Read the price and the free trial period. Signing up needs payment details.', info('Before you sign up', ['Check the monthly price.', 'Note when the free trial ends.', 'Family and student plans may be cheaper.'], true)),
    ] },
    { slug: 'download-offline', ko: '동영상 오프라인 저장하기', en: 'Download videos to watch offline', prem: true, note: ['오프라인 저장은 주로 프리미엄 기능이에요. 일부 나라에서는 무료 회원도 일부 동영상을 저장할 수 있어요.', 'Downloads are mainly a Premium feature. In some countries free users can download some videos.'], steps: [
      tap('Download', W1),
      pick('Standard (480p)', watch({ sheet: sheet(['High (720p)', 'Standard (480p)', 'Low (144p)'], 'Download quality') })),
      say('저장한 동영상은 내 페이지의 “오프라인 저장 동영상”에 있어요. 인터넷이 없어도 볼 수 있어요.', 'Downloaded videos are under “Downloads” on your “You” page. Watch them without internet.', you(), 'Downloads'),
    ] },
    { slug: 'background-play', ko: '화면 꺼도 계속 듣기(백그라운드 재생)', en: 'Keep playing with the screen off', prem: true, note: ['백그라운드 재생은 프리미엄 기능이에요. 무료로는 앱을 닫으면 멈춰요.', 'Background play is a Premium feature. Without Premium, playback stops when you leave the app.'], steps: [
      tap('You tab', home()),
      ic('gear', you()),
      tap('Background & downloads', list('Settings', [{ label: 'General', icon: 'gear' }, { label: 'Background & downloads', icon: 'download' }, { label: 'Notifications', icon: 'bell' }])),
      pick('Always on', list('Background & downloads', [{ label: 'Background play', sub: 'Always on' }], { sheet: sheet(['Always on', 'Headphones or external speakers', 'Off'], 'Background play') })),
    ] },
    { slug: 'cancel-premium', ko: '프리미엄 해지하기', en: 'Cancel YouTube Premium', prem: true, note: ['해지해도 이미 낸 기간이 끝날 때까지는 프리미엄을 쓸 수 있어요.', 'After canceling, you keep Premium until the end of the period you paid for.'], steps: [
      tap('You tab', home()),
      ic('name', you()),
      tap('Purchases and memberships', list('Accounts', [{ label: 'anna@example.com', sub: 'Anna Lee', icon: 'user' }, { label: 'Purchases and memberships', icon: 'dollar' }, { label: 'Google Account', icon: 'lock' }])),
      tap('Deactivate', list('Purchases and memberships', [{ label: 'YouTube Premium', sub: 'Next billing date: Dec 1' }, { label: 'Deactivate' }]), ['다음 화면에서 “해지 계속”을 누르면 끝나요.', 'On the next screen, tap “Continue to cancel”.']),
    ], ios: [
      say('아이폰에서 앱 스토어로 가입했다면 아이폰 “설정”에서 해지해요. 먼저 “설정”을 여세요.', 'If you signed up through the App Store, cancel in iPhone Settings. Open “Settings”.', phone('ios'), 'Settings'),
      say('맨 위의 내 이름을 누른 뒤 “구독”을 누르세요.', 'Tap your name at the top, then tap “Subscriptions”.', info('iPhone Settings', ['Settings › your name › Subscriptions'])),
      say('“YouTube Premium”을 누르고 “구독 취소”를 누르세요.', 'Tap “YouTube Premium”, then “Cancel Subscription”.', info('Subscriptions', ['YouTube Premium › Cancel Subscription', 'If you signed up on the web or Android, cancel in the YouTube app instead.'])),
    ] },
  ] },

  { key: 'channel', ko: '나만의 유튜브 채널 만들기', en: 'Creating your own channel', lessons: [
    { slug: 'create-channel', ko: '유튜브 채널 만들기', en: 'Create a YouTube channel', note: ['채널 만들기는 무료예요. 만 13세 이상이어야 해요(나라마다 다를 수 있어요).', 'Creating a channel is free. You must be at least 13 (may differ by country).'], steps: [
      tap('You tab', home()),
      tap('Create a channel', you()),
      say('채널 이름과 핸들(@로 시작하는 주소)을 확인하세요. 나중에 바꿀 수 있어요.', 'Check the channel name and handle (an address that starts with @). You can change them later.', form({ title: 'Create your channel', button: 'Create channel', photo: true, fields: [{ label: 'Name', value: 'Anna Lee', raw: true }, { label: 'Handle', value: '@annalee', raw: true }] }), 'Name'),
      tap('Create channel', form({ title: 'Create your channel', button: 'Create channel', photo: true, fields: [{ label: 'Name', value: 'Anna Lee', raw: true }, { label: 'Handle', value: '@annalee', raw: true }] })),
    ] },
    { slug: 'channel-name', ko: '채널 이름 바꾸기', en: 'Change your channel name', steps: [
      tap('You tab', home()),
      tap('View channel', you({ channel: true })),
      tap('Edit channel', MY_CH),
      say('“이름” 칸을 눌러 새 이름을 쓰세요.', 'Tap “Name” and type the new name.', EDIT, 'Name', ['이름은 14일 동안 두 번까지 바꿀 수 있어요.', 'You can change the name twice in 14 days.']),
    ] },
    { slug: 'channel-picture', ko: '채널 프로필 사진 바꾸기', en: 'Change your profile picture', steps: [
      tap('Edit channel', MY_CH),
      ic('photo', EDIT),
      say('갤러리(아이폰은 사진)에서 사진을 고른 뒤 “저장”을 누르세요.', 'Choose a photo from your Gallery (Photos on iPhone), then tap “Save”.', info('Profile picture', ['Choose a clear photo or a logo.', 'Do not use other people’s photos.'])),
    ] },
    { slug: 'channel-description', ko: '채널 소개 쓰기', en: 'Write a channel description', steps: [
      tap('Edit channel', MY_CH),
      say('“설명” 칸을 눌러 채널을 소개하는 글을 쓰세요. 예: 베란다 텃밭 이야기를 올려요.', 'Tap “Description” and write about your channel. For example: Stories from my balcony garden.', form({ title: 'Edit channel', photo: true, fields: [{ label: 'Name', value: 'Anna’s Garden', raw: true }, { label: 'Handle', value: '@annasgarden', raw: true }, { label: 'Description', value: 'Stories from my balcony garden.', tall: true, active: true }] }), 'Description', ['전화번호나 집 주소는 쓰지 마세요.', 'Do not write your phone number or home address.']),
    ] },
    { slug: 'channel-handle', ko: '채널 핸들(@주소) 바꾸기', en: 'Change your channel handle', steps: [
      tap('Edit channel', MY_CH),
      say('“핸들” 칸을 눌러 @ 뒤의 이름을 바꾸세요. 이미 쓰이는 핸들은 쓸 수 없어요.', 'Tap “Handle” and change the name after @. Handles already in use are not allowed.', EDIT, 'Handle', ['핸들은 14일 동안 두 번까지 바꿀 수 있어요.', 'You can change your handle twice in 14 days.']),
    ] },
  ] },

  { key: 'upload', ko: '유튜브 동영상 올리기', en: 'Uploading a video', lessons: [
    { slug: 'choose-video', ko: '올릴 동영상 고르기', en: 'Choose a video to upload', steps: [
      ic('create', home()),
      tap('Upload a video', { v: 'create' }),
      say('처음에는 사진·동영상 접근을 허용할지 물어요. “허용”을 누르세요.', 'The first time, you are asked to allow access to photos and videos. Tap “Allow”.', info('Allow access', ['Galaxy: “Allow” lets YouTube see your gallery.', 'You can change this later in phone settings.'])),
      say('올릴 동영상을 누르세요.', 'Tap the video you want to upload.', form({ title: 'Videos', fields: [], thumb: 1 }), 'Video'),
    ], ios: [
      ic('create', home()),
      tap('Upload a video', { v: 'create' }),
      say('사진 접근을 물으면 “전체 접근 허용” 또는 “사진 선택”을 고르세요.', 'When asked about Photos, choose “Allow Full Access” or “Select Photos”.', info('Photos access', ['iPhone: “Allow Full Access” shows all videos.', '“Select Photos” shows only the ones you pick.'])),
      say('올릴 동영상을 누르세요.', 'Tap the video you want to upload.', form({ title: 'Videos', fields: [], thumb: 1 }), 'Video'),
    ] },
    { slug: 'video-title', ko: '동영상 제목 쓰기', en: 'Write a title', steps: [
      tap('Title', DETAILS()),
      say('무슨 동영상인지 알 수 있게 짧게 쓰세요. 예: 첫 토마토 수확', 'Write a short title that says what it is about. For example: My first tomato harvest', DETAILS({ title: { value: 'My first tomato harvest', active: true } }), 'Title'),
    ] },
    { slug: 'video-description', ko: '동영상 설명 쓰기', en: 'Write a description', steps: [
      tap('Description', DETAILS({ title: { value: 'My first tomato harvest' } })),
      say('언제, 어디서, 무엇을 찍었는지 몇 줄로 쓰세요.', 'Write a few lines about what, when and where you filmed.', DETAILS({ title: { value: 'My first tomato harvest' }, desc: { value: 'Picking tomatoes on my balcony in July.', active: true } }), 'Description'),
    ] },
    { slug: 'video-visibility', ko: '공개 범위 정하기(공개·일부 공개·비공개)', en: 'Choose who can see it', steps: [
      tap('Visibility', DETAILS({ title: { value: 'My first tomato harvest' } })),
      pick('Unlisted', DETAILS({ title: { value: 'My first tomato harvest' }, sheet: sheet([{ label: 'Public', value: 'Everyone' }, { label: 'Unlisted', value: 'Anyone with the link' }, { label: 'Private', value: 'Only you' }], 'Visibility') }), ['가족에게만 보여 주려면 “일부 공개”로 하고 링크를 보내세요.', 'To show only family, choose “Unlisted” and send them the link.']),
    ] },
    { slug: 'upload-video', ko: '동영상 업로드하기', en: 'Upload the video', steps: [
      tap('Next', DETAILS({ title: { value: 'My first tomato harvest' }, vis: { value: 'Unlisted' } })),
      pick('No, it’s not made for kids', form({ title: 'Select audience', button: 'Upload video', fields: [], note: 'Is this video made for kids? This is required by law in many countries.', sheet: sheet(['Yes, it’s made for kids', 'No, it’s not made for kids'], 'Audience') })),
      tap('Upload video', form({ title: 'Select audience', button: 'Upload video', fields: [{ label: 'Audience', value: 'No, it’s not made for kids', select: true }] }), ['업로드가 끝날 때까지 앱을 닫지 마세요. 와이파이를 쓰면 좋아요.', 'Keep the app open until the upload finishes. Wi-Fi is best.']),
    ] },
  ] },

  { key: 'makeshorts', ko: '유튜브 쇼츠 만들기', en: 'Making YouTube Shorts', lessons: [
    { slug: 'record-short', ko: '쇼츠 촬영하기', en: 'Record a Short', steps: [
      ic('create', home()),
      tap('Create a Short', { v: 'create' }, ['처음에는 카메라와 마이크 사용을 허용해야 해요.', 'The first time, allow the camera and microphone.']),
      ic('record', camera()),
      ic('done', camera({ recording: true, done: true })),
    ] },
    { slug: 'short-music', ko: '쇼츠에 음악 넣기', en: 'Add music to a Short', steps: [
      tap('Add sound', camera()),
      say('목록에서 마음에 드는 음악을 누르고, 체크 표시를 누르세요.', 'Tap a song you like, then tap the check mark.', info('Add sound', ['Only use music offered in the list.', 'Other music may be blocked for copyright.'])),
    ] },
    { slug: 'short-text', ko: '쇼츠에 글자(자막) 넣기', en: 'Add text to a Short', steps: [
      tap('Text', camera({ mode: 'edit' })),
      say('넣을 글자를 쓰고 “완료”를 누르세요. 글자는 손가락으로 옮길 수 있어요.', 'Type your text and tap “Done”. Drag the text with your finger to move it.', camera({ mode: 'edit', textOn: 'My balcony tomatoes' }), 'Next'),
    ] },
    { slug: 'edit-short', ko: '쇼츠 길이 다듬기(편집)', en: 'Trim a Short', steps: [
      tap('Timeline', camera({ mode: 'edit' })),
      say('양쪽 끝의 손잡이를 밀어 필요 없는 앞뒤 부분을 자르고 “완료”를 누르세요.', 'Drag the handles at both ends to cut what you do not need, then tap “Done”.', info('Timeline', ['Drag the left handle to cut the start.', 'Drag the right handle to cut the end.'])),
    ] },
    { slug: 'post-short', ko: '쇼츠 올리기(게시)', en: 'Post your Short', steps: [
      tap('Next', camera({ mode: 'edit', textOn: 'My balcony tomatoes' })),
      say('설명(제목)을 쓰고 공개 범위를 확인하세요.', 'Write a caption and check the visibility.', form({ title: 'Add details', button: 'Upload Short', thumb: 1, fields: [{ label: 'Caption', value: 'My balcony tomatoes', active: true }, { label: 'Visibility', value: 'Public', select: true }] }), 'Caption'),
      tap('Upload Short', form({ title: 'Add details', button: 'Upload Short', thumb: 1, fields: [{ label: 'Caption', value: 'My balcony tomatoes' }, { label: 'Visibility', value: 'Public', select: true }] })),
    ] },
  ] },

  { key: 'manage', ko: '유튜브 채널 관리하기', en: 'Managing your channel', lessons: [
    { slug: 'youtube-studio', ko: 'YouTube Studio 앱 쓰기', en: 'Use the YouTube Studio app', note: ['YouTube Studio는 유튜브가 만든 무료 채널 관리 앱이에요.', 'YouTube Studio is YouTube’s free app for managing your channel.'], steps: [
      say('플레이 스토어(아이폰은 앱 스토어)에서 “YouTube Studio”를 검색해 설치하세요.', 'Search for “YouTube Studio” in the Play Store (App Store on iPhone) and install it.', info('YouTube Studio', ['Developer: Google LLC', 'Sign in with the same Google Account as your channel.'])),
      say('앱을 열면 채널 요약(대시보드)이 나와요.', 'Open the app. Your channel summary (dashboard) appears.', studio(), 'Dashboard'),
    ] },
    { slug: 'video-views', ko: '조회수 확인하기', en: 'Check your views', steps: [
      tap('Analytics', studio()),
      say('“조회수”에서 최근 28일 동안 몇 번 보았는지 확인하세요.', 'See how many times your videos were watched in the last 28 days under “Views”.', studio({ title: 'Analytics', tab: 'Analytics' }), 'Views'),
    ] },
    { slug: 'subscriber-count', ko: '구독자 수 확인하기', en: 'Check your subscribers', steps: [
      say('대시보드의 “구독자”에서 구독자 수와 늘어난 수를 볼 수 있어요.', 'On the dashboard, “Subscribers” shows your total and how many joined recently.', studio(), 'Subscribers'),
    ] },
    { slug: 'manage-comments', ko: '댓글 관리하기', en: 'Manage comments', steps: [
      tap('Comments', studio()),
      say('댓글 아래 “답글”로 답하거나, 점 세 개를 눌러 삭제하거나 “사용자 차단”을 할 수 있어요.', 'Reply with “Reply”, or tap the three dots to remove a comment or block the user.', studio({ title: 'Comments', tab: 'Comments', cards: [], rows: ['@sunny_days: Lovely tomatoes!', '@spam77: Free gift, message me', 'Held for review'] }), '@spam77: Free gift, message me'),
    ] },
    { slug: 'copyright', ko: '저작권 이해하기', en: 'Understand copyright', steps: [
      say('내가 직접 찍은 영상, 직접 만든 음악과 사진만 올리세요.', 'Upload only videos, music and photos you made yourself.', info('Copyright basics', ['Your own videos: OK', 'TV shows, films, other people’s videos: not OK', 'Songs you bought: still not yours to upload'], true)),
      say('음악이 필요하면 유튜브 스튜디오의 “오디오 보관함”의 무료 음악을 쓰세요.', 'For music, use the free tracks in YouTube Studio’s Audio Library.', info('Audio Library', ['Free music and sound effects', 'Some tracks ask you to credit the artist'])),
      say('저작권 문제로 경고나 소유권 주장을 받으면 Studio의 “콘텐츠”에서 내용을 확인하세요.', 'If you get a copyright claim or strike, check it in Studio under “Content”.', studio({ tab: 'Content' }), 'Content'),
    ] },
  ] },
];
