'use strict';
/**
 * unit_load - the head unit's storage and load for Settings: the space on
 * /var/opt (where the Store installs: df), the processor's use since the last
 * sample (/proc/stat) and the memory available (/proc/meminfo). Read only
 * while Settings is shown; nothing is asked of the updater.
 *
 *   const u = new UnitLoad();
 *   u.sample((x) => ...)   // x = { disk: { size, free } | null, cpu: 0..100 | null, mem: { total, avail } | null }
 */
const fs = require('fs');
const cp = require('child_process');

const DISK = '/var/opt';

/** df -Pk's line for dir: { size, free } in bytes, or null */
function parseDf(text) {
    const f = String(text || '').trim().split('\n').pop().split(/\s+/);
    const size = Number(f[1]) * 1024, free = Number(f[3]) * 1024;
    return size > 0 && free >= 0 ? { size, free } : null;
}

/** /proc/stat's first line: { busy, total } jiffies, or null */
function parseStat(text) {
    const m = /^cpu\s+(.+)$/m.exec(String(text || ''));
    if (!m) return null;
    const v = m[1].trim().split(/\s+/).map(Number);
    if (v.length < 4 || v.some((x) => !isFinite(x))) return null;
    const total = v.reduce((a, b) => a + b, 0), idle = v[3] + (v[4] || 0);
    return { busy: total - idle, total };
}

/** /proc/meminfo: { total, avail } in bytes, or null */
function parseMem(text) {
    const kb = (k) => { const m = new RegExp('^' + k + ':\\s+(\\d+) kB', 'm').exec(String(text || '')); return m ? Number(m[1]) * 1024 : null; };
    const total = kb('MemTotal'), avail = kb('MemAvailable');
    return total && avail !== null ? { total, avail } : null;
}

class UnitLoad {
    constructor() { this.last = null; this.busy = false; }

    sample(done) {
        if (this.busy) return;
        this.busy = true;
        const read = (f) => { try { return fs.readFileSync(f, 'utf8'); } catch (e) { return ''; } };
        const stat = parseStat(read('/proc/stat')), mem = parseMem(read('/proc/meminfo'));
        let cpu = null;
        if (stat && this.last && stat.total > this.last.total) cpu = Math.round((stat.busy - this.last.busy) / (stat.total - this.last.total) * 100);
        if (stat) this.last = stat;
        cp.execFile('df', ['-Pk', DISK], { encoding: 'utf8', timeout: 3000 }, (err, out) => {
            this.busy = false;
            done({ disk: err ? null : parseDf(out), cpu: cpu === null ? null : Math.max(0, Math.min(100, cpu)), mem });
        });
    }
}

module.exports = { UnitLoad, parseDf, parseStat, parseMem };
