'use strict';
/**
 * The kit's fonts API (get, measure, glyph, setLook) over the Store's own glyph atlases:
 * Inter (SIL OFL 1.1, src/LICENSE-Inter.txt), baked by tools/bake_fonts.py
 * into src/font_regular.js and src/font_semibold.js. The kit's family
 * names map onto them: label and light the regular face, bold, num and gear
 * the semibold one.
 *
 * Per look (store_ui.js LOOKS): the iDrive 8 look draws with Inter, the
 * iDrive 7 look with the Ubuntu font condensed, as the idrive7-apps kit does
 * (Ubuntu Font Licence 1.0, src/LICENSE-Ubuntu-font.txt). A face's atlases
 * load on first use.
 *
 * While the display language has a font of its own (src/i18n.js font()),
 * text with a character the look's font does not have is drawn with it:
 *  - "latin", "greek", "cyrillic", "vietnamese": Inter with those letters,
 *    in the regular and semibold faces as above (tools/bake_inter.py);
 *  - "chinese", "chinese-tc", "japanese", "korean": Noto Sans SC, TC, JP
 *    and KR (SIL OFL 1.1, src/LICENSE-NotoSans*.txt), every family alike
 *    (tools/bake_cjk.py).
 * They are the Store fonts tool's fonts/<name>.json (src/i18n.js
 * languageFonts: mgu-store-fonts on the data partition), outside the app's
 * bundle. Each is loaded when first used, and let go when another language
 * is in use. Without that tool the drawn screens are in English (i18n.js).
 *
 * Text that neither the look's font nor the language's draws whole (a
 * Slovak network's name while the display is in English or Russian) is
 * drawn with the Inter language font (OTHER) that has all its letters,
 * else the one that lacks the fewest. Those in use are kept, beside the
 * language's, until the language changes.
 */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const i18n = require('./i18n.js');

const FACES = {
    id8: { regular: () => require('./font_regular.js'), semibold: () => require('./font_semibold.js') },
    id7: { regular: () => require('./font_id7_regular.js'), semibold: () => require('./font_id7_semibold.js') }
};
const FAMILY = { label: 'regular', light: 'regular', bold: 'semibold', num: 'semibold', gear: 'semibold' };
const OWN = ['latin', 'greek', 'cyrillic', 'vietnamese', 'chinese', 'chinese-tc', 'japanese', 'korean'];
// Drawn with the plain character when an atlas lacks them: ‘ ’ “ ” and the no-break space.
const PLAIN = { 0x2018: 0x27, 0x2019: 0x27, 0x201c: 0x22, 0x201d: 0x22, 0xa0: 0x20 };
const families = Object.create(null);   // look faces, by look-face key
let owned = null;                       // the language font in use: its name and atlases ({ all } or by face)
const OTHER = i18n.languageFonts ? ['latin', 'cyrillic', 'greek', 'vietnamese'] : [];
let others = Object.create(null);       // the OTHER fonts in use: name -> atlases ({ all } or by face)
let othersLang = null;                  // the display language's font (i18n.font()) they are in use with
const letters = Object.create(null);    // an OTHER font's name -> its characters (a Set)
let look = 'id8';

/** The look whose faces get() picks from: 'id7' or 'id8' (any other: 'id8'). */
function setLook(l) {
    look = FACES[l] ? l : 'id8';
}

/* An atlas; its pixels inflated when first asked for, until let go. key is stable across runs and
 * apps (the daemon shares atlases by id): the baked key, else the look-face (or language) and size. */
function atlas(s, keyBase) {
    const f = { size: s.size, ascent: s.ascent, descent: s.descent, atlasW: s.atlasW, atlasH: s.atlasH,
        glyphs: s.glyphs, key: s.key || `${keyBase}@${s.size}`, _alpha: s.alpha, _pixels: null };
    Object.defineProperty(f, 'alpha', {
        get() { return this._pixels || (this._pixels = zlib.inflateSync(Buffer.from(this._alpha, 'base64'))); }
    });
    f.packed = function () { return this._pixels ? null : Buffer.from(this._alpha, 'base64'); };
    return f;
}

function family(name) {
    const face = FAMILY[name] || 'regular';
    const key = look === 'id8' ? face : `${look}-${face}`;
    if (!families[key]) {
        families[key] = FACES[look][face]().sizes.map((s) => atlas(s, key));
    }
    return families[key];
}

/* The language fonts' folder: the Store fonts tool's, resolved once per font so an update of the tool
 * cannot mix one version's glyph metadata with another's (i18n.js languageFonts). */
function fontDir() {
    return fs.realpathSync(i18n.languageFonts);
}

/* A language font's atlases (fonts/<name>.json): every face's, or "all"
 * for a font with one set. Read as data, so nothing of it stays once its
 * atlases are let go. */
function load(name) {
    const m = JSON.parse(fs.readFileSync(path.join(fontDir(), `${name}.json`), 'utf8'));
    if (m.sizes) {
        return { all: m.sizes.map((s) => atlas(s, name)) };
    }
    const faces = {};
    Object.keys(m.faces).forEach((face) => { faces[face] = m.faces[face].sizes.map((s) => atlas(s, `${name}-${face}`)); });
    return faces;
}

function dropFaces(faces) {
    require('./kit_record.js').dropAtlases([].concat(...Object.keys(faces).map((k) => faces[k])));
}

/* The atlases of the display language's own font for the family when
 * wanted, else null. One no longer the language's is let go whole, and so
 * are the OTHER fonts in use with it. */
function ownSizes(wanted, fam) {
    const name = i18n.font();
    if (owned && owned.name !== name) {
        dropFaces(owned.faces);
        owned = null;
    }
    if (othersLang !== name) {
        Object.keys(others).forEach((n) => dropFaces(others[n]));
        others = Object.create(null);
        othersLang = name;
    }
    if (!wanted || !i18n.languageFonts || OWN.indexOf(name) < 0) {
        return null;
    }
    owned = owned || { name, faces: load(name) };
    return owned.faces.all || owned.faces[FAMILY[fam] || 'regular'];
}

/* Smallest baked size >= requested (downscaling looks better), else largest. */
function pick(fam, size) {
    let best = null;
    for (const f of fam) {
        if (f.size >= size && (!best || f.size < best.size)) {
            best = f;
        }
    }
    return best || fam.reduce((a, f) => (f.size > a.size ? f : a));
}

function has(f, s) {
    for (const ch of s) {
        if (!f.glyphs[ch.codePointAt(0)]) {
            return false;
        }
    }
    return true;
}

/* How many characters of s glyphs (an atlas's, or a Set) has neither for itself nor as a plain stand-in. */
function lacks(glyphs, s) {
    const is = glyphs instanceof Set ? (c) => glyphs.has(c) : (c) => !!glyphs[c];
    let n = 0;
    for (const ch of s) {
        const c = ch.codePointAt(0);
        if (!is(c) && !(PLAIN[c] !== undefined && is(PLAIN[c]))) {
            n++;
        }
    }
    return n;
}

/* An OTHER font's characters, read once (every size and face of one has the same, tools/bake_inter.py). */
function lettersOf(n) {
    if (!letters[n]) {
        const m = JSON.parse(fs.readFileSync(path.join(fontDir(), `${n}.json`), 'utf8'));
        letters[n] = new Set(Object.keys((m.sizes || m.faces.regular.sizes)[0].glyphs).map(Number));
    }
    return letters[n];
}

/* The atlases of the OTHER font that draws the most of s for the family, when it draws more than missing
 * characters already go without (else null); kept until the language changes. */
function otherSizes(s, missing, fam) {
    const lang = i18n.font();
    let best = null;
    for (const n of OTHER) {
        if (n === lang) continue;
        const k = lacks(lettersOf(n), s);
        if (k < missing) {
            best = n;
            missing = k;
            if (!k) break;
        }
    }
    if (!best) {
        return null;
    }
    others[best] = others[best] || load(best);
    return others[best].all || others[best][FAMILY[fam] || 'regular'];
}

/** The atlas for text at size: the look's font; for text it can't draw, while
 * the language has a font of its own, that font's atlases with all of its
 * characters; else the OTHER font's that draws the most of it; else the
 * sizes of the language font's largest set, or the look's font. */
function get(name, size, text) {
    const fam = family(name);
    const s = text === undefined || text === null ? '' : String(text);
    const wanted = s !== '' && !has(fam[0], s);
    const sizes = ownSizes(wanted, name);
    let most = null;
    if (sizes) {
        const whole = sizes.filter((f) => has(f, s));
        if (whole.length) {
            return pick(whole, size);
        }
        const count = (f) => Object.keys(f.glyphs).length;
        const top = Math.max(...sizes.map(count));
        most = sizes.filter((f) => count(f) === top);
    }
    if (wanted) {
        const other = otherSizes(s, lacks((most || fam)[0].glyphs, s), name);
        if (other) {
            return pick(other, size);
        }
    }
    return pick(most || fam, size);
}

/** The glyph that draws the character ch in atlas f: its own, its plain
 * stand-in (PLAIN), else "?". */
function glyph(f, ch) {
    const c = ch.codePointAt(0);
    return f.glyphs[c] || f.glyphs[PLAIN[c]] || f.glyphs[63];
}

function measure(f, s) {
    let w = 0;
    for (const ch of s) {
        const g = glyph(f, ch);
        if (g) {
            w += g[6];
        }
    }
    return w;
}

module.exports = { get, measure, glyph, setLook };
