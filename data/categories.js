/** 홈 카테고리(교육 메뉴). ready: 이번에 수업을 제공하는 카테고리 */
export const CATEGORIES = [
  { id: 'galaxy', title: '갤럭시 휴대폰 사용방법', desc: '전원 켜기부터 사진 보내기, 문제 해결까지', href: '#/galaxy', ready: true },
  { id: 'iphone', title: '아이폰 사용법', desc: '처음부터 하나씩 쉽게 배우는 아이폰', href: '/learn/iphone/', ready: true },
  { id: 'kakaotalk', title: '카카오톡 사용법', desc: '처음부터 하나씩 쉽게 배우는 카카오톡', href: '#/kakaotalk', ready: true, preparing: true, koOnly: true },
  { id: 'youtube', title: '유튜브 사용법', desc: '음악 듣기, 동영상 보기부터 나만의 유튜브 채널 만들기까지', href: '/learn/youtube/', ready: true },
  { id: 'scam', title: '전화 사기 예방 교실', desc: '기관·가족 사칭, 대출·택배 미끼, 인증번호 요구 막기', href: '#/scam', ready: true },
  { id: 'digital-life', title: '생활 디지털 연습장', desc: '키오스크·교통·병원·은행 앱을 안전하게 연습해요', href: '#/digital', ready: true },
  { id: 'ai', title: '시니어 AI 교실', desc: 'AI에게 묻고 글·사진·말로 도움받기, AI 사기 막기', href: '#/ai', ready: true },
  { id: 'creative', title: '시니어 창작교실', desc: '사진·영상·글·그림으로 나만의 작품 만들기', href: '#/creative', ready: true },
  { id: 'career', title: '시니어 재취업·창업교실', desc: '일자리 찾기·이력서·면접, 작은 창업과 온라인 판매', href: '#/career', ready: true },
];
