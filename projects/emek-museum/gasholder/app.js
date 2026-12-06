// What Light Costs — gazometre.
// bir gazometrenin çelik kılavuz iskeleti, zaman silindiri olarak: en altta 1983,
// en üstte 2026. cephesinde türkiye'nin büyük maden facialarında kaybedilen her
// hayat için koyu bir çelik plaka asılı, kişinin adı mors alfabesiyle delinmiş,
// müzenin anma pavyonundaki gibi. plakalar gerçek gölge düşürüyor ve aralarındaki
// hava ışığı tutuyor: dışarıdan bakınca içeride yanan ışık avluya sadece
// aralarından ve delinmiş isimlerden, hüzmeler halinde ulaşıyor; içeri girince
// gün ışığı da sana aynı yoldan geliyor. deliksiz plakalar, isimleri
// henüz arşivde olmayan insanlar.
// isimli kişiler emek museum arşivinden geliyor (records.js); isimleri henüz
// arşivde olmayan facialar için katalogdaki sayı kullanılıyor.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const narrow = window.matchMedia('(max-width: 759px)');
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const CATALOGUE = 'What Light Costs catalogue, p. 22';
// sadece sayısı olan facialar (What Light Costs, s. 22): yıllar var, isim yok.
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

// ---------- tek kayıp listesi, eskiden yeniye (skylight'takiyle aynı) ----------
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

// lejanttaki facialar (amasra'nın sonraki kayıpları 2022'ye katılıyor)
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

// ---------- mors: türkçe harfler plakalardaki gibi ingilizce karşılıklarıyla ----------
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
    // ---------- zamanın geometrisi ----------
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
    renderer.shadowMap.autoUpdate = false; // hiçbir şey hareket etmiyor: gölgeleri bir kere çiz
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

    // ---------- cephe gridi: ray sıraları, her plaka kendi aralığında ----------
    const ROWS = 12, ROW_H = H / ROWS, COLS = 150;
    const PLATE_W = 0.16, PLATE_MAX = ROW_H - 0.12;
    const railY = (k) => -H / 2 + (k + 1) * ROW_H;

    // ---------- çelik iskelet: raylar, dikmeler, çaprazlar ----------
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

    // yıl etiketleri tek dikmede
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
        // web fontu gelince yeniden çiz, rakamlar yarım yüklenmiş çıkmasın
        if (document.fonts) document.fonts.load('500 22px "IBM Plex Mono"', text).then(draw, () => {});
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0.75, depthWrite: false, depthTest: false }));
        s.scale.set(1.6, 0.5, 1);
        s.position.set(R + 1.9, y, 0);
        return s;
    }
    [1983, 1990, 2000, 2010, 2020, 2026].forEach((yr) => frame.add(label(String(yr), yOf(yr === 2026 ? 2026.5 : yr))));

    // ---------- her plakayı yerleştir: kendi yılının sırası, etrafa yayılıyor; dolan sıra yukarı taşıyor ----------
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
        const offset = Math.round(gi * 0.382 * COLS); // altın oran, şeritler üst üste denk gelmesin diye
        let row = Math.min(ROWS - 1, Math.floor((g.when - T0) / (T1 - T0) * ROWS));
        g.items.forEach((idx, j) => {
            const want = (offset + Math.round(j * COLS / Math.min(n, COLS))) % COLS;
            let col = freeCol(row, want);
            while (col < 0) { row = row + 1 < ROWS ? row + 1 : 0; col = freeCol(row, want); }
            used[row][col] = 1;
            plates[idx] = { row, col };
        });
    });

    // ---------- mors plakaları tek bir atlasa çiziliyor: beyaz = çelik, siyah = delik ----------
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
    // plaka birimleri: nokta yuvarlak delik, çizgi sütun boyunca yarık
    const DOT = 0.03, DASH = 0.08, GAP = 0.016, LETTER = 0.045, WORD = 0.1, MARGIN = 0.07, MAX_COL = PLATE_MAX - 2 * MARGIN;
    const symLen = (s) => (s === '.' ? DOT : DASH);
    const letterLen = (code) => Array.from(code).reduce((t, s) => t + symLen(s), 0) + (code.length - 1) * GAP;
    function layoutMorse(words) {
        // harflerin düz listesi, her birinin önündeki boşlukla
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
        const px = CELL_W / PLATE_W, py = CELL_H / lay.h; // plaka birimi başına piksel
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
    // plakadaki deliklerin açık alanı: yuvarlak delikler ve uçları yuvarlak yarıklar
    function holeArea(lay) {
        let a = 0;
        lay.columns.forEach((col) => col.forEach((it) => Array.from(it.code).forEach((sym) => {
            const r = DOT * lay.s / 2, len = symLen(sym) * lay.s;
            a += Math.PI * r * r + (sym === '.' ? 0 : (len - 2 * r) * 2 * r);
        })));
        return a;
    }
    const BLANK_H = 0.6;
    losses.forEach((l, i) => { plates[i].cell = 0; plates[i].h = BLANK_H; plates[i].steel = PLATE_W * BLANK_H; });
    named.forEach((i, k) => {
        const lay = layoutMorse(losses[i].morse);
        plates[i].cell = k + 1; // 0. hücre boş kalıyor
        plates[i].h = lay.h;
        plates[i].steel = PLATE_W * lay.h - holeArea(lay);
        drawPlate(k + 1, lay);
    });
    // çeliğin cephenin ne kadarını kapladığı: engellenen ışığın payı
    const FACADE = 2 * Math.PI * R * H;
    const heldBack = [0];
    losses.forEach((l, i) => heldBack.push(heldBack[i] + plates[i].steel / FACADE));
    const atlasTex = new THREE.CanvasTexture(atlas);
    atlasTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

    // ---------- plakalar: gerçek delikli çelik ----------
    const plateGeo = new THREE.PlaneGeometry(1, 1);
    plateGeo.translate(0, -0.5, 0); // üst kenarından asılı
    const aCell = new Float32Array(total * 2), aEmit = new Float32Array(total * 3);
    // her plaka atlasta kendi hücresini okuyor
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
    // gölge de aynı delikleri görüyor, ışık gerçekten isimlerden geçiyor
    const plateShadow = new THREE.MeshDistanceMaterial({ alphaMap: atlasTex, alphaTest: 0.5, side: THREE.DoubleSide });
    plateShadow.onBeforeCompile = atlasUv;
    const plateMesh = new THREE.InstancedMesh(plateGeo, plateMat, total);
    plateMesh.customDistanceMaterial = plateShadow;
    plateMesh.castShadow = true;
    plateMesh.receiveShadow = true; // uzaktaki plakalar yakındakilerin gölgesinde kalıyor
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

    // facia rengi çeliğin hafif parıltısı olarak; seçilince güçleniyor
    let hover = -1, picked = -1, focus = null, againstDay = false;
    const tint = new THREE.Color();
    function paint(i) {
        const l = losses[i];
        col.copy(l.ev.color).multiplyScalar(againstDay ? 0.006 : l.name ? 0.05 : 0.025);
        // seçilen facia kendi renginde yanıyor; cephenin geri kalanı karanlığa gömülüyor
        const chosen = focus && l.ev === focus;
        if (focus) col.copy(l.ev.color).multiplyScalar(chosen ? 0.9 : 0);
        if (i === picked || i === hover) col.copy(l.ev.color).multiplyScalar(chosen ? 1.6 : 0.75);
        col.toArray(aEmit, i * 3);
        tint.setScalar(focus && !chosen ? 0.12 : 1);
        plateMesh.setColorAt(i, tint);
    }
    function repaint(list) {
        list.forEach((i) => { if (i >= 0) paint(i); });
        emitAttr.needsUpdate = true;
        plateMesh.instanceColor.needsUpdate = true;
    }
    for (let i = 0; i < total; i++) paint(i);

    // ---------- ışık: içeride bir sütun, hikayenin başladığı yerde en parlak ----------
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
    // sütundaki iki lamba gölgeleri düşürüyor; alttaki daha parlak, ışığın kayıplardan önceki hali gibi
    const lamps = [], suns = [];
    [-3.6, 2.4].forEach((y) => {
        const lamp = new THREE.PointLight(0xffd29a, LAMP * (0.12 + 0.88 * lightAtY(y)), 0, 1.4);
        lamp.position.set(0, y, 0);
        lamp.castShadow = true;
        lamp.shadow.mapSize.set(2048, 2048);
        lamp.shadow.bias = -0.0015;
        lamp.shadow.camera.near = 0.25;
        lamp.shadow.camera.far = 80;
        within.add(lamp);
        lamps.push(lamp);
    });

    // ---------- içeriden: cephenin ötesindeki gün ışığı, plakalar tarafından tutuluyor ----------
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
    // karanlık bir çatı, ışık sadece cepheden girsin
    const roof = new THREE.Mesh(new THREE.CircleGeometry(R + 3, 64), new THREE.MeshBasicMaterial({ color: 0x0d0c0b, side: THREE.DoubleSide }));
    roof.rotation.x = -Math.PI / 2;
    roof.position.y = H / 2 + 0.6;
    daylight.add(roof);
    // gün ışığı her yandan yukarıdan giriyor; her ışını plakalar ve üstlerindeki isimler kesiyor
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
        suns.push(sun);
    }
    scene.add(daylight);
    scene.add(new THREE.HemisphereLight(0x8a8070, 0x0d0c0b, 0.25)); // hafif bir gece, çelik dışarıdan seçilebilsin
    // avlu: içinden ne geçerse onu alıyor
    const ground = new THREE.Mesh(new THREE.CircleGeometry(60, 96), new THREE.MeshStandardMaterial({ color: 0x5a5048, roughness: 0.95, metalness: 0 }));
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = GROUND;
    ground.receiveShadow = true;
    scene.add(ground);

    // ---------- havadaki ışık: aralıklardan ve isimlerden geçen hüzmeler ----------
    // her plaka r = R silindirinde asılı, o yüzden bir ışının geçip geçmediği
    // doğrudan cephe gridinden ve mors atlasından okunuyor.
    const gridData = new Float32Array(COLS * ROWS * 4);
    plates.forEach((p) => {
        const o = (p.row * COLS + p.col) * 4;
        gridData[o] = p.cell; gridData[o + 1] = p.h; gridData[o + 2] = railY(p.row) - 0.07; gridData[o + 3] = 1;
    });
    const gridTex = new THREE.DataTexture(gridData, COLS, ROWS, THREE.RGBAFormat, THREE.FloatType);
    gridTex.needsUpdate = true;
    const depthRT = new THREE.WebGLRenderTarget(1, 1, { depthTexture: new THREE.DepthTexture(1, 1) });
    const volRT = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false });
    const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const fsVert = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
    const lampPos = [-3.6, 2.4].map((y) => new THREE.Vector3(0, y, 0));
    const lampCol = [-3.6, 2.4].map((y) => WARM.clone().multiplyScalar(0.12 + 0.88 * lightAtY(y)));
    const sunPos = [], sunCol = [];
    for (let i = 0; i < 6; i++) {
        const a = (i + 0.5) / 6 * Math.PI * 2;
        sunPos.push(new THREE.Vector3(Math.cos(a) * (R + 2.6), H / 2 + 0.4, Math.sin(a) * (R + 2.6)));
        sunCol.push(new THREE.Color(0xf6e7c8));
    }
    const volMat = new THREE.ShaderMaterial({
        uniforms: {
            tDepth: { value: depthRT.depthTexture }, tAtlas: { value: atlasTex }, tGrid: { value: gridTex },
            uProjInv: { value: camera.projectionMatrixInverse }, uCamWorld: { value: camera.matrixWorld }, uCam: { value: camera.position },
            uCells: { value: new THREE.Vector2(ATLAS_COLS, ATLAS_ROWS) },
            uInside: { value: 0 }, uL: { value: sunPos }, uLc: { value: sunCol }, uN: { value: 2 },
            uDensity: { value: 0.6 }, uInner: { value: 0.02 }, uShell: { value: 6.0 }, uIso: { value: 0.1 }, uFwd: { value: 4.0 }, uFall: { value: 0.08 }, uSteps: { value: 72 }
        },
        vertexShader: fsVert,
        fragmentShader: `
            precision highp float;
            uniform sampler2D tDepth, tAtlas, tGrid;
            uniform mat4 uProjInv, uCamWorld;
            uniform vec3 uCam; uniform vec2 uCells;
            uniform float uInside, uDensity, uInner, uShell, uFall, uIso, uFwd;
            uniform int uSteps;
            uniform vec3 uL[6]; uniform vec3 uLc[6]; uniform int uN;
            varying vec2 vUv;
            const float R = ${R.toFixed(3)}, H = ${H.toFixed(3)}, ROW_H = ${ROW_H.toFixed(5)}, PW = ${PLATE_W.toFixed(3)};
            const float COLS = ${COLS.toFixed(1)}, ROWS = ${ROWS.toFixed(1)}, GROUND = ${GROUND.toFixed(3)}, PI2 = 6.2831853;
            // silindirdeki bir X noktasında cepheden ne kadar ışık geçiyor
            float facade(vec3 X) {
                float a = atan(X.z, X.x);
                if (a < 0.0) a += PI2;
                float col = floor(a / PI2 * COLS);
                float d = (a - (col + 0.5) / COLS * PI2) * R;
                if (abs(d) > PW * 0.5) return 1.0;
                float k = floor((X.y + H * 0.5) / ROW_H);
                if (k < 0.0 || k >= ROWS) return 1.0;
                vec4 g = texture2D(tGrid, vec2((col + 0.5) / COLS, (k + 0.5) / ROWS));
                if (g.a < 0.5 || X.y > g.b || X.y < g.b - g.g) return 1.0;
                vec2 uv = vec2(d / PW + 0.5, 1.0 - (g.b - X.y) / g.g);
                float cx = mod(g.r, uCells.x), cy = floor(g.r / uCells.x);
                float steel = textureLod(tAtlas, vec2((cx + uv.x) / uCells.x, 1.0 - (cy + 1.0 - uv.y) / uCells.y), 0.5).g;
                return 1.0 - smoothstep(0.25, 0.75, steel);
            }
            // L'den P'ye giden ışık, çizgi cepheyi nerede keserse orada kesiliyor
            float reach(vec3 L, vec3 P) {
                vec3 D = P - L;
                float a = dot(D.xz, D.xz), b = 2.0 * dot(L.xz, D.xz), c = dot(L.xz, L.xz) - R * R;
                float disc = b * b - 4.0 * a * c;
                if (disc <= 0.0) return 1.0;
                float q = sqrt(disc), T = 1.0;
                float s0 = (-b - q) / (2.0 * a), s1 = (-b + q) / (2.0 * a);
                if (s0 > 0.0 && s0 < 1.0) T *= facade(L + D * s0);
                if (s1 > 0.0 && s1 < 1.0 && T > 0.0) T *= facade(L + D * s1);
                return T;
            }
            void main() {
                float depth = texture2D(tDepth, vUv).x;
                vec4 vp = uProjInv * vec4(vUv * 2.0 - 1.0, depth * 2.0 - 1.0, 1.0);
                vp /= vp.w;
                vec3 wp = (uCamWorld * vp).xyz;
                vec3 rd = wp - uCam;
                float tEnd = depth >= 1.0 ? 90.0 : length(rd);
                rd = normalize(rd);
                // sadece önemli olan havada ilerle: cepheye yakın avlu ya da içerideki oda
                float RO = uInside > 0.5 ? R : R + uShell;
                float a = dot(rd.xz, rd.xz), b = 2.0 * dot(uCam.xz, rd.xz), c = dot(uCam.xz, uCam.xz) - RO * RO;
                float disc = b * b - 4.0 * a * c;
                if (disc <= 0.0 || a < 1e-6) { gl_FragColor = vec4(0.0); return; }
                float q = sqrt(disc);
                float t0 = max(0.0, (-b - q) / (2.0 * a)), t1 = min(tEnd, (-b + q) / (2.0 * a));
                // bir de avluyla iskeletin tepesi arasında
                if (abs(rd.y) > 1e-5) {
                    float ta = (GROUND - uCam.y) / rd.y, tb = (H * 0.5 + 0.8 - uCam.y) / rd.y;
                    t0 = max(t0, min(ta, tb)); t1 = min(t1, max(ta, tb));
                }
                if (t1 <= t0) { gl_FragColor = vec4(0.0); return; }
                float dt = (t1 - t0) / float(uSteps);
                float jitter = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
                vec3 acc = vec3(0.0);
                for (int i = 0; i < 128; i++) {
                    if (i >= uSteps) break;
                    vec3 P = uCam + rd * (t0 + (float(i) + jitter) * dt);
                    float r = length(P.xz);
                    float dens = uInside > 0.5 ? 1.0 : (r > R ? exp(-(r - R) * 0.55) : uInner); // pus cepheden uzaklaştıkça inceliyor
                    for (int j = 0; j < 6; j++) {
                        if (j >= uN) break;
                        vec3 toL = uL[j] - P;
                        float dl = length(toL);
                        float mu = dot(rd, toL / dl);
                        float phase = uIso + uFwd * pow(max(mu, 0.0), 10.0); // pus en çok ışığa doğru bakınca parlıyor
                        acc += uLc[j] * reach(uL[j], P) * phase * dens / (1.0 + uFall * dl * dl);
                    }
                }
                gl_FragColor = vec4(acc * dt * uDensity, 1.0);
            }`,
        depthTest: false, depthWrite: false
    });
    const volScene = new THREE.Scene();
    volScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), volMat));
    const compMat = new THREE.ShaderMaterial({
        uniforms: { tVol: { value: volRT.texture }, uTexel: { value: new THREE.Vector2(1, 1) } },
        vertexShader: fsVert,
        fragmentShader: `
            uniform sampler2D tVol; uniform vec2 uTexel; varying vec2 vUv;
            void main() {
                vec3 c = texture2D(tVol, vUv).rgb * 0.4;
                c += (texture2D(tVol, vUv + vec2(uTexel.x, 0.0)).rgb + texture2D(tVol, vUv - vec2(uTexel.x, 0.0)).rgb
                    + texture2D(tVol, vUv + vec2(0.0, uTexel.y)).rgb + texture2D(tVol, vUv - vec2(0.0, uTexel.y)).rgb) * 0.15;
                gl_FragColor = vec4(c, 1.0);
            }`,
        blending: THREE.AdditiveBlending, transparent: true, depthTest: false, depthWrite: false
    });
    const compScene = new THREE.Scene();
    compScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), compMat));
    // pus yarı boyutta çiziliyor; yavaş bilgisayarda daha da düşüyor, en sonunda kapanıyor
    let volDiv = 2, hazeOn = true, slowSum = 0, slowN = 0, lastT = 0;
    function sizeVolume() {
        const w = Math.max(1, Math.floor(window.innerWidth / volDiv)), h = Math.max(1, Math.floor(window.innerHeight / volDiv));
        depthRT.setSize(w, h);
        volRT.setSize(w, h);
        compMat.uniforms.uTexel.value.set(1 / w, 1 / h);
    }
    sizeVolume();
    // ---------- render kalitesi: düşük / orta / yüksek ----------
    // düşük: pus yok, ekran 0.75x, küçük gölgeler. orta: pus kaba, 1x. yüksek: pus ince ve keskin, retina, büyük gölgeler.
    const QUALITY = {
        low: { pr: 0.75, haze: 0, steps: 0, lamp: 512, sun: 512 },
        medium: { pr: 1, haze: 3, steps: 40, lamp: 1024, sun: 512 },
        high: { pr: 2, haze: 1.5, steps: 96, lamp: 2048, sun: 1024 }
    };
    let quality = 'medium';
    try { const q = localStorage.getItem('gh-quality'); if (QUALITY[q]) quality = q; } catch (e) {}
    function shadowSize(list, size) {
        list.forEach((l) => {
            l.shadow.mapSize.set(size, size);
            if (l.shadow.map) { l.shadow.map.dispose(); l.shadow.map = null; }
        });
    }
    function setQuality(q) {
        quality = q;
        const Q = QUALITY[q];
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, Q.pr));
        renderer.setSize(window.innerWidth, window.innerHeight);
        hazeOn = Q.haze > 0;
        if (hazeOn) { volDiv = Q.haze; sizeVolume(); volMat.uniforms.uSteps.value = Q.steps; }
        slowSum = 0; slowN = 0;
        shadowSize(lamps, Q.lamp);
        shadowSize(suns, Q.sun);
        renderer.shadowMap.needsUpdate = true;
        document.querySelectorAll('.gh-q button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.q === q)));
        try { localStorage.setItem('gh-quality', q); } catch (e) {}
    }
    document.querySelectorAll('.gh-q button').forEach((b) => b.addEventListener('click', () => setQuality(b.dataset.q)));
    setQuality(quality);
    function setAir(inside) {
        volMat.uniforms.uInside.value = inside ? 1 : 0;
        volMat.uniforms.uL.value = inside ? sunPos : lampPos.concat([0, 0, 0, 0].map(() => new THREE.Vector3()));
        volMat.uniforms.uLc.value = inside ? sunCol : lampCol.concat([0, 0, 0, 0].map(() => new THREE.Color(0)));
        volMat.uniforms.uN.value = inside ? 6 : 2;
        volMat.uniforms.uDensity.value = inside ? 0.06 : 0.6;
    }
    setAir(false);

    // ---------- toz ve yıldızlar ----------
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

    // imlecin altındaki sırayı gösteren ışık halkası
    const marker = new THREE.Line(ringGeo(RF + 0.03), new THREE.LineBasicMaterial({ color: 0xc2502f, transparent: true, opacity: 0 }));
    scene.add(marker);

    // ---------- üstteki gösterge ----------
    let inside = false;
    function readoutAt(when, label) {
        const n = countAt(when);
        $('.gh-r-year').textContent = label;
        $('.gh-r-lost').textContent = n;
        $('.gh-r-pct').textContent = (heldBack[n] * 100).toFixed(1);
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
            $('.gh-r-pct').textContent = (heldBack[total] * 100).toFixed(1);
        }
    }
    readout(-1);

    // ---------- lejant ----------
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
        repaint([]);
    }

    // ---------- hover ve tık: imlecin altındaki ilk plaka ----------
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
        if (downAt && Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 5) return; // sürükleme, tık değil
        const i = pick(e.clientX, e.clientY);
        if (i >= 0) openRecord(i);
        else closeRecord();
    });

    // ---------- kayıt paneli ----------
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

    // ---------- içeri gir / dışarı çık ----------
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
            const eye = yOf(2014.4); // soma'nın yılı, cephenin en dolu olduğu yer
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
    // içerideyken tekerlek seni yıllar arasında yukarı aşağı götürüyor
    canvas.addEventListener('wheel', (e) => {
        if (!inside || flying) return;
        e.preventDefault();
        const dy = -e.deltaY * 0.004;
        const y = Math.max(EYE_MIN, Math.min(EYE_MAX, controls.target.y + dy));
        camera.position.y += y - controls.target.y;
        controls.target.y = y;
        if (hover < 0) readout(picked);
    }, { passive: false });

    // ---------- döngü ----------
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
        sizeVolume();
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
        // asla avlunun altına inme
        if (camera.position.y < GROUND + 0.3) camera.position.y = GROUND + 0.3;
        // plakaları neyin aydınlattığı nerede durduğuna bağlı
        const isIn = Math.hypot(camera.position.x, camera.position.z) < R - 0.2 && Math.abs(camera.position.y) < H / 2;
        if (isIn !== daylight.visible) {
            daylight.visible = isIn;
            within.visible = !isIn;
            plateMat.color.setHex(isIn ? 0x14110f : 0x403a34); // gündüze karşı çelik siluet oluyor
            againstDay = isIn;
            for (let i = 0; i < total; i++) paint(i);
            repaint([]);
            renderer.shadowMap.needsUpdate = true;
            setAir(isIn);
        }
        if (pointerDirty && px >= 0 && !flying) { pointerDirty = false; setHover(pick(px, py)); }
        const dt = now - lastT;
        lastT = now;
        if (hazeOn && dt > 0 && dt < 200) {
            slowSum += dt;
            if (++slowN === 90) {
                if (slowSum / slowN > 30) {
                    if (volDiv < 4) { volDiv = Math.min(4, volDiv + 1); sizeVolume(); } else hazeOn = false;
                }
                slowSum = 0; slowN = 0;
            }
        }
        // pus: küçük boyutta derinlik, hüzmeler ona karşı ilerletiliyor, sahnenin üstüne ekleniyor
        if (hazeOn) {
            renderer.setRenderTarget(depthRT);
            renderer.render(scene, camera);
            renderer.setRenderTarget(volRT);
            renderer.render(volScene, fsCam);
            renderer.setRenderTarget(null);
        }
        renderer.render(scene, camera);
        if (hazeOn) {
            renderer.autoClear = false;
            renderer.render(compScene, fsCam);
            renderer.autoClear = true;
        }
        requestAnimationFrame(frameLoop);
    }
    requestAnimationFrame(frameLoop);
}
