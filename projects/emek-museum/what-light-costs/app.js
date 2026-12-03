// What Light Costs — The Lamp Room.
// One point of light per person in the archive. Holding a point reads the
// person it stands for; that point goes out and the lamp dims a little.
(function () {
    'use strict';
    var records = window.EMEK_RECORDS || [];
    var total = records.length;
    if (!total) return;

    var $ = function (s) { return document.querySelector(s); };
    var body = document.body;
    var canvas = $('.lr-field');
    var ctx = canvas.getContext('2d');
    var tip = $('.lr-tip');
    var hint = $('.lr-reading-hint');
    var person = $('.lr-person');
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    var HOLD_MS = 900;
    var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

    var remembered = new Set();
    var hover = -1, hold = null;
    var dots = [], bands = [], spacing = 10, radius = 3;
    var light = 1;

    $('.lr-total').textContent = total;

    // ---------- Light ----------
    function lightLeft() { return remembered.size >= total ? 0 : 1 - 0.9 * (remembered.size / total); }
    function setLight() {
        light = lightLeft();
        document.documentElement.style.setProperty('--light', light.toFixed(3));
        $('.lr-n').textContent = remembered.size;
        var pct = light * 100;
        $('.lr-pct').textContent = pct >= 99.95 ? '100' : pct.toFixed(1);
        sound.level(light);
    }

    // ---------- Layout: one band per disaster, in archive order ----------
    function layout() {
        var r = canvas.getBoundingClientRect();
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(r.width * dpr);
        canvas.height = Math.round(r.height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        var W = r.width, H = r.height;

        var groups = [];
        records.forEach(function (rec, i) {
            var g = groups[groups.length - 1];
            if (!g || g.event !== rec.e) { g = { event: rec.e, date: rec.d, idx: [] }; groups.push(g); }
            g.idx.push(i);
        });
        var LABEL = 20, GAP = 12;
        var best = { s: 0, c: 12 };
        for (var c = 12; c <= 80; c++) {
            var rows = groups.reduce(function (m, g) { return m + Math.ceil(g.idx.length / c); }, 0);
            var s = Math.min(W / c, (H - groups.length * (LABEL + GAP)) / rows);
            if (s > best.s) best = { s: s, c: c };
        }
        spacing = Math.max(4, Math.min(best.s, 26));
        radius = Math.max(1.4, Math.min(spacing * 0.2, 4.5));
        var cols = best.c;
        var gridW = cols * spacing;
        var x0 = (W - gridW) / 2 + spacing / 2;
        var usedH = groups.reduce(function (m, g) { return m + LABEL + Math.ceil(g.idx.length / cols) * spacing + GAP; }, 0) - GAP;
        var y = Math.max(0, (H - usedH) / 2);
        dots = new Array(total);
        bands = [];
        groups.forEach(function (g) {
            bands.push({ x: x0 - spacing / 2, y: y + 12, text: label(g) });
            y += LABEL;
            g.idx.forEach(function (i, k) {
                dots[i] = { x: x0 + (k % cols) * spacing, y: y + Math.floor(k / cols) * spacing + spacing / 2 };
            });
            y += Math.ceil(g.idx.length / cols) * spacing + GAP;
        });
        draw();
    }
    function label(g) {
        var d = g.date.split('-');
        return (g.event.replace(/ mine.*$/i, '') + ' · ' + (+d[2]) + ' ' + MONTHS[+d[1] - 1] + ' ' + d[0] + ' · ' + g.idx.length).toUpperCase();
    }

    // ---------- Drawing ----------
    function draw() {
        var W = canvas.width, H = canvas.height;
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); ctx.restore();
        ctx.font = '500 10px "IBM Plex Mono", monospace';
        ctx.textBaseline = 'alphabetic';
        bands.forEach(function (b) {
            ctx.fillStyle = 'rgba(169, 157, 140, ' + (0.35 + 0.45 * light).toFixed(2) + ')';
            ctx.fillText(b.text, b.x, b.y);
        });
        var a = 0.25 + 0.75 * light;
        for (var i = 0; i < total; i++) {
            var p = dots[i];
            if (!p) continue;
            if (remembered.has(i)) {
                ctx.beginPath(); ctx.arc(p.x, p.y, radius * 0.75, 0, 6.2832);
                ctx.strokeStyle = 'rgba(169, 157, 140, 0.28)'; ctx.lineWidth = 1; ctx.stroke();
                continue;
            }
            var on = i === hover;
            var rr = on ? radius * 1.5 : radius;
            ctx.beginPath(); ctx.arc(p.x, p.y, rr * 2.4, 0, 6.2832);
            ctx.fillStyle = 'rgba(194, 80, 47, ' + (0.12 * a).toFixed(3) + ')'; ctx.fill();
            ctx.beginPath(); ctx.arc(p.x, p.y, rr, 0, 6.2832);
            ctx.fillStyle = on ? 'rgba(255, 232, 196, 1)' : 'rgba(232, 130, 72, ' + a.toFixed(3) + ')'; ctx.fill();
        }
        if (hold && dots[hold.i]) {
            var q = dots[hold.i];
            ctx.beginPath();
            ctx.arc(q.x, q.y, radius * 2.6, -Math.PI / 2, -Math.PI / 2 + 6.2832 * hold.p);
            ctx.strokeStyle = 'rgba(244, 180, 94, 0.95)'; ctx.lineWidth = 1.6; ctx.stroke();
        }
    }

    // ---------- Finding the point under the pointer ----------
    function pick(e) {
        var r = canvas.getBoundingClientRect();
        var x = e.clientX - r.left, y = e.clientY - r.top;
        var best = -1, bd = Math.pow(Math.max(spacing * 0.6, 12), 2);
        for (var i = 0; i < total; i++) {
            var p = dots[i]; if (!p) continue;
            var dx = p.x - x, dy = p.y - y, d = dx * dx + dy * dy;
            if (d < bd) { bd = d; best = i; }
        }
        return best;
    }
    function showTip(i) {
        if (i < 0 || remembered.has(i)) { tip.classList.remove('is-on'); return; }
        tip.textContent = records[i].n;
        tip.style.left = dots[i].x + 'px';
        tip.style.top = dots[i].y + 'px';
        tip.classList.add('is-on');
    }
    canvas.addEventListener('pointermove', function (e) {
        var i = pick(e);
        if (hold && i !== hold.i) cancelHold();
        if (i !== hover) { hover = i; showTip(i); draw(); }
    });
    canvas.addEventListener('pointerleave', function () { hover = -1; showTip(-1); cancelHold(); draw(); });

    // ---------- Holding a point ----------
    canvas.addEventListener('pointerdown', function (e) {
        var i = pick(e);
        if (i < 0 || remembered.has(i)) return;
        e.preventDefault();
        hover = i; showTip(i);
        hold = { i: i, t0: performance.now(), p: 0 };
        // The timer finishes the hold even where animation frames are throttled
        hold.timer = setTimeout(function () { finishHold(); }, HOLD_MS);
        (function tick() {
            if (!hold) return;
            hold.p = Math.min(1, (performance.now() - hold.t0) / HOLD_MS);
            draw();
            if (hold.p < 1) requestAnimationFrame(tick);
        })();
    });
    function cancelHold() {
        if (!hold) return;
        clearTimeout(hold.timer); hold = null; draw();
    }
    function finishHold() {
        if (!hold) return;
        var i = hold.i; clearTimeout(hold.timer); hold = null;
        remember(i);
    }
    window.addEventListener('pointerup', cancelHold);
    window.addEventListener('pointercancel', cancelHold);

    // ---------- Remembering ----------
    function dateText(d, t) {
        var p = d.split('-');
        return (+p[2]) + ' ' + MONTHS[+p[1] - 1] + ' ' + p[0] + (t ? ', ' + t : '');
    }
    function remember(i) {
        if (remembered.has(i)) return;
        var rec = records[i];
        remembered.add(i);
        var life = [];
        if (rec.a != null) life.push(rec.a + ' years old');
        if (rec.h) life.push('from ' + rec.h);
        hint.hidden = true;
        person.hidden = false;
        // restart the rise animation
        person.style.animation = 'none'; person.offsetHeight; person.style.animation = '';
        person.querySelector('.lr-name').textContent = rec.n;
        person.querySelector('.lr-life').textContent = life.length ? life.join(' · ') : 'Age not recorded in this archive';
        person.querySelector('.lr-event').textContent = rec.e + ' · ' + dateText(rec.d, rec.t);
        var src = person.querySelector('.lr-source');
        if (rec.src) { src.href = rec.src; src.hidden = false; } else src.hidden = true;
        if (hover === i) showTip(-1);
        setLight();
        if (!reduce.matches) {
            body.classList.add('is-dim');
            setTimeout(function () { body.classList.remove('is-dim'); }, 650);
        }
        sound.toll();
        draw();
        if (remembered.size >= total) setTimeout(end, 2600);
    }
    $('.lr-next').addEventListener('click', function () {
        for (var i = 0; i < total; i++) if (!remembered.has(i)) { remember(i); return; }
    });

    // ---------- Opening and ending ----------
    function enter() {
        body.classList.remove('is-intro', 'is-end');
        body.classList.add('is-room');
        $('.lr-end').hidden = true;
        layout();
        $('.lr-next').focus();
    }
    function end() {
        body.classList.remove('is-room');
        body.classList.add('is-end');
        var n = remembered.size;
        $('.lr-end-count').textContent = n >= total
            ? total + ' names. The room is dark.'
            : 'You remembered ' + n + ' of ' + total + ' names.';
        $('.lr-end').hidden = false;
        sound.level(n >= total ? 0 : light);
    }
    function again() {
        remembered.clear(); hover = -1;
        hint.hidden = false; person.hidden = true;
        setLight();
        enter();
    }
    $('.lr-enter').addEventListener('click', function () { sound.wake(); enter(); });
    $('.lr-leave').addEventListener('click', end);
    $('.lr-again').addEventListener('click', again);
    window.addEventListener('resize', function () { if (body.classList.contains('is-room')) layout(); });

    // ---------- Sound (off until asked for) ----------
    var sound = (function () {
        var ac = null, hiss = null, on = false;
        function start() {
            if (ac) return;
            var AC = window.AudioContext || window.webkitAudioContext;
            if (!AC) return;
            ac = new AC();
            var len = ac.sampleRate * 2, buf = ac.createBuffer(1, len, ac.sampleRate), data = buf.getChannelData(0);
            for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
            var src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
            var bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1400; bp.Q.value = 0.7;
            hiss = ac.createGain(); hiss.gain.value = 0;
            src.connect(bp); bp.connect(hiss); hiss.connect(ac.destination); src.start();
        }
        function level(l) {
            if (!ac || !hiss) return;
            hiss.gain.setTargetAtTime(on ? 0.018 * l : 0, ac.currentTime, 0.6);
        }
        return {
            wake: function () { if (on) start(); },
            level: level,
            toggle: function () {
                on = !on;
                if (on) { start(); if (ac.state === 'suspended') ac.resume(); }
                level(light);
                return on;
            },
            toll: function () {
                if (!on || !ac) return;
                var t = ac.currentTime;
                [98, 147].forEach(function (f, k) {
                    var o = ac.createOscillator(), g = ac.createGain();
                    o.type = 'sine'; o.frequency.value = f;
                    g.gain.setValueAtTime(0, t);
                    g.gain.linearRampToValueAtTime(k ? 0.03 : 0.07, t + 0.04);
                    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);
                    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 2.7);
                });
            }
        };
    })();
    var soundBtn = $('.lr-sound');
    soundBtn.addEventListener('click', function () {
        var on = sound.toggle();
        soundBtn.setAttribute('aria-pressed', String(on));
        soundBtn.setAttribute('aria-label', on ? 'Sound on' : 'Sound off');
        soundBtn.textContent = on ? 'SOUND · ON' : 'SOUND · OFF';
    });

    setLight();
})();
