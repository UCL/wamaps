// report.js — "Report": builds an in-page report from the converted
// map data (stats, static map, brief summary, photos) and exports it as a PDF.
//
// Depends on map.js globals (el, tileLayer, featureImages, getImageURLFromZip)
// and on html2canvas + jsPDF (loaded from the CDN in index.html).
// The PDF is made of page images, so it contains no hyperlinks.

(function () {
	const MAX_PHOTOS = 60; // photos shown in the report
	const PHOTO_MAX_PX = 640; // photos are downscaled to keep the PDF small
	const PDF_WIDTH_PX = 794; // A4 width at 96 dpi; the report is laid out at this width for the PDF
	// In the app's language (js/i18n.js), looked up each time they are used
	const weekdays = () => t("Mon Tue Wed Thu Fri Sat Sun").split(" ");
	const weekdaysLong = () => t("Mondays Tuesdays Wednesdays Thursdays Fridays Saturdays Sundays").split(" ");
	const monthNames = () => t("Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec").split(" ");
	const STOPWORDS = new Set(
		(
			"the and for are but not you all any can had her was one our out day get has him his how its may new now old see two way who did " +
			"that this with have from they will your what when were there their been would could should about which them then than these those " +
			"into just also some more very here over only such each other after before where while being does done because " +
			"que los las del por con una uno para como pero sus mas más muy sin sobre este esta esto estos estas son hay fue ser han " +
			"não nao uma com dos das por para mais como mas foi são tem seu sua isso esse essa " +
			"les des est pour dans pas sur qui avec une aux par plus sont ont cette ces"
		).split(" ")
	);

	// The favicon (66 px) embedded as a data URI. A file-path image makes the PDF
	// canvas "tainted" when the page is opened from disk, and the PDF then fails.
	const LOGO_DATA_URI = "data:image/png;base64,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";

	const $ = (id) => document.getElementById(id);
	const view = $("report-view");
	const paper = $("report-paper");
	const pdfBtn = $("report-download-pdf");
	const closeBtn = $("report-close");
	const waBtn = $("report-share-whatsapp");
	const pdfStatus = $("report-pdf-status");
	const pdfLoading = $("report-pdf-loading");
	const pdfBtnText = pdfBtn.querySelector("span"); // next to the button's icon

	/* ------------------------------------------------------------------
	 * "Customise": what the report and the carousel show. The switches are in
	 * index.html (data-report-option); the choices are kept for the next visit.
	 * ---------------------------------------------------------------- */
	const OPTIONS_KEY = "wamaps-report-options";
	const options = {
		points: true, // off: the map only shows the area
		summary: true, // report only
		stats: true, // charts; "When it happened" and "What people wrote" slides
		observers: true, // report only (the carousel never names anyone)
		photos: true,
		photoDates: true,
		photoText: true,
		photoCoords: false,
	};
	try {
		const saved = JSON.parse(localStorage.getItem(OPTIONS_KEY) || "{}");
		for (const key of Object.keys(options)) if (typeof saved[key] === "boolean") options[key] = saved[key];
	} catch (err) {}
	const fmtCoords = (feature) => {
		const [lng, lat] = feature.geometry.coordinates;
		return `Lat ${lat.toFixed(5)}, Long ${lng.toFixed(5)}`;
	};
	let shownDataset = null; // the report on screen, rebuilt when a switch changes

	let buildToken = 0; // guards against a stale build finishing after close / reopen
	let reportName = "WhatsApp Map";

	/* ------------------------------------------------------------------
	 * Helpers
	 * ---------------------------------------------------------------- */
	const pad = (n) => String(n).padStart(2, "0");
	const fmtDate = (d) => `${d.getDate()} ${monthNames()[d.getMonth()]} ${d.getFullYear()}`;
	const fmtDateTime = (d) => `${fmtDate(d)}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
	const dayKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
	const plural = I18N.count; // "3 photos"
	// a point the sender placed by moving the pin on the map (import_whatsapp.js)
	const isMapPin = (f) => Boolean(f.properties) && f.properties.locationType === "pin";

	// The conversion writes "YYYY-M-DTHH:MM:SS" (not zero-padded), so parse by hand.
	function parseDatetime(value) {
		const m = /^(\d{4})-(\d{1,2})-(\d{1,2})[T ](\d{1,2}):(\d{1,2})/.exec(value || "");
		if (!m) return null;
		let [, y, mo, d, h, mi] = m.map(Number);
		if (mo > 12 && d <= 12) [mo, d] = [d, mo]; // month-first chat exports
		const date = new Date(y, mo - 1, d, h, mi);
		return isNaN(date) ? null : date;
	}

	// Observation text without placeholders and without web addresses.
	function cleanText(text) {
		return String(text || "")
			.replace(/remove_this_msg/g, "")
			.replace(/<br\s*\/?>/gi, "\n")
			.replace(/(?:https?:\/\/|www\.)\S+/gi, "")
			.replace(/\n{2,}/g, "\n")
			.trim();
	}

	function haversineKm(lat1, lng1, lat2, lng2) {
		const rad = (x) => (x * Math.PI) / 180;
		const a =
			Math.sin(rad(lat2 - lat1) / 2) ** 2 +
			Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lng2 - lng1) / 2) ** 2;
		return 6371 * 2 * Math.asin(Math.sqrt(a));
	}

	const fmtKm = (km) => (km < 1 ? `${Math.round(km * 1000)} m` : km < 10 ? `${I18N.num(km, 1)} km` : `${I18N.num(Math.round(km))} km`);

	const topEntries = (mapObj, n) => [...mapObj.entries()].sort((a, b) => b[1] - a[1]).slice(0, n);

	/* ------------------------------------------------------------------
	 * Stats
	 * ---------------------------------------------------------------- */
	function computeStats(points) {
		const s = {
			total: points.length,
			observers: new Map(),
			photos: 0,
			withPhotos: 0,
			withText: 0,
			dates: [],
			hours: new Array(24).fill(0),
			weekdays: new Array(7).fill(0),
			days: new Map(),
			words: new Map(),
			emojis: new Map(),
			bbox: null,
			spanKm: 0,
		};
		let minLat = 90, maxLat = -90, minLng = 180, maxLng = -180;

		for (const f of points) {
			const p = f.properties || {};
			const [lng, lat] = f.geometry.coordinates;
			minLat = Math.min(minLat, lat);
			maxLat = Math.max(maxLat, lat);
			minLng = Math.min(minLng, lng);
			maxLng = Math.max(maxLng, lng);

			const observer = p.observer || t("Unknown");
			s.observers.set(observer, (s.observers.get(observer) || 0) + 1);

			const nPhotos = (p.imgFilenames || []).filter(Boolean).length;
			s.photos += nPhotos;
			if (nPhotos > 0) s.withPhotos++;

			const text = cleanText(p.observations);
			if (text) {
				s.withText++;
				for (const w of text.toLowerCase().match(/[\p{L}][\p{L}'’]{2,}/gu) || []) {
					if (!STOPWORDS.has(w)) s.words.set(w, (s.words.get(w) || 0) + 1);
				}
				for (const e of text.match(/\p{Extended_Pictographic}/gu) || []) {
					s.emojis.set(e, (s.emojis.get(e) || 0) + 1);
				}
			}

			const date = parseDatetime(p.datetime);
			if (date) {
				s.dates.push(date);
				s.hours[date.getHours()]++;
				s.weekdays[(date.getDay() + 6) % 7]++;
				const key = dayKey(date);
				s.days.set(key, (s.days.get(key) || 0) + 1);
			}
		}

		s.dates.sort((a, b) => a - b);
		if (points.length > 0) {
			s.bbox = { minLat, maxLat, minLng, maxLng };
			s.spanKm = haversineKm(minLat, minLng, maxLat, maxLng);
		}
		return s;
	}

	// Points over time: per day for short chats, per month / year for long ones.
	function buildTimeline(dates) {
		if (dates.length === 0) return null;
		const first = dates[0];
		const last = dates[dates.length - 1];
		const spanDays = Math.round((new Date(last.getFullYear(), last.getMonth(), last.getDate()) - new Date(first.getFullYear(), first.getMonth(), first.getDate())) / 86400000);
		const months = (last.getFullYear() - first.getFullYear()) * 12 + last.getMonth() - first.getMonth();
		const buckets = new Map();
		let unit, keyOf, labelOf;

		if (spanDays <= 45) {
			unit = "day";
			keyOf = (d) => dayKey(d);
			labelOf = (d) => `${d.getDate()} ${monthNames()[d.getMonth()]}`;
			for (let i = 0; i <= spanDays; i++) {
				const d = new Date(first.getFullYear(), first.getMonth(), first.getDate() + i);
				buckets.set(keyOf(d), { label: labelOf(d), value: 0 });
			}
		} else if (months <= 48) {
			unit = "month";
			keyOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
			labelOf = (d) => `${monthNames()[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`;
			for (let i = 0; i <= months; i++) {
				const d = new Date(first.getFullYear(), first.getMonth() + i, 1);
				buckets.set(keyOf(d), { label: labelOf(d), value: 0 });
			}
		} else {
			unit = "year";
			keyOf = (d) => String(d.getFullYear());
			for (let y = first.getFullYear(); y <= last.getFullYear(); y++) buckets.set(String(y), { label: String(y), value: 0 });
		}
		for (const d of dates) buckets.get(keyOf(d)).value++;
		return { unit, items: [...buckets.values()] };
	}

	function buildSummary(name, s) {
		if (s.total === 0) return [t("This map has no data points yet.")];
		const out = [];
		const observers = s.observers.size;
		let intro = t("“{name}” contains {points} shared by {observers}", { name, points: plural(s.total, "data point"), observers: plural(observers, "observer") });
		if (s.dates.length > 0) {
			const first = s.dates[0];
			const last = s.dates[s.dates.length - 1];
			intro +=
				dayKey(first) === dayKey(last)
					? t(" on {date}", { date: fmtDate(first) })
					: t(" between {first} and {last}, on {days}", { first: fmtDate(first), last: fmtDate(last), days: plural(s.days.size, "active day") });
		}
		out.push(intro + ".");

		if (observers > 1 && options.observers) {
			const [topName, topCount] = topEntries(s.observers, 1)[0];
			out.push(t("The most active observer was {name}, with {points} ({percent}% of the map).", { name: topName, points: plural(topCount, "point"), percent: Math.round((topCount / s.total) * 100) }));
		}
		if (s.days.size > 1) {
			const [busyKey, busyCount] = topEntries(s.days, 1)[0];
			const [y, m, d] = busyKey.split("-").map(Number);
			const peakHour = s.hours.indexOf(Math.max(...s.hours));
			const peakDay = s.weekdays.indexOf(Math.max(...s.weekdays));
			out.push(
				t("The busiest day was {date} ({points}); contributions are most frequent on {weekday} and around {hour}:00.", {
					date: fmtDate(new Date(y, m - 1, d)),
					points: plural(busyCount, "point"),
					weekday: weekdaysLong()[peakDay],
					hour: pad(peakHour),
				})
			);
		}
		const written = t(s.withText === 1 ? "{points} has a written observation" : "{points} have a written observation", { points: plural(s.withText, "point") });
		if (s.photos > 0) {
			const attached = t(s.photos === 1 ? "{photos} is attached to {points}" : "{photos} are attached to {points}", {
				photos: plural(s.photos, "photo"),
				points: plural(s.withPhotos, "point"),
			});
			out.push(t("{attached}, and {written}.", { attached, written }));
		} else {
			out.push(t("No photos are attached; {written}.", { written }));
		}
		if (s.total > 1 && s.spanKm > 0) {
			out.push(t("The points span about {distance} from corner to corner of the mapped area.", { distance: fmtKm(s.spanKm) }));
		}
		return out;
	}

	/* ------------------------------------------------------------------
	 * Static map image (tiles + points drawn on a canvas)
	 * ---------------------------------------------------------------- */
	const TILE = 256;
	const projX = (lng, z) => ((lng + 180) / 360) * TILE * 2 ** z;
	const projY = (lat, z) => {
		const sin = Math.sin((Math.max(-85.05, Math.min(85.05, lat)) * Math.PI) / 180);
		return (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * TILE * 2 ** z;
	};

	function loadImage(src, crossOrigin, timeoutMs = 10000) {
		return new Promise((resolve, reject) => {
			const img = new Image();
			if (crossOrigin) img.crossOrigin = "anonymous";
			const timer = setTimeout(() => reject(new Error("image timeout")), timeoutMs);
			img.onload = () => {
				clearTimeout(timer);
				resolve(img);
			};
			img.onerror = () => {
				clearTimeout(timer);
				reject(new Error("image failed"));
			};
			img.src = src;
		});
	}

	// W / H are in CSS pixels; the canvas is twice that size.
	// PAD keeps the points away from the edges: a number, or { x, top, bottom }.
	async function renderStaticMap(points, bbox, W = 700, H = 400, PAD = 50) {
		if (points.length === 0 || !bbox) return null;
		const SCALE = 2;
		const pad = typeof PAD === "number" ? { x: PAD, top: PAD, bottom: PAD } : PAD;
		const fitH = H - pad.top - pad.bottom;

		// largest zoom at which every point fits
		let z = 17;
		for (; z > 1; z--) {
			const w = projX(bbox.maxLng, z) - projX(bbox.minLng, z);
			const h = projY(bbox.minLat, z) - projY(bbox.maxLat, z);
			if (w <= W - 2 * pad.x && h <= fitH) break;
		}
		if (points.length === 1 || (bbox.minLat === bbox.maxLat && bbox.minLng === bbox.maxLng)) z = 15;

		const cx = (projX(bbox.minLng, z) + projX(bbox.maxLng, z)) / 2;
		const cy = (projY(bbox.minLat, z) + projY(bbox.maxLat, z)) / 2;
		const left = cx - W / 2;
		const top = cy - pad.top - fitH / 2;
		const n = 2 ** z;

		const tiles = [];
		for (let tx = Math.floor(left / TILE); tx <= Math.floor((left + W) / TILE); tx++) {
			for (let ty = Math.floor(top / TILE); ty <= Math.floor((top + H) / TILE); ty++) {
				if (ty < 0 || ty >= n) continue;
				const url = L.Util.template(tileLayer._url, { z, x: ((tx % n) + n) % n, y: ty, s: "a", r: "" });
				tiles.push(
					loadImage(url, true)
						.then((img) => ({ img, tx, ty }))
						.catch(() => null)
				);
			}
		}
		const loaded = (await Promise.all(tiles)).filter(Boolean);

		const draw = (withTiles) => {
			const canvas = document.createElement("canvas");
			canvas.width = W * SCALE;
			canvas.height = H * SCALE;
			const ctx = canvas.getContext("2d");
			ctx.scale(SCALE, SCALE);
			ctx.fillStyle = "#e8ecea";
			ctx.fillRect(0, 0, W, H);
			if (withTiles) {
				for (const t of loaded) ctx.drawImage(t.img, t.tx * TILE - left, t.ty * TILE - top, TILE, TILE);
			}
			if (!options.points) {
				// "Data points on the map" is off: only the area that holds them
				const M = 16;
				const x0 = projX(bbox.minLng, z) - left - M;
				const y0 = projY(bbox.maxLat, z) - top - M;
				const w = projX(bbox.maxLng, z) - projX(bbox.minLng, z) + 2 * M;
				const h = projY(bbox.minLat, z) - projY(bbox.maxLat, z) + 2 * M;
				const r = Math.min(14, w / 2, h / 2);
				ctx.beginPath();
				ctx.moveTo(x0 + r, y0);
				ctx.arcTo(x0 + w, y0, x0 + w, y0 + h, r);
				ctx.arcTo(x0 + w, y0 + h, x0, y0 + h, r);
				ctx.arcTo(x0, y0 + h, x0, y0, r);
				ctx.arcTo(x0, y0, x0 + w, y0, r);
				ctx.closePath();
				ctx.fillStyle = "rgba(37, 211, 101, 0.28)";
				ctx.fill();
				ctx.lineWidth = 3;
				ctx.strokeStyle = "#0b3d2a";
				ctx.stroke();
			}
			for (const f of options.points ? points : []) {
				const [lng, lat] = f.geometry.coordinates;
				const x = projX(lng, z) - left;
				const y = projY(lat, z) - top;
				ctx.beginPath();
				ctx.arc(x, y, 7, 0, Math.PI * 2);
				ctx.fillStyle = isMapPin(f) ? "#FFD60A" : "#25D365"; // yellow: placed by hand on the map
				ctx.fill();
				ctx.lineWidth = 2.5;
				ctx.strokeStyle = "#ffffff";
				ctx.stroke();
				ctx.beginPath();
				ctx.arc(x, y, 8.5, 0, Math.PI * 2);
				ctx.lineWidth = 1;
				ctx.strokeStyle = "#0b3d2a";
				ctx.stroke();
			}
			return { canvas, src: canvas.toDataURL("image/jpeg", 0.9) };
		};

		try {
			return { ...draw(loaded.length > 0), hasTiles: loaded.length > 0 };
		} catch (err) {
			// a tile without CORS headers taints the canvas — fall back to points only
			console.warn("Report map: could not use the basemap tiles.", err);
			return { ...draw(false), hasTiles: false };
		}
	}

	/* ------------------------------------------------------------------
	 * Photos (extracted from the chat zip, downscaled)
	 * ---------------------------------------------------------------- */
	// limit: how many photos; maxPx: longest side; spread: pick them evenly across the chat
	// onProgress(done, total) is called before the first photo and after each one
	async function loadPhotos(points, imgZip, { limit = MAX_PHOTOS, maxPx = PHOTO_MAX_PX, spread = false, onProgress = null } = {}) {
		const photos = [];
		if (!imgZip || limit <= 0) return photos;
		let wanted = [];
		for (const f of points) {
			for (const filename of f.properties?.imgFilenames || []) {
				if (filename) wanted.push({ filename, feature: f });
			}
		}
		if (wanted.length > limit) {
			wanted = spread ? Array.from({ length: limit }, (_, i) => wanted[Math.floor((i * wanted.length) / limit)]) : wanted.slice(0, limit);
		}
		let done = 0;
		if (onProgress) onProgress(0, wanted.length);
		for (const { filename, feature } of wanted) {
			try {
				if (!featureImages[filename]) featureImages[filename] = await getImageURLFromZip(imgZip, filename);
				if (!featureImages[filename]) continue;
				const img = await loadImage(featureImages[filename], false);
				const ratio = Math.min(1, maxPx / Math.max(img.naturalWidth, img.naturalHeight));
				const canvas = document.createElement("canvas");
				canvas.width = Math.max(1, Math.round(img.naturalWidth * ratio));
				canvas.height = Math.max(1, Math.round(img.naturalHeight * ratio));
				canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
				photos.push({ src: canvas.toDataURL("image/jpeg", 0.82), feature });
			} catch (err) {
				console.warn(`Report: could not load photo ${filename}`, err);
			}
			if (onProgress) onProgress(++done, wanted.length);
		}
		return photos;
	}

	/* ------------------------------------------------------------------
	 * Report DOM
	 * ---------------------------------------------------------------- */
	// Elements marked as "atoms" are never split across PDF pages;
	// "keep" atoms (headings) also stay on the same page as what follows.
	const atom = (node, keepWithNext) => {
		node.dataset.pdfAtom = keepWithNext ? "keep" : "1";
		return node;
	};

	const heading = (text) => atom(el("h2", "report-h2", text), true);

	function card(title, body, note) {
		const c = atom(el("div", "report-card"));
		c.appendChild(el("h3", "report-h3", title));
		c.appendChild(body);
		if (note) c.appendChild(el("p", "report-note", note));
		return c;
	}

	function hBars(items) {
		const max = Math.max(1, ...items.map((i) => i.value));
		const wrap = el("div", "report-hbars");
		for (const item of items) {
			const row = el("div", "report-hbar");
			row.appendChild(el("span", "report-hbar__label", item.label));
			const track = el("span", "report-hbar__track");
			const fill = el("span", "report-hbar__fill");
			fill.style.width = `${Math.max(1.5, (item.value / max) * 100)}%`;
			track.appendChild(fill);
			row.append(track, el("span", "report-hbar__value", I18N.num(item.value)));
			wrap.appendChild(row);
		}
		return wrap;
	}

	function vBars(items, labelEvery = 1) {
		const max = Math.max(1, ...items.map((i) => i.value));
		const peak = items.findIndex((i) => i.value === max);
		const showAll = items.length <= 12;
		const wrap = el("div", "report-vbars");
		items.forEach((item, i) => {
			const col = el("div", "report-vbar");
			const plot = el("div", "report-vbar__plot");
			if (item.value > 0 && (showAll || i === peak)) plot.appendChild(el("span", "report-vbar__value", I18N.num(item.value)));
			const fill = el("span", "report-vbar__fill");
			fill.style.height = item.value > 0 ? `${Math.max(2, (item.value / max) * 100)}%` : "0";
			plot.appendChild(fill);
			col.appendChild(plot);
			const showLabel = i % labelEvery === 0 || i === items.length - 1;
			col.appendChild(el("span", "report-vbar__label", showLabel ? item.label : ""));
			col.title = `${item.label}: ${item.value}`;
			wrap.appendChild(col);
		});
		return wrap;
	}

	function renderReport(name, s, mapImage, photos, hasMapPins) {
		paper.innerHTML = "";

		/* header */
		const header = atom(el("header", "report-header"));
		const brand = el("p", "report-eyebrow");
		const logo = document.createElement("img");
		logo.src = LOGO_DATA_URI;
		logo.alt = "";
		logo.className = "report-logo";
		brand.append(logo, document.createTextNode(t("WhatsApp Maps report")));
		header.appendChild(brand);
		header.appendChild(el("h1", "report-title", name));
		header.appendChild(el("p", "report-sub", t("Generated on {date}", { date: fmtDate(new Date()) })));
		paper.appendChild(header);

		/* headline figures */
		const period =
			s.dates.length === 0
				? "—"
				: dayKey(s.dates[0]) === dayKey(s.dates[s.dates.length - 1])
				? fmtDate(s.dates[0])
				: `${fmtDate(s.dates[0])} – ${fmtDate(s.dates[s.dates.length - 1])}`;
		const tiles = atom(el("div", "report-tiles"));
		[
			[I18N.num(s.total), t(s.total === 1 ? "Data point" : "Data points")],
			[I18N.num(s.observers.size), t(s.observers.size === 1 ? "Observer" : "Observers")],
			[I18N.num(s.photos), t(s.photos === 1 ? "Photo" : "Photos")],
			[I18N.num(s.days.size), t(s.days.size === 1 ? "Active day" : "Active days")],
			[s.total > 1 ? fmtKm(s.spanKm) : "—", t("Area span")],
			[s.days.size > 0 ? I18N.num(s.dates.length / s.days.size, 1) : "—", t("Points per active day")],
		].forEach(([value, label]) => {
			const tile = el("div", "report-tile");
			tile.append(el("span", "report-tile__value", value), el("span", "report-tile__label", label));
			tiles.appendChild(tile);
		});
		paper.appendChild(tiles);
		paper.appendChild(atom(el("p", "report-period", t("Period covered: {period}", { period }))));

		/* summary */
		if (options.summary) {
			paper.appendChild(heading(t("Summary")));
			paper.appendChild(atom(el("p", "report-summary", buildSummary(name, s).join(" "))));
		}

		if (s.total === 0) return;

		/* map */
		paper.appendChild(heading(t("Map")));
		const figure = atom(el("figure", "report-map"));
		if (mapImage) {
			const img = document.createElement("img");
			img.src = mapImage.src;
			img.alt = t(options.points ? "Map of all data points" : "Map of the area of the data points");
			figure.appendChild(img);
			const b = s.bbox;
			figure.appendChild(
				el(
					"figcaption",
					"report-note",
					t("{points} · latitude {minLat} to {maxLat}, longitude {minLng} to {maxLng}", {
						points: plural(s.total, "point"),
						minLat: b.minLat.toFixed(4),
						maxLat: b.maxLat.toFixed(4),
						minLng: b.minLng.toFixed(4),
						maxLng: b.maxLng.toFixed(4),
					}) + (mapImage.hasTiles ? t(" · Basemap © {source}OpenStreetMap contributors", { source: MAPBOX_TOKEN ? "Mapbox, " : "" }) : t(" · Basemap unavailable")) + (hasMapPins && options.points ? t(" · yellow: map pins") : "")
				)
			);
		}
		paper.appendChild(figure);

		/* stats */
		const grid = el("div", "report-grid");

		const obs = topEntries(s.observers, 8).map(([label, value]) => ({ label, value }));
		const others = s.total - obs.reduce((sum, o) => sum + o.value, 0);
		if (others > 0) obs.push({ label: t("Others ({n})", { n: s.observers.size - 8 }), value: others });
		if (options.observers) grid.appendChild(card(t("Points per observer"), hBars(obs), window.WAMAPS_REAL_NAMES ? null : t("Observer names are anonymised.")));

		const timeline = buildTimeline(s.dates);
		if (timeline) {
			const every = Math.max(1, Math.ceil(timeline.items.length / 6));
			grid.appendChild(card(t(`Points per ${timeline.unit}`), vBars(timeline.items, every)));
			grid.appendChild(card(t("Points by hour of day"), vBars(s.hours.map((value, h) => ({ label: `${pad(h)}h`, value })), 6)));
			grid.appendChild(card(t("Points by day of week"), vBars(s.weekdays.map((value, i) => ({ label: weekdays()[i], value })))));
		}

		const words = topEntries(s.words, 10).map(([label, value]) => ({ label, value }));
		if (words.length > 0) grid.appendChild(card(t("Most used words"), hBars(words), t("From the written observations.")));

		const emojis = topEntries(s.emojis, 12);
		if (emojis.length > 0) {
			const chips = el("div", "report-chips");
			emojis.forEach(([emoji, count]) => chips.appendChild(el("span", "report-chip", `${emoji} × ${count}`)));
			grid.appendChild(card(t("Most used emoji"), chips));
		}
		if (options.stats && grid.children.length > 0) {
			paper.appendChild(heading(t("Statistics")));
			paper.appendChild(grid);
		}

		/* photos */
		if (options.photos) paper.appendChild(heading(t("Photos")));
		if (!options.photos) {
			// "Photos" is off
		} else if (photos.length === 0) {
			paper.appendChild(
				atom(el("p", "report-note", t(s.photos > 0 ? "The photos are not available — import the chat ZIP exported “with media” to include them." : "This map has no photos.")))
			);
		} else {
			if (s.photos > photos.length) {
				paper.appendChild(atom(el("p", "report-note", t("Showing {shown} of {total} photos.", { shown: photos.length, total: I18N.num(s.photos) })), true));
			}
			const gallery = el("div", "report-photos");
			for (const photo of photos) {
				const p = photo.feature.properties || {};
				const fig = atom(el("figure", "report-photo"));
				const img = document.createElement("img");
				img.src = photo.src;
				img.alt = t("Photo from the chat");
				fig.appendChild(img);
				const cap = el("figcaption");
				const date = parseDatetime(p.datetime);
				if (options.observers) cap.appendChild(el("strong", null, p.observer || t("Unknown")));
				if (date && options.photoDates) cap.appendChild(el("span", "report-photo__date", fmtDateTime(date)));
				if (options.photoCoords) cap.appendChild(el("span", "report-photo__date", fmtCoords(photo.feature)));
				const text = options.photoText ? cleanText(p.observations).replace(/\n/g, " ") : "";
				if (text) cap.appendChild(el("span", "report-photo__text", text.length > 110 ? text.slice(0, 109) + "…" : text));
				if (cap.childNodes.length > 0) fig.appendChild(cap);
				gallery.appendChild(fig);
			}
			paper.appendChild(gallery);
		}

		paper.appendChild(atom(el("p", "report-footer", t("Made with WhatsApp Maps."))));
	}

	/* ------------------------------------------------------------------
	 * Open / close
	 * ---------------------------------------------------------------- */
	const pointsOf = (dataset) => (dataset.data.features || []).filter((f) => Array.isArray(f.geometry?.coordinates));
	const nameOf = (dataset, points) => points.find((f) => f.properties?.mainattribute)?.properties.mainattribute || dataset.data.name || "WhatsApp Map";

	// Fills the report "paper" (it does not need to be visible). Resolves to true when it is ready.
	async function buildReport(dataset) {
		const token = ++buildToken;
		pdfBtn.disabled = true;
		waBtn.disabled = true;
		pdfStatus.textContent = "";
		pdfLoading.style.display = "none";
		pdfBtnText.textContent = t("Download PDF");
		pdfFilePromise = null; // the PDF of the previous report
		paper.innerHTML = "";
		// "Building your report… 40%" with a bar: the map is one step, each photo another
		const loadingText = el("p", "report-loading", t("Building your report…"));
		const progress = el("div", "share-progress");
		const progressBar = el("div", "share-progress__bar");
		progress.setAttribute("role", "progressbar");
		progress.setAttribute("aria-label", t("Building your report"));
		progress.appendChild(progressBar);
		paper.append(loadingText, progress);
		let mapDone = 0;
		let photosDone = 0;
		let photosTotal = 0;
		const showProgress = () => {
			const percent = Math.round(((mapDone + photosDone) / (1 + photosTotal)) * 100);
			progressBar.style.width = `${percent}%`;
			progress.setAttribute("aria-valuenow", String(percent));
			loadingText.textContent = t("Building your report… {percent}%", { percent });
		};
		showProgress();

		const points = pointsOf(dataset);
		reportName = nameOf(dataset, points);
		const stats = computeStats(points);

		try {
			const [mapImage, photos] = await Promise.all([
				renderStaticMap(points, stats.bbox)
					.catch((err) => (console.error("Report map failed:", err), null))
					.then((image) => {
						mapDone = 1;
						showProgress();
						return image;
					}),
				loadPhotos(points, dataset.imgZip, {
					limit: options.photos ? MAX_PHOTOS : 0,
					onProgress: (done, total) => {
						photosDone = done;
						photosTotal = total;
						showProgress();
					},
				}),
			]);
			if (token !== buildToken) return false;
			renderReport(reportName, stats, mapImage, photos, points.some(isMapPin));
			pdfBtn.disabled = false;
			waBtn.disabled = false;
			return true;
		} catch (err) {
			console.error("Error building report:", err);
			if (token !== buildToken) return false;
			paper.innerHTML = "";
			paper.appendChild(el("p", "report-loading", t("Sorry, the report could not be built.")));
			return false;
		}
	}

	async function openReport(dataset) {
		if (!dataset || !dataset.data) return;
		view.style.display = "flex";
		view.scrollTop = 0;
		shownDataset = dataset;
		if (window.onReportOpened) window.onReportOpened(dataset); // social media carousel (share.js)
		await buildReport(dataset);
	}

	function closeReport() {
		buildToken++;
		shownDataset = null;
		view.style.display = "none";
		if (window.onReportClosed) window.onReportClosed();
	}

	/* ------------------------------------------------------------------
	 * PDF export — the report is laid out at A4 width off-screen, cut into
	 * pages between blocks, and each page is added to the PDF as an image.
	 * ---------------------------------------------------------------- */
	async function createPdf() {
		const stage = el("div", "report-pdf-stage");
		const clone = paper.cloneNode(true);
		clone.removeAttribute("id");
		stage.appendChild(clone);
		document.body.appendChild(stage);

		try {
			await Promise.all([...clone.querySelectorAll("img")].map((img) => (img.decode ? img.decode().catch(() => {}) : null)));

			const pdf = new window.jspdf.jsPDF({ unit: "pt", format: "a4", compress: true });
			const pageW = pdf.internal.pageSize.getWidth();
			const pageH = pdf.internal.pageSize.getHeight();
			const ptPerPx = pageW / PDF_WIDTH_PX;
			const marginTop = 34;
			const marginBottom = 44;
			const usable = (pageH - marginTop - marginBottom) / ptPerPx; // page height in layout px

			// vertical bands that must stay whole
			const base = clone.getBoundingClientRect();
			const atoms = [...clone.querySelectorAll("[data-pdf-atom]")]
				.map((node) => {
					const r = node.getBoundingClientRect();
					return { top: r.top - base.top, bottom: r.bottom - base.top, keep: node.dataset.pdfAtom === "keep" };
				})
				.sort((a, b) => a.top - b.top);
			const bands = [];
			for (const a of atoms) {
				const last = bands[bands.length - 1];
				if (last && a.top < last.bottom - 1) {
					last.bottom = Math.max(last.bottom, a.bottom);
					last.keep = last.keep && a.keep;
				} else bands.push({ ...a });
			}

			// page cuts
			const pages = [];
			let start = 0;
			let first = 0;
			for (let i = 0; i < bands.length; i++) {
				if (bands[i].bottom - start > usable && i > first) {
					let b = i;
					if (bands[b - 1].keep && b - 1 > first) b--; // keep a heading with its content
					const cut = (bands[b - 1].bottom + bands[b].top) / 2;
					pages.push([start, cut]);
					start = cut;
					first = b;
				}
				while (bands[i].bottom - start > usable) {
					// a single block taller than a page: split it
					pages.push([start, start + usable]);
					start += usable;
					first = i;
				}
			}
			if (base.height - start > 1) pages.push([start, Math.min(base.height, start + usable)]);

			for (let p = 0; p < pages.length; p++) {
				const [from, to] = pages[p];
				const canvas = await window.html2canvas(clone, {
					scale: 2,
					backgroundColor: "#ffffff",
					logging: false,
					y: from,
					height: to - from,
					width: PDF_WIDTH_PX,
					ignoreElements: (node) => node.id === "main" || node.id === "report-view",
				});
				if (p > 0) pdf.addPage();
				pdf.addImage(canvas.toDataURL("image/jpeg", 0.9), "JPEG", 0, marginTop, pageW, (to - from) * ptPerPx, undefined, "FAST");
				pdf.setFont("helvetica", "normal");
				pdf.setFontSize(8);
				pdf.setTextColor(130);
				pdf.text(t("WhatsApp Maps report  ·  Page {page} of {pages}", { page: p + 1, pages: pages.length }), pageW / 2, pageH - 20, { align: "center" });
			}

			return pdf;
		} finally {
			stage.remove();
		}
	}

	const pdfToolsReady = () => Boolean(window.html2canvas && window.jspdf);

	// The PDF of the report on screen, as a file. It is made once and kept until
	// the report is rebuilt: "Download PDF" and the WhatsApp button share it.
	let pdfFilePromise = null;
	function pdfFile() {
		if (!pdfFilePromise) {
			const promise = createPdf().then((pdf) => new File([pdf.output("blob")], exportFilename("report", "pdf"), { type: "application/pdf" }));
			promise.catch(() => {
				if (pdfFilePromise === promise) pdfFilePromise = null; // try again next time
			});
			pdfFilePromise = promise;
		}
		return pdfFilePromise;
	}
	// "Preparing PDF…" with the loading image, while the PDF is made
	const setPdfBusy = (busy) => {
		pdfLoading.style.display = busy ? "block" : "none";
		pdfStatus.textContent = busy ? t("Preparing PDF…") : "";
		pdfBtn.disabled = busy;
		waBtn.disabled = busy;
		pdfBtnText.textContent = t(busy ? "Preparing PDF…" : "Download PDF");
	};
	// Makes the PDF (or takes the one already made). Resolves to { file, fresh }:
	// fresh is false when the tap that asked for it is too long ago for the
	// browser to let the page share or open anything (it took a while to make).
	async function preparePdf() {
		if (!pdfToolsReady()) {
			alert(t("The PDF tools could not be loaded. Check your internet connection and reload the page."));
			return null;
		}
		const token = buildToken;
		const wasReady = Boolean(pdfFilePromise);
		if (!wasReady) setPdfBusy(true);
		try {
			const file = await pdfFile();
			if (token !== buildToken) return null; // the report changed meanwhile
			if (!wasReady) setPdfBusy(false);
			return { file, fresh: !navigator.userActivation || navigator.userActivation.isActive };
		} catch (err) {
			console.error("Error creating PDF:", err);
			if (token === buildToken) {
				setPdfBusy(false);
				pdfStatus.textContent = t("Sorry, the PDF could not be created.");
			}
			return null;
		}
	}
	function savePdf(file) {
		const url = URL.createObjectURL(file);
		const link = document.createElement("a");
		link.href = url;
		link.download = file.name;
		link.click();
		setTimeout(() => URL.revokeObjectURL(url), 2000);
	}

	pdfBtn.addEventListener("click", async () => {
		const pdf = await preparePdf();
		if (!pdf) return;
		savePdf(pdf.file);
		track("Report PDF", { via: "download" });
	});

	// WhatsApp button. A web page cannot put a file into WhatsApp by itself: it
	// hands the PDF to the phone's share sheet, where WhatsApp is picked. Where
	// the browser cannot share files (most computers), the PDF is downloaded and
	// WhatsApp opens, so it can be attached there.
	const canSharePdf = () => {
		try {
			return Boolean(navigator.canShare && navigator.canShare({ files: [new File(["x"], "x.pdf", { type: "application/pdf" })] }));
		} catch (err) {
			return false;
		}
	};
	waBtn.addEventListener("click", async () => {
		const pdf = await preparePdf();
		if (!pdf) return;
		if (!pdf.fresh) {
			// making the PDF took longer than the browser allows between a tap and sharing
			pdfStatus.textContent = t("The PDF is ready. Tap the WhatsApp button again to share it.");
			return;
		}
		track("Report PDF", { via: "whatsapp" });
		if (canSharePdf()) {
			try {
				await navigator.share({ files: [pdf.file] });
				pdfStatus.textContent = "";
				return;
			} catch (err) {
				if (err.name === "AbortError") return; // the share sheet was closed
				console.warn("Sharing the PDF failed, downloading it instead:", err);
			}
		}
		savePdf(pdf.file);
		window.open(`https://wa.me/?text=${encodeURIComponent(t("📄 {name}: WhatsApp Maps report (PDF attached)", { name: reportName }))}`, "_blank", "noopener");
		pdfStatus.textContent = t("PDF downloaded. Attach it to your chat in WhatsApp.");
	});
	// "Customise": shows / hides the switches; a switch rebuilds the report and
	// the carousel that are on screen
	const customiseBtn = $("report-customise-btn");
	const optionsBox = $("report-options");
	const optionInputs = [...optionsBox.querySelectorAll("[data-report-option]")];
	const refreshOptionInputs = () => {
		for (const input of optionInputs) {
			input.checked = options[input.dataset.reportOption];
			// the three "under each photo" switches need the photos
			input.disabled = input.dataset.reportOption.startsWith("photo") && input.dataset.reportOption !== "photos" && !options.photos;
		}
	};
	refreshOptionInputs();
	customiseBtn.addEventListener("click", () => {
		const open = optionsBox.style.display === "none";
		optionsBox.style.display = open ? "flex" : "none";
		customiseBtn.setAttribute("aria-expanded", String(open));
		if (open) track("Customise opened");
	});
	optionsBox.addEventListener("change", (e) => {
		const key = e.target.dataset && e.target.dataset.reportOption;
		if (!key || !(key in options)) return;
		options[key] = e.target.checked;
		try {
			localStorage.setItem(OPTIONS_KEY, JSON.stringify(options));
		} catch (err) {}
		refreshOptionInputs();
		track("Report customised", { option: key, state: options[key] ? "on" : "off" });
		if (!shownDataset || view.style.display === "none") return;
		if (window.onReportOpened) window.onReportOpened(shownDataset); // carousel
		buildReport(shownDataset);
	});

	closeBtn.addEventListener("click", closeReport);
	document.addEventListener("keydown", (e) => {
		if (e.key === "Escape" && view.style.display !== "none") closeReport();
	});

	window.openReport = openReport;
	// shared with share.js
	window.WAReport = {
		pointsOf, nameOf, computeStats, buildTimeline, renderStaticMap, loadPhotos, loadImage,
		parseDatetime, cleanText, fmtDate, fmtKm, dayKey, topEntries, pad, weekdaysLong, options, fmtCoords,
	};
})();
