'use strict';
/**
 * Offline check of the renderer screens: src/store_ui.js's values and
 * src/store_frame.js's frames for every screen of tools/fixture.js, in
 * iDrive 7's boxes (the compact layout) and iDrive 8's (the design, scaled):
 * drawn without an element error, inside the box, what can
 * be pressed in focus order with its press, the texts each state shows,
 * scrolling that follows the focus, touch hits, package pictures. Node 8+.
 *
 *   node tools/test_screens.js
 */
const assert = require('assert');
const path = require('path');
const { frame, layoutOf, hit, placement } = require(path.join(__dirname, '..', 'src', 'store_frame.js'));
const SCREENS = require(path.join(__dirname, '..', 'src', 'am_screens.js'));
const fixture = require('./fixture.js');
const { view } = require(path.join(__dirname, '..', 'src', 'store_ui.js'));

let checks = 0;
const eq = (got, want, msg) => { checks += 1; assert.deepStrictEqual(got, want, msg); };
const ok = (cond, msg) => { checks += 1; assert(cond, msg); };
const UNITS = { 'iDrive 7 embed': placement(1796, 632), 'iDrive 7 layer': placement(1790, 638), 'iDrive 7 full screen': placement(1836, 720, true),
    'iDrive 8': placement(2880, 764) };
const ID7 = UNITS['iDrive 7 embed'];
const RING = 11;                // the focus ring's reach outside an item (8 out, 5 wide)

function screen(name, over, stOver) {
    const s = fixture.screens().find((x) => x[0] === name);
    const st = s[2] || stOver ? Object.assign(fixture.state(), s[2] || {}, stOver || {}) : undefined;
    const m = fixture.model(Object.assign({}, s[1], over || {}), st);
    const f = frame(m, { textScale: ID7.scale, focus: m.focus, scroll: {}, layout: ID7.layout });
    f.labels = f.items.map((i) => i.label);
    return f;
}
// a component page's version chip (it opens the changelog) is checked on its own
const notVersion = (l) => !/^Version /.test(l);
// a page's items without its side menu (after them; before them on the menu's own page, Wi-Fi)
const own = (f) => (f.screen === 'wifi' ? f.labels.slice(4) : f.labels.slice(0, -4)).filter(notVersion);
const text = (f, el) => (f.values[el] || {}).text;

const I8 = UNITS['iDrive 8'];
ok(I8.scale > 1 && I8.scale < 1.02 && !I8.layout, 'iDrive 8: the design scaled into its box');
[['iDrive 7 embed', 1796, 632], ['iDrive 7 layer', 1790, 638]].forEach(([unit, w, h]) => {
    const p = UNITS[unit];
    const vp = p.viewport;
    eq([p.scale, p.ox, p.oy, vp, p.layout.design], [1, 0, 0, { x: 0, y: 0, w, h }, { w, h }], `${unit}: its own layout for the box at scale 1`);
    SCREENS.screens.forEach((def) => {
        const own = p.layout.screens.find((s) => s.name === def.name);
        eq(own.components.map((c) => c.name).sort(), def.components.map((c) => c.name).sort(), `${unit} ${def.name}: the design's elements`);
        own.components.forEach((c) => ok(c.x >= 0 && c.y >= 0 && c.x + c.w <= vp.w && c.y + c.h <= vp.h,
            `${unit} ${def.name}.${c.name} inside the box: ${JSON.stringify([c.x, c.y, c.w, c.h])}`));
    });
    const grid = p.layout.screens.find((s) => s.name === 'store').components.find((c) => c.name === 'grid');
    eq([grid.opts.cols, grid.h / grid.opts.tileH > 2.3 && grid.h / grid.opts.tileH < 2.5], [4, true], `${unit}: four tiles a row, under two and a half rows in view`);
    // the iDrive 7 look's layout: the same elements, in the box, the menu along the bottom under everything else
    SCREENS.screens.forEach((def) => {
        const own = p.layout.id7.screens.find((s) => s.name === def.name);
        eq(own.components.map((c) => c.name).sort(), def.components.map((c) => c.name).sort(), `${unit} ${def.name} (id7): the design's elements`);
        const nav = own.components.find((c) => c.name === 'nav');
        ok(nav.w > nav.h && nav.y + nav.h <= vp.h && own.components.every((c) => c === nav || c.y + c.h <= nav.y),
            `${unit} ${def.name} (id7): the menu along the bottom, under the rest`);
    });
});
// every screen in both looks (Settings), in every box
Object.keys(UNITS).forEach((unit) => ['id7', 'id8'].forEach((look) => fixture.screens().forEach(([n, over, stOver]) => {
    const p = UNITS[unit];
    const vp = p.viewport;
    const ring = p.layout ? RING : 0;
    const name = `${n} (${look} look)`;
    const st = stOver ? Object.assign(fixture.state(), stOver) : undefined;
    const m = Object.assign(fixture.model(over, st), { look });
    const f = frame(m, { textScale: p.scale, focus: m.focus, scroll: {}, layout: p.layout });
    ok(!f.rec.errors, `${unit} ${name}: every element draws (${f.rec.errors})`);
    ok(f.items.length && f.items.every((it) => it.label && (it.act || it.keepPlace)), `${unit} ${name}: every item has a label, and a press or a greyed-out button's place`);
    const out = f.items.filter((it) => {
        return !it.reveal && !(it.x - ring >= vp.x - 1 && it.x + it.w + ring <= vp.x + vp.w + 1 &&
            it.y - ring >= vp.y && it.y + it.h + ring <= vp.y + vp.h);
    });
    eq(out.map((it) => it.label), [], `${unit} ${name}: items and their focus ring in view`);
})));

// the Store tab: side menu, filters, a tile per component with its state
let f = screen('store');
eq(f.labels.slice(0, 9), ['Store', 'Installed', 'Wi-Fi', 'Settings', 'Restart now', 'All', 'Apps', 'Tools', 'Sources']);
eq(f.labels.length, 9 + fixture.state().components.length - 1, 'a tile per component but the one for another head unit only');
ok(f.labels.indexOf('Car Data') < 0, 'Car Data (iDrive 8 only, not installed) is not listed');
// what is not on the car first
eq(f.items[9].act, { do: 'open', page: { name: 'app', id: 'car_vitals', source: 'idrive7-apps', listed: 'car_vitals' } });
ok(f.values.grid.items.findIndex((t) => t.badge === 'installed') > f.values.grid.items.findIndex((t) => t.id === 'car_vitals'), 'not installed before installed');
const subs = f.values.grid.items.map((t) => t.sub);
['Downloading 42 %', 'Update 1.2.0', 'Waiting', 'Restart pending', 'Failed', 'Installed', '2.1.0 · 402 KB']
    .forEach((s) => ok(subs.indexOf(s) >= 0, `a tile says ${s}`));
eq(f.values.nav.items.map((i) => i.badge), ['', '3', '', '1'], 'badges: updates; new on the stick on Settings, where USB is (not one for another head unit)');
eq(f.values.nav.items[2].act, { do: 'open', page: { name: 'wifi' }, root: true }, 'Wi-Fi in the menu opens the Wi-Fi page');
const nav8 = screen('store', { look: 'id8' }).values.nav.items;
eq([nav8.map((i) => i.badge), nav8[2].act], [['', '3', '1', ''], { do: 'tab', tab: 'sources' }],
    'the iDrive 8 look: Sources a tab, with what the stick newly offers');
eq(f.values.online.items[0].text, 'Online');
eq(text(f, 'subtitle'), 'Downloading 42 % · DOOM');
const apps = screen('store-apps').values.grid.items;
eq(apps.map((t) => t.id).sort(), ['car_vitals', 'doom', 'drive_recorder', 'extended_dashboard', 'gauges', 'robertn_store', 'vehicle_control'],
    'Apps lists every compatible app');
ok(apps.every((t) => t.kind === 'app'), 'Apps leaves the tools out');

const choices = screen('repositories', { sourceFilter: [] }, { sources: [{ id: null }, { id: 2 }, { id: '' }, { id: 'one', label: 'Same' },
    { id: 'one', label: 'Duplicate' }, { id: 'two', label: 'Same' }, { id: 'stick', usb: true }, { id: 'stick2', type: 'usb' }] });
eq(choices.labels, ['All sources', 'Same (one)', 'Same (two)']);
eq(choices.values.sourceList.map((i) => i.checked), [true, false, false]);
const subset = screen('repositories');
eq(subset.values.sourceList.map((i) => i.checked), [false, false, true, false]);
eq(subset.values.sourceFilter.count, 1);
const empty = screen('store', { sourceFilter: ['car-apps'] });
eq(empty.values.grid.items, []);
eq(empty.values.grid.empty, 'Nothing here');
eq(empty.values.nav, f.values.nav, 'badges ignore the source filter');
eq(text(empty, 'subtitle'), 'Downloading 42 % · DOOM');
Object.keys(UNITS).forEach((unit) => {
    const p = UNITS[unit];
    const g = frame(fixture.model({}), { textScale: p.scale, layout: p.layout });
    const selector = g.items.find((i) => i.label === 'Sources' && !(i.act && i.act.do === 'tab'));
    const filters = g.items.find((i) => /^Tools\b/.test(i.label));      // (the cards' filters say their counts)
    const grid = g.regions[0];
    ok(filters.x + filters.w <= selector.x && selector.y + selector.h <= grid.y, unit + ': the funnel right of the filters, over the tiles');
    eq(hit(g.items, selector.x + 5, selector.y + 5), g.items.indexOf(selector));
    const open = frame(fixture.model({ stack: [{ name: 'main' }, { name: 'repositories' }] }), { layout: p.layout });
    eq(open.regions.map((r) => r.key), ['store.sourceList']);
    const list = open.regions[0];
    ok(list.y > selector.y + selector.h && list.x < selector.x && list.x + list.w > selector.x + selector.w / 2);
    eq(hit(open.items, grid.x + 50, grid.y + 50), -1, 'no hits through the dropdown');
});

// focus on a tile out of view scrolls it in; hit() takes only what is in view
const many = fixture.state();
for (let i = 0; i < 30; i++) {
    many.components.push(Object.assign({}, many.components[3], { id: `x${i}`, title: `Extra ${i}` }));
}
const T = 9;                    // the first tile: after the side menu, Restart now, filters and repository
const scroll = {};
f = frame(fixture.model({}, many), { textScale: 1, focus: T + 40, scroll, layout: ID7.layout });
ok(scroll['store.grid'] > 0 && !f.items[T + 40].reveal, 'the focused tile scrolled into view');
eq(hit(f.items, f.items[T + 40].x + 5, f.items[T + 40].y + 5), T + 40);
ok(f.items[T].reveal, 'the first tiles out of view now');
eq(hit(f.items, f.items[T].x + 5, f.items[T].y + 5), -1, 'and not hit');

// a drag scrolls by the pixel: a grid stops part way through a row, both part-shown rows draw and take a tap
const half = { 'store.grid': 0.5 };
f = frame(fixture.model({}, many), { textScale: 1, focus: -1, scroll: half, layout: ID7.layout });
const g = f.regions.find((r) => r.key === 'store.grid');
eq(f.items[T].y, g.y - g.step / 2, 'the first row half scrolled out');
eq(hit(f.items, f.items[T].x + 5, g.y + 5), T, 'its shown half takes a tap');
eq(hit(f.items, f.items[T].x + 5, f.items[T].y + 5), -1, 'its hidden half does not');
const low = f.items.findIndex((it) => it.y < g.y + g.h && it.y + it.h > g.y + g.h);
ok(low > T && f.items[low].reveal && hit(f.items, f.items[low].x + 5, g.y + g.h - 2) === low, 'the part-shown last row takes a tap');
ok(g.max % 1 !== 0, 'the grid scrolls to its last row flush with the bottom');

// a component's page: its install, update, or nothing; Remove
f = screen('app-update');
eq(own(f), ['Update to 1.2.0', 'Remove', 'Back'], 'a page: its buttons, Back, the side menu');
eq(f.items.find((i) => i.label === 'Version 1.2.0').act, { do: 'open', page: { name: 'changelog', id: 'gauges' } }, 'the version opens the changelog');
eq(text(f, 'author'), 'by robertn · from TheoneLT83/idrive7-apps');
eq(f.items[1].act, { do: 'open', page: { name: 'confirm', kind: 'remove', id: 'gauges' } });
ok(/^Speed, revs/.test(text(f, 'desc')), 'the description');
eq(f.values.facts.items.map((c) => c.text), ['Version 1.2.0', 'App', 'iDrive 7 and iDrive 8']);
// the changelog page: each version, then its notes in lines, none of them cut
f = screen('changelog-renderer');
const cl = f.values.list.items;
eq([text(f, 'title'), cl[0].title, cl[0].right], ['Renderer changelog', 'Version 0.4.0', 'chip:New']);
ok(cl.filter((i) => i.note).length >= 3 && cl.filter((i) => i.note).every((i) => i.title.length <= 110), 'notes in lines');
ok(cl.some((i) => i.title === 'Version 0.3.3'), 'the older version too');
// Undo update: on the page of a component the updater offers it for, then its confirm step
f = screen('tool-undo');
eq(own(f), ['Undo update', 'Remove', 'Back'], 'Undo update beside Remove');
eq(f.items[0].act, { do: 'open', page: { name: 'confirm', kind: 'undo', id: 'mgu-uplink' } });
f = screen('confirm-undo');
eq([text(f, 'title'), f.labels], ['Back to Network driver 0.3.2?', ['Cancel', 'Undo update']], 'its dialog');
eq(f.items[1].act, { do: 'undo', id: 'mgu-uplink' });
f = screen('app-incompatible');
eq(own(f), ['Back'], 'not for this unit: nothing to press but its changelog');
eq(text(f, 'notes'), 'Not for this head unit\nFor iDrive 8');
// an installed component whose new version is not for this unit: installed, no update offered, Remove stays
const st = Object.assign(fixture.state(), { busy: null });
st.components = [Object.assign({}, st.components[1], { compat: 'no', mguHmi: ['ID8'] })];
f = frame(fixture.model({ stack: [{ name: 'main' }, { name: 'app', id: 'doom' }] }, st), { textScale: 1, focus: 0, scroll: {} });
eq([f.items.map((i) => i.label).slice(0, -4).filter(notVersion), text(f, 'notes')], [['Remove', 'Back'], 'Not for this head unit\nFor iDrive 8']);
f = frame(fixture.model({}, st), { textScale: 1, focus: 0, scroll: {} });
eq([f.values.grid.items[0].sub, f.values.grid.items[0].badge, f.values.nav.items[1].badge], ['Not for this head unit', 'installed', ''],
    'says so, installed, not counted as an update');
// for another head unit only: listed while installed, under every filter, in either unit's box; unknown is listed
Object.keys(UNITS).forEach((unit) => ['all', 'app'].forEach((filter) => {
    const g = frame(fixture.model({ filter }, st), { textScale: UNITS[unit].scale, focus: 0, scroll: {}, layout: UNITS[unit].layout });
    eq(g.values.grid.items.map((t) => t.id), ['doom'], `${unit} ${filter}: installed, listed`);
}));
const gone = Object.assign({}, st, { components: [Object.assign({}, st.components[0], { installed: null, status: 'available' }),
    Object.assign({}, st.components[0], { id: 'quake', title: 'Quake', compat: 'unknown', mguHmi: null })] });
Object.keys(UNITS).forEach((unit) => {
    const g = frame(fixture.model({}, gone), { textScale: UNITS[unit].scale, focus: 0, scroll: {}, layout: UNITS[unit].layout });
    eq([g.values.grid.items.map((t) => t.id), g.values.nav.items[1].badge], [['quake'], '1'], `${unit}: removed, no longer listed; unknown listed`);
});
// its page, open while it is removed, stays on it
f = frame(fixture.model({ stack: [{ name: 'main' }, { name: 'app', id: 'doom' }] }, gone), { textScale: 1, focus: 0, scroll: {} });
eq([text(f, 'name'), text(f, 'notes')], ['DOOM', 'Not for this head unit\nFor iDrive 8']);
// an app installed beside another source's app of its id shows the id it has; one built elsewhere cannot install
const two = Object.assign(fixture.state(), { busy: null });
two.components = [Object.assign({}, two.components[1], { id: 'doom2', listedId: 'doom', installAs: 'doom2', status: 'available', installed: null,
    error: null, source: 'idrive7-apps' }),
    Object.assign({}, two.components[1], { id: 'doom@iterio', listedId: 'doom', installAs: 'doom', status: 'available', installed: null, error: null,
        blocked: 'doom is already installed from robertnisipeanu/mgu-apps', source: 'iterio' })];
const page = (id) => {
    const p = frame(fixture.model({ stack: [{ name: 'main' }, { name: 'app', id }] }, two), { textScale: 1, focus: 0, scroll: {} });
    p.labels = p.items.map((i) => i.label);
    return p;
};
f = page('doom2');
ok(f.values.facts.items.some((c) => c.text === 'Id doom2') && own(f)[0] === 'Install', 'doom2: its id, and Install');
f = page('doom@iterio');
eq([own(f), text(f, 'notes')], [['Back'], 'doom is already installed from robertnisipeanu/mgu-apps'], 'blocked: why, nothing to press');
ok(!f.values.facts.items.some((c) => /^Id /.test(c.text)), 'blocked: no id of its own');
f = frame(fixture.model({}, two), { textScale: 1, focus: 0, scroll: {} });
eq(f.values.grid.items[1].sub, 'Not installable');
// what cannot be installed after the rest, the installed ones included
f = frame(fixture.model({}, Object.assign({}, two, { components: [two.components[1], fixture.state().components[0], two.components[0]] })),
    { textScale: 1, focus: 0, scroll: {} });
eq(f.values.grid.items.map((t) => t.id).slice(-1), ['doom@iterio'], 'Not installable last');
eq(f.values.grid.items[0].id, 'doom2', 'what can be installed first');
// two sources' Doom: two tiles, each named with its source's author; a page follows its row when the install gives it another id
two.sources = [{ id: 'idrive7-apps', label: 'cauliflowermossgrape/idrive7-apps' }, { id: 'iterio', label: 'https://apps.example.org/index.json' }];
eq(frame(fixture.model({}, two), { textScale: 1, focus: 0, scroll: {} }).values.grid.items.map((t) => [t.title, t.src]),
    [['DOOM', 'cauliflowermossgrape'], ['DOOM', 'apps.example.org']]);
// two sources of the same repo name: each one's author
two.sources = [{ id: 'idrive7-apps', label: 'one/apps' }, { id: 'iterio', label: 'two/apps' }];
eq(frame(fixture.model({}, two), { textScale: 1, focus: 0, scroll: {} }).values.grid.items.map((t) => t.src), ['one', 'two']);
// one author's two repos' DOOM: owner/repo on those tiles and rows, the author alone on the rest; on a page, from owner/repo
const same = Object.assign({}, two, { sources: [{ id: 'idrive7-apps', label: 'robertnisipeanu/mgu-store' }, { id: 'iterio', label: 'robertnisipeanu/idrive-apps' }],
    components: two.components.map((c) => Object.assign({}, c, { blocked: null, installed: '1.0.0', status: 'installed' }))
        .concat([Object.assign({}, two.components[0], { id: 'quake', title: 'Quake', listedId: null, installAs: null, installed: '1.0.0', status: 'installed' })]) });
eq(frame(fixture.model({}, same), { textScale: 1, focus: 0, scroll: {} }).values.grid.items.map((t) => t.src),
    ['robertnisipeanu/mgu-store', 'robertnisipeanu/idrive-apps', 'robertnisipeanu']);
eq(frame(fixture.model({ tab: 'installed' }, same), { textScale: 1, focus: 0, scroll: {} }).values.apps.items.map((t) => t.sub),
    ['1.0.0 · robertnisipeanu/mgu-store', '1.0.0 · robertnisipeanu/idrive-apps', '1.0.0 · robertnisipeanu']);
eq(text(frame(fixture.model({ stack: [{ name: 'main' }, { name: 'app', id: 'quake' }] }, same), { textScale: 1, focus: 0, scroll: {} }), 'author'),
    'from robertnisipeanu/mgu-store');
// the fixture's tiles, rows and USB tiles: the author, a stick's label
f = screen('store');
eq(f.values.grid.items.slice(0, 2).map((t) => t.src), ['TheoneLT83', 'USB STICK'], 'tiles: the author');
eq(screen('usb').values.grid.items.map((t) => t.src), ['USB STICK', 'USB STICK'], 'USB: the stick');
// the status line names the source of a row whose title another row has: downloading, and a failure
const sub = (st) => text(frame(fixture.model({}, st), { textScale: 1, focus: 0, scroll: {} }), 'subtitle');
two.sources = [{ id: 'idrive7-apps', label: 'cauliflowermossgrape/idrive7-apps' }, { id: 'iterio', label: 'someone/other-apps' }];
const dooms = (o) => Object.assign({}, two, { components: [Object.assign({}, two.components[0], o), Object.assign({}, two.components[1], { blocked: null })] });
eq(sub(Object.assign(dooms({}), { busy: { id: 'doom2', op: 'install', phase: 'download', progress: 42, total: 100 } })),
    'Downloading 42 % · DOOM (cauliflowermossgrape)');
eq(sub(dooms({ error: 'the build failed (exit 3)' })), 'DOOM (cauliflowermossgrape): the build failed (exit 3)');
// Remove? names which of two installed DOOMs; with one DOOM, its title alone
const confirmOf = (st) => text(frame(fixture.model({ stack: [{ name: 'main' }, { name: 'app', id: 'doom2' }, { name: 'confirm', kind: 'remove', id: 'doom2' }] }, st),
    { textScale: 1, focus: 0, scroll: {} }), 'title');
const both = dooms({ installed: '1.0.0', status: 'installed' });
both.components[1] = Object.assign({}, both.components[1], { installed: '1.0.1', status: 'installed' });
eq(confirmOf(both), 'Remove DOOM (cauliflowermossgrape) 1.0.0?');
eq(confirmOf(Object.assign({}, both, { components: [both.components[0]] })), 'Remove DOOM 1.0.0?');
// one DOOM listed: its title alone
eq(sub(Object.assign({}, dooms({}), { components: [dooms({}).components[0]], busy: { id: 'doom2', op: 'install', phase: 'download', progress: 42, total: 100 } })),
    'Downloading 42 % · DOOM');
const moved = Object.assign({}, two, { components: [Object.assign({}, two.components[1], { id: 'doom', listedId: null, blocked: null,
    status: 'installed', installed: two.components[1].version })] });
const followed = frame(fixture.model({ stack: [{ name: 'main' }, { name: 'app', id: 'doom@iterio', source: 'iterio', listed: 'doom' }] }, moved),
    { textScale: 1, focus: 0, scroll: {} });
eq(text(followed, 'instValue'), two.components[1].version, 'the page shows the row it became');
f = screen('app-renderer');
eq(own(f), ['Install', 'Back'], 'a second renderer installs beside the first');
eq(f.items[0].act, { do: 'install', id: 'mgu-render' });
eq([text(f, 'notes'), f.values.facts.items.map((c) => c.text).pop()], ['', 'renderer']);
const broken = fixture.state();
broken.components = broken.components.map((c) => c.id === 'mgu-render' ? Object.assign({}, c, { installed: '0.1.0', status: 'installed',
    problem: 'In-page drawing unavailable: no identifier table in HmiMain3D' }) : c);
f = screen('app-renderer', {}, broken);
eq([text(f, 'problem'), text(f, 'notes')], ['In-page drawing unavailable: no identifier table in HmiMain3D', ''], 'an installed tool\'s problem');
// a refused Remove: who needs it, on that component's page only
f = screen('app-remove-refused');
eq([text(f, 'notes'), own(f)], ['Needed by Vehicle control', ['Undo update', 'Remove', 'Back']], 'a Remove refused for a dependent');
eq(text(screen('app-remove-refused', { stack: [{ name: 'main' }, { name: 'app', id: 'gauges' }] }), 'notes'), '', 'another component\'s page');
eq(text(screen('app-remove-refused', { actionNote: { id: 'mgu-uplink', op: 'uninstall', error: 'the head unit is restarting', by: null } }), 'notes'),
    'Remove failed: the head unit is restarting', 'another refusal, with the updater\'s reason');
eq(text(screen('app-remove-refused', { actionNote: { id: 'mgu-uplink', op: 'rollback', error: 'no updater secret', by: null } }), 'notes'),
    'Undo update failed: no updater secret', 'an Undo update not sent, and why');
f = screen('app-downloading');
eq(own(f), ['Back'], 'nothing to press while it downloads');
eq([f.values.progress.label, f.values.progress.right, f.values.icon.progress], ['Downloading', '42 %', 0.42]);
// an app install queued for the next start (iDrive 8): Restart pending and Restart head unit, no Install or Update
const later = Object.assign(fixture.state(), { busy: null });
later.components = [later.components[3], later.components[1]].map((c) => Object.assign({}, c, { pendingReboot: true, nextStart: 'install' }));
const laterOf = (over) => frame(fixture.model(over, later), { textScale: 1, focus: 0, scroll: {} });
f = laterOf({ stack: [{ name: 'main' }, { name: 'app', id: 'car_vitals' }] });
eq([f.items.map((i) => i.label).slice(0, -4).filter(notVersion), text(f, 'notes')], [['Restart head unit', 'Remove', 'Back'], 'Restart pending'], 'a queued first install can be removed');
eq(laterOf({ stack: [{ name: 'main' }, { name: 'app', id: 'doom' }] }).items.map((i) => i.label).slice(0, -4).filter(notVersion),
    ['Restart head unit', 'Remove', 'Back'], 'update of an installed app');
later.busy = { id: 'other', op: 'install', phase: 'install' };
f = laterOf({ stack: [{ name: 'main' }, { name: 'app', id: 'car_vitals' }] });
eq([f.values.primary.text, f.values.primary.disabled, f.items.map((i) => i.label).slice(0, -4).filter(notVersion)], ['Restart head unit', true, ['Remove', 'Back']], 'greyed out while another install runs');
later.busy = null;
f = laterOf({});
eq([f.values.grid.items.map((t) => [t.id, t.sub, t.badge]), f.values.nav.items[1].badge],
    [[['car_vitals', 'Restart pending', ''], ['doom', 'Restart pending', 'installed']], ''], 'tiles; not counted as an update');
f = laterOf({ tab: 'installed' });
eq([f.values.apps.items.map((i) => [i.id, i.right, i.chipAct]), f.values.updateAll.text], [[['doom', 'chip:Restart pending', null]], 'Check for updates'],
    'a pending restart is no update to install');
// installed, and the deploy tool says it does not work until it is set up again: Not working, why on its page
const notWorking = Object.assign(fixture.state(), { busy: null });
notWorking.components = [Object.assign({}, notWorking.components[1], { status: 'installed', installed: '1.0.1', repair: 'installed under firmware old',
    problem: 'Not working: installed under firmware old' })];
f = frame(fixture.model({}, notWorking), { textScale: 1, focus: 0, scroll: {} });
eq(f.values.grid.items.map((t) => [t.id, t.sub, t.badge]), [['doom', 'Not working', 'installed']], 'a component that does not work');
f = frame(fixture.model({ stack: [{ name: 'main' }, { name: 'app', id: 'doom' }] }, notWorking), { textScale: 1, focus: 0, scroll: {} });
eq(text(f, 'problem'), 'Not working: installed under firmware old', 'why it does not work, on its page');
// a tool whose install step waits after a firmware update: Needs setup, and Set up on its page, which asks the updater
const setup = Object.assign(fixture.state(), { busy: null });
setup.components = [Object.assign({}, setup.components[1], { kind: 'tool', status: 'installed', installed: '1.0.1', needsSetup: 'installed under firmware old' })];
f = frame(fixture.model({}, setup), { textScale: 1, focus: 0, scroll: {} });
eq(f.values.grid.items.map((t) => [t.id, t.sub, t.badge]), [['doom', 'Needs setup', 'installed']], 'a tool that needs setup');
f = frame(fixture.model({ stack: [{ name: 'main' }, { name: 'app', id: 'doom' }] }, setup), { textScale: 1, focus: 0, scroll: {} });
eq([f.items[0].label, f.items[0].act], ['Set up', { do: 'setup', id: 'doom' }], 'Set up on its page');
setup.components[0].pendingReboot = true;
f = frame(fixture.model({ stack: [{ name: 'main' }, { name: 'app', id: 'doom' }] }, setup), { textScale: 1, focus: 0, scroll: {} });
eq([text(f, 'notes'), f.items[0].label], ['Needs setup', 'Set up'], 'its page says Needs setup, also with a restart pending');
setup.components[0].error = 'setup failed: activate exited 3';
f = frame(fixture.model({ stack: [{ name: 'main' }, { name: 'app', id: 'doom' }] }, setup), { textScale: 1, focus: 0, scroll: {} });
eq([f.items[0].label, f.items[0].act], ['Try again', { do: 'setup', id: 'doom' }], 'a failed Set up: Try again sets it up again');
// a queued removal cannot be requested again
later.components[1] = Object.assign({}, later.components[1], { status: 'installed', installed: '1.0.1', nextStart: 'remove' });
eq(laterOf({ stack: [{ name: 'main' }, { name: 'app', id: 'doom' }] }).items.map((i) => i.label).slice(0, -4).filter(notVersion),
    ['Restart head unit', 'Back'], 'a queued removal: not offered again');
eq(text(laterOf({ stack: [{ name: 'main' }, { name: 'app', id: 'car_vitals' }, { name: 'confirm', kind: 'remove', id: 'car_vitals' }] }), 'title'),
    'Remove M Vitals?');
later.components = [Object.assign({}, later.components[0], { pendingReboot: false, nextStart: null,
    error: 'the install at the start of the head unit failed: package checksum mismatch at /x' })];
f = laterOf({ stack: [{ name: 'main' }, { name: 'app', id: 'car_vitals' }] });
eq([f.items.map((i) => i.label).slice(0, -4).filter(notVersion), f.values.desc.lead],
    [['Try again', 'Back'], 'Failed: the install at the start of the head unit failed: package checksum mismatch at /x']);
// with the updater's applyFailed: a failed first install also has Remove (clears it); a failed removal's Try again removes
later.components[0].applyFailed = 'install';
eq(laterOf({ stack: [{ name: 'main' }, { name: 'app', id: 'car_vitals' }] }).items.map((i) => i.label).slice(0, -4).filter(notVersion),
    ['Try again', 'Remove', 'Back'], 'a failed first install can be cleared');
later.components = [Object.assign({}, fixture.state().components[1], { status: 'installed', installed: '1.0.1', applyFailed: 'remove',
    error: 'the removal at the start of the head unit failed: x' })];
f = laterOf({ stack: [{ name: 'main' }, { name: 'app', id: 'doom' }] });
eq([f.items.map((i) => i.label).slice(0, -4).filter(notVersion), f.items[0].act], [['Try again', 'Back'], { do: 'open', page: { name: 'confirm', kind: 'remove', id: 'doom' } }],
    'a failed removal is tried again');

// an error of about 200 characters is drawn in full, in either unit's box: on a component's page above its description,
// on a source's page
const { Recorder } = require(path.join(__dirname, '..', 'src', 'kit_record.js'));
const LONG = fixture.LONG_ERROR;
Object.keys(UNITS).forEach((unit) => {
    const p = UNITS[unit];
    const shown = (name) => {
        const s = fixture.screens().find((x) => x[0] === name);
        const m = fixture.model(s[1], Object.assign(fixture.state(), s[2] || {}));
        const texts = [];
        const draw = Recorder.prototype.text;
        Recorder.prototype.text = function (str) { texts.push(str); return draw.apply(this, arguments); };
        try {
            return Object.assign(frame(m, { textScale: p.scale, focus: -1, scroll: {}, layout: p.layout }), { texts: texts.join(' ') });
        } finally {
            Recorder.prototype.text = draw;
        }
    };
    let e = shown('app-failed');
    ok(e.texts.indexOf(`Failed: ${LONG}`) >= 0, `${unit}: the page's failure in full (${e.texts})`);
    eq([text(e, 'notes'), e.items[0].label], ['', 'Try again'], `${unit}: not cut into the panel's notes`);
    e = shown('source-failed');
    ok(e.texts.indexOf(LONG) >= 0, `${unit}: the source's error in full (${e.texts})`);
});

// confirm steps: Cancel first, and on its left, so the controller turned right goes from Cancel to the action
f = screen('confirm-remove');
eq(f.labels, ['Cancel', 'Remove']);
Object.keys(UNITS).forEach((unit) => {
    const p = UNITS[unit];
    const s = fixture.screens().find((x) => x[0] === 'confirm-remove');
    const g = frame(fixture.model(s[1], Object.assign(fixture.state(), s[2] || {})), { textScale: p.scale, focus: 0, scroll: {}, layout: p.layout });
    const [cancel, act] = ['Cancel', 'Remove'].map((l) => g.items.find((it) => it.label === l));
    ok(cancel.x + cancel.w <= act.x && Math.abs(cancel.y - act.y) < 4, `${unit} confirm: Cancel left of Remove, on one row (${cancel.x}, ${act.x})`);
    eq(g.items.indexOf(cancel), 0, `${unit} confirm: Cancel focused first`);
});
eq(text(f, 'title'), 'Remove Gauges 1.2.0?');
// an app with tools only it requires: they are listed, and Remove all takes the installed ones along
f = screen('confirm-remove-tools');
eq(f.labels, ['Cancel', 'Remove', 'Remove all']);
eq(text(f, 'text'), 'Tools only it uses: Display bridge 0.2.3, GPU renderer 1.1.0, Network driver 0.4.0');
eq([f.items[1].act, f.items[2].act], [{ do: 'remove', id: 'gauges' }, { do: 'remove', id: 'gauges', tools: ['display-bridge', 'mgu-renderd', 'mgu-uplink'] }]);
[['iDrive 7', ID7.layout], ['iDrive 8', SCREENS]].forEach(([unit, lay]) => {
    const cs = lay.screens.find((x) => x.name === 'confirm').components;
    const line = cs.find((c) => c.name === 'text');
    const also = cs.find((c) => c.name === 'also');
    ok(line.opts.wrap && line.h >= 2 * line.opts.size * 1.25 && also.y >= line.y + line.h, `${unit}: the confirm step's line wraps over two lines above Remove all`);
});
eq(screen('confirm-restart').items[1].act, { do: 'restart' });
f = screen('confirm-account');
eq(f.items[1].act, { do: 'account-remove', id: '3f9a01c2' });
eq(text(f, 'text'), 'robertn · TheoneLT83/mgu-store');

// Installed: Cancel all while something waits, else Update all for what can update now; a row's Update chip is no button (the row opens its page)
f = screen('installed');
eq([f.values.updateAll.text, f.values.restartNow.text, f.values.restartNow.act], ['Install all updates (1)', 'Cancel all', { do: 'cancel-all' }],
    'DOOM downloads and Extended dashboard waits: Cancel all beside Install all updates');
eq(own(screen('app-queued')).concat(screen('app-queued').items[0].act), ['Cancel', 'Back', { do: 'cancel', id: 'extended_dashboard' }], 'a waiting update can be cancelled');
const old = { components: fixture.state().components.map((c) => Object.assign({}, c, { cancellable: undefined })) };
eq([screen('installed', {}, old).labels[4], screen('installed', {}, old).values.restartNow.text], ['Install all updates (1)', 'Restart now'], 'an updater that cannot cancel: Restart now (greyed) there');
eq(own(screen('app-queued', {}, old)), ['Back']);
const noUp = screen('installed', {}, { components: fixture.state().components.map((c) => Object.assign({}, c, { cancellable: false, status: c.installed ? 'installed' : c.status })) });
eq([noUp.values.updateAll.text, noUp.values.updateAll.act], ['Check for updates', { do: 'check' }], 'no update: Check for updates');
eq(screen('installed', { noNet: true }, { components: fixture.state().components.map((c) => Object.assign({}, c, { cancellable: false, status: c.installed ? 'installed' : c.status })) }).values.updateAll.text,
    'No internet', 'checked with no internet and no USB stick: says so');
ok(!f.items.some((i) => i.label === 'Update'), 'the Update chip is not pressed on its own');
eq(f.items.find((i) => i.label === 'Extended dashboard' || i.act && i.act.page && i.act.page.id === 'gauges').act.do, 'open', 'its row opens the page');
ok(f.labels.indexOf('Display bridge') >= 0 && f.labels.indexOf('M Vitals') < 0, 'installed ones only');
eq(f.values.apps.items.filter((i) => i.id === 'gauges' || i.id === 'robertn_store').map((i) => i.sub),
    ['1.2.0 · new build · TheoneLT83', '0.7.0 · TheoneLT83'], 'a row names its source\'s author (an update first)');
// Installed: what runs or waits first (downloading, an update, queued, failed, restart pending), each part in the catalog's order
const ids = (g) => [g.values.apps.items.map((i) => i.id), g.values.services.items.map((i) => i.id)];
eq(ids(f), [['doom', 'gauges', 'extended_dashboard', 'vehicle_control', 'robertn_store'],
    ['display-bridge', 'mgu-updater', 'mgu-uplink', 'mgu-renderd']], 'what runs or waits first');
const sorted = (fn, busy) => {
    const s = fixture.state();
    s.busy = busy === undefined ? s.busy : busy;
    s.components = s.components.map((c) => Object.assign({}, c, fn(c) || {}));
    return ids(frame(fixture.model({ tab: 'installed' }, s), { textScale: 1, focus: -1, scroll: {} }));
};
eq(sorted((c) => (c.id === 'doom' ? { status: 'installed', installed: '1.0.1' } : c.id === 'display-bridge' ? { pendingReboot: false } : null), null),
    [['gauges', 'extended_dashboard', 'vehicle_control', 'robertn_store', 'doom'], ['mgu-updater', 'mgu-uplink', 'mgu-renderd', 'display-bridge']],
    'a finished update and a restart done: back in the catalog\'s order');
eq(sorted((c) => (c.id === 'mgu-renderd' ? { status: 'update', version: '1.2.0' } : c.id === 'mgu-uplink' ? { queued: true } : null)),
    [['doom', 'gauges', 'extended_dashboard', 'vehicle_control', 'robertn_store'], ['mgu-uplink', 'mgu-renderd', 'display-bridge', 'mgu-updater']],
    'tools: queued, an update and a restart pending first, in the catalog\'s order');
eq(sorted((c) => (c.id === 'mgu-updater' ? { nextStart: 'remove', pendingReboot: true } : c.id === 'mgu-renderd' ? { applyFailed: 'remove', error: 'x' }
    : null), { id: 'mgu-uplink', op: 'uninstall', phase: 'uninstall' })[1],
    ['mgu-updater', 'mgu-uplink', 'mgu-renderd', 'display-bridge'], 'a removal queued, running or failed first');
eq(sorted((c) => (c.id === 'mgu-renderd' ? { status: 'update', compat: 'no', pendingReboot: true } : c.id === 'mgu-uplink' ? { blocked: 'x', error: 'y' }
    : c.id === 'display-bridge' ? { pendingReboot: false } : null))[1],
    ['mgu-updater', 'mgu-uplink', 'mgu-renderd', 'display-bridge'], 'one shown as not for this unit or blocked: nothing to wait on');

// a tile's three lines (title, source, state) stay inside it, in either unit's box
const { DRAW } = require(path.join(__dirname, '..', 'src', 'am_store_widgets.js'));
Object.keys(UNITS).forEach((unit) => {
    const p = UNITS[unit];
    // the layout the page is drawn with: the full screen's in the iDrive 7 look (the fixture's) its own, with the cards
    const lay = p.layout && p.layout.id7 && p.layout.id7.full ? p.layout.id7 : p.layout || SCREENS;
    const def = lay.screens.find((x) => x.name === 'store').components.find((c) => c.name === 'grid');
    const items = frame(fixture.model({}), { textScale: p.scale, focus: -1, scroll: {}, layout: p.layout }).values.grid.items;
    const texts = [];
    const shapes = [];
    const cv = new Proxy({}, { get: (o, k) => (k === 'text' ? (str, x, y, size) => texts.push({ str, y, size })
        : k === 'textWidth' ? (str, size) => String(str).length * size * 0.55
            : (x, y, w, h) => shapes.push({ y, h: h === undefined ? 0 : h })) });
    DRAW.appGrid(cv, { text: '#fff', dim: '#888' }, { x: def.x, y: def.y, w: def.w, h: def.h }, Object.assign({}, def.opts, { items }));
    const th = def.opts.tileH, top = def.y;
    // the first row's texts but the letter tiles' letters (a card's: its title, its source with the version, its button)
    const row0 = texts.filter((t) => t.y > top && t.y < top + th && t.str.length > 1);
    // (a card's source line fit to what its button leaves: its start whole)
    const lines = def.opts.cards ? ['M Vitals', 'TheoneLT83 · 2.1.0'] : ['M Vitals', 'TheoneLT83', '2.1.0 · 402 KB'];
    const is = (t, l) => t.str === l || (def.opts.cards && t.str.indexOf(`${l} `) === 0);
    eq(row0.map((t) => lines.find((l) => is(t, l))).filter(Boolean).slice(0, lines.length), lines, `${unit}: title, source, state (not installed first)`);
    if (def.opts.cards) ok(row0.some((t) => t.str === 'Install'), `${unit}: the state on the card's button (${row0.map((t) => t.str)})`);
    // the tile's bottom 8 px hold the focus rings (store_frame.js): every line, descenders included, ends above them
    ok(row0.every((t) => t.y + 0.25 * t.size <= top + th - 8),
        `${unit}: the lines clear of the focus rings (${row0.map((t) => Math.round(t.y + 0.25 * t.size))} of ${top + th - 8})`);
    const src = row0.find((t) => is(t, lines[1]));
    ok(src.size >= (def.opts.subSize || 30) * 0.85, `${unit}: the source line readable (${src.size} px)`);
    // owner/repo too long for the tile: the owner shortened, the repo whole
    texts.length = 0;
    DRAW.appGrid(cv, { text: '#fff', dim: '#888' }, { x: def.x, y: def.y, w: def.w, h: def.h },
        Object.assign({}, def.opts, { items: [Object.assign({}, items[0], { src: 'cauliflowermossgrape-and-friends/idrive7-apps' })] }));
    ok(/^c.*…\/idrive7-apps$/.test(texts.find((t) => /idrive7/.test(t.str)).str), `${unit}: ${texts.map((t) => t.str)}`);
});

// USB, a page of Settings' Access: the stick's components, and Back
f = screen('usb');
eq(f.labels.slice(0, 3), ['Drive Recorder', 'GPU renderer', 'Back'], 'not the one for another head unit only');
eq(f.values.nav.sel, 3, 'Settings lit');
eq(text(f, 'subtitle'), 'USB STICK · 2 packages');

// the updater's capacity: a warning on the Store's status line; Settings' Storage row opens its page
eq(text(screen('store-low'), 'subtitle'), 'Low storage', 'early warning on the Store home page');
eq(text(screen('store-low', {}, { capacity: { lowFiles: true } }), 'subtitle'), 'Few file slots');
eq(text(screen('store-low', {}, { capacity: { uids: { size: 248, free: 0 } } }), 'subtitle'), 'No free app IDs');
eq(text(screen('store-low', {}, { safeMode: {} }), 'subtitle'), 'Safe mode');
ok(text(screen('store-restart', {}, { capacity: { lowSpace: true } }), 'subtitle').includes('build failed'),
    'the install error takes priority');
// Storage: a Settings card in the iDrive 8 look, a row of System information in the iDrive 7 look
const storageRow = screen('settings-low', { look: 'id8' }).values.storage;
eq([storageRow.sub, storageRow.subColor, storageRow.act], ['Low storage', '#ffb020', { do: 'open', page: { name: 'storage' } }]);
const lowRow = screen('settings-low', { stack: [{ name: 'main' }, { name: 'information' }] }).values.list.items.find((i) => i.id === 'storage');
eq([lowRow.sub, lowRow.subColor, lowRow.act], ['Low storage', '#ffb020', { do: 'open', page: { name: 'storage' } }]);
ok(screen('settings-low').values.storage.hidden, 'the iDrive 7 look: no Storage card');
const diagnostics = screen('storage');
eq(diagnostics.values.list.items.map((r) => [r.title, r.right, r.sub]), [
    ['Data  (/var/opt)', 'chip:5.0 GiB', 'Used 9.0 GiB · Reserved 256 MiB · Free file slots 91302'],
    ['System  (/)', 'chip:9 MiB', 'Used 1.8 GiB · Reserved 64 MiB · Free file slots 124555'],
    ['Free app IDs', 'chip:220 / 248', undefined], ['Unregistered IDs', 'chip:0', undefined]]);
eq(diagnostics.values.list.items.map((r) => r.chipColor), ['dim', '#ffb020', 'dim', 'dim'], 'what is low in amber');
eq(text(diagnostics, 'status'), 'System · Low storage');
eq(screen('storage', {}, { capacity: { lowFiles: true } }).values.list.items[0].subColor, '#ffb020', 'few file slots: the line in amber');
eq(screen('storage', { connected: false }).values.list.items.map((r) => r.right), ['chip:–', 'chip:–', 'chip:–', 'chip:–'],
    'no stale counts on disconnect');
eq(screen('storage', {}, { capacity: {} }).values.list.items[0].chipColor, 'dim', 'a failed reading carries no health signal');
eq(screen('storage', {}, { capacity: { available: 0 } }).values.list.items[0].right, 'chip:0 MiB');
eq(screen('storage', {}, { capacity: { available: 0 } }).values.list.items.slice(1).map((r) => r.right), ['chip:–', 'chip:–', 'chip:–'],
    'an updater without the system part, missing ID counts: unknown');
ok(!screen('settings').labels.includes('Storage'), 'older updater without capacity information');

// Settings: the look and Check now in the header; Sources (Wi-Fi in the iDrive 8 look), Accounts, Phone access, Network options; USB, System information; no
// restart while busy
f = screen('settings');
eq(f.labels.slice(4), ['iDrive 7', 'iDrive 8', 'Check now', 'Sources', 'Accounts', 'Phone access', 'Network options', 'USB',
    'System information', 'Save logs']);
// Save logs: with an updater that saves them (state.savedLogs), how the last save went, no line under it before one
eq([f.values.logs.act, f.values.logs.sub], [{ do: 'logs-save' }, ''], 'Save logs asks the updater, nothing under it');
ok(!screen('settings', {}, { savedLogs: undefined }).labels.includes('Save logs'), 'an updater that does not save logs: no card');
eq(['saving', 'saved'].map((status) => screen('settings', {}, { logsSave: { status } }).values.logs.sub), ['Saving', 'Logs saved']);
eq(screen('settings-logs-failed').values.logs.sub, 'Failed: no space left on device');
eq(screen('settings', { logsNote: 'unknown op logs-save' }, { logsSave: { status: 'saved' } }).values.logs.sub, 'Failed: unknown op logs-save',
    'the refusal of the last press over the last save');
eq(screen('settings-logs-saved', { look: 'id8' }).labels.slice(4), ['iDrive 7', 'iDrive 8', 'Check now', 'Wi-Fi', 'Accounts', 'Phone access',
    'Network options', 'USB', 'Storage', 'System information', 'Save logs', 'Restart head unit'], 'every card of the right column');
eq([f.values.usb.act, f.values.usb.right], [{ do: 'open', page: { name: 'usb' } }, 'chip:1'], 'USB opens its page, with what the stick newly offers');
// the look: the head unit's own until one is picked; each pick is a press
eq(f.items.filter((i) => /^iDrive/.test(i.label)).map((i) => i.act), [{ do: 'look', look: 'id7' }, { do: 'look', look: 'id8' }]);
eq(view(fixture.model({ tab: 'settings' })).look, 'id7', 'an iDrive 7 unit: the iDrive 7 look');
eq(view(fixture.model({ tab: 'settings' }, { unit: { hmi: 'ID8' } })).look, 'id8', 'an iDrive 8 unit: the iDrive 8 look');
eq(view(fixture.model({ tab: 'settings', look: 'id8' })).values.look.sel, 1, 'the picked look is selected');
// System information: the head unit and the Store on its card; its page lists the head unit and every version
eq([f.values.system.text, f.values.system.sub, f.values.system.act], ['System information', 'iDrive 7 · Store 0.7.0',
    { do: 'open', page: { name: 'information' } }]);
// the unit's storage (a card, not pressed) and load (on System information's line), read while Settings is shown
// (src/unit_load.js)
const GB = 1073741824;
// System information's page: the head unit's load and storage rows (not pressed); Settings' System information card: the load
const loadRows = (unit) => view(fixture.model({ tab: 'settings', stack: [{ name: 'main' }, { name: 'information' }], unit })).values.list.items
    .filter((i) => i.id === 'storage' || i.id === 'load').map((i) => [i.title, i.sub, i.subColor === '#ffb020', !i.act]);
eq(loadRows({ disk: { size: 8 * GB, free: 2.5 * GB }, cpu: 37, mem: { total: 4 * GB, avail: 1.25 * GB } }),
    [['Head unit load', 'Processor 37 % · Memory 1.3 GB free', false, true], ['Storage', '2.5 GB free of 8.0 GB', false, true]]);
eq(loadRows({ disk: { size: 8 * GB, free: 0.1 * GB }, cpu: 95, mem: null }),
    [['Head unit load', 'Processor 95 %', true, true], ['Storage', '0.1 GB free of 8.0 GB', true, true]], 'little space or a busy processor: amber');
eq([loadRows(undefined), loadRows({ disk: null, cpu: null, mem: null })], [[], []], 'nothing read yet: no rows');
const sys = view(fixture.model({ tab: 'settings', unit: { cpu: 95 } })).values.system;
eq([sys.sub, sys.subColor], ['iDrive 7 · Store 0.7.0 · Processor 95 %', '#ffb020'], 'a busy processor on the card');
const UL = require(path.join(__dirname, '..', 'src', 'unit_load.js'));
eq(UL.parseDf('Filesystem 1024-blocks Used Available Capacity Mounted on\n/dev/mmcblk0p9 8000000 5000000 3000000 63% /var/opt\n'),
    { size: 8000000 * 1024, free: 3000000 * 1024 });
eq([UL.parseDf(''), UL.parseStat('intr 1'), UL.parseMem('MemTotal: 100 kB\n')], [null, null, null], 'unreadable: null');
eq(UL.parseStat('cpu  100 0 50 800 50 0 0 0 0 0\ncpu0 1 1 1 1\n'), { busy: 150, total: 1000 });
eq(UL.parseMem('MemTotal:        4000 kB\nMemFree:  100 kB\nMemAvailable:    1000 kB\n'), { total: 4096000, avail: 1024000 });
const info = view(fixture.model({ tab: 'settings', stack: [{ name: 'main' }, { name: 'information' }] })).values.list.items;
eq(info.slice(0, 3).map((i) => [i.title, i.right]), [['iDrive 7', ''], ['Store', 'chip:0.7.0'], ['Updater', 'chip:0.4.0']], 'Information: the head unit, the Store, the updater');
ok(info.some((i) => i.id === 'mgu-renderd' && i.right === 'chip:1.1.0'), 'Information: an installed renderer and its version');
const idle = { busy: null, components: fixture.state().components.map((c) => Object.assign({}, c, { queued: false, cancellable: false })) };
ok(screen('settings', {}, idle).labels.indexOf('Restart head unit') >= 0, 'Restart head unit with nothing installing');
// every Restart greyed out while an install runs or waits, in its place, and pressable again after
const restartOff = (g, el) => [g.values[el].hidden, g.values[el].disabled];
const queuedOnly = Object.assign({}, idle, { components: idle.components.map((c, i) => Object.assign({}, c, { queued: i === 0 })) });
const unlistedQueued = Object.assign({}, idle, { components: idle.components.concat([Object.assign({}, idle.components[0],
    { id: 'gone', compat: 'no', installed: null, status: 'available', queued: true })]) });
eq([restartOff(screen('settings', {}, idle), 'restart'), restartOff(screen('settings', {}, { components: idle.components }), 'restart'),
    restartOff(screen('settings', {}, queuedOnly), 'restart'), restartOff(screen('settings', {}, unlistedQueued), 'restart')],
[[false, false], [false, true], [false, true], [false, true]], 'Settings: Restart head unit greyed out while an install runs or waits');
eq(screen('settings', {}, { components: idle.components }).labels.indexOf('Restart head unit'), -1, 'greyed out: not pressed');
['iDrive 7 embed', 'iDrive 8'].forEach((u) => {
    const box = (stOver) => {
        const g = frame(fixture.model({ tab: 'settings' }, Object.assign(fixture.state(), stOver)),
            { textScale: UNITS[u].scale, focus: 0, scroll: {}, layout: UNITS[u].layout });
        return g.values.restart;
    };
    eq(Object.assign({}, box({ components: idle.components }), { disabled: false }), box(idle), `${u}: greyed out the same button`);
});
const refused = Object.assign({}, idle, { rebootError: 'too soon after start-up, possible in 3 min' });
eq(text(screen('settings', {}, refused), 'note'), 'Restart failed: too soon after start-up, possible in 3 min', 'a refused restart beside Restart head unit');
eq(text(screen('settings', { restartNote: 'forbidden' }, idle), 'note'), 'Restart failed: forbidden', 'a restart not sent or refused, beside it too');

// Installed: the online state as on Store, after the title and before the counts, in every box and look
const main = [{ name: 'main' }];
eq([screen('installed'), screen('store-no-internet', { tab: 'installed', stack: main }), screen('offline', { tab: 'installed', stack: main })]
    .map((g) => (g.values.online.items[0] || {}).text), ['Online', 'Offline', undefined], 'Installed: Online, Offline, nothing without the updater');
Object.keys(UNITS).forEach((unit) => ['id7', 'id8'].forEach((look) => ['installed', 'installed-restart'].forEach((n) => {
    const s = fixture.screens().find((x) => x[0] === n);
    const m = Object.assign(fixture.model(s[1], s[2] ? Object.assign(fixture.state(), s[2]) : undefined), { look });
    const p = UNITS[unit];
    const c = (name) => layoutOf(m, { textScale: p.scale, scroll: {}, layout: p.layout }).st.components.find((o) => o.name === name);
    const [title, online, sub] = [c('title'), c('online'), c('subtitle')];
    // the full screen's iDrive 7 look: no title (its tab names it), the online state in the panel, by Check for updates
    if (!title) return ok(unit === 'iDrive 7 full screen' && look === 'id7' && online && c('checkAgain') && online.x > c('checkAgain').x,
        `${unit} ${n} (${look} look): the online state beside Check for updates`);
    // the iDrive 8 design has the counts under the title
    ok((title.opts.hidden || online.x > title.x) && (sub.y > online.y + online.h || sub.x >= online.x + online.w),
        `${unit} ${n} (${look} look): the online state after the title, the counts after it`);
})));

// Restart now on Store and Installed: while a restart is pending and Restart head unit is offered, it opens that one's
// confirm step; on Installed it sits right of Update all, as wide and as high
const restartAct = { do: 'open', page: { name: 'confirm', kind: 'restart' } };
const shown = (g) => !g.values.restartNow.hidden;
f = screen('store-restart');
eq(f.labels.slice(4, 8), ['Restart now', 'All', 'Apps', 'Tools'], 'Store: Restart now before the filters and the tiles');
eq([f.items[4].act, screen('settings', {}, idle).items.find((it) => it.label === 'Restart head unit').act], [restartAct, restartAct],
    'Restart now opens the confirm step Restart head unit opens');
f = screen('installed-restart');
eq(f.labels.slice(4, 6), ['Install all updates (3)', 'Restart now'], 'Installed: Restart now after Update all, before the rows');
eq(f.items[5].act, restartAct);
eq(f.values.services.items.map((i) => i.right).filter((r) => /^chip:/.test(r)), ['chip:Restart pending', 'chip:Not working'],
    'Installed: a row restarting and one not working');
eq([shown(screen('installed')), shown(screen('store'))], [true, true], 'kept while an install runs');
// greyed out then, and still in the focus order: the rows after it keep their place
f = screen('store');
eq([f.values.restartNow.disabled, f.labels[4], f.items[4].act, f.items[4].keepPlace], [true, 'Restart now', null, true],
    'Store: Restart now greyed out while an install runs, in its place');
const storeRestartNow = (st) => { const g = screen('store-restart', {}, st); return [g.values.restartNow.disabled, g.items[4].label, g.items[4].act]; };
eq([storeRestartNow(queuedOnly), storeRestartNow(idle)], [[true, 'Restart now', null], [false, 'Restart now', restartAct]],
    'Store: greyed out and inert while one waits, pressable again once nothing is left');
eq([screen('installed', {}, old).values.restartNow.disabled, screen('installed-restart', {}, queuedOnly).values.restartNow.disabled,
    screen('installed-restart', {}, idle).values.restartNow.disabled], [true, true, false], 'Installed: greyed out while an install runs or waits');
const cancellable = { components: queuedOnly.components.map((c, i) => Object.assign({}, c, { cancellable: i === 0 })) };
eq([screen('installed-restart', {}, cancellable).values.restartNow.text, !!screen('installed-restart', {}, cancellable).values.restartNow.disabled], ['Cancel all', false],
    'Installed: Cancel all in its place while the updater can cancel what waits');
const confirmRestart = (st) => frame(fixture.model({ stack: [{ name: 'main' }, { name: 'confirm', kind: 'restart' }] }, st),
    { textScale: 1, focus: 0, scroll: {} }).values.now.disabled;
eq([confirmRestart(idle), confirmRestart({})], [false, true], 'its confirm step\'s Restart: off while an install runs');
const restarted = Object.assign({}, idle, { components: idle.components.map((c) => Object.assign({}, c, { pendingReboot: false })) });
eq([shown(screen('store-restart', {}, restarted)), shown(screen('installed-restart', {}, restarted))], [false, false],
    'hidden with no restart pending');
eq(shown(screen('installed-restart', {}, { rebooting: true })), false, 'hidden while the unit restarts');
eq(shown(screen('installed-restart', {}, { rebooting: undefined })), false, 'hidden with an updater that cannot restart');
const otherUnit = Object.assign({}, restarted, { components: restarted.components.concat([Object.assign({}, idle.components[0],
    { id: 'gone', compat: 'no', installed: null, status: 'available', pendingReboot: true })]) });
eq(shown(screen('store-restart', {}, otherUnit)), false, 'a row the Store does not list counts for nothing');
// Installed's held rows keep Restart now as drawn
eq([shown(screen('installed-restart', { held: { apps: [], services: [], restart: false } })),
    shown(screen('installed-restart', { held: { apps: [], services: [], restart: true } }, restarted)),
    shown(screen('installed', { held: { apps: [], services: [], restart: true } }, { rebooting: true }))], [false, true, false],
'Installed\'s held rows: Restart now as drawn, while the unit is not restarting');
const overlap = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
Object.keys(UNITS).forEach((unit) => {
    const p = UNITS[unit];
    const at = (name, stOver) => {
        const s = fixture.screens().find((x) => x[0] === name);
        const m = fixture.model(s[1], Object.assign(fixture.state(), s[2], stOver || {}));
        return frame(m, { textScale: p.scale, focus: -1, scroll: {}, layout: p.layout });
    };
    const item = (g, label) => g.items.find((it) => it.label === label);
    const both = at('installed-restart');
    const [all, now] = [item(both, 'Install all updates (3)'), item(both, 'Restart now')];
    const st = at('store-restart');
    const filters = st.items.find((it) => /^All\b/.test(it.label));
    if (both.values.rsBox) {
        // the full screen's iDrive 7 look: in the panel, Restart now in its box at the foot, under Update all, wherever that is
        ok(now.y > all.y + all.h && now.x + now.w > all.x + all.w - 40, `${unit} Installed: Restart now under Update all, at the panel's foot`);
        ok(item(st, 'Restart now').x > filters.x + filters.w, `${unit} Store: Restart now after the filters`);
    } else {
        eq([now.w, now.h, now.y], [all.w, all.h, all.y], `${unit} Installed: Restart now as wide, high and placed as Update all`);
        ok(all.x + all.w < now.x, `${unit} Installed: Update all, then Restart now, side by side`);
        eq(item(at('installed-restart', { components: idle.components.map((c) => Object.assign({}, c, { status: 'installed' })) }), 'Restart now').x,
            now.x, `${unit} Installed: Restart now alone where it is beside Update all`);
        eq(item(at('installed-restart', restarted), 'Install all updates (3)').x + all.w, now.x + now.w,
            `${unit} Installed: Update all alone at the right edge`);
        ok(item(st, 'Restart now').x + item(st, 'Restart now').w < filters.x, `${unit} Store: Restart now left of the filters`);
    }
    [[both, 'Installed'], [st, 'Store']].forEach(([g, name]) => {
        const it = item(g, 'Restart now');
        eq(g.items.filter((o) => o !== it && !o.box && overlap(it, o)).map((o) => o.label), [], `${unit} ${name}: Restart now overlaps no other button`);
    });
});

// Leave safe mode on Store: in the deploy tool's safe mode while nothing installs, after the side menu, in Restart now's place
const SAFE = { safeMode: { at: '2026-11-09T10:00:00Z', reason: '4 starts' } };
f = screen('store-safe-mode');
eq([f.labels.slice(0, 5), f.items[4].act, text(f, 'subtitle')], [['Store', 'Installed', 'Wi-Fi', 'Settings', 'Leave safe mode'],
    { do: 'safe-mode-off' }, 'Safe mode'], 'Store in safe mode: the side menu, then Leave safe mode; the status line says so');
eq(f.labels.indexOf('Restart now'), -1, 'Restart now gives it its place');
eq(screen('store-safe-mode', {}, { busy: { id: 'doom', op: 'install', phase: 'download' } }).labels.indexOf('Leave safe mode'), -1,
    'hidden while an install runs');
eq(screen('store-safe-mode', { connected: false }).labels.indexOf('Leave safe mode'), -1, 'hidden without the updater');
eq(screen('store-restart').labels.indexOf('Leave safe mode'), -1, 'none out of safe mode');
eq(['installed', 'usb', 'settings'].map((n) => screen(n, {}, SAFE).labels.indexOf('Leave safe mode')), [-1, -1, -1], 'on Store only');
Object.keys(UNITS).forEach((unit) => {
    const p = UNITS[unit];
    const at = (name) => {
        const s = fixture.screens().find((x) => x[0] === name);
        const m = fixture.model(s[1], Object.assign(fixture.state(), s[2]));
        return frame(m, { textScale: p.scale, focus: -1, scroll: {}, layout: p.layout });
    };
    const g = at('store-safe-mode');
    // (the full screen's iDrive 7 look: after the filters, in the row they start)
    const it = g.items.find((o) => o.label === 'Leave safe mode');
    if (!/^All\b/.test(g.items[4].label)) eq(g.items[4], it, `${unit} Store: Leave safe mode after the side menu`);
    const now = at('store-restart').items.find((o) => o.label === 'Restart now');
    eq([it.label, it.x + it.w, it.y, it.h], ['Leave safe mode', now.x + now.w, now.y, now.h], `${unit} Store: Leave safe mode where Restart now is`);
    eq(g.items.filter((o) => o !== it && !o.box && overlap(it, o)).map((o) => o.label), [], `${unit} Store: Leave safe mode overlaps no other button`);
});

// a source: Remove; the GitHub App's install page while a sign-in does not reach it
f = screen('source');
eq(own(f), ['Remove', 'Back']);
eq([f.values.appQr.text, f.values.panel.hidden], ['', true], 'a source that reads needs no install page');
f = screen('source-install-app');
eq([f.values.appLabel.text, f.values.appQr.text], ['Install on GitHub', 'https://github.com/apps/mgu-store/installations/new']);
eq(screen('source-install-app', {}, { signinApp: null }).values.appQr.text, '', 'none without the App');
eq(screen('source-install-app', {}, { tokens: [] }).values.appQr.text, '', 'none before a sign-in');

// Accounts: Sign in with GitHub only with state.signin; Add token; Add token's status line
eq(own(screen('accounts')), ['robertn', '0badc0de', 'Sign in with GitHub', 'Add token', 'Back']);
eq(own(screen('accounts', {}, { signin: false })), ['robertn', '0badc0de', 'Add token', 'Back']);
eq(screen('accounts').items[3].act, { do: 'add-token' });
f = screen('accounts-token-refused');
eq([text(f, 'status'), f.values.status.color], ['Add token failed: GitHub does not accept this token', '#ffb020']);

// a repo being added: only what it has, then Back; Sign in and Add token while no account reaches it, Try again after a failure
f = screen('pick');
eq(own(f), ['Releases', 'Branch', 'Back']);
eq([text(f, 'title'), text(f, 'status'), f.values.list.items[1].sub], ['cauliflowermossgrape/idrive7-apps', '', 'develop +3']);
eq(f.items[1].act, { do: 'pick', channel: 'branch' });
// Branch: its branches on their own page, Find branch narrowing them, pressed again showing all
f = screen('branches');
eq(own(f), ['Find branch', 'main', 'develop', 'feature/gauges', 'redline', 'Back']);
eq([text(f, 'title'), f.items[0].act, f.items[2].act], ['cauliflowermossgrape/idrive7-apps', { do: 'find-branch' }, { do: 'pick', channel: 'branch:develop' }]);
f = screen('branches-found');
eq([own(f), f.values.search.vicon], [['red', 'redline', 'Back'], 'close']);
eq(screen('branches-found', { pick: { repo: 'o/r', query: 'zzz', probe: { status: 'ok', branches: ['main', 'dev'] } } }).values.list.empty, 'Nothing here');
eq(own(screen('branches', { pick: { repo: 'o/r', probe: { status: 'ok', branches: ['main'] } } })), ['main', 'Back'], 'one branch: nothing to find');
f = screen('pick-private');
eq(own(f), ['Sign in with GitHub', 'Add token', 'Back']);
eq(text(f, 'status'), 'Not found or private');
eq(text(screen('pick-private', { accountsNote: { text: 'Checking token', error: false },
    pick: { repo: 'someone/private-apps', probe: { status: 'auth-needed' }, tokenNote: true } }), 'status'), 'Checking token',
'Add token pressed on the page: its status there');
eq(text(screen('pick-private', { accountsNote: { text: 'Added octo', error: false } }), 'status'), 'Not found or private',
    'an Add token from elsewhere: not');
eq(screen('pick-private').items[1].act, { do: 'pick-add-token' });
f = screen('pick-offline');
eq([own(f), text(f, 'status')], [['Try again', 'Back'], 'Offline']);
eq(f.items[0].act, { do: 'pick-retry' });
eq(text(screen('pick', { pick: { repo: 'o/r', probe: null } }), 'status'), 'Checking');

// the type page (a Wi-Fi password, iDrive 8's text entry): the text, the keyboard's keys in focus order, each pressing what it types
const { typeKey } = require(path.join(__dirname, '..', 'src', 'store_ui.js'));
f = screen('type');
eq([text(f, 'title'), text(f, 'field')], ['Add source', 'robertnisipeanu/mgu-store']);
eq(own(f).slice(0, 11), ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'q']);
eq(own(f).slice(-8), ['https://', 'github.com/', '.com', '-', '_', ':', 'OK', 'Back'], 'App Manager 2\'s URL keys, OK, Back');
eq(f.items[0].act, { do: 'key', key: '1' });
ok(own(f).indexOf('#+=') < 0, 'the URL keys have no symbols page');
f = screen('type-token');
eq(text(f, 'field'), '········3c4d', 'a token: its last 4 characters');
ok(own(f).indexOf('Q') >= 0 && own(f).indexOf('q') < 0, 'Shift: capitals');
eq(own(screen('type-symbols')).slice(10, 20), ['!', '@', '#', '$', '%', '^', '&', '*', '(', ')'], 'the symbols page');
/* Presses keys by what they show on the page's frame in unit's box; true once its Enter key was pressed. */
function typeOn(unit, page, keys) {
    const p = UNITS[unit];
    let done = false;
    keys.forEach((label) => {
        const items = frame(fixture.model({ tab: 'settings', stack: [{ name: 'main' }, page] }),
            { textScale: p.scale, focus: -1, scroll: {}, layout: p.layout }).items;
        const k = items.find((i) => i.label === label);
        ok(k && k.act.do === 'key', `${unit}: a key ${label} (${items.map((i) => i.label)})`);
        done = typeKey(page, k.act.key) || done;
    });
    return done;
}
Object.keys(UNITS).forEach((unit) => {
    let page = { name: 'type', title: 'Add source', text: '' };
    ok(!typeOn(unit, page, ['github.com/', 'Shift', 'O', 'Shift', '/', 'r', '_', '1', 'Delete', '2']), `${unit}: not done while typing`);
    eq(page.text, 'github.com/O/r_2', `${unit}: URL keys, Shift, Delete`);
    ok(typeOn(unit, page, ['OK']) && page.text === 'github.com/O/r_2', `${unit}: OK gives the text`);
    page = { name: 'type', title: 'Password', text: '', layout: 'text', symbols: true, go: 'Connect' };
    typeOn(unit, page, ['Shift', 'W', 'Shift', 'i', '#+=', '-', '\\', '"', '`', 'abc', 'Space', 'x', 'Delete', '#+=', '!']);
    eq(page.text, 'Wi-\\"` !', `${unit}: Shift, the symbols page and back, Space, Delete`);
    ok(typeOn(unit, page, ['Connect']), `${unit}: its Enter key says Connect`);
});
// the word keys with their symbols page type every printable ASCII character
['id7', 'id8'].forEach((look) => {
    const reach = new Set();
    [{ shift: false }, { shift: true }, { sym: true }].forEach((o) => own(screen('type-text',
        { look, stack: [{ name: 'main' }, Object.assign({ name: 'type', layout: 'text', symbols: true, go: 'Connect' }, o)] }))
        .forEach((l) => reach.add(l === 'Space' ? ' ' : l)));
    eq(Array.from({ length: 95 }, (x, i) => String.fromCharCode(32 + i)).filter((c) => !reach.has(c)), [], `${look}: ASCII 32 to 126`);
});
const capped = { name: 'type', text: '', max: 3 };
typeOn('iDrive 8', capped, ['a', 'b', 'c', 'd']);
eq(capped.text, 'abc', 'no more than max');
const near = { name: 'type', text: '', max: 10 };
typeOn('iDrive 8', near, ['a', 'github.com/', '.com', 'b']);
eq(near.text, 'a.comb', 'a key that would go past max types nothing');

// Wi-Fi (the uplink's, state.uplink.wifi): Settings' first card opens its page (what it is joined to, its state), which says
// its state
f = screen('settings');
eq([f.items.find((i) => i.label === 'Wi-Fi').act, f.values.wifi.hidden], [{ do: 'open', page: { name: 'wifi' }, root: true }, true],
    'the iDrive 7 look: Wi-Fi in the menu, not in Settings');
f = screen('settings', { look: 'id8' });
eq([f.values.wifi.act, f.values.wifi.ssid, f.values.wifi.status, f.values.sources.hidden], [{ do: 'open', page: { name: 'wifi' } },
    'Mario iPhone', 'Online', true], 'the iDrive 8 look: Wi-Fi as Settings\' first card, Sources a tab');
eq(screen('settings', { look: 'id8' }, { uplink: null }).values.wifi.text, 'Internet', 'without the uplink\'s Wi-Fi: Internet');
const wifiPage = (w) => screen('wifi', {}, { uplink: Object.assign({}, fixture.state().uplink, { wifi: Object.assign({}, fixture.state().uplink.wifi, w) }) });
eq([{ link: 'connected' }, { link: 'connecting', ssid: 'Cafe' }, { enabled: false, link: 'off', ssid: '' },
    { link: 'unavailable', ssid: '', error: 'wlan1 is in access point mode' },
    { link: 'failed', ssid: '', error: 'wpa_supplicant ended (exit status 1)' }, { link: 'idle', ssid: '', error: 'could not join Cafe' },
    { link: 'idle', ssid: '' }].map((w) => text(wifiPage(w), 'state')),
['Connected · Mario iPhone', 'Connecting · Cafe', 'Not used', 'Unavailable', 'Failed', 'Error', 'Not connected']);
// wireless CarPlay or Android Auto keeps the uplink from searching: the page's line says so while not joined
eq([{ link: 'idle', ssid: '', paused: 'carplay' }, { link: 'idle', ssid: '', paused: 'android-auto' }].map((w) => text(wifiPage(w), 'subtitle')),
    ['Paused for wireless CarPlay', 'Paused for wireless Android Auto']);
eq(screen('wifi-band').values.networks.items.map((n) => n.sub).slice(0, 2), ['Online · Strong · 2.4 GHz', 'Secured · Strong'],
    'the page: on the joined network\'s row');
eq(screen('wifi').values.networks.items[0].sub, 'Online · Strong', 'the page without a frequency: as before');
f = screen('wifi');
eq([f.labels.slice(0, 4), f.labels[f.labels.length - 1]], [['Store', 'Installed', 'Wi-Fi', 'Settings'], 'Back'],
    'the menu\'s Wi-Fi page: in focus order as a tab, the menu first, Back last');
f = screen('wifi-paused');
eq([text(f, 'subtitle'), text(f, 'state'), own(f).indexOf('Scan') >= 0], ['Paused for wireless Android Auto', 'Not connected', true],
    'paused: the page says so; Scan stays');
// the page: the network joined first, then the scan's, then saved ones out of range; a tap joins a saved or open one and asks a
// secured one's password; a saved one has Forget; Don't use Wi-Fi, Scan
f = screen('wifi');
eq(own(f), ['Allow 5 GHz', 'Forget', 'FRITZ!Box 7590 XY', 'Cafe Free WiFi', 'Telekom_FON', 'Forget', "Don't use Wi-Fi", 'Scan', 'Back']);
eq(f.values.networks.items.map((n) => n.sub), ['Online · Strong', 'Secured · Strong', 'Open · Good', 'Open · Weak', 'Saved · not in range']);
eq([text(f, 'subtitle'), text(f, 'state'), text(f, 'info')], ['5 networks', 'Online · Mario iPhone', 'IP 172.20.10.3 · -52 dBm']);
eq([f.items[4].act, f.values.allow5.items[0].right], [{ do: 'wifi-5ghz' }, 'toggle:off'], 'Allow 5 GHz: a switch, off');
eq(f.items.slice(5, 10).map((i) => i.act), [{ do: 'open', page: { name: 'confirm', kind: 'wifi-forget', ssid: 'Mario iPhone' } },
    { do: 'wifi-password', ssid: 'FRITZ!Box 7590 XY' }, { do: 'wifi-join', ssid: 'Cafe Free WiFi' }, { do: 'wifi-join', ssid: 'Telekom_FON' },
    { do: 'open', page: { name: 'confirm', kind: 'wifi-forget', ssid: 'Home' } }]);
eq(f.items.slice(10, 12).map((i) => i.act), [{ do: 'wifi-power' }, { do: 'wifi-scan' }]);
eq(screen('wifi', {}, { uplink: Object.assign({}, fixture.state().uplink, { wifi: Object.assign({}, fixture.state().uplink.wifi,
    { allow5ghz: true }) }) }).values.allow5.items[0].right, 'toggle:on');
eq(screen('wifi', {}, { uplink: Object.assign({}, fixture.state().uplink, { wifi: Object.assign({}, fixture.state().uplink.wifi,
    { allow5ghz: undefined }) }) }).values.allow5.items, [], 'no Allow 5 GHz with an uplink without it (before 0.7.6)');
// joined on 5 GHz to a network without 2.4 GHz: what to do, an iPhone's hotspot by its setting
eq(text(screen('wifi-5ghz-only'), 'note'), 'On the iPhone, turn on Maximize Compatibility');
eq(text(screen('wifi-5ghz-only-ap'), 'note'), 'This network is 5 GHz only: CarPlay audio may drop');
eq(text(screen('wifi'), 'note'), '');
f = screen('wifi-off');
eq([own(f), f.values.networks.empty, text(f, 'state')], [['Use Wi-Fi', 'Back'], 'Not used', 'Not used'],
    'not used: no networks, no Scan, no Allow 5 GHz');
// failed: the reason shown, no Scan
f = screen('wifi', {}, { uplink: Object.assign({}, fixture.state().uplink, { wifi: { enabled: true, link: 'failed', networks: [], saved: [],
    scanning: false, error: 'wpa_supplicant ended (exit status 1) (trying again in 30s)' } }) });
eq([text(f, 'state'), text(f, 'note'), f.values.scan.disabled], ['Failed', 'wpa_supplicant ended (exit status 1) (trying again in 30s)', true]);
// the uplink's state missing (it restarts): waiting, nothing to press but Back
f = screen('wifi', {}, { uplink: null });
eq([text(f, 'state'), f.values.networks.empty, own(f)], ['Waiting', 'Waiting', ['Back']]);
f = screen('wifi-failed');
eq([text(f, 'state'), text(f, 'note')], ['Error', 'could not join "FRITZ!Box 7590 XY" (wrong password, or out of range)']);
eq(f.items[5].act, { do: 'wifi-join', ssid: 'Mario iPhone' }, 'a saved network not joined: a tap joins it');
eq(text(screen('wifi', { uplinkNote: 'needs mgu-uplink 0.7.0 or newer, running' }), 'note'), 'needs mgu-uplink 0.7.0 or newer, running',
    'the updater\'s or uplink\'s refusal');
ok(own(screen('wifi', {}, { uplink: Object.assign({}, fixture.state().uplink, { wifi: Object.assign({}, fixture.state().uplink.wifi,
    { scanning: true }) }) })).indexOf('Scan') < 0, 'no Scan while it scans');
// the password: word keys and symbols, Connect only from 8 characters
f = screen('wifi-password');
eq([text(f, 'title'), text(f, 'field'), f.values.field.label], ['FRITZ!Box 7590 XY', '···', 'Password · at least 8 characters']);
ok(own(f).indexOf('Connect') >= 0 && own(f).indexOf('#+=') >= 0, 'word keys with the symbols page, Connect');
const pass = { name: 'type', title: 'FRITZ!Box 7590 XY', text: '', label: 'Password', layout: 'text', symbols: true, go: 'Connect', min: 8, max: 63 };
ok(!typeOn('iDrive 8', pass, ['s', 'e', 'c', 'r', 'e', 't', '1', 'Connect']), 'Connect does nothing under 8 characters');
ok(typeOn('iDrive 8', pass, ['#+=', '!', 'Connect']) && pass.text === 'secret1!', 'then gives the password');
// Forget asks first
f = screen('confirm-wifi-forget');
eq([f.labels, text(f, 'title'), text(f, 'text'), f.items[1].act], [['Cancel', 'Forget'], 'Forget network?', 'Home', { do: 'wifi-forget', ssid: 'Home' }]);
// the preferred connection: Automatic and the uplink's three groups; the preferred one marked, the others a tap away
f = screen('prefer');
eq(own(f), ['Automatic', 'USB', 'Phone', 'Phone over USB', 'Back']);
eq([text(f, 'status'), f.values.list.items[1].right, f.values.list.items[1].sub], ['Online through Wi-Fi', 'chip:Preferred', 'In use']);
eq([f.items[0].act, f.items[2].act], [{ do: 'uplink-prefer', kind: '' }, { do: 'uplink-prefer', kind: 'phone' }]);
f = screen('prefer', {}, { uplink: Object.assign({}, fixture.state().uplink, { device: { kind: 'iphone', name: 'iPhone' }, preferred: 'usb' }) });
eq([text(f, 'status'), f.values.list.items[3].sub, f.values.list.items[2].right], ['Online through Phone', 'In use', 'chip:Preferred']);
// Phone over USB: a switch below the groups, with an uplink and updater that report it (mgu-uplink 0.7.7, mgu-updater 0.8.32)
f = screen('prefer');
eq([f.values.usbPhone.items.map((i) => [i.title, i.right]), f.items[3].act], [[['Phone over USB', 'toggle:on']], { do: 'usb-phone' }]);
eq(screen('prefer', {}, { uplink: Object.assign({}, fixture.state().uplink, { usbPhone: false }) }).values.usbPhone.items[0].right, 'toggle:off');
eq(screen('prefer', {}, { uplink: Object.assign({}, fixture.state().uplink, { usbPhone: undefined }) }).values.usbPhone.items, [],
    'no Phone over USB with an uplink or updater without it');
eq(screen('prefer', {}, { uplink: null }).values.usbPhone.items, [], 'no Phone over USB while the uplink does not run');
eq(SCREENS.screens.concat(require(path.join(__dirname, '..', 'src', 'store_compact.js')).compact(1796, 632).screens)
    .filter((s) => s.name === 'prefer').map((s) => s.components.find((c) => c.name === 'usbPhone').opts.empty), ['', ''],
    'hidden, the row leaves no empty-list text');
// unavailable: the reason shown, no Scan
f = screen('wifi', {}, { uplink: Object.assign({}, fixture.state().uplink, { wifi: { enabled: true, link: 'unavailable', networks: [], saved: [],
    scanning: false, error: 'wlan1 is in access point mode' } }) });
eq([text(f, 'state'), text(f, 'note'), f.values.networks.empty, f.values.scan.disabled, text(f, 'subtitle')],
    ['Unavailable', 'wlan1 is in access point mode', 'Unavailable', true, '']);

ok(screen('network').labels.indexOf('DNS') < 0, 'older uplinks do not offer DNS');
eq(screen('network', {}, { uplink: Object.assign({}, fixture.state().uplink, { dns: 'network' }) }).items.find((i) => i.label === 'DNS').act,
    { do: 'open', page: { name: 'dns' } });
f = screen('dns');
eq(f.values.rows.items.map((row) => row.title), ['Network (recommended)', 'Google', 'Cloudflare', 'Quad9', 'Custom', 'Test connection']);
eq(f.values.rows.items[0].right, 'chip:In use');
eq(f.values.rows.items[2].act, { do: 'dns-set', server: 'cloudflare' });
eq(f.values.rows.items[5].act, { do: 'dns-test' });
eq(screen('dns', {}, { uplink: { dns: 'google' }, online: false }).values.rows.items[0].act, { do: 'dns-set', server: 'network' });
ok(screen('dns', {}, { dnsTest: 'checking', uplink: { dns: 'network' } }).values.rows.items.every((r) => !r.act), 'check in progress');
eq(screen('dns-error').values.rows.items[4].sub, '192.168.10.1');
eq(text(screen('dns-error'), 'status'), 'Cannot connect to GitHub');

// the proxy (an updater from 0.8.28): a row of Network options (a row in Settings' access card, with Preferred connection and
// DNS); its page turns it on or off and sets its address
f = screen('settings');
eq(['sources', 'accounts', 'phone', 'network', 'usb', 'system'].map((n) => [f.values[n].text, f.values[n].sub]), [['Sources', '4 sources'],
    ['Accounts', '2 accounts'], ['Phone access', 'Off'], ['Network options', 'Preferred connection · Proxy'], ['USB', 'USB STICK'],
    ['System information', 'iDrive 7 · Store 0.7.0']]);
eq(f.items.find((i) => i.label === 'Network options').act, { do: 'open', page: { name: 'network' } });
f = screen('network');
eq([text(f, 'title'), f.values.list.items.map((i) => [i.title, i.sub])], ['Network options', [['Preferred connection', 'Wi-Fi'], ['Proxy', 'Off']]]);
eq(f.items.find((i) => i.label === 'Proxy').act, { do: 'open', page: { name: 'proxy' } });
ok(screen('network', {}, { proxy: undefined }).labels.indexOf('Proxy') < 0, 'no Proxy row with an updater before 0.8.27');
eq(screen('network', {}, { proxy: { on: true, kind: 'socks5', address: '192.168.8.1:7891', error: null } }).values.list.items[1].sub, '192.168.8.1:7891');
const proxyBad = { proxy: { on: true, kind: 'http', address: '10.0.0.1:3128', error: 'x' } };
eq([screen('proxy-error').values.network, screen('network', {}, proxyBad).values.list.items[1].sub,
    screen('settings', {}, proxyBad).values.network.sub], [undefined, 'Error', 'Proxy: Error'], 'a proxy error shows on Settings\' card');
ok(!screen('settings', {}, { proxy: undefined, uplink: null }).labels.includes('Network options'), 'nothing to set: no Network options');
f = screen('proxy');
eq([own(f), f.values.rows.items.map((i) => [i.title, i.sub, i.right]), text(f, 'error')],
    [['Proxy', 'Address', 'Back'], [['Proxy', '', 'toggle:off'], ['Address', 'None', 'chevron']], '']);
eq(f.items.slice(0, 2).map((i) => i.act), [{ do: 'proxy-toggle' }, { do: 'proxy-edit' }]);
f = screen('proxy-on');
eq(f.values.rows.items.map((i) => [i.sub, i.right]), [['', 'toggle:on'], ['socks5://192.168.8.1:7891', 'chevron']]);
eq(text(screen('proxy-error'), 'error'), 'proxy 192.168.8.1:7890: connection refused (5 tries)');
eq(text(screen('proxy-on', { proxyNote: 'cannot save the proxy: EROFS' }), 'error'), 'cannot save the proxy: EROFS', 'a refused change');
f = screen('type-proxy');
eq([text(f, 'title'), text(f, 'field')], ['Proxy', 'socks5://192.168.8.1:7891']);

// sign-in, phone, no updater
f = screen('login');
eq([text(f, 'code'), text(f, 'status'), f.values.qr.text], ['WDJB-MJHT', 'Waiting for sign-in', 'https://github.com/login/device']);
eq(own(f), ['Cancel', 'Back']);
const drawQr = require('../src/store_elements.js').DRAW.qr;
function drawsCode(url) {
    let ink = false;
    drawQr({ roundRect() {}, fillRect() { ink = true; } }, {}, { x: 0, y: 0, w: 360, h: 360 }, { text: url });
    return ink;
}
const oversized = 'https://example.test/' + 'x'.repeat(4096);
ok(drawsCode(f.values.qr.text), 'a valid sign-in code draws');
ok(!drawsCode(oversized), 'an oversized URL leaves the QR blank');
ok(!drawsCode(oversized), 'the next frame cannot reuse the cached sign-in code');
ok(drawsCode(f.values.qr.text), 'the valid sign-in code still draws');
f = screen('phone');
eq(own(f), ['Phone access', 'Back']);
ok(/#t=6f1c/.test(f.values.qr.text), 'the access URL as QR code');
eq(text(screen('offline'), 'subtitle'), 'Restart the head unit to finish setup');

// internet: the page says whether the car is online and how to connect it; offline, the Store points to it
f = screen('internet');
eq([own(f), text(f, 'status')], [['Back'], 'Connected']);
eq(f.values.ways.items.map((w) => [w.vicon, w.title]), [['wifi', 'Wi-Fi'], ['iphone', 'iPhone'], ['android', 'Android phone'], ['lteStick', 'USB LTE stick']], 'the ways to connect, a card each');
ok(/USB tethering/.test(f.values.ways.items[2].text) && /Personal Hotspot/.test(f.values.ways.items[1].text), 'how, on the phones');
eq(f.values.ways.items[0].text.length, 3, 'Wi-Fi: the hotspot, Scan, the network and its password, as steps');
eq(text(screen('internet-offline'), 'status'), 'Not connected');
eq(text(screen('store-no-internet'), 'subtitle'), 'No internet: Settings > Internet shows how to connect the car');
// every character on these screens is in the baked fonts (tools/bake_fonts.py TEXT); others draw as '?'
const BAKED = new Set(Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).concat(Array.from('·…→–—°×\n')));
['internet', 'store-no-internet'].forEach((name) => ['steps', 'subtitle'].forEach((k) => {
    const t = text(screen(name), k) || '';
    const missing = Array.from(t).filter((c) => !BAKED.has(c));
    eq(`${name} ${k}: ${missing.join('')}`, `${name} ${k}: `);
}));
f = screen('settings', {}, { uplink: null });
eq(f.items[f.labels.indexOf('Internet')].act, { do: 'open', page: { name: 'internet' }, root: true }, 'without the uplink\'s Wi-Fi: Internet in the menu');
eq(screen('internet', {}, { uplink: null }).labels.slice(0, 4), ['Store', 'Installed', 'Internet', 'Settings'], 'a page of the menu\'s: the menu first');

// package pictures: components[].icon is drawn from that file
f = screen('store', {}, { components: [Object.assign(fixture.state().components[1], { icon: '/run/mgu-updater/icons/doom.png' })] });
eq([f.values.grid.items[0].icon, f.icons], ['key:/run/mgu-updater/icons/doom.png', ['/run/mgu-updater/icons/doom.png']]);

// the full screen's iDrive 7 look: Store's cards and the panel of the picked one, Installed's parts and its panel
{
    const FULL = UNITS['iDrive 7 full screen'];
    const at = (name, over, stOver) => {
        const s = fixture.screens().find((x) => x[0] === name);
        const st = s[2] || stOver ? Object.assign(fixture.state(), s[2] || {}, stOver || {}) : undefined;
        return frame(fixture.model(Object.assign({}, s[1], over || {}), st), { textScale: 1, focus: -1, scroll: {}, layout: FULL.layout });
    };
    let g = at('store');
    const cards = g.values.grid.items;
    eq([g.values.dName.text, cards[0].selected, cards.filter((c) => c.selected).length, cards[0].act], ['M Vitals', true, 1,
        { do: 'select', id: cards[0].id }], 'Store: the panel shows the first card until one is picked; a card picks itself');
    g = at('store', { sel: cards[2].id });
    eq([g.values.dName.text, g.values.selId, g.values.grid.items[2].selected], [cards[2].title, cards[2].id, true], 'Store: the picked one in the panel');
    eq(at('store', { sel: 'gone' }).values.dName.text, 'M Vitals', 'Store: one no longer listed gives the panel back to the first');
    eq(g.values.dLog.act, { do: 'open', page: { name: 'changelog', id: cards[2].id } }, 'Full changelog opens its changelog');
    const failed = at('app-failed');
    eq([failed.values.msg.title, failed.values.msg.tone], ['Failed · BUILD', 'red'], 'a failure\'s code above its button');
    const doomOff = at('app-downloading', {}, { online: false });
    eq([doomOff.values.msg.title, doomOff.values.progress.hidden], ['Offline', true], 'offline: the note in the progress bar\'s place');
    eq(at('store-no-internet').values.dProgress.hidden, true, 'offline: no progress in the Store\'s panel');
    const inst = at('installed');
    eq([inst.values.rsBox.hidden, inst.values.restartNow.hidden], [false, false], 'Installed: the restart box while one waits on a restart');
    const none = Object.assign({}, fixture.state());
    none.components = none.components.map((c) => Object.assign({}, c, { pendingReboot: false, nextStart: undefined }));
    const quiet = at('installed', {}, none);
    eq([quiet.values.rsBox.hidden, quiet.values.restartNow.hidden], [true, true], 'Installed: no restart box without a restart to finish');
    // Installed's parts under their titles: a card's focus box where it is drawn, under its part's title; a card out
    // of view scrolls (by the pixel) to show it whole; the title is no card
    const gi = inst.values.grid.items, gr = inst.regions.find((r) => r.key === 'installed.grid'), lay = FULL.layout.id7 || FULL.layout;
    const gdef = lay.screens.find((x) => x.name === 'installed').components.find((c) => c.name === 'grid').opts;
    const box = (f, id) => f.items.find((it) => it.box && it.label === f.values.grid.items.find((x) => x.id === id).title);
    const second = gi.findIndex((x, i) => i > 0 && x.head);
    eq([gi[0].head, gi[0].count, gi[second].head, gi[second].count, gr.step], ['Needs attention', 5, 'Up to date', 4, 1], 'Installed: two parts, their counts');
    eq([box(inst, gi[0].id).y, box(inst, gi[second].id).y], [gr.y + gdef.titleH, gr.y + 2 * gdef.titleH + (second / 2) * gdef.tileH],
        'Installed: each part\'s cards under its title');
    ok(hit(inst.items, box(inst, gi[0].id).x + 5, gr.y + 5) < 0 || inst.items[hit(inst.items, box(inst, gi[0].id).x + 5, gr.y + 5)].box !== gr.box,
        'Installed: the title is not a card');
    const last = box(inst, gi[gi.length - 1].id);
    ok(last.reveal && last.reveal.top > 0, 'Installed: the last card out of view scrolls in');
    const down = frame(fixture.model(fixture.screens().find((x) => x[0] === 'installed')[1]), { textScale: 1, focus: -1,
        scroll: { 'installed.grid': last.reveal.top }, layout: FULL.layout });
    const l2 = box(down, gi[gi.length - 1].id);
    ok(!l2.reveal && Math.abs(l2.y + l2.h + gdef.gap - (gr.y + gr.h)) < 1e-6, `Installed: scrolled, the last card whole at the bottom (${l2.y + l2.h} of ${gr.y + gr.h})`);
}

// history loading: its bars, drawn again while they show (moving); loaded: its rows, still
for (const u of Object.keys(UNITS)) {
    const fr = (name) => frame(fixture.model(fixture.screens().find((x) => x[0] === name)[1]), { textScale: 1, focus: -1, scroll: {}, layout: UNITS[u].layout });
    const ld = fr('app-history-loading');
    eq([ld.values.history.loading, ld.moving, fr('app-update').moving], [true, true, false], `${u}: the history's bars move while it loads`);
}

/* ---- offers: a status shows alone, wrapped inside the panel ---- */
Object.keys(UNITS).forEach((u) => {
    const p = UNITS[u];
    const s = fixture.screens().find((x) => x[0] === 'offer-long-status');
    const m = fixture.model(s[1], Object.assign(fixture.state(), s[2]));
    // the texts drawn, as drawn
    const drawnTexts = [];
    const text = Recorder.prototype.text;
    Recorder.prototype.text = function (str, ...rest) {
        drawnTexts.push(String(str));
        return text.call(this, str, ...rest);
    };
    let f;
    try {
        f = frame(m, { textScale: p.scale, focus: 0, scroll: {}, layout: p.layout });
    } finally {
        Recorder.prototype.text = text;
    }
    const v = f.values;
    eq([!!v.status.hidden, v.qr.text, v.qrLabel.text, !!v.code.hidden], [false, '', '', true],
        `${u}: an offer with a status and a buyUrl shows the status alone`);
    eq(f.items.map((i) => i.label).filter((l) => /licence|Scan/.test(l)), [], `${u}: nothing to press but Back and the menu`);
    const page = (p.layout || SCREENS).screens.find((x) => x.name === 'offer').components;
    const box = page.find((c) => c.name === 'status');
    const panel = page.find((c) => c.name === 'panel');
    ok(box.x >= panel.x && box.x + box.w <= panel.x + panel.w && box.y + box.h <= panel.y + panel.h, `${u}: the status box inside the panel`);
    const lines = drawnTexts.filter((w) => w.length > 8 && v.status.text.indexOf(w.replace(/…$/, '')) >= 0);
    ok(lines.length >= 2 && lines.length <= 3 && /…$/.test(lines[lines.length - 1]) === (lines.join(' ').length < v.status.text.length),
        `${u}: a long status wrapped over at most three lines, cut with … when longer: ${JSON.stringify(lines)}`);
});

/* ---- an open offer page when its offer moves to another source, or a source lists its app ---- */
{
    const base = fixture.screens().find((x) => x[0] === 'offer')[2];
    const moved = Object.assign({}, base, { offers: base.offers.map((o) => (o.id === 'radar' ? Object.assign({}, o, { source: 'idrive7-apps' }) : o)) });
    const f = screen('offer', {}, moved);
    eq([f.screen, text(f, 'name')], ['offer', 'Radar'], 'an offer page shows the offer of its id from the source that now lists it');
    const listedElsewhere = Object.assign({}, base, { offers: base.offers.filter((o) => o.id !== 'radar'),
        components: fixture.state().components.concat([{ id: 'radar', kind: 'app', title: 'Radar', version: '1.0.0', installed: null, size: 1000,
            status: 'available', source: 'idrive7-apps', build: null, optional: false, uninstallable: true, revision: null, mguHmi: ['ID7'],
            compat: 'yes', provides: null, service: null, pendingReboot: false, queued: false, error: null }]) });
    const g = screen('offer', {}, listedElsewhere);
    eq([g.screen, text(g, 'name'), g.labels.indexOf('Install') >= 0], ['app', 'Radar', true],
        'an offer page whose app another source lists turns into that app\'s page');
}

// An unusable output path makes sure name validation runs before any recording.
for (const [names, unknown] of [[['missing'], 'missing'], [['login', 'missing', 'bogus'], 'missing, bogus']]) {
    const result = require('child_process').spawnSync(process.execPath, [path.join(__dirname, 'shots.js'), __filename, ...names], { encoding: 'utf8' });
    eq(result.status, 1, 'reject unknown screenshot names');
    ok(result.stderr.includes('unknown screen(s): ' + unknown), result.stderr);
}

console.log(`screens: ${fixture.screens().length} screens in ${Object.keys(UNITS).length} boxes, ${checks} checks pass`);

// iDrive 7 full screen: the HMI's status icons (the title strip's right end) stay visible - nothing drawn there
{
    const { play } = require(path.join(__dirname, '..', 'src', 'kit_record.js'));
    const { Canvas } = require(path.join(__dirname, '..', 'src', 'kit_canvas.js'));
    const full = UNITS['iDrive 7 full screen'];
    ['store', 'installed', 'settings'].forEach((tab) => {
        const fr = frame(fixture.model({ look: 'id7', tab }), { textScale: 1, focus: -1, scroll: {}, layout: full.layout });
        const cv = new Canvas(fr.rec.w, fr.rec.h);
        play(fr.rec.words(), cv);
        const alpha = (x, y) => cv.d[(y * cv.w + x) * 4 + 3];
        eq([alpha(1500, 30), alpha(1800, 60), alpha(300, 30)], [0, 0, 255], `full screen ${tab}: the status icons' corner see-through, the header drawn`);
        const px = (x, y) => Array.from(cv.d.slice((y * cv.w + x) * 4, (y * cv.w + x) * 4 + 4));
        eq([alpha(1500, 76), px(1500, 79)], [255, px(100, 79)],
            `full screen ${tab}: the HMI's strip edge under the status icons covered, the header's edge the whole width`);
    });
}

// iDrive 7 full screen: the header tabs take touch (the Store's claims: the strip up to the status icons, the page)
eq(UNITS['iDrive 7 full screen'].layout.claims, [{ x: 0, y: 80, w: 1836, h: 640 }, { x: 0, y: 0, w: 996, h: 80 }], 'full screen: touch claimed for the header tabs too');

