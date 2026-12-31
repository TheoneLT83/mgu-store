'use strict';
/**
 * One frame of the Store's renderer screens: the page on top's screen
 * (src/am_screens.js) with its values (src/store_ui.js), drawn by am_gpu.js
 * in design pixels, and what on it can be pressed, in focus order, with
 * where it is: the controller's proxies (src/store_drawn.js), touch and the
 * focus ring use the same list. No I/O (tools/test_screens.js).
 *
 *   frame(model, { textScale, focus, scroll, layout }) -> { screen, rec, items, regions, icons }
 *   layoutOf(model, frame()'s options) -> its items, regions and icons, without drawing (a focus out of view
 *   scrolls as in frame())
 *   dragOf(model, { textScale, scroll, layout }, key) -> what a drag of grid or list key draws (store_drawn.js)
 *   dragFrame(drag, baseLayer, rowsLayer, from, top, textScale) -> one frame of that drag
 *   toward(items, i, dir) -> the item the controller's tilt dir ('N', 'E', 'S', 'W') moves the focus to from item i
 *
 * model.look: 'id7' or 'id8' (Settings), else the head unit's own
 * (store_ui.js lookOf); it picks the theme and the fonts.
 *
 * layout: placement()'s; the iDrive 8 design when null.
 *
 * items: { x, y, w, h, r, label, act (null: a greyed-out button that keeps its place), reveal?, box? }; an item of a grid or
 * list carries box: its grid's or list's box, which bounds where it takes a
 * touch, and while not wholly in view reveal { key, top }: the scroll that
 * shows it.
 * regions: the scrolling grids and lists, { key, x, y, w, h, step, max }.
 * scroll ({ key: rows scrolled, fractional }) is kept by the caller and
 * follows the focus.
 */
const SCREENS = require('./am_screens.js');
const { record } = require('./am_gpu.js');
const { Recorder } = require('./kit_record.js');
const { withAlpha } = require('./kit_canvas.js');
const { theme: kitTheme } = require('./kit_themes.js');
const { view, icons } = require('./store_ui.js');
const { tabCells } = require('./am_widgets.js');
const { cardBox, gridView, listView, scrollBar, navItems, rightBoxes, keyBoxes, shown, chipBoxes } = require('./am_store_widgets.js');
const { compact } = require('./store_compact.js');
const fonts = require('./kit_fonts.js');
const { t } = require('./i18n.js');

/* The part of the design the renderer's box shows: the screens' content
 * (the side menu at x 126 to the right edge, the title at y 114 to the
 * bottom at 840), with a margin. */
const VIEWPORT = { x: 106, y: 100, w: 2754, h: 756 };
const COMPACT_H = 700;                    // a box lower than this gets src/store_compact.js's layout
const FOCUS = '#ffffff';
const SEL7 = '#ef2b2d';                 // the iDrive 7 look's selection colour (kit themes.js M Tricolour sel)
const EPS = 1e-6;                         // rows: a scrolled row this close to the edge counts as shown
const SIZES = ['rowH', 'tileH', 'size'];  // a layout's own sizes: kept over the values' (made for the design)
const measure = new Recorder(1, 1);       // text widths, as drawn
const frameRec = new Recorder(1, 1);      // reused by frame() and dragFrame()
const rowsRec = new Recorder(1, 1);       // reused by dragOf().draw()
const WORDS = ['text', 'title', 'label', 'empty', 'items'];   // a layout's own words, in the display language
const AFTER_GAP = 24;                     // a text placed after another (opts.after): the room between them

/* The layout for box w x h and its placement: the scale and offset
 * (device = logical * scale + o) and the part of the layout it shows
 * (viewport, logical px). A box under COMPACT_H high (iDrive 7) gets the
 * compact layout made for it at scale 1; a higher one (iDrive 8) the
 * design's VIEWPORT fitted in, centred, on whole device pixels. */
function placement(w, h, full) {
    if (full) {
        // iDrive 7 layer mode over the whole screen (right of the HMI's back arrow column): the header tabs in the HMI's strip
        return { scale: 1, ox: 0, oy: 0, viewport: { x: 0, y: 0, w, h },
            layout: Object.assign(compact(w, h, undefined, { full: true }), { id7: compact(w, h, 'id7', { full: true }) }) };
    }
    if (h < COMPACT_H) {
        // the iDrive 7 look's own layout beside it: the menu along the bottom
        return { scale: 1, ox: 0, oy: 0, viewport: { x: 0, y: 0, w, h }, layout: Object.assign(compact(w, h), { id7: compact(w, h, 'id7') }) };
    }
    const scale = Math.min(w / VIEWPORT.w, h / VIEWPORT.h);
    return { scale, ox: Math.round((w - VIEWPORT.w * scale) / 2 - VIEWPORT.x * scale),
        oy: Math.round((h - VIEWPORT.h * scale) / 2 - VIEWPORT.y * scale), viewport: VIEWPORT, layout: null };
}

/* The components in focus order: on a tab its side menu first; on a page
 * its own items, then Back, then the side menu; a confirm step only its
 * buttons, Cancel first. */
function ordered(st, page) {
    const cs = st.components;
    if (page && st.name === 'store') {
        return cs.filter((c) => c.name === 'sourceList');
    }
    if (st.name === 'confirm') {
        return ['later', 'now', 'also'].map((n) => cs.find((c) => c.name === n)).filter(Boolean);
    }
    if (!page) {
        return cs;
    }
    const by = (n) => cs.filter((c) => c.name === n);
    // a page's own buttons first, then its chips (the version: its changelog), Back and the side menu
    const rest = cs.filter((c) => c.name !== 'nav' && c.name !== 'back');
    const own = rest.filter((c) => c.gpu !== 'chips').concat(rest.filter((c) => c.gpu === 'chips'), by('back'));
    // a page of the menu's (the iDrive 7 look's Wi-Fi): the menu first
    const menuPage = by('nav').some((c) => (c.opts.items || []).some((i) => i.act && i.act.root && i.act.page.name === st.name));
    return menuPage ? by('nav').concat(own) : own.concat(by('nav'));
}

function itemsOf(st, page, look) {
    const items = [];
    const regions = [];
    ordered(st, page).forEach((c) => {
        const o = c.opts || {};
        const b = { x: c.x, y: c.y, w: c.w, h: c.h };
        if (o.hidden) {
            return;
        }
        if (c.gpu === 'sideNav' && b.w > b.h) {         // along the bottom (the iDrive 7 look)
            const list = navItems(o);
            const iw = b.w / Math.max(1, list.length);
            // header tabs (full screen): the focus ring inside the screen's top edge
            const iy = o.head ? 12 : 8;
            list.forEach((it, i) => items.push({ x: b.x + i * iw + 8, y: b.y + iy, w: iw - 16, h: b.h - 2 * iy, r: 2, label: it.label, act: it.act }));
        } else if (c.gpu === 'sideNav') {
            const list = navItems(o);
            const ih = b.h / Math.max(1, list.length);
            list.forEach((it, i) => items.push({ x: b.x + 8, y: b.y + i * ih + 8, w: b.w - 24, h: ih - 16, r: 16, label: it.label, act: it.act }));
        } else if (c.gpu === 'chips') {
            // a chip with an act (the app page's version: its changelog)
            chipBoxes(measure, b, o, look === 'id7').forEach((q) => {
                if (q.it.act) items.push({ x: q.x, y: b.y, w: q.w, h: b.h, r: b.h / 2, label: q.it.text, act: q.it.act });
            });
        } else if (c.gpu === 'vbutton') {
            // a greyed-out button is not pressed; one with keepPlace keeps its place in the focus order (act null)
            if (o.act && (!o.disabled || o.keepPlace)) {
                const round = o.style === 'round';
                items.push(Object.assign({ x: b.x, y: b.y, w: b.w, h: b.h, r: round ? b.w / 2 : Math.min(18, b.h / 2), label: o.text || 'Back',
                    act: o.act }, o.disabled ? { act: null, keepPlace: true } : {}));
            }
        } else if (c.gpu === 'tabs') {
            const t = tabCells(b, o);
            String(o.items).split(',').forEach((label, i) => items.push({ x: b.x + i * (t.cw + t.gap), y: b.y, w: t.cw, h: b.h, r: 14,
                label: label.trim(), act: (o.acts || [])[i] }));
        } else if (c.gpu === 'appGrid') {
            const g = gridView(b, o);
            const key = `${st.name}.${c.name}`;
            regions.push({ key, x: b.x, y: b.y, w: b.w, h: b.h, step: g.step, max: g.max });
            g.all.forEach((it, k) => {
                const row = Math.floor(k / g.cols);
                const col = k % g.cols, card = o.cards && cardBox(g, o, col);
                // a card: its own box; a tile: its cell
                const item = card ? { x: b.x + col * g.tw + 4, y: g.y(row), w: card.w, h: card.h, r: 14, pr: 8,
                    label: it.title, act: it.act, box: b }
                    : { x: b.x + col * g.tw + 8, y: g.y(row), w: g.tw - 16, h: g.th - 8, r: 24, label: it.title, act: it.act, box: b };
                const top = g.at(row);
                if (Math.abs(top - g.top) > EPS) {
                    item.reveal = { key, top };
                }
                items.push(item);
            });
        } else if (c.gpu === 'appList') {
            const v = listView(b, o);
            const key = `${st.name}.${c.name}`;
            const gap = o.checkboxes ? 0 : Math.round(v.rh * 0.13);
            regions.push({ key, x: b.x, y: b.y, w: b.w, h: b.h, step: v.rh, max: v.max });
            v.all.forEach((it, k) => {
                const y = b.y + (k - v.top) * v.rh;
                const out = k < v.top || k + 1 > v.top + v.n + EPS;
                const reveal = out ? { key, top: k < v.top ? k : k + 1 - v.n } : undefined;
                items.push({ x: b.x, y, w: b.w, h: v.rh - gap, r: 22, label: it.title, act: it.act, reveal, box: b, list: key });
                if (it.chipAct) {
                    const chip = rightBoxes({ x: b.x, y, w: b.w, h: v.rh - gap }, it, measure, o.ctlK).find((rb) => rb.kind === 'chip');
                    if (chip) {
                        const ch = 72 * (o.ctlK || 1);
                        items.push({ x: chip.x, y: y + (v.rh - gap - ch) / 2, w: chip.w - 12, h: ch, r: ch / 2, label: chip.arg, act: it.chipAct, reveal, box: b,
                            list: key });
                    }
                }
            });
        } else if (c.gpu === 'keyboard') {
            // each key presses what it types now (Shift: capitals, the symbols page: its symbols)
            keyBoxes(b, o, look === 'id7').forEach((k) => {
                const key = shown(k, o);
                items.push({ x: k.x, y: k.y, w: k.w, h: k.h, r: 18, label: key, act: { do: 'key', key } });
            });
        }
    });
    return { items: items.filter((it) => it.act || it.keepPlace), regions };
}

/* A layout's options with its words in the display language. */
function translated(opts) {
    const out = Object.assign({}, opts);
    WORDS.filter((k) => typeof out[k] === 'string' && out[k]).forEach((k) => { out[k] = t(out[k]); });
    return out;
}

/* The screen object am_gpu.js draws: the layout's components with the
 * values over their own options (a layout's own SIZES kept) and the kept
 * scroll. A component with opts.after starts at least AFTER_GAP right of
 * the end of that shown one's text, or of its box when it is chips (where
 * it starts while they have none). A shown component with opts.shift ({ name: [dx,
 * dw] }) moves those components right by dx and widens them by dw; one with opts.ifHidden ({ name, dy, dh }) moves
 * down by dy and grows by dh while that one is hidden (a panel's button taking the place of one not shown). */
/* Where shown chips end as drawn (a longer word, as Checking or a translation, past their box), left aligned: for
 * opts.afterDrawn. */
function chipsEnd(c) {
    if (c.opts.align === 'right') return c.x + c.w;
    const boxes = chipBoxes(measure, { x: c.x, y: c.y, w: c.w, h: c.h }, c.opts, true);
    return boxes.length ? boxes[boxes.length - 1].x + boxes[boxes.length - 1].w : c.x;
}

/* Settings' cards with some hidden: the hero is Wi-Fi or Sources, whichever shows; on the left Network options (or Accounts and Phone access) take the hero's place, one
 * of the pair the row; on the right those shown share the column. */
function spreadSettings(components) {
    const get = (name) => components.find((c) => c.name === name);
    const network = get('network'), usb = get('usb');
    const wifi = [get('wifi'), get('sources')].find((c) => c && !c.opts.hidden) || get('wifi');
    if (!wifi || !usb) return;
    const pair = [get('accounts'), get('phone')].filter((c) => !c.opts.hidden);
    const bottom = network.y + network.h;
    if (wifi.opts.hidden) {
        network.y = wifi.y;
        network.h = wifi.h;
        pair.forEach((c) => {
            if (network.opts.hidden) c.y = wifi.y;
            c.h = bottom - c.y;
        });
    } else if (network.opts.hidden) pair.forEach((c) => { c.h = bottom - c.y; });
    if (pair.length === 1) Object.assign(pair[0], { x: wifi.x, w: wifi.w });
    const column = ['usb', 'storage', 'auto', 'system', 'logs', 'restart'].map(get);
    const gap = column[1].y - usb.y - usb.h, top = usb.y, end = column[5].y + column[5].h;
    const rows = column.filter((c) => !c.opts.hidden);
    const step = (end - top + gap) / rows.length;
    rows.forEach((c, i) => { c.y = Math.round(top + i * step); c.h = Math.round(step - gap); });
}

function screenOf(v, scroll, layout) {
    const def = (layout || SCREENS).screens.find((s) => s.name === v.screen);
    const components = def.components.map((c) => {
        const opts = Object.assign(translated(c.opts), v.values[c.name] || {});
        if (layout) {
            SIZES.filter((k) => c.opts[k] !== undefined).forEach((k) => { opts[k] = c.opts[k]; });
        }
        if (c.gpu === 'appGrid' || c.gpu === 'appList') {
            opts.top = scroll[`${def.name}.${c.name}`] || 0;
        }
        return Object.assign({}, c, { opts });
    });
    if (def.name === 'settings') spreadSettings(components);
    if (v.values.sourceList) {
        const items = v.values.sourceList;
        const rowH = layout ? 82 : 108;
        const pad = layout ? 10 : 14;
        const w = layout ? Math.round(layout.design.w * 0.35) : 940;
        // under the funnel, their right edges in line
        const f = components.find((c) => c.name === 'sourceFilter');
        const x = Math.max(0, f.x + f.w - w);
        const y = f.y + f.h + 8;
        const h = Math.min(items.length, layout ? 6 : 5) * rowH;
        components.push({ name: 'shade', gpu: 'sheet', x, y, w, h: h + 2 * pad, opts: { dim: 0.32, radius: pad * 2, solid: true } },
            { name: 'sourceList', gpu: 'appList', x: x + pad, y: y + pad, w: w - 2 * pad, h,
                opts: { items, rowH, checkboxes: true, top: scroll['store.sourceList'] || 0 } });
    }
    const shift = Object.assign({}, ...components.filter((c) => c.opts.shift && !c.opts.hidden).map((c) => c.opts.shift));
    // opts.ifHidden ({ name, dy, dh }): while that one is hidden, this one moves down by dy and grows by dh
    const hiddenNow = (n) => { const o = components.find((x) => x.name === n); return !o || !!o.opts.hidden; };
    const placed = components.map((c) => (!shift[c.name] ? c
        : Object.assign({}, c, { x: c.x + shift[c.name][0], w: c.w + shift[c.name][1] }))).map((c) => {
        const f = c.opts.ifHidden;
        return f && hiddenNow(f.name) ? Object.assign({}, c, { y: c.y + (f.dy || 0), h: c.h + (f.dh || 0) }) : c;
    });
    const out = [];
    placed.forEach((c0) => {
        let c = c0;
        // over: an element whose box this one takes over too, down to its bottom (a failure's description over the history)
        const under = c.opts.over && placed.find((o) => o.name === c.opts.over);
        if (under && under.y + under.h > c.y + c.h) {
            c = Object.assign({}, c, { h: under.y + under.h - c.y });
        }
        // after a shown text: the end of its text; after shown chips: the end of their box (none: where they start)
        const a = c.opts.after && (out.find((o) => o.name === c.opts.after) || placed.find((o) => o.name === c.opts.after));
        const end = !a || a.opts.hidden ? 0 : a.opts.text ? a.x + measure.textWidth(a.opts.text, a.opts.size, { font: a.opts.font }) + AFTER_GAP
            : Array.isArray(a.opts.items) ? (a.opts.items.length ? (c.opts.afterDrawn ? chipsEnd(a) : a.x + a.w) + AFTER_GAP : a.x) : 0;
        out.push(end > c.x ? Object.assign({}, c, { x: Math.round(end), w: Math.max(0, c.w - Math.round(end - c.x)) }) : c);
    });
    // head: the full-screen layout's title strip, filled only as far as the header (am_gpu.js record)
    return { kind: 'gpu', name: def.name, theme: v.look === 'id7' ? 'idrive7' : def.theme, bg: 'theme', head: def.head, components: out };
}

/* record()'s options for a layout (null: the iDrive 8 design). */
const recordOpts = (layout, textScale) => (layout ? { textScale: textScale || 1, design: layout.design,
    area: { x: 0, y: 0, w: layout.design.w, h: layout.design.h } } : { textScale: textScale || 1, view: 'id8' });

/* A drag of grid or list key, so a drag frame moves its rows without the
 * frame built again: rec, the frame as it is without the grid's or list's
 * rows (what is behind them shows between them); box, step (a row's
 * height), rows (their count), shown (rows the box holds), max (the
 * largest scroll); bar, the scroll bar colour (null: no bar); and
 * draw(from, n): rows from..from+n drawn from 0, 0, n * step
 * high. null when key is not on the screen or has nothing to scroll. */
function dragOf(m, opts, key) {
    const o = opts || {};
    const v = view(m);
    const layout = o.layout && v.look === 'id7' && o.layout.id7 ? o.layout.id7 : o.layout || null;
    const st = screenOf(v, o.scroll || {}, layout);
    const c = st.components.find((x) => `${st.name}.${x.name}` === key);
    if (!c || (c.gpu !== 'appGrid' && c.gpu !== 'appList') || c.opts.hidden) {
        return null;
    }
    const b = { x: c.x, y: c.y, w: c.w, h: c.h };
    const grid = c.gpu === 'appGrid';
    const g = grid ? gridView(b, c.opts) : listView(b, c.opts);
    if (g.max <= 0) {
        return null;
    }
    const step = grid ? g.step : g.rh;
    const ro = recordOpts(layout, o.textScale);
    const without = Object.assign({}, st, { components: st.components.map((x) => (x === c
        ? Object.assign({}, c, { opts: Object.assign({}, c.opts, { hidden: true }) }) : x)) });
    const draw = (from, n) => record({ kind: 'gpu', name: st.name, theme: st.theme, bg: 'none',
        components: [Object.assign({}, c, { x: 0, y: 0, h: n * step, opts: Object.assign({}, c.opts, { top: from, bar: false }) })] },
    Object.assign({}, ro, { design: { w: b.w, h: n * step }, area: { x: 0, y: 0, w: b.w, h: n * step }, rec: rowsRec }));
    return { rec: record(without, ro), box: b, step, rows: grid ? g.rows : g.all.length, shown: grid ? g.shown : g.n, max: g.max,
        bar: grid || c.opts.checkboxes ? withAlpha(kitTheme(st.theme).text, 0.25) : null, draw };
}

/* A frame of a drag (dragOf's d): baseLayer, the layer of d.rec, and
 * rowsLayer, the layer of d.draw(from, n), drawn with the rows at scroll
 * top (rows) in the box, and the grid's scroll bar. */
function dragFrame(d, baseLayer, rowsLayer, from, top, textScale) {
    const b = d.box;
    const r = frameRec.reset();
    r.w = d.rec.w | 0;
    r.h = d.rec.h | 0;
    r.textScale = textScale || 1;
    r.clear([0, 0, 0, 0]);
    r.blit(baseLayer, 0, 0);
    r.clip(b.x, b.y, b.w, b.h);
    r.blit(rowsLayer, b.x, b.y + (from - top) * d.step);
    r.noclip();
    if (d.bar) {
        // as the grid draws its own (am_store_widgets.js appGrid)
        scrollBar(r, b, d.shown, d.rows, top, d.max);
    }
    return r;
}

/* frame() without the drawing: what can be pressed and where, the scrolling
 * regions and the pictures. */
function layoutOf(m, opts) {
    const o = opts || {};
    const scroll = o.scroll || {};
    // the full-screen iDrive 7 look's Store and Installed are cards (store_compact.js)
    const v = view(o.layout && o.layout.id7 && o.layout.id7.full && m.cards === undefined ? Object.assign({}, m, { cards: true }) : m);
    fonts.setLook(v.look);              // before anything measures text
    const page = m.stack.length > 1;
    const layout = o.layout && v.look === 'id7' && o.layout.id7 ? o.layout.id7 : o.layout || null;
    let st = screenOf(v, scroll, layout);
    let laid = itemsOf(st, page, v.look);
    const it = laid.items[o.focus];
    if (it && it.reveal) {
        scroll[it.reveal.key] = it.reveal.top;
        st = screenOf(v, scroll, layout);
        laid = itemsOf(st, page, v.look);
    }
    return { st, look: v.look, screen: v.screen, items: laid.items, regions: laid.regions, icons: icons(v, st), values: v.values };
}

function frame(m, opts) {
    const o = opts || {};
    const l = layoutOf(m, o);
    const ro = recordOpts(o.layout || null, o.textScale);
    ro.rec = frameRec;
    const rec = record(l.st, ro);
    const f = l.items[o.focus];
    if (f && !f.reveal) {
        if (l.look === 'id7') {
            // the iDrive 7 look as the idrive7-apps kit marks the controller's place (display.js): a white ring in a
            // halo of the selection colour, round the item's own corners
            const r = Math.min(f.r, 14);
            rec.strokeRoundRect(f.x - 9, f.y - 9, f.w + 18, f.h + 18, r + 9, 6, withAlpha(SEL7, 0.55));
            rec.strokeRoundRect(f.x - 5, f.y - 5, f.w + 10, f.h + 10, r + 5, 2.5, '#ffffff');
        } else rec.strokeRoundRect(f.x - 8, f.y - 8, f.w + 16, f.h + 16, f.r + 8, 5, FOCUS);
    }
    // a press (store_drawn.js): the item lit, its edge shaded in as if pushed down, while held (hold); let go, a ring in
    // the selection colour spreading from it and fading (ring 0..1)
    const p = o.press && l.items[o.press.i];
    if (p) {
        // (its corners: a card's own (pr), the iDrive 7 look's buttons and chips 6)
        const r = p.pr || Math.min(p.r, l.look === 'id7' ? 6 : 14), k = o.press.hold, q = o.press.ring, c = l.look === 'id7' ? SEL7 : FOCUS;
        if (p.box) rec.clip(p.box.x, p.box.y, p.box.w, p.box.h);
        if (k > 0) {
            rec.roundRect(p.x, p.y, p.w, p.h, r, withAlpha('#ffffff', 0.1 * k));
            rec.strokeRoundRect(p.x + 1.5, p.y + 1.5, p.w - 3, p.h - 3, Math.max(0, r - 1.5), 3, withAlpha('#000000', 0.35 * k));
        }
        if (q >= 0 && q < 1) {
            const d = 2 + 14 * q;
            rec.strokeRoundRect(p.x - d, p.y - d, p.w + 2 * d, p.h + 2 * d, r + d, 3 * (1 - q) + 1, withAlpha(c, 0.7 * (1 - q)));
        }
        if (p.box) rec.noclip();
    }
    // moving: something loading shows (its bars' light moves: am_store_widgets.js shimmer), drawn again while it does
    const moving = l.st.components.some((c) => c.opts && !c.opts.hidden && c.opts.loading && !(Array.isArray(c.opts.items) && c.opts.items.length));
    return { screen: l.screen, rec, items: l.items, regions: l.regions, icons: l.icons, values: l.values, moving };
}

const inside = (r, x, y) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;

/* The item under (x, y) (design px), or -1: a scrolled one where its grid or
 * list shows it. */
function hit(items, x, y) {
    for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];
        if ((!it.box || inside(it.box, x, y)) && inside(it, x, y)) {
            return i;
        }
    }
    return -1;
}

/* The item a tilt of the controller moves the focus to from items[i], of those ahead that way: one in line (sharing
 * some of items[i]'s span across the tilt) first, the nearest ahead and of those the nearest to the side; else one at
 * most as far off to the side as ahead, the nearest with the distance to the side counting double. null when none
 * is. Items out of view count where a scroll puts them. */
function toward(items, i, dir) {
    const cur = items[i];
    if (!cur) {
        return null;
    }
    const across = dir === 'E' || dir === 'W';
    const cx = cur.x + cur.w / 2;
    const cy = cur.y + cur.h / 2;
    let best = null;
    let score = Infinity;
    items.forEach((it, k) => {
        const dx = it.x + it.w / 2 - cx;
        const dy = it.y + it.h / 2 - cy;
        const ahead = dir === 'E' ? dx : dir === 'W' ? -dx : dir === 'S' ? dy : -dy;
        const side = across ? Math.abs(dy) : Math.abs(dx);
        const inLine = across ? it.y < cur.y + cur.h && cur.y < it.y + it.h : it.x < cur.x + cur.w && cur.x < it.x + it.w;
        const s = inLine ? ahead * 1e4 + side : 1e12 + ahead + 2 * side;
        if (k !== i && ahead > 4 && (inLine || side <= ahead) && s < score) {
            score = s;
            best = k;
        }
    });
    return best;
}

module.exports = { frame, layoutOf, dragOf, dragFrame, hit, placement, toward };
