/**
 * YOU WERE HERE. — Website-Wide Mouse Trace Recording & Archive System
 * Elifsu Genç Portfolio
 *
 * - Per-session consent prompt (nothing is recorded or sent without "agree")
 * - Live indicator while recording, with "Finish & Save"
 * - Normalized (0–1000) pointer, dwell and click sampling that continues across pages
 * - Cloud Firestore archive (traces-together), compatible with all historical records
 * - HTML5 Canvas renderers for single traces and the collective palimpsest
 *
 * Events dispatched on window:
 *   traces:status      recording started / stopped / saving / saved / failed
 *   traces:live_point  the active trace changed (throttled)
 *   traces:updated     the archive was (re)loaded
 *   traces:saved       the active trace was permanently saved
 */
(function () {
    'use strict';

    if (window.YouWereHereTracker) return;

    // ---------------------------------------------------------
    // Configuration
    // ---------------------------------------------------------
    const CONSENT_KEY = 'wwh_consent';
    const SESSION_KEY = 'wwh_current_trace';
    const COMPLETED_KEY = 'wwh_last_completed_trace';
    const LEFT_AT_KEY = 'wwh_left_at';
    const DETOUR_KEY = 'wwh_detour';

    const FIREBASE_CONFIG = {
        apiKey: "AIzaSyAfU5_2JMufKlGFa5WBDO_kpdp38jV6A5s",
        authDomain: "traces-together.firebaseapp.com",
        projectId: "traces-together",
        storageBucket: "traces-together.firebasestorage.app",
        messagingSenderId: "537119213522",
        appId: "1:537119213522:web:35ab67f62add69968e6a0b"
    };
    const FIREBASE_SDK = 'https://www.gstatic.com/firebasejs/10.12.5/';
    const REST_BASE = 'https://firestore.googleapis.com/v1/projects/traces-together/databases/(default)/documents/traces/';

    const SAMPLE_MS = 30;              // minimum time between two recorded points
    const DWELL_MS = 420;              // stillness that counts as a pause
    const MAX_DWELL_MS = 60000;        // a longer "pause" means the visitor walked away
    const LINE_BREAK_MS = 6000;        // longer gaps are not joined by a line
    const LIVE_EVENT_MS = 250;
    const MAX_POINTS = 25000;          // per session, in memory
    const MAX_UPLOAD_POINTS = 6000;    // keeps a document within Firestore limits
    const KEEPALIVE_LIMIT = 60000;     // browsers reject larger keepalive bodies
    const ARCHIVE_LIMIT = 2000;

    // Resolve the project page from this script's own address, so links work from any depth
    const SCRIPT_SRC = (document.currentScript && document.currentScript.src) || window.location.href;
    const PROJECT_URL = new URL('../projects/you-were-here/', SCRIPT_SRC).href;
    // Leaving for one of these counts as leaving the site, so the trace is uploaded first
    const PAGES_WITHOUT_TRACKER = ['the-list-keeps-growing'];
    // A page restored this long after the tab was left comes from a closed and reopened tab
    const REOPEN_GAP_MS = 3000;

    // Trial and test documents from development, excluded so the new site starts from TRACE_0001
    const EXCLUDED_TRIAL_DOC_IDS = new Set([
        '242420ef-a7b2-4567-aa1c-b29303d7d794', // TRACE_0059
        '2f5d6bf7-1a56-45c5-bcd2-02206721b82a', // TRACE_2422
        '55ca2320-d07b-4ca3-a581-ada083c36145', // TRACE_0057
        'a8683653-8339-4e05-af32-3bf72f93d8ae', // TRACE_0001
        'b6ac5b7b-695f-441e-86d6-0cef8988ce99', // TRACE_0058
        'cf606e17-7506-4f86-833d-b9f22bfebf66', // TRACE_7373
        'd17c29b6-075f-4379-8bf3-2b383fcc841c', // TRACE_8137
        'df09ec24-9979-4f18-aecd-1a303675f717', // TRACE_0056
        'eb584b62-34c4-4e49-aa51-63f67a05ffb3'  // TRACE_4696
    ]);

    // ---------------------------------------------------------
    // State
    // ---------------------------------------------------------
    let activeTrace = null;
    let isTracking = false;
    let isFinishing = false;
    let lastPointTime = 0;
    let lastPointCoord = { x: 0, y: 0 };
    let anchorPoint = null;
    let anchorStartTime = 0;
    let dwellTimer = null;
    let sessionSaveTimer = null;
    let lastSessionSaveTime = 0;
    let lastLiveEventTime = 0;
    let internalNavigationAt = 0;
    let numberPromise = null;
    let popupTimer = null;
    let circleTimer = null;
    let badgeTimer = null;

    let db = null;
    let firebasePromise = null;
    let archivePromise = null;
    let archiveLoaded = false;
    let cachedTracesList = [];
    let palimpsestCache = { key: '', url: null };

    const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

    function emit(name, detail) {
        try {
            window.dispatchEvent(new CustomEvent(name, { detail }));
        } catch (e) {}
    }

    // Format point count as recording.xxx (at least 3 digits)
    function formatCount(count) {
        return 'recording.' + String(count).padStart(3, '0');
    }

    // ---------------------------------------------------------
    // Consent (strictly per session)
    // ---------------------------------------------------------
    function getConsent() {
        try {
            return sessionStorage.getItem(CONSENT_KEY) || null;
        } catch (e) {
            return null;
        }
    }

    function setConsent(val) {
        try {
            if (val) sessionStorage.setItem(CONSENT_KEY, val);
            else sessionStorage.removeItem(CONSENT_KEY);
            localStorage.removeItem(CONSENT_KEY);
        } catch (e) {}
    }

    // ---------------------------------------------------------
    // Session persistence
    // ---------------------------------------------------------
    function readStoredTrace() {
        try {
            const stored = JSON.parse(sessionStorage.getItem(SESSION_KEY));
            if (stored && stored.id && Array.isArray(stored.points)) {
                stored.dwells = stored.dwells || [];
                stored.clicks = stored.clicks || [];
                return stored;
            }
        } catch (e) {}
        return null;
    }

    function saveTraceToSession() {
        clearTimeout(sessionSaveTimer);
        sessionSaveTimer = null;
        if (!activeTrace) return;
        lastSessionSaveTime = Date.now();
        try {
            sessionStorage.setItem(SESSION_KEY, JSON.stringify(activeTrace));
        } catch (e) {}
    }

    // Never blocks the main thread during active gestures
    function debouncedSaveTraceToSession() {
        if (Date.now() - lastSessionSaveTime > 3500) {
            saveTraceToSession();
            return;
        }
        clearTimeout(sessionSaveTimer);
        sessionSaveTimer = setTimeout(saveTraceToSession, 1200);
    }

    function clearStoredTrace() {
        clearTimeout(sessionSaveTimer);
        sessionSaveTimer = null;
        try {
            sessionStorage.removeItem(SESSION_KEY);
        } catch (e) {}
    }

    // ---------------------------------------------------------
    // Trace lifecycle
    // ---------------------------------------------------------
    function createTrace() {
        const now = new Date();
        return {
            id: (typeof crypto !== 'undefined' && crypto.randomUUID) ? crypto.randomUUID() : 'trace_' + Date.now(),
            traceNumber: null,
            date: now.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' }),
            time: now.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
            started: Date.now(),
            points: [],
            dwells: [],
            clicks: [],
            viewport: { initialWidth: window.innerWidth, initialHeight: window.innerHeight },
            uploads: 0,
            dirty: false
        };
    }

    function nextTraceNumber(excludeId) {
        const count = getCurrentTraces(cachedTracesList).filter(t => t.id !== excludeId).length;
        return 'TRACE_' + String(count + 1).padStart(4, '0');
    }

    // Runs in the background: recording never waits for the network
    function assignTraceNumber(trace) {
        numberPromise = fetchAllTraces()
            .then(() => {
                if (!trace.traceNumber) {
                    trace.traceNumber = nextTraceNumber(trace.id);
                    if (trace === activeTrace) saveTraceToSession();
                }
            })
            .catch(() => {});
        return numberPromise;
    }

    // ---------------------------------------------------------
    // Pointer, click and dwell sampling
    // ---------------------------------------------------------
    function isPrivateTarget(target) {
        if (!target) return false;
        const tag = target.tagName;
        return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!target.isContentEditable;
    }

    function normalizedPosition(e) {
        let cx = e.clientX;
        let cy = e.clientY;
        if ((cx == null || cy == null) && e.touches && e.touches.length > 0) {
            cx = e.touches[0].clientX;
            cy = e.touches[0].clientY;
        }
        if (cx == null || cy == null || isNaN(cx) || isNaN(cy)) return null;
        return {
            x: clamp(Math.round((cx / (window.innerWidth || 1000)) * 1000), 0, 1000),
            y: clamp(Math.round((cy / (window.innerHeight || 1000)) * 1000), 0, 1000)
        };
    }

    function notifyLive(force) {
        const now = Date.now();
        if (!force && now - lastLiveEventTime < LIVE_EVENT_MS) return;
        lastLiveEventTime = now;
        emit('traces:live_point', activeTrace);
    }

    function handlePointerMove(e) {
        if (!isTracking || !activeTrace) return;
        const now = Date.now();
        if (now - lastPointTime < SAMPLE_MS || activeTrace.points.length >= MAX_POINTS) return;
        if (isPrivateTarget(e.target)) return;

        const pos = normalizedPosition(e);
        if (!pos) return;

        const dist = Math.hypot(pos.x - lastPointCoord.x, pos.y - lastPointCoord.y);
        if (dist < 0.8 && activeTrace.points.length > 0 && now - lastPointTime < 75) return;

        lastPointTime = now;
        lastPointCoord = pos;
        const point = { x: pos.x, y: pos.y, t: now - activeTrace.started };
        activeTrace.points.push(point);
        activeTrace.dirty = true;

        if (!anchorPoint || Math.hypot(point.x - anchorPoint.x, point.y - anchorPoint.y) > 10) {
            anchorPoint = point;
            anchorStartTime = now;
        }

        updateLiveCount();
        debouncedSaveTraceToSession();
        notifyLive(false);
    }

    function handleClick(e) {
        if (!isTracking || !activeTrace || isPrivateTarget(e.target)) return;
        // Keyboard "clicks" have no pointer position; the recorder's own buttons are not part of the drawing
        if (e.detail === 0) return;
        if (e.target.closest && e.target.closest('#wwh-live-indicator, #wwh-consent-popup')) return;
        const pos = normalizedPosition(e);
        if (!pos) return;
        activeTrace.clicks.push({ x: pos.x, y: pos.y, t: Date.now() - activeTrace.started });
        activeTrace.dirty = true;
        saveTraceToSession();
        notifyLive(true);
    }

    function checkDwellPauses() {
        if (!isTracking || !activeTrace || !anchorPoint || document.hidden) return;
        const duration = Date.now() - anchorStartTime;
        if (duration < DWELL_MS || duration > MAX_DWELL_MS) return;

        const last = activeTrace.dwells[activeTrace.dwells.length - 1];
        if (last && last.t === anchorPoint.t) {
            last.duration = duration;
        } else {
            activeTrace.dwells.push({ x: anchorPoint.x, y: anchorPoint.y, t: anchorPoint.t, duration });
        }
        activeTrace.dirty = true;
        debouncedSaveTraceToSession();
        notifyLive(false);
    }

    // Time spent outside the page is not attention paid to it
    function resetDwellAnchor() {
        anchorPoint = null;
    }

    function startRecording() {
        if (isTracking || isFinishing) return;
        clearSavedBadge();

        activeTrace = activeTrace || readStoredTrace() || createTrace();
        isTracking = true;
        lastPointTime = 0;
        lastPointCoord = { x: 0, y: 0 };
        anchorPoint = null;
        saveTraceToSession();

        ensureLiveIndicator();
        updateLiveCount();

        window.addEventListener('pointermove', handlePointerMove, { passive: true });
        window.addEventListener('touchmove', handlePointerMove, { passive: true });
        window.addEventListener('click', handleClick, { passive: true, capture: true });
        clearInterval(dwellTimer);
        dwellTimer = setInterval(checkDwellPauses, 180);

        if (!activeTrace.traceNumber) assignTraceNumber(activeTrace);
        emit('traces:status', { state: 'recording' });
    }

    function stopRecording() {
        isTracking = false;
        window.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('touchmove', handlePointerMove);
        window.removeEventListener('click', handleClick, { capture: true });
        clearInterval(dwellTimer);
        dwellTimer = null;
        anchorPoint = null;
    }

    // Explicit visitor choice: start (or resume) co-authoring
    function agree() {
        setConsent('yes');
        removePopup();
        hideReopenCircle();
        startRecording();
    }

    // Explicit visitor choice: stop and forget the local trace
    function withdraw() {
        setConsent('no');
        stopRecording();
        activeTrace = null;
        clearStoredTrace();
        hideLiveIndicator();
        emit('traces:status', { state: 'idle' });
    }

    // ---------------------------------------------------------
    // Cloud upload
    // ---------------------------------------------------------
    function toFirestoreValue(v) {
        if (typeof v === 'string') return { stringValue: v };
        if (typeof v === 'number') {
            return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
        }
        if (typeof v === 'boolean') return { booleanValue: v };
        if (Array.isArray(v)) return { arrayValue: { values: v.map(toFirestoreValue) } };
        if (v && typeof v === 'object') return { mapValue: { fields: toFirestoreFields(v) } };
        return { nullValue: null };
    }

    function toFirestoreFields(obj) {
        const fields = {};
        for (const [k, v] of Object.entries(obj)) {
            if (v === null || v === undefined) continue;
            fields[k] = toFirestoreValue(v);
        }
        return fields;
    }

    // Evenly thin a list while always keeping its first and last element
    function thin(list, max) {
        if (list.length <= max) return list;
        if (max < 2) return list.slice(-max);
        const step = (list.length - 1) / (max - 1);
        return Array.from({ length: max }, (_, i) => list[Math.round(i * step)]);
    }

    function buildPayload(trace, docId, maxBytes) {
        let maxItems = MAX_UPLOAD_POINTS;
        while (true) {
            const points = thin(trace.points, maxItems);
            const payload = {
                id: docId,
                traceNumber: trace.traceNumber || nextTraceNumber(trace.id),
                date: trace.date,
                time: trace.time,
                started: trace.started,
                duration: Date.now() - trace.started,
                pointCount: points.length,
                points,
                dwells: thin(trace.dwells, Math.ceil(maxItems / 4)),
                clicks: thin(trace.clicks, Math.ceil(maxItems / 4)),
                lastUpdated: new Date().toISOString()
            };
            const body = JSON.stringify({ fields: toFirestoreFields(payload) });
            if (!maxBytes || body.length < maxBytes || maxItems <= 50) return { payload, body };
            maxItems = Math.floor(Math.min(maxItems, points.length) * 0.8);
        }
    }

    /**
     * Writes one snapshot of the trace. Every upload creates a new document
     * (id, id_r1, id_r2 …) so it also works when the database rules allow only
     * "create". Reading merges the snapshots back into a single session.
     */
    async function uploadTrace(trace, { exit = false } = {}) {
        if (!trace || trace.points.length < 2) return false;

        for (let attempt = 0; attempt < 2; attempt++) {
            const revision = trace.uploads || 0;
            const docId = revision ? `${trace.id}_r${revision}` : trace.id;
            trace.uploads = revision + 1;
            trace.dirty = false;
            if (trace === activeTrace) saveTraceToSession();

            const { payload, body } = buildPayload(trace, docId, exit ? KEEPALIVE_LIMIT : 0);
            const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
            const timeout = (controller && !exit) ? setTimeout(() => controller.abort(), 10000) : null;

            try {
                const res = await fetch(REST_BASE + docId, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body,
                    keepalive: exit,
                    signal: controller ? controller.signal : undefined
                });
                if (res.ok) {
                    try {
                        sessionStorage.setItem(COMPLETED_KEY, JSON.stringify({ ...payload, id: trace.id }));
                    } catch (e) {}
                    return true;
                }
                // 403 can mean "this document already exists": try the next revision once
                if (res.status !== 403) break;
            } catch (e) {
                console.warn('[YOU WERE HERE] Cloud write failed:', e);
                break;
            } finally {
                clearTimeout(timeout);
            }
        }
        trace.dirty = true;
        if (trace === activeTrace) saveTraceToSession();
        return false;
    }

    async function saveTraceToCloud() {
        return uploadTrace(activeTrace);
    }

    // Finish and permanently save the current trace
    async function finishAndSaveCurrentTrace() {
        if (isFinishing) return false;
        const trace = activeTrace;
        if (!trace) return false;

        if (trace.points.length < 2) {
            flashIndicatorLabel('move a little first');
            return false;
        }

        isFinishing = true;
        stopRecording();
        showSavingBadge();
        emit('traces:status', { state: 'saving' });

        // Give the trace number a moment to arrive, but never hang on it
        if (!trace.traceNumber && numberPromise) {
            await Promise.race([numberPromise, new Promise(r => setTimeout(r, 2500))]);
        }
        if (!trace.traceNumber) trace.traceNumber = nextTraceNumber(trace.id);

        const ok = await uploadTrace(trace);
        isFinishing = false;

        if (!ok) {
            showFailedBadge();
            emit('traces:status', { state: 'failed' });
            return false;
        }

        setConsent('finished');
        activeTrace = null;
        clearStoredTrace();
        showSavedBadge(trace.traceNumber, trace.points.length);
        archiveLoaded = false;
        emit('traces:status', { state: 'saved', traceNumber: trace.traceNumber });
        emit('traces:saved', { id: trace.id, traceNumber: trace.traceNumber });
        return true;
    }

    // ---------------------------------------------------------
    // Interface: live indicator, reopen circle, consent prompt
    // ---------------------------------------------------------
    // documentElement avoids body scroll/transform containment
    function getMountRoot() {
        return document.documentElement || document.body;
    }

    function createIndicator() {
        hideLiveIndicator();
        const el = document.createElement('div');
        el.id = 'wwh-live-indicator';
        el.className = 'wwh-live-indicator';
        el.setAttribute('aria-live', 'polite');
        el.setAttribute('title', 'YOU WERE HERE. // Live Attention Economy Research Apparatus');
        el.addEventListener('click', (e) => {
            e.stopPropagation();
            if (e.target.closest('a, button') || !isTracking) return;
            showConsentPopup();
        });
        getMountRoot().appendChild(el);
        return el;
    }

    function ensureLiveIndicator() {
        const el = createIndicator();
        el.innerHTML = `
            <span class="wwh-live-dot" aria-hidden="true"></span>
            <span class="wwh-live-tag">RESEARCH DEMO</span>
            <span class="wwh-live-sep">&bull;</span>
            <span class="wwh-live-label" id="wwh-live-count">recording.000</span>
            <button type="button" class="wwh-finish-btn" id="wwh-finish-btn" title="Complete drawing and permanently save to archive">FINISH &amp; SAVE &check;</button>
        `;
        el.querySelector('#wwh-finish-btn').addEventListener('click', (e) => {
            e.stopPropagation();
            finishAndSaveCurrentTrace();
        });
    }

    function updateLiveCount() {
        const countEl = document.getElementById('wwh-live-count');
        if (countEl && activeTrace) countEl.textContent = formatCount(activeTrace.points.length);
    }

    function flashIndicatorLabel(text) {
        const countEl = document.getElementById('wwh-live-count');
        if (!countEl) return;
        countEl.textContent = text;
        setTimeout(updateLiveCount, 1800);
    }

    function hideLiveIndicator() {
        clearTimeout(badgeTimer);
        const el = document.getElementById('wwh-live-indicator');
        if (el) el.remove();
    }

    function clearSavedBadge() {
        hideLiveIndicator();
    }

    function showSavingBadge() {
        const el = document.getElementById('wwh-live-indicator') || createIndicator();
        el.innerHTML = '<span class="wwh-live-dot" aria-hidden="true"></span><span class="wwh-live-tag">SAVING&hellip;</span>';
    }

    function showSavedBadge(traceNumber, count) {
        const el = document.getElementById('wwh-live-indicator') || createIndicator();
        el.classList.add('wwh-saved-state');
        el.innerHTML = `
            <span class="wwh-live-check" style="color: #16a34a; font-weight: 800; font-size: 0.9rem;">&check;</span>
            <span class="wwh-live-tag" style="color: #16a34a;"></span>
            <span class="wwh-live-sep">&bull;</span>
            <span class="wwh-live-label"></span>
            <a class="wwh-view-archive-link" style="color: #2563eb; text-decoration: underline; font-weight: 700; font-size: 0.72rem; margin-left: 6px;">VIEW ARCHIVE &nearr;</a>
        `;
        el.querySelector('.wwh-live-tag').textContent = `${traceNumber} SAVED`;
        el.querySelector('.wwh-live-label').textContent = `${count} pts`;
        el.querySelector('a').href = isProjectPage() ? '#all-traces' : PROJECT_URL + '#all-traces';
        badgeTimer = setTimeout(() => {
            hideLiveIndicator();
            showReopenCircle();
        }, 8000);
    }

    function showFailedBadge() {
        const el = document.getElementById('wwh-live-indicator') || createIndicator();
        el.innerHTML = `
            <span class="wwh-live-tag">NOT SAVED &mdash; CHECK CONNECTION</span>
            <button type="button" class="wwh-finish-btn" data-act="retry">RETRY</button>
            <button type="button" class="wwh-finish-btn" data-act="resume">KEEP RECORDING</button>
        `;
        el.querySelector('[data-act="retry"]').addEventListener('click', (e) => {
            e.stopPropagation();
            finishAndSaveCurrentTrace();
        });
        el.querySelector('[data-act="resume"]').addEventListener('click', (e) => {
            e.stopPropagation();
            startRecording();
        });
    }

    function showReopenCircle() {
        clearTimeout(circleTimer);
        let circle = document.getElementById('wwh-reopen-circle');
        if (circle) {
            circle.classList.remove('wwh-circle-exit');
            return;
        }
        circle = document.createElement('button');
        circle.type = 'button';
        circle.id = 'wwh-reopen-circle';
        circle.className = 'wwh-reopen-circle';
        circle.setAttribute('aria-label', 'YOU WERE HERE.: Reopen Attention Economy research demo prompt');
        circle.setAttribute('title', 'YOU WERE HERE. // Live Attention Economy Research Demo');
        circle.innerHTML = `
            <span class="wwh-circle-dot" aria-hidden="true"></span>
            <span class="wwh-circle-text">you are<br>here.</span>
        `;
        circle.addEventListener('click', (e) => {
            e.stopPropagation();
            showConsentPopup();
        });
        getMountRoot().appendChild(circle);
    }

    function hideReopenCircle() {
        const circle = document.getElementById('wwh-reopen-circle');
        if (!circle) return;
        circle.classList.add('wwh-circle-exit');
        clearTimeout(circleTimer);
        circleTimer = setTimeout(() => circle.remove(), 250);
    }

    function isProjectPage() {
        return window.location.pathname.includes('/projects/you-were-here/');
    }

    function removePopup(shrink) {
        const popup = document.getElementById('wwh-consent-popup');
        if (!popup) return;
        popup.classList.remove('wwh-visible');
        popup.classList.add(shrink ? 'wwh-shrinking' : 'wwh-exit');
        clearTimeout(popupTimer);
        popupTimer = setTimeout(() => {
            popup.remove();
            if (shrink && !isTracking) showReopenCircle();
        }, shrink ? 360 : 400);
    }

    function showConsentPopup() {
        hideReopenCircle();
        clearTimeout(popupTimer);
        const old = document.getElementById('wwh-consent-popup');
        if (old) old.remove();

        const recording = isTracking;
        const popup = document.createElement('div');
        popup.id = 'wwh-consent-popup';
        popup.className = 'wwh-consent-popup';
        popup.setAttribute('role', 'dialog');
        popup.setAttribute('aria-modal', 'false');
        popup.setAttribute('aria-labelledby', 'wwh-consent-title');
        popup.innerHTML = `
            <button type="button" id="wwh-btn-close" class="wwh-popup-close-btn" aria-label="Minimize prompt" title="Küçült / Minimize">&times;</button>
            <div class="wwh-consent-inner">
                <div class="wwh-consent-text-col">
                    <span class="wwh-consent-tag">LIVE RESEARCH EXPERIMENT &bull; SPATIALIZING THE ATTENTION ECONOMY</span>
                    <h4 id="wwh-consent-title" class="wwh-consent-title">Can a digital portfolio register physical presence?</h4>
                    <p class="wwh-consent-desc">
                        This website functions as the live experimental testbed for <strong>YOU WERE HERE.</strong>, an architectural research project investigating the attention economy and digital dwell time. With your consent, anonymous cursor velocities and hesitation pauses are recorded as spatial vectors in our open collective archive.
                    </p>
                </div>
                <div class="wwh-consent-actions">
                    <a id="wwh-btn-learn" class="wwh-btn-learn modal-open-standalone-btn" data-cursor="question">
                        <span class="wwh-learn-icon">&#9632;</span>
                        <span class="wwh-learn-text">RESEARCH THESIS &amp; DEMO &nearr;</span>
                    </a>
                    <div class="wwh-consent-choice-group">
                        <button type="button" id="wwh-btn-yes" class="wwh-btn wwh-btn-yes">${recording ? 'KEEP RECORDING' : 'AGREE &amp; RECORD'}</button>
                        <button type="button" id="wwh-btn-no" class="wwh-btn wwh-btn-no">${recording ? 'STOP RECORDING' : 'DECLINE'}</button>
                    </div>
                </div>
            </div>
        `;
        getMountRoot().appendChild(popup);
        void popup.offsetWidth;
        popup.classList.add('wwh-visible');

        const learn = popup.querySelector('#wwh-btn-learn');
        learn.href = isProjectPage() ? '#overview' : PROJECT_URL;
        learn.addEventListener('click', () => {
            if (isProjectPage()) removePopup(true);
        });

        popup.querySelector('#wwh-btn-yes').addEventListener('click', (e) => {
            e.stopPropagation();
            agree();
        });
        popup.querySelector('#wwh-btn-no').addEventListener('click', (e) => {
            e.stopPropagation();
            withdraw();
            removePopup(true);
        });
        // Minimizing never changes an ongoing recording
        popup.querySelector('#wwh-btn-close').addEventListener('click', (e) => {
            e.stopPropagation();
            if (!isTracking && !getConsent()) setConsent('no');
            removePopup(true);
        });
    }

    // ---------------------------------------------------------
    // Canvas renderers
    // ---------------------------------------------------------
    // Draws a trace's movement, lifting the pen over long pauses
    function strokePath(ctx, points, toX, toY) {
        ctx.beginPath();
        let prevT = null;
        points.forEach((p, i) => {
            const t = Number(p.t || 0);
            if (i === 0 || (prevT !== null && t - prevT > LINE_BREAK_MS)) ctx.moveTo(toX(p.x), toY(p.y));
            else ctx.lineTo(toX(p.x), toY(p.y));
            prevT = t;
        });
        ctx.stroke();
    }

    // Single trace as a 1:1 drawing
    function renderTraceToCanvas(traceData, width = 800, height = 800) {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);

        ctx.strokeStyle = '#f1f5f9';
        ctx.lineWidth = 1;
        const gridSize = width / 20;
        ctx.beginPath();
        for (let x = 0; x <= width; x += gridSize) { ctx.moveTo(x, 0); ctx.lineTo(x, height); }
        for (let y = 0; y <= height; y += gridSize) { ctx.moveTo(0, y); ctx.lineTo(width, y); }
        ctx.stroke();

        const pts = traceData.points || [];
        const scaleX = width / 1000;
        const scaleY = height / 1000;

        // 1. Dwell pauses
        (traceData.dwells || []).forEach(d => {
            const dx = Number(d.x);
            const dy = Number(d.y);
            if (isNaN(dx) || isNaN(dy)) return;
            const r = clamp(Number(d.duration || 300) / 120, 6, 40) * scaleX;
            ctx.beginPath();
            ctx.arc(dx * scaleX, dy * scaleY, r, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(37, 99, 235, 0.08)';
            ctx.fill();
            ctx.beginPath();
            ctx.arc(dx * scaleX, dy * scaleY, r * 0.4, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(37, 99, 235, 0.22)';
            ctx.fill();
        });

        // 2. Movement: the faster the sweep, the finer the line
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = 'rgba(37, 99, 235, 0.78)';
        for (let i = 1; i < pts.length; i++) {
            const prev = pts[i - 1];
            const curr = pts[i];
            const px = Number(prev.x), py = Number(prev.y);
            const cx = Number(curr.x), cy = Number(curr.y);
            if (isNaN(px) || isNaN(py) || isNaN(cx) || isNaN(cy)) continue;
            const pt = Number(prev.t || 0);
            const dt = Math.max(16, Number(curr.t || (pt + 25)) - pt);
            if (dt > LINE_BREAK_MS) continue;
            const speed = (Math.hypot(cx - px, cy - py) / dt) * 1000;
            ctx.lineWidth = clamp(8 - speed * 0.03, 1.8, 8.5) * scaleX;
            ctx.beginPath();
            ctx.moveTo(px * scaleX, py * scaleY);
            ctx.lineTo(cx * scaleX, cy * scaleY);
            ctx.stroke();
        }

        // 3. Click glyphs
        ctx.strokeStyle = '#2563eb';
        ctx.lineWidth = Math.max(1, 1.8 * scaleX);
        (traceData.clicks || []).forEach(c => {
            const cx = Number(c.x), cy = Number(c.y);
            if (isNaN(cx) || isNaN(cy)) return;
            const radius = 6 * scaleX;
            ctx.beginPath();
            for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 4) {
                ctx.moveTo(cx * scaleX, cy * scaleY);
                ctx.lineTo(cx * scaleX + Math.cos(angle) * radius, cy * scaleY + Math.sin(angle) * radius);
            }
            ctx.stroke();
        });

        // 4. Title block (omitted on small thumbnails)
        if (width >= 600) {
            ctx.fillStyle = '#0f172a';
            ctx.font = 'bold 14px monospace';
            ctx.fillText(traceData.traceNumber || 'TRACE_0000', 28, height - 38);
            ctx.fillStyle = '#64748b';
            ctx.font = '11px monospace';
            ctx.fillText(`DATE: ${traceData.date || '-'}  TIME: ${traceData.time || '-'}  POINTS: ${pts.length}`, 28, height - 20);
        }
        return canvas;
    }

    // Placement of the 16:10 drawing sheet inside a canvas of a given size
    function getSheetTransform(width, height, padX = 28, padY = 24) {
        const availW = Math.max(100, width - padX * 2);
        const availH = Math.max(60, height - padY * 2);
        const virtualW = 1000;
        const virtualH = 625;
        const scale = Math.min(availW / virtualW, availH / virtualH);
        const sheetW = virtualW * scale;
        const sheetH = virtualH * scale;
        const originX = padX + (availW - sheetW) / 2;
        const originY = padY + (availH - sheetH) / 2;
        return {
            scale, sheetW, sheetH, originX, originY,
            toX: nx => originX + (Number(nx) / 1000) * sheetW,
            toY: ny => originY + (Number(ny) / 1000) * sheetH
        };
    }

    /**
     * The living collective palimpsest.
     * Newest drawing at 100% opacity, each older one 2% fainter.
     * options: width, height, dpr, paddingX, paddingY, excludeActive,
     *          highlightId, title, rightText, titleBlock, background, grid
     */
    function renderCollectivePalimpsest(targetCanvas, tracesList, options = {}) {
        const source = Array.isArray(tracesList) ? tracesList : cachedTracesList;
        const live = (!options.excludeActive && activeTrace && activeTrace.points.length > 1) ? activeTrace : null;
        // Copy before sorting; the live session is drawn once, as its own layer
        const traces = source
            .filter(t => !live || t.id !== live.id)
            .sort((a, b) => (a.started || 0) - (b.started || 0));

        const canvas = targetCanvas || document.createElement('canvas');
        const width = options.width || canvas.clientWidth || canvas.width || 1200;
        const height = options.height || canvas.clientHeight || canvas.height || 750;
        const dpr = options.dpr || (targetCanvas ? Math.min(window.devicePixelRatio || 1, 2) : 1);

        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        const ctx = canvas.getContext('2d');
        ctx.scale(dpr, dpr);

        ctx.fillStyle = options.background || '#fafbfc';
        ctx.fillRect(0, 0, width, height);

        if (options.grid !== false) {
            ctx.strokeStyle = 'rgba(26, 54, 93, 0.04)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            for (let x = 0; x <= width; x += 40) { ctx.moveTo(x, 0); ctx.lineTo(x, height); }
            for (let y = 0; y <= height; y += 40) { ctx.moveTo(0, y); ctx.lineTo(width, y); }
            ctx.stroke();
        }

        const sheet = getSheetTransform(width, height, options.paddingX, options.paddingY);
        const { scale, originX, originY, sheetW, sheetH, toX, toY } = sheet;

        ctx.strokeStyle = 'rgba(37, 99, 235, 0.12)';
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 1;
        ctx.strokeRect(originX, originY, sheetW, sheetH);
        ctx.setLineDash([]);
        ctx.strokeStyle = 'rgba(26, 54, 93, 0.28)';
        ctx.beginPath();
        [[originX, originY], [originX + sheetW, originY], [originX, originY + sheetH], [originX + sheetW, originY + sheetH]]
            .forEach(([cx, cy]) => {
                ctx.moveTo(cx - 5, cy); ctx.lineTo(cx + 5, cy);
                ctx.moveTo(cx, cy - 5); ctx.lineTo(cx, cy + 5);
            });
        ctx.stroke();

        const total = traces.length;
        const liveOffset = live ? 1 : 0;
        const highlight = options.highlightId || null;
        const styleFor = (tr, idx) => {
            const stepsFromNewest = (total - 1 - idx) + liveOffset;
            let opacity = Math.max(0.02, (100 - stepsFromNewest * 2) / 100);
            const isHighlight = highlight && tr.id === highlight;
            if (highlight) opacity = isHighlight ? 1 : opacity * 0.1;
            return { opacity, isHighlight, progress: total > 1 ? idx / (total - 1) : 1 };
        };

        const halo = (d, alphaOuter, alphaInner) => {
            const r = clamp((d.duration || 100) / 140, 5, 34) * scale;
            ctx.beginPath();
            ctx.arc(toX(d.x), toY(d.y), r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(37, 99, 235, ${alphaOuter.toFixed(3)})`;
            ctx.fill();
            ctx.beginPath();
            ctx.arc(toX(d.x), toY(d.y), r * 0.4, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(26, 54, 93, ${alphaInner.toFixed(3)})`;
            ctx.fill();
        };

        // Layer 1: pauses
        traces.forEach((tr, idx) => {
            const { opacity, isHighlight } = styleFor(tr, idx);
            const alpha = isHighlight ? 0.2 : Math.max(highlight ? 0.004 : 0.015, 0.16 * opacity);
            (tr.dwells || []).forEach(d => halo(d, alpha, alpha * 1.5));
        });
        if (live) live.dwells.forEach(d => halo(d, highlight ? 0.02 : 0.16, highlight ? 0.03 : 0.24));

        // Layer 2: trajectories, older in cerulean, newer in deep navy
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        let highlighted = null;
        traces.forEach((tr, idx) => {
            const pts = tr.points || [];
            if (pts.length < 2) return;
            const { opacity, isHighlight, progress } = styleFor(tr, idx);
            if (isHighlight) { highlighted = tr; return; }
            const r = Math.round(75 + (20 - 75) * progress);
            const g = Math.round(145 + (45 - 145) * progress);
            const b = Math.round(245 + (120 - 245) * progress);
            ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${opacity.toFixed(3)})`;
            ctx.lineWidth = (1.1 + progress * 0.8) * Math.max(0.8, scale * 1.1);
            strokePath(ctx, pts, toX, toY);
        });
        if (highlighted) {
            ctx.strokeStyle = 'rgb(20, 45, 120)';
            ctx.lineWidth = 2.6 * Math.max(0.8, scale * 1.1);
            strokePath(ctx, highlighted.points, toX, toY);
        }

        // Layer 3: the current visitor
        if (live) {
            ctx.strokeStyle = highlight ? 'rgba(20, 45, 120, 0.15)' : 'rgb(20, 45, 120)';
            ctx.lineWidth = 2.4 * Math.max(0.8, scale * 1.1);
            strokePath(ctx, live.points, toX, toY);
            const tip = live.points[live.points.length - 1];
            ctx.beginPath();
            ctx.arc(toX(tip.x), toY(tip.y), 8 * Math.max(0.6, scale), 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(34, 197, 94, 0.25)';
            ctx.fill();
            ctx.beginPath();
            ctx.arc(toX(tip.x), toY(tip.y), 4.5 * Math.max(0.6, scale), 0, Math.PI * 2);
            ctx.fillStyle = '#22c55e';
            ctx.fill();
        }

        // Layer 4: clicks
        const cross = (c, radius) => {
            ctx.beginPath();
            ctx.moveTo(toX(c.x) - radius, toY(c.y));
            ctx.lineTo(toX(c.x) + radius, toY(c.y));
            ctx.moveTo(toX(c.x), toY(c.y) - radius);
            ctx.lineTo(toX(c.x), toY(c.y) + radius);
            ctx.stroke();
        };
        traces.forEach((tr, idx) => {
            const { opacity, progress } = styleFor(tr, idx);
            const alpha = Math.max(highlight ? 0.02 : 0.05, 0.95 * opacity);
            ctx.strokeStyle = `rgba(220, 38, 38, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1 + progress * 0.5;
            (tr.clicks || []).forEach(c => cross(c, (3.5 + progress * 1.5) * scale));
        });
        if (live) {
            ctx.strokeStyle = highlight ? 'rgba(220, 38, 38, 0.1)' : 'rgba(220, 38, 38, 0.92)';
            ctx.lineWidth = 1.8;
            live.clicks.forEach(c => cross(c, 5.5 * scale));
        }

        // Layer 5: title block
        if (options.titleBlock !== false) {
            const count = traces.length + liveOffset;
            const points = traces.reduce((acc, t) => acc + (t.points ? t.points.length : 0), 0) + (live ? live.points.length : 0);
            ctx.fillStyle = '#0f172a';
            ctx.font = 'bold 11px monospace';
            ctx.fillText(options.title || 'YOU WERE HERE. // SHARED DRAWINGS', originX + 4, height - 8);
            ctx.fillStyle = '#64748b';
            ctx.font = '10px monospace';
            const rightText = options.rightText || `${count} DRAWINGS LAYERED • ${points.toLocaleString()} PTS`;
            const textWidth = ctx.measureText(rightText).width;
            ctx.fillText(rightText, Math.max(originX + 220, originX + sheetW - textWidth - 4), height - 8);
        }
        return canvas;
    }

    function downloadCanvas(canvas, filename) {
        canvas.toBlob(blob => {
            if (!blob) return;
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            setTimeout(() => {
                a.remove();
                URL.revokeObjectURL(url);
            }, 1000);
        }, 'image/png');
    }

    function downloadTraceAsPNG(traceData) {
        downloadCanvas(renderTraceToCanvas(traceData, 1200, 1200), `${traceData.traceNumber || 'trace'}.png`);
    }

    // ---------------------------------------------------------
    // Archive
    // ---------------------------------------------------------
    // Previous version of the website: 08.10.2026 and earlier
    function isLegacyTrace(trace) {
        if (!trace) return false;
        const parts = typeof trace.date === 'string' ? trace.date.split('.') : [];
        if (parts.length === 3) {
            const [day, month, year] = parts.map(p => parseInt(p, 10));
            if (!isNaN(day) && !isNaN(month) && !isNaN(year)) {
                if (year !== 2026) return year < 2026;
                return month < 10 || (month === 10 && day <= 8);
            }
        }
        if (trace.started > 0) return trace.started <= new Date('2026-10-08T23:59:59+03:00').getTime();
        return false;
    }

    function getLegacyTraces(list) {
        return (Array.isArray(list) ? list : cachedTracesList).filter(isLegacyTrace);
    }

    function getCurrentTraces(list) {
        return (Array.isArray(list) ? list : cachedTracesList).filter(t => !isLegacyTrace(t));
    }

    function initFirebase() {
        if (db) return Promise.resolve(true);
        if (firebasePromise) return firebasePromise;
        firebasePromise = (async () => {
            try {
                const { initializeApp } = await import(FIREBASE_SDK + 'firebase-app.js');
                const { getFirestore } = await import(FIREBASE_SDK + 'firebase-firestore.js');
                db = getFirestore(initializeApp(FIREBASE_CONFIG));
                return true;
            } catch (err) {
                console.warn('[YOU WERE HERE] Archive unavailable:', err);
                firebasePromise = null; // allow a later retry
                return false;
            }
        })();
        return firebasePromise;
    }

    // The database is publicly writable, so nothing in it is trusted as-is
    function cleanMarks(list, withDuration) {
        if (!Array.isArray(list)) return [];
        const out = [];
        for (let i = 0; i < list.length && out.length < MAX_POINTS; i++) {
            const m = list[i];
            if (!m) continue;
            const x = Number(m.x);
            const y = Number(m.y);
            if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
            const mark = { x: clamp(x, 0, 1000), y: clamp(y, 0, 1000), t: Number(m.t) || 0 };
            if (withDuration) mark.duration = clamp(Number(m.duration) || 0, 0, MAX_DWELL_MS * 10);
            out.push(mark);
        }
        return out;
    }

    function normalizeTrace(data, docId) {
        let date = typeof data.date === 'string' ? data.date : '';
        let time = typeof data.time === 'string' ? data.time : '';
        let started = (typeof data.started === 'number' && data.started > 0) ? data.started : 0;

        if (date.includes('T')) {
            const d = new Date(date);
            if (!isNaN(d.getTime())) {
                if (!started) started = d.getTime();
                date = d.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' });
                time = d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
            }
        } else if (date && !started) {
            const [d, m, y] = date.split('.').map(p => parseInt(p, 10));
            const [h = 0, min = 0, s = 0] = time.split(':').map(p => parseInt(p, 10) || 0);
            const parsed = new Date(y, m - 1, d, h, min, s).getTime();
            if (!isNaN(parsed)) started = parsed;
        }

        // Upload snapshots share a session id: "<id>_<suffix>" belongs to "<id>"
        const rawId = String(data.id || docId);
        const match = rawId.match(/^([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}|trace_\d+)/i);

        const points = cleanMarks(data.points);
        return {
            id: match ? match[1] : rawId.replace(/[^\w-]/g, '').slice(0, 80),
            savedTraceNumber: /^TRACE_\d{1,6}$/.test(data.traceNumber) ? data.traceNumber : null,
            date: /^\d{1,4}[./-]\d{1,2}[./-]\d{1,4}$/.test(date) ? date : '-',
            time: /^\d{1,2}:\d{2}(:\d{2})?$/.test(time) ? time : '-',
            started,
            duration: Math.max(0, Number(data.duration) || 0),
            pointCount: points.length,
            points,
            dwells: cleanMarks(data.dwells, true),
            clicks: cleanMarks(data.clicks)
        };
    }

    // Keep the most recent snapshot of each session
    function mergeSnapshot(map, item) {
        const prev = map.get(item.id);
        if (!prev || item.duration > prev.duration ||
            (item.duration === prev.duration && item.pointCount >= prev.pointCount)) {
            map.set(item.id, item);
        }
    }

    async function loadArchive() {
        if (!(await initFirebase())) throw new Error('Archive unavailable');
        const { collection, getDocs, query, limit } = await import(FIREBASE_SDK + 'firebase-firestore.js');
        const snap = await getDocs(query(collection(db, 'traces'), limit(ARCHIVE_LIMIT)));
        if (snap.empty && snap.metadata && snap.metadata.fromCache) throw new Error('Archive offline');

        const sessions = new Map();
        snap.forEach(docSnap => {
            const baseId = docSnap.id.split('_')[0];
            if (docSnap.id.startsWith('test_') || EXCLUDED_TRIAL_DOC_IDS.has(baseId)) return;
            mergeSnapshot(sessions, normalizeTrace(docSnap.data() || {}, docSnap.id));
        });

        // Include what this browser knows but the cloud may not have returned yet
        try {
            const completed = JSON.parse(sessionStorage.getItem(COMPLETED_KEY));
            if (completed && completed.id) mergeSnapshot(sessions, normalizeTrace(completed, completed.id));
        } catch (e) {}

        const current = activeTrace || readStoredTrace();
        if (current && current.points.length) {
            const item = normalizeTrace({ ...current, duration: Date.now() - current.started }, current.id);
            item.isActiveSession = true;
            sessions.set(item.id, item);
        }

        const list = Array.from(sessions.values()).sort((a, b) => a.started - b.started);
        let currentCounter = 1;
        let legacyCounter = 1;
        list.forEach(item => {
            const num = n => 'TRACE_' + String(n).padStart(4, '0');
            if (isLegacyTrace(item)) item.traceNumber = item.savedTraceNumber || num(legacyCounter++);
            else item.traceNumber = num(currentCounter++);
        });

        // A drawing needs at least two points
        cachedTracesList = list.filter(t => t.points.length > 1);
        archiveLoaded = true;
        updateLivingPalimpsests();
        emit('traces:updated', cachedTracesList);
        return cachedTracesList;
    }

    // Shared in-flight request; pass { force: true } to reload
    function fetchAllTraces({ force = false } = {}) {
        if (archivePromise) return archivePromise;
        if (archiveLoaded && !force) return Promise.resolve(cachedTracesList);
        archivePromise = loadArchive().finally(() => { archivePromise = null; });
        return archivePromise;
    }

    // ---------------------------------------------------------
    // Living palimpsest thumbnails elsewhere on the website
    // ---------------------------------------------------------
    function getLivingPalimpsestDataURL(width = 800, height = 500) {
        const offscreen = document.createElement('canvas');
        renderCollectivePalimpsest(offscreen, cachedTracesList, { width, height, dpr: 1 });
        return offscreen.toDataURL('image/png');
    }

    function findThumbnailTargets() {
        return {
            card: document.querySelector('#card-you-were-here .card-img'),
            node: document.querySelector('.constellation-node[data-id="you-were-here"] .visual-img'),
            modalImg: document.getElementById('modal-palimpsest-img')
        };
    }

    function updateLivingPalimpsests() {
        if (!cachedTracesList.length) return;
        const { card, node, modalImg } = findThumbnailTargets();
        if (!card && !node && !modalImg) return;

        const key = `${cachedTracesList.length}:${cachedTracesList[cachedTracesList.length - 1].id}`;
        if (palimpsestCache.key !== key) palimpsestCache = { key, url: getLivingPalimpsestDataURL(800, 500) };
        const url = palimpsestCache.url;

        if (card) {
            card.style.backgroundImage = `url("${url}")`;
            card.style.backgroundSize = 'cover';
        }
        if (node) node.style.backgroundImage = `url("${url}")`;
        if (modalImg) modalImg.src = url;
    }

    // ---------------------------------------------------------
    // Public API
    // ---------------------------------------------------------
    window.YouWereHereTracker = {
        getTrace: () => activeTrace,
        getState: () => (isFinishing ? 'saving' : isTracking ? 'recording' : 'idle'),
        agree,
        withdraw,
        finish: finishAndSaveCurrentTrace,
        saveNow: saveTraceToCloud,
        openPrompt: showConsentPopup,
        renderToCanvas: renderTraceToCanvas,
        renderCollectivePalimpsest,
        getSheetTransform,
        getLivingPalimpsestDataURL,
        updateLivingPalimpsests,
        getCachedTraces: () => cachedTracesList,
        isLegacyTrace,
        getLegacyTraces,
        getCurrentTraces,
        traceToPNGDataURL: (traceData, w = 400, h = 400) => renderTraceToCanvas(traceData, w, h).toDataURL('image/png'),
        downloadAsPNG: downloadTraceAsPNG,
        downloadCanvas,
        fetchAllTraces,
        formatCount
    };
    window.WeWereHereTracker = window.YouWereHereTracker; // Backward compatibility alias

    // ---------------------------------------------------------
    // Page lifecycle
    // ---------------------------------------------------------
    // Remember clicks that lead to another page of this site, where recording continues
    document.addEventListener('click', (e) => {
        if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        const link = e.target.closest && e.target.closest('a[href]');
        if (!link || link.target === '_blank' || link.hasAttribute('download')) return;
        const url = new URL(link.href, window.location.href);
        if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return;
        if (!/(\/|\.html)$/.test(url.pathname)) return;
        if (PAGES_WITHOUT_TRACKER.some(p => url.pathname.includes(p))) {
            // Coming back from there is still the same visit
            try { sessionStorage.setItem(DETOUR_KEY, '1'); } catch (err) {}
            return;
        }
        internalNavigationAt = Date.now();
    }, true);

    // Leaving the page: keep the session, and upload it if the visitor may be leaving the site
    window.addEventListener('pagehide', () => {
        try { sessionStorage.setItem(LEFT_AT_KEY, String(Date.now())); } catch (e) {}
        if (!activeTrace || getConsent() !== 'yes') return;
        checkDwellPauses();
        saveTraceToSession();
        if (Date.now() - internalNavigationAt < 4000) return;
        if (activeTrace.dirty) uploadTrace(activeTrace, { exit: true });
    });

    // Returning through the back button restores a frozen page: resync with the session
    window.addEventListener('pageshow', (e) => {
        if (!e.persisted) return;
        internalNavigationAt = 0;
        stopRecording();
        activeTrace = null;
        archiveLoaded = false;
        isFinishing = false;
        hideLiveIndicator();
        const consent = getConsent();
        if (consent) removePopup();
        if (consent === 'yes') {
            hideReopenCircle();
            startRecording();
        } else if (consent) {
            showReopenCircle();
            emit('traces:status', { state: 'idle' });
        }
    });

    document.addEventListener('visibilitychange', () => {
        resetDwellAnchor();
        if (document.visibilityState === 'hidden' && activeTrace) saveTraceToSession();
    });
    document.documentElement.addEventListener('mouseleave', resetDwellAnchor);

    // A refresh, or a closed tab brought back by the browser, starts a new visit
    function isNewVisit() {
        try {
            const nav = performance.getEntriesByType('navigation')[0];
            if (!nav) return false;
            if (nav.type === 'reload') return true;
            if (nav.type !== 'back_forward' || sessionStorage.getItem(DETOUR_KEY)) return false;
            const leftAt = Number(sessionStorage.getItem(LEFT_AT_KEY));
            return leftAt > 0 && performance.timeOrigin - leftAt > REOPEN_GAP_MS;
        } catch (e) {
            return false;
        }
    }

    // New visit: the prompt starts open.
    // Moving between pages: the visitor's choice is respected and recording continues.
    function init() {
        try {
            if (isNewVisit()) {
                sessionStorage.removeItem(CONSENT_KEY);
                sessionStorage.removeItem(SESSION_KEY);
                sessionStorage.removeItem(COMPLETED_KEY);
            }
            sessionStorage.removeItem(DETOUR_KEY);
            localStorage.removeItem(CONSENT_KEY);
            localStorage.removeItem(SESSION_KEY);
        } catch (e) {}

        const consent = getConsent();
        if (!consent) showConsentPopup();
        else if (consent === 'yes') startRecording();
        else showReopenCircle();

        // Only pages that actually show the archive download it
        const targets = findThumbnailTargets();
        if (targets.card || targets.node || document.getElementById('collective-canvas-overlay')) {
            fetchAllTraces().catch(e => console.warn('[YOU WERE HERE] Archive fetch:', e));
        }
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
