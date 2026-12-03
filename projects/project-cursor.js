// =========================================================
// ELIFSU GENÇ PORTFOLIO — PROJE SAYFALARINDA ORTAK ÖZEL İMLEÇ
// gpu katmanıyla donanım hızlandırmalı 60+ fps yumuşak takip
// sistem imleci tamamen gizli ve scroll aksaklığına karşı korumalı
// =========================================================

(function() {
    'use strict';

    if (window.__portfolioProjectCursorInitialized) return;
    window.__portfolioProjectCursorInitialized = true;

    // project-related.js yüklü olduğundan emin ol
    if (!document.querySelector('script[src*="project-related.js"]')) {
        const relScript = document.createElement('script');
        relScript.src = '../project-related.js';
        relScript.defer = true;
        document.head.appendChild(relScript);
    }

    // bütün proje sayfalarında temiz url (sondaki /index.html ve ?from=... gibi parametreleri at)
    try {
        const searchParams = new URLSearchParams(window.location.search);
        const fromParam = searchParams.get('from');
        if (fromParam) {
            sessionStorage.setItem('portfolio_return_origin', fromParam);
        }
        if (window.location.search || window.location.pathname.endsWith('/index.html')) {
            const cleanPath = window.location.pathname.replace(/\/index\.html$/, '/');
            window.history.replaceState(null, '', cleanPath + window.location.hash);
        }
    } catch (_) {}

    function initProjectCursor() {
        let cursorWrapper = document.getElementById('cursor-wrapper');
        let customCursor = document.getElementById('custom-cursor');

        // dom elemanlarının var olduğundan emin ol
        if (!cursorWrapper) {
            cursorWrapper = document.createElement('div');
            cursorWrapper.id = 'cursor-wrapper';
            document.documentElement.appendChild(cursorWrapper);
        } else if (cursorWrapper.parentElement !== document.documentElement) {
            // önemli: direkt documentElement'e (<html>) ekle
            // böylece body'deki transform ya da scroll kayması fixed konumu ASLA etkilemiyor!
            document.documentElement.appendChild(cursorWrapper);
        }

        if (!customCursor) {
            customCursor = document.createElement('div');
            customCursor.id = 'custom-cursor';
            cursorWrapper.appendChild(customCursor);
        }

        // imleç kutusunun içinde kalan yazı/etiket elemanlarını temizle
        const strayLabels = cursorWrapper.querySelectorAll('#cursor-label, .cursor-label');
        strayLabels.forEach(el => el.remove());

        // kullanıcı fareyi oynatana kadar gizli başla
        cursorWrapper.style.opacity = '0';
        cursorWrapper.style.transition = 'opacity 0.2s ease';

        let cursorX = -100;
        let cursorY = -100;
        let ticking = false;

        function updatePosition() {
            cursorWrapper.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0)`;
            ticking = false;
        }

        window.addEventListener('mousemove', (e) => {
            cursorX = e.clientX;
            cursorY = e.clientY;
            if (cursorWrapper.style.opacity !== '1') {
                cursorWrapper.style.opacity = '1';
            }
            if (!ticking) {
                requestAnimationFrame(updatePosition);
                ticking = true;
            }
        }, { passive: true });

        // görsel elemanlar seçicisi — dolu mavi noktayı büyütüyor (soru işareti YOK, boş halka YOK)
        const imageSelector = [
            'img:not(.brand-logo-gif):not([src*="favicon"])',
            '.zoomable-image-container',
            '.board-compact-card',
            '.recipe-diagram-card',
            '.visual-feature-plate',
            '.visual-plate',
            '.tech-card',
            '.dual-card',
            '.render-quad-card',
            '.hero-visual-card',
            '.tectonic-image-panel',
            '.diag-card',
            '.board-item',
            '.visual-frame',
            '.image-lightbox',
            '.lightbox-overlay',
            '.lightbox-modal',
            '#universal-lightbox',
            '.lightbox-img-wrapper',
            '.lightbox-content-box',
            '#lightbox-img',
            '.lightbox-img'
        ].join(', ');

        // etkileşimli arayüz elemanları seçicisi (butonlar, menü linkleri, sekmeler, form kontrolleri)
        const interactiveSelector = [
            'a',
            'button',
            'input',
            'select',
            'textarea',
            '[role="button"]',
            '.vocab-term',
            '.back-link',
            '.back-btn',
            '.footer-nav-btn',
            '.pnav-link',
            '.pnav-center-btn',
            '.center-directory-btn',
            '.board-btn',
            '.lang-btn',
            '.lang-pill',
            '.lang-tab-btn',
            '.era-tab-btn',
            '.lightbox-close-btn',
            '.wwh-reopen-circle',
            '#wwh-reopen-circle',
            '.wwh-live-indicator',
            '#wwh-live-indicator',
            '.wwh-consent-popup',
            '#wwh-consent-popup',
            '.wwh-btn',
            '.wwh-btn-yes',
            '.wwh-btn-no',
            '.wwh-btn-learn'
        ].join(', ');

        function updateCursorHoverState(target) {
            if (!target || !target.closest) {
                customCursor.classList.remove('cursor-hover', 'cursor-img-hover');
                return;
            }
            if (target.closest(imageSelector)) {
                customCursor.classList.remove('cursor-hover');
                customCursor.classList.add('cursor-img-hover');
            } else if (target.closest(interactiveSelector)) {
                customCursor.classList.remove('cursor-img-hover');
                customCursor.classList.add('cursor-hover');
            } else {
                customCursor.classList.remove('cursor-hover', 'cursor-img-hover');
            }
        }

        // scroll'da: position:fixed imleci ekrana kilitli tutuyor. hiç zorunlu reflow yok!
        window.addEventListener('scroll', () => {
            // hover durumları mouseover/mousemove ile doğal güncelleniyor, layout zorlanmıyor
        }, { passive: true });

        // fare pencereden çıkınca gizle
        document.addEventListener('mouseleave', () => {
            cursorWrapper.style.opacity = '0';
            customCursor.classList.remove('cursor-hover', 'cursor-img-hover');
        });

        document.addEventListener('mouseenter', () => {
            if (cursorX >= 0 && cursorY >= 0) {
                cursorWrapper.style.opacity = '1';
            }
        });

        // dinamik ve statik elemanlarda sağlam hover için event delegation
        document.addEventListener('mouseover', (e) => {
            if (e.target && e.target.closest) {
                updateCursorHoverState(e.target);
            }
        });

        document.addEventListener('mouseout', (e) => {
            if (e.target && e.target.closest) {
                const rel = e.relatedTarget;
                updateCursorHoverState(rel);
            }
        });
    }

    // =========================================================
    // GEÇMİŞİ KİRLETMEDEN SAYFA İÇİ ÇAPA LİNKLERİ
    // sayfa içi # linkleri geri tuşunu tuzağa düşürmesin
    // =========================================================
    document.addEventListener('click', function(e) {
        const link = e.target.closest('a[href^="#"]');
        if (!link) return;
        const hash = link.getAttribute('href');
        if (!hash || hash === '#' || hash === '#!') return;

        try {
            const target = document.querySelector(hash);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth' });
                // replaceState kullan, sayfa içinde gezmek geri tuşunu ASLA tuzağa düşürmesin!
                if (window.history && window.history.replaceState) {
                    window.history.replaceState(null, '', hash);
                }
            }
        } catch (err) {}
    });

    // =========================================================
    // PORTFOLYODA ÖNCEKİ GÖRÜNÜME HER YERDEN GÜVENLİ DÖNÜŞ
    // kullanıcı nereden geldiyse hep tam oraya dönüyor
    // sayfa içi # geçmişinde asla takılıp kalmıyor!
    // =========================================================
    window.handleProjectReturn = function(e) {
        if (e) {
            e.preventDefault();
            e.stopPropagation();
        }

        // 1. önce sessionStorage'daki returnUrl'i dene
        try {
            sessionStorage.setItem('portfolio_return_active', 'true');
            const returnUrl = sessionStorage.getItem('portfolio_return_url');
            if (returnUrl) {
                window.location.href = returnUrl;
                return false;
            }
        } catch (err) {}

        // 2. url'deki ?from=... parametresini dene
        try {
            const params = new URLSearchParams(window.location.search);
            const from = params.get('from');
            if (from === 'constellation') {
                window.location.href = '../../#constellation';
                return false;
            } else if (from === 'about') {
                window.location.href = '../../#about';
                return false;
            } else if (from === 'archive') {
                window.location.href = '../../#archive';
                return false;
            } else if (from === 'design-approach') {
                window.location.href = '../../#design-approach';
                return false;
            } else if (from === 'cluster' || from === 'main') {
                window.location.href = '../../';
                return false;
            }
        } catch (err) {}

        // 3. önceki sayfa bizim siteyse tarayıcının geri'sine düş
        try {
            if (document.referrer && document.referrer.includes(window.location.host)) {
                window.history.back();
                return false;
            }
        } catch (err) {}

        // 4. olmazsa portfolyo ana sayfası
        window.location.href = '../../';
        return false;
    };

    function syncProjectReturnLinks() {
        try {
            const params = new URLSearchParams(window.location.search);
            const from = params.get('from') || sessionStorage.getItem('portfolio_return_origin');
            let targetHref = '../../';
            let labelSuffix = '';

            if (from === 'constellation') {
                targetHref = '../../#constellation';
                labelSuffix = 'CONSTELLATION';
            } else if (from === 'about') {
                targetHref = '../../#about';
                labelSuffix = 'ABOUT / CV';
            } else if (from === 'archive') {
                targetHref = '../../#archive';
                labelSuffix = 'ARCHIVE';
            } else if (from === 'design-approach') {
                targetHref = '../../#design-approach';
                labelSuffix = 'METHODOLOGY';
            } else if (from === 'cluster' || from === 'main') {
                targetHref = '../../';
                labelSuffix = 'OBSERVATORY';
            }

            document.querySelectorAll('.back-link, .back-btn, .footer-nav-btn, .footer-back-link, .pnav-center-btn, .center-directory-btn').forEach(btn => {
                btn.setAttribute('href', targetHref);
                if (btn.classList.contains('footer-nav-btn') && labelSuffix) {
                    btn.innerHTML = `&larr; RETURN TO ${labelSuffix}`;
                }
            });
        } catch (err) {}
    }

    // proje sayfalarındaki bütün geri dönüş linkleri için event delegation
    document.addEventListener('click', function(e) {
        const btn = e.target.closest('.back-link, .back-btn, .footer-nav-btn, .footer-back-link, .pnav-center-btn, .center-directory-btn');
        if (btn) {
            window.handleProjectReturn(e);
        }
    });

    // =========================================================
    // HER YERDE ÇALIŞAN LIGHTBOX (HER YERE TIKLA, KAPANSIN)
    // sade tam ekran görsel görüntüleyici, hiç yazı yok, yarı saydam koyu katman
    // scroll kilidi + padding dengelemesiyle hiç kayma olmuyor
    // =========================================================
    let lastLightboxOpenedTime = 0;
    let isBodyScrollLocked = false;

    window.lockBodyScroll = function() {
        if (isBodyScrollLocked) return;
        const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
        if (scrollbarWidth > 0) {
            document.documentElement.style.paddingRight = `${scrollbarWidth}px`;
            const nav = document.querySelector('.project-nav');
            if (nav && window.getComputedStyle(nav).position === 'fixed') {
                nav.style.paddingRight = `${scrollbarWidth}px`;
            }
        }
        document.documentElement.style.overflow = 'hidden';
        document.body.style.overflow = 'hidden';
        isBodyScrollLocked = true;
    };

    window.unlockBodyScroll = function() {
        if (!isBodyScrollLocked) return;
        document.documentElement.style.paddingRight = '';
        const nav = document.querySelector('.project-nav');
        if (nav) nav.style.paddingRight = '';
        document.documentElement.style.overflow = '';
        document.body.style.overflow = '';
        isBodyScrollLocked = false;
    };

    // görsele tıklayıp zoom tamamen kapalı, öyle istedim
    window.openLightbox = function() {};
    window.closeLightbox = function() {};
    window.openUniversalFullscreenImage = function() {};
    window.closeLightboxDirect = function() {};
    window.openBoardLightbox = function() {};

    // görsellere ya da zoom kutularına tıklamak lightbox'ı açmasın
    document.addEventListener('click', function(e) {
        const clickedImg = e.target.closest('img, .zoomable-image-container, .board-compact-card');
        if (clickedImg && !clickedImg.closest('a, button, input, textarea, select, [role="button"]')) {
            const onclickAttr = clickedImg.getAttribute('onclick');
            if (onclickAttr && /lightbox/i.test(onclickAttr)) {
                e.preventDefault();
                e.stopPropagation();
            }
        }
    }, true);

    function injectAuthorshipNotice() {
        if (document.querySelector('.project-authorship-notice')) return;
        const container = document.querySelector('.project-page-container');
        if (!container) return;
        const notice = document.createElement('div');
        notice.className = 'project-authorship-notice';
        notice.setAttribute('role', 'note');
        notice.setAttribute('aria-label', 'Authorship Disclosure');
        notice.innerHTML = '<span class="authorship-dot" aria-hidden="true"></span><span class="authorship-text">AI WAS USED ONLY WHERE STATED. ALL OTHER WORK IS HUMAN-MADE.</span>';
        container.insertBefore(notice, container.firstChild);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            initProjectCursor();
            syncProjectReturnLinks();
            injectAuthorshipNotice();
        });
    } else {
        initProjectCursor();
        syncProjectReturnLinks();
        injectAuthorshipNotice();
    }
})();

