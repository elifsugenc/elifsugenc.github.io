// The Gasholder as a Rhino model (.3dm), every object a solid with thickness.
// Same data, rows, columns and Morse perforations as the web page (../app.js),
// scaled so the longest plate is 1.2 m. Plates: 15 cm wide, 2 cm steel.
// Run: npm install rhino3dm@8.4.0, then: node build-3dm.js [out.3dm]
const fs = require('fs');
const path = require('path');
const vm = require('vm');

// ---------- Data, exactly as on the web page ----------
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../../what-light-costs/records.js'), 'utf8'), ctx);
const UNNAMED = [
    ['Armutçuk mine disaster', 1983, 103], ['Yeni Çeltek mine disaster', 1990, 68], ['Sorgun mine disaster', 1995, 37],
    ['Küre mine disaster', 2004, 19], ['Gediz mine disaster', 2005, 18], ['Dursunbey mine disaster', 2006, 17],
    ['Mustafakemalpaşa mine disaster', 2009, 19], ['Karadon mine disaster', 2010, 30], ['Şırvan mine disaster', 2016, 16]
];
const losses = (ctx.window.EMEK_RECORDS || []).map((r) => {
    const p = r.d.split('-');
    return { name: r.n, event: r.e, when: +p[0] + (+p[1] - 1) / 12 + (+p[2] - 1) / 365, date: r.d, age: r.a, home: r.h, src: r.src };
});
UNNAMED.forEach((u) => { for (let k = 0; k < u[2]; k++) losses.push({ name: null, event: u[0], when: u[1] + 0.5, year: u[1] }); });
losses.sort((a, b) => a.when - b.when);
const total = losses.length;

const PALETTE = ['#d9a441', '#e0663a', '#b8c46a', '#6fb3a8', '#8fa6d6', '#b48ad0', '#d686a8', '#c9b07a', '#7fc0e0', '#f0cf6a', '#5f9fd0', '#e39a6e', '#cf5873', '#9fd28a'];
const events = [], eventByName = {};
losses.forEach((l) => {
    let e = eventByName[l.event];
    if (!e) {
        e = { event: l.event, year: l.year || +l.date.slice(0, 4), color: PALETTE[events.length % PALETTE.length], unnamed: 0 };
        eventByName[l.event] = e;
        events.push(e);
    }
    l.ev = e;
});

const MORSE = {
    A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---',
    K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-',
    U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..'
};
const TR = { 'Ç': 'C', 'Ğ': 'G', 'İ': 'I', 'I': 'I', 'Ö': 'O', 'Ş': 'S', 'Ü': 'U', 'Â': 'A', 'Î': 'I', 'Û': 'U' };
const morseWords = (name) => name.toLocaleUpperCase('tr').split(/\s+/).map((w) =>
    Array.from(w).map((ch) => MORSE[TR[ch] || ch]).filter(Boolean)).filter((w) => w.length);
losses.forEach((l) => { if (l.name) l.morse = morseWords(l.name); });

// ---------- Geometry of time (web units) ----------
const R = 5, H = 14, T0 = 1983, T1 = 2027;
const ROWS = 12, ROW_H = H / ROWS, COLS = 150, PLATE_MAX = ROW_H - 0.12;
const railY = (k) => -H / 2 + (k + 1) * ROW_H;

// Placement, as on the web page
const used = Array.from({ length: ROWS }, () => new Uint8Array(COLS));
const plates = new Array(total);
const groups = [];
losses.forEach((l, i) => {
    const g = groups[groups.length - 1];
    if (g && g.event === l.event && g.when === l.when) g.items.push(i);
    else groups.push({ event: l.event, when: l.when, items: [i] });
});
function freeCol(row, want) {
    for (let d = 0; d < COLS / 2 + 1; d++) {
        const a = (want + d) % COLS, b = (want - d + COLS) % COLS;
        if (!used[row][a]) return a;
        if (!used[row][b]) return b;
    }
    return -1;
}
groups.forEach((g, gi) => {
    const n = g.items.length;
    const offset = Math.round(gi * 0.382 * COLS);
    let row = Math.min(ROWS - 1, Math.floor((g.when - T0) / (T1 - T0) * ROWS));
    g.items.forEach((idx, j) => {
        const want = (offset + Math.round(j * COLS / Math.min(n, COLS))) % COLS;
        let col = freeCol(row, want);
        while (col < 0) { row = row + 1 < ROWS ? row + 1 : 0; col = freeCol(row, want); }
        used[row][col] = 1;
        plates[idx] = { row, col };
    });
});

// Morse layout, as on the web page (plate units)
const DOT = 0.03, DASH = 0.08, GAP = 0.016, LETTER = 0.045, WORD = 0.1, MARGIN = 0.07, MAX_COL = PLATE_MAX - 2 * MARGIN;
const symLen = (s) => (s === '.' ? DOT : DASH);
const letterLen = (code) => Array.from(code).reduce((t, s) => t + symLen(s), 0) + (code.length - 1) * GAP;
function layoutMorse(words) {
    const items = [];
    words.forEach((w) => w.forEach((code, li) => items.push({ code, gap: items.length ? (li === 0 ? WORD : LETTER) : 0 })));
    const totalLen = items.reduce((t, it) => t + it.gap + letterLen(it.code), 0);
    const cols = totalLen > MAX_COL ? 2 : 1;
    const columns = [[]];
    let acc = 0;
    items.forEach((it) => {
        const len = letterLen(it.code);
        if (cols === 2 && columns.length === 1 && acc + it.gap + len > totalLen / 2 + 0.02 && acc > 0) { columns.push([]); acc = 0; it = { code: it.code, gap: 0 }; }
        columns[columns.length - 1].push(it);
        acc += it.gap + len;
    });
    const colLens = columns.map((c) => c.reduce((t, it) => t + it.gap + letterLen(it.code), 0));
    const longest = Math.max.apply(null, colLens);
    const s = Math.min(1, MAX_COL / longest);
    return { columns, s, h: Math.max(0.42, longest * s + 2 * MARGIN) };
}
// every hole as {x: across the plate (fraction), y: from the top, len, r} in plate units
function holesOf(lay) {
    const out = [], xs = lay.columns.length === 2 ? [0.34, 0.66] : [0.5];
    lay.columns.forEach((col, ci) => {
        let y = MARGIN;
        col.forEach((it) => {
            y += it.gap * lay.s;
            Array.from(it.code).forEach((sym, k) => {
                if (k) y += GAP * lay.s;
                const len = symLen(sym) * lay.s;
                out.push({ x: xs[ci], y, len, r: DOT * lay.s / 2, dot: sym === '.' });
                y += len;
            });
        });
    });
    return out;
}
const BLANK_H = 0.6;
losses.forEach((l, i) => {
    if (l.name) { const lay = layoutMorse(l.morse); plates[i].h = lay.h; plates[i].holes = holesOf(lay); }
    else { plates[i].h = BLANK_H; plates[i].holes = []; }
});

// ---------- To metres ----------
const S = 1.2 / PLATE_MAX;            // the longest plate is 1.2 m
const PW = 0.15, PT = 0.02;           // plate width and thickness
const RAIL = { w: 0.04, h: 0.08 };    // flat steel ring the plates hang from
const POST_R = 0.07, BRACE_R = 0.025, ROD_R = 0.005, CORE_R = 0.2 * S;
const Z0 = H / 2 + 0.6;               // ground at z = 0
const z = (y) => (y + Z0) * S;

require('rhino3dm')().then((rh) => {
    const doc = new rh.File3dm();
    doc.settings().modelUnitSystem = rh.UnitSystem.Meters;
    const hex = (h) => ({ r: parseInt(h.slice(1, 3), 16), g: parseInt(h.slice(3, 5), 16), b: parseInt(h.slice(5, 7), 16), a: 255 });
    const layerIndex = {};
    function layer(name, color) {
        const L = new rh.Layer();
        L.name = name;
        L.color = hex(color);
        layerIndex[name] = doc.layers().add(L);
        return layerIndex[name];
    }
    function add(geo, layerName, name, info) {
        const a = new rh.ObjectAttributes();
        a.layerIndex = layerIndex[layerName];
        if (name) a.name = name;
        if (info) Object.keys(info).forEach((k) => { if (info[k] != null && info[k] !== '') geo.setUserString(k, String(info[k])); });
        doc.objects().add(geo, a);
    }

    // Solid along a straight path with a 2D profile (x across, y up)
    function extrude(outer, inners, from, to, up) {
        const e = new rh.Extrusion();
        e.setOuterProfile(outer, true);
        inners.forEach((c) => e.addInnerProfile(c));
        e.setPathAndUp(from, to, up);
        return e;
    }
    const circle = (x, y, r) => new rh.Circle([x, y, 0], r).toNurbsCurve();
    function rect(x0, y0, x1, y1) {
        const pl = new rh.Polyline(5);
        [[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]].forEach((p) => pl.add(p[0], p[1], 0));
        return pl.toNurbsCurve();
    }
    // a slot: two half circles joined by straight sides
    function slot(x, yTop, yBot, r) {
        const pc = new rh.PolyCurve();
        pc.appendArc(new rh.Arc([x, yTop, 0], r, Math.PI));
        pc.appendLine(new rh.Line([x - r, yTop, 0], [x - r, yBot, 0]));
        const bot = new rh.Arc([x, yBot, 0], r, Math.PI);
        bot.transform(rh.Transform.rotation(Math.PI, [0, 0, 1], [x, yBot, 0]));
        pc.appendArc(bot);
        pc.appendLine(new rh.Line([x + r, yBot, 0], [x + r, yTop, 0]));
        return pc;
    }
    const rodBetween = (a, b, r) => {
        const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
        const up = Math.abs(d[2]) > 0.9 * Math.hypot(d[0], d[1], d[2]) ? [1, 0, 0] : [0, 0, 1];
        return extrude(circle(0, 0, r), [], a, b, up);
    };

    // ---------- Layers ----------
    layer('Gasholder', '#a99d8c');
    ['Rails', 'Posts', 'Bracing', 'Hanging rods'].forEach((n) => layer(n, '#8a7f70'));
    layer('Light core', '#ffd29a');
    events.forEach((e) => { e.layer = e.year + ' ' + e.event.replace(' mine disaster', ''); layer(e.layer, e.color); });

    // ---------- Plates ----------
    const RFm = (R + 0.1) * S, Rm = R * S;
    const counter = {};
    losses.forEach((l, i) => {
        const p = plates[i];
        const a = (p.col + 0.5) / COLS * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        const top = railY(p.row) - 0.07;
        const hM = p.h * S;
        // profile: x along the facade, y down from the hanging edge
        const holes = p.holes.map((o) => {
            const x = (o.x - 0.5) * PW, r = o.r * S, yt = -(o.y) * S;
            return o.dot ? circle(x, yt - r, r) : slot(x, yt - r, yt - o.len * S + r, r);
        });
        const start = [c * (Rm - PT / 2), s * (Rm - PT / 2), z(top)];
        const end = [c * (Rm + PT / 2), s * (Rm + PT / 2), z(top)];
        const ext = extrude(rect(-PW / 2, -hM, PW / 2, 0), holes, start, end, [0, 0, 1]);
        let name;
        if (l.name) name = l.name;
        else { counter[l.event] = (counter[l.event] || 0) + 1; name = l.ev.event.replace(' mine disaster', '') + ' ' + l.year + ', unnamed ' + counter[l.event]; }
        add(ext, l.ev.layer, name, l.name
            ? { name: l.name, disaster: l.event, date: l.date, age: l.age, home: l.home, source: l.src, morse: l.morse.map((w) => w.join(' ')).join(' / ') }
            : { disaster: l.event, year: l.year, note: 'Name not yet in the archive', source: 'What Light Costs catalogue, p. 22' });
        // hanging rod from the rail to the plate
        add(rodBetween([c * RFm, s * RFm, z(railY(p.row)) - RAIL.h / 2], [c * Rm, s * Rm, z(top)], ROD_R), 'Hanging rods');
    });

    // ---------- Frame ----------
    for (let k = -1; k < ROWS; k++) {
        const zc = z(railY(k));
        add(extrude(circle(0, 0, RFm + RAIL.w / 2), [circle(0, 0, RFm - RAIL.w / 2)], [0, 0, zc - RAIL.h / 2], [0, 0, zc + RAIL.h / 2], [0, 1, 0]), 'Rails');
    }
    const POSTS = 24, RP = RFm + RAIL.w / 2 + POST_R;
    for (let i = 0; i < POSTS; i++) {
        const a = i / POSTS * Math.PI * 2, x = Math.cos(a) * RP, y = Math.sin(a) * RP;
        add(rodBetween([x, y, 0], [x, y, z(H / 2 + 0.6)], POST_R), 'Posts');
        if (i % 2 === 0) {
            const b = (i + 1) / POSTS * Math.PI * 2, x2 = Math.cos(b) * RP, y2 = Math.sin(b) * RP;
            for (let k = 0; k < 4; k++) {
                const z0 = z(-H / 2 + k * H / 4), z1 = z(-H / 2 + (k + 1) * H / 4);
                add(rodBetween([x, y, z0], [x2, y2, z1], BRACE_R), 'Bracing');
                add(rodBetween([x2, y2, z0], [x, y, z1], BRACE_R), 'Bracing');
            }
        }
    }
    // base ring on the ground
    add(extrude(circle(0, 0, (R + 0.6) * S + 0.1), [circle(0, 0, (R + 0.6) * S - 0.1)], [0, 0, 0], [0, 0, 0.1], [0, 1, 0]), 'Gasholder');
    // the light column inside
    add(extrude(circle(0, 0, CORE_R), [], [0, 0, z(-H / 2)], [0, 0, z(H / 2)], [1, 0, 0]), 'Light core', 'Light core');

    const out = process.argv[2] || path.join(__dirname, 'gasholder.3dm');
    fs.writeFileSync(out, doc.toByteArray());
    const holes = plates.reduce((t, p) => t + p.holes.length, 0);
    const hs = plates.map((p) => p.h * S);
    console.log(JSON.stringify({
        out, plates: total, holes, scale_m_per_unit: +S.toFixed(4),
        diameter_m: +(2 * RFm).toFixed(2), height_m: +z(H / 2 + 0.6).toFixed(2),
        plate_len_m: [+Math.min(...hs).toFixed(3), +Math.max(...hs).toFixed(3)],
        bytes: fs.statSync(out).size
    }));
});
