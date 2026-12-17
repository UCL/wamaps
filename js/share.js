// share.js — sharing the report and the map data.
//
// Nothing is posted for the user: files are made in the browser and handed to
// the phone's share sheet (Web Share API) or downloaded.
//
//   Report (report view, "Social media format"): the slides, per network
//           Instagram  4:5 images      Facebook  square images
//           TikTok     9:16 images     LinkedIn  the slides as a PDF
//   Data    WhatsApp / email: the GeoJSON, CSV or ZIP file (shareDataFile)
//
// Depends on report.js (window.WAReport), utils.js (exportFilename,
// mapDataFile, mapDataZip), JSZip and jsPDF.

(function () {
	const R = window.WAReport;
	const $ = (id) => document.getElementById(id);

	const APP_URL = "app.whatsappmaps.org";
	const SITE_URL = "whatsappmaps.org"; // on the closing slide's button
	const MAX_SLIDES = 10; // the smallest carousel limit among the networks
	const GREEN = "#25D365";
	const INK = "#f3f6f4";
	const MUTED = "#a9b8b1";
	const CARD = "#26362f";
	const FONT = 'Ubuntu, "Segoe UI", Helvetica, Arial, sans-serif';

	const NETWORKS = {
		email: { label: "email", by: true },
		whatsapp: { label: "WhatsApp" },
		instagram: { label: "Instagram", slide: [1080, 1350] },
		facebook: { label: "Facebook", slide: [1080, 1080] },
		tiktok: { label: "TikTok", slide: [1080, 1920] },
		linkedin: { label: "LinkedIn", slide: [1080, 1350] },
	};

	/* ------------------------------------------------------------------
	 * Canvas helpers
	 * ---------------------------------------------------------------- */
	const setFont = (ctx, size, weight = 400) => (ctx.font = `${weight} ${Math.round(size)}px ${FONT}`);
	const plural = I18N.count; // "3 photos", in the app's language (js/i18n.js)

	function roundRect(ctx, x, y, w, h, r) {
		r = Math.min(r, w / 2, h / 2);
		ctx.beginPath();
		ctx.moveTo(x + r, y);
		ctx.arcTo(x + w, y, x + w, y + h, r);
		ctx.arcTo(x + w, y + h, x, y + h, r);
		ctx.arcTo(x, y + h, x, y, r);
		ctx.arcTo(x, y, x + w, y, r);
		ctx.closePath();
	}

	function wrap(ctx, text, maxW) {
		const lines = [];
		for (const paragraph of String(text).split("\n")) {
			let line = "";
			for (let word of paragraph.split(/\s+/).filter(Boolean)) {
				// a single word wider than the line is broken by characters
				while (ctx.measureText(word).width > maxW) {
					let cut = word.length - 1;
					while (cut > 1 && ctx.measureText(word.slice(0, cut)).width > maxW) cut--;
					if (line) lines.push(line);
					lines.push(word.slice(0, cut));
					line = "";
					word = word.slice(cut);
				}
				const candidate = line ? `${line} ${word}` : word;
				if (ctx.measureText(candidate).width > maxW && line) {
					lines.push(line);
					line = word;
				} else line = candidate;
			}
			if (line) lines.push(line);
		}
		return lines;
	}

	// Largest size (from `size` down to `min`) at which the text fits in maxLines.
	function fitText(ctx, text, maxW, { size, min, weight = 700, maxLines = 2 }) {
		let lines = [];
		for (let s = size; ; s -= 4) {
			setFont(ctx, s, weight);
			lines = wrap(ctx, text, maxW);
			if (lines.length <= maxLines || s <= min) {
				if (lines.length > maxLines) {
					lines = lines.slice(0, maxLines);
					let last = lines[maxLines - 1];
					while (last.length > 1 && ctx.measureText(last + "…").width > maxW) last = last.slice(0, -1);
					lines[maxLines - 1] = last.trimEnd() + "…";
				}
				return { size: s, lines, lineH: s * 1.16 };
			}
		}
	}

	function drawLines(ctx, lines, x, y, lineH) {
		lines.forEach((line, i) => ctx.fillText(line, x, y + i * lineH));
		return y + lines.length * lineH;
	}

	function drawBrand(ctx, x, y, size = 34) {
		const logo = size * 1.4;
		drawLogo(ctx, x + logo / 2, y + size * 0.48, logo);
		setFont(ctx, size, 700);
		ctx.fillStyle = GREEN;
		ctx.textAlign = "left";
		ctx.fillText("WhatsApp Maps", x + logo + size * 0.3, y);
	}

	// A slide with the background, brand, slide counter and footer drawn.
	// Returns the content area: x, w, y (top) and bottom.
	// A plain slide (the closing one) has only the background.
	function frame(W, H, index, total, paintBackground, plain = false) {
		const canvas = document.createElement("canvas");
		canvas.width = W;
		canvas.height = H;
		const ctx = canvas.getContext("2d");
		ctx.textBaseline = "top";

		if (paintBackground) paintBackground(ctx);
		else {
			const g = ctx.createLinearGradient(0, 0, W * 0.4, H);
			g.addColorStop(0, "#1f2e28");
			g.addColorStop(1, "#111815");
			ctx.fillStyle = g;
			ctx.fillRect(0, 0, W, H);
		}

		// 9:16 slides keep clear of the app buttons drawn over the top and bottom
		const tall = H / W > 1.5;
		const top = tall ? H * 0.1 : 64;
		const bottom = tall ? H * 0.85 : H - 60;
		const x = 80;
		const w = W - 160;

		if (!plain) {
			drawBrand(ctx, x, top);
			setFont(ctx, 28, 400);
			ctx.fillStyle = MUTED;
			ctx.textAlign = "right";
			ctx.fillText(`${index + 1} / ${total}`, x + w, top + 4);
			ctx.textAlign = "center";
			ctx.fillText(APP_URL, W / 2, bottom - 30);
			ctx.textAlign = "left";
		}

		return { canvas, ctx, W, H, x, w, y: top + 84, bottom: bottom - 62 };
	}

	function heading(f, text) {
		const { ctx } = f;
		const t = fitText(ctx, text, f.w, { size: 70, min: 48, maxLines: 2 });
		ctx.fillStyle = INK;
		f.y = drawLines(ctx, t.lines, f.x, f.y, t.lineH) + 26;
	}

	function drawMap(ctx, mapImage, x, y, w, h, r) {
		ctx.save();
		roundRect(ctx, x, y, w, h, r);
		ctx.clip();
		ctx.drawImage(mapImage.canvas, x, y, w, h);
		ctx.restore();
		drawAttribution(ctx, mapImage, x + w - 14, y + h - 14);
	}

	function drawAttribution(ctx, mapImage, right, bottom) {
		if (!mapImage.hasTiles) return;
		const text = MAPBOX_TOKEN ? "© Mapbox © OpenStreetMap" : "© OpenStreetMap contributors";
		setFont(ctx, 18, 400);
		const tw = ctx.measureText(text).width;
		ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
		roundRect(ctx, right - tw - 20, bottom - 30, tw + 20, 30, 8);
		ctx.fill();
		ctx.fillStyle = "#ffffff";
		ctx.textAlign = "left";
		ctx.fillText(text, right - tw - 10, bottom - 24);
	}

	const periodText = (s) => {
		if (s.dates.length === 0) return "";
		const first = s.dates[0];
		const last = s.dates[s.dates.length - 1];
		return R.dayKey(first) === R.dayKey(last) ? R.fmtDate(first) : `${R.fmtDate(first)} – ${R.fmtDate(last)}`;
	};

	/* ------------------------------------------------------------------
	 * Report slides
	 * ---------------------------------------------------------------- */
	async function coverSlide(f, d) {
		const { ctx } = f;
		setFont(ctx, 28, 700);
		ctx.fillStyle = GREEN;
		ctx.fillText(t("A MAP MADE FROM A WHATSAPP CHAT"), f.x, f.y);
		f.y += 50;

		const title = fitText(ctx, d.name, f.w, { size: 92, min: 56, maxLines: 3 });
		ctx.fillStyle = INK;
		f.y = drawLines(ctx, title.lines, f.x, f.y, title.lineH) + 24;

		const factsH = 104;
		const mapH = f.bottom - f.y - factsH - 24;
		const mapImage = await R.renderStaticMap(d.points, d.stats.bbox, f.w / 2, mapH / 2, 40);
		if (mapImage) drawMap(ctx, mapImage, f.x, f.y, f.w, mapH, 36);

		const s = d.stats;
		const y = f.bottom - factsH;
		setFont(ctx, 40, 700);
		ctx.fillStyle = INK;
		ctx.fillText(`${plural(s.total, "data point")} · ${plural(s.observers.size, "observer")}`, f.x, y);
		setFont(ctx, 32, 400);
		ctx.fillStyle = MUTED;
		ctx.fillText(periodText(s) || plural(s.photos, "photo"), f.x, y + 56);
	}

	function statsSlide(f, d) {
		const { ctx } = f;
		const s = d.stats;
		heading(f, t("In numbers"));
		const tiles = [
			[I18N.num(s.total), t(s.total === 1 ? "Data point" : "Data points")],
			[I18N.num(s.observers.size), t(s.observers.size === 1 ? "Observer" : "Observers")],
			[I18N.num(s.photos), t(s.photos === 1 ? "Photo" : "Photos")],
			[I18N.num(s.days.size), t(s.days.size === 1 ? "Active day" : "Active days")],
			[s.total > 1 ? R.fmtKm(s.spanKm) : "—", t("Area span")],
			[s.days.size > 0 ? I18N.num(s.dates.length / s.days.size, 1) : "—", t("Points per active day")],
		];
		const gap = 24;
		const tw = (f.w - gap) / 2;
		const th = Math.min(300, (f.bottom - f.y - 2 * gap) / 3);
		const top = f.y + (f.bottom - f.y - (3 * th + 2 * gap)) / 2;
		tiles.forEach(([value, label], i) => {
			const x = f.x + (i % 2) * (tw + gap);
			const y = top + Math.floor(i / 2) * (th + gap);
			ctx.fillStyle = CARD;
			roundRect(ctx, x, y, tw, th, 30);
			ctx.fill();
			const v = fitText(ctx, value, tw - 60, { size: Math.min(112, th * 0.44), min: 44, maxLines: 1 });
			ctx.fillStyle = GREEN;
			ctx.fillText(v.lines[0], x + 30, y + th * 0.16);
			setFont(ctx, 30, 400);
			ctx.fillStyle = MUTED;
			ctx.fillText(label, x + 30, y + th * 0.16 + v.size * 1.12 + 6);
		});
	}

	function timelineSlide(f, d) {
		const { ctx } = f;
		const s = d.stats;
		const timeline = d.timeline;
		heading(f, t("When it happened"));
		setFont(ctx, 32, 400);
		ctx.fillStyle = MUTED;
		ctx.fillText(`${periodText(s)} · ${t(`points per ${timeline.unit}`)}`, f.x, f.y);
		f.y += 70;

		// facts under the chart
		const facts = [];
		if (s.days.size > 1) {
			const [key, count] = R.topEntries(s.days, 1)[0];
			const [y, m, day] = key.split("-").map(Number);
			facts.push([t("Busiest day"), `${R.fmtDate(new Date(y, m - 1, day))} · ${plural(count, "point")}`]);
			facts.push([t("Most active"), t("{weekday}, around {hour}:00", { weekday: R.weekdaysLong()[s.weekdays.indexOf(Math.max(...s.weekdays))], hour: R.pad(s.hours.indexOf(Math.max(...s.hours))) })]);
		}
		const factsH = facts.length * 104;
		let fy = f.bottom - factsH + 24;
		for (const [label, value] of facts) {
			setFont(ctx, 26, 700);
			ctx.fillStyle = GREEN;
			ctx.fillText(label.toUpperCase(), f.x, fy);
			const v = fitText(ctx, value, f.w, { size: 40, min: 28, weight: 400, maxLines: 1 });
			ctx.fillStyle = INK;
			ctx.fillText(v.lines[0], f.x, fy + 36);
			fy += 104;
		}

		// chart
		const items = timeline.items;
		const chartTop = f.y + 56;
		const chartBottom = f.bottom - factsH - 64;
		const chartH = chartBottom - chartTop;
		const max = Math.max(1, ...items.map((i) => i.value));
		const peak = items.findIndex((i) => i.value === max);
		const slot = f.w / items.length;
		const barW = Math.max(2, slot * (items.length > 40 ? 0.9 : 0.72));
		ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
		ctx.fillRect(f.x, chartBottom, f.w, 3);
		items.forEach((item, i) => {
			if (item.value === 0) return;
			const h = Math.max(6, (item.value / max) * chartH);
			const x = f.x + i * slot + (slot - barW) / 2;
			ctx.fillStyle = i === peak ? GREEN : "rgba(37, 211, 101, 0.55)";
			roundRect(ctx, x, chartBottom - h, barW, h, Math.min(10, barW / 2));
			ctx.fill();
		});
		setFont(ctx, 30, 700);
		ctx.fillStyle = INK;
		ctx.textAlign = "center";
		const peakX = Math.max(f.x + 30, Math.min(f.x + f.w - 30, f.x + peak * slot + slot / 2));
		ctx.fillText(I18N.num(max), peakX, chartTop - 44);
		setFont(ctx, 26, 400);
		ctx.fillStyle = MUTED;
		ctx.textAlign = "left";
		ctx.fillText(items[0].label, f.x, chartBottom + 16);
		if (items.length > 1) {
			ctx.textAlign = "right";
			ctx.fillText(items[items.length - 1].label, f.x + f.w, chartBottom + 16);
			ctx.textAlign = "left";
		}
	}

	function wordsSlide(f, d) {
		const { ctx } = f;
		heading(f, t("What people wrote"));
		const emojis = d.emojis;
		const emojiH = emojis.length > 0 ? 150 : 0;
		const words = d.words;
		const rowH = Math.min(96, (f.bottom - f.y - emojiH) / words.length);
		const max = words[0][1];
		const labelW = f.w * 0.36;
		words.forEach(([word, count], i) => {
			const y = f.y + i * rowH;
			const label = fitText(ctx, word, labelW - 20, { size: Math.min(40, rowH * 0.5), min: 24, weight: 400, maxLines: 1 });
			ctx.fillStyle = INK;
			ctx.fillText(label.lines[0], f.x, y + (rowH - label.size) / 2);
			const trackW = f.w - labelW - 90;
			const barH = rowH * 0.42;
			ctx.fillStyle = i === 0 ? GREEN : "rgba(37, 211, 101, 0.55)";
			roundRect(ctx, f.x + labelW, y + (rowH - barH) / 2, Math.max(barH, (count / max) * trackW), barH, barH / 2);
			ctx.fill();
			setFont(ctx, 30, 700);
			ctx.fillStyle = MUTED;
			ctx.textAlign = "right";
			ctx.fillText(I18N.num(count), f.x + f.w, y + (rowH - 30) / 2);
			ctx.textAlign = "left";
		});
		if (emojis.length > 0) {
			const slot = f.w / emojis.length;
			const y = f.bottom - emojiH + 30;
			ctx.textAlign = "center";
			emojis.forEach(([emoji, count], i) => {
				setFont(ctx, 64, 400);
				ctx.fillStyle = INK;
				ctx.fillText(emoji, f.x + i * slot + slot / 2, y);
				setFont(ctx, 26, 400);
				ctx.fillStyle = MUTED;
				ctx.fillText(`× ${count}`, f.x + i * slot + slot / 2, y + 80);
			});
			ctx.textAlign = "left";
		}
	}

	// The photo, whole, over a blurred and darkened copy of itself.
	function photoBackground(img, W, H) {
		return (ctx) => {
			const scale = Math.max(W / img.naturalWidth, H / img.naturalHeight) * 1.15;
			const w = img.naturalWidth * scale;
			const h = img.naturalHeight * scale;
			ctx.fillStyle = "#111815";
			ctx.fillRect(0, 0, W, H);
			if ("filter" in ctx) ctx.filter = "blur(36px)";
			ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
			if ("filter" in ctx) ctx.filter = "none";
			ctx.fillStyle = "rgba(10, 16, 13, 0.66)";
			ctx.fillRect(0, 0, W, H);
		};
	}

	function photoSlide(f, photo) {
		const { ctx } = f;
		const p = photo.feature.properties || {};
		// "Customise" (report.js): which lines go under the photo
		const date = R.options.photoDates ? R.parseDatetime(p.datetime) : null;
		const coords = R.options.photoCoords ? R.fmtCoords(photo.feature) : "";
		const text = R.options.photoText ? R.cleanText(p.observations).replace(/\n/g, " ") : "";

		setFont(ctx, 36, 400);
		const lines = text ? fitText(ctx, text, f.w, { size: 36, min: 36, weight: 400, maxLines: 3 }).lines : [];
		const captionH = (date ? 46 : 0) + (coords ? 46 : 0) + lines.length * 46 + (date || coords || lines.length ? 26 : 0);

		const boxH = f.bottom - f.y - captionH;
		const img = photo.img;
		const scale = Math.min(f.w / img.naturalWidth, boxH / img.naturalHeight);
		const w = img.naturalWidth * scale;
		const h = img.naturalHeight * scale;
		const x = f.x + (f.w - w) / 2;
		const y = f.y + (boxH - h) / 2;
		ctx.save();
		roundRect(ctx, x, y, w, h, 28);
		ctx.clip();
		ctx.drawImage(img, x, y, w, h);
		ctx.restore();

		let cy = f.bottom - captionH + 26;
		if (date) {
			setFont(ctx, 28, 700);
			ctx.fillStyle = GREEN;
			ctx.fillText(R.fmtDate(date), f.x, cy);
			cy += 46;
		}
		if (coords) {
			setFont(ctx, 28, 400);
			ctx.fillStyle = MUTED;
			ctx.fillText(coords, f.x, cy);
			cy += 46;
		}
		setFont(ctx, 36, 400);
		ctx.fillStyle = INK;
		drawLines(ctx, lines, f.x, cy, 46);
	}

	// The app's logo (images/favicon.svg: a chat bubble with a map pin), in
	// green outline, `size` px across and centred on cx, cy.
	const LOGO_BUBBLE =
		"M2063.68 2057.9 1642.89 1923.14C1163.24 2250.65 509.41 2126.58 182.516 1646.02-144.378 1165.46-20.5439 510.38 459.107 182.865 938.757-144.651 1592.59-20.5818 1919.48 459.981 2160.77 814.684 2163 1280.62 1925.14 1637.63Z";
	const LOGO_PIN =
		"M1890 1825.58C1809.48 1825.58 1745.06 1761.17 1745.06 1680.65 1745.06 1600.12 1809.48 1535.71 1890 1535.71 1970.52 1535.71 2034.94 1600.12 2034.94 1680.65 2034.94 1761.17 1970.52 1825.58 1890 1825.58ZM1890 1342.46C1778.88 1342.46 1674.2 1397.21 1611.4 1490.62 1548.59 1582.41 1535.71 1699.97 1575.97 1804.65L1728.96 2142.84 1861.01 2419.83C1865.84 2431.1 1877.12 2437.54 1890 2437.54 1902.88 2437.54 1914.16 2431.1 1918.99 2419.83L2051.04 2142.84 2204.03 1804.65C2244.29 1699.97 2231.41 1582.41 2168.6 1490.62 2105.8 1397.21 2001.12 1342.46 1890 1342.46Z";

	function drawLogo(ctx, cx, cy, size) {
		const bubble = new Path2D();
		bubble.addPath(new Path2D(LOGO_BUBBLE), new DOMMatrix([0, 1, 1, 0, 837, 839]));
		ctx.save();
		ctx.translate(cx, cy);
		ctx.scale(size / 2320, size / 2320);
		ctx.translate(-1890, -1890);
		ctx.strokeStyle = GREEN;
		ctx.lineWidth = 200;
		ctx.stroke(bubble);
		ctx.fillStyle = GREEN;
		ctx.fill(new Path2D(LOGO_PIN), "evenodd");
		ctx.restore();
	}

	// The last slide: the logo, the name, the tagline and the site's address
	// on a green button, centred on a plain dark background.
	const CLOSING_BG = "#2b2b2b";

	function closingSlide(f) {
		const { ctx, W, H } = f;
		const LOGO = 300;
		const BUTTON_H = 128;
		const name = fitText(ctx, "WhatsApp Maps", f.w, { size: 136, min: 80, weight: 500, maxLines: 1 });
		setFont(ctx, 54, 400);
		const tagline = wrap(ctx, t("Private community maps") + ".", f.w);
		const taglineH = tagline.length * 66;

		ctx.textAlign = "center";
		let y = (H - (LOGO + 44 + name.lineH + 28 + taglineH + 96 + BUTTON_H)) / 2;
		drawLogo(ctx, W / 2, y + LOGO / 2, LOGO);
		y += LOGO + 44;

		setFont(ctx, name.size, 500);
		ctx.fillStyle = GREEN;
		y = drawLines(ctx, name.lines, W / 2, y, name.lineH) + 28;

		setFont(ctx, 54, 400);
		ctx.fillStyle = "#ffffff";
		y = drawLines(ctx, tagline, W / 2, y, 66) + 96;

		setFont(ctx, 56, 700);
		const buttonW = ctx.measureText(SITE_URL).width + 140;
		ctx.fillStyle = GREEN;
		roundRect(ctx, (W - buttonW) / 2, y, buttonW, BUTTON_H, BUTTON_H / 2);
		ctx.fill();
		ctx.fillStyle = "#14201b";
		ctx.textBaseline = "middle";
		ctx.fillText(SITE_URL, W / 2, y + BUTTON_H / 2 + 3);
		ctx.textBaseline = "top";
		ctx.textAlign = "left";
	}

	// onProgress(fraction 0..1): loading the photos is the first 40%, drawing the slides the rest
	async function buildReportSlides(d, [W, H], onProgress = () => {}) {
		d.timeline = R.buildTimeline(d.stats.dates);
		d.words = R.topEntries(d.stats.words, 7);
		d.emojis = R.topEntries(d.stats.emojis, 6);

		const painters = [(f) => coverSlide(f, d), (f) => statsSlide(f, d)];
		// "Statistics" and "Photos" can be switched off under "Customise" (report.js)
		if (d.timeline && R.options.stats) painters.push((f) => timelineSlide(f, d));
		if (d.words.length >= 3 && R.options.stats) painters.push((f) => wordsSlide(f, d));

		const photos = await R.loadPhotos(d.points, d.dataset.imgZip, {
			limit: R.options.photos ? MAX_SLIDES - painters.length - 1 : 0,
			maxPx: 1400,
			spread: true,
			onProgress: (done, total) => onProgress(total ? (0.4 * done) / total : 0.4),
		});
		onProgress(0.4);
		const backgrounds = new Map();
		for (const photo of photos) {
			photo.img = await R.loadImage(photo.src, false);
			const painter = (f) => photoSlide(f, photo);
			backgrounds.set(painter, photoBackground(photo.img, W, H));
			painters.push(painter);
		}
		painters.push(closingSlide);
		backgrounds.set(closingSlide, (ctx) => {
			ctx.fillStyle = CLOSING_BG;
			ctx.fillRect(0, 0, W, H);
		});

		const canvases = [];
		for (let i = 0; i < painters.length; i++) {
			const f = frame(W, H, i, painters.length, backgrounds.get(painters[i]), painters[i] === closingSlide);
			await painters[i](f);
			canvases.push(f.canvas);
			onProgress(0.4 + (0.6 * (i + 1)) / painters.length);
		}
		return canvases;
	}

	/* ------------------------------------------------------------------
	 * Files
	 * ---------------------------------------------------------------- */
	const canvasToFile = (canvas, name) =>
		new Promise((resolve, reject) =>
			canvas.toBlob((blob) => (blob ? resolve(new File([blob], name, { type: "image/jpeg" })) : reject(new Error("canvas export failed"))), "image/jpeg", 0.9)
		);

	function slidesToPdf(canvases, [W, H], name) {
		const pdf = new window.jspdf.jsPDF({ unit: "pt", format: [W * 0.75, H * 0.75], orientation: W > H ? "landscape" : "portrait", compress: true });
		canvases.forEach((canvas, i) => {
			if (i > 0) pdf.addPage();
			pdf.addImage(canvas.toDataURL("image/jpeg", 0.9), "JPEG", 0, 0, W * 0.75, H * 0.75, undefined, "FAST");
		});
		return new File([pdf.output("blob")], name, { type: "application/pdf" });
	}

	function saveFile(file) {
		const url = URL.createObjectURL(file);
		const link = document.createElement("a");
		link.href = url;
		link.download = file.name;
		link.click();
		setTimeout(() => URL.revokeObjectURL(url), 2000);
	}

	// The report slides for one network: files to hand over and canvases to preview.
	// onProgress(fraction 0..1): the slides are the first 90%, turning them into files the rest
	async function buildAssets(network, d, onProgress = () => {}) {
		const net = NETWORKS[network];
		const n = (count) => plural(count, "slide");

		const canvases = await buildReportSlides(d, net.slide, (fraction) => onProgress(0.9 * fraction));
		if (network === "linkedin") {
			if (!window.jspdf) throw new Error("PDF tools not loaded");
			const pdf = slidesToPdf(canvases, net.slide, exportFilename("linkedin_carousel", "pdf"));
			onProgress(1);
			return {
				files: [pdf],
				previews: canvases,
				tip: t("LinkedIn turns a PDF into a swipeable carousel. Download this PDF ({slides}), start a post, choose “Add a document” and upload it.", { slides: n(canvases.length) }),
			};
		}
		const files = [];
		for (let i = 0; i < canvases.length; i++) {
			files.push(await canvasToFile(canvases[i], `WhatsAppMaps_${network}_${R.pad(i + 1)}.jpg`));
			onProgress(0.9 + (0.1 * (i + 1)) / canvases.length);
		}
		const tips = {
			instagram: t("A carousel of {slides} (4:5). On a phone, tap Share and pick Instagram; or download the images and add them to a new post in this order.", { slides: n(files.length) }),
			facebook: t("{count} square images for a Facebook post. Share them, or download them and add them to a new post in this order.", { count: files.length }),
			tiktok: t("{slides} in vertical format (9:16) for a TikTok photo post: upload them in this order, then pick a sound. They also work as Instagram or WhatsApp stories.", { slides: n(files.length) }),
		};
		return { files, previews: canvases, tip: tips[network], zipName: exportFilename(`${network}_carousel`, "zip") };
	}

	/* ------------------------------------------------------------------
	 * Sharing
	 * ---------------------------------------------------------------- */
	const canShareFiles = (files) => {
		try {
			return Boolean(navigator.canShare && navigator.canShare({ files }));
		} catch (err) {
			return false;
		}
	};

	// Slide thumbnails; their object URLs are pushed to `urls` so they can be released later.
	function renderPreviews(container, canvases, urls) {
		canvases.forEach((canvas, i) => {
			const figure = el("figure", "share-slide");
			const img = document.createElement("img");
			img.alt = t("Slide {n}", { n: i + 1 });
			canvas.toBlob((blob) => {
				if (!blob) return;
				const url = URL.createObjectURL(blob);
				urls.push(url);
				img.src = url;
			}, "image/jpeg", 0.8);
			figure.appendChild(img);
			if (canvases.length > 1) figure.appendChild(el("figcaption", null, `${i + 1} / ${canvases.length}`));
			container.appendChild(figure);
		});
	}

	// Hands files to the share sheet where the browser can share files, otherwise
	// downloads them (several files as one ZIP). Resolves to "shared", "cancelled" or "downloaded".
	async function deliverFiles(files, zipName) {
		if (canShareFiles(files)) {
			try {
				await navigator.share({ files });
				return "shared";
			} catch (err) {
				if (err.name === "AbortError") return "cancelled";
				console.warn("Sharing failed, downloading instead:", err);
			}
		}
		if (files.length === 1) saveFile(files[0]);
		else {
			const zip = new JSZip();
			files.forEach((file) => zip.file(file.name, file));
			saveFile(new File([await zip.generateAsync({ type: "blob" })], zipName || exportFilename("images", "zip"), { type: "application/zip" }));
		}
		return "downloaded";
	}

	/* ------------------------------------------------------------------
	 * "Social media format" section of the report view: the carousel, with
	 * the network icons below. An icon shows that network's slides and then
	 * shares them (phone share sheet) or downloads them.
	 * ---------------------------------------------------------------- */
	const socialSlides = $("report-social-slides");
	const socialStatus = $("report-social-status");
	const socialProgress = $("report-social-progress");
	const socialProgressBar = $("report-social-progress-bar");
	// percent (0-100) shows the progress bar; without it the bar is hidden
	const setSocialProgress = (percent) => {
		const busy = typeof percent === "number";
		socialProgress.style.display = busy ? "" : "none";
		if (!busy) return;
		socialProgressBar.style.width = `${percent}%`;
		socialProgress.setAttribute("aria-valuenow", String(percent));
		socialStatus.textContent = t("Preparing the slides… {percent}%", { percent });
	};
	const socialButtons = $("report-social-buttons");
	let socialToken = 0;
	let socialShown = null; // the network whose slides are being prepared or shown
	let socialData = null;
	let socialCache = {}; // network -> Promise of its assets
	let socialUrls = [];

	function clearSocial() {
		socialUrls.forEach((url) => URL.revokeObjectURL(url));
		socialUrls = [];
		socialSlides.innerHTML = "";
	}

	async function showSocial(network, deliver) {
		if (!socialData) return;
		const my = ++socialToken;
		socialShown = network;
		socialButtons.querySelectorAll("[data-network]").forEach((btn) => btn.classList.toggle("is-active", btn.dataset.network === network));
		setSocialProgress(0);
		try {
			// the bar only follows the network that is being shown
			if (!socialCache[network]) {
				socialCache[network] = buildAssets(network, socialData, (fraction) => {
					if (socialShown === network && socialData) setSocialProgress(Math.round(fraction * 100));
				});
			}
			const assets = await socialCache[network];
			if (my !== socialToken) return;
			clearSocial();
			renderPreviews(socialSlides, assets.previews, socialUrls);
			socialSlides.scrollLeft = 0;
			setSocialProgress(null);
			socialStatus.textContent = "";
			if (!deliver) return;
			const result = await deliverFiles(assets.files, assets.zipName);
			if (my !== socialToken || result !== "downloaded") return;
			socialStatus.textContent =
				network === "linkedin"
					? t("PDF downloaded. In LinkedIn, start a post and add it as a document.")
					: t("{count} images downloaded as a ZIP. Add them to a new {network} post in order.", { count: assets.files.length, network: NETWORKS[network].label });
		} catch (err) {
			console.error("Error preparing slides:", err);
			delete socialCache[network];
			if (my !== socialToken) return;
			setSocialProgress(null);
			socialStatus.textContent = t("Sorry, the slides could not be prepared. Please try again.");
		}
	}

	socialButtons.addEventListener("click", (e) => {
		const network = e.target.closest("[data-network]")?.dataset.network;
		if (!network || !socialData) return;
		track("Carousel shared", { network });
		showSocial(network, true);
	});

	// called by report.js
	window.onReportOpened = (dataset) => {
		clearSocial();
		socialCache = {};
		const points = R.pointsOf(dataset);
		socialData = points.length > 0 ? { dataset, points, name: R.nameOf(dataset, points), stats: R.computeStats(points) } : null;
		socialStatus.textContent = "";
		if (socialData) showSocial("instagram", false);
	};
	window.onReportClosed = () => {
		socialToken++;
		socialData = null;
		socialCache = {};
		setSocialProgress(null);
		clearSocial();
	};

	/* ------------------------------------------------------------------
	 * Data → WhatsApp / email, as "geojson", "csv" or "zip".
	 * Where the browser can share that kind of file, the share sheet opens with
	 * the file attached. Otherwise the file is downloaded and WhatsApp / a new
	 * email opens with the message filled in (a web page cannot attach the file
	 * itself). Resolves to a short note for the user, or "".
	 * ---------------------------------------------------------------- */
	const DATA_TYPES = { geojson: "application/geo+json", csv: "text/csv", zip: "application/zip" };

	async function shareDataFile(network, format, dataset) {
		const net = NETWORKS[network];
		const points = R.pointsOf(dataset);
		const s = R.computeStats(points);
		const period = periodText(s);
		let text = `🗺️ ${R.nameOf(dataset, points)}: ${plural(s.total, "data point")} shared by ${plural(s.observers.size, "person").replace("persons", "people")} in a WhatsApp group`;
		text += period ? ` (${period}).` : ".";
		text +=
			format === "csv"
				? `\n\nThe attached CSV file has one row per data point. Made with WhatsApp Maps: ${APP_URL}`
				: `\n\nOpen the attached file at ${APP_URL} to explore the map.`;

		// decided before any waiting, while the click still allows opening a window
		let shareable = canShareFiles([new File(["x"], `x.${format}`, { type: DATA_TYPES[format] })]);
		// Chrome on Android only shares a fixed list of file types (images, audio,
		// video, PDF, .txt, .csv, .html): no .geojson. GeoJSON is text, so it goes
		// as "….geojson.txt", which WhatsApp Maps opens like a .geojson file.
		const asText = !shareable && format === "geojson" && canShareFiles([new File(["x"], "x.txt", { type: "text/plain" })]);
		if (asText) {
			shareable = true;
			text = text.replace("Open the attached file", "Open the attached .txt file (it holds the map data)");
		}
		if (!shareable) {
			if (network === "email") window.open(`mailto:?subject=${encodeURIComponent("A WhatsApp Map")}&body=${encodeURIComponent(text)}`, "_self");
			else window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener");
		}

		let file = format === "zip" ? await mapDataZip(dataset.data, dataset.imgZip) : mapDataFile(dataset.data, format);
		if (asText) file = new File([file], `${file.name}.txt`, { type: "text/plain" });
		if (shareable) {
			try {
				await navigator.share({ files: [file], text });
				return "";
			} catch (err) {
				if (err.name === "AbortError") return "";
				console.warn("Sharing failed, downloading instead:", err);
			}
		}
		saveFile(file);
		return `${file.name.split(".").pop().toUpperCase()} file downloaded. Attach it in ${net.by ? "your email" : net.label}.`;
	}

	window.deliverFiles = deliverFiles;
	window.shareDataFile = shareDataFile;
})();
