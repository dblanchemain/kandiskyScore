// ══════════════ Import d'un fichier ADM (BW64 / RF64 / WAV avec chunks chna + axml) ══════════════
// Lecture du fichier (lireBw64), analyse des métadonnées ADM (analyserAdm) et extraction des voies
// audio en WAV flottant (extraireVoiesAdm). Les fonctions ne dépendent pas d'Electron : main.js les
// appelle (importAdm) et fournit l'analyseur XML (parseXmlSimple).
//
// Repères :
//   ADM (BS.2076) cartésien : X droite, Y avant, Z haut ; polaire : azimut positif à gauche,
//   élévation positive vers le haut, distance normalisée (1 = sphère des enceintes).
//   KandiskyScore : spX droite, spY haut, spZ avant (éditeur de spatialisation, export ADM, HOA).
//   D'où spX = X, spY = Z, spZ = Y. Le sens de spY est réglé par SENS_HAUTEUR.
'use strict';
const fs = require('fs');

const SENS_HAUTEUR = 1;        // +1 : spY positif = haut (convention de l'export ADM de KandiskyScore)
const RAMPE_SAUT = 0.001;      // s : un saut de position (jumpPosition) devient une rampe de 1 ms

// Canaux DirectSpeakers des définitions communes (BS.2094, AC_0001xxxx) : [azimut, élévation, LFE]
const CANAUX_COMMUNS = {
	'0001':[30,0], '0002':[-30,0], '0003':[0,0], '0004':[0,-30,1], '0005':[110,0], '0006':[-110,0],
	'0007':[22.5,0], '0008':[-22.5,0], '0009':[180,0], '000a':[90,0], '000b':[-90,0], '000c':[0,90],
	'000d':[30,30], '000e':[0,30], '000f':[-30,30], '0010':[110,30], '0011':[180,30], '0012':[-110,30],
	'0013':[90,30], '0014':[-90,30], '0015':[0,-30], '0016':[45,-30], '0017':[-45,-30], '0018':[60,0],
	'0019':[-60,0], '001a':[135,0], '001b':[-135,0], '001c':[135,0], '001d':[-135,0], '001e':[135,30],
	'001f':[-135,30], '0020':[45,-30,1], '0021':[-45,-30,1], '0022':[45,30], '0023':[-45,30],
	'0024':[25,0], '0025':[-25,0], '0026':[45,0], '0027':[-45,0], '0028':[180,45]
};

// « hh:mm:ss.fffff » ou « hh:mm:ss.nnnnnSrrrrr » (fraction en échantillons, BS.2076-2)
function admTemps(v) {
	if (v === undefined || v === null || v === '') return null;
	const m = /^\s*(\d+):(\d+):(\d+)(?:\.(\d+))?(?:S(\d+))?\s*$/.exec(String(v));
	if (!m) { const n = parseFloat(v); return isFinite(n) ? n : null; }
	let frac = 0;
	if (m[4] !== undefined) frac = m[5] !== undefined ? parseInt(m[4], 10) / parseInt(m[5], 10) : parseFloat('0.' + m[4]);
	return parseInt(m[1], 10) * 3600 + parseInt(m[2], 10) * 60 + parseInt(m[3], 10) + frac;
}

// ── Lecture des chunks ──
// Retourne { format, channels, sampleRate, bits, blockAlign, dataOffset, dataSize, frames, chna, axml }
function lireBw64(filePath) {
	const fd = fs.openSync(filePath, 'r');
	try {
		const fileSize = fs.fstatSync(fd).size;
		const h = Buffer.alloc(12);
		fs.readSync(fd, h, 0, 12, 0);
		const riff = h.toString('ascii', 0, 4);
		if (!['RIFF', 'RF64', 'BW64'].includes(riff) || h.toString('ascii', 8, 12) !== 'WAVE')
			throw new Error('Ce fichier n\'est pas un WAV / BW64 : ' + filePath);
		let pos = 12, ds64Data = null, fmt = null, data = null, chna = null, axml = null;
		const ch = Buffer.alloc(8);
		while (pos + 8 <= fileSize) {
			fs.readSync(fd, ch, 0, 8, pos);
			const id = ch.toString('ascii', 0, 4);
			let len = ch.readUInt32LE(4);
			if (id === 'ds64') {
				const d = Buffer.alloc(16);
				fs.readSync(fd, d, 0, 16, pos + 8);
				ds64Data = Number(d.readBigUInt64LE(8));
			}
			if (id === 'data' && len === 0xFFFFFFFF && ds64Data !== null) len = ds64Data;
			if (id === 'data') len = Math.min(len, fileSize - pos - 8);   // fichier tronqué
			if (id === 'fmt ') {
				const b = Buffer.alloc(Math.min(len, 40));
				fs.readSync(fd, b, 0, b.length, pos + 8);
				let format = b.readUInt16LE(0);
				if (format === 0xFFFE && b.length >= 26) format = b.readUInt16LE(24);   // sous-format EXTENSIBLE
				fmt = { format, channels: b.readUInt16LE(2), sampleRate: b.readUInt32LE(4),
				        blockAlign: b.readUInt16LE(12), bits: b.readUInt16LE(14) };
			} else if (id === 'data') {
				data = { offset: pos + 8, size: len };
			} else if (id === 'chna') {
				const b = Buffer.alloc(len);
				fs.readSync(fd, b, 0, len, pos + 8);
				chna = [];
				const nUids = b.readUInt16LE(2);
				for (let k = 0; k < nUids && 4 + 40 * k + 40 <= len; k++) {
					const o = 4 + 40 * k;
					const s = b.toString('latin1', o + 2, o + 40);
					chna.push({ track: b.readUInt16LE(o), uid: s.slice(0, 12), trackFormat: s.slice(12, 26), pack: s.slice(26, 37) });
				}
			} else if (id === 'axml') {
				const b = Buffer.alloc(len);
				fs.readSync(fd, b, 0, len, pos + 8);
				axml = b.toString('utf8').replace(/\0+$/, '');
			}
			pos += 8 + len + (len & 1);
		}
		if (!fmt) throw new Error('Chunk fmt manquant');
		if (!data) throw new Error('Chunk data manquant');
		const ok = (fmt.format === 1 && [8, 16, 24, 32].includes(fmt.bits)) || (fmt.format === 3 && [32, 64].includes(fmt.bits));
		if (!ok) throw new Error('Format audio non pris en charge (code ' + fmt.format + ', ' + fmt.bits + ' bits) : PCM 8 à 32 bits ou flottant 32/64 bits attendu');
		if (!axml) throw new Error('Chunk axml manquant : ce fichier ne contient pas de métadonnées ADM');
		if (!chna) throw new Error('Chunk chna manquant : impossible de relier les pistes audio aux objets ADM');
		return { ...fmt, dataOffset: data.offset, dataSize: data.size, frames: Math.floor(data.size / fmt.blockAlign), chna, axml };
	} finally {
		fs.closeSync(fd);
	}
}

// ── Positions ──
const borne = v => Math.max(-1, Math.min(1, v));
function polaireVersKs(az, el, d) {
	const a = az * Math.PI / 180, e = el * Math.PI / 180;
	const X = -Math.sin(a) * Math.cos(e) * d, Y = Math.cos(a) * Math.cos(e) * d, Z = Math.sin(e) * d;
	return cartesienVersKs(X, Y, Z);
}
function cartesienVersKs(X, Y, Z) {
	const r = v => Math.round(borne(v) * 1e4) / 1e4 + 0;   // + 0 : pas de -0
	return { x: r(X), y: r(SENS_HAUTEUR * Z), z: r(Y) };
}

// Nœud XML { name, attrs, children, text } → valeur d'un enfant
const local = n => String(n || '').replace(/^.*:/, '');
const enfants = (el, nom) => (el ? el.children.filter(c => local(c.name) === nom) : []);
const enfant = (el, nom) => enfants(el, nom)[0] || null;
const texte = el => (el ? String(el.text || '').trim() : '');

// Bloc audioBlockFormat → { r, d, pos, gain, saut, interp, etendue }
function lireBloc(b, type, avert) {
	const coords = {};
	for (const p of enfants(b, 'position')) {
		const c = (p.attrs.coordinate || '').toLowerCase();
		const v = parseFloat(texte(p));
		// DirectSpeakers : bornes min/max possibles, on garde la valeur nominale
		if (isFinite(v) && !p.attrs.bound) coords[c] = v;
	}
	const cart = texte(enfant(b, 'cartesian')) === '1' || ('x' in coords && !('azimuth' in coords));
	let pos;
	if (cart) pos = cartesienVersKs(coords.x || 0, coords.y || 0, coords.z || 0);
	else if ('azimuth' in coords || 'elevation' in coords)
		pos = polaireVersKs(coords.azimuth || 0, coords.elevation || 0, 'distance' in coords ? coords.distance : 1);
	else pos = null;
	let gain = 1;
	const g = enfant(b, 'gain');
	if (g) {
		const v = parseFloat(texte(g));
		if (isFinite(v)) gain = (g.attrs.gainUnit || '').toLowerCase() === 'db' ? Math.pow(10, v / 20) : v;
	}
	const j = enfant(b, 'jumpPosition');
	const etendue = ['width', 'height', 'depth', 'diffuse', 'divergence'].some(n => parseFloat(texte(enfant(b, n))) > 0);
	return {
		r: admTemps(b.attrs.rtime), d: admTemps(b.attrs.duration), pos, gain, etendue,
		saut: texte(j) === '1', interp: j ? (parseFloat(j.attrs.interpolationLength) || 0) : 0,
		lfe: type === 'DirectSpeakers' && /LFE/i.test(enfants(b, 'speakerLabel').map(texte).join(' '))
	};
}

// Trajectoire KandiskyScore d'une suite de blocs, sur une durée d'objet (s).
// ADM : la position d'un bloc est atteinte à la fin du bloc (interpolation depuis le bloc précédent
// sur toute sa durée) ; avec jumpPosition, elle est atteinte après interpolationLength (0 : aussitôt).
function trajectoire(blocs, dureeObjet) {
	const pts = [];   // [t (s), x, y, z, g]
	const val = b => [b.pos.x, b.pos.y, b.pos.z, b.gain];
	const ajoute = (t, v) => pts.push([Math.max(0, t), ...v]);
	blocs.forEach((b, k) => {
		const r = b.r || 0;
		if (k === 0) { ajoute(0, val(b)); return; }
		const prec = val(blocs[k - 1]);
		let L = b.saut ? b.interp : (b.d !== null ? b.d : 0);
		if (b.d !== null) L = Math.min(L, b.d);
		ajoute(r, prec);
		ajoute(r + Math.max(L, RAMPE_SAUT), val(b));
	});
	// Fin de l'objet : valeur tenue ; points au-delà coupés (valeur interpolée à la fin)
	const fin = dureeObjet > 0 ? dureeObjet : (pts.length ? pts[pts.length - 1][0] : 0);
	const out = [];
	for (let i = 0; i < pts.length; i++) {
		const p = pts[i];
		if (p[0] < fin || !out.length) { out.push(p); continue; }
		const a = out[out.length - 1];
		if (a[0] < fin) {
			const mu = (fin - a[0]) / ((p[0] - a[0]) || 1);
			out.push([fin, ...a.slice(1).map((v, c) => v + (p[c + 1] - v) * mu)]);
		}
		break;
	}
	if (out.length && out[out.length - 1][0] < fin) out.push([fin, ...out[out.length - 1].slice(1)]);
	// Instants égaux : le dernier l'emporte ; points intermédiaires redondants (alignés) retirés
	const u = [];
	for (const p of out) { if (u.length && Math.abs(u[u.length - 1][0] - p[0]) < 1e-9) u[u.length - 1] = p; else u.push(p); }
	const s = [];
	for (let i = 0; i < u.length; i++) {
		if (i > 0 && i < u.length - 1) {
			const a = s[s.length - 1], c = u[i + 1], p = u[i];
			const mu = (p[0] - a[0]) / ((c[0] - a[0]) || 1);
			if ([1, 2, 3, 4].every(k => Math.abs(a[k] + (c[k] - a[k]) * mu - p[k]) < 1e-6)) continue;
		}
		s.push(u[i]);
	}
	if (s.length > 1 && s.every(p => [1, 2, 3, 4].every(k => p[k] === s[0][k]))) s.length = 1;   // immobile
	if (!s.length) s.push([0, 0, 0, 0, 1]);
	const D = fin > 0 ? fin : 1;
	const r6 = v => Math.round(v * 1e6) / 1e6;
	return {
		spT: s.map(p => r6(Math.min(1, p[0] / D))),
		spX: s.map(p => p[1]), spY: s.map(p => p[2]), spZ: s.map(p => p[3]),
		gains: s.map(p => p[4])
	};
}

// ── Analyse des métadonnées ──
// Retourne { titre, voies: [{ nom, objet, canal (0..n-1), piste (n° de piste chna), debut, duree (s),
//            spat: { spT, spX, spY, spZ, spD }, gain, mute, lfe }], avert: [] }
// Une voie = un canal ADM (audioTrackUID) ; le regroupement en objets stéréo est fait par grouperVoies.
function analyserAdm(info, parseXml) {
	const avert = [];
	const racine = parseXml(info.axml);
	const tous = [];
	(function parcours(el) { for (const c of el.children || []) { tous.push(c); parcours(c); } })(racine);
	const index = nom => {
		const m = new Map();
		for (const el of tous) if (local(el.name) === nom) {
			const id = el.attrs[nom + 'ID'] || el.attrs.UID;
			if (id) m.set(id, el);
		}
		return m;
	};
	const objets = index('audioObject'), contenus = index('audioContent'), programmes = index('audioProgramme');
	const packs = index('audioPackFormat'), canaux = index('audioChannelFormat');
	const uids = index('audioTrackUID'), pistesF = index('audioTrackFormat'), fluxF = index('audioStreamFormat');
	const titre = texte(tous.find(e => local(e.name) === 'title' && texte(e)));

	// Objets retenus : ceux du premier programme (objets imbriqués compris), sinon tous
	let retenus;
	const progs = [...programmes.values()];
	if (progs.length) {
		if (progs.length > 1) avert.push(progs.length + ' programmes ADM : seul « ' + (progs[0].attrs.audioProgrammeName || progs[0].attrs.audioProgrammeID) + ' » est importé');
		retenus = [];
		const vus = new Set();
		const ajouteObjet = (id, parent) => {
			const o = objets.get(id);
			if (!o || vus.has(id)) return;
			vus.add(id);
			retenus.push({ el: o, parent });
			for (const r of enfants(o, 'audioObjectIDRef')) ajouteObjet(texte(r), o);
		};
		for (const cr of enfants(progs[0], 'audioContentIDRef'))
			for (const or of enfants(contenus.get(texte(cr)), 'audioObjectIDRef')) ajouteObjet(texte(or), null);
	} else {
		retenus = [...objets.values()].map(el => ({ el, parent: null }));
	}

	// audioTrackUID → n° de piste et format de canal
	const parUid = new Map();
	for (const c of info.chna) if (c.track > 0 && !parUid.has(c.uid)) parUid.set(c.uid, c);
	const canalDeUid = (uid, c) => {
		const u = uids.get(uid);
		const acDirect = texte(enfant(u, 'audioChannelFormatIDRef'));
		if (acDirect) return acDirect;
		const atRef = texte(enfant(u, 'audioTrackFormatIDRef')) || (c && c.trackFormat);
		const at = pistesF.get(atRef);
		const as = at && fluxF.get(texte(enfant(at, 'audioStreamFormatIDRef')));
		const ac = as && texte(enfant(as, 'audioChannelFormatIDRef'));
		if (ac) return ac;
		const m = /^AT_([0-9a-fA-F]{8})_/.exec(atRef || '');
		return m ? 'AC_' + m[1] : '';
	};
	// Type d'un format de canal : attribut, sinon chiffres yyyy de l'identifiant
	const TYPES = { '0001': 'DirectSpeakers', '0002': 'Matrix', '0003': 'Objects', '0004': 'HOA', '0005': 'Binaural' };
	const typeCanal = (id, el) => (el && el.attrs.typeDefinition) || TYPES[(el && el.attrs.typeLabel) || ''] || TYPES[String(id).slice(3, 7)] || '';

	const voies = [];
	const ignores = {}, sansPos = [], etendues = new Set();
	const dureeFichier = info.frames / info.sampleRate;
	for (const { el: o, parent } of retenus) {
		const refs = enfants(o, 'audioTrackUIDRef').map(texte);
		if (!refs.length) continue;
		const nomObj = o.attrs.audioObjectName || o.attrs.audioObjectID || 'objet';
		const debutAttr = admTemps(o.attrs.start), dureeAttr = admTemps(o.attrs.duration);
		const debut = debutAttr !== null ? debutAttr : (parent ? admTemps(parent.attrs.start) || 0 : 0);
		let duree = dureeAttr !== null ? dureeAttr : (parent && admTemps(parent.attrs.duration) !== null ? admTemps(parent.attrs.duration) : dureeFichier - debut);
		if (debut + duree > dureeFichier + 1e-6) {
			avert.push('« ' + nomObj + ' » : se termine après la fin de l\'audio, raccourci');
			duree = Math.max(0, dureeFichier - debut);
		}
		const lit = (e, n) => { const g = enfant(e, n); return g ? texte(g) : ''; };
		let gainObj = 1;
		for (const e of [parent, o]) {
			const g = e && enfant(e, 'gain');
			if (g) { const v = parseFloat(texte(g)); if (isFinite(v)) gainObj *= (g.attrs.gainUnit || '').toLowerCase() === 'db' ? Math.pow(10, v / 20) : v; }
		}
		const mute = lit(o, 'mute') === '1' || (parent && lit(parent, 'mute') === '1');
		refs.forEach((uid, k) => {
			if (/^ATU_0+$/.test(uid)) return;   // piste silencieuse
			const c = parUid.get(uid);
			if (!c) { avert.push('« ' + nomObj + ' » : ' + uid + ' absent du chunk chna, ignoré'); return; }
			if (c.track > info.channels) { avert.push('« ' + nomObj + ' » : piste ' + c.track + ' au-delà des ' + info.channels + ' voies du fichier, ignorée'); return; }
			const acId = canalDeUid(uid, c);
			const acEl = canaux.get(acId);
			const type = typeCanal(acId, acEl);
			if (type !== 'Objects' && type !== 'DirectSpeakers') {
				ignores[type || 'inconnu'] = (ignores[type || 'inconnu'] || 0) + 1;
				return;
			}
			let blocs = acEl ? enfants(acEl, 'audioBlockFormat').map(b => lireBloc(b, type, avert)) : [];
			if (!acEl && type === 'DirectSpeakers') {
				const cc = CANAUX_COMMUNS[acId.slice(-4).toLowerCase()];
				if (cc) blocs = [{ r: null, d: null, pos: polaireVersKs(cc[0], cc[1], 1), gain: 1, saut: false, interp: 0, lfe: !!cc[2], etendue: false }];
			}
			blocs = blocs.filter(b => b.pos);
			if (!blocs.length) { sansPos.push(nomObj); blocs = [{ r: null, d: null, pos: { x: 0, y: 0, z: 0 }, gain: 1, saut: false, interp: 0, lfe: false }]; }
			blocs.sort((a, b) => (a.r || 0) - (b.r || 0));
			if (blocs.some(b => b.etendue)) etendues.add(nomObj);
			const lfe = blocs.some(b => b.lfe) || (acEl && /LFE|LowFrequency/i.test(acEl.attrs.audioChannelFormatName || ''));
			const tr = trajectoire(blocs, duree);
			// Gain des blocs : constant → gain de l'objet ; variable → spD (0..1, multiplie le signal)
			const gmax = Math.max(...tr.gains);
			const constant = tr.gains.every(g => Math.abs(g - tr.gains[0]) < 1e-6);
			const spD = constant ? tr.spT.map(() => 1) : tr.gains.map(g => gmax > 0 ? Math.round(g / gmax * 1e4) / 1e4 : 0);
			const cc = CANAUX_COMMUNS[acId.slice(-4).toLowerCase()];
			const nomCanal = (acEl && acEl.attrs.audioChannelFormatName) ||
				(type === 'DirectSpeakers' && cc ? (cc[2] ? 'LFE' : (cc[1] >= 60 ? 'T' : cc[1] > 0 ? 'U' : cc[1] < 0 ? 'B' : 'M') +
					(cc[0] < 0 ? '-' : '+') + String(Math.round(Math.abs(cc[0]))).padStart(3, '0')) : acId);
			voies.push({
				nom: refs.length > 1 ? nomObj + ' — ' + nomCanal : nomObj, nomObjet: nomObj, objet: o.attrs.audioObjectID || nomObj,
				canal: c.track - 1, piste: c.track, debut, duree, type, lfe: !!lfe,
				spat: { spT: tr.spT, spX: tr.spX, spY: tr.spY, spZ: tr.spZ, spD },
				gain: gainObj * (constant ? tr.gains[0] : gmax), mute: !!mute
			});
		});
	}
	for (const t in ignores) avert.push(ignores[t] + ' canal(aux) ' + t + ' ignoré(s) : seuls les types Objects et DirectSpeakers ont une position');
	if (sansPos.length) avert.push('Sans position, placé(s) au centre : ' + [...new Set(sansPos)].join(', '));
	if (etendues.size) avert.push('Étendue (width/height/depth/diffuse/divergence) non reproduite : ' + [...etendues].join(', '));
	const lfes = voies.filter(v => v.lfe);
	if (lfes.length) avert.push('Canal LFE importé comme un objet ordinaire : ' + lfes.map(v => v.nom).join(', '));
	return { titre, voies, avert };
}

// Deux canaux consécutifs d'un même objet ADM, de même trajectoire et de même gain → un objet stéréo
// (cas des exports ADM de KandiskyScore) ; sinon un objet mono par canal.
function grouperVoies(voies) {
	const memes = (a, b) => a.objet === b.objet && a.debut === b.debut && a.duree === b.duree && a.gain === b.gain &&
		a.mute === b.mute && JSON.stringify(a.spat) === JSON.stringify(b.spat);
	const out = [];
	for (let i = 0; i < voies.length; i++) {
		const v = voies[i], w = voies[i + 1];
		if (w && memes(v, w)) { out.push({ ...v, nom: v.nomObjet, canaux: [v.canal, w.canal] }); i++; }
		else out.push({ ...v, canaux: [v.canal] });
	}
	return out;
}

// ── Extraction : une seule lecture des données pour tous les objets ──
// objets : [{ canaux: [indices], debut, duree, dest }] ; écrit des WAV flottants 32 bits à en-tête
// simple de 44 octets (format 3), que tout KandiskyScore lit. Retourne le nombre de trames écrites par objet.
async function extraireVoiesAdm(filePath, info, objets, progression) {
	const sr = info.sampleRate, ba = info.blockAlign, oct = info.bits / 8;
	const lire = info.format === 3
		? (oct === 8 ? (b, o) => b.readDoubleLE(o) : (b, o) => b.readFloatLE(o))
		: oct === 1 ? (b, o) => (b[o] - 128) / 128
		: oct === 2 ? (b, o) => b.readInt16LE(o) / 32768
		: oct === 3 ? (b, o) => b.readIntLE(o, 3) / 8388608
		: (b, o) => b.readInt32LE(o) / 2147483648;
	const entete = (nbCan, octets) => {
		const h = Buffer.alloc(44);
		h.write('RIFF', 0); h.writeUInt32LE(36 + octets, 4); h.write('WAVE', 8);
		h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(3, 20); h.writeUInt16LE(nbCan, 22);
		h.writeUInt32LE(sr, 24); h.writeUInt32LE(sr * nbCan * 4, 28); h.writeUInt16LE(nbCan * 4, 32); h.writeUInt16LE(32, 34);
		h.write('data', 36); h.writeUInt32LE(octets, 40);
		return h;
	};
	const sorties = objets.map(o => {
		const t0 = Math.max(0, Math.min(info.frames, Math.round(o.debut * sr)));
		const t1 = Math.max(t0, Math.min(info.frames, t0 + Math.round(o.duree * sr)));
		const fd = fs.openSync(o.dest, 'w');
		fs.writeSync(fd, entete(o.canaux.length, 0), 0, 44, 0);
		return { o, fd, t0, t1, trames: 0, pos: 44 };
	});
	const fd = fs.openSync(filePath, 'r');
	try {
		if (!sorties.length) return [];
		const debut = Math.min(...sorties.map(s => s.t0)), fin = Math.max(...sorties.map(s => s.t1));
		const BLOC = 32768;
		const buf = Buffer.alloc(BLOC * ba);
		for (let f = debut; f < fin; f += BLOC) {
			const n = Math.min(BLOC, fin - f);
			const lu = Math.floor(fs.readSync(fd, buf, 0, n * ba, info.dataOffset + f * ba) / ba);
			if (lu <= 0) break;
			for (const s of sorties) {
				const a = Math.max(s.t0, f), b = Math.min(s.t1, f + lu);
				if (b <= a) continue;
				const nc = s.o.canaux.length;
				const out = Buffer.alloc((b - a) * nc * 4);
				for (let t = a, p = 0; t < b; t++) {
					const base = (t - f) * ba;
					for (const c of s.o.canaux) { out.writeFloatLE(lire(buf, base + c * oct), p); p += 4; }
				}
				fs.writeSync(s.fd, out, 0, out.length, s.pos);   // position explicite : l'en-tête a été écrit avec pwrite
				s.pos += out.length;
				s.trames += b - a;
			}
			if (progression) progression((f + lu - debut) / (fin - debut));
			await new Promise(r => setImmediate(r));   // laisse vivre la fenêtre
		}
	} finally {
		fs.closeSync(fd);
		for (const s of sorties) {
			try { fs.writeSync(s.fd, entete(s.o.canaux.length, s.trames * s.o.canaux.length * 4), 0, 44, 0); } catch (_) {}
			try { fs.closeSync(s.fd); } catch (_) {}
		}
	}
	return sorties.map(s => s.trames);
}

module.exports = { lireBw64, analyserAdm, grouperVoies, extraireVoiesAdm, trajectoire, admTemps, polaireVersKs, SENS_HAUTEUR };
