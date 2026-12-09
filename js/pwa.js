// pwa.js — the "installable app" part: service worker, files shared to the
// installed app (WhatsApp > Export chat > WhatsApp Maps), files opened with
// the app, and the "Install app" button. Called once from app.js.

const SHARE_CACHE = "wamaps-shared-files"; // filled by sw.js

// Several files become one .zip, so the normal import can read them: some
// WhatsApp versions share the chat as a .txt plus each photo instead of a .zip.
async function fileToImport(files) {
	files = files.filter(Boolean);
	if (files.length === 0) return null;
	const hasExt = (file, ext) => file.name.toLowerCase().endsWith(ext);
	const zip = files.find((f) => hasExt(f, ".zip") || /zip/i.test(f.type));
	if (zip) return hasExt(zip, ".zip") ? zip : new File([zip], zip.name + ".zip", { type: "application/zip" });
	if (files.length === 1) return files[0];
	const chat = files.find((f) => hasExt(f, ".txt"));
	if (!chat) return files.find((f) => hasExt(f, ".geojson") || hasExt(f, ".json")) || files[0];
	const bundle = new JSZip();
	files.forEach((f) => bundle.file(f.name, f));
	const blob = await bundle.generateAsync({ type: "blob" });
	return new File([blob], chat.name.replace(/\.txt$/i, "") + ".zip", { type: "application/zip" });
}

// Files the service worker parked for us after a share
async function takeSharedFiles() {
	if (!("caches" in window) || !(await caches.has(SHARE_CACHE))) return [];
	const cache = await caches.open(SHARE_CACHE);
	const files = [];
	for (const request of await cache.keys()) {
		const response = await cache.match(request);
		if (!response) continue;
		const name = decodeURIComponent(response.headers.get("X-File-Name") || "shared-file");
		files.push(new File([await response.blob()], name, { type: response.headers.get("Content-Type") || "" }));
	}
	await caches.delete(SHARE_CACHE);
	return files;
}

function initPwa(loadFile) {
	const isStandalone = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;

	/* "Install this app first" (above the mobile export animation) is only for
	   devices without the app. Android shares storage between the browser and
	   the installed app, so the flag also hides it in the browser there. */
	const INSTALLED_KEY = "wamaps-installed";
	const markInstalled = () => {
		try {
			localStorage.setItem(INSTALLED_KEY, "1");
		} catch (err) {}
		const note = document.getElementById("how-install-note");
		if (note) note.style.display = "none";
	};
	let wasInstalled = false;
	try {
		wasInstalled = localStorage.getItem(INSTALLED_KEY) === "1";
	} catch (err) {}
	if (isStandalone || wasInstalled) markInstalled();
	window.addEventListener("appinstalled", markInstalled);

	const open = async (files) => {
		try {
			const file = await fileToImport(files);
			if (file) loadFile(file);
		} catch (err) {
			console.error("Error opening the file:", err);
		}
	};

	/* Service worker (needs https or localhost; not available from file://) */
	if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
		navigator.serviceWorker.register("sw.js").catch((err) => console.info("Service worker not registered:", err));
	}

	/* Opened by sharing a file to the app */
	if (new URLSearchParams(location.search).has("share-target")) {
		history.replaceState({}, document.title, location.pathname);
		takeSharedFiles().then((files) => {
			if (files.length) open(files);
			else alert(t("The shared file could not be read. Please use \"Import chat\" instead."));
		});
	}

	/* Opened with "Open with > WhatsApp Maps" (manifest "file_handlers", desktop) */
	if ("launchQueue" in window) {
		window.launchQueue.setConsumer(async (launchParams) => {
			if (!launchParams.files || launchParams.files.length === 0) return;
			open(await Promise.all(launchParams.files.map((handle) => handle.getFile())));
		});
	}

	/* "Install app" button in the Create modal */
	const installBtn = document.getElementById("install-app-btn");
	const iosHint = document.getElementById("install-ios-hint");
	let installPrompt = null;
	// On a computer the button is only offered the first DESKTOP_INSTALL_LOADS
	// times the website is opened (counted in localStorage); phones and tablets
	// always get it.
	const DESKTOP_LOADS_KEY = "wamaps-desktop-loads";
	const DESKTOP_INSTALL_LOADS = 2;
	let offerInstall = true;
	if (!isMobileOrTablet() && !isStandalone) {
		try {
			const loads = (parseInt(localStorage.getItem(DESKTOP_LOADS_KEY), 10) || 0) + 1;
			offerInstall = loads <= DESKTOP_INSTALL_LOADS;
			if (offerInstall) localStorage.setItem(DESKTOP_LOADS_KEY, String(loads)); // no need to count further
		} catch (err) {}
	}
	window.addEventListener("beforeinstallprompt", (e) => {
		e.preventDefault(); // keep the browser's own mini-infobar away
		installPrompt = e;
		// the browser only offers to install when the app is not installed (e.g. it was removed)
		try {
			localStorage.removeItem(INSTALLED_KEY);
		} catch (err) {}
		const note = document.getElementById("how-install-note");
		if (note && !isStandalone) note.style.display = "";
		if (offerInstall) installBtn.style.display = "";
	});
	installBtn.addEventListener("click", async () => {
		if (!installPrompt) return;
		track("Install clicked");
		installPrompt.prompt();
		await installPrompt.userChoice;
		installPrompt = null;
		installBtn.style.display = "none";
	});
	window.addEventListener("appinstalled", () => {
		installPrompt = null;
		installBtn.style.display = "none";
	});
	// iPhone / iPad have no install prompt: explain the manual way
	const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
	if (isIOS && !isStandalone) iosHint.style.display = "";
}
