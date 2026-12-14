// Messenger course (LINE · Zalo · Messenger · WeChat) — one course plan, the same 24 lessons for every messenger.
// Steps follow each app's own menus (official help pages, checked 2026-12) and leave out what the app does not offer
// (Messenger has no in-app QR friend code → lesson 6 is not built for it).
// A step is { en, s (screen), t (target), tpl ('tap'), word, hen (hint) }. English is the base; other languages come from data/messenger/i18n/<lang>.mjs.
// Words drawn on screens are English names of the app's menus; each language draws the name its app shows.

const hint = (h) => (h ? { hen: h } : {});
/** “Tap X.” — the sentence is built from the word drawn on screen */
export const tap = (word, s, h, t) => ({ tpl: 'tap', word, t: t ?? word, s, ...hint(h) });
/** a tab at the bottom */
export const tab = (word, s, h) => ({ tpl: 'tap', word, t: `${word} tab`, s, ...hint(h) });
/** any other sentence */
export const say = (en, s, t = null, h) => ({ en, s, t, ...hint(h) });

const phone = (os = 'android', x = {}) => ({ v: 'phone', os, ...x });
const store = (os = 'android', x = {}) => ({ v: 'store', os, ...x });
const main = (x = {}) => ({ v: 'main', ...x });
const chat = (x = {}) => ({ v: 'chat', ...x });
const list = (title, rows, x = {}) => ({ v: 'list', title, rows, ...x });
const info = (title, lines, warn = false) => ({ v: 'info', title, lines, warn });
const form = (x) => ({ v: 'form', ...x });

/* ---------- each app's main screens ---------- */
const HOME = {
  line: (x = {}) => main({ title: 'Home', tab: 'Home', me: 'Anna', meSub: 'Status message', section: 'Friends', icons: [['Add friends', 'addUser'], ['Settings', 'gear']], ...x }),
  zalo: (x = {}) => main({ title: 'Contacts', tab: 'Contacts', searchBar: true, icons: [['Add friend', 'addUser']], section: 'Friends', ...x }),
  messenger: (x = {}) => main({ title: 'Chats', tab: 'Chats', searchBar: true, icons: [['New message', 'pencil']], ...x }),
  wechat: (x = {}) => main({ title: 'Contacts', tab: 'Contacts', icons: [['Search', 'search'], ['Add', 'plusC']], ...x }),
};
const CHATS = {
  line: (x = {}) => main({ title: 'Chats', tab: 'Chats', icons: [['Search', 'search'], ['Create chat', 'newChat']], ...x }),
  zalo: (x = {}) => main({ title: 'Zalo', tab: 'Messages', searchBar: true, icons: [['QR code', 'qr'], ['Add', 'plus']], ...x }),
  messenger: (x = {}) => main({ title: 'Chats', tab: 'Chats', searchBar: true, icons: [['New message', 'pencil']], ...x }),
  wechat: (x = {}) => main({ title: 'WeChat', tab: 'Chats', icons: [['Search', 'search'], ['Add', 'plusC']], ...x }),
};
const ME = {
  line: (x = {}) => HOME.line(x),
  zalo: (x = {}) => main({ title: 'Me', tab: 'Me', me: 'Anna', meSub: 'View my profile', icons: [['Settings', 'gear']], rows: [{ label: 'Account and security', avatarOn: false }, { label: 'Privacy', avatarOn: false }], ...x }),
  messenger: (x = {}) => main({ title: 'Menu', tab: 'Menu', me: 'Anna', meSub: 'Profile', icons: [['Settings', 'gear']], rows: [{ label: 'Message requests', avatarOn: false }, { label: 'Archive', avatarOn: false }], ...x }),
  wechat: (x = {}) => main({ title: 'Me', tab: 'Me', me: 'Anna', meSub: 'WeChat ID: anna_1955', icons: [], rows: [{ label: 'Services', avatarOn: false }, { label: 'Favorites', avatarOn: false }, { label: 'Settings', avatarOn: false }], ...x }),
};
const SETTINGS = {
  line: (rows, x) => list('Settings', rows ?? [{ label: 'Profile', icon: 'user' }, { label: 'Account', icon: 'lock' }, { label: 'Privacy', icon: 'lock' }, { label: 'Quick transfer QR code', icon: 'qr' }, { label: 'Notifications', icon: 'bell' }, { label: 'Chats', icon: 'chat' }, { label: 'Friends', icon: 'addUser' }], x),
  zalo: (rows, x) => list('Settings', rows ?? [{ label: 'Account and security', icon: 'lock' }, { label: 'Privacy', icon: 'lock' }, { label: 'Backup and restore', icon: 'cloud' }, { label: 'Notifications', icon: 'bell' }, { label: 'Messages', icon: 'chat' }, { label: 'Calls', icon: 'phone' }], x),
  messenger: (rows, x) => list('Settings', rows ?? [{ label: 'Notifications & sounds', icon: 'bell' }, { label: 'Privacy & safety', icon: 'lock' }, { label: 'Avatar', icon: 'user' }, { label: 'Photos & media', icon: 'image' }], x),
  wechat: (rows, x) => list('Settings', rows ?? [{ label: 'Account Security', icon: 'lock' }, { label: 'Care Mode', icon: 'font' }, { label: 'Notifications', icon: 'bell' }, { label: 'Chats', icon: 'chat' }, { label: 'General', icon: 'gear' }, { label: 'Friends’ Permissions', icon: 'addUser' }], x),
};
const MSGS = [{ text: 'Hello! How are you?' }, { me: true, text: 'I am fine, thank you!' }];

/* ---------- lessons ---------- */
/** the 24 lessons for one app: [{ key, en (chapter), lessons: [{ slug, en, steps, ios?, note?, caution?, card? }] }] */
export function chaptersFor(app) {
  const N = { line: 'LINE', zalo: 'Zalo', messenger: 'Messenger', wechat: 'WeChat' }[app];
  const home = HOME[app]; const chats = CHATS[app]; const me = ME[app]; const settings = SETTINGS[app];
  const L = (slug, en, steps, x = {}) => ({ slug, en, steps, ...x });
  const pick = (o) => o[app];

  /* 1 what */
  const what = L('what-is', `What is ${N}?`, [
    say(pick({
      line: 'LINE is a free app for messages, photos, voice calls and video calls. Many people in Japan, Taiwan and Thailand use it.',
      zalo: 'Zalo is a free Vietnamese app for messages, photos, voice calls and video calls.',
      messenger: 'Messenger is a free app from Facebook for messages, photos, voice calls and video calls.',
      wechat: 'WeChat is a free app for messages, photos, voice calls and video calls. Many people in China use it.',
    }), info(N, ['Free messages', 'Free voice and video calls', 'Photos, videos and stickers'])),
    say('Calls and messages are free over Wi-Fi. On mobile data, your phone plan’s data is used.', info('Wi-Fi or mobile data', ['Wi-Fi: no extra cost', 'Mobile data: uses your data plan'])),
    say(`You can talk only with people who also use ${N}.`, chats()),
  ]);

  /* 2 install */
  const install = L('install', `Install ${N}`, [
    tap('Play Store', phone('android', { installed: false })),
    say(`Search for “${N}” and check that the developer name is right.`, store('android'), 'Developer name', 'Install only the official app. Never install from a link someone sends you.'),
    tap('Install', store('android')),
    tap('Open', store('android', { button: 'Open' })),
  ], { ios: [
    tap('App Store', phone('ios', { installed: false })),
    say(`Search for “${N}” and check that the developer name is right.`, store('ios'), 'Developer name', 'Install only the official app. Never install from a link someone sends you.'),
    tap('Get', store('ios'), 'Confirm with your passcode or Face ID. The app is free.'),
    tap('Open', store('ios', { button: 'Open' })),
  ] });

  /* 3 sign up */
  const signup = pick({
    line: L('sign-up', 'Sign up and log in', [
      tap('Create new account', form({ brand: true, title: 'Welcome to LINE', buttons: ['Log in', 'Create new account'] })),
      say('Type your mobile phone number, then tap the arrow.', form({ title: 'Enter your phone number', fields: [{ label: 'Phone number', value: '090-1234-5678', raw: true }], button: 'Next' }), 'Phone number'),
      say('Type the 6-digit code that arrives by text message.', form({ title: 'Enter the verification code', fields: [{ label: 'Verification code', value: '123456', raw: true }], button: 'Next' }), 'Verification code', 'Never tell this code to anyone, even someone who says they are from LINE.'),
      say('Type your name and make a password. Then follow the steps on the screen.', form({ title: 'Your profile', fields: [{ label: 'Name', value: 'Anna', raw: true }, { label: 'Password', value: '••••••••', raw: true }], button: 'Next' }), 'Name'),
    ], { note: 'One phone number makes one account. Already have an account? Tap “Log in” instead.' }),
    zalo: L('sign-up', 'Sign up and log in', [
      tap('Sign up', form({ brand: true, title: 'Zalo', buttons: ['Log in', 'Sign up'] })),
      say('Type your name, then tap the arrow.', form({ title: 'Your name', fields: [{ label: 'Name', value: 'Anna', raw: true }], button: 'Next' }), 'Name'),
      say('Type your mobile phone number and agree to the terms.', form({ title: 'Enter your phone number', fields: [{ label: 'Phone number', value: '0912 345 678', raw: true }], button: 'Next' }), 'Phone number'),
      say('Type the code that arrives by text message or call.', form({ title: 'Enter the verification code', fields: [{ label: 'Verification code', value: '1234', raw: true }], button: 'Next' }), 'Verification code', 'Never tell this code to anyone, even someone who says they are from Zalo.'),
    ], { note: 'Already have an account? Tap “Log in” and use your phone number.' }),
    messenger: L('sign-up', 'Log in to Messenger', [
      say('Messenger uses your Facebook account. If Facebook is on this phone, tap “Continue”.', form({ brand: true, title: 'Messenger', text: 'Continue as Anna', buttons: ['Continue', 'Log in to another account'] }), 'Continue'),
      say('Or type your phone number or email and your Facebook password.', form({ title: 'Log in', fields: [{ label: 'Mobile number or email', value: 'anna@example.com', raw: true }, { label: 'Password', value: '••••••••', raw: true }], button: 'Log in' }), 'Mobile number or email'),
      tap('Log in', form({ title: 'Log in', fields: [{ label: 'Mobile number or email', value: 'anna@example.com', raw: true }, { label: 'Password', value: '••••••••', raw: true }], button: 'Log in' })),
    ], { note: 'No Facebook account? Tap “Create new account” and make one with your phone number.' }),
    wechat: L('sign-up', 'Sign up and log in', [
      tap('Sign Up', form({ brand: true, title: 'WeChat', buttons: ['Log In', 'Sign Up'] })),
      say('Type your name, your mobile phone number and a password.', form({ title: 'Sign up with mobile number', fields: [{ label: 'Name', value: 'Anna', raw: true }, { label: 'Mobile', value: '138 0013 8000', raw: true }, { label: 'Password', value: '••••••••', raw: true }], button: 'Agree & Continue' }), 'Mobile'),
      say('Follow the safety check on the screen. You may be asked to send a text message or to ask a friend for help.', info('Security verification', ['Follow the steps on the screen', 'Only ask people you know well'])),
      say('Type the code that arrives by text message.', form({ title: 'Enter the verification code', fields: [{ label: 'Verification code', value: '123456', raw: true }], button: 'Next' }), 'Verification code', 'Never tell this code to anyone, even someone who says they are from WeChat.'),
    ], { note: 'Already have an account? Tap “Log In” and use your phone number.' }),
  });

  /* 4 profile photo */
  const profile = pick({
    line: L('profile-photo', 'Add a profile photo', [
      say('On the Home tab, tap your name at the top.', home(), 'Profile'),
      say('Tap your profile picture.', { v: 'profile', name: 'Anna', i: 4, edit: true, more: false, actions: [] }, 'Profile photo'),
      tap('Choose a photo or video', { v: 'profile', name: 'Anna', i: 4, edit: true, more: false, sheet: ['Camera', 'Choose a photo or video', 'Avatar'] }),
      tap('Done', { v: 'gallery', title: 'Photos', picked: [3], button: 'Done' }, 'You can move and zoom the photo before you finish.'),
    ]),
    zalo: L('profile-photo', 'Add a profile photo', [
      tab('Me', ME.zalo()),
      say('Tap “View my profile”.', ME.zalo(), 'Profile'),
      say('Tap your profile picture.', { v: 'profile', name: 'Anna', i: 4, edit: true, more: false, actions: [] }, 'Profile photo'),
      tap('Choose photo from device', { v: 'profile', name: 'Anna', i: 4, edit: true, more: false, sheet: ['Take a new photo', 'Choose photo from device'] }),
      tap('Done', { v: 'gallery', title: 'Photos', picked: [3], button: 'Done' }),
    ]),
    messenger: L('profile-photo', 'Add a profile photo', [
      say('Your Messenger photo is your Facebook profile picture. You change it in the Facebook app.', info('Profile photo', ['Messenger shows your Facebook photo'])),
      say('In the Facebook app, open your profile and tap the camera on your profile picture.', { v: 'profile', name: 'Anna', i: 4, edit: true, more: false, actions: [] }, 'Camera'),
      tap('Select profile picture', { v: 'profile', name: 'Anna', i: 4, edit: true, more: false, sheet: ['Select profile picture', 'View profile picture'] }),
      tap('Save', { v: 'gallery', title: 'Photos', picked: [3], button: 'Save' }),
    ]),
    wechat: L('profile-photo', 'Add a profile photo', [
      tab('Me', ME.wechat()),
      say('Tap your name at the top, then tap “Profile Photo”.', list('My Profile', [{ label: 'Profile Photo' }, { label: 'Name', value: 'Anna' }, { label: 'WeChat ID', value: 'anna_1955' }, { label: 'My QR Code' }]), 'Profile Photo'),
      say('Tap the three dots at the top right, then tap “Choose from Album”.', { v: 'profile', name: 'Anna', i: 4, more: false, actions: [], sheet: ['Take Photo', 'Choose from Album', 'Save Image'] }, 'Choose from Album'),
      tap('Done', { v: 'gallery', title: 'Photos', picked: [3], button: 'Done' }),
    ]),
  });

  /* 5 add friends */
  const addFriend = pick({
    line: L('add-friends', 'Add friends', [
      tap('Add friends', home()),
      tap('Search', { v: 'addFriend', options: [['Invite', 'share'], ['QR code', 'qr'], ['Search', 'search']] }),
      say('Choose “Phone number”, type your friend’s number, then tap the magnifying glass.', { v: 'addFriend', title: 'Search', options: [], input: 'Phone number', value: '090-9876-5432' }, 'Phone number'),
      tap('Add', { v: 'addFriend', title: 'Search', options: [], input: 'Phone number', value: '090-9876-5432', found: 'Maria' }),
    ], { note: 'Your friend can be found by phone number only if they allow it in their settings.' }),
    zalo: L('add-friends', 'Add friends', [
      tab('Contacts', HOME.zalo()),
      tap('Add friend', HOME.zalo()),
      say('Type your friend’s phone number, then tap the arrow.', { v: 'addFriend', title: 'Add friend', options: [['Scan QR code', 'qr']], input: 'Phone number', value: '0987 654 321' }, 'Phone number'),
      tap('Add friend', { v: 'addFriend', title: 'Add friend', options: [], input: 'Phone number', value: '0987 654 321', found: 'Maria', addLabel: 'Add friend' }, 'Your friend sees your request. You become friends when they accept.'),
    ]),
    messenger: L('add-friends', 'Find people to chat with', [
      tap('New message', HOME.messenger()),
      say('Type the name of the person you want to message.', { v: 'addFriend', title: 'New message', options: [], input: 'Search', value: 'Maria' }, 'Search'),
      tap('Maria', { v: 'pick', title: 'New message', rows: [{ label: 'Maria' }, { label: 'Rosa' }], button: 'Chat' }),
    ], { note: 'In Messenger, people you are friends with on Facebook appear first. Messages from people you don’t know go to “Message requests”.' }),
    wechat: L('add-friends', 'Add friends', [
      say('Tap the plus (+) at the top right.', CHATS.wechat(), 'Add'),
      tap('Add Contacts', CHATS.wechat({ menu: [{ label: 'New Chat', icon: 'chat' }, { label: 'Add Contacts', icon: 'addUser' }, { label: 'Scan', icon: 'qr' }, { label: 'Money', icon: 'wallet' }] })),
      say('Type your friend’s WeChat ID or mobile number, then search.', { v: 'addFriend', title: 'Add Contacts', options: [], input: 'WeChat ID/Mobile', value: '139 0013 9000' }, 'WeChat ID/Mobile'),
      tap('Add to Contacts', { v: 'addFriend', title: 'Add Contacts', options: [], input: 'WeChat ID/Mobile', value: '139 0013 9000', found: 'Maria', addLabel: 'Add to Contacts' }),
      tap('Send', form({ title: 'Send friend request', fields: [{ label: 'Greeting', value: 'I am Anna', raw: true }], button: 'Send' }), 'You become friends when your friend accepts.'),
    ]),
  });

  /* 6 QR code (not in Messenger) */
  const qr = pick({
    line: L('qr-code', 'Add friends with a QR code', [
      tap('Add friends', home()),
      tap('QR code', { v: 'addFriend', options: [['Invite', 'share'], ['QR code', 'qr'], ['Search', 'search']] }),
      say('Point the camera at your friend’s QR code. Your friend opens their own QR code.', { v: 'qr', title: 'QR code reader', mine: 'My QR code' }),
      tap('Add', { v: 'addFriend', title: 'Add friends', options: [], found: 'Maria' }),
    ], { note: 'To show your own code, tap “My QR code” at the bottom of the reader.' }),
    zalo: L('qr-code', 'Add friends with a QR code', [
      say('On the Messages tab, tap the QR code at the top right.', CHATS.zalo(), 'QR code'),
      say('Point the camera at your friend’s Zalo QR code.', { v: 'qr', title: 'Scan QR code', mine: 'My QR code' }),
      tap('Add friend', { v: 'addFriend', title: 'Add friend', options: [], found: 'Maria', addLabel: 'Add friend' }),
    ], { note: 'To show your own code, tap “My QR code” under the camera.' }),
    messenger: null,
    wechat: L('qr-code', 'Add friends with a QR code', [
      say('Tap the plus (+) at the top right.', CHATS.wechat(), 'Add'),
      tap('Scan', CHATS.wechat({ menu: [{ label: 'New Chat', icon: 'chat' }, { label: 'Add Contacts', icon: 'addUser' }, { label: 'Scan', icon: 'qr' }, { label: 'Money', icon: 'wallet' }] })),
      say('Point the camera at your friend’s QR code.', { v: 'qr', title: 'Scan' }),
      tap('Add to Contacts', { v: 'addFriend', title: 'Profile', options: [], found: 'Maria', addLabel: 'Add to Contacts' }),
    ], { note: 'Your own code: Me → tap your name → My QR Code.' }),
  });

  /* 7 text */
  const openChat = say('Tap the chat with your friend.', chats(), 'Maria');
  const text = L('send-message', 'Send a text message', [
    app === 'line' ? tab('Chats', chats()) : app === 'zalo' ? tab('Messages', chats()) : app === 'wechat' ? tab('Chats', chats()) : tab('Chats', chats()),
    openChat,
    say('Tap the message box at the bottom and type your message.', chat({ msgs: MSGS.slice(0, 1) }), 'Message box', 'Tap the microphone on the keyboard to speak instead of typing.'),
    say('Tap the send button.', chat({ msgs: MSGS.slice(0, 1), text: 'I am fine, thank you!' }), 'Send'),
  ]);

  /* 8 photo */
  const photoPicker = pick({ line: ['Photos', 'Send'], zalo: ['Photos', 'Send'], messenger: ['Photos', 'Send'], wechat: ['Album', 'Send'] });
  const wechatMore = [['Album', 'image'], ['Camera', 'camera'], ['Video Call', 'video'], ['Location', 'compass']];
  const sendPhoto = L('send-photo', 'Send a photo', [
    openChat,
    app === 'wechat' ? say('Tap the plus (+) next to the message box.', chat({ msgs: MSGS }), 'More') : say('Tap the picture button next to the message box.', chat({ msgs: MSGS }), 'Photos'),
    ...(app === 'wechat' ? [tap('Album', chat({ msgs: MSGS, panel: 'more', more: wechatMore }))] : []),
    say('Tap the photo you want to send. You can choose more than one.', { v: 'gallery', picked: [], button: photoPicker[1], option: app === 'wechat' ? 'Full Image' : undefined }, 'First photo'),
    tap(photoPicker[1], { v: 'gallery', picked: [0], button: photoPicker[1], option: app === 'wechat' ? 'Full Image' : undefined }, app === 'wechat' ? 'Choose “Full Image” to send the photo in full quality.' : null),
  ], { card: true });

  /* 9 video */
  const sendVideo = L('send-video', 'Send a video', [
    openChat,
    app === 'wechat' ? say('Tap the plus (+) next to the message box.', chat({ msgs: MSGS }), 'More') : say('Tap the picture button next to the message box.', chat({ msgs: MSGS }), 'Photos'),
    ...(app === 'wechat' ? [tap('Album', chat({ msgs: MSGS, panel: 'more', more: wechatMore }))] : []),
    say('Tap the video. Videos show their length in the corner.', { v: 'gallery', video: true, picked: [], button: 'Send' }, 'Video'),
    tap('Send', { v: 'gallery', video: true, picked: [1], button: 'Send' }, 'Long videos use a lot of data. Send them on Wi-Fi.'),
  ]);

  /* 10 voice message */
  const voice = pick({
    line: L('voice-message', 'Send a voice message', [
      openChat,
      say('Press and hold the microphone and speak. Let go to send.', chat({ msgs: MSGS, recording: 'Recording… let go to send' }), 'Voice message', 'Slide your finger away before letting go to cancel.'),
      say('Your voice message appears in the chat. Your friend taps it to listen.', chat({ msgs: [...MSGS, { me: true, voice: true }] }), 'My voice message'),
    ]),
    zalo: L('voice-message', 'Send a voice message', [
      openChat,
      say('Tap the microphone next to the message box.', chat({ msgs: MSGS }), 'Voice message'),
      say('Press and hold the big microphone button and speak. Let go to send.', chat({ msgs: MSGS, recording: 'Hold to record' }), null, 'Slide your finger away before letting go to cancel.'),
      say('Your voice message appears in the chat. Your friend taps it to listen.', chat({ msgs: [...MSGS, { me: true, voice: true }] }), 'My voice message'),
    ]),
    messenger: L('voice-message', 'Send a voice message', [
      openChat,
      say('Tap the microphone next to the message box. Recording starts.', chat({ msgs: MSGS }), 'Voice message'),
      say('Speak, then tap the send arrow.', chat({ msgs: MSGS, recording: 'Recording…', text: ' ' }), 'Send', 'Tap the trash can to delete it without sending.'),
    ]),
    wechat: L('voice-message', 'Send a voice message', [
      openChat,
      say('Tap the voice button on the left of the message box.', chat({ msgs: MSGS }), 'Voice'),
      say('Press and hold “Hold to Talk” and speak. Let go to send.', chat({ msgs: MSGS, hold: 'Hold to Talk' }), 'Hold to Talk', 'Slide your finger up before letting go to cancel.'),
      say('Your voice message appears in the chat. Your friend taps it to listen.', chat({ msgs: [...MSGS, { me: true, voice: true }], hold: 'Hold to Talk' }), 'My voice message'),
    ]),
  });

  /* 11 stickers */
  const stickers = L('stickers', 'Send stickers and emoji', [
    openChat,
    say(pick({ line: 'Tap the smiley face in the message box.', zalo: 'Tap the smiley face on the left of the message box.', messenger: 'Tap the smiley face in the message box.', wechat: 'Tap the smiley face next to the message box.' }), chat({ msgs: MSGS }), 'Stickers'),
    say('Tap a sticker to send it.', chat({ msgs: MSGS, panel: 'stickers' }), 'First sticker', app === 'line' ? 'Some stickers are paid. Free stickers are in the Sticker Shop.' : null),
    say('The sticker appears in the chat.', chat({ msgs: [...MSGS, { me: true, sticker: true }] }), 'My sticker'),
  ]);

  /* 12–13 calls */
  const callStart = (video) => pick({
    line: [openChat, say('Tap the phone button at the top right.', chat({ msgs: MSGS }), 'Call'), tap(video ? 'Video call' : 'Voice call', chat({ msgs: MSGS, sheet: [{ label: 'Voice call', icon: 'phone' }, { label: 'Video call', icon: 'video' }] }))],
    zalo: [openChat, video ? say('Tap the video camera at the top right.', chat({ msgs: MSGS }), 'Video call') : say('Tap the phone button at the top right.', chat({ msgs: MSGS }), 'Voice call')],
    messenger: [openChat, video ? say('Tap the video camera at the top right.', chat({ msgs: MSGS }), 'Video call') : say('Tap the phone button at the top right.', chat({ msgs: MSGS }), 'Audio call')],
    wechat: [openChat, say('Tap the plus (+) next to the message box.', chat({ msgs: MSGS }), 'More'), tap('Video Call', chat({ msgs: MSGS, panel: 'more', more: wechatMore })), tap(video ? 'Video Call' : 'Voice Call', chat({ msgs: MSGS, sheet: ['Video Call', 'Voice Call', 'Cancel'] }))],
  });
  const voiceCall = L('voice-call', 'Make a free voice call', [
    ...callStart(false),
    say('When your friend answers, talk as on a normal phone call. Tap the red button to end the call.', { v: 'call', kind: 'voice' }, 'End call'),
  ], { note: 'Calls are free over Wi-Fi. On mobile data, data is used.' });
  const videoCall = L('video-call', 'Make a free video call', [
    ...callStart(true),
    say('You see your friend on the screen and they see you. Tap the red button to end the call.', { v: 'call', kind: 'video' }, 'End call', 'Hold the phone in front of your face, in a bright place.'),
  ], { note: 'Video calls use a lot of data. Use Wi-Fi if you can.' });

  /* 14 group */
  const people = [{ label: 'Maria', check: true }, { label: 'Ken', check: true }, { label: 'Anna', check: false }, { label: 'Tom', check: false }];
  const group = pick({
    line: L('group-chat', 'Make a group chat', [
      tab('Chats', chats()),
      say('Tap the new chat button at the top right.', chats(), 'Create chat'),
      tap('Group', chats({ menu: [{ label: 'Chat', icon: 'chat' }, { label: 'Group', icon: 'addUser' }, { label: 'OpenChat', icon: 'grid' }] })),
      say('Tap the friends you want in the group, then tap “Next”.', { v: 'pick', rows: people, button: 'Next' }, 'Next'),
      say('Type a group name, then tap “Create”.', { v: 'pick', title: 'Group profile', nameField: 'Group name', nameValue: 'Family', rows: [], button: 'Create' }, 'Create'),
    ]),
    zalo: L('group-chat', 'Make a group chat', [
      say('On the Messages tab, tap the plus (+) at the top right.', chats(), 'Add'),
      tap('Create group', chats({ menu: [{ label: 'Create group', icon: 'addUser' }, { label: 'Add friend', icon: 'addUser' }] })),
      say('Type a group name, choose the friends, then tap the arrow.', { v: 'pick', title: 'New group', nameField: 'Group name', nameValue: 'Family', rows: people, button: 'Create group' }, 'Create group'),
    ]),
    messenger: L('group-chat', 'Make a group chat', [
      tap('New message', chats()),
      tap('Create group', { v: 'pick', title: 'New message', rows: [{ label: 'Create group' }, { label: 'Maria' }, { label: 'Ken' }], button: 'Chat' }),
      say('Choose the people for the group, then tap “Next” or “Create”.', { v: 'pick', title: 'New group', rows: people, button: 'Create' }, 'Create'),
    ], { note: 'You can give the group a name later: open the group and tap its name at the top.' }),
    wechat: L('group-chat', 'Make a group chat', [
      say('Tap the plus (+) at the top right.', chats(), 'Add'),
      tap('New Chat', chats({ menu: [{ label: 'New Chat', icon: 'chat' }, { label: 'Add Contacts', icon: 'addUser' }, { label: 'Scan', icon: 'qr' }, { label: 'Money', icon: 'wallet' }] })),
      say('Tap the friends you want in the group, then tap “Done”.', { v: 'pick', title: 'Select Contacts', rows: people, button: 'Done' }, 'Done'),
    ], { note: 'You can give the group a name later: open the group, tap the three dots, then “Group Name”.' }),
  });

  /* 15 save photo */
  const savePhoto = pick({
    line: [say('Tap the photo your friend sent to open it.', chat({ msgs: [{ photo: true }] }), 'Photo'), say('Tap the download button at the bottom.', { v: 'photoView', actions: [['Share', 'share'], ['Save', 'download']] }, 'Save')],
    zalo: [say('Tap the photo your friend sent to open it.', chat({ msgs: [{ photo: true }] }), 'Photo'), say('Tap the download button.', { v: 'photoView', actions: [['Share', 'share'], ['Save', 'download']] }, 'Save')],
    messenger: [say('Tap the photo your friend sent to open it.', chat({ msgs: [{ photo: true }] }), 'Photo'), say('Tap the download button at the top or bottom.', { v: 'photoView', actions: [['Share', 'share'], ['Save', 'download']] }, 'Save')],
    wechat: [say('Tap the photo your friend sent to open it.', chat({ msgs: [{ photo: true }] }), 'Photo'), say('Press and hold the photo, then tap “Save Image”.', { v: 'photoView', actions: [['Send to Chat', 'share'], ['Save Image', 'download']] }, 'Save Image')],
  });
  const save = L('save-photo', 'Save a photo you received', [
    openChat,
    ...savePhoto,
    say('The photo is saved in your phone’s Gallery. On iPhone, look in Photos.', { v: 'photoView', actions: [['Share', 'share'], ['Save', 'download']], toast: 'Saved' }),
  ]);

  /* 16 forward */
  const fwd = pick({ line: 'Forward', zalo: 'Forward', messenger: 'Forward', wechat: 'Forward' });
  const menuOf = pick({
    line: [['Copy', 'copy'], ['Forward', 'forward'], ['Unsend', 'undo'], ['Delete', 'trash']],
    zalo: [['Copy', 'copy'], ['Forward', 'forward'], ['Recall', 'undo'], ['Delete', 'trash']],
    messenger: [['Reply', 'back'], ['Forward', 'forward'], ['Copy', 'copy'], ['Unsend', 'undo']],
    wechat: [['Copy', 'copy'], ['Forward', 'forward'], ['Delete', 'trash'], ['Recall', 'undo']],
  });
  const forward = L('forward', 'Forward a message', [
    openChat,
    say('Press and hold the message you want to pass on.', chat({ msgs: [{ photo: true }], pick: 0 }), 'Photo'),
    tap(fwd, chat({ msgs: [{ photo: true }], menu: menuOf, menuY: 290 })),
    say('Choose who to send it to.', { v: 'pick', title: 'Forward', rows: [{ label: 'Ken', check: true }, { label: 'Family', check: false }, { label: 'Tom', check: false }], button: 'Send' }, 'Ken'),
    tap('Send', { v: 'pick', title: 'Forward', rows: [{ label: 'Ken', check: true }, { label: 'Family', check: false }, { label: 'Tom', check: false }], button: 'Send' }),
  ]);

  /* 17 unsend / delete */
  const unsendWord = pick({ line: 'Unsend', zalo: 'Recall', messenger: 'Unsend', wechat: 'Recall' });
  const myMsgs = [...MSGS.slice(0, 1), { me: true, text: 'Oops, wrong chat!' }];
  const unsend = L('unsend', 'Delete or unsend a message', [
    openChat,
    say('Press and hold the message you sent by mistake.', chat({ msgs: myMsgs, pick: 1 }), 'My message'),
    tap(unsendWord, chat({ msgs: myMsgs, menu: menuOf, menuY: 220 }), pick({
      line: 'You can unsend a message within 24 hours. Your friend sees that a message was unsent.',
      zalo: 'Recall takes the message back for everyone. Your friend sees that a message was recalled.',
      messenger: 'Your friend sees that a message was unsent.',
      wechat: 'You can recall a message within 2 minutes. Your friend sees that a message was recalled.',
    })),
    ...(app === 'messenger' ? [tap('Unsend for everyone', chat({ msgs: myMsgs, sheet: ['Unsend for everyone', 'Remove for you'] }))] : app === 'line' ? [tap('Unsend', chat({ msgs: myMsgs, dialog: { title: 'Unsend message?', buttons: ['Cancel', 'Unsend'] } }))] : []),
    say(pick({
      line: '“Delete” removes the message only from your phone. Your friend can still see it.',
      zalo: '“Delete” removes the message only from your phone. Your friend can still see it.',
      messenger: '“Remove for you” removes the message only from your phone. Your friend can still see it.',
      wechat: '“Delete” removes the message only from your phone. Your friend can still see it.',
    }), info('Delete or unsend?', [pick({ line: 'Unsend: gone for everyone', zalo: 'Recall: gone for everyone', messenger: 'Unsend for everyone: gone for everyone', wechat: 'Recall: gone for everyone' }), pick({ line: 'Delete: gone only on your phone', zalo: 'Delete: gone only on your phone', messenger: 'Remove for you: gone only on your phone', wechat: 'Delete: gone only on your phone' })])),
  ]);

  /* 18 font size */
  const font = pick({
    line: L('font-size', 'Make the text bigger', [
      tap('Settings', home()),
      tap('Chats', SETTINGS.line()),
      tap('Font size', list('Chats', [{ label: 'Font size', value: 'Normal' }, { label: 'Back up and restore chat history' }, { label: 'Background' }])),
      tap('Extra large', list('Font size', [{ label: 'Small', radio: false }, { label: 'Normal', radio: false }, { label: 'Large', radio: false }, { label: 'Extra large', radio: true }], { preview: 20 })),
    ], { note: 'You can also choose “Follow iPhone/Android font size” where your phone offers it.' }),
    zalo: L('font-size', 'Make the text bigger', [
      say('Zalo uses your phone’s text size. Open the Settings app on your phone.', { v: 'phone', os: 'android' }, 'Settings'),
      tap('Display', { v: 'phoneSettings', back: false, rows: ['Connections', 'Sounds and vibration', 'Notifications', 'Display', 'Accessibility'] }),
      tap('Font size and style', { v: 'phoneSettings', title: 'Display', rows: ['Brightness', 'Font size and style', 'Screen zoom'] }),
      say('Move the slider to the right to make the text bigger.', { v: 'phoneSettings', title: 'Font size and style', rows: [], slider: true }, 'Slider'),
    ], { ios: [
      say('Zalo uses your phone’s text size. Open the Settings app on your phone.', { v: 'phone', os: 'ios' }, 'Settings'),
      tap('Display & Brightness', { v: 'phoneSettings', back: false, rows: ['Wi-Fi', 'Notifications', 'General', 'Display & Brightness', 'Accessibility'] }),
      tap('Text Size', { v: 'phoneSettings', title: 'Display & Brightness', rows: ['Text Size', 'Bold Text'] }),
      say('Move the slider to the right to make the text bigger.', { v: 'phoneSettings', title: 'Text Size', rows: [], slider: true }, 'Slider'),
    ] }),
    messenger: L('font-size', 'Make the text bigger', [
      say('Messenger uses your phone’s text size. Open the Settings app on your phone.', { v: 'phone', os: 'android' }, 'Settings'),
      tap('Display', { v: 'phoneSettings', back: false, rows: ['Connections', 'Sounds and vibration', 'Notifications', 'Display', 'Accessibility'] }),
      tap('Font size and style', { v: 'phoneSettings', title: 'Display', rows: ['Brightness', 'Font size and style', 'Screen zoom'] }),
      say('Move the slider to the right to make the text bigger.', { v: 'phoneSettings', title: 'Font size and style', rows: [], slider: true }, 'Slider'),
    ], { ios: [
      say('Messenger uses your phone’s text size. Open the Settings app on your phone.', { v: 'phone', os: 'ios' }, 'Settings'),
      tap('Display & Brightness', { v: 'phoneSettings', back: false, rows: ['Wi-Fi', 'Notifications', 'General', 'Display & Brightness', 'Accessibility'] }),
      tap('Text Size', { v: 'phoneSettings', title: 'Display & Brightness', rows: ['Text Size', 'Bold Text'] }),
      say('Move the slider to the right to make the text bigger.', { v: 'phoneSettings', title: 'Text Size', rows: [], slider: true }, 'Slider'),
    ] }),
    wechat: L('font-size', 'Make the text bigger', [
      tab('Me', ME.wechat()),
      tap('Settings', ME.wechat()),
      tap('General', SETTINGS.wechat()),
      tap('Text Size', list('General', [{ label: 'Dark Mode' }, { label: 'Text Size' }, { label: 'Language' }, { label: 'Manage Storage' }])),
      say('Move the slider to the right to make the text bigger.', { v: 'phoneSettings', title: 'Text Size', rows: [], slider: true }, 'Slider', '“Care Mode” in Settings makes text and buttons bigger all at once.'),
    ]),
  });

  /* 19 notifications */
  const notif = pick({
    line: L('notifications', 'Change notification settings', [
      tap('Settings', home()),
      tap('Notifications', SETTINGS.line()),
      say('Turn “Notifications” on to hear when messages arrive. Turn it off to stop all sounds.', list('Notifications', [{ label: 'Notifications', toggle: true }, { label: 'Show message preview', toggle: true }, { label: 'Sound' }]), 'Notifications'),
      say('To silence only one chat, open it, tap the menu at the top right, then tap “Notifications off”.', chat({ msgs: MSGS, menu: [['Notifications off', 'bell'], ['Invite', 'addUser'], ['Album', 'image'], ['Block', 'block']], menuY: 90 }), 'Notifications off'),
    ]),
    zalo: L('notifications', 'Change notification settings', [
      tab('Me', ME.zalo()),
      say('Tap the gear (Settings) at the top right.', ME.zalo(), 'Settings'),
      tap('Notifications', SETTINGS.zalo()),
      say('Turn the switches on or off for new messages and calls.', list('Notifications', [{ label: 'New message alerts', toggle: true }, { label: 'Call alerts', toggle: true }, { label: 'Preview message', toggle: true }]), 'New message alerts'),
    ]),
    messenger: L('notifications', 'Change notification settings', [
      tab('Menu', ME.messenger()),
      say('Tap the gear (Settings) at the top right.', ME.messenger(), 'Settings'),
      tap('Notifications & sounds', SETTINGS.messenger()),
      say('Turn the switches on or off. “Do Not Disturb” pauses all notifications for a while.', list('Notifications & sounds', [{ label: 'Do Not Disturb', toggle: false }, { label: 'Message previews', toggle: true }, { label: 'Sounds', toggle: true }]), 'Do Not Disturb'),
    ]),
    wechat: L('notifications', 'Change notification settings', [
      tab('Me', ME.wechat()),
      tap('Settings', ME.wechat()),
      tap('Notifications', SETTINGS.wechat()),
      say('Turn “New Message Alerts” on to hear when messages arrive.', list('Notifications', [{ label: 'New Message Alerts', toggle: true }, { label: 'Voice and Video Call Alerts', toggle: true }, { label: 'Show Message Preview', toggle: true }]), 'New Message Alerts'),
    ]),
  });

  /* 20 block */
  const block = pick({
    line: L('block', 'Block someone', [
      say('Open the chat with the person, then tap the menu at the top right.', chat({ name: 'Unknown', msgs: [{ text: 'You won a prize! Click here.' }] }), 'Menu'),
      tap('Block', chat({ name: 'Unknown', msgs: [{ text: 'You won a prize! Click here.' }], menu: [['Notifications off', 'bell'], ['Invite', 'addUser'], ['Album', 'image'], ['Block', 'block']], menuY: 90 })),
      tap('Block', chat({ name: 'Unknown', msgs: [{ text: 'You won a prize! Click here.' }], dialog: { title: 'Block this person?', text: 'You will no longer receive messages or calls from them.', buttons: ['Cancel', 'Block'] } })),
    ], { note: 'The person is not told that you blocked them. You can unblock in Settings → Friends → Blocked users.' }),
    zalo: L('block', 'Block someone', [
      say('Open the chat with the person, then tap the options button (three lines) at the top right.', chat({ name: 'Unknown', msgs: [{ text: 'You won a prize! Click here.' }] }), 'Options'),
      tap('Block', list('Options', [{ label: 'Change nickname' }, { label: 'Mute notifications', toggle: false }, { label: 'Report' }, { label: 'Block', danger: true }])),
      tap('Block', list('Options', [{ label: 'Block', danger: true }], { dialog: { title: 'Block this person?', text: 'They cannot send you messages or call you.', buttons: ['Cancel', 'Block'] } })),
    ], { note: 'You can unblock in the same place later.' }),
    messenger: L('block', 'Block someone', [
      say('Open the chat with the person, then tap their name at the top.', chat({ name: 'Unknown', msgs: [{ text: 'You won a prize! Click here.' }] }), null),
      tap('Privacy & support', { v: 'profile', name: 'Unknown', i: 2, actions: [['Audio call', 'phone'], ['Video call', 'video'], ['Profile', 'user']], sheet: ['Privacy & support', 'Search in conversation'] }),
      tap('Block', list('Privacy & support', [{ label: 'Restrict' }, { label: 'Block', danger: true }, { label: 'Report' }])),
      tap('Block', list('Privacy & support', [{ label: 'Block', danger: true }], { dialog: { title: 'Block this person?', text: 'They can’t message or call you.', buttons: ['Cancel', 'Block'] } })),
    ]),
    wechat: L('block', 'Block someone', [
      say('Open the person’s profile, then tap the three dots at the top right.', { v: 'profile', name: 'Unknown', i: 2, actions: [['Send Message', 'chat'], ['Voice or Video Call', 'phone']] }, 'More'),
      tap('Block', list('Profile Settings', [{ label: 'Edit Contact' }, { label: 'Recommend to Friend' }, { label: 'Block', toggle: false }, { label: 'Report' }, { label: 'Delete', danger: true }])),
      tap('OK', list('Profile Settings', [{ label: 'Block', toggle: true }], { dialog: { title: 'Block this person?', text: 'You will no longer receive their messages.', buttons: ['Cancel', 'OK'] } })),
    ]),
  });

  /* 21 backup */
  const backup = pick({
    line: L('backup', 'Back up your chats', [
      tap('Settings', home()),
      tap('Chats', SETTINGS.line()),
      tap('Back up and restore chat history', list('Chats', [{ label: 'Font size', value: 'Normal' }, { label: 'Back up and restore chat history' }, { label: 'Background' }])),
      tap('Back up now', list('Back up and restore chat history', [{ label: 'Google account', value: 'anna@…' }, { label: 'Auto backup', toggle: true }], { button: 'Back up now' }), 'Android saves to Google Drive.'),
    ], { ios: [
      tap('Settings', home()),
      tap('Chats', SETTINGS.line()),
      tap('Back up and restore chat history', list('Chats', [{ label: 'Font size', value: 'Normal' }, { label: 'Back up and restore chat history' }, { label: 'Background' }])),
      tap('Back up now', list('Back up and restore chat history', [{ label: 'iCloud', value: 'On' }, { label: 'Auto backup', toggle: true }], { button: 'Back up now' }), 'iPhone saves to iCloud.'),
    ], note: 'Make a backup before you change phones. You also need a backup PIN code. Write it down and keep it safe.' }),
    zalo: L('backup', 'Back up your chats', [
      tab('Me', ME.zalo()),
      say('Tap the gear (Settings) at the top right.', ME.zalo(), 'Settings'),
      tap('Backup and restore', SETTINGS.zalo()),
      tap('Back up', list('Backup and restore', [{ label: 'Google Drive account', value: 'anna@…' }, { label: 'Auto backup', toggle: true }, { label: 'Back up photos', toggle: true }], { button: 'Back up' }), 'Android saves to Google Drive. iPhone saves to iCloud.'),
    ], { note: 'Make a backup before you change phones.' }),
    messenger: L('backup', 'Back up your chats', [
      tab('Menu', ME.messenger()),
      say('Tap the gear (Settings) at the top right.', ME.messenger(), 'Settings'),
      tap('Privacy & safety', SETTINGS.messenger()),
      tap('End-to-end encrypted chats', list('Privacy & safety', [{ label: 'Active status' }, { label: 'End-to-end encrypted chats' }, { label: 'Blocked accounts' }])),
      tap('Message storage', list('End-to-end encrypted chats', [{ label: 'Message storage', value: 'Off' }, { label: 'Logins' }])),
      say('Turn on secure storage and make a PIN. You need this PIN on a new phone.', list('Message storage', [{ label: 'Turn on secure storage', toggle: true }, { label: 'Change PIN' }]), 'Turn on secure storage', 'Write the PIN down and keep it safe. Never tell it to anyone.'),
    ]),
    wechat: L('backup', 'Back up your chats', [
      tab('Me', ME.wechat()),
      tap('Settings', ME.wechat()),
      tap('Chats', SETTINGS.wechat()),
      tap('Chat History Migration & Backup', list('Chats', [{ label: 'Chat History Migration & Backup' }, { label: 'Chat Background' }, { label: 'Clear Chat History', danger: true }])),
      say('Choose “Back up to Computer” or “Migrate” and follow the steps on the screen.', list('Migration & Backup', [{ label: 'Migrate' }, { label: 'Back up to Computer' }]), 'Back up to Computer', 'WeChat does not keep your chats on its servers. Back up before you change phones.'),
    ], { note: 'In older versions, this is under Settings → General.' }),
  });

  /* 22 new phone */
  const newPhone = pick({
    line: L('new-phone', 'Move your account to a new phone', [
      say('First, back up your chats on your old phone.', info('Before you start', ['Back up your chats', 'Keep your old phone with you', 'Know your phone number and password'])),
      say('On your new phone, open LINE and tap “Log in”, then “Log in with QR code”.', form({ brand: true, title: 'Welcome to LINE', links: ['Log in with QR code'], buttons: ['Log in', 'Create new account'] }), 'Log in with QR code'),
      say('On your old phone: Home → Settings → “Quick transfer QR code”. A QR code appears.', SETTINGS.line(), 'Quick transfer QR code'),
      say('Scan that code with your new phone and follow the steps. Then restore your chat backup.', { v: 'qr', title: 'QR code reader' }),
    ]),
    zalo: L('new-phone', 'Move your account to a new phone', [
      say('First, back up your chats on your old phone.', info('Before you start', ['Back up your chats', 'Know your phone number and password'])),
      tap('Log in', form({ brand: true, title: 'Zalo', buttons: ['Log in', 'Sign up'] })),
      say('Type your phone number and password, or log in with the code sent to you.', form({ title: 'Log in', fields: [{ label: 'Phone number', value: '0912 345 678', raw: true }, { label: 'Password', value: '••••••••', raw: true }], button: 'Log in' }), 'Phone number'),
      tap('Restore', list('Backup and restore', [{ label: 'Google Drive account', value: 'anna@…' }], { button: 'Restore' }), 'Use the same Google or iCloud account as on your old phone.'),
    ]),
    messenger: L('new-phone', 'Use Messenger on a new phone', [
      say('Install Messenger on your new phone and log in with your Facebook account.', form({ title: 'Log in', fields: [{ label: 'Mobile number or email', value: 'anna@example.com', raw: true }, { label: 'Password', value: '••••••••', raw: true }], button: 'Log in' }), 'Log in'),
      say('Your chats come back. For end-to-end encrypted chats, type your PIN when asked.', form({ title: 'Enter your PIN', fields: [{ label: 'PIN', value: '••••••', raw: true }], button: 'Continue' }), 'PIN'),
    ], { note: 'If you forgot your Facebook password, tap “Forgot password?” on the log-in screen.' }),
    wechat: L('new-phone', 'Move your account to a new phone', [
      say('On your new phone, open WeChat and log in with your mobile number.', form({ brand: true, title: 'WeChat', buttons: ['Log In', 'Sign Up'] }), 'Log In'),
      say('On your old phone: Me → Settings → Chats → Chat History Migration & Backup → Migrate.', list('Migration & Backup', [{ label: 'Migrate' }, { label: 'Back up to Computer' }]), 'Migrate'),
      say('Keep both phones on the same Wi-Fi. Scan the code on the old phone with the new phone and wait until it finishes.', { v: 'qr', title: 'Scan' }),
    ]),
  });

  /* 23 scam */
  const scam = L('scam', 'Stop spam and scam messages', [
    say('Be careful when someone you don’t know sends a link, or a friend suddenly asks for money or gift cards.', chat({ name: 'Unknown', msgs: [{ text: 'Hi Mom, I lost my phone. Please send money now.', warn: true }] })),
    say('Never tell anyone your verification code, password or bank details.', info('Never share', ['Verification codes (SMS codes)', 'Passwords and PIN codes', 'Bank card numbers'], true)),
    say('Check by calling the person on the phone number you already know.', { v: 'phone', os: 'android' }, 'Phone'),
    say(`Don’t tap the link. Block the sender and report it in ${N}.`, info('If you get a strange message', ['Don’t tap links', 'Block the sender', 'Report it in the app', 'Ask your family'], true)),
  ], { caution: 'A real company never asks for your code by message.' });

  /* 24 greeting card */
  const card = L('greeting-card', 'Share a greeting card', [
    say('Open HelloCard365 in your phone’s web browser. Free greeting cards appear.', { v: 'web' }, 'Card'),
    say('Tap a card you like.', { v: 'web' }, 'Card'),
    tap('Share', { v: 'web', card: true }),
    say(`Choose ${N} in the share list.`, { v: 'web', card: true, share: [app, 'whatsapp', 'kakaotalk'].filter((k, i, a) => a.indexOf(k) === i).slice(0, 3) }, N),
    say('Choose the friend and send it.', { v: 'pick', title: 'Share', rows: [{ label: 'Maria', check: true }, { label: 'Family', check: false }], button: 'Send' }, 'Send'),
  ], { card: true });

  return [
    { key: 'start', en: 'Getting started', lessons: [what, install, signup, profile] },
    { key: 'friends', en: 'Friends', lessons: [addFriend, qr].filter(Boolean) },
    { key: 'messages', en: 'Messages, photos and stickers', lessons: [text, sendPhoto, sendVideo, voice, stickers] },
    { key: 'calls', en: 'Free calls', lessons: [voiceCall, videoCall] },
    { key: 'more', en: 'Groups and more', lessons: [group, save, forward, unsend] },
    { key: 'settings', en: 'Settings and safety', lessons: [font, notif, block, backup, newPhone, scam] },
    { key: 'cards', en: 'Greeting cards', lessons: [card] },
  ];
}
