// What Light Costs — The Skylight.
// Daylight falls through a glass skylight onto the floor. Time runs from 1983
// to today; for every life lost in Türkiye's major mine disasters a hardhat
// hangs under the skylight and closes one pane, so the room darkens as the
// losses grow. Named people come from the Emek Museum archive (records.js);
// for disasters whose names are not yet in the archive, the catalogue's count
// is used and the hardhat stays unnamed.
(function () {
    'use strict';
    var named = window.EMEK_RECORDS || [];
    var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    var CATALOGUE = 'What Light Costs catalogue, p. 22';
    // Disasters with counts only (What Light Costs, p. 22): years, no names.
    var UNNAMED = [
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

    // ---------- One list of losses, oldest first ----------
    var losses = named.map(function (r) {
        var p = r.d.split('-');
        return { name: r.n, event: r.e, when: +p[0] + (+p[1] - 1) / 12 + (+p[2] - 1) / 365, date: r.d, time: r.t, age: r.a, home: r.h, src: r.src };
    });
    UNNAMED.forEach(function (u) {
        for (var k = 0; k < u[2]; k++) losses.push({ name: null, event: u[0], when: u[1] + 0.5, year: u[1] });
    });
    losses.sort(function (a, b) { return a.when - b.when; });
    var total = losses.length;

    // Disasters on the timeline
    var events = [];
    losses.forEach(function (l, i) {
        var e = events[events.length - 1];
        if (!e || e.event !== l.event) { e = { event: l.event, when: l.when, first: i, n: 0, date: l.date, year: l.year }; events.push(e); }
        e.n++;
    });
    var T0 = 1983, T1 = 2027;

    var $ = function (s) { return document.querySelector(s); };
    var body = document.body;
    var canvas = $('.sk-scene');
    var ctx = canvas.getContext('2d');
    var tip = $('.lr-tip');
    var slider = $('.sk-slider');
    var playBtn = $('.sk-play');
    var eventLine = $('.sk-event');
    var person = $('.lr-person');
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

    // ---------- Skylight panes: each loss closes one, scattered ----------
    var COLS = 0, ROWS = 0, cellOf = [], lossAt = {};
    function shuffled(n) {
        var a = [], s = 1864; // the year the Kuzguncuk gasworks first lit Beylerbeyi
        for (var i = 0; i < n; i++) a.push(i);
        for (var j = n - 1; j > 0; j--) { s = (s * 9301 + 49297) % 233280; var k = Math.floor(s / 233280 * (j + 1)); var tmp = a[j]; a[j] = a[k]; a[k] = tmp; }
        return a;
    }

    // ---------- State ----------
    var t = T0, shown = 0, playing = false, last = 0, raf = 0, timer = 0, hover = -1, geo = null;
    function lightLeft() { return 1 - 0.94 * (shown / total); }

    // ---------- Geometry ----------
    function layout() {
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        var W = window.innerWidth, H = window.innerHeight;
        canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        var maxW = Math.min(W * 0.88, 1180);
        COLS = Math.max(24, Math.min(46, Math.round(maxW / 26)));
        ROWS = Math.ceil(total / COLS);
        var cell = Math.min(maxW / COLS, (H * 0.34) / ROWS);
        var skyW = cell * COLS, skyH = cell * ROWS;
        var floorW = Math.min(W * 0.96, skyW * 1.4), floorH = Math.min(H * 0.15, skyH * 0.5);
        geo = { W: W, H: H, cell: cell, sx: (W - skyW) / 2, sy: Math.max(64, H * 0.08), skyW: skyW, skyH: skyH,
            fx: (W - floorW) / 2, fy: H * 0.66, fw: floorW, fh: floorH };
        if (cellOf.length !== total || cellOf.cols !== COLS) {
            cellOf = shuffled(COLS * ROWS).slice(0, total);
            cellOf.cols = COLS;
            lossAt = {};
            cellOf.forEach(function (k, i) { lossAt[k] = i; });
        }
        draw();
    }

    // ---------- Drawing ----------
    function hardhat(x, y, s, hot) {
        var r = s * 0.34;
        ctx.beginPath();
        ctx.arc(x, y, r, Math.PI, 0);
        ctx.lineTo(x + r * 1.3, y);
        ctx.lineTo(x + r * 1.3, y + r * 0.22);
        ctx.lineTo(x - r * 1.3, y + r * 0.22);
        ctx.closePath();
        ctx.fillStyle = hot ? '#f6e7c8' : '#3a322b';
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(x, y - r); ctx.lineTo(x, y);
        ctx.strokeStyle = hot ? '#c2502f' : 'rgba(194, 80, 47, 0.6)';
        ctx.lineWidth = Math.max(1, s * 0.06);
        ctx.stroke();
    }
    function draw() {
        if (!geo) return;
        var g = geo, L = lightLeft(), c = g.cell, k, col, row, x, y;
        ctx.clearRect(0, 0, g.W, g.H);
        var wall = ctx.createLinearGradient(0, 0, 0, g.H);
        wall.addColorStop(0, 'rgba(46, 38, 30,' + (0.2 + 0.6 * L).toFixed(3) + ')');
        wall.addColorStop(1, 'rgba(13, 12, 11, 1)');
        ctx.fillStyle = wall; ctx.fillRect(0, 0, g.W, g.H);

        var closed = new Uint8Array(COLS * ROWS);
        for (var i = 0; i < shown; i++) closed[cellOf[i]] = 1;

        // Light: a faint shaft per open pane and its patch on the floor
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        var fw = g.fw / COLS, fh = g.fh / ROWS;
        for (k = 0; k < total; k++) {
            if (closed[k]) continue;
            col = k % COLS; row = Math.floor(k / COLS);
            var gx = g.sx + col * c, gy = g.sy + row * c;
            var fx = g.fx + col * fw, fy = g.fy + row * fh;
            ctx.beginPath();
            ctx.moveTo(gx, gy + c); ctx.lineTo(gx + c, gy + c);
            ctx.lineTo(fx + fw, fy); ctx.lineTo(fx, fy);
            ctx.closePath();
            ctx.fillStyle = 'rgba(246, 231, 200, 0.011)';
            ctx.fill();
            ctx.fillStyle = 'rgba(246, 231, 200, 0.2)';
            ctx.fillRect(fx + 0.5, fy + 0.5, fw - 1, fh - 1);
        }
        ctx.restore();

        // Skylight glass and frame
        for (k = 0; k < COLS * ROWS; k++) {
            col = k % COLS; row = Math.floor(k / COLS);
            x = g.sx + col * c; y = g.sy + row * c;
            ctx.fillStyle = k >= total ? '#15130f' : closed[k] ? '#120f0d' : 'rgba(246, 231, 200, 0.86)';
            ctx.fillRect(x, y, c, c);
        }
        ctx.strokeStyle = 'rgba(13, 12, 11, 0.95)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (col = 0; col <= COLS; col++) { ctx.moveTo(g.sx + col * c, g.sy); ctx.lineTo(g.sx + col * c, g.sy + g.skyH); }
        for (row = 0; row <= ROWS; row++) { ctx.moveTo(g.sx, g.sy + row * c); ctx.lineTo(g.sx + g.skyW, g.sy + row * c); }
        ctx.stroke();

        // Hardhats hanging in the closed panes
        for (i = 0; i < shown; i++) {
            k = cellOf[i]; col = k % COLS; row = Math.floor(k / COLS);
            hardhat(g.sx + col * c + c / 2, g.sy + row * c + c * 0.62, c, i === hover);
        }
    }

    // ---------- Time ----------
    function countAt(time) {
        var n = 0;
        while (n < total && losses[n].when <= time) n++;
        return n;
    }
    function dateText(d, tm) {
        var p = d.split('-');
        return (+p[2]) + ' ' + MONTHS[+p[1] - 1] + ' ' + p[0] + (tm ? ', ' + tm : '');
    }
    function eventOf(i) {
        var e = null;
        for (var j = 0; j < events.length; j++) if (events[j].first <= i) e = events[j];
        return e;
    }
    function announce(i) {
        var e = eventOf(i);
        if (!e) { eventLine.textContent = ''; return; }
        eventLine.textContent = (e.date ? dateText(e.date) : e.year) + ' · ' + e.event + ' · ' + e.n + (e.n === 1 ? ' life' : ' lives');
    }
    function updateChrome() {
        var pct = lightLeft() * 100;
        $('.sk-year').textContent = Math.min(2026, Math.floor(t));
        $('.sk-lost').textContent = shown;
        $('.sk-pct').textContent = pct >= 99.95 ? '100' : pct.toFixed(1);
        slider.value = Math.round((t - T0) / (T1 - T0) * 1000);
        sound.level(lightLeft());
    }
    function setTime(time) {
        t = Math.max(T0, Math.min(T1, time));
        shown = countAt(t);
        announce(shown - 1);
        updateChrome();
        draw();
    }
    // Years pass quickly; at a disaster, time waits while its hardhats are hung
    function step(now) {
        raf = 0;
        if (!playing) return;
        var dt = Math.min(0.12, Math.max(0, (now - last) / 1000)); last = now;
        var target = countAt(t);
        if (shown < target) {
            var e = eventOf(shown);
            if (e && e.first === shown) { announce(shown); sound.toll(); }
            shown = Math.min(target, shown + Math.max(1, Math.round(e ? e.n / 70 : 1)));
        } else {
            t += dt * 1.5;
            if (t >= T1) { t = T1; updateChrome(); draw(); pause(); setTimeout(end, 1800); return; }
        }
        updateChrome();
        draw();
        schedule();
    }
    // Frames where available; a timer keeps it going where frames are throttled
    function schedule() {
        if (!playing) return;
        raf = requestAnimationFrame(step);
        clearTimeout(timer);
        timer = setTimeout(function () {
            if (playing && raf) { cancelAnimationFrame(raf); raf = 0; step(performance.now()); }
        }, 100);
    }
    function play() {
        if (t >= T1) setTime(T0);
        playing = true; last = performance.now();
        playBtn.textContent = '❚❚'; playBtn.setAttribute('aria-label', 'Pause');
        schedule();
    }
    function pause() {
        playing = false; cancelAnimationFrame(raf); raf = 0; clearTimeout(timer);
        playBtn.textContent = '▶'; playBtn.setAttribute('aria-label', 'Play');
    }
    playBtn.addEventListener('click', function () { if (playing) pause(); else play(); });
    slider.addEventListener('input', function () {
        pause();
        setTime(T0 + (+slider.value / 1000) * (T1 - T0));
    });

    // Year marks under the slider, one per disaster year
    (function () {
        var box = $('.sk-ticks'), seen = {};
        events.forEach(function (e) {
            var yr = Math.floor(e.when);
            if (seen[yr]) return; seen[yr] = 1;
            var s = document.createElement('span');
            s.style.left = ((e.when - T0) / (T1 - T0) * 100) + '%';
            s.textContent = "'" + String(yr).slice(2);
            box.appendChild(s);
        });
    })();

    // ---------- Reading a hardhat ----------
    function pick(e) {
        if (!geo) return -1;
        var g = geo, x = e.clientX - g.sx, y = e.clientY - g.sy;
        if (x < 0 || y < 0 || x >= g.skyW || y >= g.skyH) return -1;
        var i = lossAt[Math.floor(y / g.cell) * COLS + Math.floor(x / g.cell)];
        return i !== undefined && i < shown ? i : -1;
    }
    canvas.addEventListener('pointermove', function (e) {
        var i = pick(e);
        canvas.classList.toggle('is-pointing', i >= 0);
        if (i !== hover) { hover = i; draw(); }
        if (i < 0) { tip.classList.remove('is-on'); return; }
        tip.textContent = losses[i].name || 'name not yet in the archive';
        tip.style.left = e.clientX + 'px'; tip.style.top = e.clientY + 'px';
        tip.classList.add('is-on');
    });
    canvas.addEventListener('pointerleave', function () { hover = -1; tip.classList.remove('is-on'); draw(); });
    canvas.addEventListener('click', function (e) {
        var i = pick(e);
        if (i < 0) return;
        var l = losses[i], life = [];
        if (l.age != null) life.push(l.age + ' years old');
        if (l.home) life.push('from ' + l.home);
        person.hidden = false;
        person.style.animation = 'none'; void person.offsetHeight; person.style.animation = '';
        person.querySelector('.lr-name').textContent = l.name || 'Name not yet in the archive';
        person.querySelector('.lr-life').textContent = l.name
            ? (life.length ? life.join(' · ') : 'Age not recorded in this archive')
            : 'One of ' + eventOf(i).n + ' lives counted in the catalogue';
        person.querySelector('.lr-event').textContent = l.event + ' · ' + (l.date ? dateText(l.date, l.time) : l.year);
        var src = person.querySelector('.lr-source');
        if (l.src) { src.href = l.src; src.textContent = 'name source ↗'; }
        else { src.removeAttribute('href'); src.textContent = 'count: ' + CATALOGUE; }
    });

    // ---------- Opening and ending ----------
    function begin() {
        body.classList.remove('is-intro', 'is-end');
        body.classList.add('is-room');
        $('.lr-end').hidden = true;
        person.hidden = true;
        layout();
        setTime(T0);
        if (reduce.matches) setTime(T1); else play();
        playBtn.focus();
    }
    function end() {
        if (playing) return;
        body.classList.remove('is-room');
        body.classList.add('is-end');
        $('.lr-end-count').textContent = total + ' hardhats under the skylight · daylight ' + (lightLeft() * 100).toFixed(1) + '%';
        $('.lr-end').hidden = false;
    }
    $('.lr-enter').addEventListener('click', begin);
    $('.lr-again').addEventListener('click', begin);
    window.addEventListener('resize', function () { if (!body.classList.contains('is-intro')) layout(); });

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
        var api = {
            level: function (l) { if (ac && hiss) hiss.gain.setTargetAtTime(on ? 0.018 * l : 0, ac.currentTime, 0.6); },
            toggle: function () {
                on = !on;
                if (on) { start(); if (ac && ac.state === 'suspended') ac.resume(); }
                api.level(lightLeft());
                return on;
            },
            toll: function () {
                if (!on || !ac) return;
                var t0 = ac.currentTime;
                [98, 147].forEach(function (f, k) {
                    var o = ac.createOscillator(), gn = ac.createGain();
                    o.type = 'sine'; o.frequency.value = f;
                    gn.gain.setValueAtTime(0, t0);
                    gn.gain.linearRampToValueAtTime(k ? 0.03 : 0.07, t0 + 0.04);
                    gn.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.6);
                    o.connect(gn); gn.connect(ac.destination); o.start(t0); o.stop(t0 + 2.7);
                });
            }
        };
        return api;
    })();
    var soundBtn = $('.lr-sound');
    soundBtn.addEventListener('click', function () {
        var on = sound.toggle();
        soundBtn.setAttribute('aria-pressed', String(on));
        soundBtn.setAttribute('aria-label', on ? 'Sound on' : 'Sound off');
        soundBtn.textContent = on ? 'SOUND · ON' : 'SOUND · OFF';
    });

    layout();
    updateChrome();
})();
