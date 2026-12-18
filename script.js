document.addEventListener('DOMContentLoaded', () => {
    // geçici olarak arşive alınan projeler — bütün dosyalar, görseller ve veriler diskte duruyor.
    // bir id'yi bu set'ten silersen proje portfolyonun her yerinde anında geri gelir.
    const ARCHIVED_PROJECT_IDS = new Set(['sprouting-garden', 'wood-weave']);
    window.ARCHIVED_PROJECT_IDS = ARCHIVED_PROJECT_IDS;

    // url çubuğundan sondaki /index.html'i at, url hep temiz kalsın (ör. https://elifsugenc.github.io/ ya da /#constellation)
    try {
        if (window.location.pathname.endsWith('/index.html') || window.location.pathname.endsWith('index.html')) {
            const cleanPath = window.location.pathname.replace(/(^|\/)index\.html$/, '$1') || '/';
            history.replaceState(null, '', cleanPath + window.location.search + window.location.hash);
        }
    } catch (_) {}

    const tabButtons = document.querySelectorAll('.tab-button');
    const tabContents = document.querySelectorAll('.tab-content');
    const projectJumpBtn = document.querySelector('.go-to-projects');
    const cursorWrapper = document.getElementById('cursor-wrapper');
    const customCursor = document.getElementById('custom-cursor');

    // tarayıcının kendi tooltip'lerini (siyah kutular) bütün belgeden kaldır
    function stripNativeTooltips() {
        document.querySelectorAll('[title]').forEach(el => el.removeAttribute('title'));
    }
    stripNativeTooltips();
    try {
        new MutationObserver((mutations) => {
            for (const m of mutations) {
                if (m.type === 'attributes' && m.attributeName === 'title' && m.target.hasAttribute('title')) {
                    m.target.removeAttribute('title');
                } else if (m.type === 'childList') {
                    m.target.querySelectorAll?.('[title]')?.forEach(el => el.removeAttribute('title'));
                }
            }
        }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['title'] });
    } catch (_) {}

    // özel imleç & proje önizleme takibi
    if (cursorWrapper && customCursor) {
        let cursorX = 0, cursorY = 0, cursorTicking = false;
        document.addEventListener('mousemove', (e) => {
            cursorX = e.clientX;
            cursorY = e.clientY;
            if (!cursorTicking) {
                requestAnimationFrame(() => {
                    cursorWrapper.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0) translate(-50%, -50%)`;
                    cursorTicking = false;
                });
                cursorTicking = true;
            }
        }, { passive: true });

        // şu anki gözlemevi durumuna göre hedefin aktif mekansal etkileşimli eleman olup olmadığına bak
        function isSpatialInteractive(target) {
            if (!target) return false;
            const homeStage = document.getElementById('hq-constellation-sky');
            const state = (homeStage && homeStage.getAttribute('data-state')) || 'cluster';

            if (state === 'cluster') {
                // küme durumunda yuvarlak yıldız çekirdekleri, cluster-brand-node, merope ve kontrol butonları etkileşimli:
                if (target.closest('.cs-caption-block, .cs-caption, .cs-orbit-ring')) {
                    return false;
                }
                return !!target.closest('.cs-core, .cluster-brand-node, #cluster-brand-node, #merope-star-node, .merope-star, .cluster-transition-btn, #hq-cluster-toggle-pill');
            } else {
                // takımyıldız durumunda:
                // etiketler, başlıklar, anahtar kelimeler, yörünge çerçeveleri ve gizli küme elemanları hariç
                if (target.closest('.cluster-star-visual, .merope-cluster-view, .node-label, .node-header, .node-title, .node-keywords, .node-orbit-rig, .center-ring, .relation-theme-badge')) {
                    return false;
                }
                return !!target.closest('.constellation-map .node-visual, .constellation-map .node-hover-card, .constellation-map .c-axis-link, .constellation-map .c-corner-node, .cluster-brand-node, #cluster-brand-node, .constellation-design-approach-node, #constellation-design-approach-node, #merope-star-node, .merope-star, .cluster-transition-btn, #hq-cluster-toggle-pill');
            }
        }

        // bütün portfolyoda hedef eleman tıklanabilir/etkileşimli mi bak
        function isClickable(target) {
            if (!target || target === document.body || target === document.documentElement) return false;
            if (isSpatialInteractive(target)) return true;

            // filtreyle sönmüş ya da aktif filtreye uymayan kutuları asla tıklanabilir/hover'lanabilir sayma
            if (target.closest('.is-filter-muted, .has-active-filter .sq-project-tile:not(.is-filter-match)')) {
                return false;
            }

            // etiketlerin üstündeyken imleç düz mavi nokta kalsın (soru işaretine dönmesin)
            if (target.closest('.archive-tag-btn, .archive-project-btn, .a-tag, .a-project-pill, .archive-pill, .archive-tag-list, .archive-filter-track-wrap, .archive-filter-row, .archive-filter-bar, .archive-entry-tags, .tag, .detail-tag, .filter-chip, [data-cursor="dot"]')) {
                return false;
            }

            const clickableAncestor = target.closest(
                'a, button, input, select, textarea, label, summary, details, [role="button"], [role="link"], [tabindex]:not([tabindex="-1"]), ' +
                '.project-card, .radial-dot, .hq-card, .hq-star-node, .wwh-btn-learn, .wwh-btn, .wwh-reopen-circle, ' +
                '.tag, .tab-button, .dir-btn, .hq-view-btn, .m-tri-node-group, .m-tri-tag-group, .m-tri-center-group, .m-tri-edge-group, ' +
                '.m-lens-btn, .hq-explore-all-btn, .cluster-transition-btn, .hq-cluster-toggle-pill, .merope-close-btn, .merope-foot-cta, ' +
                '.cluster-state-btn, .merope-modal-backdrop, .c-axis-link, .c-corner-node, .relation-theme-badge, [data-cursor="question"], ' +
                '.portfolio-filter-item, .methodology-card, .wwh-modal-close, .modal-close, .cluster-brand-node, .merope-star, ' +
                '.c-approach-core, .center-core, #constellation-center-btn, .constellation-center, .cs-core, .node-visual, .card-external-arrow, ' +
                '.filter-chip, .contact-link, .back-btn, .jump-btn, .prev-proj, .next-proj, .close-detail, .detail-tag, ' +
                '.m-lang-btn, .c-axis-hit, .card-action-btn, [onclick], [data-tab], [data-id], [data-pole], [data-target]'
            );
            if (clickableAncestor) return true;

            return false;
        }

        // eleman görsel ya da görsel kutusu mu bak
        function isImage(target) {
            if (!target || target === document.body || target === document.documentElement) return false;
            if (target.closest('.is-filter-muted, .has-active-filter .sq-project-tile:not(.is-filter-match)')) {
                return false;
            }
            if (target.closest('a[href], .sq-project-tile, .sq-tile-link, .hq-card, .hq-card-link, .project-card, .constellation-node')) {
                return false;
            }
            return !!target.closest(
                'img:not(.brand-logo-gif):not([src*="favicon"]):not(.sq-tile-img):not(.hq-card-img), ' +
                '.modal-img-wrap, .zoomable-image-container, ' +
                '.image-lightbox, .lightbox-overlay, .lightbox-modal, #universal-lightbox, ' +
                '.lightbox-content-box, .lightbox-img-wrapper, #lightbox-img, .lightbox-img'
            );
        }

        // tıklanabilir elemanlar ve görseller için hover efekti
        document.addEventListener('mouseover', (e) => {
            if (!e.target) return;

            // sönük ya da uymayan kutunun üstündeyse imleci sıfırla ve hemen çık
            if (e.target.closest && e.target.closest('.is-filter-muted, .has-active-filter .sq-project-tile:not(.is-filter-match)')) {
                customCursor.classList.remove('cursor-hover', 'cursor-question', 'cursor-project', 'cursor-img-hover');
                cursorWrapper.classList.remove('cursor-spatial');
                return;
            }

            if (isImage(e.target)) {
                customCursor.classList.remove('cursor-hover', 'cursor-question', 'cursor-project');
                customCursor.classList.add('cursor-img-hover');
                cursorWrapper.classList.remove('cursor-spatial');
                return;
            } else {
                customCursor.classList.remove('cursor-img-hover');
            }

            const spatial = isSpatialInteractive(e.target);
            if (spatial) {
                cursorWrapper.classList.add('cursor-spatial');
            } else {
                cursorWrapper.classList.remove('cursor-spatial');
            }

            if (spatial || isClickable(e.target)) {
                customCursor.classList.add('cursor-hover', 'cursor-question');
            } else {
                customCursor.classList.remove('cursor-hover', 'cursor-question', 'cursor-project');
            }
        });

        document.addEventListener('mouseout', (e) => {
            const rel = e.relatedTarget;
            if (!rel || !isImage(rel)) {
                customCursor.classList.remove('cursor-img-hover');
            }
            if (!rel || (!isSpatialInteractive(rel) && !isClickable(rel))) {
                customCursor.classList.remove('cursor-hover', 'cursor-question', 'cursor-project');
                cursorWrapper.classList.remove('cursor-spatial');
            }
        });

        document.addEventListener('mouseleave', () => {
            cursorWrapper.style.opacity = '0';
        });

        document.addEventListener('mouseenter', () => {
            cursorWrapper.style.opacity = '1';
        });

        // html5'in kendi sürükleme hayaletini ve sistemin kopyala artı (+) imlecini engelle
        window.addEventListener('dragstart', (e) => {
            e.preventDefault();
            return false;
        }, { passive: false });
    }

    // mimari proje kartları veri deposu
    const projectCards = Array.from(document.querySelectorAll('.project-card'));

    // =========================================================
    // ÜLKER / M45 & MEKANSAL TAKIMYILDIZ AYARLARI
    // =========================================================
    const PLEIADES_CONFIG = {
        clusterMeta: {
            name: 'MESSIER 45 // ÜLKER CLUSTER',
            catalog: 'M45 / NGC 1432',
            constellation: 'TAURUS (THE BULL)',
            coordinates: 'RA 03h 47m 24s · DEC +24° 07′ 00″',
            distance: '444 LIGHT-YEARS (136 PC)',
            epoch: 'J2000.0'
        },
        stars: [
            {
                starId: 'alcyone',
                starName: 'Alcyone',
                bayer: 'η Tauri',
                mag: '2.87 mag',
                targetId: 'eg-center',
                title: 'ELIFSU GENÇ (EG.)',
                role: 'Practice Center · Spatial Inquiry',
                type: 'author',
                url: '#about',
                clusterX: 280,
                clusterY: 435,
                triangleX: 97,
                triangleY: 71,
                description: 'Practice nexus: Architectural research, critical spatial inquiry, and living archives.'
            },
            {
                starId: 'maia',
                starName: 'Maia',
                bayer: '20 Tauri',
                mag: '3.87 mag',
                targetId: 'emek-museum',
                projNum: '01',
                title: 'EMEK MUSEUM',
                type: 'project',
                clusterX: 520,
                clusterY: 345,
                triangleX: 380,
                triangleY: 250,
                description: 'Spatial justice & counter-monument spatializing hidden civic labor.'
            },
            {
                starId: 'electra',
                starName: 'Electra',
                bayer: '17 Tauri',
                mag: '3.72 mag',
                targetId: 'stray',
                projNum: '02',
                title: 'STRAY',
                type: 'project',
                clusterX: 710,
                clusterY: 455,
                triangleX: 560,
                triangleY: 160,
                description: 'Responsive urban feline sanctuary questioning non-human agency and temporal pauses.'
            },
            {
                starId: 'asterope',
                starName: 'Asterope',
                bayer: '21 Tauri',
                mag: '5.76 mag',
                targetId: 'bajo-la-fresca',
                projNum: '07',
                title: 'BAJO LA FRESCA',
                type: 'project',
                clusterX: 525,
                clusterY: 215,
                triangleX: 410,
                triangleY: 595,
                description: 'Spatial installation & material study questioning how we highlight beauty without stealing its spotlight.'
            },
            {
                starId: 'taygeta',
                starName: 'Taygeta',
                bayer: '19 Tauri',
                mag: '4.30 mag',
                targetId: 'the-earthen',
                projNum: '10',
                title: 'THE EARTHEN',
                type: 'project',
                clusterX: 645,
                clusterY: 260,
                triangleX: 605,
                triangleY: 435,
                description: 'Tactile soil & mud sanctuary linking earth’s regenerative cycles to human physical and spiritual wellbeing.'
            },
            {
                starId: 'celaeno',
                starName: 'Celaeno',
                bayer: '16 Tauri',
                mag: '5.45 mag',
                targetId: 'bio-decay',
                projNum: '11',
                title: 'BIO-DECAY',
                type: 'project',
                clusterX: 720,
                clusterY: 345,
                triangleX: 750,
                triangleY: 500,
                description: 'Circular biopolymers confronting petrochemical permanence.'
            },
            {
                starId: 'merope',
                starName: 'Merope',
                bayer: '23 Tauri',
                mag: '4.14 mag',
                targetId: 'merope-story',
                title: 'THE HIDDEN SISTER',
                role: '&Uuml;lker &amp; Methodology Core',
                type: 'story',
                clusterX: 470,
                clusterY: 515,
                triangleX: 500,
                triangleY: 460,
                subtle: true,
                description: 'While only six or seven stars of Ülker are typically visible to the naked eye, the cluster actually contains over a thousand stars.'
            }
        ],
        vertexAssociations: {
            'critical-inquiry': {
                name: 'CRITICAL INQUIRY',
                badge: 'APEX // VERTEX 01',
                projects: ['emek-museum', 'stray', 'sprouting-garden']
            },
            'contextual-research': {
                name: 'CONTEXTUAL RESEARCH',
                badge: 'BASE-LEFT // VERTEX 02',
                projects: ['chronoclines', 'millieu', 'bajo-la-fresca', 'ara-sira', 'fire-escape-simulation']
            },
            'experimental-thinking': {
                name: 'EXPERIMENTAL THINKING',
                badge: 'BASE-RIGHT // VERTEX 03',
                projects: ['wood-weave', 'the-earthen', 'bio-decay']
            }
        }
    };

    const PLEIADES_STARS_BY_TARGET = {};
    PLEIADES_CONFIG.stars.forEach(s => {
        PLEIADES_STARS_BY_TARGET[s.targetId] = s;
    });

    // =========================================================
    // ETKİLEŞİMLİ MEKANSAL TAKIMYILDIZ — 12 PROJENİN HEPSİ
    // =========================================================
    const CONSTELLATION_PROJECTS = [
        {
            id: 'emek-museum',
            num: '01',
            title: 'EMEK MUSEUM',
            question: 'What light costs?',
            keywords: ['Collective Memory', 'Narratives', 'Spatial Justice'],
            year: '2026',
            medium: 'Design',
            url: './projects/emek-museum/',
            img: './assets/emek-museum-cover.jpg',
            color: '#38bdf8',
            colorRgb: '56, 189, 248',
            accent2: '#60a5fa',
            accent2Rgb: '96, 165, 250',
            darkBg: '#071524',
            darkBgRgb: '7, 21, 36',
            isAward: false,
            x: 380,
            y: 250,
            labelPos: 'left',
            cardDir: 'card-left',
            yearPos: 'year-top'
        },
        {
            id: 'stray',
            num: '02',
            title: 'STRAY',
            question: 'Is doing nothing doing something?',
            keywords: ['Presence', 'Traces', 'Participation'],
            year: '2025',
            medium: 'Interactive Installation',
            url: './projects/stray/',
            img: './assets/stray-project.png',
            color: '#10b981',
            colorRgb: '16, 185, 129',
            accent2: '#f43f5e',
            accent2Rgb: '244, 63, 94',
            darkBg: '#0a1812',
            darkBgRgb: '10, 24, 18',
            isAward: true,
            x: 560,
            y: 160,
            labelPos: 'right',
            cardDir: 'card-right',
            yearPos: 'year-top'
        },
        {
            id: 'chronoclines',
            num: '04',
            title: 'CHRONOCLINES',
            question: 'Can a city exhibit itself?',
            keywords: ['Time', 'Transformation', 'Memory'],
            year: '2025',
            medium: 'Generative Art',
            url: './projects/chronoclines/',
            img: './assets/chronoclines-cover.jpg',
            color: '#ea580c',
            colorRgb: '234, 88, 12',
            accent2: '#f59e0b',
            accent2Rgb: '245, 158, 11',
            darkBg: '#1a0e07',
            darkBgRgb: '26, 14, 7',
            isAward: false,
            x: 340,
            y: 405,
            labelPos: 'left',
            cardDir: 'card-left',
            yearPos: 'year-right'
        },
        {
            id: 'millieu',
            num: '05',
            title: 'MILLIEU',
            question: 'How does a culinary ritual shape a social atmosphere?',
            keywords: ['Culinary Interior', 'Spatial Branding', 'Amphitheatre'],
            year: '2026',
            medium: 'Culinary Interior',
            url: './projects/millieu/',
            img: './assets/millieu-cover.png',
            color: '#f43f5e',
            colorRgb: '244, 63, 94',
            accent2: '#fbbf24',
            accent2Rgb: '251, 191, 36',
            darkBg: '#19060e',
            darkBgRgb: '25, 6, 14',
            isAward: false,
            x: 315,
            y: 490,
            labelPos: 'left',
            cardDir: 'card-left',
            yearPos: 'year-left'
        },
        {
            id: 'sprouting-garden',
            num: '06',
            title: 'SPROUTING GARDEN',
            question: 'Can we build without displacing life?',
            keywords: ['Ecology', 'Living Architecture', 'Nonhuman'],
            year: '2024',
            medium: 'Bio-Materials',
            url: './projects/sprouting-garden/',
            img: './assets/sprouting-garden-cover.png',
            color: '#22c55e',
            colorRgb: '34, 197, 94',
            accent2: '#fbbf24',
            accent2Rgb: '251, 191, 36',
            darkBg: '#08170b',
            darkBgRgb: '8, 23, 11',
            isAward: true,
            x: 580,
            y: 270,
            labelPos: 'right',
            cardDir: 'card-right',
            yearPos: 'year-top'
        },
        {
            id: 'bajo-la-fresca',
            num: '07',
            title: 'BAJO LA FRESCA',
            question: 'How do you highlight beauty without stealing its spotlight?',
            keywords: ['Climatic Comfort', 'Ephemeral Space', 'Ecology'],
            year: '2026',
            medium: 'Spatial Installation',
            url: './projects/bajo-la-fresca/',
            img: './assets/bajo-la-fresca-hero.jpg',
            color: '#ea580c',
            colorRgb: '234, 88, 12',
            accent2: '#fbbf24',
            accent2Rgb: '251, 191, 36',
            darkBg: '#1a0d06',
            darkBgRgb: '26, 13, 6',
            isAward: false,
            x: 410,
            y: 595,
            labelPos: 'right',
            cardDir: 'card-right',
            yearPos: 'year-left'
        },
        {
            id: 'wood-weave',
            num: '08',
            title: 'WOOD WEAVE',
            question: 'When does waste become a place?',
            keywords: ['Waste Architecture', 'Community', 'Making'],
            year: '2024',
            medium: 'Spatial Design',
            url: './projects/wood-weave/',
            img: './assets/wood-weave-cover.png',
            color: '#d97706',
            colorRgb: '217, 119, 6',
            accent2: '#f59e0b',
            accent2Rgb: '245, 158, 11',
            darkBg: '#181006',
            darkBgRgb: '24, 16, 6',
            isAward: false,
            x: 595,
            y: 655,
            labelPos: 'right',
            cardDir: 'card-right',
            yearPos: 'year-top'
        },
        {
            id: 'ara-sira',
            num: '09',
            title: 'ARA-SIRA',
            question: 'Can one space hold both play and quiet?',
            keywords: ['Play', 'Community', 'Construction'],
            year: '2024',
            medium: 'Editorial Design',
            url: './projects/ara-sira/',
            img: './assets/ara-sira-cover.jpg?v=20261104-hq',
            color: '#818cf8',
            colorRgb: '129, 140, 248',
            accent2: '#38bdf8',
            accent2Rgb: '56, 189, 248',
            darkBg: '#0f0f24',
            darkBgRgb: '15, 15, 36',
            isAward: false,
            x: 330,
            y: 655,
            labelPos: 'bottom',
            cardDir: 'card-left',
            yearPos: 'year-bottom'
        },
        {
            id: 'the-earthen',
            num: '10',
            title: 'THE EARTHEN',
            question: 'Is there life because there is death?',
            keywords: ['Earth & Wellbeing', 'Soil Cycles', 'Tactile Grounding'],
            year: '2026',
            medium: 'Soil & Clay',
            url: './projects/the-earthen/',
            img: './assets/the-earthen-cover.png',
            color: '#c2410c',
            colorRgb: '194, 65, 12',
            accent2: '#d97706',
            accent2Rgb: '217, 119, 6',
            darkBg: '#170a04',
            darkBgRgb: '23, 10, 4',
            isAward: false,
            x: 605,
            y: 435,
            labelPos: 'bottom',
            cardDir: 'card-right',
            yearPos: 'year-top'
        },
        {
            id: 'bio-decay',
            num: '11',
            title: 'BIO-DECAY',
            question: 'How many microplastics can we eat in a day?',
            keywords: ['Time', 'Transformation', 'Microplastics'],
            year: '2025',
            medium: 'Bio-Materials',
            url: './projects/bio-decay/',
            img: './assets/bio-decay-render-cover.jpg',
            color: '#84cc16',
            colorRgb: '132, 204, 22',
            accent2: '#eab308',
            accent2Rgb: '234, 179, 8',
            darkBg: '#111804',
            darkBgRgb: '17, 24, 4',
            isAward: true,
            x: 750,
            y: 500,
            labelPos: 'right',
            cardDir: 'card-left',
            yearPos: 'year-bottom'
        },
        {
            id: 'fire-escape-simulation',
            num: '12',
            title: 'FIRE ESCAPE SIMULATION',
            titleDisplay: '<span class="title-line">FIRE&nbsp;ESCAPE</span><span class="title-line">SIMULATION</span>',
            question: 'Can you escape the fire?',
            keywords: ['Egress Dynamics', 'Simulation', 'Spatial Panic'],
            year: '2026',
            medium: 'Simulation',
            url: './projects/fire-escape-simulation/',
            img: './assets/fire-escape-wip.svg',
            color: '#ef4444',
            colorRgb: '239, 68, 68',
            accent2: '#f97316',
            accent2Rgb: '249, 115, 22',
            darkBg: '#1a0606',
            darkBgRgb: '26, 6, 6',
            isAward: false,
            x: 230,
            y: 600,
            labelPos: 'left',
            cardDir: 'card-right',
            yearPos: 'year-top'
        }
    ];

    // ikincil kavramsal bağlar (seçilmiş birebir tematik bağlantılar)
    const CONSTELLATION_RELATIONS = [
        {
            from: 'emek-museum',
            to: 'fire-escape-simulation',
            themeLine1: 'DISASTER IS',
            themeLine2: 'NEVER NATURAL',
            curve: 'M 380 250 Q 280 410 230 600',
            labelX: 280,
            labelY: 418,
            badgeW: 140,
            badgeH: 28
        },
        {
            from: 'stray',
            to: 'the-earthen',
            themeLine1: 'CARE · PAUSE',
            themeLine2: 'NONHUMAN AGENCY',
            curve: 'M 560 160 Q 640 290 605 435',
            labelX: 620,
            labelY: 290,
            badgeW: 136,
            badgeH: 28
        },
        {
            from: 'sprouting-garden',
            to: 'bio-decay',
            themeLine1: 'BIO-MATERIALS',
            themeLine2: 'ECOLOGICAL CYCLES',
            curve: 'M 580 270 Q 695 375 750 500',
            labelX: 695,
            labelY: 375,
            badgeW: 136,
            badgeH: 28
        },
        {
            from: 'sprouting-garden',
            to: 'bajo-la-fresca',
            themeLine1: 'CLIMATIC COMFORT',
            themeLine2: 'LIVING ECOLOGIES',
            curve: 'M 580 270 Q 470 410 410 595',
            labelX: 475,
            labelY: 415,
            badgeW: 136,
            badgeH: 28
        },
        {
            from: 'wood-weave',
            to: 'ara-sira',
            themeLine1: 'MAKING · COMMUNITY',
            themeLine2: 'CONSTRUCTION',
            curve: 'M 595 655 Q 460 690 330 655',
            labelX: 460,
            labelY: 678,
            badgeW: 136,
            badgeH: 28
        }
    ];

    // özel işaretler için seçili işler
    const SELECTED_TITLES = new Set([
        "THE EARTHEN",
        "EMEK MUSEUM",
        "BIO-DECAY",
        "STRAY",
        "YOU WERE HERE."
    ]);

    const SELECTED_PROJECT_IDS = new Set([
        'emek-museum',
        'stray',
        'the-earthen',
        'bio-decay',
        'you-were-here'
    ]);

    let hasEgIntroPulsed = false;
    let isTransitioning = false;
    let cornersPulseTimeout = null;
    let morphingEntranceTimeout = null;

    // küme (ülker M45) ile takımyıldız (12 proje) arası geçiş
    function setConstellationState(container, targetState, updateHash = true) {
        if (!container) return;
        const stage = container.querySelector('.constellation-stage') || container;
        const current = container.getAttribute('data-state');
        if (current === targetState || isTransitioning) return;

        isTransitioning = true;
        const isTargetConstellation = (targetState === 'constellation');
        const homeStage = document.getElementById('hq-constellation-sky');

        // url hash'ini eşitle: küme için temiz kök, takımyıldız için #constellation
        if (updateHash) {
            try {
                if (isTargetConstellation) {
                    if (window.location.hash !== '#constellation') {
                        history.pushState(null, '', '#constellation');
                    }
                } else {
                    if (window.location.hash === '#constellation' || window.location.hash === '#projects') {
                        history.pushState(null, '', window.location.pathname + window.location.search);
                    }
                }
            } catch (_) {}
        }

        // 3 köşede hafif nabız vurgusu (takımyıldıza girince 3-4 kere)
        if (cornersPulseTimeout) {
            clearTimeout(cornersPulseTimeout);
            cornersPulseTimeout = null;
        }
        container.classList.remove('corners-intro-pulsing');

        // dönüşerek giriş durumunu yönet
        if (morphingEntranceTimeout) {
            clearTimeout(morphingEntranceTimeout);
            morphingEntranceTimeout = null;
        }
        container.classList.remove('is-morphing-entrance');
        if (stage) stage.classList.remove('is-morphing-entrance');
        if (homeStage) homeStage.classList.remove('is-morphing-entrance');

        if (isTargetConstellation) {
            // keyframe animasyonu yumuşak başlasın diye reflow zorla
            void container.offsetWidth;
            container.classList.add('corners-intro-pulsing', 'is-morphing-entrance');
            if (stage) stage.classList.add('is-morphing-entrance');
            if (homeStage) homeStage.classList.add('is-morphing-entrance');

            cornersPulseTimeout = setTimeout(() => {
                if (container) {
                    container.classList.remove('corners-intro-pulsing');
                }
            }, 4200);

            morphingEntranceTimeout = setTimeout(() => {
                if (container) container.classList.remove('is-morphing-entrance');
                if (stage) stage.classList.remove('is-morphing-entrance');
                if (homeStage) homeStage.classList.remove('is-morphing-entrance');
                morphingEntranceTimeout = null;
            }, 2700);
        }

        // kutu ve sahnedeki durum özelliklerini güncelle
        container.setAttribute('data-state', targetState);
        stage.setAttribute('data-state', targetState);

        if (homeStage) {
            homeStage.setAttribute('data-state', targetState);
        }
        if (typeof setActive === 'function' && currentTabId === 'main') {
            setActive(isTargetConstellation ? 'projects' : 'main');
        }

        // bütün geçiş butonlarının yazı ve ikonlarını güncelle
        document.querySelectorAll('.cluster-transition-btn, #hq-cluster-toggle-pill').forEach(btn => {
            const icon = btn.querySelector('.ctb-icon, .c-toggle-glyph');
            const label = btn.querySelector('.ctb-text, .c-toggle-label');
            if (isTargetConstellation) {
                if (icon) icon.innerHTML = '&#x2190;';
                if (label) label.textContent = 'BACK TO CLUSTER';
            } else {
                if (icon) icon.innerHTML = '&#x2b;';
                if (label) label.textContent = 'EXPLORE CONSTELLATION ↗';
            }
        });

        // durum etiketini güncelle
        const statusLabel = document.getElementById('pleiades-status-label');
        if (statusLabel) {
            statusLabel.textContent = isTargetConstellation
                ? 'CONSTELLATION STATE • ALL PROJECTS'
                : 'CLUSTER STATE • ÜLKER / M45 (7 STARS)';
        }

        // 1. seçili 5 proje yıldızını yumuşakça kaydır
        const stageWidth = 1000;
        const stageHeight = 750;

        container.querySelectorAll('.constellation-node.is-cluster-star').forEach(node => {
            const targetX = isTargetConstellation
                ? parseFloat(node.getAttribute('data-triangle-x'))
                : parseFloat(node.getAttribute('data-cluster-x'));
            const targetY = isTargetConstellation
                ? parseFloat(node.getAttribute('data-triangle-y'))
                : parseFloat(node.getAttribute('data-cluster-y'));

            node.style.left = (targetX / stageWidth * 100).toFixed(2) + '%';
            node.style.top = (targetY / stageHeight * 100).toFixed(2) + '%';
        });

        // 2. alcyone / logo düğümünü yumuşakça kaydır (küme merkezinden takımyıldızda sol üste)
        const brandNode = container.querySelector('[id="cluster-brand-node"], [id="constellation-center-btn"]');
        if (brandNode) {
            const targetX = isTargetConstellation
                ? parseFloat(brandNode.getAttribute('data-triangle-x'))
                : parseFloat(brandNode.getAttribute('data-cluster-x'));
            const targetY = isTargetConstellation
                ? parseFloat(brandNode.getAttribute('data-triangle-y'))
                : parseFloat(brandNode.getAttribute('data-cluster-y'));

            brandNode.style.left = (targetX / stageWidth * 100).toFixed(2) + '%';
            brandNode.style.top = (targetY / stageHeight * 100).toFixed(2) + '%';
        }

        // 3. merope'yi yumuşakça kaydır (gizli kardeş -> tasarım yaklaşımı ağırlık merkezi)
        const meropeNode = container.querySelector('[id="merope-star-node"], .constellation-design-approach-node');
        if (meropeNode) {
            const targetX = isTargetConstellation
                ? parseFloat(meropeNode.getAttribute('data-triangle-x') || 500)
                : parseFloat(meropeNode.getAttribute('data-cluster-x') || 470);
            const targetY = isTargetConstellation
                ? parseFloat(meropeNode.getAttribute('data-triangle-y') || 460)
                : parseFloat(meropeNode.getAttribute('data-cluster-y') || 515);

            meropeNode.style.left = (targetX / stageWidth * 100).toFixed(2) + '%';
            meropeNode.style.top = (targetY / stageHeight * 100).toFixed(2) + '%';
        }

        // geçiş süresinden sonra kilidi aç (350ms, buton hemen tepki versin)
        setTimeout(() => {
            isTransitioning = false;
        }, 350);
    }

    function toggleConstellationState(container) {
        if (!container) return;
        const current = container.getAttribute('data-state') || 'cluster';
        const target = (current === 'cluster') ? 'constellation' : 'cluster';
        setConstellationState(container, target);
    }

    window.togglePortfolioConstellationState = function() {
        const homeSky = document.getElementById('hq-constellation-sky');
        if (homeSky) {
            const mapEl = homeSky.querySelector('.constellation-map');
            if (mapEl) toggleConstellationState(mapEl);
        }
    };

    // =========================================================
    // GELİNEN YERİ TAKİP & BÜTÜN SEKMELERDE GÜVENLİ DÖNÜŞ
    // =========================================================
    function getPortfolioCurrentOrigin() {
        const curTab = window.currentTabId || (typeof currentTabId !== 'undefined' ? currentTabId : 'main') || 'main';
        if (curTab === 'main') {
            const homeSky = document.getElementById('hq-constellation-sky');
            const isConstellation = homeSky && homeSky.getAttribute('data-state') === 'constellation';
            const hash = (window.location.hash || '').replace(/^#/, '').trim();
            if (isConstellation || hash === 'constellation' || hash === 'projects') {
                return 'constellation';
            }
            return 'cluster';
        }
        return curTab;
    }
    window.getPortfolioCurrentOrigin = getPortfolioCurrentOrigin;

    function savePortfolioReturnState() {
        try {
            const origin = getPortfolioCurrentOrigin();
            const scrollY = window.scrollY || window.pageYOffset || 0;
            const tab = (origin === 'constellation' || origin === 'cluster') ? 'main' : origin;
            const state = (origin === 'constellation') ? 'constellation' : 'cluster';

            sessionStorage.setItem('portfolio_return_scroll', String(scrollY));
            sessionStorage.setItem('portfolio_return_tab', tab);
            sessionStorage.setItem('portfolio_return_state', state);
            sessionStorage.setItem('portfolio_return_origin', origin);

            let returnUrl = window.location.href.split('#')[0];
            if (origin === 'constellation') {
                returnUrl += '#constellation';
            } else if (origin !== 'cluster') {
                returnUrl += '#' + origin;
            }
            sessionStorage.setItem('portfolio_return_url', returnUrl);
            sessionStorage.setItem('portfolio_return_active', 'true');
        } catch (err) {}
    }
    window.savePortfolioReturnState = savePortfolioReturnState;

    function navigateToProject(targetHref) {
        if (!targetHref) return;
        savePortfolioReturnState();

        let url = targetHref;
        if (!url.includes('/')) {
            url = './projects/' + url + '/';
        }

        window.location.href = url;
    }
    window.navigateToProject = navigateToProject;

    function renderConstellation(targetContainer = document.getElementById('pleiades-stage-mount'), initialState = 'cluster') {
        if (!targetContainer) return null;
        targetContainer.innerHTML = '';

        const stageWidth = 1000;
        const stageHeight = 750;
        const centerX = 500;
        const centerY = 460;

        const isClusterInitial = (initialState === 'cluster');

        const container = document.createElement('div');
        container.className = 'constellation-map';
        container.setAttribute('data-state', initialState);

        // proje başına bağların dizinini önceden kur
        const relationsByProj = {};
        CONSTELLATION_RELATIONS.forEach((rel, rIdx) => {
            if (!relationsByProj[rel.from]) relationsByProj[rel.from] = [];
            if (!relationsByProj[rel.to]) relationsByProj[rel.to] = [];
            relationsByProj[rel.from].push({ ...rel, otherId: rel.to, rIdx });
            relationsByProj[rel.to].push({ ...rel, otherId: rel.from, rIdx });
        });

        // 1. EG. (500, 460) noktasından her projeye ana radyal eğriler
        let radialSvgPaths = '';
        CONSTELLATION_PROJECTS.forEach((p, idx) => {
            const dx = p.x - centerX;
            const dy = p.y - centerY;
            const len = Math.hypot(dx, dy) || 1;
            const mx = (centerX + p.x) / 2;
            const my = (centerY + p.y) / 2;
            const nx = -dy / len;
            const ny = dx / len;
            let cx = mx + nx * 20;
            let cy = my + ny * 20;
            if (p.id === 'chronoclines') {
                cx = mx - 10;
                cy = my - 20;
            }

            radialSvgPaths += `
                <path class="constellation-line radial-line" data-id="${p.id}" data-idx="${idx}"
                      d="M ${centerX} ${centerY} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${p.x} ${p.y}"
                      vector-effect="non-scaling-stroke" />
            `;
        });

        // 2. ikincil kavramsal bağlantı eğrileri
        let secondarySvgPaths = '';
        let relationLabelsHtml = '';
        CONSTELLATION_RELATIONS.forEach((rel, rIdx) => {
            secondarySvgPaths += `
                <path class="constellation-line secondary-line" data-ridx="${rIdx}" data-from="${rel.from}" data-to="${rel.to}"
                      d="${rel.curve}" vector-effect="non-scaling-stroke" />
            `;
            const badgeLeftPct = (rel.labelX / stageWidth * 100).toFixed(2);
            const badgeTopPct = (rel.labelY / stageHeight * 100).toFixed(2);
            relationLabelsHtml += `
                <div class="relation-theme-badge" data-ridx="${rIdx}" style="left: ${badgeLeftPct}%; top: ${badgeTopPct}%;">
                    <span class="theme-badge-line">${rel.themeLine1}</span>
                    <span class="theme-badge-line">${rel.themeLine2}</span>
                </div>
            `;
        });

        // 3. 12 projenin hepsi için html düğümleri
        let nodesHtml = '';

        CONSTELLATION_PROJECTS.forEach((p, idx) => {
            const pleiadesStar = PLEIADES_STARS_BY_TARGET[p.id];
            const isClusterStar = !!pleiadesStar;
            const isSelected = SELECTED_PROJECT_IDS.has(p.id) || SELECTED_TITLES.has(p.title);
            const selectedClass = isSelected ? 'is-selected-work' : '';
            const clusterClass = isClusterStar ? 'is-cluster-star' : '';

            // duruma göre başlangıç koordinatları
            const initX = (isClusterInitial && isClusterStar) ? pleiadesStar.clusterX : p.x;
            const initY = (isClusterInitial && isClusterStar) ? pleiadesStar.clusterY : p.y;
            const leftPct = (initX / stageWidth * 100).toFixed(2);
            const topPct = (initY / stageHeight * 100).toFixed(2);

            const keywordsHtml = p.keywords.join(' &middot; ');
            const keywordsUpper = p.keywords.join(' · ').toUpperCase();
            const cardSideClass = p.cardDir || ((p.x > 700) ? 'card-left' : 'card-right');

            const numLabelHtml = isSelected
                ? `<span class="node-star-badge">
                        <svg class="node-star-svg" viewBox="0 0 24 24" aria-hidden="true">
                            <polygon points="12,1.5 15.2,8.5 22.8,9.5 17.2,14.8 18.8,22.5 12,18.6 5.2,22.5 6.8,14.8 1.2,9.5 8.8,8.5"/>
                        </svg>
                        <span class="node-star-num">${p.num}</span>
                   </span><span class="node-num-dash"></span>`
                : `<span class="node-num">${p.num}</span>`;

            const cardTitleHtml = isSelected
                ? `<span class="card-star-badge">★</span> ${p.num} &middot; ${p.title}`
                : `${p.num} &middot; ${p.title}`;

            // küme yıldızı görsel yapısı (ülker M45'in parçasıysa)
            // küme yıldızı görsel yapısı (ülker M45'in parçasıysa)
            let clusterStarVisualHtml = '';
            if (isClusterStar) {
                clusterStarVisualHtml = `
                    <div class="cluster-star-visual" data-star-id="${pleiadesStar.starId}">
                        <div class="cs-orbit-ring ring-spin-slow"></div>
                        <div class="cs-orbit-ring ring-dashed"></div>
                        <div class="cs-core">
                            <span class="cs-symbol">+</span>
                        </div>
                        <div class="cs-caption-block">
                            <span class="cs-project-name">${p.num} &middot; ${p.title}</span>
                            <span class="cs-star-astronomy">${pleiadesStar.starName} &bull; ${pleiadesStar.bayer}</span>
                        </div>
                        <div class="cluster-star-pill">
                            <div class="csp-star">${pleiadesStar.starName} <span class="csp-bayer">&bull; ${pleiadesStar.bayer}</span></div>
                            <div class="csp-title">${p.num} ${p.title}</div>
                            <div class="csp-meta">${pleiadesStar.mag} &bull; ${p.medium}</div>
                        </div>
                    </div>
                `;
            }

            // yıldız doğuş gecikmesi, sırayla gelsinler
            const starDelay = isClusterStar ? '0s' : ((0.06 + (idx % 7) * 0.08).toFixed(2) + 's');
            const isAward = !!p.isAward;
            const awardClass = isAward ? 'is-award-winner' : '';

            nodesHtml += `
                <div class="constellation-node node-${p.labelPos} ${cardSideClass} ${selectedClass} ${clusterClass} ${awardClass}" data-id="${p.id}" data-idx="${idx}"
                     data-award="${isAward ? 'true' : 'false'}"
                     data-num="${p.num}" data-title="${p.title}" data-question="${p.question}"
                     data-medium="${p.medium}" data-year="${p.year}" data-url="${p.url}"
                     data-cluster-x="${isClusterStar ? pleiadesStar.clusterX : p.x}"
                     data-cluster-y="${isClusterStar ? pleiadesStar.clusterY : p.y}"
                     data-triangle-x="${p.x}"
                     data-triangle-y="${p.y}"
                     style="left: ${leftPct}%; top: ${topPct}%; --star-delay: ${starDelay}; animation-delay: ${(0.15 + idx * 0.05).toFixed(2)}s; --proj-color: ${p.color}; --proj-rgb: ${p.colorRgb}; --proj-accent2: ${p.accent2 || p.color}; --proj-accent2-rgb: ${p.accent2Rgb || p.colorRgb}; --proj-bg-dark: ${p.darkBg || '#030712'}; --proj-bg-rgb: ${p.darkBgRgb || '3, 7, 18'};">

                    ${clusterStarVisualHtml}

                    <!-- 1. Animated Orbital Constellation Rig -->
                    <div class="node-orbit-rig" aria-hidden="true">
                        <div class="orbit-circle orbit-ring-inner"></div>
                        <div class="orbit-circle orbit-ring-dashed"></div>
                        <div class="orbit-circle orbit-ring-outer">
                            <div class="orbit-sat sat-year-anchor"><span class="sat-point"></span></div>
                            <div class="orbit-sat sat-card-beacon"><span class="sat-point sat-glow"></span></div>
                            <div class="orbit-sat sat-bottom"><span class="sat-point"></span></div>
                            <div class="orbit-sat sat-top-tick"><span class="sat-point sat-tiny"></span></div>
                        </div>
                    </div>

                    <!-- 2. Floating Contextual Constellation Card -->
                    <div class="node-hover-card" style="--proj-color: ${p.color}; --proj-rgb: ${p.colorRgb}; --proj-accent2: ${p.accent2 || p.color}; --proj-accent2-rgb: ${p.accent2Rgb || p.colorRgb}; --proj-bg-dark: ${p.darkBg || '#030712'}; --proj-bg-rgb: ${p.darkBgRgb || '3, 7, 18'};">
                        <div class="card-pill-row">
                            <span class="card-year-tag">${p.year}</span>
                            ${isAward ? '<span class="card-award-pill">&#x2605; AWARD WINNER</span>' : ''}
                        </div>
                        <div class="card-top-row">
                            <span class="card-title-text">${cardTitleHtml}</span>
                            <span class="card-external-arrow">&#x2197;</span>
                        </div>
                        <div class="card-question-text">&ldquo;${p.question}&rdquo;</div>
                        <div class="card-concepts-text">${keywordsUpper}</div>
                        <div class="card-btn-row">
                            <a href="${p.url}" class="card-action-btn card-btn-dedicated" style="flex: 1; width: 100%; text-align: center; justify-content: center;">
                                VIEW PROJECT&nbsp;&#x2197;
                            </a>
                        </div>
                    </div>

                    <!-- 4. Core Architectural Artifact Image Circle -->
                    <a href="${p.url}" class="node-visual" aria-label="${p.title}">
                        <div class="visual-img" style="background-image: url('${p.img}');"></div>
                    </a>

                    <!-- 5. Default Architectural Label -->
                    <div class="node-label">
                        <div class="node-header">
                            ${numLabelHtml}
                            <span class="node-title">${p.titleDisplay || p.title}</span>
                        </div>
                    </div>
                </div>
            `;
        });

        // 4. merope (gizli kardeş) / TASARIM YAKLAŞIMI dönüşen düğüm
        const meropeConfig = PLEIADES_STARS_BY_TARGET['merope-story'];
        const meropeInitX = isClusterInitial ? meropeConfig.clusterX : meropeConfig.triangleX;
        const meropeInitY = isClusterInitial ? meropeConfig.clusterY : meropeConfig.triangleY;
        const meropeLeftPct = (meropeInitX / stageWidth * 100).toFixed(2);
        const meropeTopPct = (meropeInitY / stageHeight * 100).toFixed(2);
        const meropeHtml = `
            <a href="#design-approach" class="merope-star constellation-design-approach-node" id="merope-star-node"
               data-id="merope"
               data-tab="design-approach"
               data-cluster-x="${meropeConfig.clusterX}"
               data-cluster-y="${meropeConfig.clusterY}"
               data-triangle-x="${meropeConfig.triangleX}"
               data-triangle-y="${meropeConfig.triangleY}"
               tabindex="0"
               role="button"
               aria-label="The Hidden Sister &bull; Design Approach"
               style="left: ${meropeLeftPct}%; top: ${meropeTopPct}%;">
                <div class="center-ring ring-outer"></div>
                <div class="center-ring ring-mid"></div>

                <!-- State A: The Hidden Sister in Cluster Mode -->
                <div class="merope-cluster-view">
                    <div class="cs-orbit-ring ring-dashed" style="width: 56px; height: 56px;"></div>
                    <div class="cs-core">
                        <span class="cs-symbol">+</span>
                    </div>
                    <div class="cs-caption-block">
                        <span class="cs-project-name">The Hidden Sister</span>
                        <span class="cs-star-astronomy">Merope &bull; 23 Tauri</span>
                    </div>
                    <div class="cluster-star-pill">
                        <div class="csp-star">MEROPE <span class="csp-bayer">&bull; 23 Tauri</span></div>
                        <div class="csp-title">THE HIDDEN SISTER</div>
                        <div class="csp-meta">&Uuml;lker &bull; Design Methodology &rarr;</div>
                    </div>
                </div>

                <!-- State B: Design Approach in Constellation Mode -->
                <div class="merope-constellation-view">
                    <div class="c-approach-core">
                        <span class="c-approach-word">DESIGN</span>
                        <span class="c-approach-word">APPROACH</span>
                    </div>
                </div>
            </a>
        `;

        // 5. duruma göre alcyone / EG merkez koordinatları
        const alcyoneConfig = PLEIADES_STARS_BY_TARGET['eg-center'];
        const egInitX = isClusterInitial ? alcyoneConfig.clusterX : alcyoneConfig.triangleX;
        const egInitY = isClusterInitial ? alcyoneConfig.clusterY : alcyoneConfig.triangleY;
        const egLeftPct = (egInitX / stageWidth * 100).toFixed(2);
        const egTopPct = (egInitY / stageHeight * 100).toFixed(2);

        container.innerHTML = `
            <div class="constellation-stage constellation-stage-core" data-state="${initialState}">
                <!-- Faint Architectural Background Watermark -->
                <div class="projects-watermark" class="constellation-watermark" aria-hidden="true">ASK A QUESTION</div>

                <!-- SVG Layer: Outer Ternary Frame, 3 Axes, Curves -->
                <svg class="constellation-svg" viewBox="0 0 ${stageWidth} ${stageHeight}" preserveAspectRatio="none">
                    <!-- Ambient Glow Layer -->
                    <polygon class="c-ternary-frame-glow" points="500,60 115,695 885,695" fill="none" vector-effect="non-scaling-stroke"/>
                    <line class="c-ternary-axis-glow" x1="500" y1="60" x2="500" y2="460" vector-effect="non-scaling-stroke"/>
                    <line class="c-ternary-axis-glow" x1="115" y1="695" x2="500" y2="460" vector-effect="non-scaling-stroke"/>
                    <line class="c-ternary-axis-glow" x1="885" y1="695" x2="500" y2="460" vector-effect="non-scaling-stroke"/>

                    <!-- Equilateral Ternary Outer Frame & 3 Axes -->
                    <polygon class="c-ternary-frame" points="500,60 115,695 885,695" fill="none" vector-effect="non-scaling-stroke"/>
                    <line class="c-ternary-axis" x1="500" y1="60" x2="500" y2="460" vector-effect="non-scaling-stroke"/>
                    <line class="c-ternary-axis" x1="115" y1="695" x2="500" y2="460" vector-effect="non-scaling-stroke"/>
                    <line class="c-ternary-axis" x1="885" y1="695" x2="500" y2="460" vector-effect="non-scaling-stroke"/>

                    <!-- Secondary Conceptual Curves -->
                    ${secondarySvgPaths}

                    <!-- Primary Radial Connectors from Design Approach -->
                    ${radialSvgPaths}
                </svg>

                <!-- Conceptual Relationship Theme Badges -->
                ${relationLabelsHtml}

                <!-- Alcyone Cluster Star / Brand Logo Node (Morphs to Top-Left in Constellation) -->
                <a href="#about" class="cluster-brand-node" id="cluster-brand-node"
                   data-cluster-x="${alcyoneConfig.clusterX}"
                   data-cluster-y="${alcyoneConfig.clusterY}"
                   data-triangle-x="${alcyoneConfig.triangleX}"
                   data-triangle-y="${alcyoneConfig.triangleY}"
                   aria-label="About Elifsu Genç: Alcyone &bull; &eta; Tauri"
                   style="left: ${egLeftPct}%; top: ${egTopPct}%;">
                    <div class="brand-cluster-circle">
                        <div class="center-ring ring-outer"></div>
                        <div class="center-ring ring-mid"></div>
                        <div class="brand-circle-core"></div>
                    </div>
                    <div class="brand-content">
                        <img src="./assets/logo-blue.gif" alt="Elifsu Genç Logo" class="brand-logo-gif" width="40" height="40">
                        <span class="brand-name-text">elifsu genc.</span>
                    </div>
                    <div class="cs-caption-block">
                        <span class="cs-project-name">About</span>
                        <span class="cs-star-astronomy">Alcyone &bull; &eta; Tauri</span>
                    </div>
                    <div class="cluster-star-pill">
                        <div class="csp-star">ALCYONE <span class="csp-bayer">&bull; &eta; Tauri</span></div>
                        <div class="csp-title">ABOUT // PRACTICE NEXUS</div>
                        <div class="csp-meta">2.87 mag &bull; Curriculum Vitae &bull; Manifesto &rarr;</div>
                    </div>
                </a>

                <!-- 3 Sector Corner Nodes (Vertices with Hover Emphasis) -->
                <a href="#design-approach" class="c-axis-link c-corner-node" data-vertex-key="critical-inquiry" data-tab="design-approach" aria-label="Methodology: Critical Inquiry" style="left: 50.00%; top: 8.00%;">
                    <div class="c-corner-ring-outer"></div>
                    <div class="c-corner-disc">
                        <span class="c-corner-text">CRITICAL</span>
                        <span class="c-corner-text">INQUIRY</span>
                    </div>
                </a>

                <a href="#design-approach" class="c-axis-link c-corner-node" data-vertex-key="contextual-research" data-tab="design-approach" aria-label="Methodology: Contextual Research" style="left: 11.50%; top: 92.67%;">
                    <div class="c-corner-ring-outer"></div>
                    <div class="c-corner-disc">
                        <span class="c-corner-text">CONTEXTUAL</span>
                        <span class="c-corner-text">RESEARCH</span>
                    </div>
                </a>

                <a href="#design-approach" class="c-axis-link c-corner-node" data-vertex-key="experimental-thinking" data-tab="design-approach" aria-label="Methodology: Experimental Thinking" style="left: 88.50%; top: 92.67%;">
                    <div class="c-corner-ring-outer"></div>
                    <div class="c-corner-disc">
                        <span class="c-corner-text">EXPERIMENTAL</span>
                        <span class="c-corner-text">THINKING</span>
                    </div>
                </a>

                <!-- Merope (The Hidden Sister) / DESIGN APPROACH Morphing Node -->
                ${meropeHtml}

                <!-- 12 Spatial Project Nodes -->
                ${nodesHtml}
            </div>
        `;

        targetContainer.appendChild(container);

        // --- kutudaki etkileşim mantığı ---
        const allNodes = container.querySelectorAll('.constellation-node');
        const allRadialLines = container.querySelectorAll('.radial-line');
        const allSecondaryLines = container.querySelectorAll('.secondary-line');
        const allRelationBadges = container.querySelectorAll('.relation-theme-badge');
        const approachNode = container.querySelector('#constellation-design-approach-node');
        const brandNodeEl = container.querySelector('#cluster-brand-node');
        const axisLinks = container.querySelectorAll('.c-axis-link');
        const meropeStar = container.querySelector('[id="merope-star-node"]');

        function resetConstellation() {
            container.classList.remove('has-hover', 'is-center-hovered', 'eg-intro-pulsing', 'is-vertex-hovered');
            allNodes.forEach(node => {
                node.classList.remove('is-hovered', 'is-dimmed', 'is-related', 'is-vertex-emphasized');
            });
            allRadialLines.forEach(line => line.classList.remove('active'));
            allSecondaryLines.forEach(line => line.classList.remove('active'));
            allRelationBadges.forEach(badge => badge.classList.remove('active'));

            const inquiryDisplay = document.getElementById('home-inquiry-display');
            if (inquiryDisplay) {
                inquiryDisplay.innerHTML = '&ldquo;HOVER A CONSTELLATION STAR OR PROJECT CARD TO TRACE ITS CORE SPATIAL QUESTION&rdquo;';
            }
            document.querySelectorAll('.hq-card').forEach(c => c.classList.remove('is-constellation-highlight'));
        }

        // merope / gizli kardeş -> tasarım yaklaşımı dönüşen düğüm
        if (meropeStar) {
            meropeStar.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const isCluster = container.getAttribute('data-state') === 'cluster';
                if (isCluster) {
                    openMeropeStoryModal();
                } else {
                    switchTab('design-approach');
                }
            });
        }

        // alcyone marka düğümü -> about'a git
        if (brandNodeEl) {
            brandNodeEl.addEventListener('click', (e) => {
                e.preventDefault();
                switchTab('about');
            });
        }

        // tıklanabilir 3 bölüm başlığı -> metodolojiye git (SADECE takımyıldız durumunda)
        axisLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                if (container.getAttribute('data-state') !== 'constellation') {
                    e.preventDefault();
                    e.stopImmediatePropagation();
                    return;
                }
                e.preventDefault();
                switchTab('design-approach');
            });
        });

        // BÖLÜM 06: köşe hover vurgusu
        // her projenin 3 köşeye öklid mesafesini hesaplıyor
        // ve her köşeye en yakın projeleri yakıyor
        const CORNER_COORDINATES = {
            'critical-inquiry': { x: 500, y: 60 },
            'contextual-research': { x: 115, y: 695 },
            'experimental-thinking': { x: 885, y: 695 }
        };

        const projectsByClosestCorner = {
            'critical-inquiry': new Set(),
            'contextual-research': new Set(),
            'experimental-thinking': new Set()
        };

        CONSTELLATION_PROJECTS.forEach(p => {
            let closestKey = null;
            let minDist = Infinity;
            for (const [key, pt] of Object.entries(CORNER_COORDINATES)) {
                const dist = Math.hypot(p.x - pt.x, p.y - pt.y);
                if (dist < minDist) {
                    minDist = dist;
                    closestKey = key;
                }
            }
            if (closestKey && projectsByClosestCorner[closestKey]) {
                projectsByClosestCorner[closestKey].add(p.id);
            }
        });

        // PLEIADES_CONFIG.vertexAssociations'ı hesaplanan en yakın setlerle eşitle
        Object.keys(projectsByClosestCorner).forEach(key => {
            if (PLEIADES_CONFIG.vertexAssociations && PLEIADES_CONFIG.vertexAssociations[key]) {
                PLEIADES_CONFIG.vertexAssociations[key].projects = Array.from(projectsByClosestCorner[key]);
            }
        });

        axisLinks.forEach(corner => {
            const vKey = corner.getAttribute('data-vertex-key');
            const targetProjects = projectsByClosestCorner[vKey] || (PLEIADES_CONFIG.vertexAssociations[vKey] ? new Set(PLEIADES_CONFIG.vertexAssociations[vKey].projects) : new Set());
            const assoc = PLEIADES_CONFIG.vertexAssociations[vKey];

            corner.addEventListener('mouseenter', () => {
                if (container.getAttribute('data-state') !== 'constellation') return;
                if (cornersPulseTimeout) {
                    clearTimeout(cornersPulseTimeout);
                    cornersPulseTimeout = null;
                }
                container.classList.remove('corners-intro-pulsing');
                container.classList.add('is-vertex-hovered');

                allNodes.forEach(node => {
                    const id = node.getAttribute('data-id');
                    if (targetProjects.has(id)) {
                        node.classList.add('is-vertex-emphasized');
                        node.classList.remove('is-dimmed');
                    } else {
                        node.classList.add('is-dimmed');
                        node.classList.remove('is-vertex-emphasized');
                    }
                });

                const inquiryDisplay = document.getElementById('home-inquiry-display');
                if (inquiryDisplay && assoc) {
                    inquiryDisplay.innerHTML = `&ldquo;${assoc.name} &bull; ${assoc.badge}&rdquo;`;
                }
            });

            corner.addEventListener('mouseleave', () => {
                if (container.getAttribute('data-state') !== 'constellation') return;
                container.classList.remove('is-vertex-hovered');
                allNodes.forEach(node => {
                    node.classList.remove('is-vertex-emphasized', 'is-dimmed');
                });
                const inquiryDisplay = document.getElementById('home-inquiry-display');
                if (inquiryDisplay) {
                    inquiryDisplay.innerHTML = '&ldquo;HOVER A CONSTELLATION STAR OR PROJECT CARD TO TRACE ITS CORE SPATIAL QUESTION&rdquo;';
                }
            });
        });



        // düğüm hover & tık etkileşimleri (sadece proje fotoğraf küresi .node-visual tetikliyor)
        allNodes.forEach(node => {
            const projId = node.getAttribute('data-id');
            const projTitle = node.getAttribute('data-title');
            const projQuestion = node.getAttribute('data-question');
            const projMedium = node.getAttribute('data-medium') || '';
            const radialLine = container.querySelector(`.radial-line[data-id="${projId}"]`);
            const relations = relationsByProj[projId] || [];
            const nodeVisual = node.querySelector('.node-visual');
            const hoverCard = node.querySelector('.node-hover-card');

            function activateNodeHover() {
                if (container.getAttribute('data-state') !== 'constellation') return;
                container.classList.remove('eg-intro-pulsing');
                container.classList.add('has-hover');

                // 1. bu düğümü & radyal çizgiyi vurgula
                node.classList.add('is-hovered');
                if (radialLine) {
                    radialLine.classList.add('active');
                }

                // 2. diğer düğümleri söndür
                allNodes.forEach(other => {
                    if (other !== node) other.classList.add('is-dimmed');
                });

                // 3. takımyıldız durumunda bağlı ilişkileri vurgula
                const activeRelations = relations;
                activeRelations.forEach(rel => {
                    const secLine = container.querySelector(`.secondary-line[data-ridx="${rel.rIdx}"]`);
                    const secBadge = container.querySelector(`.relation-theme-badge[data-ridx="${rel.rIdx}"]`);
                    const relatedNode = container.querySelector(`.constellation-node[data-id="${rel.otherId}"]`);

                    if (secLine) secLine.classList.add('active');
                    if (secBadge) secBadge.classList.add('active');
                    if (relatedNode) {
                        relatedNode.classList.remove('is-dimmed');
                        relatedNode.classList.add('is-related');
                    }
                });

                // 4. soru çubuğunu güncelle & #hq-grid'deki kartı vurgula
                const inquiryDisplay = document.getElementById('home-inquiry-display');
                if (inquiryDisplay) {
                    inquiryDisplay.innerHTML = projQuestion ? 
                        `&ldquo;${projQuestion}&rdquo; &bull; <span style="color: var(--accent-color); font-weight: 700; font-family: monospace;">[${projTitle}${projMedium ? ' // ' + projMedium : ''}]</span>` : 
                        projTitle;
                }
                const correspondingCard = document.querySelector(`.hq-card[data-id="${projId}"]`);
                if (correspondingCard) {
                    correspondingCard.classList.add('is-constellation-highlight');
                }
            }

            // hover sadece imleç 66px'lik proje dairesine (.node-visual) girince tetiklensin
            if (nodeVisual) {
                nodeVisual.addEventListener('mouseenter', () => {
                    activateNodeHover();
                });

                nodeVisual.addEventListener('mouseleave', (e) => {
                    if (container.getAttribute('data-state') !== 'constellation') return;
                    // açık önizleme kartına geçiyorsa hover aktif kalsın
                    if (e.relatedTarget && hoverCard && (e.relatedTarget === hoverCard || hoverCard.contains(e.relatedTarget))) {
                        return;
                    }
                    resetConstellation();
                });
            }

            // üstündeyken önizleme kartı etkileşimli kalsın, ikisinden de çıkınca sıfırla
            if (hoverCard) {
                hoverCard.addEventListener('mouseleave', (e) => {
                    if (container.getAttribute('data-state') !== 'constellation') return;
                    // görsel daireye geri dönüyorsa hover aktif kalsın
                    if (e.relatedTarget && nodeVisual && (e.relatedTarget === nodeVisual || nodeVisual.contains(e.relatedTarget))) {
                        return;
                    }
                    resetConstellation();
                });
            }

            // fare düğümden tamamen çıkınca güvenlik için temizle
            node.addEventListener('mouseleave', (e) => {
                if (container.getAttribute('data-state') !== 'constellation') return;
                if (e.relatedTarget && node.contains(e.relatedTarget)) return;
                resetConstellation();
            });

            // küme yıldızı görseline direkt tık & hover (küme durumu)
            const clusterStarVis = node.querySelector('.cluster-star-visual');
            if (clusterStarVis) {
                const csCore = clusterStarVis.querySelector('.cs-core') || clusterStarVis;
                csCore.addEventListener('mouseenter', () => {
                    if (container.getAttribute('data-state') === 'cluster') {
                        node.classList.add('is-hovered');
                        const inquiryDisplay = document.getElementById('home-inquiry-display');
                        if (inquiryDisplay) {
                            inquiryDisplay.innerHTML = projQuestion ? 
                                `&ldquo;${projQuestion}&rdquo; &bull; <span style="color: var(--accent-color); font-weight: 700; font-family: monospace;">[${projTitle}${projMedium ? ' // ' + projMedium : ''}]</span>` : 
                                projTitle;
                        }
                    }
                });
                csCore.addEventListener('mouseleave', () => {
                    if (container.getAttribute('data-state') === 'cluster') {
                        node.classList.remove('is-hovered');
                        const inquiryDisplay = document.getElementById('home-inquiry-display');
                        if (inquiryDisplay) {
                            inquiryDisplay.innerHTML = '&ldquo;HOVER A CONSTELLATION STAR OR PROJECT CARD TO TRACE ITS CORE SPATIAL QUESTION&rdquo;';
                        }
                    }
                });
                clusterStarVis.addEventListener('click', (e) => {
                    const currentState = container.getAttribute('data-state');
                    if (currentState === 'cluster') {
                        e.preventDefault();
                        e.stopPropagation();
                        navigateToProject(projId);
                    }
                });
            }

            // kart ya da düğüm tıkı -> direkt o projenin sayfasına git
            node.addEventListener('click', (e) => {
                const currentState = container.getAttribute('data-state');
                if (currentState === 'cluster') {
                    // küme modunda sadece gerçek .cluster-star-visual'a tık izinli
                    if (!node.classList.contains('is-cluster-star') || !e.target.closest('.cluster-star-visual')) {
                        e.preventDefault();
                        e.stopImmediatePropagation();
                        return;
                    }
                }
                e.preventDefault();
                navigateToProject(projId);
            });
        });

        // takımyıldız görünümünde başlıyorsa üst gökyüzü durumunu, butonları ve durum etiketini eşitle
        if (!isClusterInitial) {
            const homeSky = document.getElementById('hq-constellation-sky');
            if (homeSky) homeSky.setAttribute('data-state', 'constellation');
            document.querySelectorAll('.cluster-transition-btn, #hq-cluster-toggle-pill').forEach(btn => {
                const icon = btn.querySelector('.ctb-icon, .c-toggle-glyph');
                const label = btn.querySelector('.ctb-text, .c-toggle-label');
                if (icon) icon.innerHTML = '&#x2190;';
                if (label) label.textContent = 'BACK TO CLUSTER';
            });
            const statusLabel = document.getElementById('pleiades-status-label');
            if (statusLabel) {
                statusLabel.textContent = 'CONSTELLATION STATE • ALL 12 PROJECTS';
            }
        }

        // takımyıldız görünümündeyse ilk girişte hafif nabız
        if (!hasEgIntroPulsed && !isClusterInitial) {
            hasEgIntroPulsed = true;
            setTimeout(() => {
                if (container && !container.classList.contains('has-hover') && !container.classList.contains('is-center-hovered')) {
                    container.classList.add('eg-intro-pulsing');
                    setTimeout(() => {
                        if (container) container.classList.remove('eg-intro-pulsing');
                    }, 3850);
                }
            }, 600);
        }

        return container;
    }

    // merope hikaye modal'ı aç & kapat
    function openMeropeStoryModal() {
        // proje önizleme modal'ı kapalı olsun, modallar asla üst üste binmesin
        const pModal = document.getElementById('project-modal');
        if (pModal && !pModal.classList.contains('hidden')) {
            pModal.classList.add('hidden');
        }

        const modal = document.getElementById('merope-story-modal');
        if (modal) {
            modal.classList.remove('hidden');
            modal.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
            const card = modal.querySelector('.merope-modal-card');
            if (card) card.scrollTop = 0;
        }
    }

    function closeMeropeStoryModal() {
        const modal = document.getElementById('merope-story-modal');
        if (modal) {
            modal.classList.add('hidden');
            modal.setAttribute('aria-hidden', 'true');
            const pModal = document.getElementById('project-modal');
            if (!pModal || pModal.classList.contains('hidden')) {
                document.body.style.overflow = '';
            }
        }
    }

    window.openMeropeStoryModal = openMeropeStoryModal;
    window.closeMeropeStoryModal = closeMeropeStoryModal;

    // merope tıkları için direkt event delegation (SADECE küme durumunda)
    document.addEventListener('click', (e) => {
        const stage = document.getElementById('hq-constellation-sky');
        const isCluster = !stage || stage.getAttribute('data-state') === 'cluster';
        const meropeTarget = e.target.closest('#merope-star-node, .merope-star, [data-id="merope"]');
        if (meropeTarget && isCluster) {
            e.preventDefault();
            e.stopPropagation();
            openMeropeStoryModal();
        }
    });

    const meropeCloseBtn = document.getElementById('merope-close-btn');
    if (meropeCloseBtn) meropeCloseBtn.addEventListener('click', closeMeropeStoryModal);

    const meropeBackdrop = document.getElementById('merope-modal-backdrop');
    if (meropeBackdrop) meropeBackdrop.addEventListener('click', closeMeropeStoryModal);

    const meropeExploreCta = document.getElementById('merope-explore-cta');
    if (meropeExploreCta) {
        meropeExploreCta.addEventListener('click', () => {
            closeMeropeStoryModal();
            const homeSky = document.getElementById('hq-constellation-sky');
            if (homeSky && homeSky.getAttribute('data-state') !== 'cluster') {
                const mapEl = homeSky.querySelector('.constellation-map');
                if (mapEl && typeof setConstellationState === 'function') {
                    setConstellationState(mapEl, 'cluster');
                }
            }
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            const modal = document.getElementById('merope-story-modal');
            if (modal && !modal.classList.contains('hidden')) {
                closeMeropeStoryModal();
            }
        } else if (e.key === 'Enter' || e.key === ' ') {
            const activeEl = document.activeElement;
            if (activeEl && (activeEl.matches('#merope-star-node, .merope-star, [data-id="merope"]') || activeEl.closest('#merope-star-node, .merope-star, [data-id="merope"]'))) {
                e.preventDefault();
                openMeropeStoryModal();
            }
        }
    });

    // geçiş butonlarını bağla
    const homeTransitionBtn = document.getElementById('cluster-transition-btn');
    const homeTogglePill = document.getElementById('hq-cluster-toggle-pill');
    const homeBottomCta = document.getElementById('hq-explore-bottom-cta');

    function handleStageToggleClick(e) {
        if (e) {
            e.preventDefault();
            e.stopPropagation();
        }
        const homeSky = document.getElementById('hq-constellation-sky');
        if (homeSky) {
            const mapEl = homeSky.querySelector('.constellation-map');
            if (mapEl) toggleConstellationState(mapEl);
        }
    }

    if (homeTransitionBtn) homeTransitionBtn.addEventListener('click', handleStageToggleClick);
    if (homeTogglePill) homeTogglePill.addEventListener('click', handleStageToggleClick);

    // geçiş tıkları asla kaybolmasın diye belge seviyesinde tık delegation
    document.addEventListener('click', (e) => {
        const btn = e.target.closest('.cluster-transition-btn, #hq-cluster-toggle-pill');
        if (btn) {
            handleStageToggleClick(e);
        }
    });
    if (homeBottomCta) {
        homeBottomCta.addEventListener('click', (e) => {
            e.preventDefault();
            const homeSky = document.getElementById('hq-constellation-sky');
            if (homeSky) {
                const mapEl = homeSky.querySelector('.constellation-map');
                if (mapEl) setConstellationState(mapEl, 'constellation');
                homeSky.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        });
    }

    // imleci gecikmeli takip eden mavi bulutsu: sadece atmosfer, proje/yıldız konumlarına asla dokunmuyor.
    // ~20 FPS'e (50ms) kısıldı, sahne boyutları önbellekte, zorunlu layout hesabı olmasın diye.
    const atmosphericStage = document.getElementById('hq-constellation-sky');
    if (atmosphericStage && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        let lastNebulaTime = 0;
        let nebulaBounds = null;
        let pendingPointerEvent = null;
        let nebulaRaf = 0;
        const NEBULA_INTERVAL_MS = 50; // ~20 FPS sınırı

        function updateNebulaBounds() {
            if (atmosphericStage) {
                nebulaBounds = atmosphericStage.getBoundingClientRect();
            }
        }
        window.addEventListener('resize', updateNebulaBounds, { passive: true });
        updateNebulaBounds();

        atmosphericStage.addEventListener('pointerenter', updateNebulaBounds, { passive: true });

        atmosphericStage.addEventListener('pointermove', (event) => {
            if (event.pointerType === 'touch') return;
            pendingPointerEvent = event;
            const now = performance.now();
            if (now - lastNebulaTime < NEBULA_INTERVAL_MS) return;
            lastNebulaTime = now;

            if (!nebulaRaf) {
                nebulaRaf = requestAnimationFrame(() => {
                    nebulaRaf = 0;
                    if (!pendingPointerEvent) return;
                    if (!nebulaBounds) updateNebulaBounds();
                    const b = nebulaBounds;
                    if (b && b.width && b.height) {
                        const x = ((pendingPointerEvent.clientX - b.left) / b.width - 0.5) * 48;
                        const y = ((pendingPointerEvent.clientY - b.top) / b.height - 0.5) * 36;
                        atmosphericStage.style.setProperty('--nebula-x', x.toFixed(1) + 'px');
                        atmosphericStage.style.setProperty('--nebula-y', y.toFixed(1) + 'px');
                    }
                });
            }
        }, { passive: true });

        atmosphericStage.addEventListener('pointerleave', () => {
            pendingPointerEvent = null;
            atmosphericStage.style.setProperty('--nebula-x', '0px');
            atmosphericStage.style.setProperty('--nebula-y', '0px');
        });
    }

    // ülker gözlemevi sahnesini #tab-main'e kur (girişte küme görünümü, hash isterse takımyıldız)
    const pleiadesMount = document.getElementById('pleiades-stage-mount');
    if (pleiadesMount) {
        const curHash = window.location.hash.replace(/^#/, '').trim();
        const portfolioProjectSlugs = ['emek-museum', 'stray', 'you-were-here', 'chronoclines', 'millieu', 'sprouting-garden', 'bajo-la-fresca', 'wood-weave', 'ara-sira', 'the-earthen', 'bio-decay', 'fire-escape-simulation'];
        const savedOrigin = sessionStorage.getItem('portfolio_return_origin');
        const savedState = sessionStorage.getItem('portfolio_return_state');
        const startInConstellation = (curHash === 'constellation' || curHash === 'projects' || curHash.startsWith('project-') || curHash.startsWith('modal-') || curHash.startsWith('card-') || portfolioProjectSlugs.includes(curHash) || savedOrigin === 'constellation' || savedState === 'constellation');
        renderConstellation(pleiadesMount, startInConstellation ? 'constellation' : 'cluster');
    }

    // --- TEK SAYFA GEZİNME ---
    const navBar = document.querySelector('.folder-tabs');

    function setActive(tabId) {
        tabButtons.forEach(btn => {
            const bTab = btn.getAttribute('data-tab');
            if (tabId === 'projects' || tabId === 'constellation') {
                btn.classList.toggle('active', bTab === 'projects' || bTab === 'constellation');
            } else if (tabId === 'main') {
                btn.classList.toggle('active', bTab === 'main');
            } else {
                btn.classList.toggle('active', bTab === tabId);
            }
        });
    }

    let currentTabId = 'main';
    window.currentTabId = 'main';
    let pageHistory = ['main'];
    let lastBackTimestamp = 0;

    // ayrı all projects sekmesine (#tab-projects) gitmek için yardımcı
    function goToProjects() {
        switchTab('projects', true);
    }
    window.goToProjects = goToProjects;

    // --- SAYFA GEZİNME: her bölüm ayrı tam ekran sayfa ---
    function switchTab(targetTabId, updateHash = true, isBack = false) {
        // all projects artık ana sayfadaki ülker haritasında, eski linkler oraya gitsin
        // methodology de artık ana sayfada (yöntem hücreleri)
        if (targetTabId === 'constellation' || targetTabId === 'projects' || targetTabId === 'design-approach' || targetTabId === 'about') {
            targetTabId = 'main';
        }

        const target = document.getElementById(`tab-${targetTabId}`);
        if (!target) return;

        // sağlam bir gezinme geçmişi yığını tut
        if (isBack) {
            // yığın goBack() tarafından zaten boşaltıldı
        } else if (!updateHash) {
            // direkt hash / popstate ile gezinme
            if (targetTabId === 'main') {
                pageHistory = ['main'];
            } else if (pageHistory.includes(targetTabId)) {
                pageHistory = pageHistory.slice(0, pageHistory.lastIndexOf(targetTabId) + 1);
            } else {
                pageHistory.push(targetTabId);
            }
        } else {
            // kullanıcının ileri hareketi (sekmeye, linke tık vs.)
            if (targetTabId === 'main') {
                pageHistory = ['main'];
            } else if (targetTabId === 'about') {
                // about'a gidiyorsa sondaki design-approach'u at, geri tuşu tuzağı olmasın
                while (pageHistory.length > 1 && pageHistory[pageHistory.length - 1] === 'design-approach') {
                    pageHistory.pop();
                }
                if (pageHistory[pageHistory.length - 1] !== 'about') {
                    pageHistory.push('about');
                }
            } else {
                if (pageHistory[pageHistory.length - 1] !== targetTabId) {
                    pageHistory.push(targetTabId);
                }
            }
        }
        currentTabId = targetTabId;
        window.currentTabId = targetTabId;

        tabContents.forEach(c => c.classList.remove('active'));
        target.classList.add('active');
        if (targetTabId === 'main') {
            const homeSky = document.getElementById('hq-constellation-sky');
            const isConstellation = homeSky && homeSky.getAttribute('data-state') === 'constellation';
            setActive(isConstellation ? 'projects' : 'main');
        } else {
            setActive(targetTabId);
        }
        document.body.classList.toggle('is-about-active', targetTabId === 'about');
        if (!sessionStorage.getItem('portfolio_return_active')) {
            window.scrollTo({ top: 0, behavior: 'auto' });
        }

        if (updateHash) {
            try {
                history.pushState(null, '', targetTabId === 'main' ? window.location.pathname : `#${targetTabId}`);
            } catch (_) {
                try {
                    window.location.hash = targetTabId === 'main' ? '' : `#${targetTabId}`;
                } catch (_) {}
            }
        }

        // açıksa proje modal'ını ya da merope hikaye modal'ını kapat
        const pModal = document.getElementById('project-modal');
        if (pModal && !pModal.classList.contains('hidden')) {
            pModal.classList.add('hidden');
            document.body.style.overflow = '';
        }
        const mModal = document.getElementById('merope-story-modal');
        if (mModal && !mModal.classList.contains('hidden')) {
            closeMeropeStoryModal();
        }
    }

    function goBack() {
        const now = Date.now();
        if (now - lastBackTimestamp < 250) return;
        lastBackTimestamp = now;

        // şu anki sayfa yığının tepesindeyse çıkar
        if (pageHistory.length > 0 && pageHistory[pageHistory.length - 1] === currentTabId) {
            pageHistory.pop();
        }

        // about'tan geri dönüyorsak asla tekrar 'design-approach'a dönme
        if (currentTabId === 'about') {
            while (pageHistory.length > 0 && pageHistory[pageHistory.length - 1] === 'design-approach') {
                pageHistory.pop();
            }
        }

        const targetTab = (pageHistory.length > 0) ? pageHistory[pageHistory.length - 1] : 'main';
        if (!pageHistory.length) {
            pageHistory = ['main'];
        }

        switchTab(targetTab, true, true);
    }
    window.goBack = goBack;
    window.goBackFromAbout = goBack;
    window.setPreviousTab = function(tabId) {
        // eski kod çalışsın diye tutuldu
        if (tabId && !pageHistory.includes(tabId)) {
            pageHistory.unshift(tabId);
        }
    };

    const aboutBackBtn = document.getElementById('about-back-btn');
    if (aboutBackBtn) {
        aboutBackBtn.addEventListener('click', (e) => {
            e.preventDefault();
            goBack();
        });
    }

    const approachBackBtn = document.getElementById('approach-back-btn');
    if (approachBackBtn) {
        approachBackBtn.addEventListener('click', (e) => {
            e.preventDefault();
            goBack();
        });
    }

    const archiveBackBtn = document.getElementById('archive-back-btn');
    if (archiveBackBtn) {
        archiveBackBtn.addEventListener('click', (e) => {
            e.preventDefault();
            goBack();
        });
    }

    // cv araç çubuğu görünüm değiştirici / yumuşak kaydırma
    document.querySelectorAll('.cv-toolbar-nav .cv-tool-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const href = btn.getAttribute('href');
            if (href && href.startsWith('#')) {
                e.preventDefault();
                const targetEl = document.querySelector(href);
                if (targetEl) {
                    targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    document.querySelectorAll('.cv-toolbar-nav .cv-tool-btn').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                }
            }
        });
    });

    window.goToPage = switchTab;

    tabButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            const tabId = button.getAttribute('data-tab');
            if (tabId === 'main') {
                if (currentTabId === 'main') {
                    const homeSky = document.getElementById('hq-constellation-sky');
                    if (homeSky) {
                        const mapEl = homeSky.querySelector('.constellation-map');
                        if (mapEl && mapEl.getAttribute('data-state') === 'constellation') {
                            setConstellationState(mapEl, 'cluster', true);
                        }
                        homeSky.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }
                } else {
                    switchTab('main');
                    const homeSky = document.getElementById('hq-constellation-sky');
                    if (homeSky) {
                        const mapEl = homeSky.querySelector('.constellation-map');
                        if (mapEl && mapEl.getAttribute('data-state') === 'constellation') {
                            setConstellationState(mapEl, 'cluster', false);
                        }
                    }
                }
                setActive('main');
                return;
            }
            if (tabId === 'projects' || tabId === 'constellation') {
                e.preventDefault();
                goToProjects();
                return;
            }
            switchTab(tabId);
        });
    });

    if (projectJumpBtn) {
        projectJumpBtn.addEventListener('click', () => switchTab(projectJumpBtn.getAttribute('data-target')));
    }

    document.addEventListener('click', (e) => {
        const spaceAbout = e.target.closest('#space-about-anchor, .space-about-anchor, #cluster-brand-node, .cluster-brand-node');
        if (spaceAbout) {
            e.preventDefault();
            switchTab('about');
            return;
        }

        const approachOrMerope = e.target.closest('#merope-star-node, .merope-star, #constellation-design-approach-node, .constellation-design-approach-node');
        if (approachOrMerope) {
            e.preventDefault();
            const homeSky = document.getElementById('hq-constellation-sky');
            const isCluster = !homeSky || homeSky.getAttribute('data-state') === 'cluster';
            if (isCluster) {
                openMeropeStoryModal();
            } else {
                switchTab('design-approach');
            }
            return;
        }
    });

    // url'e uyan sayfayı aç (ör. index.html#archive, index.html#constellation, index.html#stray), ileri/geri de çalışsın
    function openFromHash() {
        let hash = window.location.hash.replace('#', '').trim();
        const savedTab = sessionStorage.getItem('portfolio_return_tab');
        const savedOrigin = sessionStorage.getItem('portfolio_return_origin');
        const projectSlugs = ['emek-museum', 'stray', 'you-were-here', 'chronoclines', 'millieu', 'sprouting-garden', 'bajo-la-fresca', 'wood-weave', 'ara-sira', 'the-earthen', 'bio-decay', 'fire-escape-simulation'];
        
        // direkt belli bir projeye gitme (ör. #stray, #project-wood-weave, #card-wood-weave)
        if (projectSlugs.includes(hash) || hash.startsWith('project-') || hash.startsWith('modal-') || hash.startsWith('card-') || (hash && document.getElementById(`card-${hash}`))) {
            const slug = hash.replace(/^(project-|modal-|card-)/, '');
            navigateToProject(slug);
            return;
        }

        // modal açıkken kullanıcı proje olmayan bir hash'e geri döndüyse modal'ı kapat
        const pModal = document.getElementById('project-modal');
        if (pModal && !pModal.classList.contains('hidden')) {
            pModal.classList.add('hidden');
            document.body.style.overflow = '';
        }

        // url'de hash yok ama projeden dönüyorsak kaydedilen yeri/sekmeyi geri getir
        if (!hash) {
            if (savedOrigin === 'constellation') {
                hash = 'constellation';
            } else if (savedTab && savedTab !== 'main') {
                hash = savedTab;
            }
        }

        if (hash === 'constellation' || hash === 'projects') {
            switchTab('projects', false);
            return;
        }

        const id = hash || 'main';
        switchTab(document.getElementById(`tab-${id}`) ? id : 'main', false);

        if (id === 'main') {
            const homeSky = document.getElementById('hq-constellation-sky');
            if (homeSky) {
                const mapEl = homeSky.querySelector('.constellation-map');
                if (!sessionStorage.getItem('portfolio_return_active')) {
                    if (mapEl && mapEl.getAttribute('data-state') === 'constellation') {
                        setConstellationState(mapEl, 'cluster', false);
                    }
                }
                const curState = homeSky.getAttribute('data-state') || 'cluster';
                setActive(curState === 'constellation' ? 'projects' : 'main');
            }
        }
    }

    function restorePortfolioReturnPosition() {
        try {
            const isActive = sessionStorage.getItem('portfolio_return_active');
            const savedScroll = sessionStorage.getItem('portfolio_return_scroll');
            const savedState = sessionStorage.getItem('portfolio_return_state');
            const savedTab = sessionStorage.getItem('portfolio_return_tab');
            const savedOrigin = sessionStorage.getItem('portfolio_return_origin');

            if (isActive || savedOrigin) {
                const targetY = savedScroll !== null ? parseInt(savedScroll, 10) : 0;
                const effectiveTab = (savedOrigin === 'constellation' || savedOrigin === 'projects') ? 'projects' : (savedTab || 'main');

                if (effectiveTab && document.getElementById(`tab-${effectiveTab}`)) {
                    switchTab(effectiveTab, false);
                }

                if (!isNaN(targetY)) {
                    window.scrollTo({ top: targetY, behavior: 'auto' });
                    requestAnimationFrame(() => {
                        window.scrollTo({ top: targetY, behavior: 'auto' });
                    });
                }

                setTimeout(() => {
                    if (!isNaN(targetY)) {
                        window.scrollTo({ top: targetY, behavior: 'auto' });
                    }
                    sessionStorage.removeItem('portfolio_return_active');
                    sessionStorage.removeItem('portfolio_return_scroll');
                    sessionStorage.removeItem('portfolio_return_state');
                    sessionStorage.removeItem('portfolio_return_tab');
                    sessionStorage.removeItem('portfolio_return_origin');
                    sessionStorage.removeItem('portfolio_return_url');
                }, 100);
            }
        } catch (err) {}
    }

    window.addEventListener('popstate', () => {
        openFromHash();
        restorePortfolioReturnPosition();
    });
    window.addEventListener('pageshow', restorePortfolioReturnPosition);
    openFromHash();
    restorePortfolioReturnPosition();

    // sayfa kayınca menünün altında hafif çizgi
    window.addEventListener('scroll', () => {
        if (navBar) navBar.classList.toggle('scrolled', window.scrollY > 10);
    }, { passive: true });

    // sekmeler için klavye erişilebilirliği
    const folderTabs = document.querySelector('.folder-tabs');
    if (folderTabs) {
        folderTabs.addEventListener('keydown', (e) => {
            const activeElement = document.activeElement;
            if (!activeElement.classList.contains('tab-button')) return;

            const tabsArray = Array.from(tabButtons);
            const index = tabsArray.indexOf(activeElement);

            let nextIndex;
            if (e.key === 'ArrowRight') {
                nextIndex = (index + 1) % tabsArray.length;
                tabsArray[nextIndex].focus();
            } else if (e.key === 'ArrowLeft') {
                nextIndex = (index - 1 + tabsArray.length) % tabsArray.length;
                tabsArray[nextIndex].focus();
            } else if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                activeElement.click();
            }
        });
    }
});

// --- ANA SAYFA: SEÇİLMİŞ MEKANSAL VİTRİN & TAKIMYILDIZ ETKİLEŞİMİ ---
document.addEventListener('DOMContentLoaded', () => {
    const quadContainer = document.getElementById('home-selected-quad');
    const quadCards = document.querySelectorAll('.hq-card');
    const starNodes = document.querySelectorAll('.hq-star-node');
    const constellationLines = document.querySelectorAll('.hq-constellation-line');
    const viewButtons = document.querySelectorAll('.hq-view-btn');
    const inquiryDisplay = document.getElementById('home-inquiry-display');
    const matrixDisplay = document.getElementById('matrix-project-name');
    const defaultInquiry = '&ldquo;HOVER A CONSTELLATION STAR OR PROJECT CARD TO TRACE ITS CORE SPATIAL QUESTION&rdquo;';

    // bir projeyi yıldız düğümünde, çizgilerde ve kartlarda vurgulayan yardımcı
    function highlightConstellationProject(id, title, question, medium) {
        // 1. hem gözlemevi sahnesindeki hem eski düğümlerdeki yıldızları vurgula
        const allNodes = document.querySelectorAll('.hq-star-node, .constellation-node');
        allNodes.forEach(node => {
            if (node.getAttribute('data-id') === id) {
                node.classList.add('is-hovered');
            } else {
                node.classList.remove('is-hovered');
            }
        });

        // 2. bağlı takımyıldız çizgilerini vurgula
        const allLines = document.querySelectorAll('.hq-constellation-line, .rel-line');
        allLines.forEach(line => {
            const from = line.getAttribute('data-from');
            const to = line.getAttribute('data-to');
            if (from === id || to === id) {
                line.classList.add('is-active-line');
            } else {
                line.classList.remove('is-active-line');
            }
        });

        // 3. ilgili kartı vurgula
        quadCards.forEach(card => {
            if (card.getAttribute('data-id') === id) {
                card.classList.add('is-constellation-highlight');
            } else {
                card.classList.remove('is-constellation-highlight');
            }
        });

        // 4. soru göstergelerini güncelle
        if (inquiryDisplay) {
            inquiryDisplay.innerHTML = question ? 
                `&ldquo;${question}&rdquo; &bull; <span style="color: var(--accent-color); font-weight: 700; font-style: normal; font-family: monospace;">[${title}${medium ? ' // ' + medium : ''}]</span>` : 
                title;
        }
        if (matrixDisplay) {
            matrixDisplay.innerText = question ? `"${question}"` : title;
        }
    }

    function resetConstellationHighlight() {
        document.querySelectorAll('.hq-star-node, .constellation-node').forEach(n => n.classList.remove('is-hovered'));
        document.querySelectorAll('.hq-constellation-line, .rel-line').forEach(l => l.classList.remove('is-active-line'));
        quadCards.forEach(c => c.classList.remove('is-constellation-highlight'));
        if (inquiryDisplay) {
            inquiryDisplay.innerHTML = defaultInquiry;
        }
        if (matrixDisplay) {
            matrixDisplay.innerText = '- - -';
        }
    }

    // yıldız düğümü olayları
    starNodes.forEach(node => {
        const id = node.getAttribute('data-id');
        const question = node.getAttribute('data-question');
        const title = node.getAttribute('data-title');
        const medium = node.getAttribute('data-medium') || '';

        node.addEventListener('mouseenter', () => {
            highlightConstellationProject(id, title, question, medium);
        });

        node.addEventListener('mouseleave', () => {
            resetConstellationHighlight();
        });

        node.addEventListener('click', (e) => {
            e.preventDefault();
            if (typeof window.openProjectModalBySlug === 'function') {
                window.openProjectModalBySlug(id);
            } else {
                const targetCard = document.querySelector(`.hq-card[data-id="${id}"]`);
                if (targetCard) {
                    targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            }
        });
    });

    // kart olayları
    quadCards.forEach(card => {
        const id = card.getAttribute('data-id');
        const question = card.getAttribute('data-question');
        const title = card.getAttribute('data-title');
        const medium = card.getAttribute('data-medium') || '';

        card.addEventListener('mouseenter', () => {
            highlightConstellationProject(id, title, question, medium);
        });

        card.addEventListener('mouseleave', () => {
            resetConstellationHighlight();
        });
    });

    // görünüm modu sekmeleri (ikisi, gökyüzü, kartlar)
    if (viewButtons.length > 0 && quadContainer) {
        viewButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                viewButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const mode = btn.getAttribute('data-mode') || 'both';
                quadContainer.setAttribute('data-active-mode', mode);
            });
        });
    }

    // varsa m-hit için yedek
    const hits = document.querySelectorAll('.m-hit');
    if (matrixDisplay && hits.length > 0) {
        hits.forEach(hit => {
            hit.addEventListener('mouseenter', () => {
                const q = hit.getAttribute('data-question');
                const t = hit.getAttribute('data-title');
                matrixDisplay.innerText = q ? `"${q}"` : t;
            });
            hit.addEventListener('mouseleave', () => {
                matrixDisplay.innerText = '- - -';
            });
        });
    }
});

// --- METODOLOJİ: MİMARİ ARAŞTIRMA YAKLAŞIMI ETKİLEŞİMİ ---
document.addEventListener('DOMContentLoaded', () => {
    const synthesisNode = document.querySelector('.arch-diag-synthesis');
    if (synthesisNode) {
        synthesisNode.style.cursor = 'pointer';
        synthesisNode.addEventListener('click', (e) => {
            if (e.target.closest('a')) return;
            if (typeof openMeropeStoryModal === 'function') {
                openMeropeStoryModal();
            }
        });
    }
});

// --- METODOLOJİ: ÜÇGEN DİYAGRAM & AKTİF LENS ETKİLEŞİMİ ---
document.addEventListener('DOMContentLoaded', () => {
    const lensPanel = document.getElementById('methodology-lens');
    const lensStatus = document.getElementById('m-lens-status');
    const lensContent = document.getElementById('m-lens-content');
    const lensButtons = document.querySelectorAll('.m-lens-btn');
    const triNodes = document.querySelectorAll('.m-tri-node-group');
    const triCore = document.getElementById('m-tri-core');
    const triEdges = document.querySelectorAll('.m-tri-edge-group');

    if (!lensPanel || !lensContent) return;

    const LENS_DATA = {
        all: {
            mode: 'ACTIVE LENS // EG. PRACTICE SYNTHESIS',
            badge: 'BARYCENTER // DYNAMIC SYNTHESIS',
            title: 'CONTINUOUS SPATIAL SYNTHESIS LOOP',
            quote: '“Architecture is an investigative feedback loop between ethical inquiry, site forensics, and unconventional spatial speculation.”',
            desc: 'Rather than executing predetermined briefs, projects dismantle assumptions, unearth dormant site memories, and prototype strange, provocative futures. All 12 constellation projects converge at this barycentric core.',
            flow: ['01. QUESTION', '02. EXCAVATE', '03. SPECULATE', '04. RETHINK'],
            footerLabel: 'BARYCENTRIC CORE // THE HIDDEN SISTER:',
            projects: [
                { title: 'THE HIDDEN SISTER (MEROPE)', url: '#design-approach' }
            ]
        },
        v1: {
            mode: 'FOCUSED LENS // VERTEX 01: CRITICAL INQUIRY',
            badge: 'APEX // VERTEX 01',
            title: 'CRITICAL INQUIRY // DECONSTRUCTING NORMS',
            quote: '“Whose labor, presence, and daily rituals does monumental architecture erase?”',
            desc: 'Transforms spatial design into an instrument of resistance. Challenges institutional dogma, centers forgotten civic labor, and investigates multispecies urban coexistence.',
            flow: ['ETHICAL AUDIT', 'INSTITUTIONAL CRITIQUE', 'SPATIAL JUSTICE'],
            footerLabel: 'MAPPED CONSTELLATION PROJECTS:',
            projects: [
                { title: '01. EMEK MUSEUM', url: './projects/emek-museum/' },
                { title: '02. STRAY', url: './projects/stray/' },
                { title: '04. SPROUTING GARDEN', url: './projects/sprouting-garden/' }
            ]
        },
        v2: {
            mode: 'FOCUSED LENS // VERTEX 02: CONTEXTUAL RESEARCH',
            badge: 'BASE-LEFT // VERTEX 02',
            title: 'CONTEXTUAL RESEARCH // MATERIAL MEMORY',
            quote: '“What does physical site, stone, and microclimate remember over time?”',
            desc: 'Treats context not as an empty plot, but as an unwritten physical archive of microclimatic comfort, stone wear, and historical urban strata.',
            flow: ['MICROCLIMATES', 'SEDIMENTARY LAYERS', 'EPHEMERAL ATMOSPHERES'],
            footerLabel: 'MAPPED CONSTELLATION PROJECTS:',
            projects: [
                { title: '03. CHRONOCLINES', url: './projects/chronoclines/' },
                { title: '05. MILLIEU', url: './projects/millieu/' },
                { title: '07. BAJO LA FRESCA', url: './projects/bajo-la-fresca/' },
                { title: '09. ARA SIRA', url: './projects/ara-sira/' },
                { title: '12. FIRE ESCAPE SIM', url: './projects/fire-escape-simulation/' }
            ]
        },
        v3: {
            mode: 'FOCUSED LENS // VERTEX 03: EXPERIMENTAL THINKING',
            badge: 'BASE-RIGHT // VERTEX 03',
            title: 'EXPERIMENTAL THINKING // STRANGE & UNCONVENTIONAL SOLUTIONS',
            quote: '“Why reproduce familiar formulas when space can propose strange, unexpected alternatives?”',
            desc: 'Rather than defaulting to standard architectural remedies, Experimental Thinking generates strange, provocative, and radically different proposals. By challenging accepted problem-solving dogmas, projects invent unorthodox spatial rituals, speculative systems, and unpredicted scenarios.',
            flow: ['REJECT FAMILIAR FIXES', 'STRANGE SPECULATION', 'UNORTHODOX PROPOSALS'],
            footerLabel: 'MAPPED CONSTELLATION PROJECTS:',
            projects: [
                { title: '10. THE EARTHEN', url: './projects/the-earthen/' },
                { title: '11. BIO-DECAY', url: './projects/bio-decay/' },
                { title: '08. WOOD WEAVE', url: './projects/wood-weave/' },
                { title: '12. FIRE ESCAPE SIM', url: './projects/fire-escape-simulation/' }
            ]
        },
        'edge-left': {
            mode: 'DIALECTICAL TENSION // LEFT AXIS',
            badge: 'AXIS 01 // INQUIRY &times; CONTEXT',
            title: 'SPATIAL JUSTICE &times; POLITICAL ECOLOGY OF SURVIVAL',
            quote: '“Disaster is never natural: how do built thresholds and labor conditions construct catastrophe?”',
            desc: 'Connecting workplace fatality memorials with high-rise fire evacuation simulations, interrogating how spatial design and institutional neglect construct disaster.',
            flow: ['LABOUR AUDIT', '⇄', 'EGRESS DYNAMICS'],
            footerLabel: 'BRIDGE WORKS:',
            projects: [
                { title: 'EMEK MUSEUM', url: './projects/emek-museum/' },
                { title: 'FIRE ESCAPE SIMULATION', url: './projects/fire-escape-simulation/' }
            ]
        },
        'edge-right': {
            mode: 'DIALECTICAL TENSION // RIGHT AXIS',
            badge: 'AXIS 02 // INQUIRY &times; STRANGE SPECULATION',
            title: 'SPATIAL JUSTICE &times; STRANGE SPECULATION',
            quote: '“How do critical ethics spark radically unexpected and provocative alternatives?”',
            desc: 'Connecting institutional critique and spatial justice with strange, speculative design alternatives that challenge conventional architectural recipes.',
            flow: ['ETHICAL AUDIT', '⇄', 'RADICAL SPECULATION'],
            footerLabel: 'BRIDGE WORKS:',
            projects: [
                { title: 'STRAY', url: './projects/stray/' },
                { title: 'BIO-DECAY', url: './projects/bio-decay/' }
            ]
        },
        'edge-bottom': {
            mode: 'DIALECTICAL TENSION // BASE AXIS',
            badge: 'AXIS 03 // CONTEXT &times; UNORTHODOX ALTERNATIVES',
            title: 'SITE MEMORY &times; UNORTHODOX ALTERNATIVES',
            quote: '“How does deep site excavation generate surprising, unpredicted solutions?”',
            desc: 'Historical microclimates, forgotten site layers, and vernacular traces repurposed to produce strange, unconventional spatial interventions rather than standard architectural forms.',
            flow: ['SITE SENSITIVITY', '⇄', 'UNORTHODOX PROPOSAL'],
            footerLabel: 'BRIDGE WORKS:',
            projects: [
                { title: 'BAJO LA FRESCA', url: './projects/bajo-la-fresca/' },
                { title: 'THE EARTHEN', url: './projects/the-earthen/' }
            ]
        }
    };

    let currentSelectedPole = 'all';

    function renderLens(poleKey) {
        const data = LENS_DATA[poleKey] || LENS_DATA.all;
        
        // başlık durumunu güncelle
        if (lensStatus) lensStatus.textContent = data.mode;
        
        // kutunun vurgu class'larını güncelle
        lensPanel.classList.remove('highlight-v1', 'highlight-v2', 'highlight-v3');
        if (poleKey === 'v1') lensPanel.classList.add('highlight-v1');
        else if (poleKey === 'v2') lensPanel.classList.add('highlight-v2');
        else if (poleKey === 'v3') lensPanel.classList.add('highlight-v3');

        // butonların aktif durumunu güncelle
        lensButtons.forEach(btn => {
            btn.classList.toggle('active', btn.getAttribute('data-pole') === poleKey);
        });

        // svg düğüm odağını güncelle
        triNodes.forEach(node => {
            node.classList.toggle('is-focused', node.getAttribute('data-pole') === poleKey);
        });

        // proje haplarının html'ini kur
        let projHtml = '';
        if (data.projects && data.projects.length > 0) {
            projHtml = data.projects.map(p => `<a href="${p.url}" class="m-lens-proj-pill">${p.title} &nearr;</a>`).join(' ');
        }

        // akış haplarının html'ini kur
        let flowHtml = data.flow.map((step, idx) => {
            return step === '⇄' 
                ? `<span class="m-flow-sep">&harr;</span>`
                : (idx > 0 && data.flow[idx - 1] !== '⇄' 
                    ? `<span class="m-flow-sep">&rarr;</span><span class="m-flow-step">${step}</span>` 
                    : `<span class="m-flow-step">${step}</span>`);
        }).join('');

        lensContent.innerHTML = `
            <div class="m-lens-card-inner">
                <div class="m-lens-meta-row">
                    <span class="m-lens-badge">${data.badge}</span>
                    <h3 class="m-lens-title">${data.title}</h3>
                </div>
                <p class="m-lens-quote">${data.quote}</p>
                <p class="m-lens-desc">${data.desc}</p>
                <div class="m-lens-footer-row">
                    <div class="m-lens-flow-pills">${flowHtml}</div>
                    <div class="m-lens-tag-list">
                        <span class="m-lens-tag-label">${data.footerLabel}</span>
                        ${projHtml}
                    </div>
                </div>
            </div>
        `;
    }

    // değiştirici butonlara tık
    lensButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            currentSelectedPole = btn.getAttribute('data-pole');
            renderLens(currentSelectedPole);
        });
    });

    // svg köşelerine hover ve tık
    triNodes.forEach(node => {
        const pole = node.getAttribute('data-pole');
        node.addEventListener('mouseenter', () => {
            renderLens(pole);
        });
        node.addEventListener('mouseleave', () => {
            renderLens(currentSelectedPole);
        });
        node.addEventListener('click', (e) => {
            if (!e.target.closest('.m-tri-tag-group')) {
                currentSelectedPole = pole;
                renderLens(currentSelectedPole);
            }
        });
    });

    // svg çekirdeğine hover ve tık
    if (triCore) {
        triCore.addEventListener('mouseenter', () => {
            renderLens('all');
        });
        triCore.addEventListener('mouseleave', () => {
            renderLens(currentSelectedPole);
        });
        triCore.addEventListener('click', () => {
            currentSelectedPole = 'all';
            renderLens('all');
        });
    }

    // svg gerilim kenarlarına hover
    triEdges.forEach(edge => {
        const edgeId = 'edge-' + edge.getAttribute('data-edge');
        edge.addEventListener('mouseenter', () => {
            renderLens(edgeId);
        });
        edge.addEventListener('mouseleave', () => {
            renderLens(currentSelectedPole);
        });
    });
});


// --- PROJE MODAL ETKİLEŞİMİ ---
document.addEventListener('DOMContentLoaded', () => {
    const projectModal = document.getElementById('project-modal');
    const modalClose = document.getElementById('modal-close');
    
    if (projectModal && modalClose) {
        const portfolioProjectSlugs = ['emek-museum', 'stray', 'you-were-here', 'chronoclines', 'millieu', 'sprouting-garden', 'bajo-la-fresca', 'wood-weave', 'ara-sira', 'the-earthen', 'bio-decay', 'fire-escape-simulation'];

        // kısa önizlemeler için iki dilli proje metinleri tek yerde
        const PROJECT_PREVIEW_STATEMENTS = {
            'emek-museum': {
                en: `
                    <p>Work-related accidents remain a persistent reality, particularly in Türkiye. Yet when workers lose their lives, the public narrative often ends with the accident itself; their labour, the time they gave, and the lives shaped through their work gradually disappear from view.</p>
                    <p style="font-size: 1.15rem; font-weight: 700; color: #0f172a; margin: 10px 0; border-left: 3px solid var(--proj-color, #2563eb); padding-left: 14px;">Emek Museum asks: what light costs?</p>
                    <p>The gasholders once made the gas that lit the city. Here the logic is turned around: every life lost at work takes a little more light out of the space.</p>
                    <p style="font-family: monospace; font-size: 0.82rem; font-weight: 600; color: var(--proj-color, #2563eb); letter-spacing: 0.05em;">Spatial research &amp; counter-monument initiative in progress.</p>
                `,
                tr: `
                    <p>İş cinayetleri ve iş kazaları, özellikle Türkiye'de süregelen yakıcı bir gerçeklik olmaya devam ediyor. Ancak emekçiler yaşamlarını yitirdiğinde, kamusal anlatı çoğunlukla kazanın kendisiyle son buluyor; onların emeği, verdikleri zaman ve emekleriyle biçimlenen yaşamlar ise zamanla görünmezleşiyor.</p>
                    <p style="font-size: 1.15rem; font-weight: 700; color: #0f172a; margin: 10px 0; border-left: 3px solid var(--proj-color, #2563eb); padding-left: 14px;">Emek Museum soruyor: ışığın bedeli ne?</p>
                    <p>Gazometreler bir zamanlar şehri aydınlatan gazı üretiyordu. Burada mantık tersine dönüyor: işte hayatını kaybeden her can, mekândaki ışığı biraz daha söndürüyor.</p>
                    <p style="font-family: monospace; font-size: 0.82rem; font-weight: 600; color: var(--proj-color, #2563eb); letter-spacing: 0.05em;">Mekânsal araştırma ve karşı-anıt inisiyatifi geliştirilme aşamasındadır.</p>
                `
            },
            'stray': {
                en: `
                    <p><strong>STRAY</strong> investigates the boundaries between purposelessness and presence in contemporary urban life. Grounded in 19th-century theories of the <em>Flâneur</em>, Situationist <em>dérive</em> (psychogeography), and the <em>Slow City</em> philosophy, the project questions the utilitarian tyranny of efficiency: <em>“Is doing nothing doing something?”</em> and <em>“Is it laziness to do (nothing)?”</em></p>
                    <p>Situated along the coastal tree canopy of Moda, Kadıköy, the building acts as an open urban interior where pedestrians naturally drift inward from the seaside promenade. A continuous multi-level ramp weaves through a series of transformative zones: from semi-outdoor frontyards framed by magenta mesh lattices, to active mark-making surfaces where visitors leave tangible traces of their thoughts, to flexible moveable-wall workshops, culminating in the contemplative sensory silence of <em>The Dark Room</em>.</p>
                `,
                tr: `
                    <p><strong>STRAY</strong>, çağdaş kent yaşamında amaçsızlık ile varoluş arasındaki sınırları araştıran bir mekânsal sorgulamadır. 19. yüzyılın <em>Flâneur</em> kavramından, Sitüasyonist <em>dérive</em> (psikocoğrafya) pratiklerinden ve <em>Sakin Şehir (Slow City)</em> felsefesinden beslenen proje, faydacı üretkenlik baskısını tersyüz eder: <em>“Hiçbir şey yapmamak bir şey yapmak mıdır?”</em> ve <em>“Aylaklık tembellik midir?”</em></p>
                    <p>Kadıköy Moda Sahili boyunca uzanan ağaç dokusunun arkasında konumlanan yapı, yayaların sahil hattından içeriye kendiliğinden sürüklendiği bir kentsel iç mekan gibi kurgulanmıştır. Sürekli bir rampa omurgası, pembe metal ızgaralarla filtrelenen yarı açık avlulardan, ziyaretçilerin çizimler ve izler bıraktığı etkileşimli yüzeylere, hareketli duvarlarla dönüşen atölyelere ve en üstte duyusal bir içe dönüş sunan <em>Karanlık Oda'ya (The Dark Room)</em> kadar uzanan kesintisiz bir deneyim sunar.</p>
                `
            },
            'you-were-here': {
                en: `
                    <p><strong>YOU WERE HERE.</strong> transforms the entire portfolio website into an active topological sensorium. When a visitor grants consent, their involuntary cursor gestures are recorded across the viewport as normalized coordinate vectors. Kinetic velocities are inverted into line stroke weights, while cognitive hesitations bloom into translucent cerulean halos.</p>
                    <p style="font-size: 1.15rem; font-weight: 700; color: #0f172a; margin: 10px 0; border-left: 3px solid var(--proj-color, #22c55e); padding-left: 14px;">Can an anonymous trace possess the weight of physical presence? Can a cursor line become an architectural memory?</p>
                    <p>Rather than surveillance, this is an open participatory monument: a persistent Cloud Firebase Firestore archive preserving both past and live traces, generating lightweight 1:1 PNG vector-raster artifacts, and superimposing all journeys into a living collective palimpsest.</p>
                `,
                tr: `
                    <p><strong>YOU WERE HERE.</strong>, tüm portfolyo web sitesini duyarlı bir mekânsal yüzeye dönüştürür. Ziyaretçi rıza verdiğinde, ekran üzerindeki tüm istemsiz imleç hareketleri normalize edilmiş koordinat vektörleri olarak kaydedilir. Hareket hızları ters orantılı çizgi kalınlıklarına dönüşürken, okuma ve düşünme duraklamaları yarı saydam mavi hâleler olarak çiçek açar.</p>
                    <p style="font-size: 1.15rem; font-weight: 700; color: #0f172a; margin: 10px 0; border-left: 3px solid var(--proj-color, #22c55e); padding-left: 14px;">Anonim bir imleç çizgisi fiziksel bir izin ağırlığına sahip olabilir mi? Dijital bir hat mekânsal bir belleğe dönüşebilir mi?</p>
                    <p>Bu sistem bir gözetleme mekanizması değil; katılımcı bir açık anıttır: geçmiş ve canlı tüm izleri Cloud Firebase Firestore üzerinde koruyan, hafif 1:1 PNG artefaktları üreten ve tüm ziyaretleri canlı bir kolektif dijital tortuda buluşturan bir bellek deneyi.</p>
                `
            },
            'chronoclines': {
                en: `
                    <p><strong>CHRONOCLINES</strong> interrogates how an urban territory registers and exhibits its own temporal transformations. Investigating algorithmic stratification and digital forensics, the project translates historical topographical sedimentations, spatial layers, and collective memory into generative cartographic artifacts.</p>
                    <p style="font-size: 1.15rem; font-weight: 700; color: #0f172a; margin: 10px 0; border-left: 3px solid var(--proj-color, #ea580c); padding-left: 14px;">Can a city exhibit itself?</p>
                    <p>By superimposing historical strata and contemporary urban flows, Chronoclines questions whether architectural representation can function not merely as a static blueprint, but as an evolving geological and societal clock.</p>
                `,
                tr: `
                    <p><strong>CHRONOCLINES</strong>, kentsel bir coğrafyanın kendi zamansal dönüşümlerini nasıl kaydettiğini ve sergilediğini sorgular. Algoritmik katmanlaşma ve dijital adli mimarlık tekniklerini araştıran proje; kentin tarihsel topoğrafik tortularını, mekânsal katmanlarını ve kolektif hafızasını üretken kartografik artefaktlara dönüştürür.</p>
                    <p style="font-size: 1.15rem; font-weight: 700; color: #0f172a; margin: 10px 0; border-left: 3px solid var(--proj-color, #ea580c); padding-left: 14px;">Bir kent kendi kendini sergileyebilir mi?</p>
                    <p>Tarihsel katmanlar ile çağdaş kentsel akışları üst üste bindiren Chronoclines, mimari temsilin yalnızca durağan bir plan değil, yaşayan jeolojik ve toplumsal bir saat olarak çalışıp çalışamayacağını tartışır.</p>
                `
            },
            'millieu': {
                en: `
                    <p><strong>Millieu</strong> (/mɪl'ju:/) explores the intersection of culinary ritual, neighborhood memory, and interior architecture in Kadıköy’s historic Yeldeğirmeni district. Defined as <em>a person’s social environment or atmosphere</em>, the project reinterprets the historical heritage of Yeldeğirmeni, where coastal winds once powered windmills transforming grain into flour, into a contemporary social hub centered around the craft of quiche.</p>
                    <p>Quiche functions as a circular architectural diagram of communal sharing. The geometric dialogue between windmill blades, the sliced pastry wedge, and the letterform <em>M</em> generates the entire spatial language: from custom triangular table bases and arched lighting brackets to an expansive stepped amphitheater framed by burgundy tubular steel pergolas.</p>
                `,
                tr: `
                    <p><strong>Millieu</strong> (/mɪl'ju:/), Kadıköy Yeldeğirmeni’nin köklü mahalle hafızası ile gastronomi ritüelini iç mimari bir deneyimde buluşturan bir mekânsal tasarımdır. Etimolojik olarak <em>kişinin içinde bulunduğu toplumsal çevre veya atmosfer</em> anlamına gelen "milieu" kavramı; geçmişte yel değirmenleriyle buğdayın una dönüştüğü bu tarihi semtte, kiş (quiche) pişirme ve paylaşma eylemi etrafında yeni bir kentsel buluşma alanına dönüşür.</p>
                    <p>Kiş, yuvarlak bütününden dilimlenerek paylaşılan formuyla projenin temel mekânsal şemasına ilham verir. Yel değirmeni kanatları, kiş dilimi ve "M" harfinin geometrik kesişimi; özel tasarım üçgen masa ayaklarından kemerli aydınlatmalara, bordo çelik konstrüksiyonlu amfi basamaklarından özel ambalaj ve menü tasarımına kadar tüm mekân tektoniğini şekillendirir.</p>
                `
            },
            'sprouting-garden': {
                en: `
                    <p><strong>Sprouting Garden</strong> is situated in a public park beside the historical Kuzguncuk Bostanı in Üsküdar, Istanbul. Its primary objective is to forge a shared-use community pavilion dedicated to cultivating, preparing, and serving a specialty culinary dish crafted from native bean varieties specifically adapted to Kuzguncuk’s microclimate.</p>
                    <p>Designed to weave gracefully into the park without severing the historical foot-traffic between adjacent streets (+18.00m to +22.50m), the pavilion is constructed entirely from wood with an open, perforated waffle structure. This porous skin provides climbing beans with an organic trellis while honoring the height and spread of mature park trees.</p>
                `,
                tr: `
                    <p><strong>Sprouting Garden</strong>, İstanbul'un Üsküdar ilçesinde, tarihi Kuzguncuk Bostanı'na komşu bir park alanında yer almaktadır. Projenin ana konusu, Kuzguncuk Bostanı'nda yetişen ve bölgenin iklimine uygun yerel fasulye çeşitlerinden yapılan özel bir ritüel yemeğinin hazırlanması, servis edilmesi ve yetiştirilmesi süreçlerini destekleyen ortak bir kamusal yapı tasarlamaktır.</p>
                    <p>Yapı, iki sokak arasındaki yaya geçirgenliğini koparmamak ve doğal çevreyle uyum içinde olmak için ahşaptan, boşluklu bir waffle strüktür olarak kurgulanmıştır. Açık ve gözenekli yapısı fasulyelerin sarmaşıklarına dikey tırmanma alanı sağlarken, parktaki mevcut ağaçların boyutlarına saygı göstererek etraflarından kıvrılır.</p>
                `
            },
            'bajo-la-fresca': {
                en: `
                    <p><strong>Bajo la Fresca</strong> is a contextual research and ephemeral spatial installation realized in Patio San Basilio 44 during the celebrated Fiesta de los Patios in Córdoba, Spain. Exploring the socio-climatic ritual of <em>tomar el fresco</em> (gathering outside in the evening cool), the project reinterprets the UNESCO-recognized courtyard as an atmospheric sanctuary of coexistence.</p>
                    <p>To overcome the strict ground and wall limitations of the historic courtyard, the installation suspends an undulating, lightweight pleated canopy that carries gradient-dyed cotton petals infused with fresh Andalusian orange and lemon peels alongside natural citronella essence. As convective evening breezes circulate, the suspended pouches sway gently, diffusing pleasant citrus notes and creating a sensory microclimatic refuge for neighbors and visitors below.</p>
                `,
                tr: `
                    <p><strong>Bajo la Fresca</strong>, Córdoba’nın dünyaca ünlü tarihi avlu şenlikleri (Fiesta de los Patios) sırasında Patio San Basilio 44 avlusunda hayata geçirilen bağlamsal bir araştırma ve mekânsal yerleştirmedir. Proje, akşam serinliğinde kapı önüne veya avluya çıkıp komşularla sohbet etme geleneği olan <em>tomar el fresco</em> ritüelini merkeze alır.</p>
                    <p>Tarihi avludaki dar zemin ve duvar kısıtlarını aşmak amacıyla avlunun gökyüzü boşluğuna dalgalı kumaş kıvrımlarından oluşan asılı bir gölgelik yerleştirilmiştir. Begonvil ve narenciye tonlarında degrade boyanmış pamuk liflerine emdirilen taze portakal-limon kabukları ve doğal sivrisinek kovucu esanslar, akşam esintileriyle avluya yayılarak altındaki ziyaretçilere ferahlatıcı bir mikroklimatik sığınak sunar.</p>
                `
            },
            'wood-weave': {
                en: `
                    <p><strong>WOOD WEAVE</strong> is formed by interlocking wooden pieces, each two meters in length, creating flexible spatial intervals between them. This design provides a generative civic space where individuals can showcase and display their creations, while offering local bazaar vendors and pedestrians the opportunity to personalize their own territories within the space.</p>
                    <p>Situated directly beside the historic market in Bursa, students and neighbors gather every Thursday morning following Wednesday's market day to collect leftover wooden fruit crates and agricultural surplus. Throughout the week, they experiment with wood joinery, botanical drying, textile sewing, and sculpting, discovering how to repurpose waste into functional community architecture.</p>
                `,
                tr: `
                    <p><strong>WOOD WEAVE</strong>, her biri iki metre uzunluğunda birbirine kenetlenen ahşap parçalardan meydana gelmekte ve aralarında zengin mekânsal boşluklar üretmektedir. Bu kurgu, kullanıcıların kendi üretimlerini sergileyebilecekleri ortak bir zemin sağlarken, Bursa Tarihi Çarşısı'nı kullanan esnafa ve mahalle sakinlerine mekân içinde kendi kişiselleştirilmiş alanlarını kurma özgürlüğü tanır.</p>
                    <p>Bursa'daki tarihi pazar alanının hemen bitişiğinde yer alan projede öğrenciler ve mahalle sakinleri, Çarşamba günleri kurulan pazarın ardından Perşembe sabahları atık ahşap meyve kasalarını ve sebze-meyve fazlalıklarını toplar. Hafta boyunca atölyelerde bu malzemeler kurutma, dikiş, yontu ve strüktürel eklemlenme teknikleriyle yeni mekân bileşenlerine dönüştürülür.</p>
                `
            },
            'ara-sira': {
                en: `
                    <p><strong>ARA-SIRA</strong> investigates dual-state spatial dynamics, collective play, and quiet contemplation within community architecture. Exploring how a single envelope can transition between energetic shared activity and introverted solitude, the project utilizes flexible furniture systems and tactile thresholds.</p>
                    <p style="font-size: 1.15rem; font-weight: 700; color: #0f172a; margin: 10px 0; border-left: 3px solid var(--proj-color, #818cf8); padding-left: 14px;">Can one space hold both play and quiet?</p>
                    <p>Through an editorial format and tactile full-scale mockups, Ara-Sıra demonstrates how modular timber and acoustic boundaries negotiate conflicting civic desires without resorting to permanent physical separation.</p>
                `,
                tr: `
                    <p><strong>ARA-SIRA</strong>, topluluk mekânlarında çift kutuplu mekânsal dinamikleri, kolektif oyun ve sessiz tefekkür hallerini araştırır. Tek bir mekân zarfının enerjik ortak faaliyetler ile içe dönük dinginlik arasında nasıl geçiş yapabileceğini esnek donatılar ve duyusal eşikler aracılığıyla inceler.</p>
                    <p style="font-size: 1.15rem; font-weight: 700; color: #0f172a; margin: 10px 0; border-left: 3px solid var(--proj-color, #818cf8); padding-left: 14px;">Bir mekân hem oyunu hem sessizliği aynı anda barındırabilir mi?</p>
                    <p>Editoryal bir yayın formatı ve birebir ölçekli prototipler üzerinden proje; modüler ahşap ve akustik sınırların, kalıcı duvarlara gerek kalmaksızın zıt kamusal beklentileri nasıl uzlaştırabileceğini ortaya koyar.</p>
                `
            },
            'the-earthen': {
                en: `
                    <p><strong>The Earthen</strong> is a healing sanctuary designed to cultivate physical and spiritual wellbeing through tactile connection with soil and clay. Likening the regenerative cycles of the earth (resting, decomposing, and blooming) to the natural rhythms of human life, it offers urbanites a restorative grounding space.</p>
                    <p>The architecture unfolds along a vertical wellbeing journey: subterranean mineral mud-bathing pools for physical release, radial clay-shaping workshops in the Material Creator Lab, and a rooftop living terrace garden. Curved conduits weave through the structure, circulating living water, slurry, and seeds across all levels.</p>
                `,
                tr: `
                    <p><strong>The Earthen</strong>, toprak ve kille kurulan dokunsal temas üzerinden fiziksel ve ruhsal esenlik (wellbeing) kazandıran bir iyileşme mekânıdır. Toprağın dinlenme, arınma ve yeniden canlanma döngülerini insan yaşamındaki iniş çıkışlar ve yenilenme süreçleriyle buluşturur.</p>
                    <p>Mekân dikey bir iyileşme rotası sunar: bedensel rahatlama sağlayan mineral çamur havuzları, zemin kattaki radyal kil şekillendirme atölyeleri ve en üstteki canlı teras bahçesi. Çok işlevli boru ağı ise su, tohum ve çamur dolaşımını sağlayarak yapıyı yaşayan bir metabolizmaya dönüştürür.</p>
                `
            },
            'bio-decay': {
                en: `
                    <p><strong>BIO-DECAY</strong> investigates non-petrochemical material life cycles within an urban interior, confronting the insidious presence of synthetic microplastics in daily consumption. Situated in the historic Milli Reasürans Passage in Nişantaşı, Istanbul, the project establishes a living organic archive, bio-materials laboratory, and public amphitheater fueled by local restaurant food waste.</p>
                    <p>Structured with a permanent steel wire grid skeleton, the architecture accepts decomposition as an intrinsic material quality: food-waste biopolymer panels soften, darken, and biodegrade over time, inviting visitors to harvest, cast, and replace degrading tiles in an unending cycle of civic renewal.</p>
                `,
                tr: `
                    <p><strong>BIO-DECAY</strong>, kentsel bir iç mekânda petrokimyasal olmayan malzeme yaşam döngülerini ve günlük tüketimimizdeki mikroplastik tehdidini araştırır. İstanbul Nişantaşı’ndaki tarihi Milli Reasürans Pasajı’nda konumlanan proje; çevre restoranların gıda atıklarıyla beslenen yaşayan organik bir arşiv, biyo-malzeme laboratuvarı ve kamusal amfi kurgular.</p>
                    <p>Kalıcı bir çelik hasır iskelet üzerine inşa edilen yapı, çözünmeyi mimarinin doğal bir parçası olarak kabul eder: atık gıdalardan üretilen biyo-plastik paneller zamanla renk değiştirir, kararır ve yavaşça ayrışır; ziyaretçiler kendi ürettikleri yeni panelleri eskileriyle değiştirerek yapıyı yaşayan bir döngüde tutar.</p>
                `
            },
            'fire-escape-simulation': {
                en: `
                    <p><strong>FIRE ESCAPE SIMULATION</strong> is a computational behavioral inquiry and spatial simulation investigating emergency crowd dynamics, exit route choices, and spatial panic under hazardous conditions.</p>
                    <p style="font-size: 1.15rem; font-weight: 700; color: #0f172a; margin: 10px 0; border-left: 3px solid var(--proj-color, #ef4444); padding-left: 14px;">Can you escape the fire?</p>
                    <p>By modeling individual agent behaviors, visibility occlusions, bottlenecks, and speed variations during emergency egress, the simulation interrogates whether conventional fire exit codes truly account for psychological hesitation and collective spatial instincts.</p>
                `,
                tr: `
                    <p><strong>FIRE ESCAPE SIMULATION</strong>, acil durum tahliye dinamiklerini, kaçış rotası tercihlerini ve tehlike anındaki mekânsal paniği araştıran hesaplamalı bir simülasyon ve davranış modelidir.</p>
                    <p style="font-size: 1.15rem; font-weight: 700; color: #0f172a; margin: 10px 0; border-left: 3px solid var(--proj-color, #ef4444); padding-left: 14px;">Yangından kaçabilir misin?</p>
                    <p>Bireysel etmen (agent) davranışlarını, duman ve görüş engellerini, darboğazları ve tahliye hızlarını simüle eden çalışma; standart yangın kaçış yönetmeliklerinin insan psikolojisindeki tereddüt ve kolektif içgüdüleri ne kadar doğru öngörebildiğini sorgular.</p>
                `
            }
        };

        // modal'ı kapat ve url hash'ini #constellation'a geri al
        function closeProjectModal() {
            projectModal.classList.add('hidden');
            document.body.style.overflow = '';
            const curHash = window.location.hash.replace(/^#/, '').trim();
            if (portfolioProjectSlugs.includes(curHash) || curHash.startsWith('project-') || curHash.startsWith('modal-') || curHash.startsWith('card-') || curHash === 'projects') {
                try {
                    history.replaceState(null, '', '#constellation');
                } catch (_) {}
            }
        }
        window.closeProjectModal = closeProjectModal;
        modalClose.addEventListener('click', closeProjectModal);

        function openProjectModalBySlug(slug, updateHash = true) {
            if (!slug) return;
            slug = slug.replace(/^(project-|modal-|card-)/, '').trim();
            navigateToProject(slug);
        }
        window.openProjectModalBySlug = openProjectModalBySlug;

        // projeye giden her linki yakala - gelinen yeri takip ederek direkt kendi sayfasına git
        document.body.addEventListener('click', (e) => {
            const link = e.target.closest('a[href*="./projects/"]');
            if (link) {
                // bu link küme durumundayken takımyıldız sahnesinin içindeyse,
                // sadece kullanıcı geçerli bir küme yıldızına direkt tıkladıysa izin ver
                const stage = link.closest('#hq-constellation-sky, .pleiades-observatory-stage');
                if (stage && stage.getAttribute('data-state') === 'cluster') {
                    if (!e.target.closest('.cluster-star-visual')) {
                        e.preventDefault();
                        e.stopImmediatePropagation();
                        return;
                    }
                }

                e.preventDefault();
                const href = link.getAttribute('href');
                if (href) {
                    navigateToProject(href);
                }
            }
        });

        // ayrı sayfa linklerine tıklamak geçmişi güncellesin, tarayıcının geri tuşu sorunsuz dönsün
        projectModal.addEventListener('click', (e) => {
            const standaloneBtn = e.target.closest('.modal-open-standalone-btn');
            if (standaloneBtn && window.lastOpenedProjectSlug) {
                try {
                    history.replaceState(null, '', '#' + window.lastOpenedProjectSlug);
                } catch (_) {}
            }
        });

        // escape tuşuyla kapat
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && !projectModal.classList.contains('hidden')) {
                closeProjectModal();
            }
        });

        // sayfa proje hash'iyle mi açıldı ya da ileri/geri hash mi tetikledi bak
        function checkHashAndOpenModal() {
            const curHash = window.location.hash.replace(/^#/, '').trim();
            if (portfolioProjectSlugs.includes(curHash) || curHash.startsWith('project-') || curHash.startsWith('modal-') || curHash.startsWith('card-')) {
                const initSlug = curHash.replace(/^(project-|modal-|card-)/, '');
                window.location.href = './projects/' + initSlug + '/';
            } else {
                if (!projectModal.classList.contains('hidden')) {
                    projectModal.classList.add('hidden');
                    document.body.style.overflow = '';
                }
            }
        }

        setTimeout(checkHashAndOpenModal, 80);
        window.addEventListener('hashchange', checkHashAndOpenModal);
        window.addEventListener('popstate', checkHashAndOpenModal);
    }

    // --- ARŞİV SORULARI & İÇ SES AKIŞI ---
    function initArchiveFeed() {
        const feedContainer = document.getElementById('archive-questions-feed');
        if (!feedContainer || !window.ARCHIVE_QUESTIONS) return;

        const searchInput = document.getElementById('archive-search-input');
        const clearBtn = document.getElementById('archive-search-clear');
        const countBadge = document.getElementById('archive-count-badge');
        const statCount = document.getElementById('archive-stat-count');

        // çoklu seçim durumu:
        const activeFilters = new Set();   // aktif etiketler
        const activeProjects = new Set();  // aktif proje id'leri
        let searchQuery = '';

        function toggleTag(tag) {
            if (tag === 'all') {
                activeFilters.clear();
            } else {
                if (activeFilters.has(tag)) {
                    activeFilters.delete(tag);
                } else {
                    activeFilters.add(tag);
                }
            }
            render();
        }

        function toggleProject(projectId) {
            if (projectId === 'all') {
                activeProjects.clear();
            } else {
                if (activeProjects.has(projectId)) {
                    activeProjects.delete(projectId);
                } else {
                    activeProjects.add(projectId);
                }
            }
            render();
        }

        function render() {
            // etiket butonlarının durumunu güncelle
            const tagButtons = document.querySelectorAll('#archive-filter-pills .archive-tag-btn, .archive-pill');
            const isAllTags = (activeFilters.size === 0);
            tagButtons.forEach(btn => {
                const f = btn.getAttribute('data-filter');
                if (f === 'all') {
                    btn.classList.toggle('active', isAllTags);
                } else {
                    btn.classList.toggle('active', activeFilters.has(f));
                }
            });

            // proje butonlarının durumunu güncelle & geçici arşivdeki projeleri gizle
            const projectButtons = document.querySelectorAll('#archive-filter-projects .archive-project-btn');
            const isAllProjects = (activeProjects.size === 0);
            projectButtons.forEach(btn => {
                const p = btn.getAttribute('data-project-filter');
                if (p && ARCHIVED_PROJECT_IDS.has(p)) {
                    btn.style.display = 'none';
                    btn.setAttribute('aria-hidden', 'true');
                    return;
                }
                if (p === 'all') {
                    btn.classList.toggle('active', isAllProjects);
                } else {
                    btn.classList.toggle('active', activeProjects.has(p));
                }
            });

            const query = searchQuery.trim().toLowerCase();
            let list = window.ARCHIVE_QUESTIONS.filter(item =>
                !(item.relatedProject && ARCHIVED_PROJECT_IDS.has(item.relatedProject.id))
            );

            // 1. etiket filtresi
            if (activeFilters.size === 1) {
                const single = Array.from(activeFilters)[0];
                list = list.filter(item => item.tags && item.tags.includes(single));
            } else if (activeFilters.size >= 2) {
                const filterArr = Array.from(activeFilters);
                const exactMatches = list.filter(item =>
                    item.tags && filterArr.every(t => item.tags.includes(t))
                );
                if (exactMatches.length > 0) {
                    list = exactMatches;
                } else {
                    list = list.filter(item =>
                        item.tags && filterArr.some(t => item.tags.includes(t))
                    );
                }
            }

            // 2. proje filtresi
            if (activeProjects.size > 0) {
                list = list.filter(item =>
                    item.relatedProject && activeProjects.has(item.relatedProject.id)
                );
            }

            // 3. yazıyla arama
            if (query) {
                list = list.filter(item =>
                    (item.question && item.question.toLowerCase().includes(query)) ||
                    (item.reflection && item.reflection.toLowerCase().includes(query)) ||
                    (item.tags && item.tags.some(t => t.toLowerCase().includes(query))) ||
                    (item.relatedProject && item.relatedProject.title.toLowerCase().includes(query))
                );
            }

            // üst çubuk rozeti & sayaç
            if (countBadge) {
                let badgeParts = [];
                if (activeFilters.size > 0) {
                    badgeParts.push(Array.from(activeFilters).map(t => `#${t.toUpperCase()}`).join(' + '));
                }
                if (activeProjects.size > 0) {
                    const projNames = Array.from(activeProjects).map(pid => {
                        const item = window.ARCHIVE_QUESTIONS.find(q => q.relatedProject && q.relatedProject.id === pid);
                        return item ? item.relatedProject.title : pid.toUpperCase();
                    });
                    badgeParts.push(`PROJ: ${projNames.join(' + ')}`);
                }

                if (badgeParts.length === 0) {
                    countBadge.textContent = `${list.length} INQUIRIES \u2022 ALL`;
                } else {
                    countBadge.textContent = `${list.length} INQUIRIES \u2022 ${badgeParts.join(' \u2022 ')}`;
                }
            }
            if (statCount) {
                statCount.textContent = list.length < 10 ? `0${list.length}` : `${list.length}`;
            }

            // boş durum
            if (list.length === 0) {
                feedContainer.innerHTML = `
                    <div class="archive-empty-feed">
                        <p class="a-empty-title">No inquiries match the selected filter combination.</p>
                        <button type="button" class="archive-reset-filter-btn" id="archive-reset-btn">[ RESET ALL FILTERS ]</button>
                    </div>
                `;
                const resetBtn = document.getElementById('archive-reset-btn');
                if (resetBtn) {
                    resetBtn.addEventListener('click', () => {
                        activeFilters.clear();
                        activeProjects.clear();
                        searchQuery = '';
                        if (searchInput) searchInput.value = '';
                        if (clearBtn) clearBtn.classList.add('hidden');
                        render();
                    });
                }
                return;
            }

            // soru kartları
            feedContainer.innerHTML = list.map(item => {
                const tagsHtml = (item.tags || []).map(t => {
                    const isTagActive = activeFilters.has(t);
                    return `<button type="button" class="a-tag ${isTagActive ? 'active' : ''}" data-tag="${t}"><span class="a-tag-sq"></span>${t.replace(/-/g, ' ')}</button>`;
                }).join(' ');
                const timeHtml = item.time ? `<span class="a-time-sep">&bull;</span><span class="a-time-clock">${item.time}</span>` : '';

                // karttaki proje etiketi doğrudan proje sayfasına, dış yazı varsa Medium etiketi o yazıya gider
                const projectPillHtml = item.relatedProject
                    ? (item.relatedProject.url
                        ? `<a href="${item.relatedProject.url}" class="a-project-pill ${activeProjects.has(item.relatedProject.id) ? 'active' : ''}" data-project-id="${item.relatedProject.id}" style="text-decoration: none;">PROJ: ${item.relatedProject.title}</a>`
                        : `<button type="button" class="a-project-pill ${activeProjects.has(item.relatedProject.id) ? 'active' : ''}" data-project-filter="${item.relatedProject.id}">PROJ: ${item.relatedProject.title}</button>`)
                    : (item.link
                        ? `<a href="${item.link}" class="a-project-pill a-external-pill" target="_blank" rel="noopener noreferrer" style="text-decoration: none;">${item.linkLabel || 'MEDIUM'} &#8599;</a>`
                        : '');

                // proje bağlantısı varsa projeye, dış yazı linki varsa yeni sekmede o yazıya gider
                const questionHtml = item.relatedProject && item.relatedProject.url
                    ? `<a href="${item.relatedProject.url}" class="archive-entry-question is-linked" data-cursor="question" data-project-id="${item.relatedProject.id}">&ldquo;${item.question}&rdquo;</a>`
                    : item.link
                        ? `<a href="${item.link}" class="archive-entry-question is-linked is-external" target="_blank" rel="noopener noreferrer" data-cursor="question" data-hover-hint="${item.hoverHint || 'See this question on Medium ↗'}"><span class="a-ext-arrow" aria-hidden="true">&#8599;</span>&ldquo;${item.question}&rdquo;</a>`
                        : `<p class="archive-entry-question">&ldquo;${item.question}&rdquo;</p>`;

                return `
                    <article class="archive-entry-card" data-archive-id="${item.id}">
                        <div class="archive-entry-meta">
                            <div class="archive-entry-timestamp">
                                <span class="a-time-date">${item.date}</span>
                                ${timeHtml}
                                ${projectPillHtml}
                            </div>
                            <div class="archive-entry-tags">
                                ${tagsHtml}
                            </div>
                        </div>
                        <div class="archive-entry-body">
                            ${questionHtml}
                        </div>
                    </article>
                `;
            }).join('');

            // dış yazı linkli soruların üstüne gelince imleç yanında küçük ipucu kutusu çıkar
            let hoverHintEl = document.getElementById('archive-cursor-hint');
            if (!hoverHintEl) {
                hoverHintEl = document.createElement('div');
                hoverHintEl.id = 'archive-cursor-hint';
                hoverHintEl.className = 'archive-cursor-hint';
                hoverHintEl.setAttribute('aria-hidden', 'true');
                document.body.appendChild(hoverHintEl);
            }
            const placeHoverHint = (e) => {
                const pad = 14;
                const w = hoverHintEl.offsetWidth || 220;
                const h = hoverHintEl.offsetHeight || 32;
                const left = Math.min(window.innerWidth - w - pad, e.clientX + 24);
                const top = Math.min(window.innerHeight - h - pad, e.clientY + 20);
                hoverHintEl.style.left = `${Math.max(pad, left)}px`;
                hoverHintEl.style.top = `${Math.max(pad, top)}px`;
            };
            feedContainer.querySelectorAll('.archive-entry-question.is-external[data-hover-hint]').forEach(extEl => {
                extEl.addEventListener('mouseenter', (e) => {
                    hoverHintEl.textContent = extEl.getAttribute('data-hover-hint') || '';
                    hoverHintEl.classList.add('is-visible');
                    placeHoverHint(e);
                });
                extEl.addEventListener('mousemove', placeHoverHint);
                extEl.addEventListener('mouseleave', () => {
                    hoverHintEl.classList.remove('is-visible');
                });
            });

            // tıklanabilir sorular ve proje etiketleri animasyonsuz direkt gidiyor, arşive dönüş durumu korunuyor
            feedContainer.querySelectorAll('.archive-entry-question.is-linked:not(.is-external), a.a-project-pill').forEach(linkEl => {
                linkEl.addEventListener('click', (e) => {
                    if (e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1) return;
                    const href = linkEl.getAttribute('href');
                    if (href) {
                        e.preventDefault();
                        try {
                            sessionStorage.setItem('portfolio_return_url', window.location.pathname + '#archive');
                            sessionStorage.setItem('portfolio_return_active', 'true');
                        } catch (_) {}
                        window.location.href = href;
                    }
                });
            });

            // url olmayan proje hapları varsa filtre olarak çalışmaya devam eder
            feedContainer.querySelectorAll('button.a-project-pill').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const pid = btn.getAttribute('data-project-filter');
                    if (pid) {
                        toggleProject(pid);
                    }
                });
            });

            // karttaki etiketler etiket filtresini aç/kapa yapıyor
            feedContainer.querySelectorAll('.a-tag').forEach(tagBtn => {
                tagBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const tag = tagBtn.getAttribute('data-tag');
                    if (tag) {
                        toggleTag(tag);
                    }
                });
            });
        }

        // etiket filtre butonlarına tık dinleyicisi ekle
        const tagFilterButtons = document.querySelectorAll('#archive-filter-pills .archive-tag-btn, .archive-pill');
        tagFilterButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const tag = btn.getAttribute('data-filter') || 'all';
                toggleTag(tag);
            });
        });

        // proje filtre butonlarına tık dinleyicisi ekle
        const projectFilterButtons = document.querySelectorAll('#archive-filter-projects .archive-project-btn');
        projectFilterButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const projId = btn.getAttribute('data-project-filter') || 'all';
                toggleProject(projId);
            });
        });

        // arama kutusu
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                searchQuery = e.target.value;
                if (clearBtn) {
                    clearBtn.classList.toggle('hidden', searchQuery.length === 0);
                }
                render();
            });
        }

        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                searchQuery = '';
                if (searchInput) searchInput.value = '';
                clearBtn.classList.add('hidden');
                render();
            });
        }

        // filtre şeritleri için etkileşimli yatay kayma
        function initArchiveFilterTrackDrift() {
            const trackWraps = document.querySelectorAll('.archive-filter-track-wrap');
            if (!trackWraps.length) return;

            trackWraps.forEach(wrap => {
                let currentScroll = wrap.scrollLeft;
                let targetScroll = wrap.scrollLeft;
                let isHovered = false;
                let rafId = null;

                function updateMask() {
                    const maxScroll = wrap.scrollWidth - wrap.clientWidth;
                    if (maxScroll <= 2) {
                        wrap.classList.add('no-overflow');
                        wrap.classList.remove('has-overflow', 'has-scroll-left', 'at-scroll-end');
                        return;
                    }
                    wrap.classList.remove('no-overflow');
                    wrap.classList.add('has-overflow');

                    if (wrap.scrollLeft > 6) {
                        wrap.classList.add('has-scroll-left');
                    } else {
                        wrap.classList.remove('has-scroll-left');
                    }

                    if (wrap.scrollLeft >= maxScroll - 6) {
                        wrap.classList.add('at-scroll-end');
                    } else {
                        wrap.classList.remove('at-scroll-end');
                    }
                }

                function step() {
                    const maxScroll = wrap.scrollWidth - wrap.clientWidth;
                    if (maxScroll > 0) {
                        const diff = targetScroll - currentScroll;
                        if (Math.abs(diff) > 0.35) {
                            currentScroll += diff * 0.085;
                            wrap.scrollLeft = currentScroll;
                            updateMask();
                            rafId = requestAnimationFrame(step);
                        } else {
                            currentScroll = targetScroll;
                            wrap.scrollLeft = currentScroll;
                            updateMask();
                            rafId = null;
                        }
                    } else {
                        rafId = null;
                        updateMask();
                    }
                }

                function requestStep() {
                    if (!rafId) {
                        rafId = requestAnimationFrame(step);
                    }
                }

                // panoramik takip: fare sağa gidince etiketler sola kayıp ilerideki maddeleri gösteriyor
                wrap.addEventListener('mousemove', (e) => {
                    const maxScroll = wrap.scrollWidth - wrap.clientWidth;
                    if (maxScroll <= 0) return;

                    const rect = wrap.getBoundingClientRect();
                    const relX = e.clientX - rect.left;
                    
                    const edgeBuffer = 32;
                    const effectiveWidth = Math.max(1, rect.width - (edgeBuffer * 2));
                    const clampedX = Math.max(0, Math.min(effectiveWidth, relX - edgeBuffer));
                    const ratio = clampedX / effectiveWidth;

                    targetScroll = ratio * maxScroll;
                    requestStep();
                });

                wrap.addEventListener('mouseenter', () => {
                    isHovered = true;
                    currentScroll = wrap.scrollLeft;
                });

                wrap.addEventListener('mouseleave', () => {
                    isHovered = false;
                });

                // fare tekerleğiyle yatay kaydırma
                wrap.addEventListener('wheel', (e) => {
                    const maxScroll = wrap.scrollWidth - wrap.clientWidth;
                    if (maxScroll <= 0) return;

                    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
                    if (Math.abs(delta) > 0) {
                        e.preventDefault();
                        targetScroll = Math.max(0, Math.min(maxScroll, targetScroll + (delta * 0.8)));
                        requestStep();
                    }
                }, { passive: false });

                // tarayıcının kendi scroll'uyla eşitleme
                wrap.addEventListener('scroll', () => {
                    if (!isHovered && !rafId) {
                        currentScroll = wrap.scrollLeft;
                        targetScroll = wrap.scrollLeft;
                        updateMask();
                    }
                }, { passive: true });

                if (window.ResizeObserver) {
                    const ro = new ResizeObserver(() => {
                        updateMask();
                    });
                    ro.observe(wrap);
                }

                updateMask();
                window.addEventListener('resize', () => {
                    const maxScroll = wrap.scrollWidth - wrap.clientWidth;
                    targetScroll = Math.min(targetScroll, Math.max(0, maxScroll));
                    updateMask();
                });

                document.addEventListener('visibilitychange', () => {
                    if (!document.hidden) updateMask();
                });
            });
        }

        render();
        initArchiveFilterTrackDrift();
    }

    initArchiveFeed();
});

// proje modal'ı için genel dil değiştirici

    window.toggleModalLang = function(lang) {
    const btns = document.querySelectorAll('.m-lang-btn');
    const panes = document.querySelectorAll('.m-desc-pane');
    btns.forEach(b => b.classList.remove('active'));
    panes.forEach(p => p.classList.remove('active'));
    if (lang === 'tr') {
        if (btns[1]) btns[1].classList.add('active');
        const trPane = document.getElementById('m-desc-tr');
        if (trPane) trPane.classList.add('active');
    } else {
        if (btns[0]) btns[0].classList.add('active');
        const enPane = document.getElementById('m-desc-en');
        if (enPane) enPane.classList.add('active');
    }
};



// =========================================================
// GÖRSELE TIKLAYIP ZOOM: BİLEREK KAPALI
// görseller sabit, tıklamak lightbox açmıyor.
// =========================================================
window.openUniversalFullscreenImage = function() {};
window.openLightbox = function() {};
window.closeLightbox = function() {};


// =========================================================================
// MEKANSAL KARE MATRİS MOTORU V3
// - main'deki orijinal proje soruları & kapak görselleri birebir
// - tamamen boş negatif alan hücreleri (arka plan grid kalabalığı yok, kesikli kutu yok)
// - iki katmanlı svg (arkada ambiyans çizgileri + önde aktif bağlantı hapları)
// =========================================================================
document.addEventListener('DOMContentLoaded', () => {
    const clusterGridEl = document.getElementById('ulker-cluster-grid');
    const clusterSvgBg = document.getElementById('ulker-cluster-svg-bg');
    const clusterSvgFg = document.getElementById('ulker-cluster-svg-fg');
    const clusterStageEl = document.getElementById('ulker-matrix-stage');

    const allGridEl = document.getElementById('all-projects-grid');
    const allSvgBg = document.getElementById('all-projects-svg-bg');
    const allSvgFg = document.getElementById('all-projects-svg-fg');
    const allStageEl = document.getElementById('all-projects-matrix-stage');

    // MAIN'DEKİ SORULAR, GÖRSELLER & YILLAR %100 BİREBİR
    const PROJECTS = {
        'emek-museum': {
            id: 'emek-museum',
            num: '01',
            title: 'EMEK MUSEUM',
            year: '2026',
            question: 'What light costs?',
            img: './assets/emek-museum-cover.jpg',
            url: './projects/emek-museum/',
            isCluster: true,
            star: 'Unseen Star',
            disciplines: ['Architectural Design', 'Spatial Design', 'Exhibition Design']
        },
        'stray': {
            id: 'stray',
            num: '02',
            title: 'STRAY',
            year: '2025',
            question: 'Is doing nothing doing something?',
            img: './assets/stray-project.png',
            url: './projects/stray/',
            isCluster: true,
            star: 'Unseen Star',
            disciplines: ['Spatial Design']
        },
        'you-were-here': {
            id: 'you-were-here',
            num: '03',
            title: 'YOU WERE HERE.',
            year: '2026',
            question: 'What remains of the movements we forget in the attention economy?',
            img: './assets/you-were-here-cover.png',
            url: './projects/you-were-here/',
            isCluster: true,
            star: 'Unseen Star',
            disciplines: ['Interactive & Simulation', 'Spatial Design']
        },
        'chronoclines': {
            id: 'chronoclines',
            num: '04',
            title: 'CHRONOCLINES',
            year: '2025',
            question: 'Can a city exhibit itself?',
            img: './assets/chronoclines-cover.jpg',
            url: './projects/chronoclines/',
            isCluster: false,
            star: null,
            disciplines: ['Spatial Design', 'Exhibition Design']
        },
        'millieu': {
            id: 'millieu',
            num: '05',
            title: 'MILLIEU',
            year: '2026',
            question: 'How does a culinary ritual shape a social atmosphere?',
            img: './assets/millieu-cover.png',
            url: './projects/millieu/',
            isCluster: false,
            star: null,
            disciplines: ['Spatial Design', 'Architectural Design']
        },
        'sprouting-garden': {
            id: 'sprouting-garden',
            num: '06',
            title: 'SPROUTING GARDEN',
            year: '2024',
            question: 'Can we build without displacing life?',
            img: './assets/sprouting-garden-cover.png',
            url: './projects/sprouting-garden/',
            isCluster: false,
            star: null,
            disciplines: ['Architectural Design', 'Bio-Material & Ecological', 'Spatial Design']
        },
        'bajo-la-fresca': {
            id: 'bajo-la-fresca',
            num: '07',
            title: 'BAJO LA FRESCA',
            year: '2026',
            question: 'How do you highlight beauty without stealing its spotlight?',
            img: './assets/bajo-la-fresca-hero.jpg',
            url: './projects/bajo-la-fresca/',
            isCluster: false,
            star: 'Unseen Star',
            disciplines: ['Spatial Design', 'Exhibition Design', 'Bio-Material & Ecological']
        },
        'wood-weave': {
            id: 'wood-weave',
            num: '08',
            title: 'WOOD WEAVE',
            year: '2024',
            question: 'When does waste become a place?',
            img: './assets/wood-weave-cover.png',
            url: './projects/wood-weave/',
            isCluster: false,
            star: null,
            disciplines: ['Architectural Design', 'Spatial Design', 'Bio-Material & Ecological']
        },
        'ara-sira': {
            id: 'ara-sira',
            num: '09',
            title: 'ARA-SIRA',
            year: '2024',
            question: 'Can one space hold both play and quiet?',
            img: './assets/ara-sira-cover.jpg?v=20261104-hq',
            url: './projects/ara-sira/',
            isCluster: false,
            star: null,
            disciplines: ['Editorial Design', 'Spatial Design', 'Architectural Design']
        },
        'the-earthen': {
            id: 'the-earthen',
            num: '10',
            title: 'THE EARTHEN',
            year: '2026',
            question: 'Is there life because there is death?',
            img: './assets/the-earthen-cover.png',
            url: './projects/the-earthen/',
            isCluster: true,
            star: 'Unseen Star',
            disciplines: ['Architectural Design', 'Bio-Material & Ecological', 'Spatial Design']
        },
        'bio-decay': {
            id: 'bio-decay',
            num: '11',
            title: 'BIO-DECAY',
            year: '2025',
            question: 'How many microplastics can we eat in a day?',
            img: './assets/bio-decay-render-cover.jpg',
            url: './projects/bio-decay/',
            isCluster: true,
            star: 'Unseen Star',
            disciplines: ['Bio-Material & Ecological', 'Spatial Design', 'Architectural Design']
        },
        'fire-escape-simulation': {
            id: 'fire-escape-simulation',
            num: '12',
            title: 'FIRE ESCAPE SIMULATION',
            year: '2026',
            question: 'Can you escape the fire?',
            img: './assets/fire-escape-wip.svg',
            url: './projects/fire-escape-simulation/',
            isCluster: false,
            star: null,
            disciplines: ['Interactive & Simulation', 'Spatial Design']
        }
    };

    // 4x2 ülker kümesi düzeni (5 ana ülker projesi + 1 sakin alcyone girişi + 2 tamamen boş alan)
    // yapılış sırasına göre: yeni projeler üst satırda, eskiler alt satırda
    const CLUSTER_MATRIX_SLOTS = [
        { type: 'alcyone' },                             // (0, 0)
        { type: 'project', id: 'emek-museum' },          // (1, 0) 1 numara en yeni
        { type: 'project', id: 'the-earthen' },          // (2, 0) #6
        { type: 'project', id: 'you-were-here' },         // (3, 0)

        { type: 'diagram' },                         // (0, 1) vektör görünmeyen yıldızlar plakası
        { type: 'project', id: 'stray' },                 // (1, 1) #9
        { type: 'star', name: 'Atlas & Pleione', spec: 'Parent Stars \u2022 M45' }, // (2, 1) gök yıldızı
        { type: 'project', id: 'bio-decay' }              // (3, 1) #8
    ];

    const CLUSTER_RELATIONS = [
        { a: 'emek-museum', b: 'stray', label: 'INVISIBLE URBAN RHYTHMS', ambient: true },
        { a: 'stray', b: 'the-earthen', label: 'CARE · PAUSE · NONHUMAN AGENCY', ambient: true },
        { a: 'the-earthen', b: 'bio-decay', label: 'EARTH CYCLES · MATERIAL DECAY', ambient: true },
        { a: 'stray', b: 'you-were-here', label: 'PRESENCE · TRACES · PARTICIPATION', ambient: true }
    ];
    // see all projects'teki 4x5 mekansal grid
    // benim yaptığım sıraya göre kesin sıralı:
    // en yeni en üstte (satır 0), ilk yapılan en altta (satır 4)
    // 1. Emek Museum -> 2. Fire Escape Simulation -> 3. You Were Here. -> 4. Bajo La Fresca ->
    // 5. Millieu -> 6. The Earthen -> 7. Chronoclines -> 8. Bio-Decay ->
    // 9. Stray -> 10. Ara-Sira -> 11. Wood Weave -> 12. Sprouting Garden
    const ALL_PROJECTS_MATRIX_SLOTS = [
        // satır 0 (en yeni: #1, #2, #3):
        { type: 'project', id: 'emek-museum' },           // #1 en yeni
        { type: 'star', name: 'Maia', spec: '20 Tauri \u2022 M45' }, // ülker yıldızı
        { type: 'project', id: 'fire-escape-simulation' }, // #2
        { type: 'project', id: 'you-were-here' },          // #3

        // satır 1 (yakın: #4, #5):
        { type: 'project', id: 'millieu' },               // sütun 0 (#5)
        { type: 'star', name: 'Electra', spec: '17 Tauri \u2022 M45' }, // ülker yıldızı
        { type: 'project', id: 'bajo-la-fresca' },        // sütun 2 (#4)
        { type: 'star', name: 'Taygeta', spec: '19 Tauri \u2022 M45' }, // ülker yıldızı

        // satır 2 (orta: #6, #7):
        { type: 'star', name: 'Alcyone', spec: '\u03B7 Tauri \u2022 Core Star' }, // ülker yıldızı çekirdeği
        { type: 'project', id: 'the-earthen' },           // #6
        { type: 'project', id: 'chronoclines' },          // #7
        { type: 'star', name: 'Merope', spec: '23 Tauri \u2022 M45' }, // ülker yıldızı

        // satır 3 (daha eski: #8, #9):
        { type: 'project', id: 'stray' },                 // #9
        { type: 'star', name: 'Celaeno', spec: '16 Tauri \u2022 M45' }, // ülker yıldızı
        { type: 'star', name: 'Asterope', spec: '21 Tauri \u2022 M45' }, // ülker yıldızı
        { type: 'project', id: 'bio-decay' },             // #8

        // satır 4 (en eski/ilk yapılan: #10, #11, #12):
        { type: 'project', id: 'wood-weave' },            // #11
        { type: 'star', name: 'Atlas & Pleione', spec: 'Parent Stars \u2022 M45' }, // ülker yıldızı
        { type: 'project', id: 'ara-sira' },              // #10
        { type: 'project', id: 'sprouting-garden' }       // #12 ilk yapılan
    ];

    // seçilmiş birebir tematik bağlar (main/script.js'teki temalar aynen)
    const ALL_PROJECTS_RELATIONS = [
        { a: 'emek-museum', b: 'fire-escape-simulation', label: 'DISASTER IS NEVER NATURAL', ambient: true },
        { a: 'stray', b: 'the-earthen', label: 'CARE · PAUSE · NONHUMAN AGENCY', ambient: true },
        { a: 'sprouting-garden', b: 'bio-decay', label: 'BIO-MATERIALS · ECOLOGICAL CYCLES', ambient: true },
        { a: 'sprouting-garden', b: 'bajo-la-fresca', label: 'CLIMATIC COMFORT · LIVING ECOLOGIES', ambient: true },
        { a: 'wood-weave', b: 'ara-sira', label: 'MAKING · COMMUNITY · CONSTRUCTION', ambient: true },
        { a: 'emek-museum', b: 'stray', label: 'INVISIBLE URBAN RHYTHMS', ambient: false },
        { a: 'emek-museum', b: 'chronoclines', label: 'CIVIC ARCHIVE · URBAN MEMORY', ambient: false },
        { a: 'fire-escape-simulation', b: 'chronoclines', label: 'URBAN FLOWS & THRESHOLDS', ambient: false },
        { a: 'the-earthen', b: 'bio-decay', label: 'EARTH CYCLES · MATERIAL DECAY', ambient: false },
        { a: 'bajo-la-fresca', b: 'wood-weave', label: 'TACTILE PAVILION CRAFT', ambient: false },
        { a: 'stray', b: 'you-were-here', label: 'PRESENCE · TRACES · PARTICIPATION', ambient: false },
        { a: 'ara-sira', b: 'you-were-here', label: 'PARTICIPATORY MEMORY', ambient: false },
        { a: 'the-earthen', b: 'fire-escape-simulation', label: 'BODILY THRESHOLDS', ambient: false },
        { a: 'fire-escape-simulation', b: 'bio-decay', label: 'TEMPORAL URGENCY', ambient: false }
    ];
    // istediğim gibi proje bağlantı çizgileri sadece all projects bölümünde kapalı:
    const ENABLE_ALL_PROJECTS_CONNECTIONS = false;
    const activeAllProjectsRelations = ENABLE_ALL_PROJECTS_CONNECTIONS ? ALL_PROJECTS_RELATIONS : [];


        function renderSquareTile(p, originTab) {
        const starMeta = (originTab === 'main' && p.isCluster)
            ? `<span class="sq-star-tag" title="Ülker Selected Cluster">&#x2726; ${p.year}</span>`
            : `<span class="sq-year-tag">${p.year}</span>`;

        return `
            <article class="sq-cell sq-project-tile" data-proj-id="${p.id}" data-origin-tab="${originTab}">
                <a href="${p.url}" class="sq-tile-link" data-origin-nav="${originTab}">
                    <div class="sq-img-box" data-node-anchor="${p.id}">
                        <img src="${p.img}" alt="${p.title}" class="sq-tile-img" loading="eager">
                    </div>
                    <div class="sq-caption">
                        <p class="sq-question">${p.question}</p>
                        <div class="sq-title-bar">
                            <span class="sq-title">${p.num} &middot; ${p.title}</span>
                            ${starMeta}
                        </div>
                    </div>
                </a>
            </article>
        `;
    }

    
    function getConceptDiagramSvgMarkup() {
        const unseenStarPoints = [
            [216, 86], [256, 130], [302, 176], [292, 242],
            [206, 168], [232, 218], [180, 274], [124, 290],
            [128, 216], [78, 176], [140, 96], [82, 114]
        ].slice(0, activeProjectCount);

        const unseenStarsMarkup = unseenStarPoints
            .map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="2.7" fill="#1e3a5f" />`)
            .join('\n                    ');

        return `
            <svg viewBox="0 0 360 360" class="unseen-diagram-svg" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <!-- 0. ASTRONOMICAL SURVEY PLATE HEADER -->
                <text x="180" y="28" text-anchor="middle"
                      font-family="var(--font-mono, 'IBM Plex Mono', monospace)"
                      font-size="8.5" font-weight="500" letter-spacing="0.18em" fill="#1e3a5f">
                    M45 &middot; &Uuml;LKER ATLAS
                </text>

                <!-- Single Whisper-Faint Celestial Horizon Ring -->
                <circle cx="182" cy="182" r="118" fill="none" stroke="rgba(30, 58, 95, 0.12)" stroke-width="0.7" stroke-dasharray="1.5 4.5" />

                <!-- 1. GÖRÜNEN ÜLKER KÜMESİ (Merkezde yalın çizgisel yıldızlar) -->
                <g class="diag-visible-core">
                    <polyline points="120,135 145,115 165,138 135,175 170,210 190,175 165,138"
                              stroke="#bfb8ac" stroke-width="0.85" stroke-linecap="round" stroke-linejoin="round" fill="none" />
                    <line x1="190" y1="175" x2="235" y2="168" stroke="#bfb8ac" stroke-width="0.85" />
                    <line x1="235" y1="168" x2="238" y2="152" stroke="#bfb8ac" stroke-width="0.85" />

                    <circle cx="190" cy="175" r="2.1" fill="#a0988b" />
                    <circle cx="170" cy="210" r="2" fill="#a0988b" />
                    <circle cx="135" cy="175" r="2" fill="#a0988b" />
                    <circle cx="165" cy="138" r="2.4" fill="#b4654a" />
                    <circle cx="145" cy="115" r="1.8" fill="#a0988b" />
                    <circle cx="120" cy="135" r="1.8" fill="#a0988b" />
                    <circle cx="235" cy="168" r="2" fill="#a0988b" />
                    <circle cx="238" cy="152" r="1.8" fill="#a0988b" />
                </g>

                <!-- 2. PROJELER (Tekil Prusya mürekkebi yıldız noktaları) -->
                <g class="diag-unseen-projects">
                    ${unseenStarsMarkup}
                </g>

                <!-- 3. YALIN ARŞİV LEJANTI -->
                <g class="diag-legend">
                    <line x1="48" y1="336" x2="66" y2="336" stroke="#bfb8ac" stroke-width="0.9" />
                    <circle cx="57" cy="336" r="1.9" fill="#a0988b" />
                    <text x="72" y="339"
                          font-family="var(--font-mono, 'IBM Plex Mono', monospace)"
                          font-size="7.5" font-weight="400" letter-spacing="0.09em" fill="#847f75">
                        &Uuml;LKER (MAIN CLUSTER)
                    </text>

                    <circle cx="220" cy="336" r="2.7" fill="#1e3a5f" />
                    <text x="230" y="339"
                          font-family="var(--font-mono, 'IBM Plex Mono', monospace)"
                          font-size="7.5" font-weight="500" letter-spacing="0.09em" fill="#1e3a5f">
                        ${activeProjectCount} UNSEEN STARS
                    </text>
                </g>
            </svg>
        `;
    }

    const activeProjectCount = Object.keys(PROJECTS).filter(id => !ARCHIVED_PROJECT_IDS.has(id)).length;
    const seeAllTopLabel = document.querySelector('#ulker-see-all-top-btn span:first-child');
    if (seeAllTopLabel) seeAllTopLabel.textContent = `SEE ALL ${activeProjectCount} UNSEEN STARS`;
    const allProjectsKicker = document.querySelector('#tab-projects .matrix-kicker');
    if (allProjectsKicker) allProjectsKicker.textContent = `ALL PROJECTS \u2014 ${activeProjectCount} UNSEEN STARS`;
    const allProjectsSubtitle = document.querySelector('#tab-projects .matrix-subtitle');
    if (allProjectsSubtitle) {
        allProjectsSubtitle.textContent = `${activeProjectCount} unseen stars across open architectural space \u2014 exploring spatial, material, and structural inquiries.`;
    }

    function renderConceptDiagramCell() {
        return `
            <div class="sq-cell sq-diagram-cell" id="unseen-diagram-cell" aria-hidden="true">
                <div class="sq-diagram-plate" id="unseen-diagram-plate">
                    ${getConceptDiagramSvgMarkup()}
                </div>
            </div>
        `;
    }

    function renderVoidCell(slot) {
        if (slot.type === 'alcyone') {
            return `
                <div class="sq-cell sq-void-cell sq-alcyone-cell">
                    <div class="sq-alcyone-inner">
                        <span class="sq-alcyone-star">M45 &bull; THE UNSEEN CLUSTER</span>
                        <h2 class="sq-alcyone-title">Not the stars already visible, but the ones I saw in the dark.</h2>
                        <p class="sq-alcyone-desc">
                            Beyond the few prominent stars of &Uuml;lker, each project is an unseen star, tracing hidden spatial layers and silent inquiries across open space.
                        </p>
                        <button type="button" class="sq-alcyone-cta" onclick="goToPage('projects');" data-cursor="dot">
                            SEE ALL ${activeProjectCount} UNSEEN STARS &rarr;
                        </button>
                    </div>
                </div>
            `;
        }
        if (slot.type === 'star') {
            return `
                <div class="sq-cell sq-void-cell sq-celestial-cell" aria-hidden="true">
                    <div class="sq-celestial-inner">
                        <svg viewBox="0 0 80 80" class="sq-celestial-svg" xmlns="http://www.w3.org/2000/svg">
                            <!-- Engraved Celestial Star Atlas Mark -->
                            <circle cx="40" cy="40" r="16" fill="none" stroke="rgba(30, 58, 95, 0.16)" stroke-width="0.7" stroke-dasharray="1.5 3.5" />
                            <path d="M40 16 L41.6 38.4 L64 40 L41.6 41.6 L40 64 L38.4 41.6 L16 40 L38.4 38.4 Z" fill="rgba(30, 58, 95, 0.24)" />
                            <circle cx="40" cy="40" r="2.2" fill="#1e3a5f" />
                        </svg>
                        <div class="sq-celestial-meta">
                            <span class="sq-celestial-star-name">${slot.name}</span>
                            <span class="sq-celestial-star-spec">${slot.spec}</span>
                        </div>
                    </div>
                </div>
            `;
        }
        return `<div class="sq-cell sq-void-cell" aria-hidden="true"></div>`;
    }

    if (clusterGridEl) {
        clusterGridEl.innerHTML = CLUSTER_MATRIX_SLOTS.map(slot => {
            if (slot.type === 'project') {
                if (ARCHIVED_PROJECT_IDS.has(slot.id)) return renderVoidCell({ type: 'void' });
                return renderSquareTile(PROJECTS[slot.id], 'main');
            }
            if (slot.type === 'diagram') return renderConceptDiagramCell();
            return renderVoidCell(slot);
        }).join('');
    }

    if (allGridEl) {
        allGridEl.innerHTML = ALL_PROJECTS_MATRIX_SLOTS.map(slot => {
            if (slot.type === 'project') {
                if (ARCHIVED_PROJECT_IDS.has(slot.id)) return renderVoidCell({ type: 'void' });
                return renderSquareTile(PROJECTS[slot.id], 'projects');
            }
            return renderVoidCell(slot);
        }).join('');
    }

    function getRectBorderPoint(rectInfo, tx, ty) {
        const cx = rectInfo.cx;
        const cy = rectInfo.cy;
        const dx = tx - cx;
        const dy = ty - cy;
        if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return { x: cx, y: cy };

        const hw = rectInfo.w / 2 + 2;
        const hh = rectInfo.h / 2 + 2;
        const scaleX = Math.abs(dx) > 0.001 ? hw / Math.abs(dx) : Infinity;
        const scaleY = Math.abs(dy) > 0.001 ? hh / Math.abs(dy) : Infinity;
        const scale = Math.min(scaleX, scaleY);
        return {
            x: cx + dx * scale,
            y: cy + dy * scale
        };
    }

    function renderArchitecturalGridLines(stageEl, gridEl) {
        if (!stageEl || !gridEl) return '';
        const stageRect = stageEl.getBoundingClientRect();
        if (!stageRect.width || !stageRect.height) return '';

        const cells = Array.from(gridEl.children);
        if (!cells.length) return '';

        const rects = cells.map(cell => {
            const r = cell.getBoundingClientRect();
            return {
                left: r.left - stageRect.left,
                right: r.right - stageRect.left,
                top: r.top - stageRect.top,
                bottom: r.bottom - stageRect.top,
                width: r.width,
                height: r.height
            };
        }).filter(r => r.width > 10 && r.height > 10);

        if (!rects.length) return '';

        // 1. hücreleri ayrı sütun bantlarına grupla (sol koordinata göre)
        const colClusters = [];
        const colTolerance = 18;
        rects.forEach(r => {
            let col = colClusters.find(c => Math.abs(c.avgLeft - r.left) < colTolerance);
            if (!col) {
                col = { lefts: [], rights: [], avgLeft: r.left };
                colClusters.push(col);
            }
            col.lefts.push(r.left);
            col.rights.push(r.right);
            col.avgLeft = col.lefts.reduce((a, b) => a + b, 0) / col.lefts.length;
        });
        colClusters.sort((a, b) => a.avgLeft - b.avgLeft);

        if (colClusters.length < 2) return '';

        const cols = colClusters.map(c => ({
            left: c.lefts.reduce((a, b) => a + b, 0) / c.lefts.length,
            right: c.rights.reduce((a, b) => a + b, 0) / c.rights.length
        }));

        // 2. hücreleri ayrı satır bantlarına grupla (üst koordinata göre)
        const rowClusters = [];
        const rowTolerance = 22;
        rects.forEach(r => {
            let row = rowClusters.find(rw => Math.abs(rw.avgTop - r.top) < rowTolerance);
            if (!row) {
                row = { tops: [], bottoms: [], avgTop: r.top };
                rowClusters.push(row);
            }
            row.tops.push(r.top);
            row.bottoms.push(r.bottom);
            row.avgTop = row.tops.reduce((a, b) => a + b, 0) / row.tops.length;
        });
        rowClusters.sort((a, b) => a.avgTop - b.avgTop);

        const rows = rowClusters.map(rw => ({
            top: rw.tops.reduce((a, b) => a + b, 0) / rw.tops.length,
            bottom: Math.max(...rw.bottoms)
        }));

        // 3. yarım boşluk ölçülerini hesapla
        let totalGapX = 0;
        for (let i = 0; i < cols.length - 1; i++) {
            totalGapX += (cols[i + 1].left - cols[i].right);
        }
        const halfGapX = totalGapX / (cols.length - 1) / 2;

        let totalGapY = 0;
        for (let j = 0; j < rows.length - 1; j++) {
            totalGapY += (rows[j + 1].top - rows[j].bottom);
        }
        const halfGapY = rows.length > 1 ? (totalGapY / (rows.length - 1) / 2) : 20;

        // 4. dikey çizgilerin x konumlarını hesapla (dış sınırlar + iç sütun ayırıcılar)
        const vLines = [];
        vLines.push(cols[0].left - halfGapX);
        for (let i = 0; i < cols.length - 1; i++) {
            vLines.push((cols[i].right + cols[i + 1].left) / 2);
        }
        vLines.push(cols[cols.length - 1].right + halfGapX);

        // 5. yatay çizgilerin y konumlarını hesapla (dış sınırlar + iç satır ayırıcılar)
        const hLines = [];
        hLines.push(rows[0].top - halfGapY);
        for (let j = 0; j < rows.length - 1; j++) {
            hLines.push((rows[j].bottom + rows[j + 1].top) / 2);
        }
        hLines.push(rows[rows.length - 1].bottom + halfGapY);

        const minX = vLines[0];
        const maxX = vLines[vLines.length - 1];
        const minY = hLines[0];
        const maxY = hLines[hLines.length - 1];
        const overshoot = 6;

        let svgMarkup = '<g class="matrix-arch-grid-group">';

        // kesintisiz dikey çizgiler
        vLines.forEach(x => {
            svgMarkup += `<line x1="${x.toFixed(1)}" y1="${(minY - overshoot).toFixed(1)}" x2="${x.toFixed(1)}" y2="${(maxY + overshoot).toFixed(1)}" class="matrix-arch-grid-line" />`;
        });

        // kesintisiz yatay çizgiler
        hLines.forEach(y => {
            svgMarkup += `<line x1="${(minX - overshoot).toFixed(1)}" y1="${y.toFixed(1)}" x2="${(maxX + overshoot).toFixed(1)}" y2="${y.toFixed(1)}" class="matrix-arch-grid-line" />`;
        });

        // her kesişimde sakin küçük hizalama noktaları
        vLines.forEach(x => {
            hLines.forEach(y => {
                svgMarkup += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.35" class="matrix-arch-dot" />`;
            });
        });

        svgMarkup += `
            <text x="${(minX + 6).toFixed(1)}" y="${(minY - 14).toFixed(1)}" class="matrix-arch-blueprint-text">M45 &middot; &Uuml;LKER CLUSTER &middot; 03h 47m +24&deg; 07&prime;</text>
        `;
        svgMarkup += '</g>';
        return svgMarkup;
    }

    
    function getCardAnchorPoint(cardInfo, targetX, targetY) {
        const cx = cardInfo.imgCx;
        const cy = cardInfo.imgCy;
        const dx = targetX - cx;
        const dy = targetY - cy;

        if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return { x: cx, y: cy };

        const hw = cardInfo.imgW / 2 + 1;
        const hhTop = cardInfo.imgH / 2 + 1;
        const hhBottom = cardInfo.fullBottom - cardInfo.imgCy + 3;

        // hedef çoğunlukla aşağıdaysa (dy > 0 ve dik aşağı):
        if (dy > 0 && Math.abs(dy) >= Math.abs(dx) * 0.7) {
            const x = cx + dx * (hhBottom / dy);
            return {
                x: Math.max(cardInfo.imgLeft + 14, Math.min(cardInfo.imgRight - 14, x)),
                y: cardInfo.fullBottom + 1
            };
        }

        // hedef çoğunlukla yukarıdaysa (dy < 0 ve dik yukarı):
        if (dy < 0 && Math.abs(dy) >= Math.abs(dx) * 0.7) {
            const x = cx + dx * (-hhTop / dy);
            return {
                x: Math.max(cardInfo.imgLeft + 14, Math.min(cardInfo.imgRight - 14, x)),
                y: cardInfo.imgTop - 1
            };
        }

        // yatay bağlantılar: görsel kutusunun sol ya da sağ kenarından çık
        if (dx > 0) {
            const y = cy + dy * (hw / dx);
            return {
                x: cardInfo.imgRight + 1,
                y: Math.max(cardInfo.imgTop + 14, Math.min(cardInfo.imgBottom - 14, y))
            };
        } else {
            const y = cy + dy * (-hw / dx);
            return {
                x: cardInfo.imgLeft - 1,
                y: Math.max(cardInfo.imgTop + 14, Math.min(cardInfo.imgBottom - 14, y))
            };
        }
    }

    function drawMatrixConnections(stageEl, svgBg, svgFg, relations, hoveredId = null, activeFilterSet = null) {
        if (!stageEl || !svgBg || !svgFg) return;
        const stageRect = stageEl.getBoundingClientRect();
        if (!stageRect.width || !stageRect.height) return;

        svgBg.setAttribute('viewBox', `0 0 ${stageRect.width} ${stageRect.height}`);
        svgFg.setAttribute('viewBox', `0 0 ${stageRect.width} ${stageRect.height}`);

        const gridEl = stageEl.querySelector('.spatial-square-grid');
        let bgHtml = renderArchitecturalGridLines(stageEl, gridEl);

        const cardData = {};
        stageEl.querySelectorAll('.sq-project-tile').forEach(tile => {
            const id = tile.getAttribute('data-proj-id');
            const imgBox = tile.querySelector('.sq-img-box') || tile;
            const imgR = imgBox.getBoundingClientRect();
            const fullR = tile.getBoundingClientRect();
            if (fullR.width > 0 && fullR.height > 0) {
                cardData[id] = {
                    imgCx: imgR.left - stageRect.left + imgR.width / 2,
                    imgCy: imgR.top - stageRect.top + imgR.height / 2,
                    imgW: imgR.width,
                    imgH: imgR.height,
                    imgLeft: imgR.left - stageRect.left,
                    imgRight: imgR.right - stageRect.left,
                    imgTop: imgR.top - stageRect.top,
                    imgBottom: imgR.bottom - stageRect.top,
                    fullBottom: fullR.bottom - stageRect.top
                };
            }
        });

        let fgLinesHtml = '';
        const activeLabels = [];

        relations.forEach(rel => {
            const cA = cardData[rel.a];
            const cB = cardData[rel.b];
            if (!cA || !cB) return;

            const inFilter = !activeFilterSet || (activeFilterSet.has(rel.a) && activeFilterSet.has(rel.b));
            const isHoverConnected = hoveredId && inFilter && (rel.a === hoveredId || rel.b === hoveredId);
            const isFilterConnected = !hoveredId && activeFilterSet && inFilter;
            const isHighlighted = isHoverConnected;
            const isDimmed = (hoveredId && !isHoverConnected) || (activeFilterSet && !inFilter);

            // temiz kenar çıkış noktalarını hesapla
            const startPt = getCardAnchorPoint(cA, cB.imgCx, cB.imgCy);
            const endPt = getCardAnchorPoint(cB, cA.imgCx, cA.imgCy);

            if (!isHighlighted) {
                if (isFilterConnected) {
                    // filtre etiketi aktif: hafif noktalı arka plan çizgisi olarak göster (otomatik rozet YOK!)
                    bgHtml += `
                        <line x1="${startPt.x.toFixed(1)}" y1="${startPt.y.toFixed(1)}"
                              x2="${endPt.x.toFixed(1)}" y2="${endPt.y.toFixed(1)}"
                              class="matrix-svg-line-filter-dotted" />
                    `;
                } else if (rel.ambient && !isDimmed && !activeFilterSet) {
                    // tam matriste duran ambiyans çizgisi
                    bgHtml += `
                        <line x1="${startPt.x.toFixed(1)}" y1="${startPt.y.toFixed(1)}"
                              x2="${endPt.x.toFixed(1)}" y2="${endPt.y.toFixed(1)}"
                              class="matrix-svg-line" />
                    `;
                }
            } else {
                // hover'da: parlayan ön çizgi + çapa noktaları
                fgLinesHtml += `
                    <line x1="${startPt.x.toFixed(1)}" y1="${startPt.y.toFixed(1)}"
                          x2="${endPt.x.toFixed(1)}" y2="${endPt.y.toFixed(1)}"
                          class="matrix-svg-line-glow" />
                    <line x1="${startPt.x.toFixed(1)}" y1="${startPt.y.toFixed(1)}"
                          x2="${endPt.x.toFixed(1)}" y2="${endPt.y.toFixed(1)}"
                          class="matrix-svg-line is-highlighted" />
                    <circle cx="${startPt.x.toFixed(1)}" cy="${startPt.y.toFixed(1)}" r="3.2" class="matrix-svg-anchor-dot" />
                    <circle cx="${endPt.x.toFixed(1)}" cy="${endPt.y.toFixed(1)}" r="3.2" class="matrix-svg-anchor-dot" />
                `;

                if (rel.label) {
                    // bağlantı kağıdını bağlı partner projenin TAM ÜSTÜNE koy
                    const partner = (rel.a === hoveredId) ? cB : cA;
                    activeLabels.push({
                        x: partner.imgCx,
                        y: partner.imgTop + 20,
                        text: rel.label,
                        w: Math.max(122, rel.label.length * 6.4 + 26),
                        h: 22
                    });
                }
            }
        });

        // aktif birden fazla etiket rozetini tekrarsız / üst üste binmeden yap
        for (let i = 0; i < activeLabels.length; i++) {
            for (let j = 0; j < i; j++) {
                const a = activeLabels[i];
                const b = activeLabels[j];
                if (Math.abs(a.x - b.x) < (a.w + b.w) / 2 && Math.abs(a.y - b.y) < 28) {
                    a.y += (a.y >= b.y ? 26 : -26);
                }
            }
        }

        let fgBadgesHtml = '';
        activeLabels.forEach(lbl => {
            const halfW = (lbl.w / 2).toFixed(1);
            fgBadgesHtml += `
                <g transform="translate(${lbl.x.toFixed(1)}, ${lbl.y.toFixed(1)})" class="matrix-svg-label-group">
                    <rect x="-${halfW}" y="-11" width="${lbl.w.toFixed(1)}" height="22" rx="0" class="matrix-svg-pill" />
                    <text x="0" y="3" text-anchor="middle" class="matrix-svg-text">${lbl.text}</text>
                </g>
            `;
        });

        svgBg.innerHTML = bgHtml;
        svgFg.innerHTML = fgLinesHtml + fgBadgesHtml;
    }

    function setupMatrixHover(gridEl, stageEl, svgBg, svgFg, relations, getActiveFilterSet) {
        if (!gridEl) return;
        const tiles = Array.from(gridEl.querySelectorAll('.sq-project-tile'));
        const hasRelations = relations && relations.length > 0;

        tiles.forEach(tile => {
            const id = tile.getAttribute('data-proj-id');

            tile.addEventListener('mouseenter', () => {
                const activeFilterSet = getActiveFilterSet ? getActiveFilterSet() : null;
                if (activeFilterSet && !activeFilterSet.has(id)) return;

                if (hasRelations) {
                    const connectedIds = new Set([id]);
                    relations.forEach(r => {
                        if (activeFilterSet && (!activeFilterSet.has(r.a) || !activeFilterSet.has(r.b))) return;
                        if (r.a === id) connectedIds.add(r.b);
                        if (r.b === id) connectedIds.add(r.a);
                    });

                    gridEl.classList.add('is-hovering-matrix');
                    tiles.forEach(t => {
                        const tId = t.getAttribute('data-proj-id');
                        if (activeFilterSet && !activeFilterSet.has(tId)) {
                            t.classList.remove('is-matrix-focus', 'is-matrix-partner', 'is-matrix-dim');
                            t.classList.add('is-filter-muted');
                            return;
                        }
                        t.classList.toggle('is-matrix-focus', tId === id);
                        t.classList.toggle('is-matrix-partner', tId !== id && connectedIds.has(tId));
                        t.classList.toggle('is-matrix-dim', !connectedIds.has(tId));
                    });
                } else {
                    // bağlantılar kapalıyken: sadece hover'lanan karta sakin odak, diğer kartlar sönmüyor
                    tiles.forEach(t => {
                        const tId = t.getAttribute('data-proj-id');
                        if (activeFilterSet && !activeFilterSet.has(tId)) {
                            t.classList.remove('is-matrix-focus', 'is-matrix-partner', 'is-matrix-dim');
                            t.classList.add('is-filter-muted');
                            return;
                        }
                        t.classList.toggle('is-matrix-focus', tId === id);
                        t.classList.remove('is-matrix-partner', 'is-matrix-dim');
                    });
                }

                drawMatrixConnections(stageEl, svgBg, svgFg, relations, id, activeFilterSet);
            });

            tile.addEventListener('mouseleave', () => {
                gridEl.classList.remove('is-hovering-matrix');
                const activeFilterSet = getActiveFilterSet ? getActiveFilterSet() : null;
                tiles.forEach(t => {
                    t.classList.remove('is-matrix-focus', 'is-matrix-partner', 'is-matrix-dim');
                    if (activeFilterSet) {
                        t.classList.toggle('is-filter-match', activeFilterSet.has(t.getAttribute('data-proj-id')));
                        t.classList.toggle('is-filter-muted', !activeFilterSet.has(t.getAttribute('data-proj-id')));
                    }
                });
                drawMatrixConnections(stageEl, svgBg, svgFg, relations, null, activeFilterSet);
            });
        });
    }

    let activeDiscipline = 'all';
    const filterBtns = Array.from(document.querySelectorAll('#sp-filter-bar .sp-filter-pill'));

    function getActiveFilterSet() {
        if (activeDiscipline === 'all') return null;
        const matched = new Set();
        Object.values(PROJECTS).forEach(p => {
            if (ARCHIVED_PROJECT_IDS.has(p.id)) return;
            if (activeDiscipline === 'ulker-cluster') {
                if (p.isCluster) matched.add(p.id);
            } else if (p.disciplines && p.disciplines.includes(activeDiscipline)) {
                // bio-decay asla editorial design'da değil
                if (activeDiscipline === 'Editorial Design' && p.id === 'bio-decay') return;
                matched.add(p.id);
            }
        });
        return matched;
    }

    function applyDisciplineFilter() {
        const filterSet = getActiveFilterSet();
        filterBtns.forEach(btn => {
            btn.classList.toggle('active', btn.getAttribute('data-discipline') === activeDiscipline);
        });

        if (!allGridEl) return;

        allGridEl.classList.remove('is-hovering-matrix');
        const tiles = Array.from(allGridEl.querySelectorAll('.sq-project-tile'));

        // 1. ÖNCE: layout değişmeden görünen bütün kutuların sınırlarını kaydet
        const firstRects = new Map();
        tiles.forEach(tile => {
            const r = tile.getBoundingClientRect();
            if (r.width > 0 && r.height > 0) {
                firstRects.set(tile, r);
            }
        });

        // 2. DOM CLASS'LARINI UYGULA (uyan kutuları yukarı topluyor, boşlukları/uymayanları gizliyor)
        allGridEl.classList.toggle('has-active-filter', !!filterSet);
        tiles.forEach(tile => {
            const id = tile.getAttribute('data-proj-id');
            tile.classList.remove('is-matrix-focus', 'is-matrix-partner', 'is-matrix-dim');
            if (!filterSet) {
                tile.classList.remove('is-filter-match', 'is-filter-muted');
            } else {
                const isMatch = filterSet.has(id);
                tile.classList.toggle('is-filter-match', isMatch);
                tile.classList.toggle('is-filter-muted', !isMatch);
            }
        });

        // 3. SON: uyan görünür kutuların yeni sınırlarını kaydet
        const lastRects = new Map();
        tiles.forEach(tile => {
            const r = tile.getBoundingClientRect();
            if (r.width > 0 && r.height > 0) {
                lastRects.set(tile, r);
            }
        });

        // 4. TERS ÇEVİR & OYNAT: yumuşak FLIP kayma animasyonu
        tiles.forEach(tile => {
            const first = firstRects.get(tile);
            const last = lastRects.get(tile);

            if (first && last && (Math.abs(first.left - last.left) > 1 || Math.abs(first.top - last.top) > 1)) {
                const dx = first.left - last.left;
                const dy = first.top - last.top;

                tile.style.transform = `translate(${dx}px, ${dy}px)`;
                tile.style.transition = 'none';

                // layout reflow zorla
                void tile.offsetWidth;

                tile.style.transition = 'transform 0.44s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.3s ease';
                tile.style.transform = '';
            } else {
                tile.style.transform = '';
                tile.style.transition = '';
            }
        });

        // kayma animasyonu sırasında ve sonrasında svg çizgilerini takip edip yeniden çiz
        const startTime = performance.now();
        const duration = 460;
        function updateStep(now) {
            drawMatrixConnections(allStageEl, allSvgBg, allSvgFg, activeAllProjectsRelations, null, filterSet);
            if (now - startTime < duration) {
                requestAnimationFrame(updateStep);
            } else {
                drawMatrixConnections(allStageEl, allSvgBg, allSvgFg, activeAllProjectsRelations, null, filterSet);
            }
        }
        requestAnimationFrame(updateStep);
    }

    const spFilterBarEl = document.getElementById('sp-filter-bar');
    if (spFilterBarEl) {
        spFilterBarEl.addEventListener('click', (e) => {
            const btn = e.target.closest('.sp-filter-pill');
            if (!btn) return;
            e.preventDefault();
            const d = btn.getAttribute('data-discipline') || 'all';
            activeDiscipline = (activeDiscipline === d && d !== 'all') ? 'all' : d;
            applyDisciplineFilter();
        });
    }

    setupMatrixHover(clusterGridEl, clusterStageEl, clusterSvgBg, clusterSvgFg, CLUSTER_RELATIONS, null);
    setupMatrixHover(allGridEl, allStageEl, allSvgBg, allSvgFg, activeAllProjectsRelations, getActiveFilterSet);

    function refreshAllSvgs() {
        drawMatrixConnections(clusterStageEl, clusterSvgBg, clusterSvgFg, CLUSTER_RELATIONS, null, null);
        drawMatrixConnections(allStageEl, allSvgBg, allSvgFg, activeAllProjectsRelations, null, getActiveFilterSet());
    }

    setTimeout(refreshAllSvgs, 90);
    window.addEventListener('resize', refreshAllSvgs, { passive: true });

    document.querySelectorAll('.tab-button').forEach(btn => {
        btn.addEventListener('click', () => {
            setTimeout(refreshAllSvgs, 70);
        });
    });

    const seeAllTopBtn = document.getElementById('ulker-see-all-top-btn');
    if (seeAllTopBtn) {
        seeAllTopBtn.addEventListener('click', () => {
            if (typeof window.goToPage === 'function') window.goToPage('projects');
            setTimeout(refreshAllSvgs, 70);
        });
    }

    const backClusterBtn = document.getElementById('sp-back-cluster-btn');
    if (backClusterBtn) {
        backClusterBtn.addEventListener('click', () => {
            if (typeof window.goToPage === 'function') window.goToPage('main');
            setTimeout(refreshAllSvgs, 70);
        });
    }

    const storyTrigger = document.getElementById('ulker-story-trigger');
    function openUnseenStoryModal() {
        const modal = document.getElementById('merope-story-modal');
        if (modal) {
            modal.classList.remove('hidden');
            document.body.style.overflow = 'hidden';
        }
    }
    if (storyTrigger) {
        storyTrigger.addEventListener('click', openUnseenStoryModal);
    }
    

    const brandHome = document.getElementById('ulker-brand-home');
    if (brandHome) {
        brandHome.addEventListener('click', (e) => {
            e.preventDefault();
            if (typeof window.goToPage === 'function') window.goToPage('main');
            setTimeout(refreshAllSvgs, 70);
        });
    }

    document.addEventListener('click', (e) => {
        const navEl = e.target.closest('[data-origin-nav]');
        if (navEl) {
            const originTab = navEl.getAttribute('data-origin-nav') || 'main';
            try {
                sessionStorage.setItem('portfolio_return_tab', originTab);
                sessionStorage.setItem('portfolio_return_origin', originTab);
                sessionStorage.setItem('portfolio_return_scroll', String(window.scrollY));
                sessionStorage.setItem('portfolio_return_url', window.location.pathname + (originTab === 'projects' ? '#projects' : ''));
            } catch (_) {}
        }
    });
});
