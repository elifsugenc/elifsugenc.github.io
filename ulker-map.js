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
        'emek-museum':            { num: '01', title: 'Emek Museum',            year: '2026', question: 'What light costs?',                                           img: './assets/emek-museum-cover.jpg',          url: './projects/emek-museum/',            selected: true, w: [0.70, 0.30, 0.00] },
        'fire-escape-simulation': { num: '12', title: 'Fire Escape Simulation', year: '2026', question: 'Can you escape the fire?',                                     img: './assets/fire-escape-wip.svg',            url: './projects/fire-escape-simulation/', selected: false, w: [0.15, 0.78, 0.07] },
        'you-were-here':          { num: '03', title: 'You Were Here.',         year: '2026', question: 'What remains of the movements we forget in the attention economy?', img: './assets/you-were-here-cover.png', url: './projects/you-were-here/',      selected: true, w: [0.45, 0.05, 0.50] },
        'ara-sira':               { num: '09', title: 'Ara-Sıra',               year: '2024', question: 'Can one space hold both play and quiet?',                      img: './assets/ara-sira-cover.jpg?v=20261104-hq', url: './projects/ara-sira/',            selected: false, w: [0.06, 0.69, 0.25] },
        'stray':                  { num: '02', title: 'Stray',                  year: '2025', question: 'Is doing nothing doing something?',                            img: './assets/stray-project.png',              url: './projects/stray/',                  selected: true, w: [0.84, 0.00, 0.16] },
        'bajo-la-fresca':         { num: '07', title: 'Bajo la Fresca',         year: '2026', question: 'How do you highlight beauty without stealing its spotlight?',  img: './assets/bajo-la-fresca-hero.jpg',        url: './projects/bajo-la-fresca/',         selected: false, w: [0.16, 0.54, 0.30] },
        'the-earthen':            { num: '10', title: 'The Earthen',            year: '2026', question: 'Is there life because there is death?',                        img: './assets/the-earthen-cover.png',          url: './projects/the-earthen/',            selected: true, w: [0.41, 0.16, 0.43] },
        'bio-decay':              { num: '11', title: 'Bio-Decay',              year: '2025', question: 'How many microplastics can we eat in a day?',                  img: './assets/bio-decay-samples-cover.jpg',     url: './projects/bio-decay/',              selected: true, w: [0.31, 0.02, 0.67] },
        'chronoclines':           { num: '04', title: 'Chronoclines',           year: '2025', question: 'Can a city exhibit itself?',                                   img: './assets/chronoclines-cover.jpg',         url: './projects/chronoclines/',           selected: false, w: [0.46, 0.48, 0.06] },
        'sprouting-garden':       { num: '06', title: 'Sprouting Garden',       year: '2024', question: 'Can we build without displacing life?',                         img: './assets/sprouting-garden-cover.jpg',     url: './projects/sprouting-garden/',       selected: false, w: [0.15, 0.50, 0.35] },
        'millieu':                { num: '05', title: 'Millieu',                year: '2026', question: 'How does a culinary ritual shape a social atmosphere?',        img: './assets/millieu-cover.png',              url: './projects/millieu/',                selected: false, w: [0.32, 0.58, 0.10] }
    };

    // üç köşe: her projenin w = [inquiry, context, experiment] ağırlıkları (eski üçgen diyagramdaki yerlerinden).
    // proje hangi köşeye en yakınsa o köşenin kümesindendir; gridde de ağırlıklarına göre konumlanır.
    const THEMES = {
        inquiry:    { name: 'Critical Inquiry',      q: 'Question what is given', projects: [] },
        context:    { name: 'Contextual Research',   q: 'Read the site and its people', projects: [] },
        experiment: { name: 'Experimental Thinking', q: 'Make it to find out', projects: [] },
        unseen:     { name: 'Open Questions',        q: 'From the archive', projects: [], open: 3, link: '#archive' }
    };
    const CORNER_KEYS = ['inquiry', 'context', 'experiment'];
    const THEME_ORDER = ['inquiry', 'context', 'experiment', 'unseen'];
    Object.entries(PROJECTS).forEach(([id, p]) => {
        const k = p.w.indexOf(Math.max(...p.w));
        THEMES[CORNER_KEYS[k]].projects.push(id);
    });


    const METHOD = [
        ['01', 'Question the brief', 'Who is left out?'],
        ['02', 'Read the site', 'Memory, labor, life.'],
        ['03', 'Imagine otherwise', 'Open other futures.'],
        ['04', 'Reveal the unseen', 'Show hidden relations.']
    ];

    // ---------------------------------------------------------------------
    // MASAÜSTÜ: 14x8 hücrelik iç alan. konumlar [sütun, satır, genişlik, yükseklik] (0'dan başlar).
    // render bu alanı ekranın ortasına koyar; çevresinde en az bir hücrelik boş halka kalır.
    // ülker yıldızları grid'e oturmaz, gerçek gökyüzü konumlarında durur.
    // ---------------------------------------------------------------------
    // tek dil: her yıldız bir kare hücre.
    //   gri kare  = görünen yıldız (verilen), kesikli kare = henüz görünmeyen (açık soru),
    //   görselli kare = projem (görünmeyen yıldızlardan biri, artık görünür). seçili = 2x2.
    // sol bölge (10 sütun) gökyüzü: yedi verilen ortada, disiplin kümeleri aynı kümenin parçası olarak çevresinde.
    // sağ bölge (4 sütun) giriş, yöntem, lejant.
    const DESKTOP = {
        cols: 14,
        rows: 8,
        sky: 10,
        intro: [10, 5, 4, 3],
        method: [[10, 4], [11, 4], [12, 4], [13, 4]],
        aboutPhoto: [10, 0], aboutHead: [11, 0, 3, 1], about: [10, 1, 4, 3],
        // yedi kız kardeş, gridde (kabaca gökyüzündeki dizilişleriyle)
        stars: {
            sterope: [4, 1], taygeta: [6, 1], maia: [5, 3], celaeno: [7, 3], alcyone: [3, 4], merope: [5, 6], electra: [7, 5]
        },
        // köşe hücreleri (2 hücre genişlik): tepe, sol alt, sağ alt
        corners: { inquiry: [4, 0, 2, 1], context: [0, 7, 2, 1], experiment: [8, 7, 2, 1] },
        // açık sorular kümenin içine dağılır: verilenlerin arasında henüz görülmemiş yıldızlar
        open: [[6, 3], [2, 2], [8, 1]]
    };

    // her proje: üç köşenin merkezlerinin ağırlıklı ortası, en yakın boş hücreye oturur.
    // yıldızların, köşelerin, açık soruların üstüne gelmez; başka projeyle yan yana gelmemeye çalışır.
    DESKTOP.clusters = (function () {
        const taken = new Set(), proj = new Set();
        const key = (x, y) => x + ',' + y;
        const mark = ([x, y, w = 1, h = 1], set) => { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) set.add(key(x + i, y + j)); };
        Object.values(DESKTOP.stars).forEach(s => mark(s, taken));
        Object.values(DESKTOP.corners).forEach(c => mark(c, taken));
        DESKTOP.open.forEach(o => mark(o, taken));
        const ctr = CORNER_KEYS.map(k => { const [x, y, w, h] = DESKTOP.corners[k]; return [x + w / 2, y + h / 2]; });
        const tiles = {};
        // köşeye en çok yaslananlar önce yerini alsın
        Object.keys(PROJECTS).sort((a, b) => Math.max(...PROJECTS[b].w) - Math.max(...PROJECTS[a].w)).forEach(id => {
            // ağırlıklar biraz keskinleşir: projeler ortada yığılmasın, köşelerine doğru açılsın
            const raw = PROJECTS[id].w.map(v => Math.pow(v, 1.8)), sum = raw.reduce((a, b) => a + b, 0);
            const w = raw.map(v => v / sum);
            const px = w[0] * ctr[0][0] + w[1] * ctr[1][0] + w[2] * ctr[2][0];
            const py = w[0] * ctr[0][1] + w[1] * ctr[1][1] + w[2] * ctr[2][1];
            let best = null, bd = Infinity;
            for (let x = 0; x < DESKTOP.sky; x++) for (let y = 0; y < DESKTOP.rows; y++) {
                if (taken.has(key(x, y))) continue;
                const touch = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => proj.has(key(x + dx, y + dy)));
                const d = (x + 0.5 - px) ** 2 + (y + 0.5 - py) ** 2 + (touch ? 1.5 : 0);
                if (d < bd) { bd = d; best = [x, y]; }
            }
            tiles[id] = best;
            taken.add(key(...best)); proj.add(key(...best));
        });
        const out = {};
        CORNER_KEYS.forEach(k => { out[k] = { label: DESKTOP.corners[k], tiles: THEMES[k].projects.map(id => tiles[id]), open: [] }; });
        out.unseen = { label: null, tiles: [], open: DESKTOP.open };
        return out;
    })();

    // iç alanı ekrana yerleştir: sağ sütun sağ kenara (iki boş hücre kala), gökyüzü kalan alanın ortasına
    function offsetLayout(base, cols, rows) {
        const ox = Math.floor((cols - base.cols) / 2), oy = Math.floor((rows - base.rows) / 2);
        const rx = Math.max(ox, cols - base.cols - 2);
        const zx = Math.max(ox, 1 + Math.floor((rx - 2) / 2));
        const mvR = (a) => a ? [a[0] + rx, a[1] + oy].concat(a.slice(2)) : a;
        const mvS = (a) => a ? [a[0] + zx, a[1] + oy].concat(a.slice(2)) : a;
        const L = {
            cols, rows, isDesktop: true,
            intro: mvR(base.intro), method: base.method.map(mvR), aboutPhoto: mvR(base.aboutPhoto), aboutHead: mvR(base.aboutHead), about: mvR(base.about),
            stars: {}, clusters: {}
        };
        Object.entries(base.stars).forEach(([n, a]) => { L.stars[n] = mvS(a); });
        Object.entries(base.clusters).forEach(([id, c]) => {
            L.clusters[id] = { label: mvS(c.label), tiles: c.tiles.map(mvS), open: c.open.map(mvS) };
        });
        return L;
    }

    const GIVEN_LINES = [
        ['alcyone', 'merope'], ['merope', 'electra'], ['electra', 'celaeno'], ['celaeno', 'taygeta'], ['taygeta', 'sterope'], ['sterope', 'maia'], ['maia', 'alcyone']
    ];

    // dar ekran: hücre ~100px kalacak kadar sütun; kümeler 4 sütunluk şeritlere dizilir
    function buildCompactLayout(cols) {
        let row = 0;
        const introRows = cols >= 6 ? 2 : 3;
        const L = { cols, clusters: {} };
        // isim + portre en üstte
        L.aboutPhoto = [0, row];
        L.aboutHead = [1, row, cols - 1, 1];
        row += 1;
        L.about = [0, row, cols, cols >= 6 ? 2 : 3];
        row += L.about[3];
        L.intro = [0, row, cols, introRows];
        row += introRows;
        L.method = [[0, row], [1, row], [2, row], [3, row]]; row += 1;
        // küçük ülker: yedi gri kare, 4x4 hücrede
        const small = { sterope: [1, 0], taygeta: [3, 0], maia: [2, 1], alcyone: [0, 2], celaeno: [3, 2], merope: [1, 3], electra: [3, 3] };
        L.stars = {};
        Object.entries(small).forEach(([n, [x, y]]) => { L.stars[n] = [x, row + y]; });
        row += 5;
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
                const sz = 1;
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
                <p class="uk-lead">Diamonds are the given: briefs, data, assumptions. Squares are my projects, the unseen stars. Each draws on all three ways of working; its place shows the balance.</p>
            </header>`);

        // kısa tanıtım: ayrı about sayfası yok, cv linkle iner. portre tek karede, not hep aynı duruşta
        blocks.push(`
            <div class="uk-cell uk-about-photo" style="${place(L.aboutPhoto)}">
                <img class="uk-about-portrait" src="./assets/about-portrait.jpg?v=20261201" alt="Elifsu Gen&ccedil; with a cat" width="640" height="640">
                <img class="uk-about-note" src="./assets/i-like-cats.png?v=20261202" alt="i like cats!" width="950" height="254">
            </div>
            <div class="uk-cell uk-about-head" style="${place(L.aboutHead)}">
                <h2 class="uk-about-name"><img class="uk-about-logo" src="./assets/logo-blue.gif" alt="" width="28" height="28" decoding="async"><span>elifsu genc<span class="uk-about-dot">.</span></span></h2>
                <p class="uk-about-role">Critical Designer</p>
            </div>
            <section class="uk-cell uk-about" style="${place(L.about)}" aria-label="About">
                <nav class="uk-about-links" aria-label="Profile links">
                    <a href="./assets/Elifsu_Genc_CV.pdf?v=20261214" target="_blank" rel="noopener" data-cursor="dot">CV</a>
                    <a href="mailto:elifsugenc44@gmail.com" data-cursor="dot">Email</a>
                    <a href="https://www.linkedin.com/in/elifsugenc" target="_blank" rel="noopener noreferrer" data-cursor="dot">LinkedIn</a>
                    <a href="https://github.com/elifsugenc" target="_blank" rel="noopener noreferrer" data-cursor="dot">GitHub</a>
                </nav>
                <p class="uk-about-bio">I&rsquo;m an interior architecture and architecture student (double major) at MEF University. My practice begins with overlooked experiences and the questions they raise about everyday life: whose perspectives a brief centers, and what it leaves unspoken.</p>
                <p class="uk-about-bio">Through research, space, material and interactive media, I turn these questions into experiences that make hidden conditions perceptible.</p>
                ${L.isDesktop ? '<span class="uk-method-hint" aria-hidden="true">Hover the steps below to see &darr;</span>' : ''}
            </section>`);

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
                     ${isReveal ? 'role="button" aria-label="Reveal the unseen: open the Merope story" data-cursor="question"' : 'data-cursor="dot"'}>
                    <span class="uk-method-num">${n}</span>
                    <span class="uk-method-step">${step}</span>
                    <span class="uk-method-note">${note}</span>
                </div>`);
        });

        // ortak sorular: üzerine gelince o çift

        // görünen yıldızlar: gri kareler, proje kareleriyle aynı hücre ve aynı alt yazı
        let k = 0;
        Object.entries(L.stars).forEach(([name, [x, y]]) => {
            blocks.push(`
                <span class="uk-cell uk-star-cell" data-star="${name}" style="${place([x, y])};--k:${k++}" title="${name[0].toUpperCase() + name.slice(1)}: the given">
                    <span class="uk-tile-cap">${name}</span>
                </span>`);
        });

        // kümeler
        const blockers = [];
        const tileAt = {}, labelAt = {};
        let pk = 0;
        THEME_ORDER.forEach((id, n) => {
            const t = THEMES[id], c = L.clusters[id];
            const rects = [];
            if (c.label) {
                rects.push([c.label[0], c.label[1], c.label[2] || 1, 1]);
                labelAt[id] = rects[0];
                blocks.push(`
                <div class="uk-cell uk-label" data-theme="${id}" style="${place([c.label[0], c.label[1], c.label[2] || 1, 1])}">
                    <span class="uk-label-num">${String(n + 1).padStart(2, '0')}</span>
                    <span class="uk-label-name">${esc(t.name)}</span>
                    <span class="uk-label-q">${esc(t.q)}</span>
                </div>`);
            }
            t.projects.forEach((pid, i) => {
                const p = PROJECTS[pid];
                const s = 1; // her proje tek hücre; seçili olan çerçeveli
                const [x, y] = c.tiles[i];
                rects.push([x, y, s, s]);
                tileAt[pid] = [x, y, s, s];
                blocks.push(`
                    <a class="uk-cell uk-tile ${p.selected ? 'uk-selected' : 'uk-other'}" href="${p.url}" style="${place([x, y, s, s])};--k:${pk++}"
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

        // svg: yıldızdan yıldıza çizgiler, hücre merkezden merkeze. kareler çizginin üstünde durur,
        // çizgi yalnızca karelerin arasındaki boşlukta görünür. birim = 1 hücre.
        const ctr = ([x, y, w = 1, h = 1]) => [x + w / 2, y + h / 2];
        const seg = ([x1, y1], [x2, y2], extra = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${extra}/>`;
        const givenLines = GIVEN_LINES.map(([a, b]) => seg(ctr(L.stars[a]), ctr(L.stars[b]))).join('');
        // ülker çekirdeğinin kutusu ve merkezi (aşama katmanları buna göre çizilir)
        const sv = Object.values(L.stars).map(s => ctr(s));
        const minX = Math.min(...sv.map(p => p[0])), maxX = Math.max(...sv.map(p => p[0]));
        const minY = Math.min(...sv.map(p => p[1])), maxY = Math.max(...sv.map(p => p[1]));
        const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
        // tam daire: merkezden en uzak yıldıza göre, elmasların dışından geçsin
        const rr = Math.max(...sv.map(([x, y]) => Math.hypot(x - cx, y - cy))) + 0.75;
        const rx = rr, ry = rr;
        // her disiplin kümesi kendi içinde çizgiyle bağlanır, sonra en yakın verilene tek bir çizgiyle tutunur:
        // projeler ayrı bir halka değil, aynı yıldız kümesinin devamı
        const d2 = (p, q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2;
        let kin = '', reach = '', n3 = 0;
        // her köşe kendi projelerine dallanır: köşeden başlayıp her seferinde en yakın projeye uzanan bir ağaç.
        // köşeden çıkan ilk çizgi kesikli, projeler arası düz.
        CORNER_KEYS.forEach(id => {
            const left = THEMES[id].projects.map(p => tileAt[p]).filter(Boolean).map(ctr);
            if (!left.length || !labelAt[id]) return;
            const tree = [ctr(labelAt[id])];
            while (left.length) {
                let bi = 0, bq = tree[0], bd = Infinity;
                left.forEach((p, i) => tree.forEach(q => { const d = d2(p, q); if (d < bd) { bd = d; bi = i; bq = q; } }));
                const p = left.splice(bi, 1)[0];
                if (bq === tree[0]) reach += seg(bq, p, `data-theme="${id}" pathLength="1" style="--n:${n3++}"`);
                else kin += seg(bq, p, `data-theme="${id}"`);
                tree.push(p);
            }
        });
        // üçgenin kenarları: köşeden köşeye ince kesikli
        const tri = L.isDesktop ? CORNER_KEYS.map((k, i) => seg(ctr(labelAt[k]), ctr(labelAt[CORNER_KEYS[(i + 1) % 3]]))).join('') : '';
        // çift çizgisi: proje kenarından proje kenarına, ortasında paylaşılan soru (yalnızca masaüstü)
        const edgePoint = ([x, y, w, h], tx, ty) => {
            const mx = x + w / 2, my = y + h / 2, dx = tx - mx, dy = ty - my;
            const k = Math.min(w / 2 / (Math.abs(dx) || 1e-6), h / 2 / (Math.abs(dy) || 1e-6), 1);
            return [mx + dx * k, my + dy * k];
        };
        // her proje üç köşeye de bağlı: hover'da projeden üç köşeye çizgi, kalınlığı o köşeyle ilişkinin ağırlığı
        const pulls = Object.entries(tileAt).map(([pid, R]) => {
            const w = (PROJECTS[pid] && PROJECTS[pid].w) || [1 / 3, 1 / 3, 1 / 3];
            const sum = w.reduce((a, b) => a + b, 0) || 1;
            const lines = CORNER_KEYS.map((k, i) => {
                const C = labelAt[k];
                if (!C) return '';
                const [cx, cy] = ctr(C), [px, py] = ctr(R);
                const [x1, y1] = edgePoint(R, cx, cy), [x2, y2] = edgePoint(C, px, py);
                const wt = w[i] / sum;
                return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="--wt:${wt.toFixed(3)}" />`;
            }).join('');
            return `<g class="uk-pull" data-p="${pid}">${lines}</g>`;
        }).join('');
        // ortak soru bağlantıları: hep görünür. her soru, iki projenin ortasına en yakın boş 2x1 hücreye oturur
        // (gridde, hiçbir şeyin üstüne binmeden); çizgi projeden soruya, sorudan öbür projeye gider.
        const pairLabels = [];
        const busy = new Set();
        const mark = ([x, y, w = 1, h = 1]) => { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) busy.add((x + i) + ',' + (y + j)); };
        Object.values(L.stars).forEach(mark);
        Object.values(tileAt).forEach(mark);
        Object.values(labelAt).forEach(mark);
        blockers.forEach(bk => bk.rects.forEach(mark));
        const rightEdge = L.isDesktop ? L.intro[0] - 1 : L.cols;
        const freeSlot = (x, y) => x >= 1 && y >= 1 && x + 2 <= rightEdge && y < L.rows - 1 && !busy.has(x + ',' + y) && !busy.has((x + 1) + ',' + y);

        // çevredeki boşluklara birkaç açık soru daha (arşive gider): sabit tohumla, her yüklemede aynı yerde.
        // hiçbir şeye yapışmaz, kenardaki boş halkaya ve sağ sütuna girmez.
        if (L.isDesktop) {
            L.method.forEach(mark); [L.intro, L.aboutPhoto, L.aboutHead, L.about].forEach(r => r && mark(r));
            const near = (x, y) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => busy.has((x + i) + ',' + (y + j)));
            let seed = 45;
            const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
            let added = 0;
            for (let t = 0; t < 600 && added < 6; t++) {
                const x = 1 + Math.floor(rnd() * (L.cols - 2)), y = 1 + Math.floor(rnd() * (L.rows - 2));
                if (near(x, y)) continue;
                mark([x, y]);
                added++;
                pairLabels.push(`<a class="uk-cell uk-tile uk-open uk-scatter" href="#archive" data-theme="unseen" style="${place([x, y])}" aria-label="Open questions in the archive" data-cursor="question"></a>`);
            }
        }
        // 03 imagine otherwise: her köşenin projeleri, merkezlerinden yıldız gibi birbirine bağlanır (küçük takımyıldızlar)
        let rays = '', rn = 0;
        CORNER_KEYS.forEach(id => {
            const left = THEMES[id].projects.map(p => tileAt[p]).filter(Boolean).map(ctr);
            if (!left.length) return;
            const tree = [left.shift()];
            while (left.length) {
                let bi = 0, bq = tree[0], bd = Infinity;
                left.forEach((p, i) => tree.forEach(q => { const dd = d2(p, q); if (dd < bd) { bd = dd; bi = i; bq = q; } }));
                const p = left.splice(bi, 1)[0];
                rays += `<line x1="${bq[0]}" y1="${bq[1]}" x2="${p[0]}" y2="${p[1]}" pathLength="1" style="--n:${rn++}" />`;
                tree.push(p);
            }
            tree.forEach(([x, y]) => { rays += `<circle cx="${x}" cy="${y}" r="${(4.5 / cell).toFixed(4)}" />`; });
        });
        const stageLayers = `
            <g class="uk-st uk-st-question"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" /></g>
            <g class="uk-st uk-st-listen">
                <ellipse cx="${cx}" cy="${cy}" rx="${rx + 0.9}" ry="${ry + 0.9}" />
                <ellipse cx="${cx}" cy="${cy}" rx="${rx + 1.9}" ry="${ry + 1.9}" />
                <line x1="0" y1="${cy}" x2="${L.isDesktop ? L.intro[0] - 0.5 : L.cols}" y2="${cy}" />
                <line x1="${cx}" y1="0" x2="${cx}" y2="${L.rows}" />
            </g>`;
        mount.classList.toggle('is-first', !mount.dataset.shown);
        mount.dataset.shown = '1';
        mount.innerHTML = `
            <div class="uk-grid">
                <svg class="uk-lines uk-lines-back" viewBox="0 0 ${L.cols} ${L.rows}" preserveAspectRatio="none" aria-hidden="true">
                    ${stageLayers}
                    <g class="uk-tri">${tri}</g>
                    <g class="uk-given">${givenLines}</g>
                    <g class="uk-kin">${kin}${reach}</g>
                    <g class="uk-pulls">${pulls}</g>
                </svg>
                <svg class="uk-lines uk-lines-front" viewBox="0 0 ${L.cols} ${L.rows}" preserveAspectRatio="none" aria-hidden="true">
                    <g class="uk-st uk-st-diverge">${rays}</g>
                </svg>
                ${blocks.join('')}
                ${pairLabels.join('')}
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
            const best = [Math.max(0, left), Math.max(0, top)];
            preview.style.left = best[0] + 'px';
            preview.style.top = best[1] + 'px';
            preview.classList.add('is-on');
        }

        function setActiveTheme(themeId) {
            mount.classList.toggle('has-focus', !!themeId);
            mount.querySelectorAll('[data-theme]').forEach(el => {
                el.classList.toggle('is-focus', el.getAttribute('data-theme') === themeId);
            });
        }

        // proje hover'ı: yalnızca o proje öne çıkar
        function setFocusProject(id) {
            mount.classList.toggle('has-focus', !!id);
            mount.querySelectorAll('[data-theme]').forEach(el => {
                el.classList.toggle('is-focus', !!id && el.getAttribute('data-uk-project') === id);
            });
            mount.querySelectorAll('.uk-pull').forEach(g => g.classList.toggle('is-on', !!id && g.dataset.p === id));
        }
        mount.querySelectorAll('.uk-tile[data-uk-project]').forEach(el => {
            const id = el.getAttribute('data-uk-project');
            const on = () => setFocusProject(id);
            const off = () => setFocusProject(null);
            el.addEventListener('mouseenter', on);
            el.addEventListener('focus', on);
            el.addEventListener('mouseleave', off);
            el.addEventListener('blur', off);
        });

        mount.querySelectorAll('.uk-label, .uk-open[data-theme]').forEach(el => {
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
