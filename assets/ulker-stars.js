/* ==========================================================================
   ÜLKER BACKGROUND STARS
   Very faint grey points behind the selected cluster. They shimmer slowly and
   grow a little brighter the closer the pointer comes, inside a fixed radius.
   Purely decorative: it sits behind everything and never takes a click.
   ========================================================================== */
(function () {
    'use strict';

    const SETTINGS = {
        density: 2300,          // one star per this many square pixels
        radius: 180,            // reach of the pointer, in pixels
        faintest: 0.14,         // resting opacity range
        brightest: 0.38,
        glow: 0.60,             // opacity added to a star right under the pointer
        color: '104, 114, 134'  // cool grey
    };

    function init() {
        const stage = document.getElementById('ulker-matrix-stage');
        if (!stage || document.getElementById('ulker-stars')) return;

        const canvas = document.createElement('canvas');
        canvas.id = 'ulker-stars';
        canvas.setAttribute('aria-hidden', 'true');
        canvas.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;z-index:0;pointer-events:none;';
        stage.insertBefore(canvas, stage.firstChild);
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const pointer = { x: -9999, y: -9999, inside: false, strength: 0 };
        let stars = [];
        let width = 0;
        let height = 0;
        let frame = 0;
        let last = 0;
        let onScreen = true;

        function random(i, salt) {              // the same sky on every visit
            const v = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
            return v - Math.floor(v);
        }

        function resize() {
            const w = stage.clientWidth;
            const h = stage.clientHeight;
            if (!w || !h) return;
            const ratio = Math.min(window.devicePixelRatio || 1, 2);
            width = w;
            height = h;
            canvas.width = Math.round(w * ratio);
            canvas.height = Math.round(h * ratio);
            ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

            // a loose grid with a random offset keeps the points scattered but even
            const cell = Math.sqrt(SETTINGS.density);
            const columns = Math.ceil(w / cell);
            const rows = Math.ceil(h / cell);
            stars = [];
            for (let r = 0; r < rows; r++) {
                for (let c = 0; c < columns; c++) {
                    const i = r * 4099 + c;
                    const spark = random(i, 5) > 0.955;
                    stars.push({
                        x: (c + random(i, 1)) * cell,
                        y: (r + random(i, 2)) * cell,
                        size: spark ? 1.3 + random(i, 3) * 0.5 : 0.65 + random(i, 3) * 0.65,
                        alpha: SETTINGS.faintest + random(i, 4) * (SETTINGS.brightest - SETTINGS.faintest),
                        speed: 0.35 + random(i, 6) * 0.9,
                        phase: random(i, 7) * Math.PI * 2,
                        spark: spark
                    });
                }
            }
            draw(performance.now());
        }

        function draw(now) {
            ctx.clearRect(0, 0, width, height);
            const reach = SETTINGS.radius;
            for (let i = 0; i < stars.length; i++) {
                const s = stars[i];
                const shimmer = calm ? 1 : 0.72 + 0.28 * Math.sin(now / 1000 * s.speed + s.phase);
                let near = 0;
                if (pointer.strength > 0.01) {
                    const dx = s.x - pointer.x;
                    const dy = s.y - pointer.y;
                    const d2 = dx * dx + dy * dy;
                    if (d2 < reach * reach) {
                        const closeness = 1 - Math.sqrt(d2) / reach;
                        near = closeness * closeness * (3 - 2 * closeness) * pointer.strength;
                    }
                }
                const alpha = Math.min(0.85, s.alpha * shimmer + near * SETTINGS.glow);
                const size = s.size * (1 + near * 0.55);

                ctx.fillStyle = 'rgba(' + SETTINGS.color + ',' + alpha.toFixed(3) + ')';
                ctx.beginPath();
                ctx.arc(s.x, s.y, size, 0, Math.PI * 2);
                ctx.fill();

                if (s.spark) {                  // a few of them carry a hair-thin glint
                    const arm = size * (2.6 + near * 1.8);
                    ctx.fillStyle = 'rgba(' + SETTINGS.color + ',' + (alpha * 0.55).toFixed(3) + ')';
                    ctx.fillRect(s.x - arm, s.y - 0.3, arm * 2, 0.6);
                    ctx.fillRect(s.x - 0.3, s.y - arm, 0.6, arm * 2);
                }
            }
        }

        function visible() {
            return onScreen && !document.hidden && stage.offsetParent !== null;
        }

        function tick(now) {
            frame = 0;
            if (!visible()) return;
            const target = pointer.inside ? 1 : 0;
            if (now - last >= 32) {             // about thirty frames a second is plenty
                last = now;
                pointer.strength += (target - pointer.strength) * (calm ? 1 : 0.16);
                draw(now);
            }
            if (!calm || Math.abs(target - pointer.strength) > 0.01) schedule();
        }

        function schedule() {
            if (!frame) frame = requestAnimationFrame(tick);
        }

        function follow(event) {
            const box = canvas.getBoundingClientRect();
            if (!box.width) return;
            pointer.x = event.clientX - box.left;
            pointer.y = event.clientY - box.top;
            pointer.inside = true;
            if (calm) { pointer.strength = 1; draw(performance.now()); }
            schedule();
        }

        function release() {
            pointer.inside = false;
            if (calm) { pointer.strength = 0; draw(performance.now()); }
            schedule();
        }

        window.addEventListener('pointermove', follow, { passive: true });
        window.addEventListener('pointerdown', follow, { passive: true });
        window.addEventListener('pointerup', e => { if (e.pointerType === 'touch') release(); }, { passive: true });
        window.addEventListener('pointercancel', release, { passive: true });
        document.documentElement.addEventListener('pointerleave', release);
        window.addEventListener('blur', release);
        document.addEventListener('visibilitychange', schedule);

        if (window.IntersectionObserver) {
            new IntersectionObserver(entries => {
                onScreen = entries[entries.length - 1].isIntersecting;
                schedule();
            }).observe(stage);
        }
        if (window.ResizeObserver) {
            new ResizeObserver(() => { resize(); schedule(); }).observe(stage);
        } else {
            window.addEventListener('resize', resize);
        }
        resize();
        schedule();
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
