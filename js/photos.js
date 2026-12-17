// photos.js — the photos of the map, shown as chat messages next to the map.
//
//   phone      a sheet at the bottom of the screen with a row of photos to
//              swipe through; its handle folds it down to a title bar
//   wide screen a panel on the left, the photos one under another like a chat
//
// Every photo is a message bubble: the sender's name, the picture, the text
// sent with the point as its caption, the time. A tap on a bubble goes to its
// point on the map; a tap on a marker brings its bubble into view.
//
// Depends on map.js (map, el, featureImages, getImageURLFromZip, focusFeature)
// and report.js (WAReport.nameOf). map.js calls PhotoStrip.render / select.

const PhotoStrip = (() => {
	const mapEl = document.getElementById("map");
	const root = document.getElementById("photo-panel");
	const listEl = document.getElementById("photo-panel-list");
	const titleEl = document.getElementById("photo-panel-title");
	const countEl = document.getElementById("photo-panel-count");
	const headEl = document.getElementById("photo-panel-head");
	const toggleBtn = document.getElementById("photo-panel-toggle");
	const openBtn = document.getElementById("photo-panel-open");
	const openCountEl = document.getElementById("photo-panel-open-count");

	const phone = window.matchMedia("(max-width: 768px)");
	const PEEK = 52; // px of the folded sheet that stay on screen (handle and title)
	// name colours of a WhatsApp group chat
	const NAME_COLOURS = ["#06a58d", "#d4423b", "#7f66ff", "#c4532d", "#1f7aec", "#b4876e", "#a5488f", "#3b8a3f", "#d0871a", "#5a6bd8"];

	let items = []; // { feature, node }
	let dataset = null;
	let active = null; // the selected feature
	let collapsed = false;
	let foldedByPopup = false; // the sheet folded itself because a popup opened
	let observer = null;

	const isShown = () => items.length > 0;

	/* ---------- texts of a bubble ---------- */
	const captionOf = (feature) =>
		String(feature.properties.observations || "")
			.replace(/remove_this_msg/g, "")
			.replace(/<br\s*\/?>/gi, "\n")
			.replace(/\n{3,}/g, "\n\n")
			.trim();

	const dateOf = (feature) => {
		const date = new Date(feature.properties.datetime);
		return isNaN(date) ? null : date;
	};
	const timeText = (date) => date.toLocaleTimeString(I18N.lang, { hour: "2-digit", minute: "2-digit" });
	const dayText = (date) => date.toLocaleDateString(I18N.lang, { day: "numeric", month: "long", year: "numeric" });
	const shortDayText = (date) => date.toLocaleDateString(I18N.lang, { day: "numeric", month: "short" });

	function colourOf(feature) {
		if (feature.properties.markerColour) return feature.properties.markerColour;
		const name = String(feature.properties.observer || "");
		let hash = 0;
		for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
		return NAME_COLOURS[hash % NAME_COLOURS.length];
	}

	/* ---------- the room the panel takes from the map ---------- */
	// { left, bottom } in px: what the open panel covers. With forPopup, the
	// phone's sheet counts as folded: it folds when a popup opens.
	function insets(forPopup) {
		if (!isShown()) return { left: 0, bottom: 0 };
		if (phone.matches) return { left: 0, bottom: collapsed || forPopup ? PEEK : root.offsetHeight };
		return { left: collapsed ? 0 : root.offsetLeft + root.offsetWidth, bottom: 0 };
	}
	// the bottom buttons and the map's scale sit above the phone's sheet
	function refreshLayout() {
		const on = isShown();
		mapEl.classList.toggle("photos-on", on);
		mapEl.classList.toggle("photos-collapsed", on && collapsed);
		mapEl.style.setProperty("--photos-h", `${on && phone.matches ? insets().bottom : 0}px`);
	}

	function setCollapsed(value) {
		collapsed = value;
		root.classList.toggle("is-collapsed", collapsed);
		toggleBtn.setAttribute("aria-expanded", String(!collapsed));
		toggleBtn.title = t(collapsed ? "Show photos" : "Hide photos");
		toggleBtn.setAttribute("aria-label", toggleBtn.title);
		openBtn.hidden = !(isShown() && collapsed);
		refreshLayout();
	}

	/* ---------- one bubble ---------- */
	function bubble(feature) {
		const filenames = feature.properties.imgFilenames;
		const caption = captionOf(feature);
		const date = dateOf(feature);

		const node = el("button", "photo-msg" + (caption ? "" : " photo-msg--bare"));
		node.type = "button";
		const name = el("span", "photo-msg__name", feature.properties.observer || "");
		name.style.color = colourOf(feature);

		const media = el("span", "photo-msg__media");
		const img = document.createElement("img");
		img.alt = caption || t("Feature image {n}", { n: 1 });
		img.decoding = "async";
		img.draggable = false;
		img.dataset.filename = filenames[0];
		media.appendChild(img);
		if (filenames.length > 1) media.appendChild(el("span", "photo-msg__more", `+${filenames.length - 1}`));

		node.append(name, media);
		if (caption) node.appendChild(el("span", "photo-msg__caption", caption));
		if (date) {
			const time = el("span", "photo-msg__time");
			time.append(el("span", "photo-msg__day", shortDayText(date)), timeText(date));
			node.appendChild(time);
		}
		node.addEventListener("click", () => {
			if (dragged) return; // the row was dragged with the mouse: not a click
			select(feature, false);
			focusFeature(feature);
		});
		return node;
	}

	// A photo is read from the zip (or fetched, for a shared map) when its bubble
	// comes near the visible part of the list
	async function loadPhoto(img) {
		const filename = img.dataset.filename;
		if (!filename || img.dataset.state) return;
		img.dataset.state = "loading";
		const shown = dataset;
		if (!featureImages[filename]) featureImages[filename] = await getImageURLFromZip(shown.imgZip, filename);
		if (shown !== dataset) return; // another map was opened meanwhile
		if (featureImages[filename]) {
			img.addEventListener("load", () => (img.dataset.state = "done"), { once: true });
			img.src = featureImages[filename];
		} else {
			img.dataset.state = "missing";
			img.closest(".photo-msg__media").classList.add("is-missing");
		}
	}

	/* ---------- the whole list ---------- */
	function render(newDataset) {
		const sameMap = dataset && newDataset && dataset.data === newDataset.data;
		const scroll = { left: listEl.scrollLeft, top: listEl.scrollTop };
		dataset = newDataset;
		if (observer) observer.disconnect();
		listEl.innerHTML = "";
		items = [];

		const features = dataset && dataset.imgZip && Array.isArray(dataset.data?.features) ? dataset.data.features : [];
		const withPhotos = features
			.filter((f) => f.geometry?.coordinates && f.properties?.imgFilenames?.length > 0)
			.sort((a, b) => String(a.properties.datetime).localeCompare(String(b.properties.datetime)));

		observer = new IntersectionObserver(
			(entries) => entries.forEach((entry) => entry.isIntersecting && loadPhoto(entry.target)),
			{ root: listEl, rootMargin: "300px" }
		);
		let lastDay = "";
		for (const feature of withPhotos) {
			const date = dateOf(feature);
			const day = date ? dayText(date) : "";
			if (day && day !== lastDay) listEl.appendChild(el("div", "photo-day", day)); // only shown in the wide screen's column
			lastDay = day || lastDay;
			const node = bubble(feature);
			listEl.appendChild(node);
			items.push({ feature, node });
			observer.observe(node.querySelector("img"));
		}

		root.hidden = items.length === 0;
		if (items.length > 0) {
			titleEl.textContent = WAReport.nameOf(dataset, withPhotos);
			countEl.textContent = I18N.count(items.length, "map point"); // the points that have a photo
			openCountEl.textContent = I18N.num(items.length);
		}
		if (!sameMap) {
			active = null;
			foldedByPopup = false;
			collapsed = false;
		}
		setCollapsed(collapsed);
		if (sameMap) {
			listEl.scrollTo(scroll.left, scroll.top);
			if (active) mark(active);
		} else listEl.scrollTo(0, 0);
	}

	// the map's data changed (a text was edited, a point deleted)
	const refresh = () => dataset && render(dataset);

	/* ---------- selection ---------- */
	function mark(feature) {
		active = feature;
		for (const item of items) item.node.classList.toggle("is-active", item.feature === feature);
		return items.find((item) => item.feature === feature);
	}
	// Marks the bubble of a point; with reveal, brings it into view
	function select(feature, reveal = true) {
		const item = mark(feature);
		if (!item || !reveal) return;
		const { node } = item;
		if (phone.matches) listEl.scrollTo({ left: node.offsetLeft - (listEl.clientWidth - node.offsetWidth) / 2, behavior: "smooth" });
		else listEl.scrollTo({ top: node.offsetTop - (listEl.clientHeight - node.offsetHeight) / 2, behavior: "smooth" });
	}

	/* ---------- fold / unfold ---------- */
	const userToggle = (value) => {
		foldedByPopup = false;
		setCollapsed(value);
	};
	toggleBtn.addEventListener("click", (e) => {
		e.stopPropagation();
		userToggle(!collapsed);
	});
	openBtn.addEventListener("click", () => userToggle(false));

	// Phone: the top of the sheet (handle and title) is tapped or swiped up / down
	let swipeY = null;
	headEl.addEventListener("pointerdown", (e) => {
		if (phone.matches) swipeY = e.clientY;
	});
	headEl.addEventListener("pointerup", (e) => {
		if (swipeY === null) return;
		const dy = e.clientY - swipeY;
		swipeY = null;
		if (Math.abs(dy) < 8) {
			if (!e.target.closest("button")) userToggle(!collapsed); // a tap (the button has its own click)
		} else userToggle(dy > 0);
	});
	headEl.addEventListener("pointercancel", () => (swipeY = null));

	// Wide-ish touchless screens that still get the row (a narrow window): the
	// row is dragged with the mouse, and the wheel scrolls it sideways
	let dragStart = null;
	let dragged = false;
	listEl.addEventListener("pointerdown", (e) => {
		dragged = false;
		if (e.pointerType === "mouse" && phone.matches) dragStart = { x: e.clientX, left: listEl.scrollLeft };
	});
	window.addEventListener("pointermove", (e) => {
		if (!dragStart) return;
		const dx = e.clientX - dragStart.x;
		if (Math.abs(dx) > 5) dragged = true;
		if (dragged) listEl.scrollLeft = dragStart.left - dx;
	});
	window.addEventListener("pointerup", () => {
		dragStart = null;
		setTimeout(() => (dragged = false), 0); // after the click that follows
	});
	listEl.addEventListener(
		"wheel",
		(e) => {
			if (!phone.matches || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
			e.preventDefault();
			listEl.scrollLeft += e.deltaY;
		},
		{ passive: false }
	);

	// Phone: a popup needs the room, so the sheet folds while one is open
	map.on("popupopen", () => {
		if (!isShown() || !phone.matches || collapsed) return;
		foldedByPopup = true;
		setCollapsed(true);
	});
	map.on("popupclose", () => {
		setTimeout(() => {
			if (!foldedByPopup || map._popup?.isOpen()) return; // another popup opened straight away
			foldedByPopup = false;
			setCollapsed(false);
		}, 150);
	});

	phone.addEventListener("change", () => {
		foldedByPopup = false;
		refreshLayout();
	});
	if ("ResizeObserver" in window) new ResizeObserver(refreshLayout).observe(root);
	document.addEventListener("wamaps-language", refresh);

	return { render, refresh, select, insets, colourOf };
})();
