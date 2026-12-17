// boot.js — runs first, in <head> (after js/config.js), before the analytics
// script and everything else. It is a file (not inline code) so the page's Content Security Policy
// can forbid inline scripts altogether.

// 1. A private map link carries its key after "#" (js/private.js). Keep the
//    key in memory and take it out of the address bar straight away, so it
//    never reaches the browser history or any other script. This also covers
//    a link opened in a tab that already shows the app (only the "#" changes).
(function () {
	function takeKey() {
		var match = /^#k=([a-z2-7]{52})$/i.exec(location.hash);
		if (!match) return;
		window.WAMAPS_LINK_KEY = match[1].toLowerCase();
		history.replaceState(null, "", location.pathname + location.search);
	}
	takeKey();
	window.addEventListener("hashchange", takeKey);
})();

// 1b. A shared map link (?map=<id>): start fetching the encrypted map now,
//     while the libraries and the rest of the app are still loading. Until now
//     the request only left once everything else had run. js/private.js picks
//     the answer up (PrivateShare.open); the key is not needed to fetch.
(function () {
	var id = new URLSearchParams(location.search).get("map") || "";
	if (!/^[a-z2-7]{26}$/.test(id) || typeof SHARE_FILES_URL !== "string" || !window.fetch) return;
	var promise = fetch(SHARE_FILES_URL + "/noTaskId/noMapTags/" + id + "-map").then(function (res) {
		if (!res.ok) throw new Error("Storage responded " + res.status);
		return res.arrayBuffer();
	});
	promise.catch(function () {}); // a failure is handled by private.js, which then asks again
	window.WAMAPS_MAP_FETCH = { id: id, promise: promise };
})();

// 2. Plausible analytics (the script itself is loaded after this file). By
//    default it sends the full address of the page, "?map=<id>" and anything
//    after "#" included. Here it only ever gets the page's path: no map id,
//    no key, even if step 1 had not run.
window.plausible =
	window.plausible ||
	function () {
		(window.plausible.q = window.plausible.q || []).push(arguments);
	};
window.plausible.init =
	window.plausible.init ||
	function (options) {
		window.plausible.o = options || {};
	};
window.plausible.init({
	transformRequest: function (payload) {
		payload.u = location.origin + location.pathname;
		return payload;
	},
});

// Counts an action ("Map link generated", "Map downloaded" …) in Plausible.
// Privacy: `props` only ever holds fixed labels written in the code (a file
// format, a network, a tutorial). Never anything that comes from a map or a
// chat: no map id, link, name, place or number of points.
window.track = function (name, props) {
	try {
		window.plausible(name, props ? { props: props } : undefined);
	} catch (err) {
		/* analytics must never break the app */
	}
};
