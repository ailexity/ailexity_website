/* Ailexity homepage/About interactions.
 * - [data-fl-tabs]: tabsets and steppers. Optional data-auto="<ms>" advances
 *   automatically while in view; hover/focus pauses it, a click hands control
 *   to the visitor. Arrow keys, Home and End work on the tab list.
 * - [data-count]: numbers that count up once they scroll into view.
 * Respects prefers-reduced-motion (no auto-advance, no counting).
 */
(function () {
    'use strict';

    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var fine = window.matchMedia && window.matchMedia('(pointer: fine)').matches;

    function ready(fn) {
        if (document.readyState !== 'loading') { fn(); }
        else { document.addEventListener('DOMContentLoaded', fn); }
    }

    function toArray(list) { return Array.prototype.slice.call(list); }

    /* ---------- Tabsets and steppers ---------- */
    function initTabset(root) {
        var tabs = toArray(root.querySelectorAll('[role="tab"]'));
        var panels = toArray(root.querySelectorAll('[role="tabpanel"]'));
        if (!tabs.length || tabs.length !== panels.length) { return; }

        var interval = parseInt(root.getAttribute('data-auto'), 10) || 0;
        var auto = interval > 0 && !reduce;
        var index = 0;
        var manual = false;
        var timer = null;
        var remaining = interval;
        var startedAt = 0;
        var inView = false;

        if (auto) {
            root.style.setProperty('--fl-dur', interval + 'ms');
            root.classList.add('is-auto');
        }

        function select(i, focus) {
            index = i;
            tabs.forEach(function (t, k) {
                var on = k === i;
                t.classList.toggle('is-active', on);
                t.setAttribute('aria-selected', on ? 'true' : 'false');
                t.setAttribute('tabindex', on ? '0' : '-1');
            });
            panels.forEach(function (p, k) {
                var on = k === i;
                p.classList.toggle('is-active', on);
                p.hidden = !on;
            });
            if (focus) { tabs[i].focus(); }
            if (auto && !manual) { startCycle(); }
        }

        function schedule(ms) {
            clearTimeout(timer);
            remaining = ms;
            startedAt = Date.now();
            timer = setTimeout(function () {
                select((index + 1) % tabs.length);
            }, ms);
        }

        // restart the progress bar and the timer for the active tab
        function startCycle() {
            if (!auto || manual || !inView) { return; }
            root.classList.remove('is-paused');
            root.classList.remove('is-cycling');
            void root.offsetWidth; // restart the CSS progress animation
            root.classList.add('is-cycling');
            schedule(interval);
        }

        function pause() {
            if (!auto || manual || root.classList.contains('is-paused')) { return; }
            if (!root.classList.contains('is-cycling')) { return; }
            remaining = Math.max(0, remaining - (Date.now() - startedAt));
            clearTimeout(timer);
            root.classList.add('is-paused');
        }

        function resume() {
            if (!auto || manual || !root.classList.contains('is-paused')) { return; }
            root.classList.remove('is-paused');
            schedule(remaining || interval);
        }

        // a click or key press hands control to the visitor
        function goManual(i, focus) {
            if (auto && !manual) {
                manual = true;
                clearTimeout(timer);
                root.classList.remove('is-cycling', 'is-paused');
                root.classList.add('is-manual');
            }
            select(i, focus);
        }

        tabs.forEach(function (t, k) {
            t.addEventListener('click', function () { goManual(k, false); });
        });

        root.addEventListener('keydown', function (e) {
            var at = tabs.indexOf(document.activeElement);
            if (at === -1) { return; }
            var next = null;
            if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { next = (at + 1) % tabs.length; }
            else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { next = (at - 1 + tabs.length) % tabs.length; }
            else if (e.key === 'Home') { next = 0; }
            else if (e.key === 'End') { next = tabs.length - 1; }
            if (next === null) { return; }
            e.preventDefault();
            goManual(next, true);
        });

        if (auto && fine) {
            root.addEventListener('mouseenter', pause);
            root.addEventListener('mouseleave', resume);
        }
        if (auto) {
            root.addEventListener('focusin', pause);
            root.addEventListener('focusout', resume);
        }

        select(0, false);

        // only cycle while the tabset is on screen
        if (auto && 'IntersectionObserver' in window) {
            var io = new IntersectionObserver(function (entries) {
                entries.forEach(function (en) {
                    inView = en.isIntersecting;
                    if (inView) {
                        startCycle();
                    } else {
                        clearTimeout(timer);
                        root.classList.remove('is-cycling', 'is-paused');
                    }
                });
            }, { threshold: 0.35 });
            io.observe(root);
        } else if (auto) {
            inView = true;
            startCycle();
        }
    }

    /* ---------- Count-up numbers ---------- */
    function countUp(el) {
        var target = parseFloat(el.getAttribute('data-count'));
        var from = parseFloat(el.getAttribute('data-from')) || 0;
        var prefix = el.getAttribute('data-prefix') || '';
        var suffix = el.getAttribute('data-suffix') || '';
        if (isNaN(target)) { return; }
        var duration = 1400;
        var t0 = null;

        function frame(ts) {
            if (t0 === null) { t0 = ts; }
            var p = Math.min(1, (ts - t0) / duration);
            var eased = 1 - Math.pow(1 - p, 3);
            el.textContent = prefix + Math.round(from + (target - from) * eased) + suffix;
            if (p < 1) { window.requestAnimationFrame(frame); }
        }
        window.requestAnimationFrame(frame);
    }

    function initCounters() {
        var els = toArray(document.querySelectorAll('[data-count]'));
        if (!els.length || reduce || !('IntersectionObserver' in window)) { return; }
        els.forEach(function (el) {
            var from = parseFloat(el.getAttribute('data-from')) || 0;
            var prefix = el.getAttribute('data-prefix') || '';
            var suffix = el.getAttribute('data-suffix') || '';
            el.textContent = prefix + from + suffix; // start from the beginning
        });
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (en.isIntersecting) {
                    countUp(en.target);
                    io.unobserve(en.target);
                }
            });
        }, { threshold: 0.6 });
        els.forEach(function (el) { io.observe(el); });
    }

    ready(function () {
        toArray(document.querySelectorAll('[data-fl-tabs]')).forEach(initTabset);
        initCounters();
    });
})();
