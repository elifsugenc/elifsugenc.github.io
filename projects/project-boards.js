// Presentation boards beside each project page.
// Desktop: boards sit in the empty margins left and right of the text and
// follow the reader down the page with a slight lag. Narrow screens: they
// become a small stack of cards in the bottom-left corner that fans open on
// tap. Any board opens large on click.
//
// To fill a page, set before this script:
//   <script>window.PROJECT_BOARDS = [{ src: './assets/board-1.jpg', title: 'Board 01' }, ...];</script>
// Without it, four empty placeholders are shown.
(function () {
    'use strict';
    if (window.__projectBoards) return;
    window.__projectBoards = true;

    var boards = Array.isArray(window.PROJECT_BOARDS) && window.PROJECT_BOARDS.length
        ? window.PROJECT_BOARDS
        : [{}, {}, {}, {}];

    var script = document.currentScript;
    var base = script ? script.src.replace(/[^/]*$/, '') : '../';
    var css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = base + 'project-boards.css?v=20261202-5';
    document.head.appendChild(css);

    function label(i) { return 'BOARD ' + (i < 9 ? '0' : '') + (i + 1); }

    function makeCard(b, i, cls) {
        var clickable = cls === 'pb-card' || cls === 'pb-fan-card';
        var el = document.createElement(clickable ? 'button' : 'div');
        if (clickable) {
            el.type = 'button';
            el.setAttribute('aria-label', (b.title || label(i)) + ', open large');
        }
        el.className = cls + (b.src ? ' has-img' : ' is-empty') + (b.w > b.h ? ' is-landscape' : '');
        if (b.w && b.h && cls !== 'pb-mini') el.style.aspectRatio = b.w + ' / ' + b.h;
        el.dataset.index = i;
        if (b.src) {
            var img = document.createElement('img');
            img.src = b.src;
            img.alt = b.title || label(i);
            img.loading = 'lazy';
            el.appendChild(img);
        } else {
            var ph = document.createElement('span');
            ph.className = 'pb-ph';
            ph.textContent = label(i);
            el.appendChild(ph);
        }
        return el;
    }

    function build() {
        var main = document.querySelector('main');
        if (!main) return;
        // The page's fade-in leaves a transform on <body>, which would pin
        // fixed elements to the page instead of the screen; mount outside it.
        var host = document.documentElement;

        // Desktop rail: every board in the left margin
        var rails = ['left'].map(function (side) {
            var rail = document.createElement('aside');
            rail.className = 'pb-rail pb-rail--' + side;
            rail.setAttribute('aria-label', 'Project boards');
            var inner = document.createElement('div');
            inner.className = 'pb-rail-inner';
            boards.forEach(function (b, i) { inner.appendChild(makeCard(b, i, 'pb-card')); });
            rail.appendChild(inner);
            host.appendChild(rail);
            return { el: rail, inner: inner, y: 0 };
        });

        // Mobile stack
        var stack = document.createElement('div');
        stack.className = 'pb-stack';
        var deck = document.createElement('button');
        deck.type = 'button';
        deck.className = 'pb-deck';
        deck.setAttribute('aria-expanded', 'false');
        deck.setAttribute('aria-label', 'Show project boards');
        boards.slice(0, 4).forEach(function (b, i) {
            var c = makeCard(b, i, 'pb-mini');
            c.tabIndex = -1;
            c.style.setProperty('--i', i);
            deck.appendChild(c);
        });
        var count = document.createElement('span');
        count.className = 'pb-count';
        count.textContent = boards.length;
        deck.appendChild(count);
        var fan = document.createElement('div');
        fan.className = 'pb-fan';
        boards.forEach(function (b, i) { fan.appendChild(makeCard(b, i, 'pb-fan-card')); });
        stack.appendChild(fan);
        stack.appendChild(deck);
        host.appendChild(stack);

        function setOpen(open) {
            stack.classList.toggle('is-open', open);
            deck.setAttribute('aria-expanded', String(open));
        }
        deck.addEventListener('click', function () { setOpen(!stack.classList.contains('is-open')); });
        document.addEventListener('click', function (e) {
            if (!stack.contains(e.target)) setOpen(false);
        });

        // Lightbox
        var box = document.createElement('div');
        box.className = 'pb-lightbox';
        box.setAttribute('role', 'dialog');
        box.setAttribute('aria-modal', 'true');
        box.innerHTML = '<button type="button" class="pb-close" aria-label="Close">&times;</button><div class="pb-lightbox-body"></div>';
        host.appendChild(box);
        var body = box.querySelector('.pb-lightbox-body');
        var lastFocus = null;

        function openBoard(i) {
            var b = boards[i] || {};
            body.innerHTML = '';
            body.appendChild(makeCard(b, i, 'pb-large'));
            lastFocus = document.activeElement;
            box.classList.add('is-open');
            document.documentElement.classList.add('pb-locked');
            box.querySelector('.pb-close').focus();
        }
        function closeBoard() {
            box.classList.remove('is-open');
            document.documentElement.classList.remove('pb-locked');
            if (lastFocus && lastFocus.focus) lastFocus.focus();
        }
        box.addEventListener('click', function (e) {
            if (e.target === box || e.target.closest('.pb-close')) closeBoard();
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') { if (box.classList.contains('is-open')) closeBoard(); else setOpen(false); }
        });
        document.addEventListener('click', function (e) {
            var c = e.target.closest('.pb-card, .pb-fan-card');
            if (c) { setOpen(false); openBoard(+c.dataset.index); }
        });

        // Fit the rails into the margins beside the main column
        var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
        var mode = '';
        function layout() {
            var r = main.getBoundingClientRect();
            var vw = document.documentElement.clientWidth;
            var gutter = Math.min(r.left, vw - r.right);
            var next = Math.min(230, gutter - 56) >= 150 ? 'rails' : 'stack';
            if (next !== mode) {
                mode = next;
                document.documentElement.setAttribute('data-pb-mode', mode);
            }
            if (mode === 'rails') fitRail(rails[0], r.left);
        }

        // Pick one or two columns, whichever gives the larger boards
        var GAP = 18;
        function fitRail(rail, gutter) {
            var n = boards.length;
            var tall = boards.reduce(function (m, b) { return Math.max(m, b.w && b.h ? b.h / b.w : 1.414); }, 0);
            var availW = Math.min(320, gutter - 40);
            var availH = window.innerHeight - 150;
            var best = { cols: 1, w: 0 };
            [1, 2].forEach(function (cols) {
                var rows = Math.ceil(n / cols);
                var cellW = (availW - (cols - 1) * GAP) / cols;
                var w = Math.min(cellW, ((availH - (rows - 1) * GAP) / rows) / tall);
                if (w > best.w + 4) best = { cols: cols, w: w };
            });
            var w = Math.floor(best.w);
            var total = best.cols * w + (best.cols - 1) * GAP;
            rail.inner.style.gridTemplateColumns = 'repeat(' + best.cols + ', ' + w + 'px)';
            rail.el.style.width = total + 'px';
            rail.el.style.left = Math.round((gutter - total) / 2) + 'px';
        }

        // Follow with a slight lag behind the scroll
        var lastY = window.scrollY, raf = 0;
        function tick() {
            raf = 0;
            var dy = window.scrollY - lastY;
            lastY = window.scrollY;
            var moving = false;
            rails.forEach(function (rail, s) {
                var target = reduce.matches ? 0 : Math.max(-40, Math.min(40, -dy * (s ? 1.6 : 1.2)));
                rail.y += (target - rail.y) * 0.12;
                if (Math.abs(rail.y) > 0.1) moving = true; else rail.y = 0;
                rail.inner.style.transform = 'translate3d(0,' + rail.y.toFixed(2) + 'px,0)';
            });
            if (moving) raf = requestAnimationFrame(tick);
        }
        window.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(tick); }, { passive: true });
        window.addEventListener('resize', layout);
        layout();
        // Fonts and images can shift the column a little after load
        window.addEventListener('load', layout);
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
    else build();
})();
