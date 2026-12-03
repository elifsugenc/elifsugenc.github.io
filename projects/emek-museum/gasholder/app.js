// What Light Costs — The Gasholder.
// A gasholder's steel guide frame, seen as a cylinder of time: 1983 at the
// bottom, 2026 at the top. Each point on its surface is one life lost in
// Türkiye's major mine disasters. The warm light inside is brightest where the
// story begins and fades with height, as the losses add up: the gasworks made
// the city's light; here the light goes out as the deaths rise.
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
$('.gh-enter').addEventListener('click', () => body.classList.remove('is-intro'));

if (!narrow.matches) build();
else narrow.addEventListener('change', function once(e) { if (!e.matches) { narrow.removeEventListener('change', once); build(); } });

function build() {
    // ---------- Geometry of time ----------
    const R = 5, H = 14, T0 = 1983, T1 = 2027;
    const yOf = (when) => (when - T0) / (T1 - T0) * H - H / 2;

    const stage = $('.gh-stage');
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x0d0c0b, 1);
    stage.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x0d0c0b, 26, 70);
    const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 200);
    camera.position.set(18, 3.5, 26);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 8;
    controls.maxDistance = 45;
    controls.autoRotate = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    controls.autoRotateSpeed = 0.45;
    const canAutoRotate = controls.autoRotate;
    let idleTimer = 0;
    controls.addEventListener('start', () => { controls.autoRotate = false; clearTimeout(idleTimer); });
    controls.addEventListener('end', () => {
        clearTimeout(idleTimer);
        if (canAutoRotate) idleTimer = setTimeout(() => { controls.autoRotate = true; }, 5000);
    });

    // ---------- Steel frame: rings and posts ----------
    const frameMat = new THREE.LineBasicMaterial({ color: 0x8a7f70, transparent: true, opacity: 0.16 });
    const decadeMat = new THREE.LineBasicMaterial({ color: 0xa99d8c, transparent: true, opacity: 0.42 });
    const ringGeo = (r) => {
        const pts = [];
        for (let i = 0; i <= 96; i++) { const a = i / 96 * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r)); }
        return new THREE.BufferGeometry().setFromPoints(pts);
    };
    const ring = ringGeo(R + 0.08);
    const frame = new THREE.Group();
    for (let yr = T0; yr <= T1; yr++) {
        const l = new THREE.Line(ring, yr % 10 === 0 || yr === T0 || yr === T1 ? decadeMat : frameMat);
        l.position.y = yOf(yr);
        frame.add(l);
    }
    const POSTS = 24, postPts = [];
    for (let i = 0; i < POSTS; i++) {
        const a = i / POSTS * Math.PI * 2, x = Math.cos(a) * (R + 0.08), z = Math.sin(a) * (R + 0.08);
        postPts.push(x, yOf(T0) - 0.6, z, x, yOf(T1) + 0.6, z);
        // lattice bracing between posts, every second bay
        if (i % 2 === 0) {
            const b = (i + 1) / POSTS * Math.PI * 2, x2 = Math.cos(b) * (R + 0.08), z2 = Math.sin(b) * (R + 0.08);
            for (let k = 0; k < 4; k++) {
                const y0 = yOf(T0) + k * H / 4, y1 = y0 + H / 4;
                postPts.push(x, y0, z, x2, y1, z2, x2, y0, z2, x, y1, z);
            }
        }
    }
    const posts = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(postPts, 3)), frameMat);
    frame.add(posts);
    // foundation ring
    const base = new THREE.Line(ringGeo(R + 0.6), decadeMat);
    base.position.y = yOf(T0) - 0.6;
    frame.add(base);
    scene.add(frame);

    // Year labels on one post
    function label(text, y) {
        const c = document.createElement('canvas');
        c.width = 128; c.height = 40;
        const g = c.getContext('2d');
        g.font = '500 22px "IBM Plex Mono", monospace';
        g.fillStyle = '#a99d8c';
        g.textBaseline = 'middle';
        g.fillText(text, 4, 20);
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, opacity: 0.75, depthWrite: false }));
        s.scale.set(1.6, 0.5, 1);
        s.position.set(R + 1.3, y, 0);
        return s;
    }
    [1983, 1990, 2000, 2010, 2020, 2026].forEach((yr) => frame.add(label(String(yr), yOf(yr === 2026 ? 2026.5 : yr))));

    // ---------- Light inside: bright at the start, fading with the losses ----------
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
    const glow = [];
    const GLOWS = 30;
    for (let i = 0; i < GLOWS; i++) {
        const when = T0 + (i + 0.5) / GLOWS * (T1 - T0);
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, color: 0xf6c890 }));
        s.position.y = yOf(when);
        s.scale.set(7.5, 4.2, 1);
        s.userData.level = lightLeft(countAt(when));
        glow.push(s);
        scene.add(s);
    }
    function setGlow(boost) {
        glow.forEach((s) => { s.material.opacity = 0.05 + 0.42 * Math.pow(s.userData.level, 1.6) * boost; });
    }
    setGlow(1);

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

    // ---------- One point per loss ----------
    // Losses of one disaster (and one day) share a band of the ring; when a
    // band is crowded it rises in rows.
    const PER_ROW = 110, ROW_H = 0.1;
    const groups = [];
    losses.forEach((l, i) => {
        const g = groups[groups.length - 1];
        if (g && g.event === l.event && g.when === l.when) g.items.push(i);
        else groups.push({ event: l.event, when: l.when, items: [i] });
    });
    const positions = new Array(total);
    groups.forEach((g, gi) => {
        const n = g.items.length, per = Math.min(n, PER_ROW);
        const offset = gi * 2.399; // golden angle, so neighbouring bands do not line up
        g.items.forEach((idx, j) => {
            const row = Math.floor(j / per);
            const a = offset + (j % per) / per * Math.PI * 2 + row * Math.PI / per;
            positions[idx] = new THREE.Vector3(Math.cos(a) * R, yOf(g.when) + row * ROW_H, Math.sin(a) * R);
        });
    });

    const dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 10, 8), new THREE.MeshBasicMaterial({ toneMapped: false }), total);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), col = new THREE.Color();
    const NAMED_SIZE = 1, UNNAMED_SIZE = 0.75;
    let hover = -1, picked = -1, focus = null;

    function place(i) {
        let s = losses[i].name ? NAMED_SIZE : UNNAMED_SIZE;
        if (i === picked) s *= 2.4; else if (i === hover) s *= 1.9;
        sc.setScalar(s);
        m4.compose(positions[i], q, sc);
        dots.setMatrixAt(i, m4);
    }
    function paint(i) {
        const l = losses[i];
        col.copy(l.ev.color);
        if (!l.name) col.multiplyScalar(0.42);
        if (focus && l.ev !== focus) col.multiplyScalar(0.12);
        if (i === picked || i === hover) col.lerp(new THREE.Color(0xffffff), 0.35);
        dots.setColorAt(i, col);
    }
    for (let i = 0; i < total; i++) { place(i); paint(i); }
    dots.instanceMatrix.needsUpdate = true;
    dots.instanceColor.needsUpdate = true;
    scene.add(dots);

    // A ring of light that marks the year under the pointer
    const marker = new THREE.Line(ringGeo(R + 0.12), new THREE.LineBasicMaterial({ color: 0xc2502f, transparent: true, opacity: 0 }));
    scene.add(marker);

    // ---------- Readout ----------
    function readout(i) {
        if (i < 0) {
            $('.gh-r-year').textContent = '1983–2026';
            $('.gh-r-lost').textContent = total;
            $('.gh-r-pct').textContent = Math.round(lightLeft(total) * 100);
            marker.material.opacity = 0;
            setGlow(1);
            return;
        }
        const l = losses[i];
        const n = countAt(l.when);
        $('.gh-r-year').textContent = l.date ? l.date.slice(0, 4) : l.year;
        $('.gh-r-lost').textContent = n;
        $('.gh-r-pct').textContent = (lightLeft(n) * 100).toFixed(1);
        marker.position.y = positions[i].y;
        marker.material.opacity = 0.8;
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
        dots.instanceColor.needsUpdate = true;
    }

    // ---------- Hover and click: nearest point on screen ----------
    const tip = $('.gh-tip');
    const proj = new THREE.Vector3();
    let px = -1, py = -1, pointerDirty = false, downAt = null;
    function pick(x, y) {
        const w = window.innerWidth, h = window.innerHeight;
        let best = -1, bestD = Infinity;
        for (let i = 0; i < total; i++) {
            if (focus && losses[i].ev !== focus) continue;
            proj.copy(positions[i]).project(camera);
            if (proj.z > 1) continue;
            const sx = (proj.x + 1) / 2 * w, sy = (1 - proj.y) / 2 * h;
            const d2 = (sx - x) * (sx - x) + (sy - y) * (sy - y);
            if (d2 > 100) continue;
            // prefer the side of the cylinder that faces the camera
            const p = positions[i];
            const facing = p.x * (camera.position.x - p.x) + p.z * (camera.position.z - p.z) > 0;
            const d = d2 + (facing ? 0 : 1000);
            if (d < bestD) { bestD = d; best = i; }
        }
        return best;
    }
    function setHover(i) {
        if (i === hover) return;
        const old = hover;
        hover = i;
        if (old >= 0) { place(old); paint(old); }
        if (i >= 0) { place(i); paint(i); }
        dots.instanceMatrix.needsUpdate = true;
        dots.instanceColor.needsUpdate = true;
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
        if (old >= 0) { place(old); paint(old); }
        place(i); paint(i);
        dots.instanceMatrix.needsUpdate = true;
        dots.instanceColor.needsUpdate = true;
        const l = losses[i];
        rec.style.setProperty('--rec', '#' + l.ev.color.getHexString());
        $('.gh-rec-event').textContent = l.event;
        const nm = $('.gh-rec-name');
        nm.textContent = l.name || 'Name not yet in the archive';
        nm.classList.toggle('is-unnamed', !l.name);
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
        place(old); paint(old);
        dots.instanceMatrix.needsUpdate = true;
        dots.instanceColor.needsUpdate = true;
        rec.hidden = true;
        readout(hover);
    }
    $('.gh-close').addEventListener('click', closeRecord);
    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') { closeRecord(); setFocus(null); }
    });

    // ---------- Loop ----------
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
    function frameLoop() {
        controls.update();
        if (pointerDirty && px >= 0) { pointerDirty = false; setHover(pick(px, py)); }
        renderer.render(scene, camera);
        requestAnimationFrame(frameLoop);
    }
    frameLoop();
}
