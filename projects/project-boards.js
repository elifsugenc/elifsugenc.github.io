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
    css.href = base + 'project-boards.css?v=20261202-2';
    document.head.appendChild(css);

    function label(i) { return 'BOARD ' + (i < 9 ? '0' : '') + (i + 1); }

    function makeCard(b, i, cls) {
        var clickable = cls === 'pb-card' || cls === 'pb-fan-card';
        var el = document.createElement(clickable ? 'button' : 'div');
        if (clickable) {
            el.type = 'button';
            el.setAttribute('aria-label', (b.title || label(i)) + ', open large');
        }
        el.className = cls + (b.src ? '' : ' is-empty');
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

        // Desktop rails: first half of the boards left, the rest right
        var half = Math.ceil(boards.length / 2);
        var rails = ['left', 'right'].map(function (side, s) {
            var rail = document.createElement('aside');
            rail.className = 'pb-rail pb-rail--' + side;
            rail.setAttribute('aria-label', 'Project boards');
            var inner = document.createElement('div');
            inner.className = 'pb-rail-inner';
            boards.slice(s ? half : 0, s ? boards.length : half).forEach(function (b, k) {
                inner.appendChild(makeCard(b, (s ? half : 0) + k, 'pb-card'));
            });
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
            var w = Math.min(230, gutter - 56);
            var next = w >= 150 ? 'rails' : 'stack';
            if (next !== mode) {
                mode = next;
                document.documentElement.setAttribute('data-pb-mode', mode);
            }
            if (mode === 'rails') {
                rails[0].el.style.width = rails[1].el.style.width = w + 'px';
                rails[0].el.style.left = Math.round((r.left - w) / 2) + 'px';
                rails[1].el.style.left = Math.round(r.right + (vw - r.right - w) / 2) + 'px';
            }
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
