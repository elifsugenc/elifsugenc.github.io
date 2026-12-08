// =========================================================================
// ÜLKER HARİTASI (ANA SAYFA) — sayfanın kendisi grid
// - bütün ana sayfa kare hücrelerden oluşan tek bir grid; her şey hücrelere oturur.
// - bir proje = bir hücre, seçili proje = 2x2 hücre, boş kesikli hücre = henüz açık soru.
// - ortadaki gri ülker: görünen yıldızlar = verilenler (brief'ler, veriler, varsayımlar).
//   projelerim etrafındaki görünmeyen yıldızlar; kesikli iz, her kümenin hangi
//   verilenden yola çıkıp saptığını gösterir.
// masaüstü yerleşimi elle (DESKTOP), dar ekranda kümeler alt alta dizilir.
// =========================================================================
(function () {
    const PROJECTS = {
        'emek-museum':            { num: '01', title: 'Emek Museum',            year: '2026', question: 'What light costs?',                                           img: './assets/emek-museum-cover.jpg',          url: './projects/emek-museum/',            selected: true },
        'fire-escape-simulation': { num: '12', title: 'Fire Escape Simulation', year: '2026', question: 'Can you escape the fire?',                                     img: './assets/fire-escape-wip.svg',            url: './projects/fire-escape-simulation/', selected: false },
        'you-were-here':          { num: '03', title: 'You Were Here.',         year: '2026', question: 'What remains of the movements we forget in the attention economy?', img: './assets/you-were-here-cover.png', url: './projects/you-were-here/',      selected: true },
        'ara-sira':               { num: '09', title: 'Ara-Sıra',               year: '2024', question: 'Can one space hold both play and quiet?',                      img: './assets/ara-sira-cover.jpg?v=20261104-hq', url: './projects/ara-sira/',            selected: false },
        'stray':                  { num: '02', title: 'Stray',                  year: '2025', question: 'Is doing nothing doing something?',                            img: './assets/stray-project.png',              url: './projects/stray/',                  selected: true },
        'bajo-la-fresca':         { num: '07', title: 'Bajo la Fresca',         year: '2026', question: 'How do you highlight beauty without stealing its spotlight?',  img: './assets/bajo-la-fresca-hero.jpg',        url: './projects/bajo-la-fresca/',         selected: false },
        'the-earthen':            { num: '10', title: 'The Earthen',            year: '2026', question: 'Is there life because there is death?',                        img: './assets/the-earthen-cover.png',          url: './projects/the-earthen/',            selected: true },
        'bio-decay':              { num: '11', title: 'Bio-Decay',              year: '2025', question: 'How many microplastics can we eat in a day?',                  img: './assets/bio-decay-render-cover.jpg',     url: './projects/bio-decay/',              selected: true },
        'chronoclines':           { num: '04', title: 'Chronoclines',           year: '2025', question: 'Can a city exhibit itself?',                                   img: './assets/chronoclines-cover.jpg',         url: './projects/chronoclines/',           selected: false },
        'millieu':                { num: '05', title: 'Millieu',                year: '2026', question: 'How does a culinary ritual shape a social atmosphere?',        img: './assets/millieu-cover.png',              url: './projects/millieu/',                selected: false }
    };

    // gruplar = projenin haritada durduğu yer; alanlar = disiplinler (bir proje birden çok alanda olabilir)
    const THEMES = {
        interactive: { name: 'Interactive & Simulation', q: '', projects: ['you-were-here', 'fire-escape-simulation'], open: 1 },
        editorial:   { name: 'Editorial',                q: '', projects: ['ara-sira'], open: 0 },
        spatial:     { name: 'Spatial',                  q: 'Every project is spatial', projects: ['stray', 'millieu'], open: 0 },
        exhibition:  { name: 'Exhibition',               q: '', projects: ['emek-museum', 'chronoclines', 'bajo-la-fresca'], open: 0 },
        bio:         { name: 'Bio-Material & Ecology',   q: '', projects: ['the-earthen', 'bio-decay'], open: 0 },
        unseen:      { name: 'Open Questions',           q: 'From the archive', projects: [], open: 3, link: '#archive' }
    };
    const THEME_ORDER = ['interactive', 'editorial', 'spatial', 'exhibition', 'bio', 'unseen'];
    // disiplin alanları, sitedeki proje verisinden (Spatial hepsini kapsar, Bajo la Fresca iki alanda)
    const AREAS = {
        spatial:     { all: true },
        interactive: { projects: ['you-were-here', 'fire-escape-simulation'] },
        editorial:   { projects: ['ara-sira'] },
        exhibition:  { projects: ['emek-museum', 'chronoclines', 'bajo-la-fresca'] },
        bio:         { projects: ['bajo-la-fresca', 'the-earthen', 'bio-decay'] }
    };

    const METHOD = [
        ['01', 'Question the brief', 'Who is left out?'],
        ['02', 'Read the site', 'Memory, labor, life.'],
        ['03', 'Imagine otherwise', 'Open other futures.'],
        ['04', 'Reveal the unseen', 'Show hidden relations.']
    ];

    // ---------------------------------------------------------------------
    // MASAÜSTÜ: 14x8 hücrelik iç alan. konumlar [sütun, satır, genişlik, yükseklik] (0'dan başlar).
    // render bu alanı ekranın ortasına koyar; çevresinde en az bir hücrelik boş halka kalır.
    // ülker yıldızları hücre köşelerinde ya da kenar ortalarında (yarım hücre adımları).
    // ---------------------------------------------------------------------
    const DESKTOP = {
        cols: 14,
        rows: 8,
        intro: [9, 0, 5, 3],
        methodHead: [9, 3, 1, 1],
        method: [[10, 3], [11, 3], [12, 3], [13, 3]],
        legend: [9, 4, 5, 1],
        givenLabel: [6, 3, 2, 1],
        stars: {
            celaeno: [3.5, 3.5], electra: [4.5, 3], merope: [5, 3.5], taygeta: [4, 4.5],
            maia: [5.5, 5], alcyone: [6, 4.5], atlas: [8, 4], pleione: [8.5, 3.5]
        },
        clusters: {
            // başlıklar tek hücre, kümenin sol üstünde; projeler hemen yanında
            // üst şerit: exhibition ∩ bio (Bajo kesişimde) — alt şerit: interactive | editorial | spatial
            interactive: { from: null, label: [0, 6, 1], tiles: [[1, 6], [0, 7]], open: [] },
            editorial:   { from: null, label: [4, 6, 1], tiles: [[4, 7]], open: [] },
            spatial:     { from: null, label: [6, 6, 1], tiles: [[7, 6], [6, 7]], open: [] },
            exhibition:  { from: null, label: [0, 0, 1], tiles: [[1, 0], [3, 0], [4, 0]], open: [] },
            bio:         { from: null, label: [5, 0, 1], tiles: [[6, 0], [8, 0]], open: [] },
            unseen:      { from: null, label: [10, 5, 1], tiles: [], open: [[10, 6], [12, 6], [11, 7]] }
        }
    };

    // iç alanı (ox, oy) kadar kaydır
    function offsetLayout(base, cols, rows) {
        const ox = Math.floor((cols - base.cols) / 2), oy = Math.floor((rows - base.rows) / 2);
        const mv = (a) => a ? [a[0] + ox, a[1] + oy].concat(a.slice(2)) : a;
        // sağ sütun (giriş, yöntem, lejant, unseen) sayfanın sağ kenarına yaslanır; kenarda bir boş hücre kalır.
        // böylece ortada projelere daha çok yer açılır.
        const rx = Math.max(ox, cols - base.cols - 1);
        const mvR = (a) => a ? [a[0] + rx, a[1] + oy].concat(a.slice(2)) : a;
        const L = {
            cols, rows, isDesktop: true,
            intro: mvR(base.intro), methodHead: mvR(base.methodHead), method: base.method.map(mvR),
            legend: mvR(base.legend), givenLabel: mv(base.givenLabel), stars: {}, clusters: {}
        };
        // sağ blok kayınca açılan boşluğa kümeler yayılır (aralar açılır); yıldızlar ortada kalır
        const extra = rx - ox;
        const spread = { interactive: 0, editorial: Math.round(extra * 0.45), spatial: Math.max(0, extra - 1),
                         exhibition: 0, bio: Math.max(0, Math.min(Math.round(extra * 0.55), extra - 1)) }; // bio sağ bloğa bir hücre kala durur
        const sh = (a, k) => a ? [a[0] + k].concat(a.slice(1)) : a;
        const starShift = 0; // yıldızlar kümelerin arasındaki boşlukta, ortada kalır
        const left = ox >= 1 ? -1 : 0; // projeler ve ülker bir hücre sola
        L.givenLabel = sh(L.givenLabel, starShift + left);
        Object.entries(base.stars).forEach(([n, [x, y]]) => { L.stars[n] = [x + ox + starShift + left, y + oy]; });
        Object.entries(base.clusters).forEach(([id, c]) => {
            const k = spread[id] || 0;
            const m = id === 'unseen' ? mvR : (a) => sh(mv(a), k + left);
            L.clusters[id] = { from: c.from, label: m(c.label), tiles: c.tiles.map(m), open: c.open.map(m) };
        });
        return L;
    }

    const GIVEN_LINES = [
        ['celaeno', 'electra'], ['electra', 'merope'], ['merope', 'taygeta'], ['taygeta', 'maia'],
        ['maia', 'alcyone'], ['alcyone', 'merope'], ['alcyone', 'atlas'], ['atlas', 'pleione']
    ];

    // dar ekran: hücre ~100px kalacak kadar sütun; kümeler 4 sütunluk şeritlere dizilir
    function buildCompactLayout(cols) {
        let row = 0;
        const introRows = cols >= 8 ? 2 : cols >= 6 ? 3 : 4;
        const L = { cols, intro: [0, row, cols, introRows], clusters: {} };
        row += introRows;
        L.legend = [0, row, cols, 1]; row += 1;
        L.methodHead = cols >= 5 ? [4, row, 1, 1] : null;
        L.method = [[0, row], [1, row], [2, row], [3, row]]; row += 1;
        // küçük ülker: 4x3 hücre
        const ox = 0.4, oy = row + 0.3, k = 0.62;
        L.stars = {};
        Object.entries(DESKTOP.stars).forEach(([n, [x, y]]) => {
            L.stars[n] = [Math.round((ox + (x - 3.5) * 0.75) * 2) / 2, Math.round((oy + (y - 3) * 1.1) * 2) / 2];
        });
        L.givenLabel = [cols >= 6 ? 4 : 2, row + 2, 2, 1];
        row += 3;
        const lanes = Math.max(1, Math.floor(cols / 4));
        const laneRow = Array(lanes).fill(row);
        THEME_ORDER.forEach(id => {
            const t = THEMES[id];
            const lane = laneRow.indexOf(Math.min(...laneRow));
            const x0 = lane * 4;
            let r0 = laneRow[lane];
            const c = { label: [x0, r0, 4], tiles: [], open: [] };
            r0 += 1;
            let col = 0, r = r0, used = 0;
            t.projects.forEach(pid => {
                const sz = PROJECTS[pid].selected ? 2 : 1;
                if (col + sz > 4) { col = 0; r += Math.max(used, 1); used = 0; }
                c.tiles.push([x0 + col, r]);
                col += sz;
                used = Math.max(used, sz);
            });
            for (let i = 0; i < t.open; i++) {
                if (col + 1 > 4) { col = 0; r += Math.max(used, 1); used = 0; }
                c.open.push([x0 + col, r]);
                col += 1;
                used = Math.max(used, 1);
            }
            laneRow[lane] = r + Math.max(used, 1) + 1; // kümeler arasında bir boş satır
            L.clusters[id] = c;
        });
        L.rows = Math.max(...laneRow);
        return L;
    }

    const mount = document.getElementById('ulker-map');
    if (!mount) return;
    const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
    const place = ([c, r, w = 1, h = 1]) => `grid-column:${c + 1} / span ${w};grid-row:${r + 1} / span ${h}`;

    // iz: yıldızdan kümeye, yarım hücre adımlı çizgiler üzerinden L biçiminde, başka kutunun içinden geçmeden
    function render() {
        const pageW = document.documentElement.clientWidth;
        const availH = window.innerHeight - (mount.getBoundingClientRect().top + window.scrollY);
        let L, cell;
        // masaüstü: iç alan + her yanda en az 1 boş hücre, ekran yüksekliğine de sığsın
        const fitCell = Math.floor(Math.min(pageW / (DESKTOP.cols + 2), availH / (DESKTOP.rows + 2)));
        if (pageW >= 900 && fitCell >= 62) {
            cell = fitCell;
            L = offsetLayout(DESKTOP, Math.floor(pageW / cell), Math.floor(availH / cell));
            mount.style.height = availH + 'px';
        } else {
            L = buildCompactLayout(Math.max(4, Math.floor(pageW / 95)));
            cell = Math.floor(pageW / L.cols);
            mount.style.height = '';
        }

        mount.style.setProperty('--cell', cell + 'px');
        const dash = cell / 6;
        mount.style.setProperty('--uk-dash', (dash * 0.6).toFixed(2) + ' ' + (dash * 0.4).toFixed(2));
        mount.style.setProperty('--cols', L.cols);
        mount.style.setProperty('--rows', L.rows);
        mount.classList.toggle('is-compact', !L.isDesktop);
        // küçük hücrelerde (laptop) ikincil satırlar gizlenir, yazı hücreye sığsın
        mount.classList.toggle('is-small', L.isDesktop && cell < 78);

        const blocks = [];

        // giriş
        blocks.push(`
            <header class="uk-cell uk-intro" style="${place(L.intro)}">
                <span class="uk-kicker">M45 &middot; &Uuml;lker (the Pleiades)</span>
                <h1 class="uk-title">&Uuml;lker shows a few stars at first glance. Look longer and hundreds appear.</h1>
                <p class="uk-lead">The visible stars are the given: briefs, data, what everyone assumes. My projects are the unseen stars around them, grouped by discipline. A dashed boundary holds the projects that belong together.</p>
            </header>`);

        // lejant + seçili/tümü
        const sel = mount.dataset.view === 'selected';
        blocks.push(`
            <div class="uk-cell uk-legend-cell" style="${place(L.legend)}">
                <div class="uk-legend">
                    <span><i class="uk-key uk-key-given"></i>The given</span>
                    <span><i class="uk-key uk-key-area"></i>Same discipline</span>
                    <span><i class="uk-key uk-key-selected"></i>Selected</span>
                    <span><i class="uk-key uk-key-other"></i>Other</span>
                    <span><i class="uk-key uk-key-open"></i>Open question</span>
                </div>
                <div class="uk-view-switch" role="group" aria-label="Show">
                    <button type="button" class="${sel ? '' : 'is-active'}" data-uk-view="all" data-cursor="dot">All work</button>
                    <button type="button" class="${sel ? 'is-active' : ''}" data-uk-view="selected" data-cursor="dot">Selected</button>
                </div>
            </div>`);

        // yöntem: her adım bir hücre
        if (L.methodHead) {
            blocks.push(`
                <div class="uk-cell uk-method-head" style="${place(L.methodHead)}">
                    <span class="uk-method-label">Method</span>
                    <span class="uk-method-hint">Hover a step to read the map</span>
                </div>`);
        }
        METHOD.forEach(([n, step, note], i) => {
            const isReveal = n === '04';
            blocks.push(`
                <div class="uk-cell uk-method-cell" data-stage="${n}" tabindex="0" style="${place(L.method[i])}"
                     ${isReveal ? 'role="button" aria-label="Reveal the unseen: open the Merope story"' : ''} data-cursor="dot">
                    <span class="uk-method-num">${n}</span>
                    <span class="uk-method-step">${step}</span>
                    <span class="uk-method-note">${note}</span>
                </div>`);
        });

        blocks.push(`<div class="uk-given-label" style="${place(L.givenLabel)}">&Uuml;lker &middot; the visible stars</div>`);

        // kümeler
        const blockers = [];
        const tileAt = {}, labelAt = {};
        THEME_ORDER.forEach((id, n) => {
            const t = THEMES[id], c = L.clusters[id];
            const rects = [[c.label[0], c.label[1], c.label[2] || 1, 1]];
            labelAt[id] = rects[0];
            blocks.push(`
                <div class="uk-cell uk-label" data-theme="${id}" style="${place([c.label[0], c.label[1], c.label[2] || 1, 1])}">
                    <span class="uk-label-num">${String(n + 1).padStart(2, '0')}</span>
                    <span class="uk-label-name">${esc(t.name)}</span>
                    <span class="uk-label-q">${esc(t.q)}</span>
                </div>`);
            t.projects.forEach((pid, i) => {
                const p = PROJECTS[pid];
                const s = p.selected ? 2 : 1;
                const [x, y] = c.tiles[i];
                rects.push([x, y, s, s]);
                tileAt[pid] = [x, y, s, s];
                blocks.push(`
                    <a class="uk-cell uk-tile ${p.selected ? 'uk-selected' : 'uk-other'}" href="${p.url}" style="${place([x, y, s, s])}"
                       data-theme="${id}" data-uk-project="${pid}" data-origin-nav="main" data-cursor="question"
                       aria-label="${esc(p.title)}: ${esc(p.question)}">
                        <img src="${p.img}" alt="" loading="eager" decoding="async">
                        <span class="uk-tile-cap">${p.num} &middot; ${esc(p.title)}</span>
                    </a>`);
            });
            c.open.forEach(([x, y]) => {
                rects.push([x, y, 1, 1]);
                blocks.push(t.link
                    ? `<a class="uk-cell uk-tile uk-open" href="${t.link}" data-theme="${id}" style="${place([x, y])}" aria-label="Open questions in the archive" data-cursor="question"></a>`
                    : `<span class="uk-cell uk-tile uk-open" data-theme="${id}" style="${place([x, y])}" aria-hidden="true"></span>`);
            });
            blockers.push({ id, rects });
        });

        // svg katmanı: gri ülker (verilen) + kesikli izler. birim = 1 hücre.
        const givenLines = GIVEN_LINES.map(([a, b]) => {
            const [x1, y1] = L.stars[a], [x2, y2] = L.stars[b];
            return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" />`;
        }).join('');
        // yıldız: yana yatmış kare (45° dönmüş), imleçle aynı dil
        const u = 1 / cell;
        const star = (x, y) => {
            const h = 7 * u;
            return `<path class="uk-star" d="M${x},${y - h} L${x + h},${y} L${x},${y + h} L${x - h},${y}Z" />`;
        };
        const givenStars = Object.values(L.stars).map(([x, y]) => star(x, y)).join('');
        // ülker çekirdeğinin kutusu ve merkezi (aşama katmanları buna göre çizilir)
        const sv = Object.values(L.stars);
        const minX = Math.min(...sv.map(p => p[0])), maxX = Math.max(...sv.map(p => p[0]));
        const minY = Math.min(...sv.map(p => p[1])), maxY = Math.max(...sv.map(p => p[1]));
        const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
        const rx = (maxX - minX) / 2 + 0.6, ry = (maxY - minY) / 2 + 0.6;
        // 03 imagine otherwise: yıldızlardan projelere dağılan çizgiler (yalnızca bu adımda görünür).
        // her proje en yakın yıldızdan bir çizgi alır; çizgi projenin kenarında durur.
        const starList = Object.values(L.stars);
        const rays = Object.values(tileAt).map(([tx, ty, tw, th], n) => {
            const cxT = tx + tw / 2, cyT = ty + th / 2;
            let best = starList[0], bd = Infinity;
            starList.forEach(([sx, sy]) => { const d = (sx - cxT) ** 2 + (sy - cyT) ** 2; if (d < bd) { bd = d; best = [sx, sy]; } });
            const [sx, sy] = best;
            const ex = Math.max(tx, Math.min(tx + tw, sx)), ey = Math.max(ty, Math.min(ty + th, sy));
            return `<line x1="${sx}" y1="${sy}" x2="${ex}" y2="${ey}" pathLength="1" stroke-width="${(1.4 / cell).toFixed(4)}" style="--n:${n}" />`;
        }).join('');
        const stageLayers = `
            <g class="uk-st uk-st-question"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" /></g>
            <g class="uk-st uk-st-listen">
                <ellipse cx="${cx}" cy="${cy}" rx="${rx + 0.9}" ry="${ry + 0.9}" />
                <ellipse cx="${cx}" cy="${cy}" rx="${rx + 1.9}" ry="${ry + 1.9}" />
                <line x1="0" y1="${cy}" x2="${L.cols}" y2="${cy}" />
                <line x1="${cx}" y1="0" x2="${cx}" y2="${L.rows}" />
            </g>`;
        // alanlar: masaüstünde disiplin alanları üst üste binebilir (Venn gibi); dar ekranda her grup kendi kutusu
        const box = (rects, pad, id, i) => {
            const x1 = Math.min(...rects.map(r => r[0])), y1 = Math.min(...rects.map(r => r[1]));
            const x2 = Math.max(...rects.map(r => r[0] + r[2])), y2 = Math.max(...rects.map(r => r[1] + r[3]));
            // grid çizgileri hücrenin sol/üst 1px'i: çerçeve yarım piksel kayarak tam çizginin üstüne oturur
            const hp = 0.5 / cell;
            return `<rect class="uk-area-${id}" x="${x1 - pad + hp}" y="${y1 - pad + hp}" width="${x2 - x1 + 2 * pad}" height="${y2 - y1 + 2 * pad}" data-theme="${id}" style="--i:${i}" />`;
        };
        const areas = L.isDesktop
            ? Object.entries(AREAS).map(([id, ar], i) => {
                // çerçeveler hücre kenarlarına oturur (boşluk yok); Spatial her projeyi ve etiketini kapsar
                const pids = ar.all ? Object.keys(tileAt) : ar.projects;
                const labels = ar.all
                    ? Object.keys(AREAS).filter(a => a !== 'unseen').map(a => labelAt[a])
                    : [labelAt[id]];
                const rects = pids.map(p => tileAt[p]).concat(labels).filter(Boolean);
                // projelerden biraz geri çekilir (eskisinin yarısı); Spatial hepsini sardığı için bir tık daha dışarıda
                return rects.length ? box(rects, ar.all ? 0.14 : 0.07, id, i) : '';
            }).join('')
            : blockers.filter(b => THEMES[b.id].projects.length).map((b, i) => box(b.rects, 0.07, b.id, i)).join('');

        // çevreye dağılmış boş kesikli kareler: açık sorular, yıldız gibi. sabit tohumla seçilir (her yüklemede aynı),
        // hiçbir alanın, yazının, projenin ya da yıldızın üstüne gelmez.
        if (L.isDesktop) {
            const taken = [];
            const take = (r) => { if (r) taken.push([r[0], r[1], r[2] || 1, r[3] || 1]); };
            [L.intro, L.methodHead, L.legend, L.givenLabel].forEach(take);
            L.method.forEach(take);
            blockers.forEach(b => b.rects.forEach(take));
            const all = Object.values(tileAt).concat(Object.values(labelAt)).filter(Boolean);
            if (all.length) {
                const x1 = Math.min(...all.map(r => r[0])), y1 = Math.min(...all.map(r => r[1]));
                const x2 = Math.max(...all.map(r => r[0] + r[2])), y2 = Math.max(...all.map(r => r[1] + r[3]));
                take([x1, y1, x2 - x1, y2 - y1]); // the Spatial area holds every project
            }
            Object.values(L.stars).forEach(([x, y]) => take([Math.floor(x - 0.5), Math.floor(y - 0.5), 2, 2]));
            const free = (x, y) => !taken.some(([rx, ry, rw, rh]) => x >= rx && x < rx + rw && y >= ry && y < ry + rh);
            let seed = 45; // M45
            const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
            const want = Math.round(L.cols * L.rows * 0.035);
            const placed = [];
            for (let tries = 0; tries < 400 && placed.length < want; tries++) {
                const x = Math.floor(rnd() * L.cols), y = Math.floor(rnd() * L.rows);
                if (!free(x, y) || placed.some(([px, py]) => Math.abs(px - x) <= 1 && Math.abs(py - y) <= 1)) continue;
                placed.push([x, y]);
            }
            placed.forEach(([x, y]) => blocks.push(`<span class="uk-cell uk-tile uk-open uk-scatter" style="${place([x, y])}" aria-hidden="true"></span>`));
        }

        mount.innerHTML = `
            <div class="uk-grid">
                <svg class="uk-lines" viewBox="0 0 ${L.cols} ${L.rows}" preserveAspectRatio="none" aria-hidden="true">
                    ${stageLayers}
                    <g class="uk-given">${givenLines}${givenStars}</g>
                    <g class="uk-areas">${areas}</g>
                    <g class="uk-st uk-st-diverge">${rays}</g>
                </svg>
                ${blocks.join('')}
                <div class="uk-preview" aria-hidden="true">
                    <div class="uk-preview-img"><img alt=""></div>
                    <p class="uk-preview-q"></p>
                    <div class="uk-preview-meta"><span class="uk-preview-title"></span><span class="uk-preview-theme"></span></div>
                </div>
            </div>`;
        bind();
    }

    // sayfanın tam genişliğine yay (içinde bulunduğu kutunun kenar boşluklarını aş)
    function fitToPage() {
        mount.style.marginLeft = '0px';
        const left = mount.getBoundingClientRect().left;
        mount.style.marginLeft = (-left) + 'px';
        mount.style.width = document.documentElement.clientWidth + 'px';
    }

    function bind() {
        const grid = mount.querySelector('.uk-grid');
        const preview = mount.querySelector('.uk-preview');

        function showPreview(tileEl) {
            const id = tileEl.getAttribute('data-uk-project');
            const p = PROJECTS[id];
            if (!p) return;
            preview.querySelector('img').src = p.img;
            preview.querySelector('.uk-preview-q').textContent = p.question;
            preview.querySelector('.uk-preview-title').textContent = `${p.num} · ${p.title.toUpperCase()} · ${p.year}`;
            preview.querySelector('.uk-preview-theme').textContent = (p.selected ? '■ SELECTED · ' : '') + THEMES[tileEl.dataset.theme].name.toUpperCase();
            const g = grid.getBoundingClientRect();
            const r = tileEl.getBoundingClientRect();
            const cardW = preview.offsetWidth || 280;
            const cardH = preview.offsetHeight || 320;
            let left = r.right - g.left + 12;
            if (left + cardW > g.width) left = r.left - g.left - cardW - 12;
            const top = Math.min(r.top - g.top, g.height - cardH);
            preview.style.left = Math.max(0, left) + 'px';
            preview.style.top = Math.max(0, top) + 'px';
            preview.classList.add('is-on');
        }

        function setActiveTheme(themeId) {
            mount.classList.toggle('has-focus', !!themeId);
            mount.querySelectorAll('[data-theme]').forEach(el => {
                el.classList.toggle('is-focus', el.getAttribute('data-theme') === themeId);
            });
        }

        mount.querySelectorAll('.uk-label, .uk-tile').forEach(el => {
            el.addEventListener('mouseenter', () => setActiveTheme(el.getAttribute('data-theme')));
            el.addEventListener('mouseleave', () => setActiveTheme(null));
        });
        mount.querySelectorAll('.uk-tile[data-uk-project]').forEach(tile => {
            tile.addEventListener('mouseenter', () => showPreview(tile));
            tile.addEventListener('focus', () => showPreview(tile));
            tile.addEventListener('mouseleave', () => preview.classList.remove('is-on'));
            tile.addEventListener('blur', () => preview.classList.remove('is-on'));
        });

        // yöntem adımları: üzerine gelince harita o aşamayı gösterir (eski methodology sayfasındaki gibi)
        mount.querySelectorAll('.uk-method-cell').forEach(cellEl => {
            const stage = cellEl.getAttribute('data-stage');
            const on = () => { mount.dataset.stage = stage; };
            const off = () => { delete mount.dataset.stage; };
            cellEl.addEventListener('mouseenter', on);
            cellEl.addEventListener('mouseleave', off);
            cellEl.addEventListener('focus', on);
            cellEl.addEventListener('blur', off);
            if (stage === '04') {
                const open = () => { if (typeof window.openMeropeStoryModal === 'function') window.openMeropeStoryModal(); };
                cellEl.addEventListener('click', open);
                cellEl.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
            }
        });

        mount.querySelectorAll('[data-uk-view]').forEach(btn => {
            btn.addEventListener('click', () => {
                mount.dataset.view = btn.getAttribute('data-uk-view');
                mount.querySelectorAll('[data-uk-view]').forEach(b => b.classList.toggle('is-active', b === btn));
            });
        });

        mount.querySelectorAll('[data-uk-goto], a[href="#archive"]').forEach(a => {
            a.addEventListener('click', (e) => {
                if (typeof window.goToPage !== 'function') return;
                e.preventDefault();
                window.goToPage(a.getAttribute('data-uk-goto') || 'archive');
            });
        });
    }

    let lastW = 0;
    function refresh() {
        if (!mount.offsetParent) return; // ana sayfa gizliyken ölçme
        const w = document.documentElement.clientWidth;
        fitToPage();
        if (w !== lastW) { lastW = w; render(); }
    }
    refresh();
    window.addEventListener('resize', refresh, { passive: true });
    // başka sekmeden ana sayfaya dönünce yeniden ölç
    document.addEventListener('click', () => setTimeout(refresh, 80));
    window.addEventListener('popstate', () => setTimeout(refresh, 80));
})();
