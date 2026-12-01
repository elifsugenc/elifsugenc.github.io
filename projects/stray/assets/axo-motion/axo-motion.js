// Scroll-driven exploded axonometric for STRAY.
// The +3.00 and +6.00 floors start stacked on the ground floor and lift
// into the exploded position as the reader scrolls; the dashed guide lines
// grow with them and the matching component on the left panel lights up.
// Hovering (or tapping) a component on the left panel keeps that system in
// colour on the main drawing and greys out the rest.
(function () {
    var root = document.querySelector('[data-axo-motion]');
    if (!root) return;

    var IMG_H = 2923;
    var track = root.querySelector('.axo-track');
    var stage = root.querySelector('.axo-stage');
    var sticky = root.querySelector('.axo-sticky');
    var top = root.querySelector('.axo-layer--top');
    var mid = root.querySelector('.axo-layer--mid');
    var lines = root.querySelectorAll('.axo-lines line');
    var dims = root.querySelectorAll('.axo-dim');
    var picks = root.querySelectorAll('.axo-pick');
    var focus = null;
    var lastT = 0;
    var lastPointer = 'mouse';

    // Offsets (image px) that put each floor just above the one below it.
    var TOP_OFFSET = 1492;
    var MID_OFFSET = 796;
    // Panel components in order of appearance: present structure, other
    // elements, metal parts, ramp system.
    var PANEL_STEPS = [0, 0.3, 0.6, 0.85];

    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

    function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
    function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

    function render(t) {
        var scale = stage.clientHeight / IMG_H;
        var oT = TOP_OFFSET * (1 - t);
        var oM = MID_OFFSET * (1 - t);
        top.style.transform = 'translate3d(0,' + (oT * scale).toFixed(2) + 'px,0)';
        mid.style.transform = 'translate3d(0,' + (oM * scale).toFixed(2) + 'px,0)';
        for (var i = 0; i < lines.length; i++) {
            var y = parseFloat(lines[i].getAttribute('data-y1')) + oT;
            lines[i].setAttribute('y1', y.toFixed(1));
        }
        root.style.setProperty('--axo-lines', (0.15 + 0.85 * t).toFixed(3));
        lastT = t;
        paintPanel();
    }

    function paintPanel() {
        var active = 0;
        for (var k = 0; k < PANEL_STEPS.length; k++) if (lastT >= PANEL_STEPS[k]) active = k;
        for (var d = 0; d < dims.length; d++) {
            var lit = focus
                ? dims[d].getAttribute('data-sys') === focus
                : lastT >= 0.98 || +dims[d].getAttribute('data-step') === active;
            dims[d].classList.toggle('is-lit', lit);
        }
    }

    function setFocus(sys) {
        focus = sys;
        if (sys) root.setAttribute('data-focus', sys);
        else root.removeAttribute('data-focus');
        for (var i = 0; i < picks.length; i++) {
            picks[i].setAttribute('aria-pressed', picks[i].getAttribute('data-sys') === sys ? 'true' : 'false');
        }
        paintPanel();
    }

    Array.prototype.forEach.call(picks, function (btn) {
        var sys = btn.getAttribute('data-sys');
        btn.setAttribute('aria-pressed', 'false');
        btn.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') setFocus(sys); });
        btn.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'touch') setFocus(null); });
        btn.addEventListener('pointerdown', function (e) { lastPointer = e.pointerType; });
        btn.addEventListener('keydown', function () { lastPointer = 'keyboard'; });
        // keyboard focus highlights; a tap toggles
        btn.addEventListener('focus', function () { if (lastPointer === 'keyboard') setFocus(sys); });
        btn.addEventListener('blur', function () { setFocus(null); });
        btn.addEventListener('click', function () {
            if (lastPointer === 'touch') setFocus(focus === sys ? null : sys);
        });
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Tab') lastPointer = 'keyboard'; });

    var ticking = false;
    function update() {
        ticking = false;
        if (reduce.matches) { render(1); return; }
        // Both rects are in on-screen pixels, so this holds when the page is zoomed.
        var rect = track.getBoundingClientRect();
        var zoom = track.offsetHeight ? rect.height / track.offsetHeight : 1;
        var stickTop = (parseFloat(getComputedStyle(sticky).top) || 0) * zoom;
        var span = rect.height - sticky.getBoundingClientRect().height - stickTop;
        var p = span > 0 ? clamp(-rect.top / span) : 1;
        // Hold the stacked state briefly, then explode.
        render(ease(clamp((p - 0.1) / 0.75)));
    }
    function request() {
        if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }

    root.classList.add('is-ready');
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    if (reduce.addEventListener) reduce.addEventListener('change', request);
    update();
})();
