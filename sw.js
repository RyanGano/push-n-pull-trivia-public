// Only here for turn notifications. It caches nothing, so the site is never stale.

self.addEventListener('push', (event) => {
  let data = {}
  try {
    data = event.data ? event.data.json() : {}
  } catch {
    data = {}
  }
  const title = data.title || 'Push-n-Pull Trivia'
  event.waitUntil(
    self.registration.showNotification(title, {
      body: data.body || "It's your turn.",
      tag: data.tag,
      // A game's newer notice replaces its older one. Without this it would do so silently.
      renotify: Boolean(data.tag),
      icon: '/icon-192.png',
      badge: '/badge-96.png',
      data: { url: data.url || '/' },
    }),
  )
})

// Take charge of pages already open, so a notification tap can steer them without a reload.
self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim())
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const path = (event.notification.data && event.notification.data.url) || '/'
  const target = new URL(path, self.location.origin).href
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windows) => {
      const open = windows.find((client) => new URL(client.url).origin === self.location.origin && 'focus' in client)
      if (!open) return self.clients.openWindow(target)
      // navigate() refuses a page this worker doesn't control; open a fresh one then.
      return open
        .focus()
        .then((focused) => focused.navigate(target))
        .catch(() => self.clients.openWindow(target))
    }),
  )
})
