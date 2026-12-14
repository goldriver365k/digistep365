// YouTube lessons, chapters 1–10 (basics + everyday use). Korean and English written together.
// Based on YouTube Help (support.google.com/youtube) and the YouTube app on Galaxy (Android) and iPhone (iOS).
// Lesson: { slug, ko, en, steps, ios?: steps on iPhone when they differ, note?: [ko, en], prem?: true }
import { tap, on, pick, say, ic, home, phone, store, search, watch, list, sheet, shorts, you, subs, info, share, chat, V1, V2, SONG, SONG2, PLAYER_SHEET, QUALITY_SHEET, SPEED_SHEET, CC_SHEET, VIDEO_MENU, SUB_SHEET, YOU_SETTINGS } from './dsl.mjs';

const W1 = watch();
const SUGGEST = [{ label: 'kimchi stew recipe', history: true }, { label: 'morning stretching', history: true }, 'kimchi stew', 'kimchi stew easy'];

export const CHAPTERS_A = [
  { key: 'start', ko: '유튜브 시작하기', en: 'Getting started with YouTube', lessons: [
    { slug: 'install', ko: '유튜브 앱 설치하기', en: 'Install the YouTube app', steps: [
      say('갤럭시에는 유튜브 앱이 처음부터 들어 있는 경우가 많아요. 홈 화면이나 앱 목록에서 먼저 찾아보세요.', 'Many Galaxy phones already have the YouTube app. First look for it on your home screen or in your app list.', phone()),
      tap('Play Store', phone(), ['앱이 없을 때만 설치하면 돼요.', 'Install it only if you cannot find the app.']),
      ic('search', store()),
      say('검색창에 “YouTube”라고 쓰고, 개발자가 “Google LLC”인지 확인하세요.', 'Type “YouTube” and check that the developer is “Google LLC”.', store(), 'Developer name', ['공식 앱만 설치하세요. 문자나 메신저로 받은 링크로 설치하지 마세요.', 'Install only the official app. Never install from a link someone sends you.']),
      tap('Install', store()),
      tap('Open', store({ button: 'Open' })),
    ], ios: [
      tap('App Store', phone('ios')),
      ic('search', store({ os: 'ios' })),
      say('검색창에 “YouTube”라고 쓰고, 개발자가 “Google LLC”인지 확인하세요.', 'Type “YouTube” and check that the developer is “Google LLC”.', store({ os: 'ios' }), 'Developer name', ['공식 앱만 설치하세요. 문자나 메신저로 받은 링크로 설치하지 마세요.', 'Install only the official app. Never install from a link someone sends you.']),
      tap('Get', store({ os: 'ios' }), ['아이폰 잠금 암호나 Face ID로 확인해요. 유튜브 앱은 무료예요.', 'Confirm with your passcode or Face ID. The YouTube app is free.']),
      tap('Open', store({ os: 'ios', button: 'Open' })),
    ] },
    { slug: 'open-app', ko: '유튜브 앱 열기', en: 'Open the YouTube app', steps: [
      tap('YouTube', phone(), ['흰 네모 안에 세모가 있는 아이콘을 찾으세요.', 'Look for the icon with a triangle inside a box.']),
      say('유튜브 첫 화면(홈)이 열려요. 추천 동영상이 아래로 이어져요.', 'The YouTube home screen opens. Recommended videos go down the screen.', home(), 'Home tab'),
    ], ios: [
      tap('YouTube', phone('ios'), ['흰 네모 안에 세모가 있는 아이콘을 찾으세요.', 'Look for the icon with a triangle inside a box.']),
      say('유튜브 첫 화면(홈)이 열려요. 추천 동영상이 아래로 이어져요.', 'The YouTube home screen opens. Recommended videos go down the screen.', home(), 'Home tab'),
    ] },
    { slug: 'update', ko: '유튜브 앱 업데이트하기', en: 'Update the YouTube app', steps: [
      tap('Play Store', phone()),
      ic('search', store({ button: 'Update' })),
      tap('Update', store({ button: 'Update' }), ['“업데이트” 버튼이 없고 “열기”만 보이면 이미 최신 버전이에요.', 'If you only see “Open”, you already have the latest version.']),
      say('업데이트가 끝날 때까지 기다리세요. 와이파이에 연결하면 데이터를 아낄 수 있어요.', 'Wait until the update finishes. Use Wi-Fi to save mobile data.', store({ installing: true })),
    ], ios: [
      tap('App Store', phone('ios')),
      ic('search', store({ os: 'ios', button: 'Update' })),
      tap('Update', store({ os: 'ios', button: 'Update' }), ['“업데이트” 버튼이 없고 “열기”만 보이면 이미 최신 버전이에요.', 'If you only see “Open”, you already have the latest version.']),
      say('업데이트가 끝날 때까지 기다리세요. 와이파이에 연결하면 데이터를 아낄 수 있어요.', 'Wait until the update finishes. Use Wi-Fi to save mobile data.', store({ os: 'ios', installing: true })),
    ] },
    { slug: 'sign-in', ko: '유튜브 로그인하기', en: 'Sign in to YouTube', note: ['로그인하지 않아도 동영상은 볼 수 있어요. 구독·댓글·재생목록은 로그인해야 쓸 수 있어요.', 'You can watch videos without signing in. Subscribing, commenting and playlists need you to sign in.'], steps: [
      say('갤럭시는 휴대전화에 등록된 구글 계정으로 유튜브에 자동으로 로그인되는 경우가 많아요.', 'On Galaxy, YouTube often signs in by itself with the Google Account already on your phone.', info('Your Google Account', ['YouTube uses the Google Account on your phone.', 'You do not need a new password for YouTube.'])),
      tap('You tab', home()),
      say('로그인이 안 되어 있으면 계정 고르기 화면이 나와요. 내 계정을 누르세요.', 'If you are not signed in, a list of accounts appears. Tap your account.', { v: 'account' }, 'anna@example.com', ['이 그림은 연습용이에요. 비밀번호는 내 휴대전화의 실제 화면에서만 넣으세요.', 'This is a practice picture. Type your password only on the real screen of your own phone.']),
    ], ios: [
      tap('You tab', home()),
      say('“로그인”을 누른 뒤 계정 고르기 화면에서 내 구글 계정을 누르세요.', 'Tap “Sign in”, then tap your Google Account in the list.', { v: 'account' }, 'anna@example.com', ['이 그림은 연습용이에요. 비밀번호는 내 휴대전화의 실제 화면에서만 넣으세요.', 'This is a practice picture. Type your password only on the real screen of your own phone.']),
      say('계정이 없으면 “계정 추가”를 눌러 구글 계정으로 로그인하세요.', 'If your account is not there, tap “Add account” and sign in with your Google Account.', { v: 'account' }, 'Add account'),
    ] },
    { slug: 'sign-out', ko: '유튜브 로그아웃하기', en: 'Sign out of YouTube', note: ['갤럭시에서는 휴대전화의 구글 계정이 그대로 남고, 유튜브만 로그아웃 상태로 써요.', 'On Galaxy, the Google Account stays on your phone. Only YouTube is used signed out.'], steps: [
      tap('You tab', home()),
      ic('name', you(), ['이름 아래의 “계정 전환”을 눌러도 돼요.', 'You can also tap “Switch account” under your name.']),
      tap('Use YouTube signed out', list('Accounts', [{ label: 'anna@example.com', sub: 'Anna Lee', icon: 'user' }, { label: 'Add account', icon: 'user' }, { label: 'Manage accounts on this device', icon: 'gear' }, { label: 'Use YouTube signed out', icon: 'lock' }])),
    ], ios: [
      tap('You tab', home()),
      ic('name', you(), ['이름 아래의 “계정 전환”을 눌러도 돼요.', 'You can also tap “Switch account” under your name.']),
      tap('Sign out', list('Accounts', [{ label: 'anna@example.com', sub: 'Anna Lee', icon: 'user' }, { label: 'Add account', icon: 'user' }, { label: 'Sign out', icon: 'lock' }])),
    ] },
  ] },

  { key: 'screen', ko: '유튜브 화면 이해하기', en: 'Understanding the YouTube screen', lessons: [
    { slug: 'home-screen', ko: '유튜브 홈 화면 알아보기', en: 'The YouTube home screen', steps: [
      say('“홈”은 나에게 추천하는 동영상이 나오는 첫 화면이에요.', '“Home” is the first screen. It shows videos picked for you.', home(), 'Home tab'),
      say('위쪽의 주제 버튼을 누르면 그 주제의 동영상만 볼 수 있어요.', 'Tap a topic at the top to see only videos about it.', home(), 'Music chip'),
      say('보고 싶은 동영상의 그림을 누르면 바로 재생돼요.', 'Tap a video picture to start watching.', home(), V1.title),
    ] },
    { slug: 'search-button', ko: '검색 버튼 찾기', en: 'Find the search button', steps: [
      ic('search', home()),
      say('검색창이 열리고 자판이 나와요. 보고 싶은 것을 글자로 쓰면 돼요.', 'The search box opens with the keyboard. Type what you want to watch.', search({ suggest: SUGGEST }), 'Search box'),
    ] },
    { slug: 'subscriptions-tab', ko: '구독 화면 알아보기', en: 'The Subscriptions screen', steps: [
      tap('Subscriptions tab', home()),
      say('위쪽에 내가 구독한 채널들이 동그랗게 보여요.', 'The channels you subscribe to appear in circles at the top.', subs(), 'Mom’s Kitchen'),
      say('아래에는 구독한 채널의 새 동영상이 나와요.', 'New videos from those channels appear below.', subs(), V1.title),
    ] },
    { slug: 'shorts-tab', ko: 'Shorts 화면 알아보기', en: 'The Shorts screen', steps: [
      tap('Shorts tab', home()),
      say('Shorts는 1~3분 이내의 짧은 세로 동영상이에요. 화면을 위로 밀면 다음 동영상이 나와요.', 'Shorts are short, upright videos, up to about 3 minutes. Swipe up to see the next one.', shorts({ swipe: true }), 'Video'),
    ] },
    { slug: 'you-tab', ko: '내 페이지 알아보기', en: 'The “You” page', steps: [
      tap('You tab', home()),
      say('“기록”에는 내가 본 동영상이 순서대로 남아요.', '“History” keeps the videos you watched, newest first.', you(), 'History'),
      say('“재생목록”에는 저장한 동영상 모음이 있어요.', '“Playlists” holds the videos you saved.', you(), 'Playlists'),
      ic('gear', you(), ['유튜브의 여러 설정은 여기에서 바꿔요.', 'You change YouTube settings here.']),
    ] },
  ] },

  { key: 'search', ko: '동영상 검색하기', en: 'Searching for videos', lessons: [
    { slug: 'search-text', ko: '글자로 동영상 검색하기', en: 'Search by typing', steps: [
      ic('search', home()),
      say('검색창에 보고 싶은 것을 쓰세요. 예: 김치찌개', 'Type what you want to watch. For example: kimchi stew', search({ query: 'kimchi stew', suggest: ['kimchi stew', 'kimchi stew easy', 'kimchi stew recipe'] }), 'Search box'),
      tap('kimchi stew easy', search({ query: 'kimchi stew', suggest: ['kimchi stew', 'kimchi stew easy', 'kimchi stew recipe'] }), ['자판의 검색(돋보기) 키를 눌러도 돼요.', 'You can also press the search key on the keyboard.']),
      say('찾은 동영상 가운데 보고 싶은 것을 누르세요.', 'Tap the video you want to watch.', search({ query: 'kimchi stew easy', results: [V1, V2] }), V1.title),
    ] },
    { slug: 'voice-search', ko: '말로 동영상 검색하기(음성 검색)', en: 'Search with your voice', steps: [
      ic('search', home()),
      ic('mic', search({ suggest: SUGGEST }), ['처음 한 번은 마이크 사용을 허용할지 물어요. “허용”을 누르세요.', 'The first time, you are asked to allow the microphone. Tap “Allow”.']),
      say('“듣는 중…”이 보이면 찾고 싶은 것을 또박또박 말하세요.', 'When you see “Listening…”, say what you want to find clearly.', search({ listening: true }), 'Microphone'),
      say('말한 내용으로 찾은 동영상이 나와요.', 'Videos matching what you said appear.', search({ query: 'morning walk', results: [V2, V1] }), V2.title),
    ] },
    { slug: 'search-filters', ko: '검색 필터로 원하는 동영상 고르기', en: 'Use search filters', steps: [
      say('먼저 검색하세요. 결과 화면이 나와요.', 'First search for something. The results appear.', search({ query: 'kimchi stew', results: [V1, V2] }), 'Search box'),
      ic('filters', search({ query: 'kimchi stew', results: [V1, V2] })),
      pick('Upload date', search({ query: 'kimchi stew', results: [V1, V2], filterSheet: [{ label: 'Sort by', value: 'Relevance' }, { label: 'Type', value: 'All' }, { label: 'Upload date', value: 'Any time' }, { label: 'Duration', value: 'Any' }] }), ['“이번 주”를 고르면 최근 동영상만 나와요.', 'Choose “This week” to see only recent videos.']),
    ] },
    { slug: 'search-channel', ko: '채널 이름으로 검색하기', en: 'Search for a channel', steps: [
      ic('search', home()),
      say('채널 이름을 쓰세요. 예: Mom’s Kitchen', 'Type the channel name. For example: Mom’s Kitchen', search({ query: 'Mom’s Kitchen', suggest: ['Mom’s Kitchen', 'Mom’s Kitchen kimchi'] }), 'Search box'),
      tap('Mom’s Kitchen', search({ query: 'Mom’s Kitchen', suggest: ['Mom’s Kitchen', 'Mom’s Kitchen kimchi'] })),
      say('결과 맨 위의 동그란 채널 그림을 누르면 그 채널로 가요.', 'Tap the round channel picture at the top of the results to open the channel.', { v: 'channel', mine: false, name: 'Mom’s Kitchen', handle: '@momskitchen · 182K subscribers · 340 videos', videoTitle: V1.title }, 'Channel name'),
    ] },
    { slug: 'search-history', ko: '검색 기록 다시 보기', en: 'Use your search history', steps: [
      ic('search', home()),
      say('시계 모양이 붙은 줄은 전에 검색한 말이에요. 누르면 다시 검색돼요.', 'Rows with a clock are things you searched before. Tap one to search again.', search({ suggest: SUGGEST }), 'kimchi stew recipe'),
      say('지우고 싶은 기록은 꾹 누른 뒤 “삭제”를 누르세요.', 'To remove one, touch and hold it, then tap “Remove”.', search({ suggest: SUGGEST }), 'morning stretching'),
    ] },
  ] },

  { key: 'watch', ko: '동영상 시청하기', en: 'Watching videos', lessons: [
    { slug: 'play-video', ko: '동영상 재생하기', en: 'Play a video', steps: [
      tap(V1.title, home(), ['동영상 그림이나 제목을 누르면 돼요.', 'Tap the picture or the title.']),
      say('동영상이 위쪽에서 재생돼요. 아래에는 제목과 채널 이름이 나와요.', 'The video plays at the top. The title and channel are below.', W1, 'Channel name'),
    ] },
    { slug: 'pause-video', ko: '동영상 멈추기(일시정지)', en: 'Pause a video', steps: [
      say('재생 중인 동영상을 한 번 누르세요. 버튼들이 나타나요.', 'Tap the playing video once. The buttons appear.', watch({ controls: false }), 'Video'),
      ic('pause', W1),
      ic('play', watch({ playing: false }), ['다시 누르면 멈춘 곳부터 이어서 재생돼요.', 'Tap it again to keep watching from the same place.']),
    ] },
    { slug: 'full-screen', ko: '전체화면으로 크게 보기', en: 'Watch in full screen', steps: [
      ic('full', W1),
      say('휴대전화를 옆으로 돌리면 화면 가득 크게 보여요.', 'Turn your phone sideways to fill the screen.', watch({ full: true, controls: false }), 'Video'),
      say('다시 작게 보려면 동영상을 누른 뒤 오른쪽 아래 버튼을 한 번 더 누르세요.', 'To go back, tap the video, then tap the same button at the bottom right again.', watch({ full: true }), 'Full screen'),
    ] },
    { slug: 'skip-forward', ko: '앞뒤로 이동하기(10초 건너뛰기)', en: 'Skip forward or back', steps: [
      say('동영상 오른쪽을 빠르게 두 번 톡톡 누르면 10초 앞으로 가요.', 'Double-tap the right side of the video to skip ahead 10 seconds.', watch({ seek: true }), 'Right side of the video'),
      say('왼쪽을 두 번 누르면 10초 뒤로 가요.', 'Double-tap the left side to go back 10 seconds.', watch({ seek: true }), 'Left side of the video'),
      ic('progress', W1),
    ] },
    { slug: 'resume', ko: '보던 동영상 이어서 보기', en: 'Continue a video you started', steps: [
      tap('You tab', home()),
      say('“기록”에 보던 동영상이 있어요. 그림 아래 빨간 줄은 어디까지 봤는지 알려 줘요.', 'Videos you started are in “History”. The red line under a picture shows how far you watched.', you(), 'History'),
      say('동영상을 누르면 멈춘 곳부터 이어서 재생돼요.', 'Tap the video. It continues where you stopped.', watch({ time: '6:12 / 12:05' }), 'Pause', ['로그인해 있어야 다른 기기에서도 이어 볼 수 있어요.', 'Sign in to continue on your other devices too.']),
    ] },
  ] },

  { key: 'comfort', ko: '동영상 보기 편하게 설정하기', en: 'Making videos easier to watch', lessons: [
    { slug: 'captions-on', ko: '자막 켜기', en: 'Turn on captions', note: ['자막은 동영상을 올린 사람이 넣었거나 자동으로 만들어진 경우에만 나와요. CC 버튼이 없으면 자막이 없는 동영상이에요.', 'Captions appear only if the creator added them or they were made automatically. No CC button means the video has no captions.'], steps: [
      say('동영상을 한 번 누르세요.', 'Tap the video once.', watch({ controls: false }), 'Video'),
      ic('cc', W1),
      say('화면 아래에 자막이 나와요. 끄려면 CC를 한 번 더 누르세요.', 'Captions appear at the bottom. Tap CC again to turn them off.', watch({ captions: 'First, wash the kimchi well.', controls: false }), 'Video'),
    ] },
    { slug: 'caption-settings', ko: '자막 설정하기(언어·글씨 크기)', en: 'Caption settings (language and size)', steps: [
      say('동영상을 한 번 누르세요.', 'Tap the video once.', watch({ controls: false }), 'Video'),
      ic('playerGear', W1),
      tap('Captions', watch({ sheet: PLAYER_SHEET })),
      pick('Korean (auto-translated)', watch({ sheet: CC_SHEET }), ['자동 번역 자막은 틀린 곳이 있을 수 있어요.', 'Auto-translated captions may have mistakes.']),
      say('글씨 크기는 내 페이지 › 설정 › 자막 › “자막 크기 및 스타일”에서 바꿔요.', 'To change the text size, go to You › Settings › Captions › “Caption size and style”.', list('Caption size and style', [{ label: 'Text size', value: '150%' }, { label: 'Caption style', value: 'White on black' }]), 'Text size', ['안드로이드는 휴대전화의 자막 설정, 아이폰은 “손쉬운 사용 › 자막 및 설명”에서 바꿀 수도 있어요.', 'You can also use the phone’s caption settings (Android) or Accessibility › Subtitles & Captioning (iPhone).']),
    ] },
    { slug: 'video-quality', ko: '화질 바꾸기', en: 'Change video quality', steps: [
      say('동영상을 한 번 누르세요.', 'Tap the video once.', watch({ controls: false }), 'Video'),
      ic('playerGear', W1),
      tap('Quality', watch({ sheet: PLAYER_SHEET })),
      pick('Higher picture quality', watch({ sheet: QUALITY_SHEET }), ['화질이 높을수록 데이터를 많이 써요. 와이파이에서 보세요.', 'Higher quality uses more data. Watch on Wi-Fi.']),
    ] },
    { slug: 'playback-speed', ko: '재생 속도 바꾸기', en: 'Change playback speed', steps: [
      say('동영상을 한 번 누르세요.', 'Tap the video once.', watch({ controls: false }), 'Video'),
      ic('playerGear', W1),
      tap('Playback speed', watch({ sheet: PLAYER_SHEET })),
      pick('0.75x', watch({ sheet: SPEED_SHEET }), ['말이 빠르면 0.75배로 천천히, 다시 “보통”을 고르면 원래 속도예요.', '0.75x is slower. Choose “Normal” to go back.']),
    ] },
    { slug: 'screen-rotation', ko: '화면 방향 바꾸기(가로·세로)', en: 'Turn the screen sideways', note: ['화면이 돌아가지 않으면 휴대전화의 화면 방향 설정을 확인하세요.', 'If the screen does not turn, check your phone’s rotation setting.'], steps: [
      say('화면 위에서 아래로 밀어 빠른 설정 창을 여세요.', 'Swipe down from the top of the screen to open the quick panel.', info('Galaxy quick panel', ['Swipe down from the top with one finger.', 'Find “Auto rotate” or “Portrait”.'])),
      say('“자동 회전”을 눌러 켜세요. “세로”라고 쓰여 있으면 잠겨 있는 거예요.', 'Tap “Auto rotate” to turn it on. If it says “Portrait”, rotation is locked.', info('Auto rotate', ['On: the screen turns with your phone.', 'Portrait: the screen stays upright.'])),
      say('유튜브로 돌아가 휴대전화를 옆으로 돌리세요.', 'Go back to YouTube and turn your phone sideways.', watch({ full: true, controls: false }), 'Video'),
    ], ios: [
      say('화면 오른쪽 위 모서리에서 아래로 밀어 제어 센터를 여세요.', 'Swipe down from the top-right corner to open Control Center.', info('iPhone Control Center', ['Swipe down from the top-right corner.', 'Find the lock with a round arrow.'])),
      say('자물쇠에 둥근 화살표가 있는 “화면 방향 잠금”이 빨간색이면 눌러서 끄세요.', 'If “Portrait Orientation Lock” (a lock with a round arrow) is red, tap it to turn it off.', info('Portrait Orientation Lock', ['Red: the screen stays upright.', 'Grey: the screen turns with your iPhone.'])),
      say('유튜브로 돌아가 아이폰을 옆으로 돌리세요.', 'Go back to YouTube and turn your iPhone sideways.', watch({ full: true, controls: false }), 'Video'),
    ] },
  ] },

  { key: 'subscribe', ko: '좋아하는 채널 구독하기', en: 'Subscribing to channels', lessons: [
    { slug: 'subscribe', ko: '채널 구독하기', en: 'Subscribe to a channel', note: ['구독은 무료예요. 돈이 드는 “가입(멤버십)” 버튼과 헷갈리지 마세요.', 'Subscribing is free. Do not confuse it with the paid “Join” (membership) button.'], steps: [
      say('좋아하는 채널의 동영상을 여세요.', 'Open a video from a channel you like.', W1, 'Channel name'),
      tap('Subscribe', W1),
      say('버튼이 “구독중”으로 바뀌면 끝이에요. 이 채널의 새 동영상을 쉽게 볼 수 있어요.', 'The button changes to “Subscribed”. Now you can easily see this channel’s new videos.', watch({ subscribed: true }), 'Subscribed'),
    ] },
    { slug: 'unsubscribe', ko: '구독 취소하기', en: 'Unsubscribe from a channel', steps: [
      tap('Subscribed', watch({ subscribed: true })),
      tap('Unsubscribe', watch({ subscribed: true, sheet: SUB_SHEET })),
      tap('Unsubscribe', watch({ subscribed: true, dialog: { title: 'Unsubscribe from Mom’s Kitchen?', text: 'You will no longer see this channel in your Subscriptions.', buttons: ['Cancel', 'Unsubscribe'] } })),
    ] },
    { slug: 'subscription-list', ko: '구독한 채널 목록 보기', en: 'See your subscriptions', steps: [
      tap('Subscriptions tab', home()),
      tap('All', subs()),
      say('구독한 채널이 모두 나와요. 채널을 누르면 그 채널로 가요.', 'All your channels are listed. Tap one to open it.', list('All subscriptions', [{ label: 'Garden Diary', icon: 'user' }, { label: 'Health Tips', icon: 'user' }, { label: 'Mom’s Kitchen', icon: 'user' }, { label: 'Nature Walks', icon: 'user' }], { icons: ['dots'] }), 'Mom’s Kitchen'),
    ] },
    { slug: 'channel-notifications', ko: '새 동영상 알림 받기', en: 'Get notified about new videos', note: ['휴대전화 설정에서 유튜브 알림이 꺼져 있으면 알림이 오지 않아요.', 'If YouTube notifications are off in your phone settings, no alerts arrive.'], steps: [
      ic('bellSub', watch({ subscribed: true })),
      pick('All', watch({ subscribed: true, sheet: SUB_SHEET }), ['“전체”는 새 동영상마다, “맞춤설정됨”은 가끔, “없음”은 알림이 안 와요.', '“All” alerts you for every new video, “Personalized” sometimes, “None” never.']),
    ] },
    { slug: 'latest-videos', ko: '구독 채널의 최신 동영상 보기', en: 'Watch the newest videos', steps: [
      tap('Subscriptions tab', home()),
      tap('Today chip', subs(), ['“오늘”은 오늘 올라온 동영상만 보여 줘요.', '“Today” shows only videos posted today.']),
      say('보고 싶은 새 동영상을 누르세요.', 'Tap a new video to watch it.', subs({ chipOn: 'Today' }), V1.title),
    ] },
  ] },

  { key: 'like', ko: '좋아요와 댓글 사용하기', en: 'Likes and comments', lessons: [
    { slug: 'like-video', ko: '좋아요 누르기', en: 'Like a video', steps: [
      ic('like', W1),
      say('엄지 모양이 색칠되면 “좋아요”가 된 거예요. 좋아요한 동영상은 내 페이지에 모여요.', 'The thumb fills in. Liked videos are collected on your “You” page.', watch({ liked: true }), 'Like', ['한 번 더 누르면 취소돼요.', 'Tap again to undo.']),
    ] },
    { slug: 'write-comment', ko: '댓글 쓰기', en: 'Write a comment', note: ['댓글은 누구나 볼 수 있어요. 전화번호·주소 같은 개인정보는 쓰지 마세요.', 'Anyone can read comments. Never write your phone number or address.'], steps: [
      tap('Comments', W1),
      tap('Add a comment', watch({ panel: {} })),
      say('하고 싶은 말을 쓰세요. 예: 잘 봤습니다. 감사합니다!', 'Type your message. For example: Thank you for the video!', watch({ panel: { typing: 'Thank you for the video!' } }), 'Add a comment'),
      ic('send', watch({ panel: { typing: 'Thank you for the video!' } })),
    ] },
    { slug: 'edit-comment', ko: '내 댓글 고치기', en: 'Edit your comment', steps: [
      say('내 댓글 오른쪽의 점 세 개를 누르세요.', 'Tap the three dots next to your comment.', watch({ panel: { comments: [{ who: '@annalee', text: 'Thank you!', mine: true }, { who: '@greenleaf', text: 'I tried it today and my family loved it.' }] } }), 'More on my comment'),
      tap('Edit', watch({ panel: { comments: [{ who: '@annalee', text: 'Thank you!', mine: true }], menu: ['Edit', 'Delete'] } })),
      say('글자를 고친 뒤 보내기 버튼을 누르세요.', 'Fix the words, then tap Send.', watch({ panel: { comments: [{ who: '@annalee', text: 'Thank you!', mine: true }], typing: 'Thank you for the video!' } }), 'Send'),
    ] },
    { slug: 'delete-comment', ko: '내 댓글 지우기', en: 'Delete your comment', steps: [
      say('내 댓글 오른쪽의 점 세 개를 누르세요.', 'Tap the three dots next to your comment.', watch({ panel: { comments: [{ who: '@annalee', text: 'Thank you for the video!', mine: true }, { who: '@greenleaf', text: 'I tried it today and my family loved it.' }] } }), 'More on my comment'),
      tap('Delete', watch({ panel: { comments: [{ who: '@annalee', text: 'Thank you for the video!', mine: true }], menu: ['Edit', 'Delete'] } })),
      tap('Delete', watch({ panel: { comments: [{ who: '@annalee', text: 'Thank you for the video!', mine: true }] }, dialog: { title: 'Delete comment?', text: 'Delete your comment permanently?', buttons: ['Cancel', 'Delete'] } })),
    ] },
    { slug: 'reply-comment', ko: '댓글에 답글 달기', en: 'Reply to a comment', steps: [
      tap('Comments', W1),
      tap('Reply', watch({ panel: {} })),
      say('답글을 쓴 뒤 보내기 버튼을 누르세요.', 'Type your reply, then tap Send.', watch({ panel: { typing: 'Me too! It was delicious.' } }), 'Send'),
    ] },
  ] },

  { key: 'share', ko: '동영상 공유하기', en: 'Sharing videos', lessons: [
    { slug: 'copy-link', ko: '동영상 링크 복사하기', en: 'Copy a video link', steps: [
      tap('Share', W1),
      tap('Copy link', share()),
      say('“링크 복사됨”이 나오면 끝이에요. 메시지 창에 꾹 눌러 “붙여넣기” 하면 돼요.', 'You see “Link copied”. In a message box, touch and hold, then tap “Paste”.', share({ toast: 'Link copied' })),
    ] },
    { slug: 'share-messenger', ko: '메신저로 동영상 보내기', en: 'Send a video in a messenger app', note: ['메신저 앱이 휴대전화에 설치되어 있어야 공유 목록에 나와요.', 'The messenger app must be installed on your phone to appear in the list.'], steps: [
      tap('Share', W1),
      tap('$MSG', share()),
      say('보낼 사람을 고르세요.', 'Choose who to send it to.', list('Share to', [{ label: 'Maria', icon: 'user' }, { label: 'John', icon: 'user' }, { label: 'Family', icon: 'user' }]), 'Maria'),
      ic('send', chat({ mine: true, typing: 'Look at this recipe!' })),
    ] },
    { slug: 'share-text', ko: '문자 메시지로 동영상 보내기', en: 'Send a video by text message', steps: [
      tap('Share', W1),
      tap('Messages', share()),
      say('받는 사람을 고른 뒤 보내기를 누르세요.', 'Choose who to send it to, then tap Send.', info('Messages', ['The video link is already in the message.', 'Choose a person, then tap Send.'])),
    ] },
    { slug: 'share-other-apps', ko: '다른 앱으로 공유하기', en: 'Share to other apps', steps: [
      tap('Share', W1),
      tap('More', share(), ['목록을 옆으로 밀면 더 많은 앱이 나와요.', 'Swipe the row sideways to see more apps.']),
      say('휴대전화의 공유 창이 열려요. 보낼 앱을 고르세요. 예: 이메일, 메모', 'Your phone’s share window opens. Choose an app, such as email or notes.', info('Share window', ['Galaxy and iPhone each show their own share window.', 'Choose the app you want to use.'])),
    ] },
    { slug: 'open-shared-link', ko: '받은 유튜브 링크 열기', en: 'Open a YouTube link you received', note: ['모르는 사람이 보낸 링크는 열지 마세요. 아는 사람이 보낸 것도 내용이 이상하면 먼저 전화로 확인하세요.', 'Do not open links from strangers. If a message from someone you know seems strange, call them first.'], steps: [
      say('메신저에서 받은 동영상 링크를 누르세요.', 'In your messenger, tap the video link you received.', chat(), 'Video link'),
      say('“YouTube 앱으로 열기”를 물으면 유튜브를 고르세요. 동영상이 바로 재생돼요.', 'If you are asked which app to use, choose YouTube. The video starts playing.', W1, 'Pause'),
    ] },
  ] },

  { key: 'music', ko: '좋아하는 음악 듣기', en: 'Listening to music', lessons: [
    { slug: 'search-singer', ko: '가수 이름으로 노래 찾기', en: 'Find songs by singer', steps: [
      ic('search', home()),
      say('가수 이름을 쓰세요. 예: Mina Song', 'Type the singer’s name. For example: Mina Song', search({ query: 'Mina Song', suggest: ['Mina Song', 'Mina Song spring rain', 'Mina Song playlist'] }), 'Search box'),
      tap('Mina Song', search({ query: 'Mina Song', suggest: ['Mina Song', 'Mina Song spring rain', 'Mina Song playlist'] })),
      say('듣고 싶은 노래를 누르세요.', 'Tap the song you want to hear.', search({ query: 'Mina Song', results: [SONG, SONG2] }), SONG.title),
    ] },
    { slug: 'search-song', ko: '노래 제목으로 찾기', en: 'Find a song by title', steps: [
      ic('search', home()),
      say('노래 제목을 쓰세요. 제목과 가수 이름을 같이 쓰면 더 잘 찾아요.', 'Type the song title. Adding the singer’s name helps.', search({ query: 'spring rain Mina Song', suggest: ['spring rain Mina Song', 'spring rain lyrics'] }), 'Search box'),
      tap('spring rain lyrics', search({ query: 'spring rain Mina Song', suggest: ['spring rain Mina Song', 'spring rain lyrics'] }), ['“가사”를 붙이면 가사가 나오는 동영상을 찾아요.', 'Add “lyrics” to find videos that show the words.']),
    ] },
    { slug: 'music-playlist', ko: '노래 모음(재생목록) 듣기', en: 'Listen to a playlist of songs', steps: [
      ic('search', home()),
      say('가수 이름 뒤에 “노래 모음” 또는 “playlist”를 붙여 검색하세요.', 'Search for the singer’s name plus “playlist”.', search({ query: 'Mina Song playlist', suggest: ['Mina Song playlist'] }), 'Search box'),
      tap(SONG2.title, search({ query: 'Mina Song playlist', results: [SONG2, SONG] }), ['재생목록은 노래가 여러 개 이어서 나와요.', 'A playlist plays many songs one after another.']),
    ] },
    { slug: 'autoplay-music', ko: '노래 계속 이어 듣기(자동재생)', en: 'Keep songs playing (Autoplay)', steps: [
      say('동영상을 한 번 누르세요.', 'Tap the video once.', watch({ title: SONG.title, channel: 'Mina Song', rawChannel: true, controls: false }), 'Video'),
      ic('playerGear', watch({ title: SONG.title, channel: 'Mina Song', rawChannel: true })),
      tap('Additional settings', watch({ title: SONG.title, sheet: PLAYER_SHEET })),
      on('Autoplay', list('Additional settings', [{ label: 'Autoplay', sub: 'Plays the next video automatically', toggle: true }, { label: 'Loop video', toggle: false }]), ['같은 노래만 반복하려면 “동영상 반복 재생”을 켜세요.', 'To repeat one song, turn on “Loop video”.']),
    ] },
    { slug: 'save-music', ko: '좋아하는 노래 저장하기', en: 'Save a song you like', steps: [
      tap('Save', watch({ title: SONG.title, channel: 'Mina Song', rawChannel: true })),
      pick('Favorite songs', watch({ title: SONG.title, sheet: sheet([{ label: 'Watch later', checkbox: false }, { label: 'Favorite songs', checkbox: true }, { label: 'New playlist', icon: 'list' }], 'Save video to…') }), ['처음이면 “새 재생목록”을 눌러 이름을 만드세요.', 'The first time, tap “New playlist” and give it a name.']),
      say('저장한 노래는 내 페이지의 “재생목록”에서 다시 들을 수 있어요.', 'Find saved songs again under “Playlists” on your “You” page.', you(), 'Playlists'),
    ] },
  ] },

  { key: 'shorts', ko: '유튜브 쇼츠 사용하기', en: 'Using YouTube Shorts', lessons: [
    { slug: 'watch-shorts', ko: '쇼츠 보기', en: 'Watch Shorts', steps: [
      tap('Shorts tab', home()),
      say('쇼츠가 화면 가득 바로 재생돼요. 화면을 누르면 멈추고, 다시 누르면 재생돼요.', 'Shorts play full screen. Tap to pause, tap again to play.', shorts(), 'Video'),
    ] },
    { slug: 'next-short', ko: '다음 쇼츠로 넘기기', en: 'Go to the next Short', steps: [
      say('화면을 손가락으로 위로 밀어 올리세요. 다음 쇼츠가 나와요.', 'Swipe up on the screen. The next Short appears.', shorts({ swipe: true }), 'Video'),
      say('아래로 내리면 방금 본 쇼츠로 돌아가요.', 'Swipe down to go back to the one you just watched.', shorts({ tone: 5 }), 'Video'),
    ] },
    { slug: 'like-short', ko: '쇼츠에 좋아요 누르기', en: 'Like a Short', steps: [
      ic('likeShort', shorts()),
      say('엄지가 파랗게 바뀌면 좋아요가 된 거예요.', 'The thumb turns blue when you liked it.', shorts({ liked: true }), 'Like', ['화면을 두 번 톡톡 눌러도 좋아요가 돼요.', 'You can also double-tap the video.']),
    ] },
    { slug: 'share-short', ko: '쇼츠 공유하기', en: 'Share a Short', steps: [
      ic('shareShort', shorts()),
      tap('$MSG', share({ watch: { title: 'Planting tomatoes on my balcony' } })),
    ] },
    { slug: 'search-shorts', ko: '쇼츠 검색하기', en: 'Search for Shorts', steps: [
      ic('search', home()),
      say('찾고 싶은 것을 쓰고 검색하세요.', 'Type what you are looking for and search.', search({ query: 'balcony garden', suggest: ['balcony garden', 'balcony garden tomatoes'] }), 'Search box'),
      tap('Shorts chip', search({ query: 'balcony garden', results: [V2, V1], chipsRow: ['All', 'Shorts', 'Videos', 'Unwatched'], chipOn: 'All' }), ['“Shorts”를 누르면 짧은 동영상만 보여요.', 'Tap “Shorts” to see only short videos.']),
    ] },
  ] },
];
