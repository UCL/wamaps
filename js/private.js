// private.js — sharing a map as a private link.
//
//   sender    "Map" > WhatsApp: the map and each photo are encrypted in the
//             browser with a new random key (AES-256-GCM, Web Crypto) and
//             uploaded as separate files. WhatsApp then opens with a message
//             holding the link: …/?map=<id>#k=<key>
//   receiver  opens the link. The map shows at once; a photo is fetched and
//             decrypted only when it is needed (its marker is clicked, the
//             report, a download).
//
// The storage only ever holds encrypted files. The key is the part of the
// link after "#", which browsers never send to a server; index.html takes it
// out of the address bar as soon as the page opens. Photos are not
// recompressed; uploading them one by one is what keeps opening a map fast.
//
// Storage (js/config.js): SHARE_API_URL answers POST /upload-url with
// { presignedUrl } for a PUT to S3; SHARE_FILES_URL serves the files.

const PrivateShare = (() => {
	// v2.0 storage layout: <taskId>/<tags>/<file>. The file host only serves this
	// folder, so every file of a map goes in it as "<map id>-<name>".
	const TASK_FOLDER = "noTaskId";
	const TAGS_FOLDER = "noMapTags";
	const CONTENT_TYPE = "application/octet-stream";
	const UPLOADS_AT_ONCE = 4;
	const B32 = "abcdefghijklmnopqrstuvwxyz234567";
	const KEY_CHARS = 52; // 32 bytes in base32
	const ID_CHARS = 26; // 16 bytes in base32

	// Letters and digits only, so WhatsApp never reads part of a key as *bold* or _italic_
	const base32 = (bytes) => {
		let bits = 0, value = 0, out = "";
		for (const byte of bytes) {
			value = (value << 8) | byte;
			bits += 8;
			while (bits >= 5) {
				out += B32[(value >>> (bits - 5)) & 31];
				bits -= 5;
			}
		}
		return bits > 0 ? out + B32[(value << (5 - bits)) & 31] : out;
	};
	const unbase32 = (text) => {
		let bits = 0, value = 0;
		const out = [];
		for (const char of text) {
			value = (value << 5) | B32.indexOf(char);
			bits += 5;
			if (bits >= 8) {
				out.push((value >>> (bits - 8)) & 255);
				bits -= 8;
			}
		}
		return new Uint8Array(out);
	};
	const randomText = (bytes) => base32(crypto.getRandomValues(new Uint8Array(bytes)));
	const fail = (code, cause) => Object.assign(new Error("Private map: " + code), { code, cause });

	/* ------------------------------------------------------------------
	 * Encryption. Each file is  12-byte nonce | AES-GCM ciphertext. The file's
	 * place in the storage is authenticated too, so the storage cannot swap
	 * one file for another unnoticed.
	 * ---------------------------------------------------------------- */
	const importKey = (keyText) => crypto.subtle.importKey("raw", unbase32(keyText), "AES-GCM", false, ["encrypt", "decrypt"]);
	const placeOf = (mapId, name) => new TextEncoder().encode(`${mapId}/${name}`);

	async function encrypt(key, mapId, name, data) {
		const iv = crypto.getRandomValues(new Uint8Array(12));
		const sealed = await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: placeOf(mapId, name) }, key, data);
		return new Blob([iv, sealed], { type: CONTENT_TYPE });
	}
	async function decrypt(key, mapId, name, buffer) {
		const bytes = new Uint8Array(buffer);
		return crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes.subarray(0, 12), additionalData: placeOf(mapId, name) }, key, bytes.subarray(12));
	}

	/* ------------------------------------------------------------------
	 * Storage
	 * ---------------------------------------------------------------- */
	async function retrying(run, tries = 3) {
		for (let i = 0; ; i++) {
			try {
				return await run();
			} catch (err) {
				if (i >= tries - 1) throw err;
				await new Promise((resolve) => setTimeout(resolve, 800 * 2 ** i));
			}
		}
	}

	const putFile = (mapId, name, blob) =>
		retrying(async () => {
			const response = await fetch(`${SHARE_API_URL}/upload-url`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ fileName: `${mapId}-${name}`, fileType: CONTENT_TYPE, visibility: "private", taskIdFolder: TASK_FOLDER, tagsFolder: TAGS_FOLDER, WABMapperFolder: "noWabMapperId" }),
			});
			if (!response.ok) throw new Error(`upload-url responded ${response.status}`);
			const { presignedUrl } = await response.json();
			const upload = await fetch(presignedUrl, { method: "PUT", body: blob, headers: { "Content-Type": CONTENT_TYPE } });
			if (!upload.ok) throw new Error(`Upload responded ${upload.status}`);
		});

	async function getFile(mapId, name) {
		let response;
		try {
			response = await retrying(async () => {
				const res = await fetch(`${SHARE_FILES_URL}/${TASK_FOLDER}/${TAGS_FOLDER}/${mapId}-${name}`);
				if (res.status >= 500) throw new Error(`Storage responded ${res.status}`);
				return res;
			});
		} catch (err) {
			throw fail("network", err);
		}
		if (!response.ok) throw fail("missing"); // 403 / 404: deleted, expired or never uploaded
		return response.arrayBuffer();
	}

	// Runs the jobs a few at a time
	async function inBatches(jobs, atOnce) {
		let next = 0;
		const worker = async () => {
			while (next < jobs.length) await jobs[next++]();
		};
		await Promise.all(Array.from({ length: Math.min(atOnce, jobs.length) }, worker));
	}

	/* ------------------------------------------------------------------
	 * Sender
	 * ---------------------------------------------------------------- */
	const escapeRegExp = (text) => text.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&");

	// Encrypts and uploads the map. onProgress(done, total) counts files.
	// Resolves to { url }: the link, with the key that opens it after "#".
	async function upload(data, imgZip, name, onProgress) {
		const mapId = randomText(16);
		const keyText = randomText(32);
		const key = await importKey(keyText);

		const photos = {}; // photo filename -> name of its encrypted file ("p0", "p1", …)
		const entries = [];
		if (imgZip) {
			for (const feature of data.features || []) {
				for (const filename of (feature.properties && feature.properties.imgFilenames) || []) {
					if (!filename || photos[filename]) continue;
					const found = imgZip.file(new RegExp(escapeRegExp(filename) + "$"));
					if (!found || found.length === 0) continue;
					photos[filename] = "p" + entries.length;
					entries.push(found[0]);
				}
			}
		}

		const total = entries.length + 1;
		let done = 0;
		const report = () => onProgress && onProgress(done, total);
		report();
		await inBatches(
			entries.map((entry, i) => async () => {
				const bytes = await (await entry.async("blob")).arrayBuffer();
				await putFile(mapId, "p" + i, await encrypt(key, mapId, "p" + i, bytes));
				done++;
				report();
			}),
			UPLOADS_AT_ONCE
		);
		// The map itself goes last: a link only works once every photo is there
		const map = new TextEncoder().encode(JSON.stringify({ v: 1, name, data, photos }));
		await putFile(mapId, "map", await encrypt(key, mapId, "map", map));
		done++;
		report();

		return { url: `${location.origin}${location.pathname}?map=${mapId}#k=${keyText}` };
	}

	// The text of the WhatsApp message (the user can edit it); the link follows it after an empty line
	// (a map without a group name is called "WhatsApp Map": the name is then left out)
	const messageFor = (name) => (name && name !== "WhatsApp Map" ? t("🗺️ Open this {name} WhatsApp Map 👇", { name }) : t("🗺️ Open this WhatsApp Map 👇"));

	/* ------------------------------------------------------------------
	 * Receiver
	 * ---------------------------------------------------------------- */
	const mapIdFromUrl = () => {
		const id = new URLSearchParams(location.search).get("map") || "";
		return new RegExp(`^[a-z2-7]{${ID_CHARS}}$`).test(id) ? id : null;
	};

	// Every key-shaped piece of a text (a key, a full link, or a whole message)
	const keysIn = (text) => (String(text || "").toLowerCase().match(new RegExp(`(?<![a-z0-9])[a-z2-7]{${KEY_CHARS}}(?![a-z0-9])`, "g")) || []);

	const PHOTO_TYPES = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif" };

	// Stands in for the JSZip of an imported chat (the "imgZip" used by map.js,
	// report.js and utils.js): file(regexp)[0].async("blob"). A photo is fetched
	// and decrypted the first time it is asked for, then kept.
	function remotePhotos(mapId, key, photos) {
		const loaded = {};
		const entry = (filename) => ({
			name: filename,
			async: async (type) => {
				if (!loaded[filename]) {
					loaded[filename] = getFile(mapId, photos[filename])
						.then((buffer) => decrypt(key, mapId, photos[filename], buffer))
						.then((bytes) => new Blob([bytes], { type: PHOTO_TYPES[filename.split(".").pop().toLowerCase()] || "" }))
						.catch((err) => {
							delete loaded[filename];
							throw err;
						});
				}
				const blob = await loaded[filename];
				return type === "blob" ? blob : type === "arraybuffer" ? blob.arrayBuffer() : new Uint8Array(await blob.arrayBuffer());
			},
		});
		return {
			file: (query) => (typeof query === "string" ? (photos[query] ? entry(query) : null) : Object.keys(photos).filter((filename) => query.test(filename)).map(entry)),
		};
	}

	// The encrypted map. js/boot.js started fetching it when the page opened
	// (WAMAPS_MAP_FETCH); that answer is used once. If it failed, or for another
	// try, the file is asked for here, with the retries and the error codes.
	async function mapFile(mapId) {
		const early = window.WAMAPS_MAP_FETCH;
		window.WAMAPS_MAP_FETCH = null;
		if (early && early.id === mapId) {
			try {
				return await early.promise;
			} catch (err) {}
		}
		return getFile(mapId, "map");
	}

	// Opens a shared map with its key (or a pasted text that holds it). Resolves to { data, imgZip, name };
	// throws an Error whose .code is "nokey" (no key in the text), "wrongkey",
	// "missing" (the map is not in the storage) or "network".
	async function open(mapId, pastedText) {
		const candidates = keysIn(pastedText);
		if (candidates.length === 0) throw fail("nokey");
		const sealed = await mapFile(mapId);
		for (const keyText of candidates) {
			let key, plain;
			try {
				key = await importKey(keyText);
				plain = await decrypt(key, mapId, "map", sealed);
			} catch (err) {
				continue; // not the key of this map
			}
			const map = JSON.parse(new TextDecoder().decode(plain));
			const photos = map.photos || {};
			return { data: map.data, imgZip: Object.keys(photos).length ? remotePhotos(mapId, key, photos) : null, name: map.name || "", key: keyText };
		}
		throw fail("wrongkey");
	}

	return { upload, messageFor, mapIdFromUrl, keysIn, open };
})();
