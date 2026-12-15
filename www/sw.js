// 앱 설치(홈 화면에 추가)가 되게 하는 최소 서비스 워커. 저장(캐시)은 하지 않음: 늘 최신 화면.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
