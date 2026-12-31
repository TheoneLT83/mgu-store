'use strict';
/*
 * The store's widgets (App Manager 2) for renderer screens: app icons, app grid, lists with pictures, chips, side
 * menu, buttons, on-screen keyboard, sheet. Every icon here is drawn by the renderer - kit/vicons.js vector icons or
 * pictures an app hands over (ScreenApp.setImage -> 'key:<name>') - never the HMI's glyph icons, which differ between
 * iDrive 7 and 8 (widgets.js icon()). Same signature as widgets.js: (cv, t, b, o).
 * Taps reach the app as ScreenApp 'change' events: o.tap = { id, part, n } / o.key = { text, n }, n counting up so a
 * second tap on the same thing is a change too.
 */
const { withAlpha, mix } = require('./kit_canvas.js');
const { vicon } = require('./kit_vicons.js');
const W = require('./am_widgets.js');
const { t: tr } = require('./i18n.js');

const GREEN = '#35d07f', BLUE = '#3d9bff', AMBER = '#ffb020';
const C = (t, c, d) => (c ? t[c] || c : d);
const mid = (cv, s, x, cy, size, c, opts) => cv.text(String(s), x, cy + size * 0.36, size, c, opts);
const lines = (s) => String(s || '').split('\n').map((l) => l.split(',').map((x) => x.trim())).filter((l) => l[0]);
const pair = (s, d) => { const p = String(s || '').split(',').map((x) => x.trim()).filter(Boolean); return p.length >= 2 ? p : d; };
const tapped = (o, id, part) => { o.tapN = (o.tapN || 0) + 1; o.tap = { id, part, n: o.tapN }; };
const BADGE = { installed: [GREEN, 'check'], update: [BLUE, 'arrowDown'], queued: [AMBER, 'clock'] };

/**
 * App icon in the s x s square at (x, y): the picture a.icon names, else a gradient (a.colors) with the vector glyph
 * a.vicon, else the title's first letter. Apps: rounded square; system services (a.kind 'service' or a service kind):
 * round. a.badge: installed | update | queued; a.progress 0..1: a ring (downloading). bg: the colour behind the badge.
 */
function appIcon(cv, t, a, x, y, s, bg) {
    const cx = x + s / 2, cy = y + s / 2, round = a.kind && a.kind !== 'app', c = pair(a.colors, ['#3a4352', '#232a35']);
    const img = a.icon ? W.picture(a.icon) : null;
    const line = round && !img && W.id7(t);
    if (img) cv.image(img, x, y, s, s, round ? s / 2 : s * 0.24);
    else if (line) {
        const lc = mix(c[0], '#ffffff', 0.25);
        cv.roundRect(x, y, s, s, s * 0.22, withAlpha(c[0], 0.12));
        cv.strokeRoundRect(x, y, s, s, s * 0.22, 1, withAlpha(c[0], 0.4));
        const g = s * 0.56;
        if (!(a.vicon && vicon(cv, a.vicon, cx - g / 2, cy - g / 2, g, lc))) {
            cv.text(String(a.letter || a.title || '?').trim().charAt(0).toUpperCase() || '?', cx, cy + s * 0.18, Math.round(s * 0.5), lc, { align: 'center', font: 'bold' });
        }
    } else if (round) {
        cv.circle(cx, cy, s / 2, c[1]); cv.circle(cx, cy, s / 2 - s * 0.06, c[0]); cv.circle(cx, cy, s / 2 - s * 0.12, withAlpha(c[1], 0.55));
    } else {
        cv.card(x, y, s, s, s * 0.24, [[0, c[0]], [1, c[1]]]);
        cv.card(x, y, s, s * 0.5, s * 0.24, [[0, withAlpha('#ffffff', 0.18)], [1, withAlpha('#ffffff', 0)]]);
    }
    if (!img && !line) {
        const g = s * 0.56;
        if (!(a.vicon && vicon(cv, a.vicon, cx - g / 2, cy - g / 2, g, '#ffffff'))) {
            const letter = String(a.letter || a.title || '?').trim()[0] || '?';
            cv.text(letter.toUpperCase(), cx, cy + s * 0.18, Math.round(s * 0.5), '#ffffff', { align: 'center', font: 'bold' });
        }
    }
    if (typeof a.progress === 'number' && a.progress >= 0) {
        const r0 = s / 2 + s * 0.06, r1 = s / 2 + s * 0.1;
        cv.arc(cx, cy, r0, r1, 0, 360, withAlpha('#ffffff', 0.15));
        if (a.progress > 0) cv.arc(cx, cy, r0, r1, 0, 360 * Math.min(1, a.progress), BLUE);
    }
    const bd = BADGE[a.badge];
    if (bd) {
        const br = s * 0.17, bx = x + s - br * 0.6, by = y + br * 0.6, gs = br * 1.3;
        cv.circle(bx, by, br + Math.max(2, s * 0.03), bg || t.bg);
        cv.circle(bx, by, br, bd[0]);
        vicon(cv, bd[1], bx - gs / 2, by - gs / 2, gs, '#ffffff');
    }
}

/** Pill with optional dot; returns its width. x = right edge when right. */
function chip(cv, text, x, y, h, c, dot, right, limit) {
    const d = h * 0.16, padding = h * 0.9 + (dot ? d * 3 : 0);
    const size = Math.round(h * 0.44);
    const s = limit ? W.shrink(cv, text, limit - padding, size, 'label', 0.5) : size;
    const w = cv.textWidth(text, s) + padding, x0 = right ? x - w : x;
    cv.roundRect(x0, y, w, h, h / 2, withAlpha(c, 0.14));
    cv.strokeRoundRect(x0, y, w, h, h / 2, 2, withAlpha(c, 0.55));
    let tx = x0 + h * 0.45;
    if (dot) { cv.circle(tx + d, y + h / 2, d, c); tx += d * 3; }
    cv.text(text, tx, y + h / 2 + s * 0.36, s, c);
    return w;
}
const chipItems = (items) => (Array.isArray(items) ? items
    : String(items || '').split(';').map((s) => s.split('|').map((x) => x.trim())).filter((p) => p[0])
        .map((p) => ({ text: p[0], color: p[1], dot: p[2] === 'dot' })));

/** A badge in the iDrive 7 look, as the kit draws them (gauges.js badgeRow): a tinted box, bold capitals. Its width. */
function chip7(cv, text, x, y, h, c, dot, right) {
    const s = Math.round(W.big(h * 0.42)), label = W.up(text), opt = { align: 'center', font: 'bold', spacing: W.sp(1.5) };
    const d = dot ? h * 0.5 : 0, w = Math.max(h * 2.5, cv.textWidth(label, s, opt) + h + d), x0 = right ? x - w : x;
    cv.roundRect(x0, y, w, h, dot ? h / 2 : h * 0.3, withAlpha(c, 0.18));
    if (dot) { cv.circle(x0 + h * 0.55, y + h / 2, h * 0.16, withAlpha(c, 0.35)); cv.circle(x0 + h * 0.55, y + h / 2, h * 0.1, c); }
    cv.text(label, x0 + d + (w - d) / 2, y + h / 2 + s * 0.36, s, c, opt);
    return w;
}

/** Where chips() puts each chip: [{ x, w, it }] (the frame's press targets for chips with an act). */
function chipBoxes(cv, b, o, id7) {
    const items = chipItems(o.items), gap = b.h * 0.25, h = b.h;
    const width = (it) => (id7 ? Math.max(h * 2.5, cv.textWidth(W.up(it.text), Math.round(W.big(h * 0.42)), { font: 'bold', spacing: W.sp(1.5) }) + h)
        : cv.textWidth(it.text, Math.round(h * 0.44)) + h * 0.9 + (it.dot ? h * 0.16 * 3 : 0)) + (id7 && it.dot ? h * 0.5 : 0);
    const out = [];
    let x = o.align === 'right' ? b.x + b.w : b.x;
    if (o.align === 'right') {
        for (let i = items.length - 1; i >= 0; i--) { const w = width(items[i]); x -= w; out.unshift({ x, w, it: items[i] }); x -= gap; }
    } else items.forEach((it) => { const w = width(it); out.push({ x, w, it }); x += w + gap; });
    return out;
}
function chips(cv, t, b, o) {
    const items = chipItems(o.items), gap = b.h * 0.25;
    if (W.id7(t) && o.align === 'right') {
        let x = b.x + b.w;
        for (let i = items.length - 1; i >= 0; i--) x -= chip7(cv, items[i].text, x, b.y, b.h, C(t, items[i].color, t.text), items[i].dot, true) + gap;
        return;
    }
    if (W.id7(t)) {
        let x = b.x;
        for (const it of items) x += chip7(cv, it.text, x, b.y, b.h, C(t, it.color, t.text), it.dot) + gap;
        return;
    }
    if (o.align === 'right') {
        let x = b.x + b.w;
        for (let i = items.length - 1; i >= 0; i--) x -= chip(cv, items[i].text, x, b.y, b.h, C(t, items[i].color, t.text), items[i].dot, true, o.fit && b.w) + gap;
    } else {
        let x = b.x;
        for (const it of items) x += chip(cv, it.text, x, b.y, b.h, C(t, it.color, t.text), it.dot) + gap;
    }
}

function appIconEl(cv, t, b, o) {
    const s = Math.min(b.w, b.h);
    appIcon(cv, t, o, b.x + (b.w - s) / 2, b.y + (b.h - s) / 2, s);
}

// ---- app grid: tiles in rows, scrolled by the pixel (o.top: rows scrolled, fractional) -------------------------
const gridItems = (o) => (Array.isArray(o.items) ? o.items
    : lines(o.items).map((l, i) => ({ id: `item${i}`, title: l[0], sub: l[1] || '', vicon: l[2] || '', colors: l[3] ? `${l[3]},${l[4] || l[3]}` : '' })));
function gridView(b, o) {
    const cols = Math.max(1, o.cols | 0 || 5), th = o.tileH || 274, all = gridItems(o), n = Math.ceil(all.length / cols);
    // cards with o.titleH: a part's title over the row its first card starts (item.head), that many px high; the grid
    // then scrolls by the pixel (step 1), else by the row (step th). tops: each row's top under its title, from the first's
    const ht = o.cards && o.titleH > 0 ? o.titleH : 0, step = ht ? 1 : th, tops = [];
    let h = 0;
    for (let r = 0; r < n; r++) {
        if (ht && all[r * cols].head) h += ht;
        tops.push(h);
        h += th;
    }
    const rows = h / step, shown = b.h / step, max = Math.max(0, rows - shown), top = Math.max(0, Math.min(max, +o.top || 0));
    const px = top * step;
    let first = 0, end = 0;
    while (first < n && tops[first] + th <= px) first++;
    end = first;
    while (end < n && tops[end] - (ht && all[end * cols].head ? ht : 0) < px + b.h) end++;
    // y(r): row r's top on screen; at(r): the scroll top that shows row r's cell whole, nearest to now (top when it shows)
    const y = (r) => b.y + tops[r] - px;
    const at = (r) => {
        const t0 = tops[r] - (ht && all[r * cols].head ? ht : 0), t1 = tops[r] + th - b.h;
        return Math.max(0, Math.min(max, (px > t0 ? t0 : px < t1 ? t1 : px) / step));
    };
    return { cols, th, tw: b.w / cols, all, n, rows, shown, max, top, first, end, step, ht, y, at,
        // row(py): the row whose cell (not its title) is at py on screen, -1 none
        row: (py) => { const v = py - b.y + px; let r = 0; while (r + 1 < n && tops[r + 1] <= v) r++; return n && v >= tops[r] && v < tops[r] + th ? r : -1; } };
}
/** The ids of the tiles on screen (the app decodes only their icons). */
function visibleIds(b, o) {
    const g = gridView(b, o);
    return g.all.slice(g.first * g.cols, g.end * g.cols).map((a) => a.id);
}
// a source line too long for its tile keeps its repo name whole and shortens the owner
function fitSource(cv, s, w, size) {
    const i = s.lastIndexOf('/');
    if (i < 0 || cv.textWidth(s, size) <= w) return W.fit(cv, s, w, size);
    const repo = s.slice(i);
    return W.fit(cv, s.slice(0, i), Math.max(0, w - cv.textWidth(repo, size)), size) + repo;
}
// a card's source line (owner/repo · version · size): the version kept beside it while there is room, then the owner shortened
function fitCardSource(cv, s, w, size) {
    const j = s.indexOf(' · '), tail = j < 0 ? '' : s.slice(j);
    if (!tail || s.slice(0, j).indexOf('/') < 0 || cv.textWidth(s, size) <= w) return tail ? W.fit(cv, s, w, size) : fitSource(cv, s, w, size);
    const tw = cv.textWidth(tail, size);
    return tw <= w * 0.5 ? fitSource(cv, s.slice(0, j), w - tw, size) + tail : fitSource(cv, s.slice(0, j), w, size);
}
// (the Store: o.iconK, o.titleSize, o.subSize size a smaller tile's icon and texts; the defaults are the design's.
// Tiles with a source line (item.src, dim, under the title) set the three lines closer. The icon leaves the lines,
// descenders included, above the tile's bottom 8 px, where the focus rings are drawn: store_frame.js.)
/* A state's button on a card: kind get (filled), update (tinted), fix (red edge), ok (green edge, a tick), plain (green
 * words, a tick), busy (a turning ring and its %), wait (amber), warn (amber edge), muted (grey edge). Its width. */
const BTN = { get: [null, 'fill'], update: [BLUE, 'tint'], fix: ['#ff4d4d', 'edge'], ok: [GREEN, 'edge'], plain: [GREEN, 'none'], busy: [BLUE, 'tint'],
    wait: [AMBER, 'tint'], warn: [AMBER, 'edge'], muted: ['#9a9ca2', 'edge'] };
function cardButton(cv, t, it, xr, cy, h, maxW) {
    const [c0, style] = BTN[it.kind] || BTN.muted, c = c0 || t.sel || t.accent, s = Math.round(W.big(h * 0.36)), opt = { font: 'bold', spacing: W.sp(1.4) };
    const icon = it.kind === 'ok' || it.kind === 'plain' ? 'check' : it.kind === 'busy' ? 'spin' : '';
    const is = icon ? Math.round(h * 0.42) : 0;
    let label = W.up(it.text || ''), size = s;
    const room = maxW - h * 0.8 - (is ? is + 8 : 0);
    while (size > 11 && cv.textWidth(label, size, opt) > room) size -= 0.5;
    label = W.fit(cv, label, room, size, 'bold');
    const w = Math.max(h * 2.2, cv.textWidth(label, size, opt) + h * 0.8 + (is ? is + 8 : 0)), x = xr - w, y = cy - h / 2;
    const r = 6;
    if (style === 'fill') {
        cv.roundRect(x, y, w, h, r, t.card || '#16191f');
        cv.card(x, y, w, h, r, [[0, withAlpha(c, 0.25)], [1, withAlpha(c, 0.65)]]);
        cv.strokeRoundRect(x, y, w, h, r, 1, withAlpha(c, 0.95));
    }
    else if (style === 'tint') { cv.roundRect(x, y, w, h, r, withAlpha(c, 0.16)); cv.strokeRoundRect(x, y, w, h, r, 1, withAlpha(c, 0.4)); }
    else if (style === 'edge') cv.strokeRoundRect(x, y, w, h, r, 1, withAlpha(c, 0.55));
    const fg = style === 'fill' ? '#ffffff' : c, tw = cv.textWidth(label, size, opt) + (is ? is + 8 : 0);
    let tx = x + (w - tw) / 2;
    if (icon === 'check') { vicon(cv, 'check', tx, cy - is / 2, is, fg); tx += is + 8; }
    else if (icon === 'spin') {
        const rr = is / 2, a0 = ((Date.now() / 4) % 360);
        cv.arc(tx + rr, cy, rr - 3, rr, 0, 360, withAlpha(fg, 0.25));
        cv.arc(tx + rr, cy, rr - 3, rr, a0, a0 + 110, fg);
        tx += is + 8;
    }
    cv.text(label, tx, cy + size * 0.36, size, fg, opt);
    return w;
}
/* The cards mode (o.cards, the full-screen iDrive 7 look): each a rounded card - its icon, its name, a line under it and a
 * third (item.state, in item.stateColor) where it has one, its state's button on the right (item.btn: { text, kind }); a
 * picked one (item.selected) outlined in the selection colour; one downloading a bar along its bottom. A part's title
 * (item.head, its card count item.count, on the part's first card) over its row, o.titleH px high (gridView); items with
 * blank fill a row. */
/* A card's size in its cell (o.gap px under it; the last column clear of the scroll bar). */
function cardBox(g, o, col) {
    return { w: g.tw - 12 - (col === g.cols - 1 ? 14 : 0), h: g.th - (o.gap == null ? 6 : o.gap) };
}
// a part's title: a mark in the selection colour, the name, its count in a small box; y its band's top, h its height
function partTitle(cv, t, x, y, h, name, count, S) {
    const ts = Math.round(h * 0.7), cy = y + h / 2 - 1, opt = { font: 'bold' };
    cv.roundRect(x, cy - ts * 0.42, 4, ts * 0.84, 2, S);
    cv.text(name, x + 14, cy + ts * 0.36, ts, t.text, opt);
    if (count == null || count === '') return;
    const cs = Math.round(ts * 0.76), c = String(count), bw = Math.max(h * 0.9, cv.textWidth(c, cs, opt) + 16), bx = x + 14 + cv.textWidth(name, ts, opt) + 12;
    cv.roundRect(bx, cy - h * 0.35, bw, h * 0.7, 6, '#222832');
    cv.text(c, bx + bw / 2, cy + cs * 0.36, cs, '#c8ccd2', Object.assign({ align: 'center' }, opt));
}
function cardGrid(cv, t, b, o, g) {
    const ts = o.titleSize || 22, ss = o.subSize || 15, S = t.sel || t.accent;
    cv.clip(b.x, b.y, b.w, b.h);
    g.all.slice(g.first * g.cols, g.end * g.cols).forEach((a, i) => {
        const col = i % g.cols, x = b.x + col * g.tw + 4, y = g.y(g.first + Math.floor(i / g.cols));
        if (a.head && g.ht) partTitle(cv, t, x, y - g.ht, g.ht - 6, String(a.head), a.count, S);
        if (a.blank) return;
        const { w, h } = cardBox(g, o, col), cy0 = y, cy = cy0 + h / 2;
        cv.roundRect(x, cy0, w, h, 8, t.card || '#16191f');
        if (a.selected) W.sweep(cv, x, cy0, w, h, 8, S);
        else cv.strokeRoundRect(x, cy0, w, h, 8, 1, withAlpha('#ffffff', 0.08));
        const s = Math.min(h - 24, 76), p = Math.round(h * 0.14) + 6;
        appIcon(cv, t, Object.assign({}, a, { progress: -1 }), x + p, cy - s / 2, s, t.card || '#16181d');
        const bw = a.btn ? cardButton(cv, t, a.btn, x + w - p, cy, Math.min(52, h * 0.46), Math.max(110, w * 0.36)) : 0;
        const tx = x + p + s + 18, room = x + w - p - bw - (bw ? 14 : 0) - tx;
        // the lines centred on the card: the title's cap height, the source's
        const three = !!a.state, gap = Math.round(ss * 0.45), block = ts * 0.72 + gap + ss * 0.72 + (three ? gap + (ss - 1) * 0.72 : 0);
        const ty = cy - block / 2 + ts * 0.72;
        cv.text(W.fit(cv, String(a.title || ''), room, ts, 'bold'), tx, ty, ts, t.text, { font: 'bold' });
        cv.text(fitCardSource(cv, String(a.src || ''), room, ss), tx, ty + gap + ss * 0.72 + ss * 0.1, ss, t.dim);
        if (three) cv.text(W.fit(cv, String(a.state), room, ss - 1), tx, ty + 2 * (gap + ss * 0.72) + ss * 0.1, ss - 1, C(t, a.stateColor, t.dim));
        if (typeof a.progress === 'number' && a.progress >= 0) {
            cv.roundRect(x + 14, cy0 + h - 5, w - 28, 4, 2, withAlpha('#ffffff', 0.1));
            cv.roundRect(x + 14, cy0 + h - 5, Math.max(4, (w - 28) * Math.min(1, a.progress)), 4, 2, BLUE);
        }
    });
    cv.noclip();
    if (!g.all.length && o.empty) mid(cv, o.empty, b.x + b.w / 2, b.y + b.h / 2, 24, t.dim, { align: 'center' });
}
function appGrid(cv, t, b, o) {
    const g = gridView(b, o), k = g.th / 274;
    if (o.cards) {
        cardGrid(cv, t, b, o, g);
        if (g.max > 0 && o.bar !== false) {
            const h = Math.max(36, b.h * g.shown / g.rows), y = b.y + (b.h - h) * g.top / g.max, bw = 8;
            cv.roundRect(b.x + b.w - bw, b.y, bw, b.h, bw / 2, withAlpha('#ffffff', 0.1));
            cv.roundRect(b.x + b.w - bw, y, bw, h, bw / 2, withAlpha('#ffffff', 0.6));
        }
        return;
    }
    const ts = o.titleSize || 40, ss = o.subSize || 30, rs = Math.round(ss * 0.9), top = 12 * k;
    const src = g.all.some((a) => a.src);
    const gap = src ? [ts * 1.2, rs * 1.25, ss * 1.25] : [ts * 1.45, 0, ss * 1.4];
    // the icon leaves the title and status lines, descenders included, above the tile's bottom 8 px (with or
    // without a source line): a short tile (iDrive 7's Store page) has a smaller icon, not lines over the next row
    const s = Math.floor(Math.min(g.th * (o.iconK || 0.5), g.th - 8 - top - gap[0] - gap[1] - (src ? gap[2] : 0) - ss * (src ? 0.25 : 1.65)));
    cv.clip(b.x, b.y, b.w, b.h);
    g.all.slice(g.first * g.cols, g.end * g.cols).forEach((a, i) => {
        const x = b.x + (i % g.cols) * g.tw, y = g.y(g.first + Math.floor(i / g.cols));
        if (W.id7(t)) {
            // a card under the tile (a little in from its cell, the scroll bar's room on the right)
            const cx0 = x + 6, cw0 = g.tw - 12 - (i % g.cols === g.cols - 1 ? 12 : 0), ch0 = g.th - 10;
            cv.card(cx0, y + 2, cw0, ch0, 14, [[0, '#171a20'], [1, '#101217']]);
            cv.strokeRoundRect(cx0, y + 2, cw0, ch0, 14, 1, withAlpha('#ffffff', 0.07));
            if (typeof a.progress === 'number' && a.progress >= 0) {
                cv.roundRect(cx0 + 14, y + 2, cw0 - 28, 4, 2, withAlpha('#ffffff', 0.12));
                cv.roundRect(cx0 + 14, y + 2, Math.max(4, (cw0 - 28) * Math.min(1, a.progress)), 4, 2, BLUE);
            }
        }
        appIcon(cv, t, a, x + (g.tw - s) / 2, y + top, s);
        const ny = y + top + s + gap[0], sy = ny + gap[1];
        cv.text(W.fit(cv, String(a.title || ''), g.tw - 16, ts, 'bold'), x + g.tw / 2, ny, ts, t.text, { align: 'center', font: 'bold' });
        if (a.src) cv.text(fitSource(cv, String(a.src), g.tw - 16, rs), x + g.tw / 2, sy, rs, t.dim, { align: 'center' });
        if (a.sub && W.id7(t) && C(t, a.subColor, t.dim) !== t.dim) {
            // the state as a chip in its colour, centred under the source
            const ch = Math.round(Math.max(30, ss * 1.45)), label = W.fit(cv, W.up(a.sub), g.tw - 60, Math.round(ch * 0.42), 'bold');
            const cw1 = Math.max(ch * 2.5, cv.textWidth(label, Math.round(ch * 0.42), { font: 'bold', spacing: W.sp(1.5) }) + ch);
            chip7(cv, label, x + (g.tw - cw1) / 2, sy + gap[2] - ss * 0.8 - (ch - ss) / 2, ch, C(t, a.subColor, t.dim));
        } else if (a.sub) cv.text(W.fit(cv, String(a.sub), g.tw - 16, ss), x + g.tw / 2, sy + gap[2], ss, C(t, a.subColor, t.dim), { align: 'center' });
    });
    cv.noclip();
    if (!g.all.length && o.empty) mid(cv, o.empty, b.x + b.w / 2, b.y + b.h / 2, 36, t.dim, { align: 'center' });
    if (o.bar !== false) scrollBar(cv, b, g.shown, g.rows, g.top, g.max); // (o.bar false: none, store_frame.js's drag rows)
}

/* A scroll bar at b's right edge while rows hold more than shown (max, the largest top, above 0): its track, the thumb
 * on it at top. */
function scrollBar(cv, b, shown, rows, top, max) {
    if (!(max > 0)) return;
    const h = Math.max(36, b.h * shown / rows), bw = 8;
    cv.roundRect(b.x + b.w - bw, b.y, bw, b.h, bw / 2, withAlpha('#ffffff', 0.1));
    cv.roundRect(b.x + b.w - bw, b.y + (b.h - h) * top / max, bw, h, bw / 2, withAlpha('#ffffff', 0.6));
}

// ---- list rows with a picture / vector icon and a control on the right ---------------------------------------
const rowItems = (o) => (Array.isArray(o.items) ? o.items
    : lines(o.items).map((l, i) => ({ id: `row${i}`, title: l[0], sub: l[1] || '', right: l[2] || 'chevron', vicon: l[3] || '' })));
function listView(b, o) {
    const rh = o.rowH || 120, all = rowItems(o), n = b.h / rh, max = Math.max(0, all.length - n), top = Math.max(0, Math.min(max, +o.top || 0));
    return { rh, all, n, max, top, first: Math.floor(top), end: Math.min(all.length, Math.ceil(top + n)) };
}
// the right-hand controls of a row ("toggle:on+trash": laid out from the right) -> [{ kind, arg, x, w }]
const RIGHT_W = { chevron: 60, trash: 80, toggle: 150 };
// (the Store: c scales the controls of a smaller row, o.ctlK)
function rightBoxes(b, it, cv, c) {
    let x = b.x + b.w;
    const k = c || 1;
    return String(it.right || '').split('+').filter(Boolean).reverse().map((r) => {
        const kind = r.split(':')[0], arg = r.slice(kind.length + 1);
        const w = (kind === 'chip' ? cv.textWidth(arg, 26 * k) + 54 * k : (RIGHT_W[kind] || 0) * k) + 24 * k;
        x -= w;
        return { kind, arg, x, w };
    });
}
function sourceRow(cv, t, b, it, y, h) {
    const s = Math.round(h * 0.4), x = b.x + s * 0.65, cy = y + h / 2;
    if (it.all) {
        cv.fillRect(x, y + h - 1, b.w - s * 1.3, 1, withAlpha(t.text, 0.22));
    } else if (it.direction) {
        W.chevron(cv, x + s / 2, cy, s * 0.65, it.direction, 4, t.dim);
    } else if (it.checked) {
        cv.roundRect(x, cy - s / 2, s, s, s * 0.2, BLUE);
    } else {
        cv.strokeRoundRect(x, cy - s / 2, s, s, s * 0.2, 2.5, t.dim);
    }
    if (it.checked) vicon(cv, 'check', x, cy - s / 2, s, it.all ? BLUE : '#ffffff');
    const tx = x + s * 1.65, room = b.x + b.w - tx - s * 0.65;
    const size = W.shrink(cv, it.title, room, Math.round(h * 0.36), 'label');
    if (cv.textWidth(it.title, size) <= room) {
        mid(cv, it.title, tx, cy, size, t.text);
    } else {
        // Keep both the owner and the distinguishing suffix of long repository names.
        const first = W.fit(cv, it.title, room, size).slice(0, -1);
        let rest = it.title.slice(first.length);
        if (cv.textWidth(rest, size) > room) {
            const reversed = Array.from(rest).reverse().join('');
            rest = Array.from(W.fit(cv, reversed, room, size)).reverse().join('');
        }
        mid(cv, first, tx, cy - size * 0.62, size, t.text);
        mid(cv, rest, tx, cy + size * 0.62, size, t.text);
    }
}

// (the Store: o.titleSize, o.subSize and o.ctlK size a smaller row's texts and controls; the defaults are the design's)
/* What is loading (o.loading): grey bars where its lines will be, a light passing over them left to right (SHIMMER_MS a
 * pass; the Store draws frames while one shows: store_frame.js moving). bars: [x, y, w, h] each. */
const SHIMMER_MS = 1400;
function shimmer(cv, b, bars) {
    const base = withAlpha('#ffffff', 0.08), hi = withAlpha('#ffffff', 0.2), band = Math.max(160, b.w * 0.3);
    const cx = b.x - band + ((Date.now() % SHIMMER_MS) / SHIMMER_MS) * (b.w + 2 * band);
    for (const [x, y, w, h] of bars) cv.rampRect(x, y, w, h, Math.min(6, h / 2), [base, base, hi, base, base], cx - band, 2 * band);
}
// a list's rows as bars: a title, a line under it, every other one a chip on the right; dividers between them
function listBars(cv, b, rh, q) {
    const bars = [], n = Math.max(1, Math.min(4, Math.floor(b.h / rh) || 1)), k = rh / 108, widths = [0.42, 0.48, 0.36, 0.32];
    for (let i = 0; i < n; i++) {
        const y = b.y + i * rh + rh * 0.24;
        bars.push([b.x + 28 * q, y, (b.w - 56 * q) * widths[i], 26 * k], [b.x + 28 * q, y + 40 * k, 120 * k, 14 * k]);
        if (i < 2) bars.push([b.x + b.w - 28 * q - 130 * k, y - 2 * k, 130 * k, 50 * k]);
        if (i < n - 1) cv.fillRect(b.x, b.y + (i + 1) * rh - 1, b.w, 1, withAlpha('#ffffff', 0.06));
    }
    return bars;
}
function appList(cv, t, b, o) {
    const v = listView(b, o), gap = o.checkboxes ? 0 : Math.round(v.rh * 0.13), q = o.ctlK || 1, ts = o.titleSize || 40, ss = o.subSize || 30;
    cv.clip(b.x, b.y, b.w, b.h);
    v.all.slice(v.first, v.end).forEach((it, k) => {
        const y = b.y + (v.first + k - v.top) * v.rh, h = v.rh - gap, s = Math.round(h * 0.73);
        if (o.checkboxes) return sourceRow(cv, t, b, it, y, h);
        // a line of text (the changelog's notes): no card
        if (it.note) { cv.text(String(it.title || ''), b.x + 28 * q + (it.indent || 0) * q, y + h / 2 + ss * 0.36, ss, C(t, it.color, t.text)); return; }
        if (W.id7(t) && o.boxed) {
            // o.boxed (Settings): each row a card, as in the iDrive 8 look
            const bw = b.w - (v.max > 0 ? 18 : 0);
            cv.card(b.x, y, bw, h, 10, it.active ? [[0, withAlpha(t.sel || t.accent, 0.34)], [1, withAlpha(t.sel || t.accent, 0.12)]]
                : [[0, '#1a1e25'], [1, '#12151a']]);
            cv.strokeRoundRect(b.x, y, bw, h, 10, 1, withAlpha('#ffffff', 0.09));
        } else if (W.id7(t)) {
            if (it.active) W.sweep(cv, b.x, y, b.w - (v.max > 0 ? 14 : 0), h, 6, t.sel || t.accent);
            else if (v.first + k < v.all.length - 1) cv.fillRect(b.x, y + h + gap / 2, b.w - (v.max > 0 ? 14 : 0), 1, withAlpha('#ffffff', 0.08));
            if (typeof it.progress === 'number' && it.progress >= 0) cv.roundRect(b.x + 6, y + h - 4, Math.max(4, (b.w - 12) * Math.min(1, it.progress)), 3, 1.5, BLUE);
        }
        else cv.card(b.x, y, b.w, h, 22 * q, [[0, t.panelTop], [1, t.panelBottom]]);
        let tx = b.x + 28 * q;
        if (it.icon || it.vicon || it.colors || it.letter) {
            if (it.plain && it.vicon) vicon(cv, it.vicon, b.x + 28 * q, y + (h - s) / 2, s, C(t, it.iconColor, t.text));
            else appIcon(cv, t, it, b.x + 22 * q, y + (h - s) / 2, s, t.panelTop);
            tx = b.x + 22 * q + s + 32 * q;
        }
        const boxes = rightBoxes(b, it, cv, q), room = (boxes.length ? boxes[boxes.length - 1].x : b.x + b.w) - tx - 8;
        cv.text(W.fit(cv, String(it.title || ''), room, ts, 'bold'), tx, it.sub ? y + h * 0.47 : y + h / 2 + ts * 0.36, ts, t.text, { font: 'bold' });
        if (it.sub) cv.text(W.fit(cv, String(it.sub), room, ss), tx, y + h * 0.83, ss, C(t, it.subColor, t.dim));
        const cy = y + h / 2;
        for (const rb of boxes) {
            const re = rb.x + rb.w - 24 * q;                // the control's right edge
            if (rb.kind === 'chevron') W.chevron(cv, re - 28 * q, cy, 22 * q, 'right', 4 * q, t.dim);
            else if (rb.kind === 'trash') vicon(cv, 'trash', re - 66 * q, cy - 30 * q, 60 * q, t.dim);
            else if (rb.kind === 'toggle') {
                const on = rb.arg === 'on', tw = 150 * q, th = 76 * q, tx0 = re - tw;
                cv.roundRect(tx0, cy - th / 2, tw, th, th / 2, on ? GREEN : '#3a4352');
                cv.circle(on ? tx0 + tw - th / 2 : tx0 + th / 2, cy, th / 2 - 8 * q, '#ffffff');
            } else if (rb.kind === 'chip') (W.id7(t) ? chip7 : chip)(cv, rb.arg, re, cy - 30 * q, 60 * q, C(t, it.chipColor, BLUE), it.chipDot, true);
        }
    });
    cv.noclip();
    if (!v.all.length && o.loading) shimmer(cv, b, listBars(cv, b, v.rh, q));
    else if (!v.all.length && o.empty) mid(cv, o.empty, b.x + b.w / 2, b.y + b.h / 2, 36, t.dim, { align: 'center' });
    // o.scrollbar: while it holds more rows than show, a thin bar at its right edge says where the rows shown are
    if ((o.scrollbar || o.checkboxes || W.id7(t)) && v.max > 0 && o.bar !== false) {
        const bw = Math.max(4, Math.round(6 * (o.ctlK || 1))), bx = b.x + b.w - bw, th = Math.max(bw * 4, b.h * v.n / v.all.length);
        cv.roundRect(bx, b.y, bw, b.h, bw / 2, withAlpha('#ffffff', 0.12));
        cv.roundRect(bx, b.y + (b.h - th) * (v.top / v.max), bw, th, bw / 2, withAlpha('#ffffff', 0.55));
    }
}

// ---- side menu with vector icons and count badges ------------------------------------------------------------
const navItems = (o) => (Array.isArray(o.items) ? o.items
    : lines(o.items).map((l, i) => ({ id: l[0].toLowerCase(), label: l[0], vicon: l[1] || '', badge: l[2] || '' })));
// (the Store: o.labelSize for a narrower menu; the default is the design's)
/* The menu as the iDrive 7 look has it: along the bottom, the kit's button bar (gauges.js menuBar): names in capitals,
 * the selected one lit with a line of the selection colour, thin separators; a count after a name. */
/* The pages as header tabs in the HMI's title strip (full screen, iDrive 7 look): the idrive7-apps' header (kit
 * gauges.js header) - names in capitals, the page lit with a red line along the bottom. */
function headNav(cv, t, b, o) {
    const items = navItems(o), n = Math.max(1, items.length), iw = b.w / n, S = t.sel || t.accent, size = W.big(o.labelSize || 20) * 1.08;
    const opt = { align: 'center', font: 'bold', spacing: W.sp(2) };
    items.forEach((it, i) => {
        const x = b.x + i * iw, on = i === (o.sel | 0), label = W.up(it.label);
        const badge = it.badge && String(it.badge) !== '0' ? String(it.badge) : '';
        const lw = cv.textWidth(label, size, opt), bw = badge ? size * 1.3 : 0, lx = x + iw / 2 - (badge ? (bw + 10) / 2 : 0);
        if (on) {
            W.litUp(cv, x + 1, b.y + 6, iw - 2, b.h - 8, S, 0, 0.3);
            W.halo(cv, lx - 18, b.y + b.h - 16, 36, 4, 2, S, 0.5, 8);
            cv.roundRect(lx - 18, b.y + b.h - 16, 36, 4, 2, S);
        }
        cv.text(label, lx, b.y + b.h / 2 + 7, size, on ? '#ffffff' : t.dim, opt);
        if (badge) {
            const bx = lx + lw / 2 + 10 + bw / 2, cy = b.y + b.h / 2;
            cv.roundRect(bx - bw / 2, cy - size * 0.65, bw, size * 1.3, size * 0.65, S);
            cv.text(badge, bx, cy + size * 0.3, Math.round(size * 0.82), '#ffffff', { align: 'center', font: 'bold' });
        }
        if (i < n - 1) cv.fillRect(x + iw, b.y + b.h * 0.28, 1, b.h * 0.44, withAlpha('#ffffff', 0.14));
    });
}

function bottomNav(cv, t, b, o) {
    if (o.head) return headNav(cv, t, b, o);
    const items = navItems(o), n = Math.max(1, items.length), iw = b.w / n, S = t.sel || t.accent, size = o.labelSize || 22;
    cv.fillRect(b.x, b.y, b.w, b.h, t.bg);
    cv.gradientRect(b.x, b.y, b.w, b.h, [[0, withAlpha('#ffffff', 0.09)], [1, withAlpha('#ffffff', 0.03)]]);
    cv.fillRect(b.x, b.y, b.w, 2, withAlpha('#ffffff', 0.2));
    items.forEach((it, i) => {
        const x = b.x + i * iw, on = i === (o.sel | 0), label = W.up(it.label), opt = { align: 'center', font: 'bold', spacing: W.sp(2) };
        if (on) {
            cv.gradientRect(x, b.y, iw, b.h, [[0, withAlpha(S, 0.08)], [1, withAlpha(S, 0.4)]]);
            cv.fillRect(x, b.y + b.h - 4, iw, 4, S);
        }
        const cy = b.y + b.h / 2, badge = it.badge && String(it.badge) !== '0' ? String(it.badge) : '';
        const lw = cv.textWidth(label, size, opt), bw = badge ? size * 1.5 : 0, lx = x + iw / 2 - (badge ? (bw + 10) / 2 : 0);
        cv.text(label, lx, cy + size * 0.36, size, on ? t.selText || '#ffffff' : t.dim, opt);
        if (badge) {
            const bx = lx + lw / 2 + 10 + bw / 2;
            cv.roundRect(bx - bw / 2, cy - size * 0.7, bw, size * 1.4, size * 0.28, S);
            cv.text(badge, bx, cy + size * 0.3, Math.round(size * 0.82), '#ffffff', { align: 'center', font: 'bold' });
        }
        if (i < n - 1) cv.fillRect(x + iw, b.y + b.h * 0.25, 1, b.h * 0.5, withAlpha('#ffffff', 0.13));
    });
}

function sideNav(cv, t, b, o) {
    if (b.w > b.h) return bottomNav(cv, t, b, o);
    const items = navItems(o), ih = b.h / Math.max(1, items.length), is = Math.min(68, ih * 0.38), ls = o.labelSize || 34;
    cv.fillRect(b.x, b.y, b.w, b.h, withAlpha(t.panelBottom, 0.85));
    cv.fillRect(b.x + b.w - 1.5, b.y, 1.5, b.h, t.panelEdge);
    items.forEach((it, i) => {
        const y = b.y + i * ih, on = i === (o.sel | 0), c = on ? t.text : t.dim, iy = y + ih * 0.18;
        if (on && W.id7(t)) {           // the iDrive 7 look: a lit square with the red bar
            cv.card(b.x, y + 4, b.w - 1.5, ih - 8, 0, [[0, withAlpha('#ffffff', 0.12)], [1, withAlpha('#ffffff', 0.03)]]);
            cv.fillRect(b.x, y + 4, 6, ih - 8, t.sel);
        } else if (on) {
            cv.card(b.x + 8, y + 8, b.w - 24, ih - 16, 16, [[0, withAlpha('#ffffff', 0.16)], [1, withAlpha('#ffffff', 0.04)]]);
            cv.roundRect(b.x + 8, y + ih * 0.22, 6, ih * 0.56, 3, t.text);
        }
        vicon(cv, it.vicon, b.x + b.w / 2 - is / 2, iy, is, c);
        const ts = W.shrink(cv, String(it.label), b.w - 24, ls, 'label', 0.6);
        cv.text(W.fit(cv, String(it.label), b.w - 24, ts), b.x + b.w / 2, iy + is + ls * 1.47, ts, c, { align: 'center' });
        if (it.badge && String(it.badge) !== '0') {
            const bx = b.x + b.w / 2 + is * 0.97, by = iy + 6;
            cv.circle(bx, by, 30, t.bg); cv.circle(bx, by, 26, W.id7(t) ? t.sel : BLUE);
            cv.text(String(it.badge), bx, by + 12, 32, '#ffffff', { align: 'center', font: 'bold' });
        }
    });
}

function funnel(cv, t, b, size, count) {
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2, k = size / 24;
    const pt = (x, y) => [cx + (x - 12) * k, cy + (y - 12) * k];
    const a = pt(2.8, 4), c = pt(21.2, 4), d = pt(14, 12.5), e = pt(14, 19), f = pt(10, 21), g = pt(10, 12.5);
    cv.polyline([a, c, d, e, f, g, a], 2 * k, count ? BLUE : t.dim);
    if (!count) return;
    cv.quad([a, c, d, g], BLUE);
    cv.quad([g, d, e, f], BLUE);
    const x = cx + size * 0.46, y = cy - size * 0.36, r = size * 0.32;
    cv.circle(x, y, r + 2, t.bg);
    cv.circle(x, y, r, BLUE);
    const font = W.shrink(cv, String(count), 1.7 * r, Math.round(1.3 * r), 'bold', 0.45);
    mid(cv, count, x, y, font, '#ffffff', { align: 'center', font: 'bold' });
}

// ---- button with a vector icon -------------------------------------------------------------------------------
/* A Settings card (o.style 'setting'): its symbol (o.vicon) on the left, its name (o.text) and state line (o.sub, in
 * o.subColor) beside it, on the right a toggle (o.right 'toggle:on|off'), a count (o.right 'chip:n') and a chevron; the
 * first one (o.hero) larger, lit in the look's colour, its symbol big on the right, its name small over what it is joined
 * to (o.ssid) and its state (o.status). In the iDrive 7 look in the selection colour, else in blue. */
function setting(cv, t, b, o) {
    const id7 = W.id7(t), S = t.sel || t.accent, unit = o.size || 28, cy = b.y + b.h / 2, hero = !!o.hero, off = o.disabled;
    const r = id7 ? 10 : 19, inset = Math.round(unit * 0.95), symbol = Math.round(unit * 1.5);
    if (hero) cv.card(b.x, b.y, b.w, b.h, r, id7 ? [[0, withAlpha(S, 0.34)], [1, withAlpha(S, 0.12)]] : [[0, '#1b4069'], [1, '#102945']]);
    else cv.card(b.x, b.y, b.w, b.h, r, id7 ? [[0, '#1a1e25'], [1, '#12151a']] : [[0, t.panelTop], [1, t.panelBottom]]);
    cv.strokeRoundRect(b.x, b.y, b.w, b.h, r, hero ? 2 : 1, hero ? (id7 ? withAlpha(S, 0.7) : '#335f8a') : id7 ? withAlpha('#ffffff', 0.09) : t.panelEdge);
    const [kind, arg] = String(o.right || '').split(':');
    let re = b.x + b.w - inset;
    if (kind === 'toggle') {
        const tw = Math.round(unit * 2.6), th = Math.round(unit * 1.35), on = arg === 'on';
        cv.roundRect(re - tw, cy - th / 2, tw, th, th / 2, on ? GREEN : '#3a4352');
        cv.circle(on ? re - th / 2 : re - tw + th / 2, cy, th / 2 - 5, '#ffffff');
        re -= tw + 16;
    } else if (!off) {
        W.chevron(cv, re - unit * 0.3, cy, unit * 0.7, 'right', 4, t.dim);
        re -= unit * 1.2;
        if (kind === 'chip' && arg) re -= cardButton(cv, t, { text: arg, kind: 'update' }, re, cy, Math.round(unit * 1.6), unit * 4) + 14;
    }
    const color = off ? withAlpha(t.dim, 0.6) : C(t, o.subColor, t.dim);
    let tx = b.x + inset;
    if (hero) {
        const g = Math.min(b.h * 0.7, b.w * 0.3);
        vicon(cv, o.vicon, re - g, cy - g / 2, g, id7 ? withAlpha('#ffffff', 0.85) : '#80c6ff');
        re -= g + unit;
    } else if (o.vicon) {
        vicon(cv, o.vicon, tx, cy - symbol / 2, symbol, off ? t.dim : C(t, o.iconColor, o.vicon === 'warning' ? AMBER : id7 ? t.text : '#b5cbe4'));
        tx += symbol + Math.round(unit * 0.7);
    }
    const room = re - tx;
    const line = (str, y, size, c, font) => {
        const sz = W.shrink(cv, str, room, size, font, 0.68);
        mid(cv, W.fit(cv, str, room, sz, font), tx, y, sz, c, font ? { font } : undefined);
    };
    if (hero) {
        const big = o.ssid || o.sub;
        line(String(o.text || ''), cy - b.h * 0.29, unit, id7 ? withAlpha('#ffffff', 0.75) : '#c2dfff', 'bold');
        line(String(big || ''), cy + (o.ssid ? 0 : b.h * 0.08), Math.round(unit * 1.38), t.text, 'bold');
        if (o.ssid) line(String(o.status || ''), cy + b.h * 0.29, unit, color);
    } else {
        line(String(o.text || ''), cy - (o.sub ? unit * 0.55 : 0), unit, off ? t.dim : t.text, 'bold');
        if (o.sub) line(String(o.sub), cy + unit * 0.6, o.subSize || Math.round(unit * 0.8), color);
    }
}

function vbutton(cv, t, b, o) {
    if (o.style === 'setting') return setting(cv, t, b, o);
    const c = C(t, o.color, BLUE), s = o.size || Math.round(b.h * 0.34), is = Math.round(b.h * 0.4), r = Math.min(18, b.h / 2);
    if (o.style === 'funnel') return funnel(cv, t, b, s, o.count);
    const off = o.disabled;
    if (o.style === 'round') {                       // an icon on a soft disc (back, close)
        const d = Math.min(b.w, b.h), g = d * 0.55;
        cv.circle(b.x + b.w / 2, b.y + b.h / 2, d / 2, withAlpha(off ? t.dim : c, 0.14));
        vicon(cv, o.vicon, b.x + (b.w - g) / 2, b.y + (b.h - g) / 2, g, off ? t.dim : c);
        return;
    }
    if (W.id7(t)) return vbutton7(cv, t, b, o, c, s, is, off);
    if (o.style === 'primary') cv.card(b.x, b.y, b.w, b.h, r, off ? [[0, '#2a3341'], [1, '#232a35']] : [[0, c], [1, withAlpha(c, 0.78)]]);
    else cv.strokeRoundRect(b.x, b.y, b.w, b.h, r, 3, off ? t.panelEdge : o.style === 'outline' ? withAlpha(t.text, 0.6) : withAlpha(c, 0.6));
    const fg = off ? t.dim : o.style === 'primary' ? '#ffffff' : o.style === 'outline' ? t.text : c;
    const hasIcon = !!o.vicon, room = b.w - 2 * r - (hasIcon ? is + 18 : 0);
    const ts = W.shrink(cv, String(o.text || ''), room, s, 'bold'), text = W.fit(cv, String(o.text || ''), room, ts, 'bold');
    const tw = cv.textWidth(text, ts, { font: 'bold' }) + (hasIcon ? is + 18 : 0), x1 = b.x + (b.w - tw) / 2;
    if (hasIcon) vicon(cv, o.vicon, x1, b.y + (b.h - is) / 2, is, fg);
    cv.text(text, x1 + (hasIcon ? is + 18 : 0), b.y + b.h / 2 + ts * 0.36, ts, fg, { font: 'bold' });
}

/* A button in the iDrive 7 look, as the kits' buttons (gauges.js button): 6 px corners, a light fill and a thin edge,
 * the name as written; primary lit from below in its colour (the selection colour where it has none), with a glow. */
function vbutton7(cv, t, b, o, c, s, is, off) {
    const primary = o.style === 'primary' && !off, S = o.color ? c : t.sel || t.accent, r = Math.min(6, b.h / 2);
    if (primary) {
        W.halo(cv, b.x, b.y, b.w, b.h, r, S, 0.35, 12);
        cv.roundRect(b.x, b.y, b.w, b.h, r, t.bg);
        W.litUp(cv, b.x + 1, b.y + 1, b.w - 2, b.h - 2, S, 0.2, 0.6);
        cv.strokeRoundRect(b.x, b.y, b.w, b.h, r, 1, withAlpha(S, 0.9));
    } else {
        cv.roundRect(b.x, b.y, b.w, b.h, r, withAlpha('#ffffff', 0.09));
        cv.strokeRoundRect(b.x, b.y, b.w, b.h, r, 1, withAlpha('#ffffff', off ? 0.1 : 0.2));
    }
    const fg = off ? withAlpha(t.dim, 0.5) : primary ? '#ffffff' : t.text;
    s = W.big(s);
    const label = W.up(o.text || ''), hasIcon = !!o.vicon, room = b.w - 32;
    // a name too wide for the button: a smaller size
    const sp = W.sp(2);
    const w = () => cv.textWidth(label, s, { font: 'bold', spacing: sp }) + (hasIcon ? is + 16 : 0);
    while (w() > room && s > 14) s -= 1;
    const x1 = b.x + (b.w - w()) / 2;
    if (hasIcon) vicon(cv, o.vicon, x1, b.y + (b.h - is) / 2, is, fg);
    cv.text(label, x1 + (hasIcon ? is + 16 : 0), b.y + b.h / 2 + s * 0.36, s, fg, { font: 'bold', spacing: sp });
}

// ---- on-screen keyboard: URLs and tokens (layout 'url'), or words (layout 'text': a space bar) ----------------
const ROWS = [
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
    ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
    ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ['Delete', 1.3, 'mod']],
    [['Shift', 1.3, 'mod'], 'z', 'x', 'c', 'v', 'b', 'n', 'm', '.', '/'],
    [['https://', 1.6, 'mod'], ['github.com/', 2.1, 'mod'], ['.com', 1.2, 'mod'], ['-', 0.8], ['_', 0.8], [':', 0.8], ['Next', 1.7, 'go']],
];
const TEXT_ROWS = ROWS.slice(0, 3).concat([
    [['Shift', 1.3, 'mod'], 'z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.'],
    [['-', 0.8], ["'", 0.8], ['Space', 5.2, 'mod'], ['?', 0.8], ['!', 0.8], ['Next', 1.7, 'go']],
]);
// o.symbols (word keyboard only): a '#+=' key opens the symbols page (o.sym), 'abc' goes back - all the printable ASCII
// symbols (a Wi-Fi password may hold any), the digits stay on top
const SYM_KEY = '#+=', ABC_KEY = 'abc';
const TEXT_SYM_ROWS = TEXT_ROWS.slice(0, 4).concat([[[SYM_KEY, 1.3, 'mod'], ["'", 0.8], ['Space', 4.7, 'mod'], ['?', 0.8], ['!', 0.8], ['Next', 1.7, 'go']]]);
const SYM_ROWS = [ROWS[0],
    ['!', '@', '#', '$', '%', '^', '&', '*', '(', ')'],
    ['-', '_', '=', '+', '[', ']', '{', '}', '\\', ['Delete', 1.3, 'mod']],
    [';', ':', '"', "'", ',', '.', '/', '<', '>', '?'],
    [[ABC_KEY, 1.3, 'mod'], ['`', 0.8], ['|', 0.8], ['Space', 4.7, 'mod'], ['~', 0.8], ['Next', 1.7, 'go']]];
// the iDrive 7 look's word keyboard with symbols: ten columns, a key's weight the columns it takes, a shorter row centred
const TEXT_ROWS7 = ROWS.slice(0, 2).concat([
    ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
    [['Shift', 1.5, 'mod'], 'z', 'x', 'c', 'v', 'b', 'n', 'm', ['Delete', 1.5, 'mod']],
    [[SYM_KEY, 1.5, 'mod'], ',', ['Space', 4, 'mod'], '.', ['Next', 2.5, 'go']],
]);
const SYM_ROWS7 = SYM_ROWS.slice(0, 2).concat([
    ['-', '_', '=', '+', '[', ']', '{', '}', '\\', '|'],
    [';', ':', '"', "'", '/', '<', '>', '?', ['Delete', 2, 'mod']],
    [[ABC_KEY, 1.5, 'mod'], '`', '~', ',', ['Space', 2, 'mod'], '.', ['Next', 2.5, 'go']],
]);
function keyBoxes7(b, rows) {
    const gap = 10, rh = (b.h - gap * (rows.length - 1)) / rows.length, unit = (b.w - 9 * gap) / 10, out = [];
    rows.forEach((r, ri) => {
        const ks = r.map((k) => (Array.isArray(k) ? k : [k, 1])).map(([text, wt, kind]) => ({ text, kind, w: wt * (unit + gap) - gap }));
        let x = b.x + (b.w - ks.reduce((a, k) => a + k.w + gap, -gap)) / 2;
        ks.forEach((k) => { out.push({ text: k.text, kind: k.kind, x, y: b.y + ri * (rh + gap), w: k.w, h: rh }); x += k.w + gap; });
    });
    return out;
}
/** Every key's box: { text, kind, x, y, w, h } (design px). o.layout 'text': the word keyboard (+ o.symbols, o.sym); id7: in the iDrive 7 look. */
function keyBoxes(b, o, id7) {
    if (id7 && o && o.layout === 'text' && o.symbols) return keyBoxes7(b, o.sym ? SYM_ROWS7 : TEXT_ROWS7);
    const rows = o && o.layout === 'text' ? (o.symbols ? (o.sym ? SYM_ROWS : TEXT_SYM_ROWS) : TEXT_ROWS) : ROWS;
    const gap = 16, rh = (b.h - gap * (rows.length - 1)) / rows.length, out = [];
    rows.forEach((r, ri) => {
        const ks = r.map((k) => (Array.isArray(k) ? k : [k, 1])), tw = ks.reduce((a, k) => a + k[1], 0), unit = (b.w - gap * (ks.length - 1)) / tw;
        let kx = b.x;
        ks.forEach(([text, wt, kind]) => { out.push({ text, kind, x: kx, y: b.y + ri * (rh + gap), w: unit * wt, h: rh }); kx += unit * wt + gap; });
    });
    return out;
}
// the Enter key says o.go (e.g. 'Search') and types that; default 'Next'
const shown = (k, o) => (k.kind === 'go' ? o.go || k.text : o.shift && !k.kind && /^[a-z]$/.test(k.text) ? k.text.toUpperCase() : k.text);
// what a key says: Space, Delete and Shift in the display language (the key itself stays the English name)
const keyLabel = (s) => ({ Space: tr("Space"), Delete: tr("Delete"), Shift: tr("Shift") })[s] || s;
/* The iDrive 7 look's keys, as Engine Config's (idrive7-apps): light that fades to the key's sides over a line of light;
 * Shift (lit while on), Delete and Space drawn; the Enter key in the selection colour once it can be pressed (o.ready). */
const FADE = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => Math.pow(Math.sin(i / 8 * Math.PI), 0.6));
const faded = (c, a) => FADE.map((k) => withAlpha(c, k * a));
function keyboard7(cv, t, b, o) {
    const S = t.sel || t.accent, pale = '#aabedc';
    keyBoxes(b, o, true).forEach((k) => {
        const lit = k.kind === 'go' ? o.ready !== false : k.text === 'Shift' && o.shift, cx = k.x + k.w / 2, cy = k.y + k.h / 2, q = Math.min(1.3, k.h / 62);
        cv.rampRect(k.x, k.y, k.w, k.h, 0, faded(lit ? S : pale, lit ? 0.4 : 0.13));
        cv.rampRect(k.x, k.y + k.h - 3, k.w, 3, 0, faded(lit ? S : pale, lit ? 1 : 0.45));
        const c = k.kind === 'go' && !lit ? t.dim : '#ffffff', path = (pts, w) => pts.slice(1).forEach((p, i) => cv.line(cx + pts[i][0] * q, cy + pts[i][1] * q, cx + p[0] * q, cy + p[1] * q, w * q, c));
        if (k.text === 'Shift') path([[-14, 2], [0, -13], [14, 2], [7, 2], [7, 13], [-7, 13], [-7, 2], [-14, 2]], 2.5);
        else if (k.text === 'Delete') {
            path([[-26, 0], [-12, -15], [24, -15], [24, 15], [-12, 15], [-26, 0]], 3);
            path([[-3, -6], [10, 6]], 3); path([[10, -6], [-3, 6]], 3);
        } else if (k.text === 'Space') path([[-40, -3], [-40, 6], [40, 6], [40, -3]], 3);
        else {
            const label = shown(k, o), size = W.shrink(cv, label, k.w - 24, k.kind ? 30 : 36, 'bold');
            cv.text(W.fit(cv, label, k.w - 24, size, 'bold'), cx, cy + size * 0.36, size, c, { align: 'center', font: 'bold' });
        }
    });
}
function keyboard(cv, t, b, o) {
    if (W.id7(t)) return keyboard7(cv, t, b, o);
    keyBoxes(b, o).forEach((k, i) => {
        const press = i === o.pressed;
        const fill = k.kind === 'go' ? [[0, '#5fb4ff'], [1, '#1f5fd0']] : press ? [[0, '#4a5568'], [1, '#3a4352']]
            : k.kind === 'mod' ? (k.text === 'Shift' && o.shift ? [[0, '#3d4a5e'], [1, '#2e3949']] : [[0, '#232b38'], [1, '#18202b']]) : [[0, '#2a3341'], [1, '#1d2430']];
        cv.card(k.x, k.y, k.w, k.h, 18, fill);
        const label = keyLabel(shown(k, o));
        const font = k.kind ? 'bold' : 'label', size = W.shrink(cv, label, k.w - 16, label.length > 2 ? 38 : 48, font);
        cv.text(W.fit(cv, label, k.w - 16, size, font), k.x + k.w / 2, k.y + k.h / 2 + 17, size, '#ffffff', { align: 'center', font });
    });
}

// ---- sheet: dims the app area, a card on top (other elements sit on it) --------------------------------------
function sheet(cv, t, b, o) {
    const a = o.area || { x: 0, y: 0, w: 2880, h: 960 };
    cv.fillRect(a.x, a.y, a.w, a.h, withAlpha('#000000', o.dim == null ? 0.55 : o.dim));
    if (W.id7(t)) {
        // o.solid: nothing under it shows through (the source chooser over the tiles)
        if (o.solid) cv.fillRect(b.x, b.y, b.w, b.h, t.bg);
        W.panel7(cv, t, b.x, b.y, b.w, b.h, true);
    } else cv.card(b.x, b.y, b.w, b.h, o.radius == null ? 32 : o.radius, [[0, '#1e2632'], [1, '#121820']]);
}

/* A note: a box tinted in its tone (o.tone red, amber, blue; else grey), its title in bold capitals in the tone, the text
 * wrapped under it (as many lines as the box holds). Nothing when both are empty. */
const TONES = { red: '#ff4d4d', amber: AMBER, blue: BLUE };
function note(cv, t, b, o) {
    if (!o.title && !o.text) return;
    const ts0 = o.titleSize || Math.round((o.size || 16) * 0.85), ts = W.id7(t) ? W.big(ts0) : ts0, sp = W.id7(t) ? W.sp(1.6) : 1.6;
    // a title in capitals with its letter spacing, cut to w
    const title = (w) => {
        let s = W.id7(t) ? W.up(o.title) : String(o.title).toUpperCase();
        const wid = (x) => cv.textWidth(x, ts, { font: 'bold', spacing: sp });
        if (wid(s) <= w) return s;
        while (s.length > 1 && wid(s + '…') > w) s = s.slice(0, -1);
        return s.replace(/\s+$/, '') + '…';
    };
    if (o.bare) {
        cv.roundRect(b.x, b.y + 4, 4, 18, 2, t.sel || t.accent);
        cv.text(title(b.w - 12), b.x + 12, b.y + 20, W.id7(t) ? 19 : 17, t.dim, { font: 'bold', spacing: W.sp(2) });
        return;
    }
    const c = TONES[o.tone] || null, r = 12, p = 14;
    // a title alone: one line at the box's foot (next to what follows it); short: the box's top b.h - short px
    const bx = !o.text ? { x: b.x, y: b.y + b.h - 48, w: b.w, h: 48 } : o.short ? Object.assign({}, b, { h: Math.max(48, b.h - o.short) }) : b;
    cv.roundRect(bx.x, bx.y, bx.w, bx.h, r, c ? withAlpha(c, 0.12) : withAlpha('#ffffff', 0.05));
    cv.strokeRoundRect(bx.x, bx.y, bx.w, bx.h, r, 1, c ? withAlpha(c, 0.45) : withAlpha('#ffffff', 0.1));
    const tw = bx.w - 2 * p - (o.room || o.titleRoom || 0); // room: right of the title and the text, for a button there
    if (!o.text) {
        cv.text(title(tw), bx.x + p, bx.y + 24 + ts * 0.36, ts, c || BLUE, { font: 'bold', spacing: sp });
        return;
    }
    let y = bx.y + p;
    if (o.title) { cv.text(title(tw), bx.x + p, y + ts * 0.8 + (o.titleRoom ? 6 : 0), ts, c || BLUE, { font: 'bold', spacing: sp }); y += ts + 12 + (o.titleRoom ? 12 : 0); }
    const size = o.size || 16, lh = size * 1.25, colour = c ? mix(c, '#ffffff', 0.55) : t.text;
    let room = Math.floor((bx.y + bx.h - p - y + size * 0.3) / lh);
    if (o.loading) {
        const bars = [0.92, 0.7, 0.84, 0.5].slice(0, Math.max(1, room)).map((k, i) => [bx.x + p, y + i * lh + size * 0.15, (bx.w - 2 * p) * k, size * 0.7]);
        shimmer(cv, bx, bars);
        return;
    }
    // each line of the text its own paragraph
    for (const para of String(o.text).split('\n').filter((l) => l.trim())) {
        if (room < 1) break;
        const n = W.wrap(cv, para, bx.x + p, y, bx.w - 2 * p - (o.room || 0), size, colour, room) || 1;
        y += n * lh + size * 0.25;
        room = Math.floor((bx.y + bx.h - p - y + size * 0.3) / lh);
    }
}
const DRAW = { appIcon: appIconEl, chips, appGrid, appList, sideNav, vbutton, keyboard, sheet, note };

// ---- touch (gpu.js touchElement: Try mode and the app) -------------------------------------------------------
// a drag scrolls with the finger; a release without a drag is a tap. ponytail: one gesture at a time.
let drag = null;
function scroller(view, rowSize) {
    return Object.assign((cv, b, o, p) => {
        const v = view(b, o);
        if (!p.move) { drag = { y0: p.y, top: v.top, moved: false }; return false; }
        const d = drag, dy = d ? p.y - d.y0 : 0, size = rowSize(v);
        if (!d || (!d.moved && Math.abs(dy) < size * 0.25)) return false;
        d.moved = true;
        const nt = Math.max(0, Math.min(v.max, d.top - dy / size));
        if (nt === v.top) return false;
        o.top = nt;
    }, { drag: true });
}
const gridTry = scroller(gridView, (v) => v.step);
gridTry.up = (cv, b, o, p) => {
    const d = drag, g = gridView(b, o);
    drag = null;
    if (!d || d.moved) return false;
    const col = Math.floor((p.x - b.x) / g.tw), row = g.row(p.y), it = row < 0 ? null : g.all[row * g.cols + col];
    if (!it || it.blank || col < 0 || col >= g.cols) return false;
    tapped(o, it.id, 'tile');
};
const listTry = scroller(listView, (v) => v.rh);
listTry.up = (cv, b, o, p) => {
    const d = drag, v = listView(b, o);
    drag = null;
    if (!d || d.moved) return false;
    const it = v.all[Math.floor((p.y - b.y) / v.rh + v.top)];
    if (!it) return false;
    const rb = rightBoxes(b, it, cv, o.ctlK).find((x) => p.x >= x.x && p.x < x.x + x.w && ['toggle', 'trash', 'chip'].indexOf(x.kind) >= 0);
    tapped(o, it.id, rb ? rb.kind : 'row');
};
const TRY = {
    appGrid: gridTry,
    appList: listTry,
    sideNav: (cv, b, o, p) => {
        const items = navItems(o), i = Math.max(0, Math.min(items.length - 1, Math.floor((p.y - b.y) / (b.h / Math.max(1, items.length)))));
        if (!items.length) return false;
        o.sel = i;
        tapped(o, items[i].id, 'nav');
    },
    keyboard: Object.assign((cv, b, o, p) => {
        const ks = keyBoxes(b), i = ks.findIndex((k) => p.x >= k.x && p.x < k.x + k.w && p.y >= k.y && p.y < k.y + k.h);
        if (i < 0) return false;
        const text = shown(ks[i], o);
        if (text === 'Shift') o.shift = !o.shift;
        o.pressed = i; o.keyN = (o.keyN || 0) + 1; o.key = { text, n: o.keyN };
    }, { up: (cv, b, o) => { if (o.pressed == null) return false; o.pressed = null; } }),
};

// (the Store: shown is what a key types, store_frame.js's items)
module.exports = { cardBox, DRAW, scrollBar, TRY, appIcon, chip, chipBoxes, visibleIds, keyBoxes, shown, gridView, listView, rightBoxes, navItems, GREEN, BLUE, AMBER };
