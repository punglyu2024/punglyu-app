// 앱 설치(홈 화면에 추가)가 되게 하는 최소 서비스 워커. 저장(캐시)은 하지 않음: 늘 최신 화면.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});

// 관리자 알림: supabase/functions/notify-new-member 가 보냄. 누르면 가입 승인 화면으로
self.addEventListener('push', (e) => {
  let d = {}; try { d = e.data.json(); } catch { d = { body: e.data?.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || '風流 PUNGLYU', { body: d.body || '', icon: '/icon-192.png', badge: '/icon-192.png', data: { url: d.url || '/' } }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = e.notification.data?.url || '/';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((cs) => {
    const c = cs.find((x) => x.url.startsWith(self.registration.scope));
    return c ? c.navigate(url).catch(() => null).then((w) => (w || c).focus()) : self.clients.openWindow(url);
  }));
});
