// sw.js — service worker of the WhatsApp Maps PWA (no build step, no Workbox).
//
// 1. Receives files shared to the installed app (manifest "share_target"):
//    WhatsApp > Export chat > WhatsApp Maps. The files are parked in a cache
//    and the page picks them up (js/pwa.js).
// 2. Keeps a copy of the app so it opens offline:
//      own files        network first, cached copy when offline
//      CDN libraries    cache first (their URLs carry a version)
//      map tiles        cache first, at most MAX_TILES kept
//
// Bump VERSION to throw away the old caches.

const VERSION = "v13";
const APP_CACHE = `wamaps-app-${VERSION}`;
const CDN_CACHE = `wamaps-cdn-${VERSION}`;
const TILE_CACHE = `wamaps-tiles-${VERSION}`;
const SHARE_CACHE = "wamaps-shared-files"; // read and emptied by js/pwa.js
const MAX_TILES = 300;

const APP_FILES = [
	"./index.html",
	"./manifest.webmanifest",
	"./css/style.css",
	"./js/boot.js",
	"./js/config.js",
	"./js/i18n.js",
	"./js/utils.js",
	"./js/import_whatsapp.js",
	"./js/map.js",
	"./js/report.js",
	"./js/photos.js",
	"./js/share.js",
	"./js/private.js",
	"./js/pwa.js",
	"./js/app.js",
	"./images/favicon.png",
	"./images/logo.png",
	"./images/apple-touch-icon.png",
	"./images/WAMapsMarker.png",
	"./images/checkingPw.gif",
	"./images/icons/icon-192.png",
];

const CDN_FILES = [
	"https://unpkg.com/leaflet@1.9.4/dist/leaflet.css",
	"https://unpkg.com/leaflet@1.9.4/dist/leaflet.js",
	"https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js",
	"https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js",
	"https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js",
];
const CDN_HOSTS = ["unpkg.com", "cdnjs.cloudflare.com"];
const TILE_HOSTS = ["api.mapbox.com", "tile.openstreetmap.org"];

self.addEventListener("install", (event) => {
	event.waitUntil(
		(async () => {
			const app = await caches.open(APP_CACHE);
			await app.addAll(APP_FILES.map((url) => new Request(url, { cache: "reload" })));
			// The libraries are a bonus: a CDN hiccup must not stop the install.
			const cdn = await caches.open(CDN_CACHE);
			await Promise.allSettled(CDN_FILES.map((url) => cdn.add(new Request(url, { mode: "cors" }))));
			await self.skipWaiting();
		})()
	);
});

self.addEventListener("activate", (event) => {
	event.waitUntil(
		(async () => {
			const keep = [APP_CACHE, CDN_CACHE, TILE_CACHE, SHARE_CACHE];
			const names = await caches.keys();
			await Promise.all(names.filter((name) => name.startsWith("wamaps-") && !keep.includes(name)).map((name) => caches.delete(name)));
			await self.clients.claim();
		})()
	);
});

self.addEventListener("fetch", (event) => {
	const request = event.request;
	const url = new URL(request.url);

	if (request.method === "POST" && url.origin === self.location.origin && url.pathname.endsWith("/share-target")) {
		event.respondWith(receiveSharedFiles(request));
		return;
	}
	if (request.method !== "GET") return;

	if (url.origin === self.location.origin) {
		event.respondWith(networkFirst(request, url));
	} else if (CDN_HOSTS.includes(url.hostname)) {
		event.respondWith(cacheFirst(request, CDN_CACHE));
	} else if (TILE_HOSTS.includes(url.hostname)) {
		event.respondWith(cacheFirst(request, TILE_CACHE, MAX_TILES));
	}
	// anything else (analytics, demo chat, contact form) goes straight to the network
});

/* ------------------------------------------------------------------
 * Share target: park the shared files, then open the app. The page reads
 * them from SHARE_CACHE, so nothing is lost if this worker is stopped
 * before the page has loaded.
 * ---------------------------------------------------------------- */
async function receiveSharedFiles(request) {
	try {
		const formData = await request.formData();
		const files = formData.getAll("file").filter((entry) => entry instanceof File);
		await caches.delete(SHARE_CACHE);
		const cache = await caches.open(SHARE_CACHE);
		await Promise.all(
			files.map((file, index) =>
				cache.put(
					`./shared-file/${index}`,
					new Response(file, {
						headers: {
							"Content-Type": file.type || "application/octet-stream",
							"X-File-Name": encodeURIComponent(file.name || `file-${index}`),
						},
					})
				)
			)
		);
	} catch (err) {
		console.error("Could not read the shared files:", err);
	}
	return Response.redirect("./?share-target", 303);
}

/* ------------------------------------------------------------------
 * Caching strategies
 * ---------------------------------------------------------------- */

// Own files are stored without their ?v= / ?share-target query, one copy each.
function appCacheKey(request, url) {
	if (request.mode === "navigate") return new URL("./index.html", self.registration.scope).href;
	return url.origin + url.pathname;
}

async function networkFirst(request, url) {
	const cache = await caches.open(APP_CACHE);
	const key = appCacheKey(request, url);
	try {
		// "no-cache" = always ask the server whether the file changed, so an
		// update is never hidden by the browser's own HTTP cache
		const response = await (request.mode === "navigate" ? fetch(request.url, { cache: "no-cache" }) : fetch(request, { cache: "no-cache" }));
		if (response.ok && response.type === "basic") cache.put(key, response.clone());
		return response;
	} catch (err) {
		const cached = await cache.match(key);
		if (cached) return cached;
		throw err;
	}
}

async function cacheFirst(request, cacheName, maxEntries) {
	const cache = await caches.open(cacheName);
	const cached = await cache.match(request.url);
	// The libraries are requested with an "integrity" fingerprint, which the
	// browser can only check on a readable (CORS) copy: an "opaque" one kept
	// from before would be refused, so it is fetched again.
	if (cached && !(request.mode === "cors" && cached.type === "opaque")) return cached;
	const response = await fetch(request);
	// "opaque" = loaded without CORS (plain <script> / <img>); still worth keeping
	if (response.ok || response.type === "opaque") {
		await cache.put(request.url, response.clone());
		if (maxEntries) trim(cache, maxEntries);
	}
	return response;
}

async function trim(cache, maxEntries) {
	const keys = await cache.keys();
	await Promise.all(keys.slice(0, Math.max(0, keys.length - maxEntries)).map((key) => cache.delete(key)));
}
