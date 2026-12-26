'use strict';
/**
 * The Store's screens laid out for a box under 700 px high (iDrive 7: the
 * page template's 1796 x 632, or the app area's 1790 x 638), at scale 1:
 * the same screens and element names as src/am_screens.js (App Manager 2's
 * iDrive 8 design), so src/store_ui.js gives both their values, but with a
 * one-row header (title, status, filters, online state), small margins,
 * three rows of tiles, list rows and buttons sized for the iDrive 7's text.
 *
 *   compact(w, h, look, { full }) -> { design: { w, h }, screens }
 *
 * full (iDrive 7, layer mode, the Store placed over the whole screen right
 * of the HMI's back arrow column, as the idrive7-apps run): the top HEAD_H
 * px are the HMI's title strip. The iDrive 7 look has its pages there as
 * header tabs after the Store's name, as the apps have theirs, and no
 * button bar along the bottom; the status icons at the strip's right end
 * (STATUS_X on) stay the HMI's. The iDrive 8 look keeps its side menu
 * under the strip.
 *
 * Every element stays inside the box with room for the focus ring (8 px
 * out, 5 px wide).
 */

const M = 14;                 // the box's margin: the focus ring's room
const RAIL = 150;
const BAR = 64;               // the iDrive 7 look's menu bar
const HEAD_H = 80;            // full: the HMI's title strip (idrive7-apps kit display.js FULL.headH)
// full: the header as compact as Fault Scanner's: it ends before the HMI's notification arrow (screen x ~1140), which
// with the status icons stays the HMI's, seen and tapped
const NAV_X = 200;            // full: the header tabs, after the Store's name
const NAV_CELL = 196;
const STATUS_X = NAV_X + 4 * NAV_CELL + 12;   // full: where the HMI's strip takes over, in the box
const NAV_ITEMS = 'Store, grid\nInstalled, check\nSources, sources\nSettings, gear';
const TEXT = 'text';
const DIM = 'dim';
const AMBER = '#ffb020';
const BLUE = '#3d9bff';

const el = (name, gpu, x, y, w, h, opts, onTap) => Object.assign({ name, rtype: 'gpu', gpu, x: Math.round(x), y: Math.round(y),
    w: Math.round(w), h: Math.round(h), opts }, onTap ? { onTap } : {});
const text = (name, x, y, w, h, t, size, font, color, extra) => el(name, 'text', x, y, w, h,
    Object.assign({ text: t, size, font: font || 'label', align: 'left', color: color || TEXT }, extra || {}));
const button = (name, x, y, w, h, t, style, size, extra) => el(name, 'vbutton', x, y, w, h,
    Object.assign({ text: t, vicon: '', style: style || 'outline', size }, extra || {}), `event:${name}`);

function compact(W, H0, look, opts) {
    const full = !!(opts && opts.full);
    const TOP = full ? HEAD_H : 0;        // laid out under the strip, then moved down by it (end of this function)
    const H = H0 - TOP;
    // the iDrive 7 look has the menu along the bottom, as the idrive7-apps have their buttons (full: as header tabs at
    // the top, as the apps have their pages); the iDrive 8 look on the left
    const low = look === 'id7';
    const headTabs = full && low;
    // the panels: in the full-screen iDrive 7 look plain rounded ones like the cards', else the kit's (with the M stripe)
    const PANEL = headTabs ? { color: 'panel', radius: 10 } : { color: 'panelTop', radius: 20 };
    const X = low ? M : M + RAIL + 16;    // the content's left edge
    const R = W - M;                      // its right edge
    const B = low && !headTabs ? H - M - BAR - 12 : H - M; // its bottom
    const CW = R - X;
    const nav = (sel) => (headTabs ? el('nav', 'sideNav', NAV_X, -TOP, NAV_CELL * 4, TOP, { items: NAV_ITEMS, sel, labelSize: 18, head: true })
        : low ? el('nav', 'sideNav', M, H - M - BAR, W - 2 * M, BAR, { items: NAV_ITEMS, sel, labelSize: 22 })
        : el('nav', 'sideNav', M, M, RAIL, H - 2 * M, { items: NAV_ITEMS, sel, labelSize: 24 }));
    // full: the strip's left part the Store's (its name and tabs, iDrive 7 look), the rest the HMI's (record: head)
    const appName = () => text('appName', 20, -TOP + 24, NAV_X - 30, 48, 'MGU Store', 32, 'label');
    const screen = (name, sel, components) => Object.assign({ kind: 'gpu', name, theme: 'm_tricolour', bg: 'theme',
        components: (headTabs ? [appName()] : []).concat([nav(sel)], components) },
    full ? { head: { h: TOP, end: headTabs ? STATUS_X : 0 } } : {});
    // the header row: the title, then the status on its baseline (one with opts.after moves right of a longer title)
    const HEAD = M + 64;
    // the iDrive 7 look's titles as the kit's header has the app's name: regular weight
    const title = (t, x) => text('title', x === undefined ? X : x, M + 2, 640, 60, t, low ? 46 : 50, low ? 'label' : 'bold',
        undefined, headTabs && x === undefined ? { hidden: true } : undefined);
    const status = (name, x, w, color) => text(name, x, M + 24, w, 30, '', 23, 'label', color || DIM);
    const after = (name, x, w, color) => text(name, x, M + 24, w, 30, '', 23, 'label', color || DIM, { after: 'title' });
    const back = () => el('back', 'vbutton', X, M, 64, 64, { text: '', vicon: 'back', style: 'round', color: '#f4f7fb' }, 'event:back');
    const BTN_H = 76;
    const GRID_Y = HEAD + 10;
    // four big tiles a row, under two and a half rows in view: the part-shown row says the page scrolls on
    const grid = () => el('grid', 'appGrid', X - 8, GRID_Y, CW + 8, B - GRID_Y, { items: '', cols: 4, tileH: Math.floor((B - GRID_Y) / 2.4),
        iconK: 0.6, titleSize: 32, subSize: 24, empty: '' });
    // the full-screen iDrive 7 look's rows lower, as a list split by hairlines (more of them shown; the list scrolls)
    const LIST = headTabs ? { rowH: 78, titleSize: 26, subSize: 20, ctlK: 0.75 } : { rowH: 92, titleSize: 28, subSize: 22, ctlK: 0.85 };
    const list = (name, x, y, w, h, extra) => el(name, 'appList', x, y, w, h, Object.assign({ items: '' }, LIST, extra || {}));
    const label = (name, x, y, t) => text(name, x, y, 400, 26, t, 20, 'bold', DIM);
    // a part's name: the full-screen iDrive 7 look marks it with a bar of the selection colour
    const head = (name, x, y, t) => (headTabs ? [el(name + 'Mark', 'rect', x, y + 3, 4, 20, { color: 'sel', radius: 2 }),
        text(name, x + 14, y - 2, 400, 28, t, 22, 'bold', DIM, { sentence: true })]
        : [label(name, x, y, t)]);

    // Update all's button, and Restart now beside it while a restart waits (store_ui.js restartNow); shown, it moves shift
    const HB_W = 360;
    const HB_H = 66;
    const restartNow = (x, shift) => button('restartNow', x, M, HB_W, HB_H, 'Restart now', 'primary', 25,
        { vicon: 'refresh', color: BLUE, hidden: true, shift });

    const SAFE_W = 470;
    const FILTER_W = 420;
    const ONLINE_W = 190;
    const FUN_W = 66;                     // the source filter's funnel (store_ui.js sourceFilter)
    // the iDrive 7 look: the online state after the title, the filters and the funnel at the right edge
    const filterX = low ? R - FUN_W - 14 - FILTER_W : R - ONLINE_W - 20 - FUN_W - 14 - FILTER_W;
    const onlineX = low ? X + 150 : R - ONLINE_W;
    const subX = low ? onlineX + ONLINE_W + 20 : X + 160;
    const store = screen('store', 0, [
        title('Store'),
        status('subtitle', subX, filterX - subX - 20),
        restartNow(filterX - 16 - HB_W, { subtitle: [0, -HB_W - 16] }),
        // Leave safe mode in Restart now's place (store_ui.js safeModeOff), wider for its longer words
        button('safeModeOff', filterX - 16 - SAFE_W, M, SAFE_W, HB_H, 'Leave safe mode', 'primary', 25,
            { vicon: 'unlock', color: BLUE, hidden: true, shift: { subtitle: [0, -SAFE_W - 16] } }),
        el('filter', 'tabs', filterX, M + 2, FILTER_W, 60, { items: 'All,Apps,Tools', sel: 0, style: 'joined', size: 24 }),
        button('sourceFilter', filterX + FILTER_W + 14, M, FUN_W, HB_H, '', 'funnel', 34),
        el('online', 'chips', onlineX, M + 8, ONLINE_W, 48, { items: '', align: low ? 'left' : 'right' }),
        grid()
    ]);

    // full, iDrive 7 look: the Store page's apps as cards on the left, the one picked (the first at first) in a panel on the
    // right with what its own page has; Installed's as cards in two parts (what needs attention, what is up to date), the
    // updates' state and queue in the panel
    const DW = 560;                       // the panel's width
    const dx = R - DW;                    // its left edge
    const LW = dx - 20 - X;               // the cards' width
    // cards 112 px high, 10 apart; Installed's parts each under a title 44 px high
    const card = (name, y, cols, extra) => el(name, 'appGrid', X - 4, y, LW + 4, B - y, Object.assign({ items: '', cols, tileH: 122, titleH: 44, gap: 10,
        cards: true, titleSize: 30, subSize: 21, empty: '' }, extra || {}));
    const panel = (name) => el(name, 'rect', dx, M, DW, B - M, { color: 'panel', radius: 10 });
    const DBTN_H = 64;
    const MSG_Y = B - 2 * DBTN_H - 38 - 100;     // a failure, being offline or the progress: over the buttons
    const NEWS_Y = M + 224;
    const DOWN_NO_REMOVE = { name: 'dSecondary', dh: 64 + 10 };   // What's new down to Install where Remove is not shown
    const CF_W = 58;                      // the funnel, left of the panel
    const storeCards = screen('store', 0, [
        el('filter', 'tabs', X, M + 4, 500, 58, { items: 'All,Apps,Tools', sel: 0, style: 'chips', size: 21 }),
        // the status line right after Online (its pill, not its box), smaller rather than cut where Restart now takes room
        el('online', 'chips', X + 516, M + 9, 150, 48, { items: '', align: 'left' }),
        text('subtitle', X + 516 + 150 + 12, M + 14, LW - 516 - 150 - 12 - CF_W - 12, 24, '', 21, 'label', DIM, { after: 'online', afterDrawn: true, shrink: true }),
        button('restartNow', dx - 20 - CF_W - 12 - 250, M + 4, 250, 58, 'Restart now', 'primary', 19,
            { vicon: 'refresh', color: AMBER, hidden: true, shift: { subtitle: [0, -264] } }),
        button('safeModeOff', dx - 20 - CF_W - 12 - 320, M + 4, 320, 58, 'Leave safe mode', 'primary', 20,
            { vicon: 'unlock', color: BLUE, hidden: true, shift: { subtitle: [0, -336] } }),
        button('sourceFilter', dx - 20 - CF_W, M + 4, CF_W, 58, '', 'funnel', 30),
        card('grid', M + 70, 2),
        panel('dPanel'),
        el('dIcon', 'appIcon', dx + 22, M + 22, 112, 112, { vicon: '', colors: '#3a4352,#232a35' }),
        text('dName', dx + 154, M + 22, DW - 176, 48, '', 40, 'bold'),
        text('dAuthor', dx + 154, M + 74, DW - 176, 28, '', 23, 'label', DIM),
        el('dFacts', 'chips', dx + 154, M + 106, DW - 176, 36, { items: '' }),
        text('dDesc', dx + 22, M + 150, DW - 44, 64, '', 24, 'label', TEXT, { wrap: true }),
        // what's new down to the buttons (less while a message or the progress shows: short), Full changelog in its corner
        el('dNews', 'note', dx + 22, NEWS_Y, DW - 44, MSG_Y + 100 - NEWS_Y, { title: '', text: '', size: 22, titleSize: 18,
            ifHidden: DOWN_NO_REMOVE }),
        button('dLog', dx + DW - 22 - 12 - 230, NEWS_Y + 9, 230, 44, 'Full changelog', 'outline', 17, { vicon: '' }),
        // what keeps it from being installed, a failure (with its code) or being offline: in the place of the progress
        el('dMsg', 'note', dx + 22, MSG_Y, DW - 44, 100, { title: '', text: '', tone: 'red', size: 21, ifHidden: { name: 'dSecondary', dy: DBTN_H + 10 } }),
        el('dProgress', 'progress', dx + 22, MSG_Y, DW - 44, 92, { label: '', right: '', sub: '', value: 0, percent: false,
            size: 24, hidden: true, ifHidden: { name: 'dSecondary', dy: DBTN_H + 10 } }),
        // with no Remove under it, Install takes its place at the panel's foot
        button('dPrimary', dx + 22, B - 2 * DBTN_H - 26, DW - 44, DBTN_H, '', 'primary', 24, { vicon: 'arrowDown', color: BLUE,
            ifHidden: { name: 'dSecondary', dy: DBTN_H + 10 } }),
        button('dSecondary', dx + 22, B - DBTN_H - 16, DW - 44, DBTN_H, '', 'outline', 22, { vicon: 'trash' })
    ]);
    const RS_H = 118; // two lines of what waits
    const installedCards = screen('installed', 1, [
        card('grid', M + 12, 2),
        panel('iPanel'),
        button('checkAgain', dx + 20, M + 18, 330, 56, 'Check again', 'outline', 21, { vicon: 'refresh' }),
        el('online', 'chips', dx + DW - 20 - ONLINE_W, M + 21, ONLINE_W, 48, { items: '', align: 'right' }),
        text('autoNote', dx + 22, M + 84, DW - 44, 26, '', 20, 'label', DIM),
        el('stIcon', 'appIcon', dx + 20, M + 120, 76, 76, { vicon: 'arrowDown', kind: 'service', colors: '#24456f,#1a2c44' }),
        text('stTitle', dx + 112, M + 120, DW - 132, 42, '', 34, 'bold'),
        text('stSub', dx + 112, M + 166, DW - 132, 28, '', 22, 'label', DIM),
        button('updateAll', dx + 20, M + 212, DW - 40, 62, '', 'primary', 23, { vicon: 'arrowDown', color: BLUE }),
        el('queueLabel', 'note', dx + 20, M + 286, DW - 40, 28, { title: '', text: '', bare: true }),
        // down to the panel's foot while no restart waits under it
        list('queue', dx + 20, M + 318, DW - 40, B - RS_H - 16 - M - 318, { rowH: 76, titleSize: 26, subSize: 19, ctlK: 0.8, empty: '',
            ifHidden: { name: 'rsBox', dy: 0, dh: RS_H + 4 } }),
        // a restart the head unit needs to finish, only while one does
        el('rsBox', 'note', dx + 20, B - RS_H - 4, DW - 40, RS_H, { title: '', text: '', tone: 'amber', hidden: true, size: 21, titleSize: 17, room: 232 }),
        button('restartNow', dx + DW - 20 - 16 - 220, B - RS_H - 4 + (RS_H - 56) / 2, 220, 56, 'Restart now', 'primary', 20,
            { vicon: 'refresh', color: AMBER, hidden: true })
    ]);

    const colW = (CW - 24) / 2;
    const LIST_Y = HEAD + 38;
    // the online state as on Store, after the title; the counts after it
    const installed = screen('installed', 1, [
        title('Installed'),
        el('online', 'chips', X + 150, M + 8, ONLINE_W, 48, { items: '', align: 'left', after: 'title' }),
        text('subtitle', X + 240, M + 24, CW - 240 - 380, 30, '', 23, 'label', DIM, { after: 'online', afterDrawn: true }),
        button('updateAll', R - HB_W, M, HB_W, HB_H, '', 'primary', 25, { vicon: 'arrowDown', color: BLUE }),
        restartNow(R - HB_W, { updateAll: [-HB_W - 16, 0], subtitle: [0, -HB_W - 16] }),
        ...head('appsLabel', X, HEAD + 8, 'APPS'),
        list('apps', X, LIST_Y, colW, B - LIST_Y, { empty: 'No apps installed' }),
        ...head('svcLabel', X + colW + 24, HEAD + 8, 'HEAD-UNIT TOOLS'),
        list('services', X + colW + 24, LIST_Y, colW, B - LIST_Y)
    ]);

    // Settings: the hero (iDrive 7 look: Sources; else Wi-Fi or Internet) over Accounts and Phone access side by side and Network options on the left;
    // USB, Storage, Automatic updates, System information and Restart head unit down the right (store_frame.js spreads
    // those shown over the column); the look and Check now in the header
    const SET_H = 66;
    const LOOK_W = 300;
    const CHECK_W = 300;
    const GAP = 16;
    const TOP_Y = HEAD + 12;
    const body = B - TOP_Y;
    const leftW = Math.round(CW * 0.54);
    const rx = X + leftW + GAP;
    const rw = R - rx;
    const heroH = Math.round((body - 2 * GAP) * 0.43);
    const shortH = Math.round((body - 2 * GAP) * 0.3);
    const halfW = (leftW - GAP) / 2;
    const rowH = Math.floor((body - 5 * GAP) / 6);
    const setCard = (name, x, y, w, h, size) => button(name, x, y, w, h, '', 'setting', size || 27, { subSize: 21 });
    const settings = screen('settings', 3, [
        title('Settings'),
        status('note', X + 230, CW - 230 - LOOK_W - CHECK_W - 40, AMBER),
        el('look', 'tabs', R - CHECK_W - GAP - LOOK_W, M + 2, LOOK_W, SET_H - 4, { items: 'iDrive 7,iDrive 8', sel: 0, style: 'joined', size: 22 }),
        button('checkNow', R - CHECK_W, M, CHECK_W, SET_H, 'Check now', 'tinted', 25, { vicon: 'refresh', color: BLUE }),
        setCard('wifi', X, TOP_Y, leftW, heroH, 28),
        setCard('sources', X, TOP_Y, leftW, heroH, 28),
        setCard('accounts', X, TOP_Y + heroH + GAP, halfW, shortH),
        setCard('phone', X + halfW + GAP, TOP_Y + heroH + GAP, halfW, shortH),
        setCard('network', X, TOP_Y + heroH + shortH + 2 * GAP, leftW, body - heroH - shortH - 2 * GAP),
        setCard('usb', rx, TOP_Y, rw, rowH),
        setCard('storage', rx, TOP_Y + (rowH + GAP), rw, rowH),
        setCard('auto', rx, TOP_Y + 2 * (rowH + GAP), rw, rowH),
        setCard('system', rx, TOP_Y + 3 * (rowH + GAP), rw, rowH),
        setCard('logs', rx, TOP_Y + 4 * (rowH + GAP), rw, rowH),
        button('restart', rx, TOP_Y + 5 * (rowH + GAP), rw, rowH, 'Restart head unit', 'outline', 26, { vicon: 'power' })
    ]);
    // Sources (iDrive 7 look: a page of Settings, Back before its title; else a tab): the sources as rows that fill the page,
    // Add source in the header
    const ADD_W = 360;
    const srcH = B - TOP_Y;
    const sourcesTab = screen('sources', low ? 3 : 2, [
        back(),
        title('Sources', low ? X + 84 : X),
        status('note', X + 230, CW - 230 - ADD_W - 20, AMBER),
        button('addRepo', R - ADD_W, M, ADD_W, SET_H, 'Add source', 'tinted', 25, { vicon: 'plus', color: BLUE }),
        list('repos', X, TOP_Y, CW, srcH, { boxed: true, scrollbar: true, rowH: Math.floor(srcH / Math.max(3, Math.floor(srcH / LIST.rowH))) })
    ]);

    // a component's page: what it is on the left, the versions and the buttons in the panel on the right
    const PW = 470;
    const px = R - PW;
    const lw = px - X - 24;
    const ix = X + 224;
    const secondaryY = B - BTN_H - 14;
    const primaryY = secondaryY - 12 - 84;
    const app = screen('app', 0, [
        back(),
        el('icon', 'appIcon', X + 84, M, 120, 120, { vicon: '', colors: '#3a4352,#232a35' }),
        text('name', ix, M, lw - 224, 72, '', 63, 'bold'),
        text('author', ix, M + 76, lw - 224, 32, '', 27, 'label', DIM),
        el('facts', 'chips', ix, M + 114, lw - 224, 44, { items: '' }),
        text('desc', X, M + 176, lw, 72, '', 27, 'label', TEXT, { wrap: true }),
        list('history', X, M + 256, lw, B - M - 256 - 84, { empty: '' }),
        text('problem', X, B - 76, lw, 76, '', 27, 'label', AMBER, { wrap: true }),
        el('panel', 'rect', px, M, PW, B - M, PANEL),
        text('instLabel', px + 20, M + 16, 200, 28, '', 22, 'label', DIM),
        text('instValue', px + 20, M + 46, 200, 58, '', 46, 'num'),
        text('availLabel', px + 230, M + 16, 220, 28, '', 22, 'label', DIM),
        text('availValue', px + 230, M + 46, 220, 58, '', 46, 'num', BLUE),
        // why it cannot be installed and the like, in full, down to the progress bar's place
        text('notes', px + 20, M + 118, PW - 40, primaryY - 112 - M - 118, '', 25, 'label', AMBER, { wrap: true }),
        // (the full-screen iDrive 7 look: a failure with its code, or being offline, in the progress's place: store_ui.js panelMsg)
        ...(headTabs ? [el('msg', 'note', px + 20, primaryY - 104, PW - 40, 92, { title: '', text: '', tone: 'red' })] : []),
        el('progress', 'progress', px + 20, primaryY - 104, PW - 40, 90, { label: '', right: '', sub: '', value: 0, percent: false,
            size: 24, hidden: true }),
        button('primary', px + 20, primaryY, PW - 40, 84, '', 'primary', 30, { vicon: 'arrowDown', color: BLUE }),
        button('secondary', px + 20, secondaryY, PW - 40, BTN_H, '', 'outline', 28, { vicon: 'trash' })
    ]);

    // the confirm sheet over the page
    const SW = Math.min(1200, CW);
    const SH = 400;
    const sx = X + (CW - SW) / 2;
    const sy = (B + M - SH) / 2;
    const BW = (SW - 100) / 2;
    const confirm = screen('confirm', 0, [
        el('sheet', 'sheet', sx, sy, SW, SH, { radius: 24 }),
        el('icon', 'appIcon', sx + 40, sy + 36, 110, 110, { vicon: '', colors: '#3a4352,#232a35' }),
        text('title', sx + 176, sy + 44, SW - 216, 50, '', 41, 'bold'),
        text('text', sx + 176, sy + 100, SW - 216, 66, '', 26, 'label', DIM, { wrap: true }),
        button('also', sx + 176, sy + 176, SW - 216, 76, '', 'outline', 28, { vicon: 'trash', hidden: true }),
        // Cancel on the left, the action on the right: the controller turned right goes from Cancel (focused first) to it
        button('later', sx + 40, sy + SH - 126, BW, 90, 'Cancel', 'outline', 31),
        button('now', sx + 60 + BW, sy + SH - 126, BW, 90, '', 'primary', 31, { color: BLUE }),
        text('note', sx + 40, sy + SH - 30, SW - 80, 24, '', 21, 'label', DIM, { align: 'center' })
    ]);

    const QR_PW = 430;
    const qx = R - QR_PW;
    const sw = qx - ix - 24;
    // the panel's line above its button (a code's status)
    const codeNoteY = B - BTN_H - 14 - 12 - 56;
    const source = screen('source', 3, [
        back(),
        el('icon', 'appIcon', X + 84, M, 120, 120, { vicon: 'lock', kind: 'service', colors: '#3a4352,#232a35' }),
        text('name', ix, M, sw, 62, '', 53, 'bold'),
        text('state', ix, M + 66, sw, 32, '', 27, 'label', DIM),
        el('facts', 'chips', ix, M + 104, sw, 44, { items: [] }),
        text('desc', X, M + 166, qx - X - 24, B - BTN_H - 24 - M - 166, '', 26, 'label', AMBER, { wrap: true }),
        el('panel', 'rect', qx, M, QR_PW, B - M, PANEL),
        text('appLabel', qx + 20, M + 14, QR_PW - 40, 34, '', 26, 'bold'),
        el('appQr', 'qr', qx + 30, M + 58, QR_PW - 60, QR_PW - 60, { text: '' }),
        text('appUrl', qx + 20, B - 40, QR_PW - 40, 26, '', 17, 'label', DIM),
        // an https source's codes in the panel, Add licence code at its foot
        list('codes', qx + 12, M + 12, QR_PW - 24, codeNoteY - 8 - M - 12, { empty: '' }),
        text('codeNote', qx + 20, codeNoteY, QR_PW - 40, 56, '', 21, 'label', AMBER, { wrap: true }),
        button('addCode', qx + 20, B - BTN_H - 14, QR_PW - 40, BTN_H, 'Add licence code', 'outline', 28, { vicon: 'plus', hidden: true }),
        button('remove', X, B - BTN_H, 420, BTN_H, 'Remove', 'outline', 29, { vicon: 'trash' })
    ]);
    // an offer: what it is on the left, Scan to buy over its buyUrl's QR code, and Enter licence code, in the panel on the right
    const offer = screen('offer', 0, [
        back(),
        el('icon', 'appIcon', X + 84, M, 120, 120, { vicon: '', colors: '#3a4352,#232a35' }),
        text('name', ix, M, sw, 72, '', 63, 'bold'),
        text('author', ix, M + 76, sw, 32, '', 27, 'label', DIM),
        el('facts', 'chips', ix, M + 114, sw, 44, { items: [] }),
        text('desc', X, M + 176, qx - X - 24, B - M - 176 - 84, '', 27, 'label', TEXT, { wrap: true }),
        el('panel', 'rect', qx, M, QR_PW, B - M, PANEL),
        text('qrLabel', qx + 20, M + 12, QR_PW - 40, 32, '', 25, 'bold', TEXT, { align: 'center' }),
        el('qr', 'qr', qx + 50, M + 50, QR_PW - 100, QR_PW - 100, { text: '' }),
        text('note', qx + 20, codeNoteY, QR_PW - 40, 56, '', 21, 'label', AMBER, { wrap: true }),
        button('code', qx + 20, B - BTN_H - 14, QR_PW - 40, BTN_H, 'Enter licence code', 'primary', 28, { vicon: 'plus', color: BLUE }),
        // its status where an app page shows its install's progress label, up to three lines
        text('status', qx + 20, B - BTN_H - 14 - 12 - 84 - 104, QR_PW - 40, 90, '', 24, 'label', TEXT, { wrap: true })
    ]);

    const titleX = X + 84;
    // USB, a page of Settings' Access
    const usb = screen('usb', 3, [back(), title('USB', titleX), after('subtitle', titleX + 130, R - titleX - 130), grid()]);
    const accounts = screen('accounts', 3, [
        back(),
        title('Accounts', titleX),
        after('status', titleX + 260, CW - 360),
        list('list', X, HEAD + 14, Math.min(1100, CW), B - BTN_H - 16 - HEAD - 14, { empty: 'None' }),
        button('signIn', X, B - BTN_H, 520, BTN_H, 'Sign in with GitHub', 'primary', 29, { vicon: 'plus', color: BLUE }),
        button('addToken', X + 544, B - BTN_H, 360, BTN_H, 'Add token', 'outline', 29, { vicon: 'plus' })
    ]);
    const changelog = screen('changelog', 3, [
        back(),
        // the version installed at the title row's right end, where the title leaves room
        text('title', titleX, M + 2, CW - 84 - 440, 60, 'Changelog', 50, 'bold'),
        status('status', R - 420, 420),
        list('list', X, HEAD + 14, CW, B - HEAD - 14, { empty: '', rowH: 52, titleSize: 26, subSize: 24 })
    ]);
    const pick = screen('pick', 3, [
        back(),
        // a repo's name takes what the status leaves
        text('title', titleX, M + 2, CW - 84 - 440, 60, '', 50, 'bold'),
        status('status', R - 420, 420),
        list('list', X, HEAD + 14, Math.min(1100, CW), B - BTN_H - 16 - HEAD - 14, { empty: '' }),
        button('signIn', X, B - BTN_H, 520, BTN_H, 'Sign in with GitHub', 'primary', 29, { vicon: 'plus', color: BLUE }),
        button('addToken', X + 544, B - BTN_H, 360, BTN_H, 'Add token', 'outline', 29, { vicon: 'plus' }),
        button('retry', X, B - BTN_H, 360, BTN_H, 'Try again', 'outline', 29, { vicon: 'refresh' })
    ]);
    // a repo's branches (Branch on its page): Find branch where the status is
    const branches = screen('branches', 3, [
        back(),
        text('title', titleX, M + 2, CW - 84 - 440, 60, '', 50, 'bold'),
        button('search', R - 420, M, 420, 64, 'Find branch', 'outline', 25, { vicon: 'search' }),
        list('list', X, HEAD + 14, Math.min(1100, CW), B - HEAD - 14, { empty: '' })
    ]);
    const QR = Math.min(B - HEAD - 10, 520);
    const login = screen('login', 3, [
        back(),
        title('Sign in with GitHub', titleX),
        el('qr', 'qr', X, HEAD + 10, QR, QR, { text: '' }),
        text('code', X + QR + 40, HEAD + 36, CW - QR - 40, 94, '', 80, 'bold'),
        text('url', X + QR + 40, HEAD + 150, CW - QR - 40, 34, '', 27, 'label', DIM),
        text('status', X + QR + 40, HEAD + 200, CW - QR - 40, 34, '', 27, 'label', DIM),
        button('cancel', X + QR + 40, HEAD + 270, 360, BTN_H, 'Cancel', 'outline', 29)
    ]);
    const PQR = Math.min(B - M, 560);
    const phoneW = CW - PQR - 40;
    const phone = screen('phone', 3, [
        back(),
        title('Phone access', titleX),
        list('toggleRow', X, HEAD + 14, phoneW, LIST.rowH),
        text('url', X, HEAD + 124, phoneW, 130, '', 26, 'label', DIM, { wrap: true }),
        text('error', X, HEAD + 264, phoneW, 130, '', 26, 'label', AMBER, { wrap: true }),
        el('qr', 'qr', R - PQR, M, PQR, PQR, { text: '' })
    ]);
    const internet = screen('internet', 3, [
        back(),
        title('Internet', titleX),
        text('status', X, HEAD + 14, CW, 44, '', 32, 'bold'),
        el('ways', 'ways', X, HEAD + 70, CW, B - HEAD - 70 - 60, { items: [] }),
        text('steps', X, B - 44, CW, 40, '', 23, 'label', DIM)
    ]);
    // the head unit and the versions of everything on it (Settings > System information)
    const information = screen('information', 3, [
        back(),
        title('System information', titleX),
        status('status', titleX + 440, CW - 524),
        list('list', X, HEAD + 14, CW, B - HEAD - 14, { empty: '', rowH: 64, titleSize: 26, subSize: 22 })
    ]);
    // text typed on the drawn keyboard: the text box under the title, the keyboard below
    const FIELD_H = 64;
    const keysY = HEAD + 14 + FIELD_H + 16;
    const type = screen('type', 3, [
        back(),
        title('', titleX),
        el('field', 'field', X, HEAD + 14, CW, FIELD_H, { text: '', caret: true, focus: true, size: 30 }),
        el('keyboard', 'keyboard', X, keysY, CW, B - keysY, { shift: false })
    ]);
    // Wi-Fi: the networks on the left, the state and its buttons in the panel on the right
    const wbY = (k) => B - 14 - (3 - k) * BTN_H - (2 - k) * 12;      // the panel's k-th button slot (0, 1, 2; 2 is empty)
    const wifi = screen('wifi', 3, [
        back(),
        title('Wi-Fi', titleX),
        after('subtitle', titleX + 170, px - titleX - 194),
        list('allow5', X, HEAD + 14, px - X - 24, LIST.rowH),
        list('networks', X, HEAD + 14 + LIST.rowH + 8, px - X - 24, B - HEAD - 22 - LIST.rowH, { empty: '' }),
        el('panel', 'rect', px, M, PW, B - M, PANEL),
        el('icon', 'appIcon', px + 20, M + 20, 96, 96, { vicon: 'wifi', kind: 'service', colors: '#7a808a,#3a3f47' }),
        text('state', px + 132, M + 30, PW - 152, 36, '', 28, 'bold'),
        text('info', px + 132, M + 72, PW - 152, 30, '', 23, 'label', DIM),
        text('note', px + 20, M + 132, PW - 40, wbY(0) - 12 - M - 132, '', 23, 'label', AMBER, { wrap: true }),
        button('power', px + 20, wbY(0), PW - 40, BTN_H, '', 'outline', 28, { vicon: 'wifi' }),
        button('scan', px + 20, wbY(1), PW - 40, BTN_H, 'Scan', 'outline', 28, { vicon: 'refresh' })
    ]);
    const prefer = screen('prefer', 3, [
        back(),
        title('Preferred connection', titleX),
        status('status', R - 420, 420),
        // the ways (4 rows, fewer shown where the box is low: the list scrolls), then Phone over USB, above the menu
        list('list', X, HEAD + 14, Math.min(1100, CW), Math.min(4 * LIST.rowH, B - HEAD - 22 - LIST.rowH), { empty: '' }),
        list('usbPhone', X, HEAD + 22 + Math.min(4 * LIST.rowH, B - HEAD - 22 - LIST.rowH), Math.min(1100, CW), LIST.rowH, { empty: '' })
    ]);
    const proxyW = Math.min(1100, CW);
    const dns = screen('dns', 3, [
        back(),
        title('DNS', titleX),
        status('status', titleX + 200, CW - 300),
        list('rows', X, HEAD + 14, proxyW, B - HEAD - 14, { empty: '', rowH: Math.floor((B - HEAD - 14) / 6) })
    ]);
    const proxy = screen('proxy', 3, [
        back(),
        title('Proxy', titleX),
        list('rows', X, HEAD + 14, proxyW, 2 * LIST.rowH, { empty: '' }),
        text('error', X, HEAD + 14 + 2 * LIST.rowH + 20, proxyW, 130, '', 26, 'label', AMBER, { wrap: true })
    ]);
    // the head unit's storage (Settings > Storage): what is free and used, and its limits, as System information's rows
    const storage = screen('storage', 3, [
        back(),
        title('Storage', titleX),
        status('status', titleX + 260, CW - 344),
        list('list', X, HEAD + 14, CW, B - HEAD - 14, { empty: '', rowH: 64, titleSize: 26, subSize: 22 })
    ]);
    // Preferred connection, DNS and Proxy (Settings > Network options)
    const network = screen('network', 3, [
        back(),
        title('Network options', titleX),
        list('list', X, HEAD + 14, proxyW, B - HEAD - 14, { empty: '' })
    ]);
    const screens = [headTabs ? storeCards : store, app, confirm, headTabs ? installedCards : installed, usb, settings, sourcesTab, source, offer, accounts, changelog, pick,
        branches, login, phone, type, wifi, prefer, dns, proxy, network, internet, information, storage];
    if (TOP) screens.forEach((st) => st.components.forEach((c) => { c.y += TOP; }));
    return { design: { w: W, h: H0 }, screens, full, // full: touch claimed under the strip and in it up to the status icons, in either look (store_drawn.js claims the
        // top-level layout's, whichever look shows: the header tabs had no touch under the iDrive 7 look)
        claims: full ? [{ x: 0, y: TOP, w: W, h: H }, { x: 0, y: 0, w: STATUS_X, h: TOP }] : null };
}

module.exports = { compact };
