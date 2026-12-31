'use strict';
const { t: tr } = require('./i18n.js');
const { gridView, listView } = require('./am_store_widgets.js');
/**
 * What the renderer screens (src/am_screens.js) show, from mgu-updater's
 * state: view(model) -> { screen, values: { element: opts } } for the page on
 * top. No I/O, so tools/test_screens.js checks every page offline. Based on
 * IterioDev's App Manager 2 view (mgu-app-store apps/oap-appmanager/
 * javascript/store_ui.js), fed from the
 * updater's components, sources, accounts, sign-in and phone page.
 *
 * model: { st (the updater's state or null), connected, secret (whether the
 * updater secret is there), version (this Store's), stack (pages; the first
 * { name: 'main' }), tab (store, installed, usb, settings), filter (all,
 * app, tool), sourceFilter (selected ids, empty for all), note (the Sources status line), login ({ waiting, refusal }),
 * webText (the web-url file), accountsNote ({ text, error }: the Accounts
 * status line), pick (the GitHub repo being added: { repo, probe (the
 * updater's answer, null while it looks), tokenNote (Add token's status
 * belongs on its page) }, or null), uplinkNote (the uplink's refusal of the
 * last Wi-Fi or preferred-connection request), actionNote (why the last Remove or Undo update failed:
 * { id, op, error, by }, on that component's page), restartNote (why the last Restart head unit was not
 * sent or was refused), logsNote (the refusal of
 * the last Save logs), held (the Installed lists'
 * rows to keep in this order: { apps, services } ids, and restart: whether
 * its Restart now shows; or null) }.
 *
 * What a press does rides on the values as `act`: on a button's opts, on
 * each nav, grid and list item, on each filter cell (acts). The acts:
 * { do: 'tab', tab }, { do: 'filter', filter }, { do: 'open', page },
 * { do: 'repository', id }, { do: 'repository-page', start },
 * { do: 'back' }, { do: 'check' }, { do: 'install', id }, { do: 'update-all' }, { do: 'cancel', id }, { do: 'cancel-all' },
 * { do: 'remove', id, tools? }, { do: 'restart' }, { do: 'safe-mode-off' },
 * { do: 'source-remove', id }, { do: 'account-remove', id }, { do: 'add-source' },
 * { do: 'add-token' }, { do: 'sign-in' }, { do: 'sign-in-cancel' }, { do: 'phone' },
 * { do: 'pick', channel }, { do: 'pick-retry' }, { do: 'pick-add-token' }, { do: 'key', key } (typeKey),
 * { do: 'wifi-power' }, { do: 'wifi-5ghz' }, { do: 'wifi-scan' }, { do: 'wifi-join', ssid }, { do: 'wifi-password', ssid },
 * { do: 'wifi-forget', ssid }, { do: 'uplink-prefer', kind }, { do: 'usb-phone' }, { do: 'proxy-toggle' }, { do: 'proxy-edit' },
 * { do: 'logs-save' }, { do: 'code-add', source }, { do: 'code-remove', source, id }.
 *
 * Offers (state.offers: apps a source lists without a download) are tiles
 * on Store tagged Not owned (Pending while it has a status), each opening its page (offer: { source, id }):
 * Scan to buy over its buyUrl's QR code, and Enter licence code, which adds a code to its source.
 * An offer with a status shows only that status, where an app page shows its install's progress. A
 * code that unlocks it turns the page into the component's. An https
 * source's page lists its codes (state.sources[].codes), each opening its
 * Remove confirm step, and Add licence code. model.codeNote: { source, text, error }, the last code's
 * progress or refusal, shown on that source's and its offers' pages.
 *
 * The type page ({ name: 'type', title, text, shift, sym, layout, symbols,
 * go, secret, max, min, label }) is text typed on the drawn keyboard: layout 'url'
 * (URLs and tokens, the default) or 'text' (words; with symbols its '#+='
 * page has every printable ASCII symbol), go the Enter key's text, secret
 * shows only the last 4 characters ('password': none), max the length (300), min the length
 * its Enter key takes, label the text box's caption.
 *
 * The Wi-Fi page (wifi) and the preferred connection (prefer) show the
 * uplink's state (state.uplink: mgu-uplink 0.7.0's status.json through the
 * updater) and are there only with its Wi-Fi.
 *
 * The proxy (state.proxy: { on, kind, address, error }, an updater from
 * 0.8.28) is a row in Settings and its page (proxy): on or off, and its
 * address; model.proxyNote is the refusal of the last change.
 */
const { PHASE, percent, rowAction, capacityWarning, statusLine, repositories, sourceLabel, sourceState, sourceActions, sourceChannel, sourceAccount,
    tokenLabel, tokenState, tokenSources, accountsState, loginStatus, loginCode, phoneState, phoneAddress, hmiNames,
    notForUnit, removable, requiredAlone, undoable, setupable, pickOptions, probeStatus, actionRefusal, sourceNames, listed, startPending,
    offersOf, offerFor, componentFor, codeLabel, codeState, sourcesState } = require('./store_view.js');

const GREEN = '#35d07f';
const BLUE = '#3d9bff';
const AMBER = '#ffb020';
const RED = '#ff5a5f';
const TEAL = '#36e0c0';
const DIM = 'dim';
const PALETTE = [['#2d7fd6', '#16588e'], ['#ff4b55', '#a8101c'], ['#ffc24d', '#c77700'], ['#5fb4ff', '#1f5fd0'],
    ['#b48cff', '#6a3fd0'], ['#36e0c0', '#118c78'], ['#5be38e', '#1f9a52'], ['#ff8a4c', '#c4501a']];
const TABS = ['store', 'installed', 'sources', 'settings'];
const FILTERS = ['all', 'app', 'tool'];

const size = (b) => (!b ? '' : b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);
function colors(id) {           // a steady colour per component for its letter tile
    let h = 0;
    for (const ch of String(id)) {
        h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    }
    return PALETTE[h % PALETTE.length].join(',');
}
const plural = (n, word) => tr(`{0} ${word}${n === 1 ? '' : 's'}`, n);
const isTool = (c) => c.kind !== 'app';
/* The version a row would install: a branch's new commit, else its version. */
const target = (c) => c.version;

const rawComps = (m) => (m.connected && m.st && Array.isArray(m.st.components) ? m.st.components : []);
/* The components the Store lists (store_view.js listed). */
function comps(m) {
    return rawComps(m).filter(listed);
}
/* Its title, with its source's name where another listed row has the same title (two sources' DOOM). */
function named(m, c) {
    const name = sourceNames(comps(m), sources(m))(c);
    return name && comps(m).some((o) => o !== c && o.title === c.title) ? `${c.title} (${name})` : c.title;
}
/* A component's page: its row, else (its row's id changed with an install)
 * the row of the same source and listed id, else (its source turned to a
 * stick copying it, or back) the row of its id. */
const pageOf = (c) => ({ name: 'app', id: c.id, source: c.source, listed: c.listedId || c.id });
function rowOf(m, page) {
    // a stick that copies a source offers its rows in turn with it
    const usb = (id) => (sources(m) || []).some((s) => s.id === id && s.usb);
    // a component removed on its page stays there, though no longer listed
    const all = comps(m).concat(rawComps(m).filter((c) => !listed(c)));
    return all.find((c) => c.id === page.id && (!page.source || c.source === page.source)) ||
        all.find((c) => page.source && c.source === page.source && (c.listedId || c.id) === page.listed) ||
        all.find((c) => c.id === page.id && (usb(c.source) || usb(page.source))) || null;
}
function sources(m) {
    return m.connected && m.st && Array.isArray(m.st.sources) ? m.st.sources : null;
}
/* The offers the Store lists (store_view.js offersOf). */
function offers(m) {
    return m.connected && m.st ? offersOf(m.st) : [];
}
/* An offer's page: its offer, else (a code unlocked it) null. */
function offerOf(m, page) {
    return offerFor(offers(m), page);
}
/* The component in an offer page's place (store_view.js componentFor). */
function unlockedOf(m, page) {
    return componentFor(comps(m), page);
}
function tokens(m) {
    return m.connected && m.st && Array.isArray(m.st.tokens) ? m.st.tokens : null;
}
function find(list, id) {
    return (list || []).find((x) => x.id === id) || null;
}
const busyOf = (m) => (m.connected && m.st ? m.st.busy : null);

/* The Restart buttons show while the updater is there and not restarting
 * the unit (one before 0.1.4 reports no rebooting). */
function restartShown(m) {
    return !!(m.connected && m.st && m.st.rebooting === false);
}

/* They can be pressed while nothing installs, updates, is removed or waits
 * to; greyed out otherwise. */
function canRestart(m) {
    return restartShown(m) && !m.st.busy && !rawComps(m).some((c) => c.queued);
}

/* Restart now on Store and Installed while a listed component waits for a
 * restart (an installed tool, or an iDrive 8 app change queued for the next
 * start): it opens Restart head unit's confirm step. Greyed out while an
 * install runs or waits, it keeps its place in the focus order, so the rows
 * after it keep theirs (the focus is their index). keep: shown or not as
 * drawn (Installed's held rows). */
function restartNow(m, keep) {
    return restartShown(m) && (typeof keep === 'boolean' ? keep : comps(m).some((c) => c.pendingReboot))
        ? button(tr("Restart now"), { do: 'open', page: { name: 'confirm', kind: 'restart' } },
            { vicon: 'refresh', style: 'primary', color: BLUE, disabled: !canRestart(m), keepPlace: true })
        : hidden;
}

/* Leave safe mode on Store while the deploy tool's safe mode keeps our
 * tools off and nothing installs (the widget start screen's rule); Restart
 * now gives it its place meanwhile. */
function safeModeOff(m) {
    return m.connected && m.st && m.st.safeMode && !m.st.busy
        ? button(tr("Leave safe mode"), { do: 'safe-mode-off' }, { vicon: 'unlock', style: 'primary', color: BLUE })
        : hidden;
}

/* Why the last restart failed or was refused, beside Restart head unit. */
function restartFailed(m) {
    const st = m.connected ? m.st : null;
    const why = (st && st.rebootError) || m.restartNote;
    return why && !(st && st.busy) ? tr("Restart failed: {0}", why) : null;
}

/* The icon fields of a component: its picture (components[].icon, a file
 * the Store reads), else a letter tile; tools round. */
/* The head-unit tools' logos (kit_vicons.js), where a tool brings no picture of its own. */
const TOOL_ICONS = { 'mgu-render': 'layers', 'idrive7-renderd': 'layers', 'mgu-renderd': 'layers', 'mgu-updater': 'refresh',
    'mgu-deploy': 'box', 'mgu-python': 'python', 'mgu-uplink': 'tether', 'app-privacy': 'shield', 'mgu-inputgate': 'knob',
    'carplay-multitouch': 'touch', 'display-bridge': 'display' };
function iconOf(c) {
    return { icon: c.icon ? `key:${c.icon}` : '', vicon: c.icon ? '' : TOOL_ICONS[c.id] || '', letter: String(c.title || c.id || '?')[0], kind: isTool(c) ? 'service' : 'app',
        colors: colors(c.id), badge: '', progress: -1 };
}

/* A tile's second line, its colour, badge and progress. */
function tileState(c, busy) {
    if (busy && busy.id === c.id) {
        const p = busy.phase === 'download' ? percent(busy) : -1;
        return { sub: p >= 0 ? tr("Downloading {0} %", p) : tr(PHASE[busy.phase] || 'Installing'), subColor: BLUE, badge: '',
            progress: p >= 0 ? p / 100 : 1 };
    }
    if (c.queued) {
        return { sub: tr("Waiting"), subColor: AMBER, badge: 'queued', progress: -1 };
    }
    if (notForUnit(c)) {
        return { sub: tr("Not for this head unit"), subColor: AMBER, badge: c.installed ? 'installed' : '', progress: -1 };
    }
    if (c.blocked) {
        return c.installed ? { sub: tr("Installed"), subColor: GREEN, badge: 'installed', progress: -1 }
            : { sub: tr("Not installable"), subColor: AMBER, badge: '', progress: -1 };
    }
    if (c.error) {
        return { sub: tr("Failed"), subColor: RED, badge: '', progress: -1 };
    }
    if (startPending(c)) {
        return { sub: tr("Restart pending"), subColor: AMBER, badge: c.installed ? 'installed' : '', progress: -1 };
    }
    if (c.status === 'update') {
        return { sub: tr("Update {0}", target(c)), subColor: BLUE, badge: 'update', progress: -1 };
    }
    if (c.installed && c.repair) {
        return { sub: tr("Not working"), subColor: AMBER, badge: 'installed', progress: -1 };
    }
    if (setupable(c, busy)) {
        return { sub: tr("Needs setup"), subColor: AMBER, badge: 'installed', progress: -1 };
    }
    if (c.status === 'available') {
        return { sub: [c.version, size(c.size)].filter(Boolean).join(' · '), subColor: DIM, badge: '', progress: -1 };
    }
    if (c.pendingReboot) {
        return { sub: tr("Restart pending"), subColor: AMBER, badge: 'installed', progress: -1 };
    }
    return { sub: tr("Installed"), subColor: GREEN, badge: 'installed', progress: -1 };
}

/* Whether something runs or waits on the component, as tileState tells it:
 * its install or removal, a queued one, a failure, a restart pending, an
 * update, or its setup. */
function pending(c, busy) {
    if ((busy && busy.id === c.id) || c.queued) {
        return true;
    }
    return !notForUnit(c) && !c.blocked && !!(c.error || startPending(c) || c.status === 'update' || c.pendingReboot || setupable(c, busy));
}

/* A tile; name: its screen's sourceNames. */
function tile(m, c, busy, name) {
    return Object.assign(iconOf(c), { id: c.id, title: c.title, src: name(c), act: { do: 'open', page: pageOf(c) } }, tileState(c, busy));
}

/* What a USB stick offers that can be installed: new and updated packages. */
function usbNew(m) {
    const usbIds = (sources(m) || []).filter((s) => s.usb).map((s) => s.id);
    return comps(m).filter((c) => usbIds.indexOf(c.source) >= 0 && (c.status === 'available' || c.status === 'update') &&
        !notForUnit(c) && !c.blocked && !startPending(c)).length;
}

/* The menu: Store, Installed, then in the iDrive 7 look Wi-Fi (opens the Wi-Fi page over the tab shown; Internet without the
 * uplink's Wi-Fi) and Settings (with
 * what a USB stick newly offers: its Sources and USB are there), in the iDrive 8 look the Sources tab (with it) and Settings. */
function nav(m, sel) {
    const updates = comps(m).filter((c) => c.status === 'update' && !notForUnit(c) && !c.blocked && !startPending(c)).length;
    const id7 = lookOf(m) === 'id7', fresh = usbNew(m) || '';
    return { sel, items: [[tr("Store"), 'grid', ''], [tr("Installed"), 'check', updates || ''],
        id7 ? (wifiOf(m) || (m.stack[m.stack.length - 1] || {}).name === 'wifi' ? ['Wi-Fi', 'wifi', ''] : ['Internet', 'tether', '']) : [tr("Sources"), 'sources', fresh], [tr("Settings"), 'gear', id7 ? fresh : '']]
        .map(([label, vicon, badge], i) => (id7 && i === 2 ? { id: 'wifi', label, vicon, badge: '', act: { do: 'open', page: { name: vicon === 'wifi' ? 'wifi' : 'internet' }, root: true } }
            : { id: TABS[i], label, vicon, badge: String(badge), act: { do: 'tab', tab: TABS[i] } })) };
}

const hidden = { hidden: true };
const button = (text, act, extra) => Object.assign({ hidden: false, disabled: false, text, act, vicon: '' }, extra);

/* ---- the tabs ---- */

/* Store's and Installed's online state: Online, Offline, or Checking while the updater checks its sources. */
function onlineChip(m) {
    const checking = !!(m.connected && m.st && m.st.catalog && m.st.catalog.checking);
    return { items: !m.connected ? [] : checking ? [{ text: tr("Checking"), color: BLUE, dot: true }]
        : m.st && m.st.online ? [{ text: tr("Online"), color: GREEN, dot: true }] : [{ text: tr("Offline"), color: AMBER, dot: true }] };
}

/* A card's button for the component's state (store_compact.js's cards). */
function cardButton(c, busy) {
    if (busy && busy.id === c.id) return { kind: 'busy', text: busy.phase === 'download' ? `${percent(busy)} %` : tr(PHASE[busy.phase] || 'Installing') };
    if (c.queued) return { kind: 'wait', text: tr("Waiting") };
    if (notForUnit(c) || (c.blocked && !c.installed)) return { kind: 'muted', text: tr("Not installable") };
    if (c.error) return { kind: 'fix', text: errorCode(c.error) === 'FAILED' ? tr("Failed") : `${tr("Failed")} · ${errorCode(c.error)}` };
    if (startPending(c) || c.pendingReboot) return { kind: 'warn', text: tr("Restart pending") };
    if (c.status === 'update') return { kind: 'update', text: tr("Update") };
    if ((c.installed && c.repair) || setupable(c, busy)) return { kind: 'warn', text: tr("Needs setup") };
    if (c.status === 'available') return { kind: 'get', text: tr("Install") };
    return { kind: 'ok', text: tr("Installed") };
}
/* A failure's kind, for its code: what part of an install it stopped in, from the updater's words. */
function errorCode(e) {
    // ("head unit" names the car's screen, not a step of the install)
    const s = String(e || '').toLowerCase().replace(/head[- ]unit/g, '');
    return /download|fetch|http|network|timed out|socket|dns|tls|connect/.test(s) ? 'DOWNLOAD'
        : /space|enospc|disk|\bfull\b/.test(s) ? 'SPACE'
            : /verif|hash|checksum|signature|integrity/.test(s) ? 'VERIFY'
                : /build|sdk|link|compile|exit \d/.test(s) ? 'BUILD'
                    : /requires|needs .* (newer|first)|depend/.test(s) ? 'REQUIRES'
                        : /deploy|install|\bunit\b|service|systemd/.test(s) ? 'INSTALL' : 'FAILED';
}
/* The message in a panel's progress place (the full-screen iDrive 7 look): being offline (also over a download that waits
 * for it: offline set, the progress then hidden), a failure's code (keep: the page keeps its reason), or why it cannot be
 * installed (v.notes). */
function panelMsg(m, c, v, mine) {
    const offline = !!(m.connected && m.st && !m.st.online && !(m.st.catalog && m.st.catalog.checking));
    if (offline && (c.status === 'update' || c.status === 'available' || mine || c.queued)) {
        return { title: tr("Offline"), text: tr("No internet: Settings > Internet shows how to connect the car"), tone: 'amber', offline: true };
    }
    // a failure's code only: the page shows its reason in full above the description
    if (c.error && !mine) return { title: `${tr("Failed")} · ${errorCode(c.error)}`, text: '', tone: 'red', keep: true };
    if (v.notes.text) return { title: '', text: v.notes.text, tone: 'amber' };
    if (c.problem) return { title: '', text: c.problem, tone: 'amber' };
    return { title: '', text: '' };
}
/* An install's main button in the panels in the selection colour (the iDrive 7 look's red), as the cards' Install. */
const red = (b) => (b && !b.hidden && b.style === 'primary' ? Object.assign({}, b, { color: '' }) : b);

/* The Store page's panel: the picked component (m.sel; the first card while none is, or it is no longer shown) as its own
 * page has it, laid out for the panel: d<name>. */
function storePanel(m, list, busy) {
    const c = find(list, m.sel) || list[0];
    if (!c) return { selId: null, dPanel: {}, dName: { text: '' }, dIcon: hidden, dAuthor: { text: '' }, dFacts: { items: [] },
        dDesc: { text: m.connected ? tr("Nothing here") : statusLine(null, false, m.secret) }, dNews: { title: '', text: '' }, dLog: hidden, dMsg: { title: '', text: '' }, dProgress: hidden, dPrimary: hidden, dSecondary: hidden };
    const v = appView(m, { name: 'app', id: c.id }), mine = busy && busy.id === c.id;
    const h = m.history && m.history.id === c.id ? m.history : null, top = h && h.items.length ? h.items[0] : null;
    // a source's changes (rev: commits, newest first): the newest few, with the newest one's date; a release's: its notes
    const news = !top ? { title: tr("What's new"), loading: !h || h.status === 'loading', text: !h || h.status === 'loading' ? tr("Loading history") : h.status === 'offline'
        ? tr("History needs internet") : tr("No history") }
        : top.rev ? { title: [tr("What's new"), top.date].filter(Boolean).join(' · '), text: h.items.slice(0, 5).map((it) => `- ${it.title}`).join('\n') }
            : { title: `${tr("What's new")} · ${top.title}`, text: String(top.text || '').split('\n').map((l) => l.replace(/^\s*[-*] /, '- ')).filter((l) => l.trim()).join('\n') };
    const msg = panelMsg(m, c, v, mine), offline = msg.offline;
    const progress = msg.text && offline ? hidden : v.progress;
    // Full changelog in the box's corner; the box over a message or the progress only down to it
    Object.assign(news, { titleRoom: 230, short: (msg.title || msg.text) || (progress && !progress.hidden) ? 112 : 0 });
    const facts = [{ text: c.version }, c.size && { text: size(c.size) }, { text: isTool(c) ? tr("Tool") : tr("App"), color: isTool(c) ? TEAL : BLUE }].filter(Boolean);
    return {
        selId: c.id,
        // the panel lit in the app's own colour from its top (the iDrive 7 look)
        dPanel: { tint: String(v.icon.colors || '').split(',')[0] },
        dIcon: Object.assign({}, v.icon, { hidden: false }),
        dName: v.name,
        dAuthor: v.author,
        dFacts: { items: facts },
        dDesc: { text: c.description || '' },
        dNews: news,
        dLog: button(tr("Full changelog"), { do: 'open', page: { name: 'changelog', id: c.id } }, { style: 'outline' }),
        dMsg: msg,
        dProgress: progress,
        dPrimary: red(v.primary),
        dSecondary: v.secondary
    };
}

function storeView(m, page) {
    const busy = busyOf(m);
    const busyRow = busy && find(comps(m), busy.id);
    // the status line names a row as the tiles tell it apart
    const st = m.st && Object.assign({}, m.st, { components: m.st.components.map((c) => (listed(c) ? Object.assign({}, c, { title: named(m, c) }) : c)) });
    // the funnel's sources (two or more that are not USB sticks): what they offer, none picked: everything
    const choices = repositories(sources(m));
    const selected = choices.length > 1 ? m.sourceFilter || [] : [];
    const fromPicked = (c) => !selected.length || selected.includes(c.source);
    const matches = (c) => fromPicked(c) && (m.filter === 'all' || (m.filter === 'app' ? !isTool(c) : isTool(c)));
    const shown = comps(m).filter(matches);
    // what is not on the car yet first, then what is, then what cannot be installed; each group in its usual order
    const cannot = (c) => !c.installed && (c.blocked || notForUnit(c));
    const list = shown.filter((c) => !c.installed && !cannot(c)).concat(shown.filter((c) => c.installed), shown.filter(cannot));
    const name = sourceNames(list, sources(m));
    const offered = offers(m).filter(matches);
    const sourceFilter = choices.length > 1 ? button(tr("Sources"), { do: 'open', page: { name: 'repositories' } }, { count: selected.length }) : hidden;
    const sourceList = page && page.name === 'repositories' ? repositoryRows(choices, selected, page.start || 0) : null;
    // the status line: a storage warning (capacityWarning) in amber
    const status = m.connected ? statusLine(st, true, true, m.restartNote) : statusLine(null, false, m.secret, m.restartNote);
    const statusColor = status && status === capacityWarning(st && st.capacity) ? AMBER : DIM;
    const checking = !!(m.connected && m.st && m.st.catalog && m.st.catalog.checking);
    const online = m.connected && m.st && m.st.online;
    if (m.cards && lookOf(m) === 'id7') {
        const picked = comps(m).filter(fromPicked);
        const counts = { all: picked.length, app: picked.filter((c) => !isTool(c)).length, tool: picked.filter(isTool).length };
        const panelV = storePanel(m, list, busy), run = runProgress(m, busy);
        return Object.assign({
            filter: { sel: Math.max(0, FILTERS.indexOf(m.filter)), acts: FILTERS.map((f) => ({ do: 'filter', filter: f })),
                items: [`${tr("All")} ${counts.all}`, `${tr("Apps")} ${counts.app}`, `${tr("Tools")} ${counts.tool}`].join(',') },
            online: onlineChip(m),
            // (offline: the chip says so, the panel how to connect)
            subtitle: m.connected && !checking && !online ? { text: '', bar: null }
                : run ? { text: '', bar: run.value, barText: run.text } : { text: status, color: statusColor, bar: null },
            sourceFilter,
            sourceList,
            safeModeOff: safeModeOff(m),
            restartNow: safeModeOff(m).hidden ? restartNow(m) : hidden,
            grid: { items: list.map((c) => Object.assign(tile(m, c, busy, name), {
                act: { do: 'select', id: c.id }, selected: c.id === panelV.selId, btn: cardButton(c, busy), state: '',
                src: [name(c), c.installed && c.status === 'update' ? `${c.installed} > ${target(c)}` : c.installed || c.version, !c.installed && c.size ? size(c.size) : '']
                    .filter(Boolean).join(' · ') })).concat(offered.map((o) => Object.assign(offerTile(m, o), {
                selected: false, btn: { kind: 'muted', text: offerTag(o) }, state: '' }))),
            empty: m.connected ? tr("Nothing here") : '' }
        }, panelV);
    }
    return {
        title: { text: tr("Store") },
        subtitle: busyRow ? { text: `${busy.phase === 'download' ? tr("Downloading {0} %", percent(busy)) : tr(PHASE[busy.phase] || 'Installing')} · ${named(m, busyRow)}`, color: BLUE }
            : m.connected && !checking && !online ? { text: tr("No internet: Settings > Internet shows how to connect the car"), color: AMBER }
                : { text: status, color: statusColor },
        filter: { sel: Math.max(0, FILTERS.indexOf(m.filter)), acts: FILTERS.map((f) => ({ do: 'filter', filter: f })) },
        online: onlineChip(m),
        safeModeOff: safeModeOff(m),
        restartNow: safeModeOff(m).hidden ? restartNow(m) : hidden,
        sourceFilter,
        sourceList,
        grid: { items: list.map((c) => tile(m, c, busy, name)).concat(offered.map((o) => offerTile(m, o))), empty: m.connected ? tr("Nothing here") : '' }
    };
}

/* The chooser's 24 host buttons include All sources and up to two range links. */
function repositoryRows(choices, selected, start) {
    const count = 21;
    const link = (at) => ({ title: `${at + 1}–${Math.min(at + count, choices.length)} / ${choices.length}`,
        direction: at < start ? 'left' : 'right', act: { do: 'repository-page', start: at } });
    const items = [{ title: tr("All sources"), checked: !selected.length, all: true, act: { do: 'repository', id: null } }];
    if (start) {
        items.push(link(start - count));
    }
    const counts = Object.create(null);
    counts[items[0].title] = 1;
    choices.forEach((s) => {
        const name = sourceLabel(s);
        counts[name] = (counts[name] || 0) + 1;
    });
    choices.slice(start, start + count).forEach((s) => {
        const name = sourceLabel(s);
        const title = counts[name] > 1 ? `${name} (${s.id})` : name;
        items.push({ title, checked: selected.includes(s.id), act: { do: 'repository', id: s.id } });
    });
    if (start + count < choices.length) {
        items.push(link(start + count));
    }
    return items;
}

/* An offer's tag on its tile and page: Pending while it has a status (shown in full on its page), else Not owned. */
const offerTag = (o) => (o.status ? tr("Pending") : tr("Not owned"));

/* An offer's tile: its picture or letter, its source's name, its tag. */
function offerTile(m, o) {
    return Object.assign(iconOf(o), { id: `offer:${o.source}:${o.id}`, title: o.title, src: sourceNames([o], sources(m))(o),
        act: { do: 'open', page: { name: 'offer', source: o.source, id: o.id } }, sub: offerTag(o), subColor: AMBER });
}

/* Every install or update running now and waiting, as one progress: the most of them seen since the last time none ran
 * (runMax), so a finished one counts as done; null while none runs. */
let runMax = 0;
function runProgress(m, busy) {
    const left = comps(m).filter((c) => (busy && busy.id === c.id) || c.queued);
    if (!left.length) { runMax = 0; return null; }
    runMax = Math.max(runMax, left.length);
    const cur = busy && find(comps(m), busy.id), p = busy && busy.phase === 'download' ? percent(busy) : busy ? 100 : 0, done = runMax - left.length;
    return { value: (done + p / 100) / runMax, text: `${tr("Updating {0} of {1}", done + 1, runMax)}${cur ? ' · ' + named(m, cur) : ''} · ${p} %` };
}

// Cancel all while the updater can cancel something waiting (the one running goes on), in Restart now's place
// beside Update all: no restart can start while something waits
// (held rows: only where the slot was drawn)
function cancelAll(m) {
    return (!m.held || m.held.restart) && restartShown(m) && comps(m).some((c) => c.cancellable) ? button(tr("Cancel all"), { do: 'cancel-all' }, { vicon: 'back', style: 'outline' }) : null;
}

function installedView(m) {
    const busy = busyOf(m);
    // the ones something runs or waits on first, each part in the catalog's order; the rows held (m.held) where they were drawn
    const installed = comps(m).filter((c) => c.installed);
    const all = installed.filter((c) => pending(c, busy)).concat(installed.filter((c) => !pending(c, busy)));
    const keep = (list, ids) => (!ids ? list : list.filter((c) => ids.indexOf(c.id) >= 0).sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id))
        .concat(list.filter((c) => ids.indexOf(c.id) < 0)));
    const apps = keep(all.filter((c) => !isTool(c)), m.held && m.held.apps);
    const tools = keep(all.filter(isTool), m.held && m.held.services);
    const updates = all.filter((c) => c.status === 'update' && rowAction(c, busy) === 'install');
    const name = sourceNames(all, sources(m));
    const item = (c) => {
        const s = tileState(c, busy);
        const up = c.status === 'update' && s.badge === 'update';
        const open = { do: 'open', page: pageOf(c) };
        return Object.assign(iconOf(c), { id: c.id, title: c.title, act: open,
            sub: [up ? (c.installed === c.version ? `${c.installed} · ${tr('new build')}` : `${c.installed} → ${target(c)}`) : `${c.installed}${isTool(c) ? tr(' · tool') : ''}`, name(c)].filter(Boolean).join(' · '), subColor: up ? BLUE : DIM,
            // the Update chip only says so: the row opens the page, whose button updates (Update all for all)
            right: up ? 'chip:' + tr('Update') : s.sub !== tr("Installed") ? `chip:${s.sub}` : 'chevron', chipColor: up ? BLUE : s.subColor,
            chipAct: null, progress: busy && busy.id === c.id ? s.progress : -1 });
    };
    if (m.cards && lookOf(m) === 'id7') return installedCards(m, all, busy, name, updates);
    return {
        title: { text: tr("Installed") },
        online: onlineChip(m),
        // while updates run, their progress in the counts' place (the counts come back after)
        subtitle: (() => { const r = runProgress(m, busy); return r ? { text: '', bar: r.value, barText: r.text }
            : { text: `${plural(apps.length, 'app')} · ${plural(tools.length, 'tool')}`, bar: null, barText: '' }; })(),
        // updates: install them all; none: look for new ones (the updater's check, as Settings' Check now)
        updateAll: updates.length ? button(tr("Install all updates ({0})", updates.length), { do: 'update-all' }, { vicon: 'arrowDown', style: 'primary', color: BLUE })
            : m.connected && m.st ? button(m.noNet ? tr("No internet") : m.st.catalog && m.st.catalog.checking ? tr("Checking") : tr("Check for updates"), { do: 'check' },
                { vicon: m.noNet ? 'warning' : 'refresh', style: 'outline', color: m.noNet ? AMBER : undefined })
                : hidden,
        apps: { items: apps.map(item), empty: tr("None") },
        restartNow: cancelAll(m) || restartNow(m, m.held ? m.held.restart : undefined),
        services: { items: tools.map(item), empty: tr("None"), rowH: 120 }
    };
}

/* Installed in the full-screen iDrive 7 look: what needs attention (runs, waits, failed, an update, a restart) and what is
 * up to date as cards, two a row, each part under its heading; the panel: Check again, the updates' state and queue, and
 * a restart only while the head unit needs one. */
function installedCards(m, all, busy, name, updates) {
    const need = all.filter((c) => pending(c, busy)), ok = all.filter((c) => !pending(c, busy));
    const items = [];
    const part = (list, head) => {
        list.forEach((c, i) => {
            const s = tileState(c, busy);
            items.push(Object.assign(iconOf(c), { id: c.id, title: c.title, act: { do: 'open', page: pageOf(c) },
                // an update's versions, also while it waits in the queue or runs
                src: [name(c), c.status === 'update' && c.installed !== target(c) ? `${c.installed} > ${target(c)}` : c.installed, isTool(c) ? tr("Tool") : ''].filter(Boolean).join(' · '),
                btn: s.sub === tr("Installed") ? { kind: 'plain', text: tr("Up to date") } : cardButton(c, busy),
                progress: busy && busy.id === c.id ? s.progress : -1, head: i === 0 ? head : '', count: i === 0 ? list.length : '' }));
        });
        if (items.length % 2) items.push({ id: `blank${items.length}`, blank: true });
    };
    part(need, tr("Needs attention"));
    part(ok, tr("Up to date"));
    // in the order the updater takes them (mgu-updater next()): the one running, the rest, then the updater's own
    // update (it restarts the updater), then the Store's (it closes the Store)
    const lastOf = (c) => (busy && busy.id === c.id ? 0 : c.id === 'mgu-updater' ? 2 : c.id === 'robertn_store' ? 3 : 1);
    const queue = all.filter((c) => (busy && busy.id === c.id) || c.queued).map((c, i) => [c, i])
        .sort((a, b) => lastOf(a[0]) - lastOf(b[0]) || a[1] - b[1]).map(([c]) => c);
    const run = runProgress(m, busy);
    const restart = restartNow(m, m.held ? m.held.restart : undefined);
    const checking = !!(m.st && m.st.catalog && m.st.catalog.checking);
    const waiting = all.filter((c) => c.pendingReboot || startPending(c)).map((c) => c.title);
    return {
        grid: { items, empty: m.connected ? tr("None") : '' },
        iPanel: {},
        checkAgain: m.connected && m.st ? button(m.noNet ? tr("No internet") : checking ? tr("Checking") : tr("Check for updates"), { do: 'check' },
            { vicon: m.noNet ? 'warning' : 'refresh', style: 'outline', color: m.noNet ? AMBER : undefined, disabled: checking }) : hidden,
        autoNote: { text: tr("Checks automatically when online") },
        online: onlineChip(m),
        stIcon: { vicon: queue.length ? 'arrowDown' : updates.length ? 'arrowDown' : 'check', kind: 'service',
            colors: queue.length || updates.length ? '#24456f,#1a2c44' : '#1f5a3a,#173f2a', badge: '', progress: run ? run.value : -1 },
        stTitle: { text: queue.length ? tr("Updating…") : updates.length ? tr("Install all updates ({0})", updates.length) : tr("Up to date") },
        stSub: { text: queue.length ? (run ? run.text : '') : updates.length ? `${updates.length} · ${updates.map((c) => c.title).join(', ')}`
            : `${plural(all.filter((c) => !isTool(c)).length, 'app')} · ${plural(all.filter(isTool).length, 'tool')}` },
        // the updates not queued yet (an automatic update runs one at a time): all of them now, at full speed; with none
        // left, Cancel all for the queue
        updateAll: updates.length ? button(tr("Install all updates ({0})", updates.length), { do: 'update-all' }, { vicon: 'arrowDown', style: 'primary', color: '' })
            : queue.length ? cancelAll(m) || button(tr("Updating…"), null, { vicon: 'arrowDown', style: 'outline', disabled: true })
                : hidden,
        queueLabel: { title: queue.length ? tr("Queue") : '', text: '', bare: true },
        queue: { items: queue.map((c) => {
            const mine = busy && busy.id === c.id;
            return Object.assign(iconOf(c), { id: `q${c.id}`, title: c.title, act: { do: 'open', page: pageOf(c) },
                right: 'chip:' + (mine ? (busy.phase === 'download' ? `${percent(busy)} %` : tr(PHASE[busy.phase] || 'Installing')) : tr("Waiting")),
                chipColor: mine ? BLUE : AMBER, progress: mine ? (busy.phase === 'download' ? percent(busy) / 100 : 1) : -1 });
        }), empty: '' },
        rsBox: restart.hidden ? { hidden: true } : { hidden: false, title: tr("Restart to finish"), text: waiting.join(', '), tone: 'amber' },
        restartNow: restart.hidden ? restart : Object.assign({}, restart, { color: AMBER })
    };
}

function usbView(m) {
    const busy = busyOf(m);
    const usb = (sources(m) || []).filter((s) => s.usb);
    const ids = usb.map((s) => s.id);
    const list = comps(m).filter((c) => ids.indexOf(c.source) >= 0);
    const name = sourceNames(list, sources(m));
    return {
        title: { text: 'USB' },
        subtitle: { text: usb.length ? `${usb.map(sourceLabel).join(', ')} · ${plural(list.length, 'package')}` : '' },
        grid: { items: list.map((c) => tile(m, c, busy, name)), empty: usb.length ? tr("Nothing here") : tr("No USB stick") }
    };
}

function sourceRow(s) {
    const status = sourceState(s);
    const bad = [tr("Sign in"), tr("Error"), tr("Offline")].indexOf(status) >= 0;
    const line = [sourceChannel(s), sourceAccount(s), typeof s.components === 'number' ? plural(s.components, 'component') : '']
        .filter(Boolean).join(' · ');
    return { id: s.id, title: sourceLabel(s), sub: bad || status === tr("Checking") ? status : line || status,
        subColor: bad ? AMBER : status === tr("Checking") ? BLUE : DIM, plain: true,
        vicon: bad ? 'warning' : s.usb ? 'usb' : s.auth ? 'lock' : 'unlock', iconColor: bad ? AMBER : GREEN,
        right: 'chevron', act: { do: 'open', page: { name: 'source', id: s.id } } };
}

function storageSize(bytes) {
    if (!Number.isFinite(bytes)) return '–';
    if (bytes < 1048576) return bytes ? '< 1 MiB' : '0 MiB';
    return bytes < 1073741824 ? `${Math.floor(bytes / 1048576)} MiB` : `${(bytes / 1073741824).toFixed(1)} GiB`;
}

/* Settings > Storage: the updater's capacity (st.capacity) as System information's rows, one per partition (data
   /var/opt, system /) with the space left in the chip, then the app IDs; a low one in amber. */
function storageView(m) {
    const c = (m.connected && m.st && m.st.capacity) || {};
    const u = c.uids || {};
    const items = [];
    const row = (id, title, value, low, sub, subLow) => items.push({ id, title, plain: true, right: `chip:${value}`, chipColor: low ? AMBER : DIM,
        sub, subColor: subLow ? AMBER : DIM });
    const volume = (id, title, v) => row(id, title, storageSize(v.available), v.lowSpace,
        [`${tr("Used")} ${storageSize(v.used)}`, `${tr("Reserved")} ${storageSize(v.reserved)}`,
            `${tr("Free file slots")} ${Number.isFinite(v.filesFree) ? v.filesFree : '–'}`].join(' · '), v.lowFiles);
    volume('data', `${tr("Data")}  (/var/opt)`, c);
    volume('system', `${tr("System")}  (/)`, c.system || {});
    row('ids', tr("Free app IDs"), u.size ? `${u.free} / ${u.size}` : '–', u.free === 0);
    row('held', tr("Unregistered IDs"), Number.isFinite(u.held) ? String(u.held) : '–');
    const warning = capacityWarning(c);
    return { title: { text: tr("Storage") }, status: { text: warning || '', color: AMBER }, list: { items, empty: '' } };
}

/* Settings > Network options: the preferred connection (and Phone over USB on its page) with an uplink that has Wi-Fi,
 * DNS and the proxy, each opening its page. */
function networkRows(m) {
    const rows = [];
    if (wifiOf(m)) {
        rows.push({ id: 'prefer', title: tr("Preferred connection"), sub: groupLabel(m.st.uplink.preferred || ''), plain: true,
            vicon: 'route', iconColor: 'text', right: 'chevron', act: { do: 'open', page: { name: 'prefer' } } });
    }
    const dns = dnsOf(m);
    if (dns) {
        rows.push({ id: 'dns', title: 'DNS', sub: dnsLabel(dns), plain: true, vicon: 'route', iconColor: 'text',
            right: 'chevron', act: { do: 'open', page: { name: 'dns' } } });
    }
    const px = proxyOf(m);
    if (px) {
        rows.push({ id: 'proxy', title: tr("Proxy"), sub: !px.on ? tr("Off") : px.error ? tr("Error") : px.address,
            subColor: px.error ? AMBER : DIM, plain: true, vicon: 'route', iconColor: px.error ? AMBER : 'text',
            right: 'chevron', act: { do: 'open', page: { name: 'proxy' } } });
    }
    return rows;
}

function settingsView(m) {
    const st = m.st;
    const checking = !!(st && st.catalog && st.catalog.checking);
    const srcs = sources(m);
    const toks = tokens(m);
    const web = m.connected && st && st.web && typeof st.web === 'object' ? st.web : null;
    const open = (name) => ({ do: 'open', page: { name } });
    const setting = (title, act, vicon, sub, extra) => button(title, act, Object.assign({ style: 'setting', vicon, sub: sub || '', subColor: DIM }, extra));
    // the hero: Wi-Fi with an uplink that has it (what it is joined to), else Internet (the ways to get online)
    const w = wifiOf(m), line = w && wifiLine(w), online = !!(st && st.online);
    const hero = !m.connected || !st ? hidden : w
        ? setting('Wi-Fi', open('wifi'), 'wifi', line.text, { hero: true, subColor: line.color,
            ssid: !pausedLine(w) && ['online', 'connected', 'connecting'].includes(w.link) ? w.ssid || '' : '',
            status: wifiLine(Object.assign({}, w, { ssid: '' })).text })
        : setting('Internet', open('internet'), 'tether', online ? tr("Online") : tr("Offline"), { hero: true, subColor: online ? GREEN : AMBER });
    // Preferred connection, DNS and Proxy, on one page
    const net = networkRows(m), bad = net.find((r) => r.subColor === AMBER);
    // USB: its sticks and what they offer
    const sticks = (srcs || []).filter((s) => s.usb), fresh = usbNew(m);
    // the head unit's storage (/var/opt): with an updater that reports capacity (st.capacity) its page, else the free space
    // unit_load.js reads; its load, read while Settings is shown, on System information's line
    const u = m.unit, gb = (b) => (b / 1073741824).toFixed(1) + ' GB';
    const cap = m.connected && st && st.capacity, warning = cap && capacityWarning(cap);
    const storage = cap ? setting(tr("Storage"), open('storage'), warning ? 'warning' : 'gauge',
        warning || (Number.isFinite(cap.available) ? `${tr("Available")} · ${storageSize(cap.available)}` : tr("Unavailable")),
        { subColor: warning ? AMBER : DIM, iconColor: warning ? AMBER : '' })
        : u && u.disk ? setting(tr("Storage"), null, 'gauge', tr("{0} free of {1}", gb(u.disk.free), gb(u.disk.size)),
            { subColor: u.disk.free < 200 * 1048576 ? AMBER : DIM, right: 'none' }) : hidden;
    const unit = st && st.unit;
    const load = u && u.cpu !== null && u.cpu !== undefined ? tr("Processor {0} %", u.cpu) : '';
    // the iDrive 7 look: Sources in the hero's place (the Wi-Fi page is its menu's), the storage on System information's page
    const logs = logsSaveOf(m);
    const id7 = lookOf(m) === 'id7';
    const srcState = srcs ? sourcesState(srcs) : '';
    return {
        note: { text: m.note || (restartFailed(m) || '') },
        look: { sel: LOOKS.indexOf(lookOf(m)), acts: LOOKS.map((l) => ({ do: 'look', look: l })) },
        wifi: id7 ? hidden : hero,
        sources: id7 && srcs ? setting(tr("Sources"), open('sources'), 'sources', plural(srcs.length, 'source'), { hero: true,
            ssid: plural(srcs.length, 'source'), status: srcState,
            subColor: srcState ? AMBER : DIM, right: fresh ? `chip:${fresh}` : '' }) : hidden,
        accounts: toks ? setting(tr("Accounts"), open('accounts'), 'accounts', accountsState(toks)) : hidden,
        phone: web ? setting(tr("Phone access"), open('phone'), 'phone', phoneState(web)) : hidden,
        network: net.length ? setting(tr("Network options"), open('network'), 'network', bad ? `${bad.title}: ${bad.sub}` : net.map((r) => r.title).join(' · '),
            { subColor: bad ? AMBER : DIM, iconColor: bad ? AMBER : '' }) : hidden,
        usb: setting('USB', open('usb'), 'usb', sticks.length ? sticks.map(sourceLabel).join(', ') : tr("No USB stick"), { right: fresh ? `chip:${fresh}` : '' }),
        storage: id7 ? hidden : storage,
        // automatic updates (an updater that has them): online, one at a time, in the background at a low priority
        auto: m.connected && st && typeof st.autoUpdate === 'boolean' ? setting(tr("Automatic updates"), { do: 'auto-update' }, 'refresh',
            st.autoUpdate ? tr("In the background, one at a time") : tr("Off"), { right: `toggle:${st.autoUpdate ? 'on' : 'off'}` }) : hidden,
        system: setting(tr("System information"), open('information'), 'info',
            [unit && unit.hmi && hmiNames([unit.hmi]), m.version && `Store ${m.version}`, load].filter(Boolean).join(' · '),
            { subColor: u && u.cpu >= 90 ? AMBER : DIM }),
        // Save logs (an updater that saves them): kept on the head unit, downloaded from the phone page's Logs
        logs: logs ? setting(tr("Save logs"), { do: 'logs-save' }, 'arrowDown', logs.text, { subColor: logs.color, right: 'none' }) : hidden,
        checkNow: m.connected ? button(checking ? tr("Checking") : tr("Check now"), { do: 'check' },
            { vicon: 'refresh', style: 'tinted', color: BLUE, size: 26, disabled: checking, keepPlace: true }) : hidden,
        restart: restartShown(m) ? button(tr("Restart head unit"), { do: 'open', page: { name: 'confirm', kind: 'restart' } },
            { vicon: 'power', style: 'outline', size: 28, disabled: !canRestart(m) }) : hidden
    };
}

/* Settings' Save logs (state.savedLogs: an updater that saves them), with
 * how the last save went (state.logsSave), or model.logsNote, the refusal
 * of the last press; null with an updater that does not save logs. */
function logsSaveOf(m) {
    const st = m.connected && m.st;
    if (!st || !Array.isArray(st.savedLogs)) {
        return null;
    }
    const s = st.logsSave || {};
    return m.logsNote ? { text: tr("Failed: {0}", m.logsNote), color: AMBER }
        : s.status === 'saving' ? { text: tr("Saving"), color: DIM }
            : s.status === 'saved' ? { text: tr("Logs saved"), color: GREEN }
                : s.status === 'error' ? { text: tr("Failed: {0}", s.error || ''), color: AMBER } : { text: '', color: DIM };
}

/* Sources: each source (its channel, its sign-in or error), Add source. */
function sourcesView(m) {
    const srcs = sources(m);
    return {
        // the iDrive 7 look's page of Settings; the iDrive 8 look's tab
        back: lookOf(m) === 'id7' ? { act: { do: 'back' } } : hidden,
        note: { text: m.note || '' },
        addRepo: srcs ? button(tr("Add source"), { do: 'add-source' }, { vicon: 'plus', style: 'tinted', color: BLUE, size: 26 }) : hidden,
        repos: srcs ? { items: srcs.map(sourceRow), empty: tr("None") } : { items: [], empty: '' }
    };
}

/* ---- pages ---- */

/* The update history on a component's page (the updater's history answer,
 * newest first): a commit's message with its date, or a
 * version with its notes; what is newer than the installed one marked New. */
function historyView(m, c) {
    const h = m.history && m.history.id === c.id ? m.history : null;
    const empty = !h || h.status === 'loading' ? 'Loading history' : h.status === 'offline' ? 'History needs internet'
        : h.status === 'error' ? 'History not available' : 'No history';
    return { empty, loading: !h || h.status === 'loading', items: (h ? h.items : []).map((it, i) => ({ id: `h${i}`, plain: true,
        title: it.rev ? it.title : `Version ${it.title}`,
        sub: it.rev ? it.date : it.text || '',
        subColor: DIM, right: it.new ? 'chip:New' : '', chipColor: BLUE })) };
}

/* Text cut into lines of at most n characters (at spaces; longer words split). */
function lines(text, n) {
    const out = [];
    String(text || '').split('\n').forEach((para) => {
        const p = para.replace(/\s+$/, '');
        if (!p.trim()) return;
        const bullet = /^\s*[-*] /.test(p), words = p.replace(/^\s*[-*] /, '').split(/\s+/).filter(Boolean);
        let line = bullet ? '- ' : '';           // ('•' is not in the baked fonts)
        const lead = bullet ? '  ' : '';
        words.forEach((w) => {
            while (w.length > n) { if (line.trim()) { out.push(line); line = lead; } out.push(lead + w.slice(0, n)); w = w.slice(n); }
            if ((line + w).length > n && line.trim()) { out.push(line); line = lead; }
            line += (line.trim() ? ' ' : '') + w;
        });
        if (line.trim()) out.push(line);
    });
    return out;
}

/* The changelog page: the component's update history, newest first, each entry in
 * full (a version with all its notes, or a commit with its date). */
function changelogView(m, page) {
    const c = rowOf(m, page);
    const h = c && m.history && m.history.id === c.id ? m.history : null;
    const status = !h || h.status === 'loading' ? 'Loading' : h.status === 'offline' ? 'Needs internet'
        : h.status === 'error' ? 'Not available' : h.items.length ? `Installed ${c.installed || 'none'}` : 'No changelog';
    const n = m.look === 'id7' ? 96 : 110, items = [];
    (h ? h.items : []).forEach((it, i) => {
        items.push({ id: `v${i}`, plain: true, title: it.rev ? it.title : `Version ${it.title}`, sub: it.rev ? it.date : '',
            subColor: DIM, right: it.new ? 'chip:New' : '', chipColor: BLUE });
        lines(it.rev ? '' : it.text, n).forEach((l, j) => items.push({ id: `v${i}.${j}`, note: true, title: l, color: 'dim' }));
    });
    return { title: { text: c ? `${c.title} changelog` : 'Changelog' }, status: { text: status, color: DIM }, list: { items, empty: '' } };
}

function appView(m, page) {
    const c = rowOf(m, page);
    if (!c) {
        return { name: { text: tr("Not listed") }, author: { text: '' }, facts: { items: [] }, desc: { text: '' }, icon: { letter: '?' },
            instValue: { text: '' }, availLabel: { text: '' }, availValue: { text: '' }, problem: { text: '' }, notes: { text: '' },
            progress: hidden, primary: hidden, secondary: hidden, history: { items: [], empty: '' } };
    }
    const busy = busyOf(m);
    const s = tileState(c, busy);
    const mine = busy && busy.id === c.id;
    const src = find(sources(m), c.source);
    const avail = (c.status === 'update' || c.status === 'available') && !(c.blocked && c.installed);
    const v = {
        icon: Object.assign(iconOf(c), { badge: mine ? '' : s.badge, progress: s.progress }),
        name: { text: c.title },
        author: { text: [c.author && tr("by {0}", c.author), c.source && tr("from {0}", src ? sourceLabel(src) : c.from || c.source)].filter(Boolean).join(' · ') },
        // the version opens the changelog (every entry of the update history, in full)
        facts: { items: [{ text: tr("Version {0}", c.version), act: { do: 'open', page: { name: 'changelog', id: c.id } } }, c.size && { text: size(c.size) },
            // installed under another id than its source's
            c.listedId && !c.blocked && (c.installAs || c.id) !== c.listedId && { text: `Id ${c.installAs || c.id}` },
            { text: isTool(c) ? tr("Tool") : tr("App"), color: isTool(c) ? TEAL : BLUE }, c.mguHmi && c.mguHmi.length && { text: hmiNames(c.mguHmi) },
            c.provides && { text: c.provides }].filter(Boolean) },
        // a failure in full, above the description
        desc: { text: c.description || '', lead: c.error && !mine ? tr("Failed: {0}", c.error) : '', leadColor: RED,
            over: c.error && !mine ? 'history' : '' },
        // a failure in full takes the history's place
        history: c.error && !mine ? { items: [], empty: '' } : historyView(m, c),
        // what an installed tool says is wrong (the updater's problem: mgu-render's page template)
        problem: { text: c.problem || '' },
        instLabel: { text: tr("Installed") },
        instValue: { text: c.installed || '–' },
        availLabel: { text: avail ? tr("Available") : '' },
        availValue: { text: avail ? target(c) : '', color: notForUnit(c) ? AMBER : c.status === 'update' ? BLUE : 'text' }
    };
    const notes = [];
    if (notForUnit(c)) {
        notes.push(tr("Not for this head unit"));
        if (c.mguHmi && c.mguHmi.length) {
            notes.push(tr("For {0}", hmiNames(c.mguHmi)));
        }
    }
    if (c.blocked) {
        notes.push(c.blocked);
    }
    if (setupable(c, busy)) {
        notes.push(tr("Needs setup"));
    } else if (c.pendingReboot) {
        notes.push(tr("Restart pending"));
        const failed = restartFailed(m);
        if (failed) {
            notes.push(failed);
        }
    }
    if (m.actionNote && m.actionNote.id === c.id && c.installed) {
        notes.push(actionRefusal(m.actionNote, rawComps(m)));
    }
    // in full, each its own line, wrapped
    v.notes = { text: notes.map(String).join('\n') };
    v.progress = mine ? { hidden: false, label: tr(PHASE[busy.phase] || 'Installing'), value: busy.phase === 'download' ? percent(busy) : 100,
        right: busy.phase === 'download' ? `${percent(busy)} %` : '',
        sub: busy.phase === 'download' && busy.total ? tr("{0} of {1}", size(busy.progress), size(busy.total)) : '' }
        : c.queued ? { hidden: false, label: tr("Waiting"), value: 0, right: '', sub: '' } : hidden;
    const action = rowAction(c, busy);
    const retryRemove = action === 'remove' && !!c.error;
    if (retryRemove) {
        v.primary = button(tr("Try again"), { do: 'open', page: { name: 'confirm', kind: 'remove', id: c.id } },
            { vicon: 'refresh', style: 'primary', color: BLUE });
    } else if (action === 'install') {
        v.primary = button(c.error ? tr("Try again") : c.status === 'update' ? tr("Update to {0}", target(c)) : tr("Install"), { do: 'install', id: c.id },
            { vicon: c.error ? 'refresh' : 'arrowDown', style: 'primary', color: BLUE });
    } else if (action === 'setup') {
        v.primary = button(c.error ? tr("Try again") : tr("Set up"), { do: 'setup', id: c.id }, { vicon: 'refresh', style: 'primary', color: BLUE });
    } else if (c.pendingReboot && restartShown(m)) {
        v.primary = button(tr("Restart head unit"), { do: 'open', page: { name: 'confirm', kind: 'restart' } },
            { vicon: 'refresh', style: 'primary', color: BLUE, disabled: !canRestart(m) });
    } else if (undoable(c, busy)) {
        v.primary = button(tr("Undo update"), { do: 'open', page: { name: 'confirm', kind: 'undo', id: c.id } },
            { vicon: 'back', style: 'outline' });
    } else {
        v.primary = hidden;
    }
    v.secondary = removable(c, busy) && !retryRemove ? button(tr("Remove"), { do: 'open', page: { name: 'confirm', kind: 'remove', id: c.id } },
        { vicon: 'trash', style: 'outline' }) : c.cancellable ? button(tr("Cancel"), { do: 'cancel', id: c.id }, { vicon: 'back', style: 'outline' }) : hidden;
    return v;
}

function confirmView(m, page) {
    const all = comps(m);
    const c = find(all, page.id);
    const icon = c ? iconOf(c) : { vicon: { restart: 'refresh', 'account-remove': 'lock', 'code-remove': 'lock', 'wifi-forget': 'wifi' }[page.kind] || 'warning',
        kind: 'service', colors: '#3a4352,#232a35' };
    let title = '';
    let line = '';
    let now = null;
    let also = hidden;
    if (page.kind === 'remove') {
        title = c ? tr("Remove {0} {1}?", named(m, c), c.installed || '').replace(' ?', '?') : tr("Remove?");
        now = button(tr("Remove"), { do: 'remove', id: page.id }, { vicon: 'trash', style: 'primary', color: RED });
        const tools = c ? requiredAlone(all, c) : [];
        if (tools.length) {
            line = tr("Tools only it uses: {0}", tools.map((t) => `${named(m, t)} ${t.installed}`).join(', '));
            also = button(tr("Remove all"), { do: 'remove', id: page.id, tools: tools.map((t) => t.id) }, { vicon: 'trash', style: 'outline' });
        }
    } else if (page.kind === 'undo') {
        title = c ? tr("Back to {0} {1}?", named(m, c), c.previous || '').replace(' ?', '?') : tr("Undo update");
        now = button(tr("Undo update"), { do: 'undo', id: page.id }, { vicon: 'back', style: 'primary', color: BLUE });
    } else if (page.kind === 'restart') {
        title = tr("Restart head unit?");
        // greyed out as Restart head unit is
        now = button(tr("Restart"), { do: 'restart' }, { vicon: 'refresh', style: 'primary', color: BLUE, disabled: !canRestart(m) });
    } else if (page.kind === 'source-remove') {
        const s = find(sources(m), page.id);
        title = tr("Remove source?");
        line = s ? sourceLabel(s) : page.id;
        now = button(tr("Remove"), { do: 'source-remove', id: page.id }, { vicon: 'trash', style: 'primary', color: RED });
    } else if (page.kind === 'account-remove') {
        const t = find(tokens(m), page.id);
        title = tr("Remove account?");
        line = t ? [tokenLabel(t), tokenSources(t, sources(m))].filter(Boolean).join(' · ') : page.id;
        now = button(tr("Remove"), { do: 'account-remove', id: page.id }, { vicon: 'trash', style: 'primary', color: RED });
    } else if (page.kind === 'code-remove') {
        const s = find(sources(m), page.source);
        const code = s && (s.codes || []).find((c) => c.id === page.id);
        title = tr("Remove licence code?");
        line = [code ? codeLabel(code) : '', s ? sourceLabel(s) : ''].filter(Boolean).join(' · ');
        now = button(tr("Remove"), { do: 'code-remove', source: page.source, id: page.id }, { vicon: 'trash', style: 'primary', color: RED });
    } else if (page.kind === 'wifi-forget') {
        title = tr("Forget network?");
        line = page.ssid;
        now = button(tr("Forget"), { do: 'wifi-forget', ssid: page.ssid }, { vicon: 'trash', style: 'primary', color: RED });
    }
    return { icon, title: { text: title }, text: { text: line }, now, also, later: button(tr("Cancel"), { do: 'back' }, { vicon: 'back', style: 'outline' }),
        note: { text: '' } };
}

function sourceView(m, id) {
    const s = find(sources(m), id);
    if (!s) {
        return { name: { text: tr("Not listed") }, state: { text: '' }, facts: { items: [] }, desc: { text: '' }, appLabel: { text: '' },
            appQr: { text: '' }, appUrl: { text: '' }, codes: { items: [], empty: '' }, codeNote: { text: '' }, addCode: hidden, remove: hidden };
    }
    const r = sourceRow(s);
    const app = m.st && m.st.signinApp;
    const signedIn = (tokens(m) || []).some((t) => !t.rejected);
    const installUrl = s.status === 'auth-needed' && app && app.installUrl && signedIn ? String(app.installUrl) : '';
    // an updater before codes has none
    const codes = Array.isArray(s.codes) ? s.codes : null;
    const note = m.codeNote && m.codeNote.source === s.id ? m.codeNote : null;
    return {
        icon: { vicon: r.vicon, kind: 'service', colors: r.vicon === 'warning' ? '#ffc04d,#c98a12' : '#3a4352,#232a35' },
        name: { text: sourceLabel(s) },
        state: { text: sourceState(s), color: r.subColor },
        facts: { items: [sourceChannel(s) && { text: sourceChannel(s) }, sourceAccount(s) && { text: sourceAccount(s) },
            typeof s.components === 'number' && { text: plural(s.components, 'component') }].filter(Boolean) },
        desc: { text: s.error ? String(s.error) : '' },
        panel: { hidden: !installUrl && !codes },
        appLabel: { text: installUrl ? tr("Install on GitHub") : '' },
        appQr: { text: installUrl },
        appUrl: { text: installUrl },
        codes: { items: (codes || []).map((c) => ({ id: c.id, title: codeLabel(c), sub: codeState(c), subColor: c.ok === false ? AMBER : DIM, plain: true,
            vicon: 'lock', iconColor: c.ok === false ? AMBER : 'text', right: 'chevron',
            act: { do: 'open', page: { name: 'confirm', kind: 'code-remove', source: s.id, id: c.id } } })), empty: '' },
        codeNote: { text: note ? note.text : '', color: note && !note.error ? DIM : AMBER },
        addCode: codes && m.connected ? button(tr("Add licence code"), { do: 'code-add', source: s.id }, { vicon: 'plus', style: 'outline' }) : hidden,
        remove: sourceActions(s).remove ? button(tr("Remove"), { do: 'open', page: { name: 'confirm', kind: 'source-remove', id: s.id } },
            { vicon: 'trash', style: 'outline' }) : hidden
    };
}

function offerView(m, page) {
    const o = offerOf(m, page);
    if (!o) {
        return { name: { text: tr("Not listed") }, author: { text: '' }, facts: { items: [] }, desc: { text: '' }, status: hidden,
            icon: { letter: '?' }, panel: hidden, qrLabel: { text: '' }, qr: { text: '' }, note: { text: '' }, code: hidden };
    }
    const src = find(sources(m), o.source);
    const note = !o.status && m.codeNote && m.codeNote.source === o.source ? m.codeNote : null;
    return {
        icon: iconOf(o),
        name: { text: o.title },
        author: { text: [o.author && tr("by {0}", o.author), tr("from {0}", src ? sourceLabel(src) : o.from || o.source)].filter(Boolean).join(' · ') },
        facts: { items: [{ text: offerTag(o), color: AMBER }, { text: isTool(o) ? tr("Tool") : tr("App"), color: isTool(o) ? TEAL : BLUE },
            o.mguHmi && o.mguHmi.length && { text: hmiNames(o.mguHmi) }].filter(Boolean) },
        desc: { text: o.description || '' },
        // an offer with a status (one its owner has a code for) shows only that status
        status: o.status ? { hidden: false, text: o.status } : hidden,
        panel: { hidden: false },
        qrLabel: { text: o.buyUrl && !o.status ? tr("Scan to buy") : '' },
        qr: { text: (!o.status && o.buyUrl) || '' },
        note: { text: note ? note.text : '', color: note && !note.error ? DIM : AMBER },
        // codes go to an https source; an updater before codes has none to add to
        code: !o.status && src && Array.isArray(src.codes) && m.connected ? button(tr("Enter licence code"), { do: 'code-add', source: o.source },
            { vicon: 'plus', style: 'primary', color: BLUE }) : hidden
    };
}

function accountsView(m) {
    const toks = tokens(m) || [];
    const note = m.accountsNote || { text: '', error: false };
    return {
        status: { text: note.text, color: note.error ? AMBER : DIM },
        list: { items: toks.map((t) => ({ id: t.id, title: tokenLabel(t), sub: tokenState(t), subColor: t.rejected ? RED : DIM,
            letter: tokenLabel(t)[0], colors: colors(t.id), kind: 'service', right: 'chevron',
            act: { do: 'open', page: { name: 'confirm', kind: 'account-remove', id: t.id } } })), empty: tr("None") },
        // Sign in with GitHub only with the updater's GitHub App (state.signin)
        signIn: m.st && m.st.signin === true ? button(tr("Sign in with GitHub"), { do: 'sign-in' }, { vicon: 'plus', style: 'primary', color: BLUE }) : hidden,
        addToken: m.connected && m.st ? button(tr("Add token"), { do: 'add-token' }, { vicon: 'plus', style: 'outline' }) : hidden
    };
}

/* A GitHub repo being added: what it can be added on; while no token
 * reaches it, Sign in with GitHub and Add token (whose status shows here). */
function pickView(m) {
    const pick = m.pick || { repo: '', probe: null };
    const probe = pick.probe;
    const auth = !!probe && probe.status === 'auth-needed';
    const note = m.accountsNote || { text: '', error: false };
    const status = auth && pick.tokenNote && note.text ? note.text : probeStatus(probe);
    const failed = !!probe && probe.status !== 'ok' && !auth;
    return {
        title: { text: (probe && probe.name) || pick.repo },
        status: { text: status, color: !probe ? BLUE : probe.status === 'ok' && !status ? DIM : AMBER },
        list: { items: pickOptions(probe).map((o) => ({ id: o.channel, title: o.label, sub: o.sub, plain: true,
            vicon: { releases: 'arrowDown', tags: 'tag', branch: 'branch' }[o.channel] || 'branch', iconColor: 'text',
            right: 'chevron', act: { do: 'pick', channel: o.channel } })), empty: '' },
        signIn: auth && m.st && m.st.signin === true ? button(tr("Sign in with GitHub"), { do: 'sign-in' }, { vicon: 'plus', style: 'primary', color: BLUE }) : hidden,
        addToken: auth && m.connected ? button(tr("Add token"), { do: 'pick-add-token' }, { vicon: 'plus', style: 'outline' }) : hidden,
        retry: failed ? button(tr("Try again"), { do: 'pick-retry' }, { vicon: 'refresh', style: 'outline' }) : hidden
    };
}

/* A repo's branches (Branch on its page), narrowed to those with Find branch's text. */
function branchesView(m) {
    const pick = m.pick || { repo: '', probe: null };
    const all = pickOptions(pick.probe, 'branches');
    const query = pick.query || '';
    const shown = all.filter((o) => o.label.toLowerCase().indexOf(query.toLowerCase()) >= 0);
    return {
        title: { text: (pick.probe && pick.probe.name) || pick.repo },
        search: all.length > 1 ? button(query || tr("Find branch"), { do: 'find-branch' }, { vicon: query ? 'close' : 'search', style: 'outline' }) : hidden,
        list: { items: shown.map((o) => ({ id: o.channel, title: o.label, sub: o.sub, plain: true, vicon: 'branch', iconColor: 'text',
            right: 'chevron', act: { do: 'pick', channel: o.channel } })), empty: tr("Nothing here") }
    };
}

function loginView(m) {
    const reported = m.connected && m.st ? m.st.login : null;
    const login = m.login && m.login.waiting ? null : reported;
    const code = loginCode(login);
    const status = loginStatus(login, m.login && m.login.refusal);
    return {
        qr: { text: code ? login.url : '' },
        code: { text: code },
        url: { text: code ? login.url : '' },
        status: { text: status, color: (m.login && m.login.refusal) || (login && login.status !== 'pending' && login.status !== 'done') ? AMBER : DIM },
        cancel: button(tr("Cancel"), { do: 'sign-in-cancel' }, { style: 'outline' })
    };
}

const masked = (t, kind) => (kind === 'password' ? '·'.repeat(Math.min(24, t.length))
    : t.length <= 4 ? t : '·'.repeat(Math.min(24, t.length - 4)) + t.slice(-4));

function typeView(m, page) {
    const text = page.text || '';
    const short = page.min && text.length < page.min ? tr(" · at least {0} characters", page.min) : '';
    return {
        title: { text: page.title || '' },
        field: { text: page.secret ? masked(text, page.secret) : text, label: page.label ? page.label + short : '' },
        keyboard: { layout: page.layout || 'url', shift: !!page.shift, symbols: !!page.symbols, sym: !!page.sym, go: page.go || 'OK',
            ready: text.length >= (page.min || 0) }
    };
}

/* A key pressed on the type page: its text, Shift and the symbols page
 * follow it; true for the Enter key once the text has min characters. */
function typeKey(page, key) {
    if (key === (page.go || 'OK')) {
        return (page.text || '').length >= (page.min || 0);
    }
    if (key === 'Shift') {
        page.shift = !page.shift;
    } else if (key === '#+=' || key === 'abc') {
        page.sym = key === '#+=';
    } else if (key === 'Delete') {
        page.text = (page.text || '').slice(0, -1);
    } else {
        // a key that would go past max types nothing (the URL keys type several characters)
        const text = page.text || '', add = key === 'Space' ? ' ' : key;
        if (text.length + add.length <= (page.max || 300)) {
            page.text = text + add;
        }
    }
    return false;
}

function phoneView(m) {
    const web = m.connected && m.st && m.st.web && typeof m.st.web === 'object' ? m.st.web : null;
    const address = web ? phoneAddress(web, m.webText) : { qr: '', text: '' };
    return {
        toggleRow: { items: web ? [{ id: 'phone', title: tr("Phone access"), sub: phoneState(web), plain: true, vicon: 'phone', iconColor: 'text',
            right: `toggle:${web.enabled ? 'on' : 'off'}`, act: { do: 'phone' } }] : [] },
        url: { text: address.text },
        error: { text: web && web.error ? String(web.error) : '' },
        qr: { text: address.qr }
    };
}

/* How the car gets internet: the head unit has none of its own; the uplink
 * gives it through its Wi-Fi or a USB device. */
const INTERNET_WAYS = [
    { vicon: 'wifi', title: 'Wi-Fi', text: ['Turn the phone\'s hotspot on.', 'Here, open Wi-Fi and tap Scan.',
        'Pick the phone\'s network, type its password and tap Connect.'] },
    { vicon: 'iphone', title: 'iPhone', text: 'Cable it to a USB port, Personal Hotspot on, the phone unlocked; tap Trust when it asks.' },
    { vicon: 'android', title: 'Android phone', text: 'Cable it to a USB port, then on the phone: Settings > Network > Hotspot & tethering > USB tethering on.' },
    { vicon: 'lteStick', title: 'USB LTE stick', text: 'A USB LTE stick with a SIM card that has mobile data (e.g. Huawei E3372h), in a USB port in the car.' }
];
const INTERNET_STEPS = 'Within a minute this page says Connected. No internet at all? Apps on a USB stick show in Settings, under USB.';

function internetView(m) {
    const online = !!(m.connected && m.st && m.st.online);
    return {
        title: { text: 'Internet' },
        status: { text: !m.connected ? '' : online ? 'Connected' : 'Not connected', color: online ? GREEN : AMBER },
        ways: { items: INTERNET_WAYS },
        steps: { text: INTERNET_STEPS }
    };
}

/* Settings > System information: the head unit, then the version of everything on it (the Store's sources' components that
 * are installed, apps then tools) and what each renderer is. */
function informationView(m) {
    const st = m.connected ? m.st : null;
    const unit = st && st.unit;
    const items = [];
    const row = (id, title, sub, right) => items.push({ id, title, sub, subColor: DIM, plain: true, right: right ? `chip:${right}` : '', chipColor: DIM });
    if (unit) row('unit', unit.hmi ? hmiNames([unit.hmi]) : 'Head unit', unit.firmware || '', '');
    // the head unit's load and storage (/var/opt), read while the page is shown (unit_load.js); with an updater that reports
    // capacity (st.capacity) its Storage page
    const u = m.unit, gb = (b) => (b / 1073741824).toFixed(1) + ' GB';
    if (u && (u.cpu !== null && u.cpu !== undefined || u.mem)) {
        items.push({ id: 'load', title: tr("Head unit load"), plain: true,
            sub: [u.cpu !== null && u.cpu !== undefined ? tr("Processor {0} %", u.cpu) : '', u.mem ? tr("Memory {0} free", gb(u.mem.avail)) : '']
                .filter(Boolean).join(' · '), subColor: u.cpu >= 90 ? AMBER : DIM });
    }
    const cap = st && st.capacity, warning = cap && capacityWarning(cap);
    if (cap) {
        items.push({ id: 'storage', title: tr("Storage"), plain: true, right: 'chevron', act: { do: 'open', page: { name: 'storage' } },
            sub: warning || (Number.isFinite(cap.available) ? `${tr("Available")} · ${storageSize(cap.available)}` : tr("Unavailable")),
            subColor: warning ? AMBER : DIM });
    } else if (u && u.disk) {
        items.push({ id: 'storage', title: tr("Storage"), plain: true, sub: tr("{0} free of {1}", gb(u.disk.free), gb(u.disk.size)),
            subColor: u.disk.free < 200 * 1048576 ? AMBER : DIM });
    }
    if (m.version) row('store', 'Store', 'robertn_store', m.version);
    if (st && st.updater) row('updater', 'Updater', 'mgu-updater', st.updater.version);
    const on = comps(m).filter((c) => c.installed && c.id !== 'robertn_store' && c.id !== 'mgu-updater');
    const name = sourceNames(on, sources(m));
    on.filter((c) => !isTool(c)).concat(on.filter(isTool)).forEach((c) => row(c.id, c.title, [c.id, isTool(c) ? 'tool' : 'app', name(c)].filter(Boolean).join(' · '), c.installed));
    return { title: { text: tr("System information") }, status: { text: st ? plural(on.length + 2, 'component') : '', color: DIM }, list: { items, empty: m.connected ? '' : 'Not connected' } };
}

/* The Store's looks (Settings): iDrive 7, the idrive7-apps kit's screens,
 * and iDrive 8, App Manager 2's. Without a choice: the head unit's own. */
const LOOKS = ['id7', 'id8'];
function lookOf(m) {
    if (LOOKS.indexOf(m.look) >= 0) {
        return m.look;
    }
    return m.st && m.st.unit && m.st.unit.hmi === 'ID8' ? 'id8' : 'id7';
}

/* The updater's proxy setting, null with an updater before 0.8.28. */
function proxyOf(m) {
    const p = m.connected && m.st && m.st.proxy;
    return p && typeof p === 'object' ? p : null;
}

function dnsOf(m) {
    return m.connected && m.st && m.st.uplink && m.st.uplink.dns;
}

function dnsLabel(server) {
    return { network: tr("Network (recommended)"), google: 'Google', cloudflare: 'Cloudflare', quad9: 'Quad9',
        custom: tr("Custom") }[server] || server;
}

function dnsView(m) {
    const current = dnsOf(m);
    const test = current && m.st.dnsTest;
    const busy = test === 'checking';
    const custom = current && /^[0-9]/.test(current);
    const status = !current ? tr("Waiting") : busy ? tr("Checking") : m.dnsNote || (test === 'connected' ? tr("Connected") : '');
    const items = current ? ['network', 'google', 'cloudflare', 'quad9', 'custom'].map((server) => {
        const selected = server === current || (server === 'custom' && custom);
        return { id: server, title: dnsLabel(server), sub: server === 'custom' && custom ? current : '', plain: true,
            vicon: server === 'custom' ? 'wrench' : 'route', iconColor: 'text',
            right: selected ? 'chip:' + tr("In use") : server === 'custom' ? 'chevron' : '', chipColor: GREEN,
            act: busy || server === current ? null : { do: 'dns-set', server } };
    }) : [];
    if (current) {
        items.push({ id: 'test', title: tr("Test connection"), sub: '', plain: true, vicon: 'refresh', iconColor: 'text',
            act: busy ? null : { do: 'dns-test' } });
    }
    return { rows: { items, empty: '' }, status: { text: status, color: m.dnsNote ? AMBER : test === 'connected' ? GREEN : DIM } };
}

function proxyView(m) {
    const p = proxyOf(m) || { on: false };
    return {
        rows: { items: [
            { id: 'proxy', title: tr("Proxy"), sub: '', plain: true, vicon: 'route', iconColor: 'text',
                right: `toggle:${p.on ? 'on' : 'off'}`, act: { do: 'proxy-toggle' } },
            { id: 'address', title: tr("Address"), sub: p.on && p.address ? `${p.kind}://${p.address}` : tr("None"), plain: true,
                vicon: 'wrench', iconColor: 'text', right: 'chevron', act: { do: 'proxy-edit' } }], empty: '' },
        error: { text: String(m.proxyNote || p.error || '').slice(0, 200) }
    };
}

/* ---- the uplink: Wi-Fi and the preferred connection (state.uplink, mgu-uplink 0.7.0's status.json) ---- */

/* The uplink's Wi-Fi (status.json's wifi), null without it (an uplink before
 * 0.7.0, or not on auto): the Wi-Fi row, its pages and the preferred
 * connection show only with it. */
function wifiOf(m) {
    const u = m.connected && m.st && m.st.uplink;
    return u && u.wifi && typeof u.wifi === 'object' ? u.wifi : null;
}
/* Its state line: [text, colour]. */
function wifiState(w) {
    const at = w.ssid ? ` · ${w.ssid}` : '';
    if (w.link === 'unavailable') {
        return [tr("Unavailable"), DIM];
    }
    if (w.link === 'failed') {
        return [tr("Failed"), AMBER];
    }
    if (w.error && ['online', 'connected', 'connecting'].indexOf(w.link) < 0) {
        return [tr("Error"), AMBER];
    }
    return { online: [tr("Online{0}", at), GREEN], connected: [tr("Connected{0}", at), BLUE], connecting: [tr("Connecting{0}", at), BLUE],
        off: [tr("Not used"), DIM] }[w.link] || [tr("Not connected"), DIM];
}
/* Wi-Fi's line in Settings and on the widget screens: { text, short (without
 * the band, for a widget row's narrow column), color }. */
function wifiLine(w) {
    const s = wifiState(w);
    const paused = pausedLine(w);
    return { text: paused || [s[0], bandOf(w)].filter(Boolean).join(' · '), short: paused || s[0], color: paused ? DIM : s[1] };
}
const PROJECTION = { carplay: 'CarPlay', 'android-auto': 'Android Auto' };
/* While wireless CarPlay or Android Auto keeps the uplink from searching for
 * its networks by itself (mgu-uplink 0.7.5's wifi.paused) and Wi-Fi is not
 * joined: that line; '' otherwise. */
function pausedLine(w) {
    const name = w.enabled && PROJECTION[w.paused];
    return name && ['online', 'connected', 'connecting'].indexOf(w.link) < 0 ? tr("Paused for wireless {0}", name) : '';
}
/* The band of the access point joined (mgu-uplink 0.7.5's wifi.freq, MHz)
 * while Wi-Fi is joined; '' without it. */
function bandOf(w) {
    const f = w.freq;
    if (['online', 'connected'].indexOf(w.link) < 0 || typeof f !== 'number') {
        return '';
    }
    return f >= 2400 && f < 2500 ? tr("2.4 GHz") : f >= 4900 && f < 5900 ? tr("5 GHz") : '';
}
/* Joined on 5 GHz to a network not seen on 2.4 GHz, with Allow 5 GHz off
 * (mgu-uplink 0.7.6's wifi.fiveOnly): what to do about it; '' otherwise. */
function bandNote(w) {
    if (!w.fiveOnly || ['online', 'connected'].indexOf(w.link) < 0) {
        return '';
    }
    return /iphone/i.test(w.ssid || '') ? tr("On the iPhone, turn on Maximize Compatibility") : tr("This network is 5 GHz only: CarPlay audio may drop");
}
const strength = (dbm) => (typeof dbm !== 'number' ? null : dbm >= -60 ? [tr("Strong"), GREEN] : dbm >= -72 ? [tr("Good"), BLUE] : [tr("Weak"), AMBER]);
const scanningOf = (w) => !!(w.scanning || w.link === 'scanning');

/* The networks while Wi-Fi is on: the one joined first, then the latest
 * scan's (strongest first), then saved ones out of range. */
function wifiNets(w) {
    if (!w.enabled) {
        return [];
    }
    const scan = (Array.isArray(w.networks) ? w.networks : []).filter((n) => n && n.ssid);
    const away = (Array.isArray(w.saved) ? w.saved : []).filter((s) => !scan.some((n) => n.ssid === s)).map((ssid) => ({ ssid, saved: true, away: true }));
    return scan.filter((n) => n.current).concat(scan.filter((n) => !n.current), away);
}

/* A network's line (its state, signal and band; short without the band) and what a tap on it does:
 * joins a saved or open one, or asks a secured one's password; nothing for
 * the one joined or one out of range. */
function netLine(w, n) {
    const q = strength(n.signal);
    const joined = n.current && (w.link === 'connected' || w.link === 'online');
    const status = n.away ? tr("Saved · not in range") : n.current ? { online: tr("Online"), connected: tr("Connected"), connecting: tr("Connecting") }[w.link] || tr("Saved")
        : n.saved ? tr("Saved") : n.secure ? tr("Secured") : tr("Open");
    const act = n.away || joined ? null : n.saved || !n.secure ? { do: 'wifi-join', ssid: n.ssid } : { do: 'wifi-password', ssid: n.ssid };
    return { text: [status, q && q[0], joined && bandOf(w)].filter(Boolean).join(' · '), short: [status, q && q[0]].filter(Boolean).join(' · '),
        color: q ? q[1] : DIM, act };
}

/* A network's row; a saved one has Forget. */
function netRow(w, n) {
    const line = netLine(w, n);
    const act = line.act;
    return { id: n.ssid, title: n.ssid, sub: line.text, subColor: n.current ? GREEN : DIM, plain: true, active: !!n.current,
        vicon: n.secure && !n.saved ? 'lock' : 'wifi', iconColor: line.color, act,
        right: n.saved ? 'chip:' + tr('Forget') : act ? 'chevron' : '', chipColor: DIM,
        chipAct: n.saved ? { do: 'open', page: { name: 'confirm', kind: 'wifi-forget', ssid: n.ssid } } : null };
}

/* The preferred connection's choices (mgu-uplink's groups, in its order) and the device kinds each covers. */
const GROUPS = [['', 'Automatic', []], ['wifi', 'Wi-Fi', ['wifi']], ['usb', 'USB', ['usb', 'usbecm']], ['phone', 'Phone', ['rndis', 'ncm', 'iphone']]];
const groupLabel = (g) => tr((GROUPS.find((x) => x[0] === g) || [g, g])[1]);
const groupOf = (kind) => (GROUPS.find((x) => x[2].indexOf(kind) >= 0) || [kind])[0];
// the Wi-Fi page's picture in its state's colour, grey otherwise
const LIT = { [GREEN]: '#5be38e,#1f9a52', [BLUE]: '#5fb4ff,#1f5fd0', [AMBER]: '#ffc04d,#c98a12' };

function wifiView(m) {
    // without the uplink's state (it restarts) the page waits, its controls off
    const waiting = !wifiOf(m);
    const w = wifiOf(m) || { enabled: false, link: 'off' };
    const s = waiting ? [tr("Waiting"), DIM] : wifiState(w);
    const nets = wifiNets(w);
    const scanning = scanningOf(w);
    const dbm = typeof w.signal === 'number' ? `${w.signal} dBm` : '';
    return {
        subtitle: { text: !w.enabled || w.link === 'unavailable' || w.link === 'failed' ? '' : scanning ? tr("Scanning")
            : pausedLine(w) || plural(nets.length, 'network') },
        networks: { items: nets.map((n) => netRow(w, n)),
            empty: waiting ? tr("Waiting") : !w.enabled ? tr("Not used") : w.link === 'unavailable' ? tr("Unavailable") : scanning ? tr("Scanning") : tr("No networks") },
        icon: { vicon: 'wifi', kind: 'service', colors: LIT[s[1]] || '#7a808a,#3a3f47' },
        state: { text: s[0], color: s[1] },
        info: { text: [w.ip && `IP ${w.ip}`, dbm].filter(Boolean).join(' · ') },
        note: { text: String(m.uplinkNote || w.error || bandNote(w)).slice(0, 160) },
        // Allow 5 GHz, with an uplink that has it (mgu-uplink 0.7.6's wifi.allow5ghz)
        allow5: { items: !waiting && w.enabled && typeof w.allow5ghz === 'boolean' ? [{ id: 'allow5', title: tr("Allow 5 GHz"), sub: tr("May cause CarPlay issues"), subColor: DIM, plain: true,
            vicon: 'wifi', iconColor: 'text', right: `toggle:${w.allow5ghz ? 'on' : 'off'}`, act: { do: 'wifi-5ghz' } }] : [] },
        power: w.enabled ? button(tr("Don't use Wi-Fi"), { do: 'wifi-power' }, { vicon: 'wifi', style: 'outline' })
            : button(tr("Use Wi-Fi"), { do: 'wifi-power' }, { vicon: 'wifi', style: 'primary', color: GREEN, disabled: waiting }),
        scan: button(scanning ? tr("Scanning") : tr("Scan"), { do: 'wifi-scan' }, { vicon: 'refresh', style: 'outline',
            disabled: !w.enabled || scanning || w.link === 'unavailable' || w.link === 'failed' })
    };
}

/* The group of the device the uplink uses, null without one. */
function groupInUse(m) {
    const u = (m.connected && m.st && m.st.uplink) || {};
    return u.device ? groupOf(u.device.kind) : null;
}

/* The preferred connection's status line: the uplink's refusal of the last
 * request, else what it is online or connecting through. */
function preferStatus(m) {
    const u = (m.connected && m.st && m.st.uplink) || {};
    const using = groupInUse(m);
    return m.uplinkNote || (using ? tr("{0} through {1}", u.state === 'online' ? tr("Online") : tr("Connecting"), groupLabel(using)) : tr("Offline"));
}

/* The connection the uplink tries first; the others follow as fallbacks. */
function preferView(m) {
    const u = (m.connected && m.st && m.st.uplink) || {};
    const preferred = u.preferred || '';
    const using = groupInUse(m);
    return {
        status: { text: preferStatus(m), color: m.uplinkNote ? AMBER : DIM },
        list: { items: GROUPS.map(([group, label]) => ({ id: group || 'auto', title: tr(label), sub: group && group === using ? tr("In use") : '', plain: true,
            vicon: { '': 'route', usb: 'usb', wifi: 'wifi' }[group] || 'phone', iconColor: 'text',
            right: group === preferred ? 'chip:' + tr('Preferred') : '', chipColor: GREEN,
            act: group === preferred ? null : { do: 'uplink-prefer', kind: group } })), empty: '' },
        // Phone over USB, with an uplink that has it (mgu-uplink 0.7.7's usbPhone)
        usbPhone: { items: typeof u.usbPhone === 'boolean' ? [{ id: 'usbPhone', title: tr("Phone over USB"), plain: true,
            vicon: 'usb', iconColor: 'text', right: `toggle:${u.usbPhone ? 'on' : 'off'}`, act: { do: 'usb-phone' } }] : [] }
    };
}

/* The screen and its values for the page on top. */
function view(m) {
    const page = m.stack[m.stack.length - 1] || { name: 'main' };
    // the iDrive 7 look has no Sources tab: its sources are a page of Settings
    const tab = lookOf(m) === 'id7' && m.tab === 'sources' ? 'settings' : m.tab;
    const tabSel = Math.max(0, TABS.indexOf(tab));
    let screen = page.name === 'main' ? tab : page.name;
    let values;
    switch (screen) {
    case 'repositories':
    case 'store':
        screen = 'store';
        values = storeView(m, page);
        break;
    case 'installed': values = installedView(m); break;
    case 'usb': values = usbView(m); break;
    case 'settings': values = settingsView(m); break;
    case 'sources': values = sourcesView(m); break;
    case 'app':
        values = appView(m, page);
        if (m.cards && lookOf(m) === 'id7') {
            const c = rowOf(m, page), busy = busyOf(m);
            if (c) {
                const msg = panelMsg(m, c, values, busy && busy.id === c.id);
                values.msg = { title: msg.title, text: msg.text, tone: msg.tone };
                if (!msg.keep) {
                    values.notes = { text: '' };
                    values.desc = Object.assign({}, values.desc, { lead: '', over: '' });
                }
                if (c.error) values.history = historyView(m, c);
                if (msg.offline) values.progress = hidden;
                values.primary = red(values.primary);
            }
        }
        break;
    case 'confirm': values = confirmView(m, page); break;
    case 'source': values = sourceView(m, page.id); break;
    case 'offer': {
        // a code unlocked it: the component's page in its place
        const c = !offerOf(m, page) && unlockedOf(m, page);
        if (c) {
            screen = 'app';
            values = appView(m, pageOf(c));
        } else {
            values = offerView(m, page);
        }
        break;
    }
    case 'accounts': values = accountsView(m); break;
    case 'changelog': values = changelogView(m, page); break;
    case 'pick': values = pickView(m); break;
    case 'branches': values = branchesView(m); break;
    case 'network': values = { title: { text: tr("Network options") }, list: { items: networkRows(m), empty: '' } }; break;
    case 'login': values = loginView(m); break;
    case 'phone': values = phoneView(m); break;
    case 'internet': values = internetView(m); break;
    case 'information': values = informationView(m); break;
    case 'type': values = typeView(m, page); break;
    case 'wifi': values = wifiView(m); break;
    case 'prefer': values = preferView(m); break;
    case 'dns': values = dnsView(m); break;
    case 'proxy': values = proxyView(m); break;
    case 'storage': values = storageView(m); break;
    default: screen = 'store'; values = storeView(m, page);
    }
    // the Wi-Fi page lights the iDrive 7 look's Wi-Fi, else Settings, whose USB and Sources (iDrive 7) are
    const id7 = lookOf(m) === 'id7';
    values.nav = nav(m, (screen === 'wifi' || screen === 'internet') && id7 ? 2 : screen === 'wifi' || screen === 'usb' || (screen === 'sources' && id7) ? TABS.indexOf('settings') : tabSel);
    if (values.back === undefined) {
        values.back = { act: { do: 'back' } };
    }
    return { screen, values, look: lookOf(m) };
}

/* The picture files visible on a screen (components[].icon). With the laid-out
 * screen st: its shown components', of a grid or list only the rows in view. */
function icons(v, st) {
    const out = [];
    const add = (x) => {
        if (x && /^key:/.test(x.icon || '')) {
            out.push(x.icon.slice(4));
        }
    };
    if (st && Array.isArray(st.components)) {
        st.components.forEach((c) => {
            const o = c.opts;
            if (!o || o.hidden) {
                return;
            }
            if (c.gpu === 'appGrid') {
                const g = gridView(c, o);
                g.all.slice(g.first * g.cols, g.end * g.cols).forEach(add);
            } else if (c.gpu === 'appList') {
                const lv = listView(c, o);
                lv.all.slice(lv.first, lv.end).forEach(add);
            } else {
                add(o);
                (Array.isArray(o.items) ? o.items : []).forEach(add);
            }
        });
    } else {
        Object.keys(v.values).forEach((k) => {
            const o = v.values[k];
            add(o);
            (o && Array.isArray(o.items) ? o.items : []).forEach(add);
        });
    }
    return out.filter((f, i) => out.indexOf(f) === i);
}

module.exports = { view, icons, typeKey, offerTag, wifiOf, dnsOf, dnsLabel, dnsView, proxyOf, logsSaveOf, TABS, FILTERS, restartShown, canRestart,
    wifiLine, wifiNets, netLine, bandNote, scanningOf, GROUPS, groupLabel, groupInUse, preferStatus };
