// Service Worker for Push Notifications

self.addEventListener('push', function(event) {
  console.log('Push notification received:', event);

  const data = event.data ? event.data.json() : {};
  const title = data.title || 'Daily Discipline Reminder';
  const body = data.body || 'Time for your spiritual disciplines!';
  const icon = data.icon || '/icon-192x192.png';
  const badge = data.badge || '/badge-72x72.png';

  const options = {
    body,
    icon,
    badge,
    vibrate: [100, 50, 100],
    data: data.url ? { url: data.url } : {},
    actions: [
      {
        action: 'open',
        title: 'Open App',
        icon: '/icon-192x192.png'
      },
      {
        action: 'close',
        title: 'Dismiss'
      }
    ]
  };

  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});

self.addEventListener('notificationclick', function(event) {
  console.log('Notification clicked:', event);
  
  event.notification.close();

  if (event.action === 'open' || !event.action) {
    event.waitUntil(
      clients.openWindow(event.notification.data.url || '/')
    );
  }
});

self.addEventListener('notificationclose', function(event) {
  console.log('Notification closed:', event);
});