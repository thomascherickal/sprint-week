// Offline support. `npm run precache` rewrites the two lines below.
const VERSION = 'b17ca7370f5b';
const FILES = ['./', './icons/apple-touch-icon.png', './icons/digital-futurist-logo.jpg', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './index.html', './manifest.webmanifest', './src/ai/connect.js', './src/ai/errors.js', './src/ai/fallback.js', './src/ai/fixes.js', './src/ai/index.js', './src/ai/key-card.js', './src/ai/limits.js', './src/ai/local.js', './src/ai/openrouter.js', './src/ai/picker.js', './src/ai/queries.js', './src/ai/rank.js', './src/ai/settings-screen.js', './src/ai/sidebar.js', './src/ai/state.js', './src/app/alerts.js', './src/app/app.js', './src/app/checkin.js', './src/app/goal-card.js', './src/app/goal-form.js', './src/app/plan.js', './src/app/review.js', './src/app/sample-goals.js', './src/app/sample-reviews.js', './src/app/sample.js', './src/app/settings.js', './src/app/state.js', './src/app/templates.js', './src/app/timer-actions.js', './src/app/timer-view.js', './src/app/today.js', './src/app/weeks.js', './src/boot.js', './src/core/backup.js', './src/core/db.js', './src/core/dom.js', './src/core/files.js', './src/core/schema.js', './src/core/store.js', './src/core/sw-register.js', './src/core/theme-boot.js', './src/core/theme.js', './src/core/toast.js', './src/core/validate.js', './src/main.js', './src/rules/dates.js', './src/rules/sprints.js', './src/rules/timer.js', './src/rules/week.js', './src/ui/about-screen.js', './src/ui/autosave.js', './src/ui/banners.js', './src/ui/data-screen.js', './src/ui/dialog.js', './src/ui/empty.js', './src/ui/explain.js', './src/ui/links.js', './src/ui/sample-data.js', './src/ui/sample-screen.js', './src/ui/shell.js', './styles/ai.css', './styles/app.css', './styles/base.css', './styles/components.css', './styles/fonts/OFL.txt', './styles/fonts/fraunces.woff2', './styles/fonts/inter.woff', './styles/fonts/oswald.woff', './styles/fonts/rubik.woff', './styles/fonts/spacegrotesk.woff', './styles/fonts/springald.woff', './styles/look.css', './styles/themes.css'];

const PREFIX = 'sprint-week-';
const CACHE = PREFIX + VERSION;

self.addEventListener('install', (event) => {
  const requests = FILES.map((file) => new Request(new URL(file, self.location), { cache: 'reload' }));
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(requests)));
});

// Other apps share this origin, so only this app's old caches may be deleted.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter((n) => n.startsWith(PREFIX) && n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'skipWaiting') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || !url.href.startsWith(new URL('./', self.location).href)) return;
  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const hit = await cache.match(request, { ignoreSearch: true });
      if (hit) return hit;
      if (request.mode === 'navigate') return (await cache.match(new URL('./index.html', self.location))) ?? fetch(request);
      return fetch(request);
    }),
  );
});
