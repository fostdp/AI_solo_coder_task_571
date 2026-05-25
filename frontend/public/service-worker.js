self.addEventListener('install', (event) => {
  console.log('[Service Worker] 安装成功');
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  console.log('[Service Worker] 激活成功');
  event.waitUntil(clients.claim());
});

self.addEventListener('push', (event) => {
  console.log('[Service Worker] 收到推送通知');
  
  const data = event.data ? event.data.json() : {};
  
  const options = {
    body: data.body || '您有一条新通知',
    icon: data.icon || '/icon.png',
    badge: data.badge || '/badge.png',
    tag: data.tag || 'procrastination-notification',
    requireInteraction: data.requireInteraction || false,
    data: data.data || {},
    vibrate: [200, 100, 200]
  };

  event.waitUntil(
    self.registration.showNotification(data.title || '拖延干预提醒', options)
  );
});

self.addEventListener('notificationclick', (event) => {
  console.log('[Service Worker] 通知被点击');
  
  event.notification.close();

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url === '/' && 'focus' in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow('/');
      }
    })
  );
});

self.addEventListener('notificationclose', (event) => {
  console.log('[Service Worker] 通知被关闭');
});
