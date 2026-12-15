# 風流 PUNGLYU 동아리 앱

영상·드론 촬영 동아리 풍류의 부원 앱. 정적 PWA(`www/`) + Supabase + Cloudflare Pages(GitHub 자동 배포, 빌드 없음, 결과 폴더 `www`).
틀은 한국무인항공기술협회 앱(~/한국무인항공기술협회/app)과 같다. 결정·계정 상태는 `준비.md`, 디자인 시안·CI 는 `시안.html`.

- 체험: `www/config.js` 의 키가 비어 있거나 주소 끝에 `?demo=1` → 가짜 자료로 열림
- DB: `supabase/schema.sql` 을 SQL Editor 에 붙여 넣고 Run
- 로컬 보기: `python3 -m http.server 8744 -d www`
