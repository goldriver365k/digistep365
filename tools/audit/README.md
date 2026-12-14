# DigiStep365 화면 점검 도구 (개발용)

Netlify 배포에는 쓰이지 않습니다(루트 package.json은 의존성 없음 그대로). 처음 한 번 설치:

```bash
npm run audit:install
```

| 명령 | 하는 일 | 결과 파일 |
|---|---|---|
| `npm run audit:design` | 디자인 기준(H1 32–40px, 본문 18–20px, 줄 간격, 버튼 높이·글씨, PC 넓은 화면, 16px 미만 글씨, 200% 확대) | `tools/audit/reports/<label>/design.md` |
| `npm run audit:accessibility` | axe-core WCAG 2.1 AA (PC·휴대폰) | `…/accessibility.md` |
| `npm run audit:responsive` | 6개 화면 크기 스크린샷 + 가로 스크롤·작은 글씨·작은 버튼 | `…/responsive.md`, `…/shots/*.png` |
| `npm run audit:performance` | Lighthouse 성능·접근성·권장 사항·SEO (모바일·PC) | `…/lighthouse.md` |
| `npm run audit` | 위 네 가지를 차례로 | |

기본은 저장소 폴더를 로컬 서버로 띄워 검사합니다. 운영 사이트를 검사하려면 `-- --base=https://digistep365.com`, 이름을 붙이려면 `-- --label=before` 처럼 덧붙입니다. 화면 크기 일부만: `-- --vp=pc-1920,mobile-390`, 페이지 일부만: `-- --only=home,learn-galaxy`.

Playwright는 이 환경에 설치된 Chromium(1.63.0)과 같은 버전으로 고정했습니다. 로컬 서버는 gzip 압축이 없어 성능 점수가 운영 사이트보다 조금 낮게 나옵니다.
