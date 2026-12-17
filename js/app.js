// app.js — UI behaviour, ported from main.js / MainMenu.jsx / mapOverlays.js.

(function () {
	const $ = (id) => document.getElementById(id);

	const loaderEl = $("loader");
	const brandEl = $("brand");
	const loadingMessageEl = $("loadingMessage");
	const offlineMessageEl = $("offline-message");
	const onlineDotEl = $("online-dot");
	const mapEl = $("map");
	const dragOverlay = $("drag-overlay");
	const mapTitleEl = $("map-title");
	const basemapBtn = $("base-map--toggle");
	const createBtn = $("create");
	const reportBtn = $("open-report");
	const dataBtn = $("open-data");
	const shareBtn = $("open-share");
	const shareModal = $("share-modal");
	const actionButtonsEl = createBtn.parentElement;
	const sharingModal = $("sharing-modal");
	const modalClose = $("create-modal-close");
	const importChatBtn = $("import-chat-btn");
	const demoChatBtn = $("demo-chat-btn");
	const exportHelpLink = $("export-help-link");
	const exportHelp = $("export-help");
	const shareHelpLink = $("share-help-link");
	const shareHelp = $("share-help");
	const fileInput = $("file-input");
	const filePickerButton = $("filePickerButton");

	let currentDataset = null; // GeoJSON FeatureCollection (== currentDataset in React)
	// Names of the contributors. A chat imported in this session shows the names
	// in the chat on the map; what is shared (report, private link, downloads)
	// uses city names instead while the "Anonymise group members' names" switch is on.
	// observerNames is { city name: name in the chat }, or null when the map was
	// not made from a chat here (then there is nothing to switch).
	let observerNames = null;
	let namesAnonymised = true;

	/* ------------------------------------------------------------------
	 * Browser recommendation (from main.js)
	 * ---------------------------------------------------------------- */
	function showBrowserRecommendationIfNeeded() {
		const ua = navigator.userAgent;
		const isMobile =
			/iPad|iPhone|iPod|android|Mobile|mini|Fennec|Symbian|Windows Phone|BlackBerry|IEMobile/i.test(ua) ||
			(window.innerWidth <= 1024 && ("ontouchstart" in window || navigator.maxTouchPoints > 0));
		const isChrome = /Chrome/.test(ua) && !/Edg|OPR|Brave|SamsungBrowser|UCBrowser|CriOS/.test(ua);
		const isEdge = /Edg/.test(ua);
		if (isMobile && !(isChrome || isEdge)) {
			alert(t("WAMaps works best on Chrome or Edge browsers."));
		}
	}
	showBrowserRecommendationIfNeeded();

	/* ------------------------------------------------------------------
	 * Splash loader (Loader.jsx: hidden after 1800 ms, then brand appears)
	 * ---------------------------------------------------------------- */
	// The green "Your map is loading" box waits for the splash to finish: a map
	// that starts loading straight away (opened from a link, or a file shared to
	// the app) must not show it on top of the splash.
	let splashDone = false;
	let loadingWanted = false;
	setTimeout(() => {
		loaderEl.style.display = "none";
		brandEl.style.display = "flex";
		map.invalidateSize();
		splashDone = true;
		if (loadingWanted) showLoadingMessage(true);
	}, 1800);

	/* ------------------------------------------------------------------
	 * Online / offline indicator (main.js)
	 * ---------------------------------------------------------------- */
	const setOnline = (online) => {
		onlineDotEl.style.backgroundColor = online ? "transparent" : "#FF6B35";
		onlineDotEl.title = t(online ? "Online" : "Offline");
	};
	setOnline(navigator.onLine);
	window.addEventListener("online", () => {
		setOnline(true);
		offlineMessageEl.style.display = "none";
	});
	window.addEventListener("offline", () => {
		setOnline(false);
		offlineMessageEl.style.display = "block";
		setTimeout(() => (offlineMessageEl.style.display = "none"), 5000);
	});

	/* ------------------------------------------------------------------
	 * Basemap toggle
	 * ---------------------------------------------------------------- */
	let nextBasemap = "satellite view"; // what the next click shows
	const refreshBasemapTitle = () => (basemapBtn.title = t(`Switch to ${nextBasemap}`));
	refreshBasemapTitle();
	basemapBtn.addEventListener("click", () => {
		track("Basemap switched", { basemap: nextBasemap.split(" ")[0] }); // "dark", "satellite" or "street": the one now shown
		nextBasemap = toggleBasemap();
		refreshBasemapTitle();
	});

	/* ------------------------------------------------------------------
	 * Create modal (CreateModal in mapOverlays.js)
	 * ---------------------------------------------------------------- */
	const openCreateModal = () => (sharingModal.style.display = "flex");
	// "?" below the two buttons shows / hides the explanations
	const moreBtn = $("modal-more-btn");
	const moreEl = $("modal-more");
	const showMore = (visible) => {
		moreEl.style.display = visible ? "flex" : "none";
		moreBtn.setAttribute("aria-expanded", String(visible));
		moreBtn.classList.toggle("is-open", visible);
	};
	moreBtn.addEventListener("click", () => {
		const open = moreEl.style.display === "none";
		if (open) track("Help opened");
		showMore(open);
	});

	const closeCreateModal = () => {
		sharingModal.style.display = "none";
		showContactView(false);
		showMore(false);
	};

	/* "Get in touch": contact form inside the modal, sent through Formspree */
	const modalMainView = sharingModal.querySelector(".option-button-container");
	const contactView = $("contact-view");
	const contactForm = $("contact-form");
	const contactStatus = $("contact-status");
	const contactSend = $("contact-send");

	function showContactView(visible) {
		modalMainView.style.display = visible ? "none" : "flex";
		contactView.style.display = visible ? "block" : "none";
		contactStatus.textContent = "";
		contactStatus.className = "contact-status";
		sharingModal.scrollTop = 0;
	}
	$("contact-link").addEventListener("click", (e) => {
		e.preventDefault();
		showContactView(true);
		contactForm.elements.name.focus();
	});
	$("contact-back").addEventListener("click", () => showContactView(false));
	contactForm.addEventListener("submit", async (e) => {
		e.preventDefault();
		const data = new FormData(contactForm);
		data.append("_subject", "New contact from WhatsApp Maps");
		const sendLabel = contactSend.querySelector("span"); // next to the button's icon
		contactSend.disabled = true;
		sendLabel.textContent = t("Sending…");
		contactStatus.className = "contact-status";
		contactStatus.textContent = "";
		try {
			const res = await fetch(CONTACT_FORM_URL, { method: "POST", body: data, headers: { Accept: "application/json" } });
			if (!res.ok) throw new Error("Formspree responded " + res.status);
			contactForm.reset();
			contactStatus.classList.add("contact-status--ok");
			contactStatus.textContent = t("Thank you. We'll get back to you shortly.");
		} catch (err) {
			console.error("Error sending contact form:", err);
			contactStatus.classList.add("contact-status--error");
			contactStatus.textContent = t("Something went wrong. Please try again in a moment.");
		} finally {
			contactSend.disabled = false;
			sendLabel.textContent = t("Send message");
		}
	});

	modalClose.addEventListener("click", closeCreateModal);
	// Show / hide a help text (the emoji numbers them: one finger, two fingers).
	// Opening one help text collapses the other.
	const helps = [
		[exportHelpLink, exportHelp, $("export-help-emoji")],
		[shareHelpLink, shareHelp, $("share-help-emoji")],
	];
	let autoHowTimer = null;
	const setHelp = (helpEl, emojiEl, open) => {
		helpEl.style.display = open ? "flex" : "none";
		emojiEl.parentElement.setAttribute("aria-expanded", String(open));
	};
	helps.forEach(([link, helpEl, emojiEl]) =>
		link.addEventListener("click", (e) => {
			e.preventDefault();
			const open = helpEl.style.display === "none";
			helps.forEach(([, otherHelp, otherEmoji]) => setHelp(otherHelp, otherEmoji, false));
			setHelp(helpEl, emojiEl, open);
			if (open && helpEl === shareHelp) track("Tutorial opened", { tutorial: "collect" });
			// "How do I export…": after half a second, show the mobile animation unless one was chosen
			clearTimeout(autoHowTimer);
			if (open && helpEl === exportHelp) {
				autoHowTimer = setTimeout(() => {
					const chosen = exportHelp.querySelector('[data-how][aria-pressed="true"]');
					if (exportHelp.style.display !== "none" && !chosen) exportHelp.querySelector('[data-how="mobile"]').click();
				}, 500);
			}
		})
	);
	// "How do I export…": mobile or PC? Shows the animation for the choice.
	exportHelp.addEventListener("click", (e) => {
		const choice = e.target.closest("[data-how]")?.dataset.how;
		if (!choice) return;
		const shown = exportHelp.querySelector('[data-how][aria-pressed="true"]')?.dataset.how;
		if (choice !== shown) track("Tutorial opened", { tutorial: `export-${choice}` });
		exportHelp.querySelectorAll("[data-how]").forEach((btn) => btn.setAttribute("aria-pressed", String(btn.dataset.how === choice)));
		exportHelp.querySelectorAll("[data-how-panel]").forEach((panel) => (panel.style.display = panel.dataset.howPanel === choice ? "block" : "none"));
	});
	// Links with data-track="<event name>" ("Check the code", the two articles)
	// count their clicks; data-article says which article it is
	document.addEventListener("click", (e) => {
		const link = e.target.closest("[data-track]");
		if (!link) return;
		track(link.dataset.track, link.dataset.article ? { article: link.dataset.article } : undefined);
	});
	// "Disclaimer" at the bottom of the report and "Share map" views: count when it is opened
	document.querySelectorAll(".view-disclaimer").forEach((details) =>
		details.addEventListener("toggle", () => {
			if (details.open) track("Disclaimer opened");
		})
	);
	// close when clicking outside (useClickOutside)
	document.addEventListener("mousedown", (e) => {
		if (sharingModal.style.display !== "none" && !sharingModal.contains(e.target) && e.target !== createBtn && !createBtn.contains(e.target)) {
			closeCreateModal();
		}
	});
	importChatBtn.addEventListener("click", () => {
		filePickerButton.click();
		closeCreateModal();
		const url = new URL(window.location.href);
		url.searchParams.delete("import");
		window.history.replaceState({}, document.title, url.toString());
	});

	/* ------------------------------------------------------------------
	 * Bottom bar. Before a chat is imported: "Create". Afterwards: a round
	 * "+" (the same Create modal) and "Share", which asks what to share:
	 * "Report" opens the report view, "Map" the "Share map" view.
	 * ---------------------------------------------------------------- */
	const handleDownloadMap = async (format) => {
		if (!currentDataset) return;
		// "zip" = the GeoJSON plus the photos from the chat (currentData.imgZip, map.js)
		const shared = shareData(); // with city names while "Anonymise group members' names" is on
		const file = format === "zip" ? await mapDataZip(shared.data, shared.imgZip) : mapDataFile(shared.data, format);
		saveFile(file);
	};
	function saveFile(file) {
		const url = URL.createObjectURL(file);
		const link = document.createElement("a");
		link.href = url;
		link.download = file.name;
		link.click();
		setTimeout(() => URL.revokeObjectURL(url), 2000);
	}

	/* ------------------------------------------------------------------
	 * "Share map" view (the "Map" button). Two numbered steps:
	 * "Generate link" encrypts and uploads the map and its photos
	 * (js/private.js). "Share map link" opens WhatsApp with a message that
	 * holds the link; it is only enabled once the link exists. Below: the
	 * downloads.
	 * ---------------------------------------------------------------- */
	let linkShare = null; // { dataset, anonymised, url }: the map that was uploaded and its private link
	let uploading = false;
	const shareView = $("share-view");
	const shareViewStatus = $("share-view-status");
	const shareProgress = $("share-progress");
	const shareProgressBar = $("share-progress-bar");
	const shareGenerateBtn = $("share-generate");
	const shareSendBtn = $("share-send");
	const shareDownloadStatus = $("share-download-status");

	// percent (0-100) shows the progress bar; without it the bar is hidden
	const setShareStatus = (text, percent) => {
		shareViewStatus.textContent = text || "";
		const busy = typeof percent === "number";
		shareProgress.style.display = busy ? "" : "none";
		if (busy) {
			shareProgressBar.style.width = `${percent}%`;
			shareProgress.setAttribute("aria-valuenow", String(percent));
		}
	};
	// the uploaded map is this one, with the names as the switch is now
	const linkIsCurrent = () => Boolean(linkShare) && linkShare.dataset === currentDataset && linkShare.anonymised === namesAnonymised;
	// Step 1, "Generate", is for a map without a link yet; step 2, "Share", needs
	// the link. The number of a finished step 1 becomes a tick.
	const shareStep1 = $("share-step-1");
	const shareStep2 = $("share-step-2");
	const shareLinkRow = $("share-link");
	const shareLinkText = $("share-link-text");
	const refreshShareButtons = () => {
		const ready = linkIsCurrent();
		shareGenerateBtn.disabled = uploading || ready;
		shareSendBtn.disabled = uploading || !ready;
		shareStep1.classList.toggle("is-active", !ready);
		shareStep1.classList.toggle("is-done", ready);
		shareStep1.querySelector(".share-step__num").textContent = ready ? "✓" : "1";
		shareStep2.classList.toggle("is-active", ready);
		// the link itself, under "Your link is ready."
		shareLinkRow.style.display = ready ? "flex" : "none";
		shareLinkText.textContent = ready ? linkShare.url : "";
	};

	// Copy button next to the link
	const shareLinkCopy = $("share-link-copy");
	let copyDoneTimer = null;
	shareLinkCopy.addEventListener("click", async () => {
		if (!linkIsCurrent()) return;
		try {
			await navigator.clipboard.writeText(linkShare.url);
		} catch (err) {
			// older browsers, or no clipboard permission
			const box = document.createElement("textarea");
			box.value = linkShare.url;
			box.style.cssText = "position: fixed; opacity: 0;";
			document.body.appendChild(box);
			box.select();
			document.execCommand("copy");
			box.remove();
		}
		track("Map link copied");
		shareLinkCopy.classList.add("is-done");
		shareLinkCopy.title = t("Copied");
		clearTimeout(copyDoneTimer);
		copyDoneTimer = setTimeout(() => {
			shareLinkCopy.classList.remove("is-done");
			shareLinkCopy.title = t("Copy the link");
		}, 1500);
	});

	// Opens the view. Nothing is encrypted or uploaded yet: that starts with
	// "Generate link".
	function openShareView() {
		if (!currentDataset) return;
		shareDownloadStatus.textContent = "";
		shareView.style.display = "flex";
		shareView.scrollTop = 0;
		refreshShareButtons();
		if (uploading) return; // the view was closed and opened again during the upload
		setShareStatus(linkIsCurrent() ? t("Your link is ready.") : "");
	}

	// "Generate link": encrypts and uploads the map (once per map and
	// per state of the "Anonymise" switch)
	async function generateLink() {
		if (!currentDataset || uploading || linkIsCurrent()) return;
		if (!navigator.onLine) return setShareStatus(t("You are offline. Connect to the internet to share the map as a link."));
		uploading = true;
		refreshShareButtons();
		refreshNamesSwitches();
		// The bar shows and starts to move at once, and creeps forward between two
		// files (never more than 15 points past what is really done): preparing
		// the map and a slow first photo no longer look like nothing is happening.
		let real = 0;
		let shown = 2;
		const showProgress = () => setShareStatus(t("Encrypting your map… {percent}%", { percent: shown }), shown);
		showProgress();
		const creep = setInterval(() => {
			if (shown >= Math.min(95, real + 15)) return;
			shown++;
			showProgress();
		}, 250);
		try {
			const dataset = currentDataset;
			const anonymised = namesAnonymised;
			const name = WAReport.nameOf(currentData, WAReport.pointsOf(currentData));
			const shared = shareData(); // what is encrypted has the names the switch says
			const { url } = await PrivateShare.upload(shared.data, shared.imgZip, name, (done, total) => {
				real = Math.round((done / total) * 100);
				shown = Math.max(shown, real);
				showProgress();
			});
			clearInterval(creep); // before the "ready" text below
			linkShare = { dataset, anonymised, url };
			track("Map link generated");
			setShareStatus(linkIsCurrent() ? t("Your link is ready.") : ""); // not when another map was imported meanwhile
		} catch (err) {
			console.error("Error sharing the map:", err);
			setShareStatus(t("The map could not be encrypted and uploaded. Check your connection and try again."));
		} finally {
			clearInterval(creep);
			uploading = false;
			refreshShareButtons();
			refreshNamesSwitches();
		}
	}
	shareGenerateBtn.addEventListener("click", generateLink);

	// "Share map link": WhatsApp with the message "Open this <group> WhatsApp
	// Map", an empty line, the private link
	shareSendBtn.addEventListener("click", () => {
		if (!linkIsCurrent()) return;
		const name = WAReport.nameOf(currentData, WAReport.pointsOf(currentData));
		const text = `${PrivateShare.messageFor(name)}\n\n${linkShare.url}`;
		track("Map link shared");
		window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener");
	});
	const closeShareView = () => (shareView.style.display = "none");
	$("share-view-close").addEventListener("click", closeShareView);
	document.addEventListener("keydown", (e) => {
		if (e.key === "Escape" && shareView.style.display !== "none") closeShareView();
	});
	$("share-downloads").addEventListener("click", async (e) => {
		const format = e.target.closest("[data-format]")?.dataset.format;
		if (!format || !currentDataset) return;
		try {
			await handleDownloadMap(format);
			track("Map downloaded", { format });
			shareDownloadStatus.textContent = format === "zip" ? t("ZIP file downloaded. Attach it to a WhatsApp chat or group.") : t("{format} file downloaded.", { format: format === "csv" ? "CSV" : "GeoJSON" });
		} catch (err) {
			console.error("Error downloading data:", err);
		}
	});

	/* ------------------------------------------------------------------
	 * Names of the contributors, and the "Anonymise group members' names" switch at the
	 * top of the report and "Share map" views.
	 *
	 * The map itself (marker popups) always shows the names in the chat.
	 * What is shared uses city names ("Paris-1234") while the switch is on,
	 * which it is by default: the report and its carousel, the encrypted
	 * map behind the private link, and the downloads. Switching rebuilds
	 * what is on screen. The names in the chat are kept in memory only.
	 * ---------------------------------------------------------------- */
	const namesSwitches = [...document.querySelectorAll("[data-names-switch]")];
	const reportView = $("report-view");

	// The dataset to share: the map's own data, or a copy of it with city names
	// while the switch is on. "observersAnonymised" travels with the data so a
	// report made from it later knows which kind of names it holds.
	function shareData() {
		if (!observerNames || !currentDataset) return currentData;
		const cityOf = {};
		for (const [city, real] of Object.entries(observerNames)) cityOf[real] = city;
		const hasCity = (name) => Object.prototype.hasOwnProperty.call(cityOf, name);
		const features = !namesAnonymised
			? currentDataset.features
			: (currentDataset.features || []).map((feature) => {
					const props = feature.properties || {};
					return hasCity(props.observer) ? { ...feature, properties: { ...props, observer: cityOf[props.observer] } } : feature;
				});
		return { data: { ...currentDataset, observersAnonymised: namesAnonymised, features }, imgZip: currentData.imgZip };
	}

	function refreshNamesSwitches() {
		// read by report.js for its "Observer names are anonymised." note
		window.WAMAPS_REAL_NAMES = observerNames ? !namesAnonymised : Boolean(currentDataset) && currentDataset.observersAnonymised === false;
		for (const label of namesSwitches) {
			label.style.display = observerNames ? "flex" : "none";
			const input = label.querySelector("input");
			input.checked = namesAnonymised;
			input.disabled = uploading; // not while a map is being encrypted
			label.querySelector(".names-switch__hint").textContent = t(
				namesAnonymised ? "Shared with city names, like “Paris-1234”. Your own map keeps the real names." : "Shared with the names in the chat."
			);
		}
	}
	function setNamesAnonymised(anonymise) {
		if (!observerNames || !currentDataset || uploading || anonymise === namesAnonymised) return refreshNamesSwitches();
		namesAnonymised = anonymise;
		linkShare = null; // the uploaded map has the other names
		refreshNamesSwitches();
		if (reportView.style.display !== "none") openReport(shareData()); // report and carousel
		if (shareView.style.display !== "none") openShareView(); // "Generate link" is enabled again
	}
	namesSwitches.forEach((label) => label.querySelector("input").addEventListener("change", (e) => {
			track("Anonymise names switched", { state: e.target.checked ? "on" : "off" });
			setNamesAnonymised(e.target.checked);
		})
	);

	const refreshCreateButton = () => {
		const hasMap = Boolean(currentDataset);
		// with a map, "Create" becomes a round "+" (it still opens the Create modal) and "Share" shows
		createBtn.title = hasMap ? t("Create another WhatsApp Map") : "";
		if (hasMap) createBtn.setAttribute("aria-label", t("Create another WhatsApp Map"));
		else createBtn.removeAttribute("aria-label");
		shareBtn.style.display = hasMap ? "flex" : "none";
		actionButtonsEl.classList.toggle("has-map", hasMap);
	};
	createBtn.addEventListener("click", openCreateModal);

	// "Share": a small window with "Report" and "Map"
	const closeShareModal = () => (shareModal.style.display = "none");
	shareBtn.addEventListener("click", () => {
		if (!currentDataset) return;
		closeCreateModal();
		shareModal.style.display = "flex";
	});
	$("share-modal-close").addEventListener("click", closeShareModal);
	shareModal.addEventListener("click", (e) => {
		if (e.target === shareModal) closeShareModal(); // a tap outside the box
	});
	document.addEventListener("keydown", (e) => {
		if (e.key === "Escape" && shareModal.style.display !== "none") closeShareModal();
	});
	reportBtn.addEventListener("click", () => {
		closeShareModal();
		if (currentDataset) track("Report opened");
		if (currentDataset) openReport(shareData()); // also holds the photo zip; city names while "Anonymise group members' names" is on
	});
	dataBtn.addEventListener("click", () => {
		closeShareModal();
		openShareView();
	});

	/* ------------------------------------------------------------------
	 * File picking (FilePicker in MainMenu.jsx) + conversion
	 * ---------------------------------------------------------------- */
	filePickerButton.addEventListener("click", () => {
		track("Import clicked");
		fileInput.click();
	});
	fileInput.addEventListener("change", (event) => {
		if (!event.target.files || event.target.files.length === 0) return;
		const file = event.target.files[0];
		loadFile(file);
		event.target.value = null; // Clear the input value
	});

	const showLoadingMessage = (visible) => {
		loadingWanted = visible;
		loadingMessageEl.style.display = visible && splashDone ? "flex" : "none";
	};

	async function loadFile(file) {
		if (!file || !allowedExtensions.some((ext) => file.name.toLowerCase().endsWith(ext))) {
			alert(t("Please drop a valid file (.zip, .txt, .geojson, .json) or image files."));
			return;
		}
		showLoadingMessage(true);
		try {
			const result = await parseWhatsAppFile(file);
			if (!result.data) {
				showLoadingMessage(false);
				const messages = {
					zip: "This file could not be opened as a ZIP. It may be incomplete or not a real ZIP file. Export the chat again from WhatsApp (\"With media\") and import the .zip file it creates.",
					empty: "This ZIP has no WhatsApp chat in it. Import the .zip file that WhatsApp creates when you export a chat.",
					chat: "The chat in this ZIP could not be read.",
				};
				if (result.error) alert(t(messages[result.error] || messages.chat));
				return;
			}
			currentDataset = result.data;
			// A chat: the import names every contributor after a city. The map shows
			// the names in the chat instead; sharing starts anonymised (shareData).
			observerNames = result.names && Object.keys(result.names).length > 0 ? result.names : null;
			if (observerNames) {
				for (const feature of result.data.features || []) {
					const props = feature.properties;
					if (props && Object.prototype.hasOwnProperty.call(observerNames, props.observer)) props.observer = observerNames[props.observer];
				}
			}
			namesAnonymised = true;
			refreshNamesSwitches();
			mapTitleEl.textContent = "";
			renderData({ data: result.data, imgZip: result.imgZip }, true);
			refreshCreateButton();
		} catch (err) {
			console.error("Error processing file:", err);
		} finally {
			// React hid the message ~300 ms after the map layer rendered
			setTimeout(() => showLoadingMessage(false), 300);
		}
	}

	/* ------------------------------------------------------------------
	 * Opened from a private map link (?map=<id>#k=<key>): show the map; photos
	 * load when needed. The key was taken out of the address bar by the inline
	 * script in index.html. A link that lost its key asks for it.
	 * ---------------------------------------------------------------- */
	const sharedMapId = PrivateShare.mapIdFromUrl();
	const keyModal = $("key-modal");
	const keyInput = $("key-input");
	const keyStatus = $("key-status");
	const keyOpenBtn = $("key-open");
	const KEY_STORE = "wamaps-map-key-"; // sessionStorage: reloading the tab does not ask again

	async function openSharedMap(text) {
		keyOpenBtn.disabled = true;
		keyStatus.textContent = t("Opening the map…");
		showLoadingMessage(true);
		try {
			const result = await PrivateShare.open(sharedMapId, text);
			try {
				sessionStorage.setItem(KEY_STORE + sharedMapId, result.key);
			} catch (err) {}
			keyModal.style.display = "none";
			keyInput.value = "";
			currentDataset = result.data;
			observerNames = null; // a received map: the names are the ones it was shared with
			namesAnonymised = true;
			refreshNamesSwitches();
			mapTitleEl.textContent = "";
			renderData({ data: result.data, imgZip: result.imgZip }, true);
			refreshCreateButton();
			track("Shared map opened");
		} catch (err) {
			if (!err.code) console.error("Error opening the shared map:", err);
			const messages = {
				nokey: "There is no key in that text. Copy the full link or the whole WhatsApp message and paste it here.",
				wrongkey: "That key does not open this map. Paste the full link you received.",
				missing: "This map is no longer available. Ask the sender to share it again.",
				network: "The map could not be loaded. Check your connection and try again.",
			};
			keyStatus.textContent = t(messages[err.code] || messages.network);
			keyModal.style.display = "flex";
		} finally {
			showLoadingMessage(false);
			keyOpenBtn.disabled = false;
		}
	}
	$("key-form").addEventListener("submit", (e) => {
		e.preventDefault();
		openSharedMap(keyInput.value);
	});
	// pasting a text that holds a key opens the map straight away
	keyInput.addEventListener("paste", () => setTimeout(() => PrivateShare.keysIn(keyInput.value).length && openSharedMap(keyInput.value), 0));
	const keyPasteBtn = $("key-paste");
	if (navigator.clipboard && navigator.clipboard.readText) {
		keyPasteBtn.style.display = "";
		keyPasteBtn.addEventListener("click", async () => {
			try {
				keyInput.value = await navigator.clipboard.readText();
				openSharedMap(keyInput.value);
			} catch (err) {
				keyStatus.textContent = t("Paste was not allowed. Press and hold in the box, then tap Paste.");
				keyInput.focus();
			}
		});
	}
	$("key-cancel").addEventListener("click", () => {
		keyModal.style.display = "none";
		history.replaceState({}, document.title, location.pathname);
	});
	if (sharedMapId) {
		let key = window.WAMAPS_LINK_KEY || null;
		try {
			key = key || sessionStorage.getItem(KEY_STORE + sharedMapId);
		} catch (err) {}
		if (key) openSharedMap(key);
		else keyModal.style.display = "flex";
	}

	// "Open demo map" / "Open demo report": fetch the demo zip and run it through
	// the normal import; the report button then opens the report of that map
	async function openDemo(withReport) {
		track(withReport ? "Demo report opened" : "Demo opened");
		closeCreateModal();
		showLoadingMessage(true);
		try {
			const response = await fetch(DEMO_CHAT_URL);
			if (!response.ok) throw new Error(`HTTP ${response.status}`);
			const blob = await response.blob();
			const name = DEMO_CHAT_URL.split("/").pop() || "demo.zip";
			const before = currentDataset;
			await loadFile(new File([blob], name, { type: "application/zip" }));
			// only when the demo was imported (loadFile reports its own errors)
			if (withReport && currentDataset && currentDataset !== before) openReport(shareData());
		} catch (err) {
			console.error("Error opening demo chat:", err);
			showLoadingMessage(false);
			alert(t("Sorry, the demo chat could not be opened. Please try again later."));
		}
	}
	demoChatBtn.addEventListener("click", () => openDemo(false));
	$("demo-report-btn").addEventListener("click", () => openDemo(true));

	setDataChangedHandler((dataset) => {
		currentDataset = dataset.data;
		linkShare = null; // the map changed: its private link must be made again
		refreshShareButtons();
	});

	// The language was switched (the globe button, js/i18n.js): the texts set from
	// here follow. The page's own texts are done by i18n.js; the report and the
	// "Share map" view are closed then (the button is on the map) and are in the
	// new language when they open.
	document.addEventListener("wamaps-language", () => {
		map.closePopup(); // marker popups are written when they open
		setOnline(navigator.onLine);
		refreshBasemapTitle();
		refreshCreateButton();
		refreshNamesSwitches();
		shareLinkCopy.title = t("Copy the link");
		setShareStatus(!uploading && linkIsCurrent() ? t("Your link is ready.") : "");
		shareDownloadStatus.textContent = "";
		keyStatus.textContent = "";
	});

	// Service worker, files shared to / opened with the installed app, install button (pwa.js)
	initPwa(loadFile);

	/* ------------------------------------------------------------------
	 * Drag & drop (Map component)
	 * ---------------------------------------------------------------- */
	let dragDepth = 0;
	["dragenter", "dragover", "dragleave", "drop"].forEach((evt) =>
		document.addEventListener(evt, (e) => {
			e.preventDefault();
			e.stopPropagation();
		})
	);
	document.addEventListener("dragenter", () => {
		dragDepth++;
		mapEl.classList.add("drag-over");
		dragOverlay.style.display = "flex";
	});
	document.addEventListener("dragleave", () => {
		dragDepth = Math.max(0, dragDepth - 1);
		if (dragDepth === 0) {
			mapEl.classList.remove("drag-over");
			dragOverlay.style.display = "none";
		}
	});
	document.addEventListener("drop", (e) => {
		dragDepth = 0;
		mapEl.classList.remove("drag-over");
		dragOverlay.style.display = "none";
		const files = [...(e.dataTransfer?.files || [])];
		if (files.length === 0) return;
		const zip = files.find((f) => f.name.toLowerCase().endsWith(".zip")) || files[0];
		loadFile(zip);
	});
})();
