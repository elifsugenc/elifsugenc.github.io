// What Light Costs — The Gasholder.
// A gasholder's steel guide frame, seen as a cylinder of time: 1983 at the
// bottom, 2026 at the top. On its facade hangs one dark steel plate for every
// life lost in Türkiye's major mine disasters, the person's name perforated in
// Morse code, as in the museum's memorial pavilion. The plates cast real
// shadows: seen from outside, the light burning within reaches the yard only
// between them and through the perforated names; stepping inside, the daylight
// outside reaches you the same way. Plates without holes are the people whose
// names are not yet in the archive.
// Named people come from the Emek Museum archive (records.js); for disasters
// whose names are not yet in the archive, the catalogue's count is used.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const narrow = window.matchMedia('(max-width: 759px)');
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const CATALOGUE = 'What Light Costs catalogue, p. 22';
// Disasters with counts only (What Light Costs, p. 22): years, no names.
const UNNAMED = [
    ['Armutçuk mine disaster', 1983, 103],
    ['Yeni Çeltek mine disaster', 1990, 68],
    ['Sorgun mine disaster', 1995, 37],
    ['Küre mine disaster', 2004, 19],
    ['Gediz mine disaster', 2005, 18],
    ['Dursunbey mine disaster', 2006, 17],
    ['Mustafakemalpaşa mine disaster', 2009, 19],
    ['Karadon mine disaster', 2010, 30],
    ['Şırvan mine disaster', 2016, 16]
];

// ---------- One list of losses, oldest first (same as the Skylight) ----------
const losses = (window.EMEK_RECORDS || []).map((r) => {
    const p = r.d.split('-');
    return { name: r.n, event: r.e, when: +p[0] + (+p[1] - 1) / 12 + (+p[2] - 1) / 365, date: r.d, time: r.t, age: r.a, home: r.h, src: r.src };
});
UNNAMED.forEach((u) => {
    for (let k = 0; k < u[2]; k++) losses.push({ name: null, event: u[0], when: u[1] + 0.5, year: u[1] });
});
losses.sort((a, b) => a.when - b.when);
const total = losses.length;
const lightLeft = (n) => 1 - 0.94 * (n / total);

// Disasters for the legend (Amasra's later losses join the 2022 entry)
const PALETTE = ['#d9a441', '#e0663a', '#b8c46a', '#6fb3a8', '#8fa6d6', '#b48ad0', '#d686a8', '#c9b07a', '#7fc0e0', '#f0cf6a', '#5f9fd0', '#e39a6e', '#cf5873', '#9fd28a'];
const events = [];
const eventByName = {};
losses.forEach((l) => {
    let e = eventByName[l.event];
    if (!e) {
        e = { event: l.event, year: l.year || +l.date.slice(0, 4), n: 0, named: 0 };
        e.color = new THREE.Color(PALETTE[events.length % PALETTE.length]);
        eventByName[l.event] = e;
        events.push(e);
    }
    e.n++;
    if (l.name) e.named++;
    l.ev = e;
});

// ---------- Morse: Turkish letters use their English equivalents, as on the plates ----------
const MORSE = {
    A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---',
    K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-',
    U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..'
};
const TR = { 'Ç': 'C', 'Ğ': 'G', 'İ': 'I', 'I': 'I', 'Ö': 'O', 'Ş': 'S', 'Ü': 'U', 'Â': 'A', 'Î': 'I', 'Û': 'U' };
function morseWords(name) {
    return name.toLocaleUpperCase('tr').split(/\s+/).map((w) =>
        Array.from(w).map((ch) => MORSE[TR[ch] || ch]).filter(Boolean)
    ).filter((w) => w.length);
}
losses.forEach((l) => { if (l.name) l.morse = morseWords(l.name); });

function dateText(d, tm) {
    const p = d.split('-');
    return (+p[2]) + ' ' + MONTHS[+p[1] - 1] + ' ' + p[0] + (tm ? ', ' + tm : '');
}
function countAt(when) {
    let n = 0;
    while (n < total && losses[n].when <= when) n++;
    return n;
}

const $ = (s) => document.querySelector(s);
const body = document.body;

if (!narrow.matches) build();
else narrow.addEventListener('change', function once(e) { if (!e.matches) { narrow.removeEventListener('change', once); build(); } });

function build() {
    // ---------- Geometry of time ----------
    const R = 5, H = 14, T0 = 1983, T1 = 2027;
    const yOf = (when) => (when - T0) / (T1 - T0) * H - H / 2;
    const whenOf = (y) => T0 + (y + H / 2) / H * (T1 - T0);
    const lightAtY = (y) => lightLeft(countAt(whenOf(y)));
    const WARM = new THREE.Color(0xffd29a);
    const LAMP = 60;

    const stage = $('.gh-stage');
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x0d0c0b, 1);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.shadowMap.autoUpdate = false; // nothing moves: draw the shadows once
    renderer.shadowMap.needsUpdate = true;
    stage.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x0d0c0b, 26, 70);
    const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.05, 200);
    const GROUND = -H / 2 - 0.6;
    const OUTSIDE = new THREE.Vector3(18, 3.5, 26);
    camera.position.copy(OUTSIDE);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 8;
    controls.maxDistance = 45;
    controls.maxPolarAngle = Math.PI / 2 + 0.3;
    controls.autoRotate = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    controls.autoRotateSpeed = 0.45;
    const canAutoRotate = controls.autoRotate;
    let idleTimer = 0;
    controls.addEventListener('start', () => { controls.autoRotate = false; clearTimeout(idleTimer); });
    controls.addEventListener('end', () => {
        clearTimeout(idleTimer);
        if (canAutoRotate) idleTimer = setTimeout(() => { controls.autoRotate = true; }, 5000);
    });

    // ---------- The facade grid: rows of rails, each plate in its own bay ----------
    const ROWS = 12, ROW_H = H / ROWS, COLS = 150;
    const PLATE_W = 0.16, PLATE_MAX = ROW_H - 0.12;
    const railY = (k) => -H / 2 + (k + 1) * ROW_H;

    // ---------- Steel frame: rails, posts, bracing ----------
    const frameMat = new THREE.LineBasicMaterial({ color: 0x8a7f70, transparent: true, opacity: 0.16 });
    const railMat = new THREE.LineBasicMaterial({ color: 0xa99d8c, transparent: true, opacity: 0.4 });
    const ringGeo = (r) => {
        const pts = [];
        for (let i = 0; i <= 120; i++) { const a = i / 120 * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r)); }
        return new THREE.BufferGeometry().setFromPoints(pts);
    };
    const frame = new THREE.Group();
    const RF = R + 0.1;
    const rail = ringGeo(RF);
    for (let k = -1; k < ROWS; k++) {
        const l = new THREE.Line(rail, railMat);
        l.position.y = railY(k);
        frame.add(l);
    }
    const POSTS = 24, postPts = [];
    for (let i = 0; i < POSTS; i++) {
        const a = i / POSTS * Math.PI * 2, x = Math.cos(a) * RF, z = Math.sin(a) * RF;
        postPts.push(x, -H / 2 - 0.6, z, x, H / 2 + 0.6, z);
        if (i % 2 === 0) {
            const b = (i + 1) / POSTS * Math.PI * 2, x2 = Math.cos(b) * RF, z2 = Math.sin(b) * RF;
            for (let k = 0; k < 4; k++) {
                const y0 = -H / 2 + k * H / 4, y1 = y0 + H / 4;
                postPts.push(x, y0, z, x2, y1, z2, x2, y0, z2, x, y1, z);
            }
        }
    }
    frame.add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(postPts, 3)), frameMat));
    const base = new THREE.Line(ringGeo(R + 0.6), railMat);
    base.position.y = GROUND + 0.01;
    frame.add(base);
    scene.add(frame);

    // Year labels on one post
    function label(text, y) {
        const c = document.createElement('canvas');
        c.width = 128; c.height = 40;
        const g = c.getContext('2d');
        const tex = new THREE.CanvasTexture(c);
        const draw = () => {
            g.clearRect(0, 0, c.width, c.height);
            g.font = '500 22px "IBM Plex Mono", monospace';
            g.fillStyle = '#a99d8c';
            g.textBaseline = 'middle';
            g.fillText(text, 4, 20);
            tex.needsUpdate = true;
        };
        draw();
        // redraw once the web font has arrived, so no digit is drawn half-loaded
        if (document.fonts) document.fonts.load('500 22px "IBM Plex Mono"', text).then(draw, () => {});
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0.75, depthWrite: false, depthTest: false }));
        s.scale.set(1.6, 0.5, 1);
        s.position.set(R + 1.9, y, 0);
        return s;
    }
    [1983, 1990, 2000, 2010, 2020, 2026].forEach((yr) => frame.add(label(String(yr), yOf(yr === 2026 ? 2026.5 : yr))));

    // ---------- Place every plate: its year's row, spread around; full rows spill upward ----------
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
        const offset = Math.round(gi * 0.382 * COLS); // golden ratio, so bands do not line up
        let row = Math.min(ROWS - 1, Math.floor((g.when - T0) / (T1 - T0) * ROWS));
        g.items.forEach((idx, j) => {
            const want = (offset + Math.round(j * COLS / Math.min(n, COLS))) % COLS;
            let col = freeCol(row, want);
            while (col < 0) { row = row + 1 < ROWS ? row + 1 : 0; col = freeCol(row, want); }
            used[row][col] = 1;
            plates[idx] = { row, col };
        });
    });

    // ---------- Morse plates drawn into one atlas: white = steel, black = perforation ----------
    const CELL_W = 32, CELL_H = 256, ATLAS_COLS = 128;
    const named = losses.map((l, i) => i).filter((i) => losses[i].name);
    const ATLAS_ROWS = Math.ceil((named.length + 1) / ATLAS_COLS);
    const atlas = document.createElement('canvas');
    atlas.width = CELL_W * ATLAS_COLS;
    atlas.height = CELL_H * ATLAS_ROWS;
    const ag = atlas.getContext('2d');
    ag.fillStyle = '#fff';
    ag.fillRect(0, 0, atlas.width, atlas.height);
    ag.fillStyle = '#000';
    // Plate units: a dot is a round hole, a dash a slot along the column
    const DOT = 0.03, DASH = 0.08, GAP = 0.016, LETTER = 0.045, WORD = 0.1, MARGIN = 0.07, MAX_COL = PLATE_MAX - 2 * MARGIN;
    const symLen = (s) => (s === '.' ? DOT : DASH);
    const letterLen = (code) => Array.from(code).reduce((t, s) => t + symLen(s), 0) + (code.length - 1) * GAP;
    function layoutMorse(words) {
        // a flat list of letters with the gap before each
        const items = [];
        words.forEach((w, wi) => w.forEach((code, li) => items.push({ code, gap: items.length ? (li === 0 ? WORD : LETTER) : 0 })));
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
    function drawPlate(cell, lay) {
        const cx0 = (cell % ATLAS_COLS) * CELL_W, cy0 = Math.floor(cell / ATLAS_COLS) * CELL_H;
        const px = CELL_W / PLATE_W, py = CELL_H / lay.h; // pixels per plate unit
        const xs = lay.columns.length === 2 ? [0.34, 0.66] : [0.5];
        lay.columns.forEach((col, ci) => {
            let y = MARGIN;
            const x = cx0 + xs[ci] * CELL_W;
            col.forEach((it) => {
                y += it.gap * lay.s;
                Array.from(it.code).forEach((sym, k) => {
                    if (k) y += GAP * lay.s;
                    const len = symLen(sym) * lay.s, r = DOT * lay.s / 2;
                    ag.beginPath();
                    if (sym === '.') {
                        ag.ellipse(x, cy0 + (y + r) * py, r * px, r * py, 0, 0, Math.PI * 2);
                    } else {
                        const top = cy0 + (y + r) * py, bot = cy0 + (y + len - r) * py;
                        ag.ellipse(x, top, r * px, r * py, 0, Math.PI, 0);
                        ag.lineTo(x + r * px, bot);
                        ag.ellipse(x, bot, r * px, r * py, 0, 0, Math.PI);
                        ag.closePath();
                    }
                    ag.fill();
                    y += len;
                });
            });
        });
    }
    const BLANK_H = 0.6;
    losses.forEach((l, i) => { plates[i].cell = 0; plates[i].h = BLANK_H; });
    named.forEach((i, k) => {
        const lay = layoutMorse(losses[i].morse);
        plates[i].cell = k + 1; // cell 0 stays blank
        plates[i].h = lay.h;
        drawPlate(k + 1, lay);
    });
    const atlasTex = new THREE.CanvasTexture(atlas);
    atlasTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

    // ---------- The plates: steel with real perforations ----------
    const plateGeo = new THREE.PlaneGeometry(1, 1);
    plateGeo.translate(0, -0.5, 0); // hang from the top edge
    const aCell = new Float32Array(total * 2), aEmit = new Float32Array(total * 3);
    // every plate reads its own cell of the atlas
    const atlasUv = (sh) => {
        sh.uniforms.uCells = { value: new THREE.Vector2(ATLAS_COLS, ATLAS_ROWS) };
        sh.vertexShader = 'attribute vec2 aCell;\nuniform vec2 uCells;\n' + sh.vertexShader.replace('#include <uv_vertex>',
            '#include <uv_vertex>\n    vAlphaMapUv = vec2((aCell.x + uv.x) / uCells.x, 1.0 - (aCell.y + 1.0 - uv.y) / uCells.y);');
    };
    const plateMat = new THREE.MeshStandardMaterial({ color: 0x403a34, roughness: 0.55, metalness: 0.4, alphaMap: atlasTex, alphaTest: 0.5, side: THREE.DoubleSide });
    plateMat.onBeforeCompile = (sh) => {
        atlasUv(sh);
        sh.vertexShader = 'attribute vec3 aEmit;\nvarying vec3 vEmit;\n' + sh.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n    vEmit = aEmit;');
        sh.fragmentShader = 'varying vec3 vEmit;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n    totalEmissiveRadiance += vEmit;');
    };
    // the shadow sees the same holes, so the light really passes through the names
    const plateShadow = new THREE.MeshDistanceMaterial({ alphaMap: atlasTex, alphaTest: 0.5, side: THREE.DoubleSide });
    plateShadow.onBeforeCompile = atlasUv;
    const plateMesh = new THREE.InstancedMesh(plateGeo, plateMat, total);
    plateMesh.customDistanceMaterial = plateShadow;
    plateMesh.castShadow = true;
    plateMesh.receiveShadow = true; // the far plates sit in the shadow of the near ones
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
    const col = new THREE.Color();
    const rodPts = [];
    plates.forEach((p, i) => {
        const a = (p.col + 0.5) / COLS * Math.PI * 2;
        const top = railY(p.row) - 0.07;
        p.top = new THREE.Vector3(Math.cos(a) * R, top, Math.sin(a) * R);
        p.center = new THREE.Vector3(Math.cos(a) * R, top - p.h / 2, Math.sin(a) * R);
        q.setFromAxisAngle(up, Math.PI / 2 - a);
        sc.set(PLATE_W, p.h, 1);
        m4.compose(p.top, q, sc);
        plateMesh.setMatrixAt(i, m4);
        aCell[i * 2] = p.cell % ATLAS_COLS;
        aCell[i * 2 + 1] = Math.floor(p.cell / ATLAS_COLS);
        rodPts.push(p.top.x * RF / R, railY(p.row), p.top.z * RF / R, p.top.x, top, p.top.z);
    });
    plateGeo.setAttribute('aCell', new THREE.InstancedBufferAttribute(aCell, 2));
    const emitAttr = new THREE.InstancedBufferAttribute(aEmit, 3);
    plateGeo.setAttribute('aEmit', emitAttr);
    plateMesh.instanceMatrix.needsUpdate = true;
    scene.add(plateMesh);
    scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(rodPts, 3)), frameMat));

    // Disaster colour as a faint glow of the steel; stronger when chosen
    let hover = -1, picked = -1, focus = null, againstDay = false;
    function paint(i) {
        const l = losses[i];
        col.copy(l.ev.color).multiplyScalar(againstDay ? 0.006 : l.name ? 0.05 : 0.025);
        if (focus) col.copy(l.ev.color).multiplyScalar(l.ev === focus ? 0.22 : 0);
        if (i === picked || i === hover) col.copy(l.ev.color).multiplyScalar(0.75);
        col.toArray(aEmit, i * 3);
    }
    function repaint(list) {
        list.forEach((i) => { if (i >= 0) paint(i); });
        emitAttr.needsUpdate = true;
    }
    for (let i = 0; i < total; i++) paint(i);

    // ---------- The light: a column inside, brightest where the story begins ----------
    const core = (() => {
        const g = new THREE.CylinderGeometry(0.2, 0.2, H, 24, 60, true);
        const pos = g.attributes.position, cols = new Float32Array(pos.count * 3), c = new THREE.Color();
        for (let i = 0; i < pos.count; i++) {
            c.copy(WARM).multiplyScalar(0.1 + 1.3 * lightAtY(pos.getY(i)));
            c.toArray(cols, i * 3);
        }
        g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
        return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }));
    })();
    const within = new THREE.Group();
    within.add(core);
    scene.add(within);
    const glowTex = (() => {
        const c = document.createElement('canvas');
        c.width = c.height = 128;
        const g = c.getContext('2d');
        const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
        grd.addColorStop(0, 'rgba(255,230,190,1)');
        grd.addColorStop(0.35, 'rgba(240,170,100,0.45)');
        grd.addColorStop(1, 'rgba(194,80,47,0)');
        g.fillStyle = grd;
        g.fillRect(0, 0, 128, 128);
        return new THREE.CanvasTexture(c);
    })();
    const GLOWS = 24;
    for (let i = 0; i < GLOWS; i++) {
        const y = -H / 2 + (i + 0.5) / GLOWS * H;
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, color: 0xf6c890 }));
        s.position.y = y;
        s.scale.set(3.6, 2.6, 1);
        s.material.opacity = 0.03 + 0.3 * Math.pow(lightAtY(y), 1.6);
        within.add(s);
    }
    // Two lamps in the column cast the shadows; the lower one is brighter, as the light was before the losses
    [-3.6, 2.4].forEach((y) => {
        const lamp = new THREE.PointLight(0xffd29a, LAMP * (0.12 + 0.88 * lightAtY(y)), 0, 1.4);
        lamp.position.set(0, y, 0);
        lamp.castShadow = true;
        lamp.shadow.mapSize.set(2048, 2048);
        lamp.shadow.bias = -0.0015;
        lamp.shadow.camera.near = 0.25;
        lamp.shadow.camera.far = 80;
        within.add(lamp);
    });

    // ---------- Seen from inside: daylight beyond the facade, held back by the plates ----------
    const daylight = new THREE.Group();
    daylight.visible = false;
    const sky = (() => {
        const g = new THREE.CylinderGeometry(R + 3, R + 3, H + 6, 64, 40, true);
        const pos = g.attributes.position, cols = new Float32Array(pos.count * 3), c = new THREE.Color();
        for (let i = 0; i < pos.count; i++) {
            const y = Math.max(-H / 2, Math.min(H / 2, pos.getY(i)));
            c.set(0xf6e7c8).multiplyScalar(0.02 + 0.3 * Math.pow(lightAtY(y), 1.2));
            c.toArray(cols, i * 3);
        }
        g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
        return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false }));
    })();
    daylight.add(sky);
    // a dark roof, so only the facade lets light in
    const roof = new THREE.Mesh(new THREE.CircleGeometry(R + 3, 64), new THREE.MeshBasicMaterial({ color: 0x0d0c0b, side: THREE.DoubleSide }));
    roof.rotation.x = -Math.PI / 2;
    roof.position.y = H / 2 + 0.6;
    daylight.add(roof);
    // Daylight falls in from above all around; each beam is cut by the plates and the names on them
    const SUNS = 6;
    for (let i = 0; i < SUNS; i++) {
        const a = (i + 0.5) / SUNS * Math.PI * 2;
        const sun = new THREE.SpotLight(0xf6e7c8, 40, 0, 0.55, 0.6, 1.2);
        sun.position.set(Math.cos(a) * (R + 2.6), H / 2 + 0.4, Math.sin(a) * (R + 2.6));
        sun.target.position.set(-Math.cos(a) * 2, GROUND, -Math.sin(a) * 2);
        sun.castShadow = true;
        sun.shadow.mapSize.set(1024, 1024);
        sun.shadow.bias = -0.0008;
        sun.shadow.camera.near = 0.5;
        sun.shadow.camera.far = 30;
        daylight.add(sun, sun.target);
    }
    scene.add(daylight);
    scene.add(new THREE.HemisphereLight(0x8a8070, 0x0d0c0b, 0.25)); // a faint night, so the steel reads from outside
    // The yard: it receives whatever light gets through
    const ground = new THREE.Mesh(new THREE.CircleGeometry(60, 96), new THREE.MeshStandardMaterial({ color: 0x5a5048, roughness: 0.95, metalness: 0 }));
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = GROUND;
    ground.receiveShadow = true;
    scene.add(ground);

    // ---------- Dust and stars ----------
    {
        const n = 1800, pos = new Float32Array(n * 3);
        let seed = 1864;
        const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
        for (let i = 0; i < n; i++) {
            const r = 14 + rnd() * 55, th = rnd() * Math.PI * 2, ph = Math.acos(2 * rnd() - 1);
            pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
            pos[i * 3 + 1] = r * Math.cos(ph) * 0.7;
            pos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
        }
        const g = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pos, 3));
        scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xa99d8c, size: 0.07, transparent: true, opacity: 0.55, depthWrite: false, fog: false })));
    }

    // A ring of light that marks the row under the pointer
    const marker = new THREE.Line(ringGeo(RF + 0.03), new THREE.LineBasicMaterial({ color: 0xc2502f, transparent: true, opacity: 0 }));
    scene.add(marker);

    // ---------- Readout ----------
    let inside = false;
    function readoutAt(when, label) {
        const n = countAt(when);
        $('.gh-r-year').textContent = label;
        $('.gh-r-lost').textContent = n;
        $('.gh-r-pct').textContent = (lightLeft(n) * 100).toFixed(1);
    }
    function readout(i) {
        if (i >= 0) {
            const l = losses[i];
            readoutAt(l.when, l.date ? l.date.slice(0, 4) : l.year);
            marker.position.y = railY(plates[i].row);
            marker.material.opacity = 0.8;
            return;
        }
        marker.material.opacity = 0;
        if (inside) {
            const w = Math.min(2026.99, Math.max(T0, whenOf(controls.target.y)));
            readoutAt(w, 'at ' + Math.floor(w));
        } else {
            $('.gh-r-year').textContent = '1983–2026';
            $('.gh-r-lost').textContent = total;
            $('.gh-r-pct').textContent = Math.round(lightLeft(total) * 100);
        }
    }
    readout(-1);

    // ---------- Legend ----------
    const list = $('.gh-legend-list');
    const items = events.map((e) => {
        const li = document.createElement('li');
        const b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-pressed', 'false');
        const dot = document.createElement('span');
        dot.className = 'gh-dot';
        dot.style.background = '#' + e.color.getHexString();
        if (!e.named) dot.style.opacity = '0.5';
        const nm = document.createElement('span');
        nm.textContent = e.event.replace(/ mine (disaster|flooding|explosion)$/, '');
        const yr = document.createElement('small');
        yr.textContent = e.year;
        const ct = document.createElement('b');
        ct.textContent = e.n;
        b.append(dot, nm, yr, ct);
        b.title = e.event + ', ' + e.year + ': ' + e.n + ' lives' + (e.named ? '' : ' (count from the ' + CATALOGUE + ')');
        b.addEventListener('click', () => setFocus(focus === e ? null : e));
        li.appendChild(b);
        list.appendChild(li);
        return { e, b };
    });
    function setFocus(e) {
        focus = e;
        items.forEach((it) => {
            it.b.classList.toggle('is-on', it.e === e);
            it.b.classList.toggle('is-dim', !!e && it.e !== e);
            it.b.setAttribute('aria-pressed', String(it.e === e));
        });
        for (let i = 0; i < total; i++) paint(i);
        colorAttr.needsUpdate = true;
        toneAttr.needsUpdate = true;
    }

    // ---------- Hover and click: the first plate under the pointer ----------
    const tip = $('.gh-tip');
    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let px = -1, py = -1, pointerDirty = false, downAt = null, flying = null;
    function pick(x, y) {
        ndc.set(x / window.innerWidth * 2 - 1, -(y / window.innerHeight) * 2 + 1);
        ray.setFromCamera(ndc, camera);
        const hits = ray.intersectObject(plateMesh, false);
        for (const h of hits) {
            if (!focus || losses[h.instanceId].ev === focus) return h.instanceId;
        }
        return -1;
    }
    function setHover(i) {
        if (i === hover) return;
        const old = hover;
        hover = i;
        repaint([old, i]);
        stage.classList.toggle('is-pointing', i >= 0);
        if (i >= 0) {
            tip.textContent = losses[i].name || 'name not yet in the archive';
            tip.classList.add('is-on');
            readout(i);
        } else {
            tip.classList.remove('is-on');
            readout(picked);
        }
    }
    const canvas = renderer.domElement;
    canvas.addEventListener('pointermove', (e) => {
        px = e.clientX; py = e.clientY; pointerDirty = true;
        tip.style.left = px + 'px';
        tip.style.top = py + 'px';
    });
    canvas.addEventListener('pointerleave', () => { px = -1; setHover(-1); });
    canvas.addEventListener('pointerdown', (e) => { downAt = [e.clientX, e.clientY]; });
    canvas.addEventListener('click', (e) => {
        if (flying) return;
        if (downAt && Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 5) return; // a drag, not a click
        const i = pick(e.clientX, e.clientY);
        if (i >= 0) openRecord(i);
        else closeRecord();
    });

    // ---------- The record ----------
    const rec = $('.gh-record');
    function openRecord(i) {
        const old = picked;
        picked = i;
        repaint([old, i]);
        const l = losses[i];
        rec.style.setProperty('--rec', '#' + l.ev.color.getHexString());
        $('.gh-rec-event').textContent = l.event;
        const nm = $('.gh-rec-name');
        nm.textContent = l.name || 'Name not yet in the archive';
        nm.classList.toggle('is-unnamed', !l.name);
        $('.gh-rec-morse').textContent = l.morse
            ? l.morse.map((w) => w.join(' ')).join('   /   ').replace(/\./g, '·').replace(/-/g, '–')
            : 'a plate without holes, until the name is found';
        const life = [];
        if (l.age) life.push(l.age + ' years old');
        if (l.home) life.push('from ' + l.home);
        $('.gh-rec-life').textContent = life.join(', ');
        $('.gh-rec-when').textContent = l.date ? dateText(l.date, l.time) : String(l.year) + ' · one of ' + l.ev.n + ' lives';
        const src = $('.gh-rec-src');
        src.textContent = '';
        if (l.src) {
            const a = document.createElement('a');
            a.href = l.src;
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            a.textContent = 'name source ↗';
            src.appendChild(a);
        } else {
            src.textContent = 'count: ' + CATALOGUE;
        }
        rec.hidden = false;
        readout(i);
    }
    function closeRecord() {
        if (picked < 0) return;
        const old = picked;
        picked = -1;
        repaint([old]);
        rec.hidden = true;
        readout(hover);
    }
    $('.gh-close').addEventListener('click', closeRecord);
    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') { closeRecord(); setFocus(null); }
    });

    // ---------- Step inside / outside ----------
    const viewBtn = $('.gh-view');
    const EYE_MIN = -H / 2 + 0.4, EYE_MAX = H / 2 - 0.4;
    function fly(toTarget, toCamera, toFov, done) {
        flying = {
            t0: performance.now(), dur: 1600,
            fromT: controls.target.clone(), toT: toTarget,
            fromC: camera.position.clone(), toC: toCamera,
            fromF: camera.fov, toF: toFov, done
        };
        controls.enabled = false;
    }
    function setInside(on) {
        inside = on;
        body.classList.toggle('is-inside', on);
        viewBtn.textContent = on ? 'Step outside' : 'Step inside';
        viewBtn.setAttribute('aria-pressed', String(on));
        setHover(-1);
        if (on) {
            const eye = yOf(2014.4); // the year of Soma, where the facade is fullest
            const dir = camera.position.clone().setY(0).normalize();
            const target = new THREE.Vector3(0, eye, 0);
            controls.minDistance = 0.01;
            controls.maxDistance = 0.2;
            controls.maxPolarAngle = Math.PI;
            fly(target, target.clone().addScaledVector(dir, 0.05), 62, () => {
                controls.enableZoom = false;
                controls.rotateSpeed = -0.35;
                controls.autoRotateSpeed = -0.25;
            });
        } else {
            controls.enableZoom = true;
            controls.rotateSpeed = 1;
            controls.autoRotateSpeed = 0.45;
            const dir = camera.position.clone().sub(controls.target).setY(0).normalize();
            fly(new THREE.Vector3(0, 0, 0), dir.multiplyScalar(31).setY(3.5), 40, () => {
                controls.minDistance = 8;
                controls.maxDistance = 45;
                controls.maxPolarAngle = Math.PI / 2 + 0.3;
            });
        }
    }
    viewBtn.addEventListener('click', () => { if (!flying) setInside(!inside); });
    // Inside, the wheel moves you up and down through the years
    canvas.addEventListener('wheel', (e) => {
        if (!inside || flying) return;
        e.preventDefault();
        const dy = -e.deltaY * 0.004;
        const y = Math.max(EYE_MIN, Math.min(EYE_MAX, controls.target.y + dy));
        camera.position.y += y - controls.target.y;
        controls.target.y = y;
        if (hover < 0) readout(picked);
    }, { passive: false });

    // ---------- Loop ----------
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    function frameLoop(now) {
        if (flying) {
            const t = Math.min(1, (now - flying.t0) / flying.dur), k = ease(t);
            controls.target.lerpVectors(flying.fromT, flying.toT, k);
            camera.position.lerpVectors(flying.fromC, flying.toC, k);
            camera.fov = flying.fromF + (flying.toF - flying.fromF) * k;
            camera.updateProjectionMatrix();
            camera.lookAt(controls.target);
            if (t >= 1) { const f = flying; flying = null; controls.enabled = true; if (f.done) f.done(); readout(picked); }
        } else {
            controls.update();
        }
        // never below the yard
        if (camera.position.y < GROUND + 0.3) camera.position.y = GROUND + 0.3;
        // what lights the plates depends on where you stand
        const isIn = Math.hypot(camera.position.x, camera.position.z) < R - 0.2 && Math.abs(camera.position.y) < H / 2;
        if (isIn !== daylight.visible) {
            daylight.visible = isIn;
            within.visible = !isIn;
            plateMat.color.setHex(isIn ? 0x14110f : 0x403a34); // against the day, the steel is a silhouette
            againstDay = isIn;
            for (let i = 0; i < total; i++) paint(i);
            emitAttr.needsUpdate = true;
            renderer.shadowMap.needsUpdate = true;
        }
        if (pointerDirty && px >= 0 && !flying) { pointerDirty = false; setHover(pick(px, py)); }
        renderer.render(scene, camera);
        requestAnimationFrame(frameLoop);
    }
    requestAnimationFrame(frameLoop);
}
