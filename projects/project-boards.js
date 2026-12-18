// her proje sayfasının yanında sunum paftaları.
// masaüstü: paftalar metnin sağında ve solundaki boş kenarlarda duruyor ve
// okuyucuyu biraz gecikmeyle aşağı takip ediyor. dar ekranlar: sol alt köşede
// küçük bir kart destesine dönüşüyor, dokununca yelpaze gibi açılıyor.
// her pafta tıklayınca büyük açılıyor.
//
// bir sayfayı doldurmak için bu script'ten önce yaz:
//   <script>window.PROJECT_BOARDS = [{ src: './assets/board-1.jpg', full: './assets/board-1-full.jpg',
//       title: 'Board 01', w: 2000, h: 1125 }, ...];</script>
// src metnin yanındaki küçük önizleme; srcset (isteğe bağlı) net 1x/2x
// önizlemeler veriyor; full (isteğe bağlı) zoom'lu görüntüleyicide açılan net dosya.
// kitapçık, pages: [url, ...] olan bir pafta; src kapak oluyor ve kitap gibi
// açılıyor (geniş ekranda çift sayfa, telefonda tek sayfa).
// heading (isteğe bağlı) kartın üstünde duran küçük başlık.
// href (isteğe bağlı) olan kart büyümüyor, o sayfayı açıyor.
// sayfanın içindeki bir pafta da aynı zoom'lu görüntüleyicide açılabiliyor:
//   <img data-board src="önizleme.jpg" data-full="net.jpg" width height alt>
// hiç pafta yoksa hiçbir şey gösterilmiyor.
(function () {
    'use strict';
    if (window.__projectBoards) return;
    window.__projectBoards = true;

    var boards = Array.isArray(window.PROJECT_BOARDS)
        ? window.PROJECT_BOARDS.filter(function (b) { return b && b.src; })
        : [];
    var inline = [].slice.call(document.querySelectorAll('img[data-board]'));
    if (!boards.length && !inline.length) return;

    var script = document.currentScript;
    var base = script ? script.src.replace(/[^/]*$/, '') : '../';
    var css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = base + 'project-boards.css?v=20261218-link';
    document.head.appendChild(css);

    function label(i) { return 'BOARD ' + (i < 9 ? '0' : '') + (i + 1); }

    function makeCard(b, i, cls) {
        var clickable = cls === 'pb-card' || cls === 'pb-fan-card';
        var link = clickable && b.href;
        var el = document.createElement(link ? 'a' : clickable ? 'button' : 'div');
        if (link) {
            el.href = b.href;
            el.setAttribute('aria-label', (b.title || label(i)) + ', open page');
        } else if (clickable) {
            el.type = 'button';
            el.setAttribute('aria-label', (b.title || label(i)) + ', open large');
        }
        el.className = cls + (b.src ? ' has-img' : ' is-empty') + (b.w > b.h ? ' is-landscape' : '') + (b.pages ? ' is-book' : '') + (link ? ' is-link' : '');
        if (b.w && b.h && cls !== 'pb-mini') el.style.aspectRatio = b.w + ' / ' + b.h;
        el.dataset.index = i;
        if (b.src) {
            var img = document.createElement('img');
            img.src = b.src;
            // küçük önizlemeler: ekrana göre seçilen net 1x/2x dosyalar
            if (b.srcset && cls !== 'pb-large') {
                img.srcset = b.srcset;
                img.sizes = '320px';
            }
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

    // heading'i olan kartın üstüne küçük bir başlık
    function withHeading(b, card, cls) {
        if (!b.heading) return card;
        var item = document.createElement('div');
        item.className = cls;
        var h = document.createElement('p');
        h.className = 'pb-heading';
        h.textContent = b.heading;
        item.appendChild(h);
        item.appendChild(card);
        return item;
    }

    function build() {
        var main = document.querySelector('main');
        if (!main) return;
        // sayfanın fade-in'i <body>'de bir transform bırakıyor, bu da fixed elemanları
        // ekrana değil sayfaya sabitliyor; o yüzden dışarıya ekle.
        var host = document.documentElement;

        // masaüstü rayı: her pafta sol kenarda
        var rails = ['left'].map(function (side) {
            var rail = document.createElement('aside');
            rail.className = 'pb-rail pb-rail--' + side;
            rail.setAttribute('aria-label', 'Project boards');
            var inner = document.createElement('div');
            inner.className = 'pb-rail-inner';
            boards.forEach(function (b, i) { inner.appendChild(withHeading(b, makeCard(b, i, 'pb-card'), 'pb-item')); });
            rail.appendChild(inner);
            host.appendChild(rail);
            return { el: rail, inner: inner, y: 0 };
        });

        // mobil deste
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
        boards.forEach(function (b, i) { fan.appendChild(withHeading(b, makeCard(b, i, 'pb-fan-card'), 'pb-fan-item')); });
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

        // lightbox
        var box = document.createElement('div');
        box.className = 'pb-lightbox';
        box.setAttribute('role', 'dialog');
        box.setAttribute('aria-modal', 'true');
        box.innerHTML = '<button type="button" class="pb-close" aria-label="Close">&times;</button>' +
            '<div class="pb-lightbox-body"></div>' +
            '<div class="pb-zoombar" role="group" aria-label="Zoom">' +
            '<button type="button" data-zoom="out" aria-label="Zoom out">&minus;</button>' +
            '<button type="button" data-zoom="reset" class="pb-zoom-level" aria-label="Fit to screen">100%</button>' +
            '<button type="button" data-zoom="in" aria-label="Zoom in">+</button></div>' +
            '<p class="pb-zoomhint">Scroll or pinch to zoom &middot; drag to move &middot; double-click to zoom in</p>';
        host.appendChild(box);
        var body = box.querySelector('.pb-lightbox-body');
        var lastFocus = null;

        // lightbox içinde zoom ve kaydırma
        var zoomBar = box.querySelector('.pb-zoombar');
        var zoomLevel = box.querySelector('.pb-zoom-level');
        var MAX = 6;
        var z = { img: null, board: null, s: 1, x: 0, y: 0, cx: 0, cy: 0, w: 0, h: 0 };
        var pointers = {};
        var drag = null;
        var moved = false;

        function applyZoom(animate) {
            if (!z.img) return;
            if (!z.w || !z.h) measure();
            // paftanın tamamen görüş dışına sürüklenmesini engelle
            var limX = Math.max(0, (z.w * z.s - window.innerWidth) / 2 + 60);
            var limY = Math.max(0, (z.h * z.s - window.innerHeight) / 2 + 60);
            if (z.s <= 1) { z.x = 0; z.y = 0; }
            z.x = Math.max(-limX, Math.min(limX, z.x));
            z.y = Math.max(-limY, Math.min(limY, z.y));
            // transform: scale() yerine görsel kutusunu direkt boyutlandır, böylece tarayıcı
            // her zoom seviyesinde tam çözünürlüklü kaynaktan yeniden çiziyor.
            // !important: ortak proje teması görsellerde transform/transition'ları sıfırlıyor.
            z.img.style.setProperty('transition', animate ? 'width 0.22s ease, height 0.22s ease, transform 0.22s ease' : 'none', 'important');
            z.img.style.setProperty('max-width', 'none', 'important');
            z.img.style.setProperty('max-height', 'none', 'important');
            z.img.style.setProperty('width', (z.w * z.s).toFixed(2) + 'px', 'important');
            z.img.style.setProperty('height', (z.h * z.s).toFixed(2) + 'px', 'important');
            z.img.style.setProperty('transform', 'translate3d(' + z.x.toFixed(2) + 'px,' + z.y.toFixed(2) + 'px,0)', 'important');
            box.classList.toggle('is-zoomed', z.s > 1.01);
            zoomLevel.textContent = Math.round(z.s * 100) + '%';
        }
        // ns ölçeğine zoom yap, ekrandaki (px, py) noktası yerinde kalsın
        function zoomAt(ns, px, py, animate) {
            ns = Math.max(1, Math.min(MAX, ns));
            var dx = px - z.cx, dy = py - z.cy;
            z.x = dx - (dx - z.x) * (ns / z.s);
            z.y = dy - (dy - z.y) * (ns / z.s);
            z.s = ns;
            applyZoom(animate);
        }
        // pafta görselinin sığdırılmış 1x boyutu ve ekran merkezi
        function measure() {
            if (!z.img) return;
            var maxW = window.innerWidth * 0.92;
            var maxH = window.innerHeight * 0.90;
            var nw = (z.board && z.board.w) || z.img.naturalWidth || 0;
            var nh = (z.board && z.board.h) || z.img.naturalHeight || 0;
            if (nw && nh) {
                var fit = Math.min(maxW / nw, maxH / nh);
                z.w = nw * fit;
                z.h = nh * fit;
            } else {
                var r = z.img.getBoundingClientRect();
                z.w = r.width / (z.s || 1);
                z.h = r.height / (z.s || 1);
            }
            z.cx = window.innerWidth / 2;
            z.cy = window.innerHeight / 2;
        }
        function resetZoom(animate) { z.s = 1; z.x = 0; z.y = 0; applyZoom(animate); }
        function zoomStep(f) {
            measure();
            zoomAt(z.s * f, window.innerWidth / 2, window.innerHeight / 2, true);
        }

        zoomBar.addEventListener('click', function (e) {
            var btn = e.target.closest('[data-zoom]');
            if (!btn || !z.img) return;
            var k = btn.dataset.zoom;
            if (k === 'reset') resetZoom(true);
            else zoomStep(k === 'in' ? 1.5 : 1 / 1.5);
        });
        body.addEventListener('wheel', function (e) {
            if (!z.img) return;
            e.preventDefault();
            measure();
            zoomAt(z.s * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0018)), e.clientX, e.clientY, false);
        }, { passive: false });
        body.addEventListener('dblclick', function (e) {
            if (!z.img) return;
            measure();
            if (z.s > 1.01) resetZoom(true); else zoomAt(2.5, e.clientX, e.clientY, true);
        });
        body.addEventListener('pointerdown', function (e) {
            if (!z.img) return;
            pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
            moved = false;
            measure();
            var ids = Object.keys(pointers);
            if (ids.length === 2) {
                var a = pointers[ids[0]], c = pointers[ids[1]];
                drag = { pinch: Math.hypot(a.x - c.x, a.y - c.y), s: z.s };
            } else {
                drag = { x: e.clientX, y: e.clientY, ox: z.x, oy: z.y };
            }
        });
        window.addEventListener('pointermove', function (e) {
            if (!pointers[e.pointerId] || !drag) return;
            pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
            var ids = Object.keys(pointers);
            if (ids.length === 2 && drag.pinch) {
                var a = pointers[ids[0]], c = pointers[ids[1]];
                zoomAt(drag.s * Math.hypot(a.x - c.x, a.y - c.y) / drag.pinch, (a.x + c.x) / 2, (a.y + c.y) / 2, false);
                moved = true;
            } else if (ids.length === 1 && drag.x !== undefined && z.s > 1) {
                var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
                if (Math.abs(dx) + Math.abs(dy) > 3) moved = true;
                z.x = drag.ox + dx;
                z.y = drag.oy + dy;
                applyZoom(false);
            }
        });
        function endPointer(e) {
            if (!pointers[e.pointerId]) return;
            delete pointers[e.pointerId];
            var ids = Object.keys(pointers);
            // iki parmakla zoom'dan sonra kalan parmakla kaydırmaya devam
            drag = ids.length === 1 ? { x: pointers[ids[0]].x, y: pointers[ids[0]].y, ox: z.x, oy: z.y } : null;
        }
        window.addEventListener('pointerup', endPointer);
        window.addEventListener('pointercancel', endPointer);
        window.addEventListener('resize', function () {
            if (z.img) { measure(); resetZoom(false); }
            if (book && !book.flipping) renderBook();
        });

        // ---------- kitapçık: sayfaları olan pafta kitap gibi çevriliyor ----------
        var book = null;
        var FLIP_MS = 720;
        var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        function spreadMode() { return window.innerWidth >= 900 && window.innerWidth > window.innerHeight * 1.15; }
        // birlikte görünen sayfalar: önce tek başına kapak, sonra ikişer, ciltli kitapçık gibi
        function spreadAt(n, total, wide) {
            if (!wide) return [n];
            if (n === 0) return [0];
            var left = n % 2 === 1 ? n : n - 1;
            return left + 1 < total ? [left, left + 1] : [left];
        }
        // çift sayfanın sol ve sağ yeri; null boş taraf
        function slotsOf(shown, wide) {
            if (!wide) return [shown[0]];
            if (shown[0] === 0) return [null, 0];
            return shown.length === 2 ? shown : [shown[0], null];
        }
        function pageEl(p, tag) {
            var el = document.createElement(tag || 'div');
            el.className = 'pb-page' + (p === null ? ' is-blank' : '');
            el.style.aspectRatio = book.b.w + ' / ' + book.b.h;
            if (p !== null) {
                var img = document.createElement('img');
                img.src = book.b.pages[p];
                img.alt = (book.b.title || 'Booklet') + ', page ' + (p + 1);
                img.draggable = false;
                el.appendChild(img);
                el.dataset.page = p;
            }
            return el;
        }
        function spreadEl(slots) {
            var spread = document.createElement('div');
            spread.className = 'pb-spread' + (slots.length === 1 ? ' is-single' : '');
            slots.forEach(function (p) { spread.appendChild(pageEl(p)); });
            return spread;
        }
        function updateChrome() {
            var total = book.b.pages.length, shown = book.shown;
            var first = shown[0] + 1, last = shown[shown.length - 1] + 1;
            book.count.textContent = (first === last ? first : first + '\u2013' + last) + ' / ' + total;
            book.prev.disabled = shown[0] === 0;
            book.next.disabled = shown[shown.length - 1] >= total - 1;
            // sonraki ve önceki çift sayfayı önceden hazırla
            [last, last + 1, first - 2, first - 3].forEach(function (p) {
                if (p >= 0 && p < total) { var im = new Image(); im.src = book.b.pages[p]; }
            });
        }
        function renderBook() {
            book.wide = spreadMode();
            book.shown = spreadAt(book.n, book.b.pages.length, book.wide);
            book.stage.innerHTML = '';
            book.stage.appendChild(spreadEl(slotsOf(book.shown, book.wide)));
            updateChrome();
        }
        // sırtın üstünden tek yaprak dönüyor: önü bırakılan sayfa,
        // arkası varılan sayfa
        function turn(step) {
            if (!book || book.flipping) return;
            var total = book.b.pages.length, shown = book.shown, wide = book.wide;
            var n = step > 0 ? shown[shown.length - 1] + 1 : shown[0] - 1;
            if (n < 0 || n >= total) return;
            var oldS = slotsOf(shown, wide);
            var newShown = spreadAt(n, total, wide);
            var newS = slotsOf(newShown, wide);
            book.n = n;
            book.shown = newShown;
            updateChrome();
            if (reduceMotion.matches) { renderBook(); return; }

            var under, front, back, side, from, to;
            if (wide) {
                if (step > 0) { under = [oldS[0], newS[1]]; front = oldS[1]; back = newS[0]; side = 'right'; from = 0; to = -180; }
                else { under = [newS[0], oldS[1]]; front = oldS[0]; back = newS[1]; side = 'left'; from = 0; to = 180; }
            } else {
                if (step > 0) { under = [newS[0]]; front = oldS[0]; back = null; side = 'single'; from = 0; to = -180; }
                else { under = [oldS[0]]; front = newS[0]; back = null; side = 'single'; from = -180; to = 0; }
            }
            var spread = spreadEl(under);
            var leaf = document.createElement('div');
            leaf.className = 'pb-leaf pb-leaf--' + side;
            var f = pageEl(front); f.classList.add('pb-face', 'pb-face--front');
            var bk = pageEl(back); bk.classList.add('pb-face', 'pb-face--back');
            leaf.appendChild(f); leaf.appendChild(bk);
            leaf.style.transform = 'rotateY(' + from + 'deg)';
            spread.appendChild(leaf);
            book.stage.innerHTML = '';
            book.stage.appendChild(spread);
            book.flipping = true;
            var done = false;
            function finish() {
                if (done || !book) return;
                done = true;
                book.flipping = false;
                renderBook();
            }
            // başlangıç açısını sabitle, sonra bitiş açısını ver: geçiş çalışıyor
            leaf.getBoundingClientRect();
            leaf.classList.add('is-turning');
            leaf.style.transform = 'rotateY(' + to + 'deg)';
            leaf.addEventListener('transitionend', finish);
            setTimeout(finish, FLIP_MS + 150);
        }
        function openBook(b) {
            var wrap = document.createElement('div');
            wrap.className = 'pb-book';
            wrap.innerHTML = '<button type="button" class="pb-turn pb-turn--prev" aria-label="Previous page">&#8249;</button>' +
                '<div class="pb-book-stage"></div>' +
                '<button type="button" class="pb-turn pb-turn--next" aria-label="Next page">&#8250;</button>' +
                '<p class="pb-book-count" aria-live="polite"></p>';
            body.appendChild(wrap);
            book = {
                b: b, n: 0, shown: [0],
                stage: wrap.querySelector('.pb-book-stage'),
                prev: wrap.querySelector('.pb-turn--prev'),
                next: wrap.querySelector('.pb-turn--next'),
                count: wrap.querySelector('.pb-book-count')
            };
            book.prev.addEventListener('click', function (e) { e.stopPropagation(); turn(-1); });
            book.next.addEventListener('click', function (e) { e.stopPropagation(); turn(1); });
            // ilerlemek için sağdaki sayfaya, geri dönmek için soldakine tıkla
            book.stage.addEventListener('click', function (e) {
                e.stopPropagation();
                if (book.swiped) { book.swiped = false; return; }
                var page = e.target.closest('.pb-page');
                if (!page) return;
                var r = page.getBoundingClientRect();
                var onLeft = book.wide ? page === page.parentNode.firstElementChild : e.clientX < r.left + r.width / 2;
                turn(onLeft ? -1 : 1);
            });
            // çevirmek için yana kaydır
            var sx = null, sy = 0;
            book.stage.addEventListener('pointerdown', function (e) { sx = e.clientX; sy = e.clientY; });
            book.stage.addEventListener('pointerup', function (e) {
                if (sx === null) return;
                var dx = e.clientX - sx, dy = e.clientY - sy;
                sx = null;
                if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { book.swiped = true; turn(dx < 0 ? 1 : -1); }
            });
            book.stage.addEventListener('pointercancel', function () { sx = null; });
            renderBook();
        }

        function openBoard(i, own) {
            var b = own || boards[i] || {};
            body.innerHTML = '';
            book = null;
            if (b.pages) {
                z.img = null; z.board = b;
                box.classList.remove('can-zoom', 'is-zoomed');
                box.classList.add('is-book');
                openBook(b);
                lastFocus = document.activeElement;
                box.classList.add('is-open');
                document.documentElement.classList.add('pb-locked');
                box.querySelector('.pb-close').focus();
                return;
            }
            box.classList.remove('is-book');
            body.appendChild(makeCard(b, i, 'pb-large'));
            z.board = b;
            z.img = b.src ? body.querySelector('img') : null;
            if (z.img) {
                z.img.loading = 'eager';
                z.img.draggable = false;
                // önizlemeyi hemen göster, sonra net dosyayla değiştir
                if (b.full) {
                    var shown = z.img, hi = new Image();
                    box.classList.add('is-loading');
                    var applyHi = function () {
                        if (z.img === shown) {
                            shown.removeAttribute('srcset');
                            shown.removeAttribute('sizes');
                            shown.src = b.full;
                            measure();
                            applyZoom(false);
                        }
                        box.classList.remove('is-loading');
                    };
                    hi.onload = function () {
                        if (hi.decode) hi.decode().then(applyHi, applyHi);
                        else applyHi();
                    };
                    hi.onerror = function () { box.classList.remove('is-loading'); };
                    hi.src = b.full;
                }
            }
            z.s = 1; z.x = 0; z.y = 0; z.w = 0; z.h = 0;
            box.classList.toggle('can-zoom', !!z.img);
            measure();
            applyZoom(false);
            lastFocus = document.activeElement;
            box.classList.add('is-open');
            document.documentElement.classList.add('pb-locked');
            box.querySelector('.pb-close').focus();
        }
        function closeBoard() {
            box.classList.remove('is-open', 'is-zoomed', 'is-book');
            book = null;
            document.documentElement.classList.remove('pb-locked');
            pointers = {};
            drag = null;
            if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
        }
        box.addEventListener('click', function (e) {
            if (e.target.closest('.pb-close')) { closeBoard(); return; }
            // boş arka plana düz tık kapatıyor; sürüklemeyle biten tık kapatmıyor
            if (!moved && (e.target === box || e.target === body)) closeBoard();
        });
        box.addEventListener('keydown', function (e) {
            if (book) {
                if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); turn(1); }
                else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); turn(-1); }
                return;
            }
            if (!z.img) return;
            if (e.key === '+' || e.key === '=') zoomStep(1.5);
            else if (e.key === '-' || e.key === '_') zoomStep(1 / 1.5);
            else if (e.key === '0') resetZoom(true);
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') { if (box.classList.contains('is-open')) closeBoard(); else setOpen(false); }
        });
        document.addEventListener('click', function (e) {
            var c = e.target.closest('.pb-card, .pb-fan-card');
            if (c && !c.classList.contains('is-link')) { setOpen(false); openBoard(+c.dataset.index); }
        });

        // sayfanın içindeki paftalar: tıklayınca (ya da Enter) aynı görüntüleyici
        inline.forEach(function (img) {
            img.tabIndex = 0;
            img.setAttribute('role', 'button');
            img.setAttribute('aria-label', (img.alt || 'Board') + ', open large');
            function open() {
                img.focus({ preventScroll: true });
                openBoard(0, {
                    src: img.currentSrc || img.src, full: img.dataset.full, title: img.alt,
                    w: +img.getAttribute('width'), h: +img.getAttribute('height')
                });
            }
            img.addEventListener('click', open);
            img.addEventListener('keydown', function (e) {
                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
            });
        });
        if (!boards.length) return;

        // rayları ana sütunun yanındaki kenarlara sığdır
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

        // bir ya da iki sütun seç, hangisi paftaları daha büyük gösteriyorsa
        var GAP = 18;
        function fitRail(rail, gutter) {
            var n = boards.length;
            var tall = boards.reduce(function (m, b) { return Math.max(m, b.w && b.h ? b.h / b.w : 1.414); }, 0);
            var availW = Math.min(320, gutter - 40);
            var heads = boards.filter(function (b) { return b.heading; }).length;
            var availH = window.innerHeight - 150;
            var best = { cols: 1, w: 0 };
            [1, 2].forEach(function (cols) {
                var rows = Math.ceil(n / cols);
                var cellW = (availW - (cols - 1) * GAP) / cols;
                var w = Math.min(cellW, ((availH - (rows - 1) * GAP - Math.ceil(heads / cols) * 46) / rows) / tall);
                if (w > best.w + 4) best = { cols: cols, w: w };
            });
            var w = Math.floor(best.w);
            var total = best.cols * w + (best.cols - 1) * GAP;
            rail.inner.style.gridTemplateColumns = 'repeat(' + best.cols + ', ' + w + 'px)';
            rail.el.style.width = total + 'px';
            rail.el.style.left = Math.round((gutter - total) / 2) + 'px';
        }

        // scroll'u hafif gecikmeyle takip et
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
        // fontlar ve görseller yüklendikten sonra sütunu biraz kaydırabiliyor
        window.addEventListener('load', layout);
    }

    // sayfa ve pafta stilleri hazır olunca bir kere kur, bir an bile
    // stilsiz bir şey görünmesin
    var cssReady = new Promise(function (res) {
        css.onload = res;
        css.onerror = res;
    });
    var domReady = new Promise(function (res) {
        if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', res);
        else res();
    });
    Promise.all([cssReady, domReady]).then(build);
})();
