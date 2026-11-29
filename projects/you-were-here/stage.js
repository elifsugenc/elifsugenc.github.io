// YOU WERE HERE. — project page: your presence, the shared drawing, the trace directory
(function () {
    'use strict';

    const tracker = window.YouWereHereTracker;
    const $ = id => document.getElementById(id);

    const stageCanvas = $('collective-canvas-overlay');
    if (!stageCanvas) return;

    const PAGE_SIZE = 12;
    const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

    let traces = [];
    let stageEra = 'ALL';
    let hoverId = null;
    let directoryEra = 'CURRENT';
    let visibleCount = PAGE_SIZE;

    if (!tracker) {
        $('ywh-stage-message').textContent = 'The recorder could not be loaded. Please refresh the page.';
        $('ywh-empty').textContent = 'The recorder could not be loaded.';
        $('ywh-primary').disabled = true;
        return;
    }

    const plural = (n, word) => `${n.toLocaleString('en-GB')} ${word}${n === 1 ? '' : 's'}`;
    const keyOf = t => `${t.id}`;

    function formatDuration(ms) {
        const s = Math.max(0, Math.round(ms / 1000));
        return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    }

    function drawThumb(canvas, trace) {
        const ctx = canvas.getContext('2d');
        ctx.drawImage(tracker.renderToCanvas(trace, canvas.width, canvas.height), 0, 0);
    }

    // The live session, shaped like an archive entry
    function liveEntry() {
        const t = tracker.getTrace();
        if (!t || t.points.length < 2) return null;
        return Object.assign({}, t, {
            traceNumber: t.traceNumber || 'Your trace',
            duration: Date.now() - t.started,
            pointCount: t.points.length,
            isActiveSession: true
        });
    }

    function mergeLive() {
        const live = liveEntry();
        if (!live) return false;
        const i = traces.findIndex(t => t.id === live.id);
        if (i >= 0) {
            live.traceNumber = traces[i].traceNumber;
            traces[i] = live;
            return false;
        }
        traces = traces.concat(live);
        return true;
    }

    // ---------------------------------------------------------
    // 1. Your presence
    // ---------------------------------------------------------
    const presence = $('presence');
    const primary = $('ywh-primary');
    const secondary = $('ywh-secondary');
    let savedNumber = null;
    let failed = false;
    let lastCounts = { points: 0, pauses: 0, time: 0 };

    function renderPresence() {
        const state = tracker.getState();
        const t = tracker.getTrace();
        if (t) lastCounts = { points: t.points.length, pauses: t.dwells.length, time: Date.now() - t.started };
        else if (!savedNumber) lastCounts = { points: 0, pauses: 0, time: 0 };

        $('ywh-points').textContent = lastCounts.points.toLocaleString('en-GB');
        $('ywh-pauses').textContent = lastCounts.pauses.toLocaleString('en-GB');
        $('ywh-time').textContent = formatDuration(lastCounts.time);

        let line = 'You have not left a trace yet.';
        let action = 'Agree & record';
        if (state === 'recording') {
            line = 'You are here.';
            action = 'Finish & save';
        } else if (state === 'saving') {
            line = 'Adding you to the drawing…';
            action = 'Saving…';
        } else if (failed && t) {
            line = 'Your trace could not be saved. Check your connection.';
            action = 'Try saving again';
        } else if (savedNumber) {
            line = `You were here. ${savedNumber} is part of the drawing now.`;
            action = 'Record a new trace';
        }
        presence.dataset.state = state;
        $('ywh-presence-line').textContent = line;
        primary.textContent = action;
        primary.disabled = state === 'saving' || (state === 'recording' && lastCounts.points < 2);
        secondary.hidden = state !== 'recording';
    }

    primary.addEventListener('click', () => {
        if (tracker.getState() === 'recording' || (failed && tracker.getTrace())) {
            tracker.finish();
        } else {
            savedNumber = null;
            failed = false;
            tracker.agree();
        }
        renderPresence();
    });
    secondary.addEventListener('click', () => tracker.withdraw());

    window.addEventListener('traces:status', e => {
        const state = e.detail && e.detail.state;
        failed = state === 'failed';
        if (state === 'saved') savedNumber = e.detail.traceNumber;
        if (state === 'recording') savedNumber = null;
        if (state === 'idle') {
            // A declined or stopped session leaves nothing behind on this page
            traces = traces.filter(t => !t.isActiveSession);
            renderAll();
        }
        renderPresence();
    });
    setInterval(() => {
        if (tracker.getState() === 'recording') renderPresence();
    }, 500);

    // ---------------------------------------------------------
    // 2. The shared drawing
    // ---------------------------------------------------------
    function stageList() {
        if (stageEra === 'CURRENT') return tracker.getCurrentTraces(traces);
        if (stageEra === 'LEGACY') return tracker.getLegacyTraces(traces);
        return traces;
    }

    function stageSize() {
        const width = Math.max(280, Math.round(stageCanvas.clientWidth));
        return { width, height: Math.round(width * 0.625) };
    }

    function stageOptions(extra) {
        return Object.assign({
            paddingX: 14,
            paddingY: 14,
            titleBlock: false,
            grid: false,
            background: '#ffffff',
            highlightId: hoverId,
            excludeActive: stageEra === 'LEGACY'
        }, extra);
    }

    function renderStage() {
        if (!stageCanvas.clientWidth) return;
        const { width, height } = stageSize();
        tracker.renderCollectivePalimpsest(stageCanvas, stageList(), stageOptions({
            width,
            height,
            dpr: Math.min(window.devicePixelRatio || 1, 2)
        }));
        renderStageCaption();
    }

    function renderStageCaption() {
        const list = stageList();
        const hovered = hoverId && list.find(t => keyOf(t) === hoverId);
        const stats = $('collective-stats-text');
        if (hovered) {
            stats.textContent = `${hovered.traceNumber} · ${hovered.date} · ${plural(hovered.points.length, 'point')}`;
        } else {
            const points = list.reduce((sum, t) => sum + t.points.length, 0);
            stats.textContent = `${plural(list.length, 'drawing')} · ${plural(points, 'point')}`;
        }
    }

    // Closest drawing to the pointer, within a few pixels
    function traceAt(clientX, clientY) {
        const rect = stageCanvas.getBoundingClientRect();
        const { toX, toY } = tracker.getSheetTransform(rect.width, rect.height, 14, 14);
        const px = clientX - rect.left;
        const py = clientY - rect.top;
        let best = null;
        let bestDist = 14 * 14;

        // Distance to each segment, so long fast strokes can be picked too
        stageList().forEach(trace => {
            const pts = trace.points;
            for (let i = 1; i < pts.length; i++) {
                if (pts[i].t - pts[i - 1].t > 6000) continue;
                const ax = toX(pts[i - 1].x), ay = toY(pts[i - 1].y);
                const dx = toX(pts[i].x) - ax, dy = toY(pts[i].y) - ay;
                const len = dx * dx + dy * dy;
                const u = len ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len)) : 0;
                const ex = ax + u * dx - px, ey = ay + u * dy - py;
                const dist = ex * ex + ey * ey;
                // On ties the newer drawing wins, since it is painted on top
                if (dist <= bestDist) { bestDist = dist; best = trace; }
            }
        });
        return best;
    }

    let hoverFrame = 0;
    function setHover(id) {
        if (id === hoverId) return;
        hoverId = id;
        stageCanvas.classList.toggle('is-pointing', !!id);
        cancelAnimationFrame(hoverFrame);
        hoverFrame = requestAnimationFrame(renderStage);
    }

    stageCanvas.addEventListener('pointermove', e => {
        if (e.pointerType === 'touch') return;
        const hit = traceAt(e.clientX, e.clientY);
        setHover(hit ? keyOf(hit) : null);
    });
    stageCanvas.addEventListener('pointerleave', e => {
        if (e.pointerType !== 'touch') setHover(null);
    });
    let lastPointerType = 'mouse';
    stageCanvas.addEventListener('pointerdown', e => { lastPointerType = e.pointerType; });
    stageCanvas.addEventListener('click', e => {
        const hit = traceAt(e.clientX, e.clientY);
        if (!hit) { setHover(null); return; }
        // Touch: first tap isolates, second tap opens
        if (lastPointerType === 'touch' && hoverId !== keyOf(hit)) { setHover(keyOf(hit)); return; }
        openViewer(hit, stageList());
    });

    function bindTabs(containerId, onSelect) {
        const buttons = Array.from($(containerId).querySelectorAll('[data-era]'));
        buttons.forEach(btn => btn.addEventListener('click', () => {
            buttons.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
            onSelect(btn.dataset.era);
        }));
    }

    bindTabs('ywh-stage-tabs', era => {
        stageEra = era;
        hoverId = null;
        renderStage();
        renderStageState();
    });

    $('ywh-download-stage').addEventListener('click', () => {
        const names = { ALL: 'COMPOSITE', CURRENT: 'RECENT_SESSIONS', LEGACY: 'PREVIOUS_ARCHIVE' };
        const titles = {
            ALL: 'YOU WERE HERE. // SHARED DRAWINGS',
            CURRENT: 'YOU WERE HERE. // THIS WEBSITE',
            LEGACY: 'YOU WERE HERE. // EARLIER WEBSITE (≤ 08.10.2026)'
        };
        const canvas = tracker.renderCollectivePalimpsest(document.createElement('canvas'), stageList(), {
            width: 1920,
            height: 1200,
            dpr: 1,
            title: titles[stageEra],
            excludeActive: stageEra === 'LEGACY'
        });
        tracker.downloadCanvas(canvas, `YOU_WERE_HERE_${names[stageEra]}.png`);
    });

    let loadState = 'loading';
    function renderStageState() {
        const overlay = $('ywh-stage-state');
        const empty = stageList().length === 0;
        overlay.hidden = loadState === 'ready' && !empty;
        $('ywh-retry').hidden = loadState !== 'error';
        $('ywh-download-stage').disabled = empty;
        $('ywh-stage-message').textContent =
            loadState === 'loading' ? 'Gathering traces…' :
            loadState === 'error' ? 'The archive could not be reached.' :
            'No drawings here yet. Yours could be the first.';
    }

    // ---------------------------------------------------------
    // 3. Directory
    // ---------------------------------------------------------
    const grid = $('ywh-grid');
    const monthSelect = $('ywh-month');
    const sortSelect = $('ywh-sort');

    const monthKey = t => {
        const parts = String(t.date).split('.');
        return parts.length === 3 ? `${parts[2]}-${parts[1]}` : null;
    };

    function eraList() {
        return directoryEra === 'LEGACY' ? tracker.getLegacyTraces(traces) : tracker.getCurrentTraces(traces);
    }

    function directoryList() {
        const month = monthSelect.value;
        const list = eraList().filter(t => month === 'ALL' || monthKey(t) === month);
        const sort = sortSelect.value;
        return list.sort((a, b) =>
            sort === 'OLDEST' ? a.started - b.started :
            sort === 'MOST_POINTS' ? b.points.length - a.points.length :
            b.started - a.started);
    }

    // Offer only months that actually contain drawings
    function renderMonths() {
        const selected = monthSelect.value;
        const keys = Array.from(new Set(eraList().map(monthKey).filter(Boolean))).sort().reverse();
        monthSelect.replaceChildren(new Option('All', 'ALL'), ...keys.map(k => {
            const [year, month] = k.split('-');
            return new Option(`${MONTHS[Number(month) - 1] || month} ${year}`, k);
        }));
        monthSelect.value = keys.includes(selected) ? selected : 'ALL';
    }

    function createCard(trace) {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'ywh-card';
        card.dataset.traceId = keyOf(trace);

        const canvas = document.createElement('canvas');
        canvas.width = 400;
        canvas.height = 400;
        drawThumb(canvas, trace);

        const title = document.createElement('span');
        title.className = 'ywh-card-id';
        title.textContent = trace.traceNumber;
        if (trace.isActiveSession) {
            const you = document.createElement('em');
            you.textContent = 'you';
            title.append(' ', you);
        }

        const meta = document.createElement('span');
        meta.className = 'ywh-card-meta';
        meta.textContent = `${trace.date} · ${trace.points.length.toLocaleString('en-GB')} pts`;

        card.append(canvas, title, meta);
        card.addEventListener('click', () => {
            const current = traces.find(t => keyOf(t) === card.dataset.traceId) || trace;
            openViewer(current, directoryList());
        });
        return card;
    }

    function renderDirectory() {
        const list = directoryList();
        grid.replaceChildren(...list.slice(0, visibleCount).map(createCard));

        $('ywh-count-current').textContent = loadState === 'ready' ? tracker.getCurrentTraces(traces).length : '';
        $('ywh-count-legacy').textContent = loadState === 'ready' ? tracker.getLegacyTraces(traces).length : '';

        const empty = $('ywh-empty');
        empty.hidden = list.length > 0;
        empty.textContent =
            loadState === 'loading' ? 'Gathering traces…' :
            loadState === 'error' ? 'The archive could not be reached.' :
            'No drawings here yet. If you choose to participate, yours will appear here.';

        const more = $('ywh-more');
        more.hidden = list.length <= visibleCount;
        more.textContent = `Show more (${list.length - visibleCount})`;
    }

    bindTabs('ywh-directory-tabs', era => {
        directoryEra = era;
        visibleCount = PAGE_SIZE;
        renderMonths();
        renderDirectory();
    });
    [monthSelect, sortSelect].forEach(el => el.addEventListener('change', () => {
        visibleCount = PAGE_SIZE;
        renderDirectory();
    }));
    $('ywh-more').addEventListener('click', () => {
        const firstNew = visibleCount;
        visibleCount += PAGE_SIZE;
        renderDirectory();
        if (grid.children[firstNew]) grid.children[firstNew].focus({ preventScroll: true });
    });

    // ---------------------------------------------------------
    // Trace viewer with replay
    // ---------------------------------------------------------
    const modal = $('trace-modal');
    // The page's fade-in animation would otherwise anchor this fixed layer to <body>
    document.documentElement.appendChild(modal);
    const modalCanvas = $('modal-trace-canvas');
    const replayBtn = $('ywh-replay');
    const progress = $('ywh-progress-bar');
    let selected = null;
    let sequence = [];
    let replayFrame = 0;
    let returnFocus = null;

    function paintViewer(trace) {
        const ctx = modalCanvas.getContext('2d');
        ctx.clearRect(0, 0, 700, 700);
        ctx.drawImage(tracker.renderToCanvas(trace, 700, 700), 0, 0);
    }

    function stopReplay() {
        cancelAnimationFrame(replayFrame);
        replayFrame = 0;
        replayBtn.textContent = 'Replay visit';
        progress.style.width = '0';
    }

    function describe(trace) {
        const parts = [trace.date, trace.time];
        if (trace.duration) parts.push(formatDuration(trace.duration));
        parts.push(plural(trace.points.length, 'point'), plural((trace.dwells || []).length, 'pause'), plural((trace.clicks || []).length, 'click'));
        if (trace.isActiveSession) parts.push('live');
        $('modal-trace-meta').textContent = parts.join(' · ');
    }

    function showTrace(trace) {
        stopReplay();
        selected = trace;
        $('modal-trace-num').textContent = trace.traceNumber;
        describe(trace);
        paintViewer(trace);
        const i = sequence.findIndex(t => keyOf(t) === keyOf(trace));
        $('ywh-prev').disabled = i <= 0;
        $('ywh-next').disabled = i < 0 || i >= sequence.length - 1;
    }

    function openViewer(trace, list) {
        returnFocus = document.activeElement;
        sequence = list.slice();
        modal.hidden = false;
        document.documentElement.classList.add('ywh-modal-open');
        showTrace(trace);
        $('btn-close-modal').focus({ preventScroll: true });
    }

    function closeViewer() {
        stopReplay();
        modal.hidden = true;
        selected = null;
        document.documentElement.classList.remove('ywh-modal-open');
        if (returnFocus && returnFocus.isConnected) returnFocus.focus({ preventScroll: true });
    }

    // Replays the visit in order; long pauses are shortened so it stays watchable
    function replay() {
        if (replayFrame) {
            stopReplay();
            paintViewer(selected);
            return;
        }
        const trace = selected;
        const pts = trace.points;
        const timeline = [0];
        for (let i = 1; i < pts.length; i++) {
            const gap = Math.max(8, Math.min(1200, pts[i].t - pts[i - 1].t || 25));
            timeline.push(timeline[i - 1] + gap);
        }
        const total = timeline[timeline.length - 1] || 1;
        const length = Math.max(4000, Math.min(14000, total));
        const start = performance.now();
        let shown = 1;
        replayBtn.textContent = 'Stop replay';

        const step = now => {
            const ratio = Math.min(1, (now - start) / length);
            while (shown < pts.length && timeline[shown] <= ratio * total) shown++;
            const until = pts[shown - 1].t;
            paintViewer(Object.assign({}, trace, {
                points: pts.slice(0, shown),
                dwells: (trace.dwells || []).filter(d => d.t <= until),
                clicks: (trace.clicks || []).filter(c => c.t <= until)
            }));
            progress.style.width = `${ratio * 100}%`;
            if (ratio < 1) {
                replayFrame = requestAnimationFrame(step);
            } else {
                stopReplay();
                paintViewer(trace);
            }
        };
        replayFrame = requestAnimationFrame(step);
    }

    function stepTrace(delta) {
        const i = sequence.findIndex(t => keyOf(t) === keyOf(selected));
        if (sequence[i + delta]) showTrace(sequence[i + delta]);
    }

    replayBtn.addEventListener('click', replay);
    $('ywh-prev').addEventListener('click', () => stepTrace(-1));
    $('ywh-next').addEventListener('click', () => stepTrace(1));
    $('btn-close-modal').addEventListener('click', closeViewer);
    $('modal-download-btn').addEventListener('click', () => selected && tracker.downloadAsPNG(selected));
    modal.addEventListener('click', e => { if (e.target === modal) closeViewer(); });

    window.addEventListener('keydown', e => {
        if (modal.hidden) return;
        if (e.key === 'Escape') closeViewer();
        else if (e.key === 'ArrowLeft') stepTrace(-1);
        else if (e.key === 'ArrowRight') stepTrace(1);
        else if (e.key === 'Tab') {
            // Keep keyboard focus inside the viewer
            const items = Array.from(modal.querySelectorAll('button:not(:disabled)'));
            const first = items[0];
            const last = items[items.length - 1];
            if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
            else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
    });

    // ---------------------------------------------------------
    // Data flow
    // ---------------------------------------------------------
    function renderAll() {
        renderStage();
        renderStageState();
        renderMonths();
        renderDirectory();
    }

    let lastStagePaint = 0;
    window.addEventListener('traces:live_point', () => {
        renderPresence();
        const now = Date.now();
        if (now - lastStagePaint < 250) return;
        lastStagePaint = now;

        const isNew = mergeLive();
        const live = liveEntry();
        if (!live) return;
        if (isNew) {
            renderStageState();
            renderDirectory();
        }
        // The visitor's own line grows on the stage while they move
        if (stageEra !== 'LEGACY') renderStage();
        const card = grid.querySelector(`[data-trace-id="${CSS.escape(keyOf(live))}"]`);
        if (card) {
            drawThumb(card.querySelector('canvas'), live);
            card.querySelector('.ywh-card-meta').textContent = `${live.date} · ${live.points.length.toLocaleString('en-GB')} pts`;
        }
    });

    function receive(list) {
        traces = list.slice();
        loadState = 'ready';
        mergeLive();
        renderAll();
    }

    function load(force) {
        // A refresh keeps the drawing that is already on screen
        const refreshing = loadState === 'ready';
        if (!refreshing) {
            loadState = 'loading';
            renderStageState();
            renderDirectory();
        }
        tracker.fetchAllTraces({ force }).then(receive).catch(err => {
            console.warn('[YOU WERE HERE] Archive:', err);
            if (refreshing) return;
            loadState = 'error';
            traces = [];
            mergeLive();
            renderAll();
        });
    }

    window.addEventListener('traces:updated', e => receive(e.detail));
    window.addEventListener('traces:saved', () => {
        // Show the finished trace straight away, then confirm with the archive
        traces.forEach(t => { delete t.isActiveSession; });
        renderAll();
        load(true);
    });
    $('ywh-retry').addEventListener('click', () => load(true));

    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(renderStage, 120);
    });

    renderPresence();
    load(false);
})();
