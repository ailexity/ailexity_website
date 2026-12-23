/* Ailexity enterprise look: hero slider, arrow rails, hover previews, client
 * stories, folded blog and press lists, and the back-to-top button. Tabs, steppers and counters live in
 * flow-interactions.js. With prefers-reduced-motion nothing moves by itself.
 */
(function () {
    'use strict';

    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    function all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

    /* ---------- Hero slider ---------- */
    function initHero(hero) {
        var slides = all('.ax-slide', hero);
        var dashes = all('.ax-hero-dashes button', hero);
        var toggle = hero.querySelector('[data-hero-toggle]');
        var ms = parseInt(hero.getAttribute('data-ms'), 10) || 6500;
        var index = 0, timer = null;
        var stopped = reduce;       // the visitor pressed pause (or prefers no motion)
        var held = false;           // pointer or focus is on the slider
        var visible = true;

        hero.style.setProperty('--ax-hero-ms', ms + 'ms');

        function run() {
            clearTimeout(timer);
            hero.classList.remove('is-playing');
            if (stopped || held || !visible || document.hidden) { return; }
            void hero.offsetWidth;  // restarts the progress dash
            hero.classList.add('is-playing');
            timer = setTimeout(function () { show(index + 1); }, ms);
        }

        function show(i) {
            index = (i + slides.length) % slides.length;
            slides.forEach(function (s, k) {
                var on = k === index;
                s.classList.toggle('is-on', on);
                s.inert = !on;
                if (on) { s.removeAttribute('aria-hidden'); } else { s.setAttribute('aria-hidden', 'true'); }
            });
            dashes.forEach(function (d, k) { d.setAttribute('aria-current', k === index ? 'true' : 'false'); });
            run();
        }

        function paint() {
            toggle.setAttribute('aria-label', stopped ? 'Play slides' : 'Pause slides');
            toggle.querySelector('i').className = stopped ? 'ti-control-play' : 'ti-control-pause';
        }

        dashes.forEach(function (d, k) { d.addEventListener('click', function () { show(k); }); });
        all('[data-hero-step]', hero).forEach(function (b) {
            b.addEventListener('click', function () { show(index + parseInt(b.getAttribute('data-hero-step'), 10)); });
        });
        toggle.addEventListener('click', function () { stopped = !stopped; held = false; paint(); run(); });

        hero.addEventListener('keydown', function (e) {
            if (e.key === 'ArrowRight') { show(index + 1); }
            else if (e.key === 'ArrowLeft') { show(index - 1); }
        });

        // reading a slide holds it; the text block is the target so the controls do not freeze it
        all('.ax-slide-text > *', hero).forEach(function (el) {
            if (canHover) {
                el.addEventListener('mouseenter', function () { held = true; run(); });
                el.addEventListener('mouseleave', function () { held = false; run(); });
            }
            el.addEventListener('focusin', function () { held = true; run(); });
            el.addEventListener('focusout', function () { held = false; run(); });
        });

        var x0 = null, y0 = 0;
        hero.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
        hero.addEventListener('touchend', function (e) {
            if (x0 === null) { return; }
            var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
            x0 = null;
            if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) { show(index + (dx < 0 ? 1 : -1)); }
        }, { passive: true });

        document.addEventListener('visibilitychange', run);
        new IntersectionObserver(function (en) { visible = en[0].isIntersecting; run(); }, { threshold: 0.25 }).observe(hero);

        paint();
        show(0);
    }

    /* ---------- Rails with arrow buttons ---------- */
    function initRail(box) {
        var rail = document.getElementById(box.getAttribute('data-ax-arrows'));
        var btns = all('button', box);
        if (!rail || btns.length !== 2) { return; }
        function step() {
            var gap = parseFloat(getComputedStyle(rail).columnGap) || 0;
            return rail.firstElementChild.getBoundingClientRect().width + gap;
        }
        function update() {
            var max = rail.scrollWidth - rail.clientWidth;
            box.hidden = max < 4;
            btns[0].disabled = rail.scrollLeft < 4;
            btns[1].disabled = rail.scrollLeft > max - 4;
        }
        btns.forEach(function (b, k) {
            b.addEventListener('click', function () {
                rail.scrollBy({ left: (k ? 1 : -1) * step(), behavior: reduce ? 'auto' : 'smooth' });
            });
        });
        rail.addEventListener('scroll', update, { passive: true });
        window.addEventListener('resize', update);
        update();
    }

    /* ---------- Pointing at a capability previews it ---------- */
    function initHoverTabs(list) {
        if (!canHover) { return; }
        all('[role="tab"]', list).forEach(function (tab) {
            var wait = null;
            tab.addEventListener('mouseenter', function () {
                wait = setTimeout(function () { if (!tab.classList.contains('is-active')) { tab.click(); } }, 90);
            });
            tab.addEventListener('mouseleave', function () { clearTimeout(wait); });
        });
    }

    /* ---------- On phones the capability list is a strip: keep the active one in sight ---------- */
    function initStrip(list) {
        var tabs = all('[role="tab"]', list), first = true;
        new MutationObserver(function () {
            var on = list.querySelector('.is-active');
            if (!on || list.scrollWidth <= list.clientWidth + 4) { return; }
            if (first && on === tabs[0]) { return; }
            first = false;
            list.scrollTo({ left: on.offsetLeft - 20, behavior: reduce ? 'auto' : 'smooth' });
        }).observe(list, { subtree: true, attributes: true, attributeFilter: ['aria-selected'] });
    }

    /* ---------- "What do you need?" opens the message form with the subject filled in ---------- */
    function initPick(b) {
        b.addEventListener('click', function () {
            if (typeof window.openContactModal !== 'function') { return; }
            window.openContactModal();
            var form = document.getElementById('contactModalForm');
            var subject = form && form.querySelector('[name="subject"]');
            var name = form && form.querySelector('[name="name"]');
            if (subject) { subject.value = b.getAttribute('data-ax-pick'); }
            if (name) { setTimeout(function () { name.focus(); }, 260); }
        });
    }

    /* ---------- Client stories: one card open at a time ---------- */
    function initStories(box) {
        var cards = all('.ax-story', box);
        function open(card) {
            cards.forEach(function (c) {
                var on = c === card;
                c.classList.toggle('is-open', on);
                c.setAttribute('aria-expanded', on ? 'true' : 'false');
            });
        }
        cards.forEach(function (c) {
            c.addEventListener('click', function () { open(c); });
            c.addEventListener('focus', function () { open(c); });
            if (canHover) { c.addEventListener('mouseenter', function () { open(c); }); }
        });
    }

    /* ---------- Blog: the newest articles first, the rest on request ---------- */
    function initMore(sect) {
        var FIRST = window.innerWidth < 768 ? 6 : 9;
        var cards = all('.blog-grid-card', sect).map(function (c) { return c.parentElement; });
        if (cards.length <= FIRST + 2) { return; }
        var rest = cards.slice(FIRST);
        rest.forEach(function (c) { c.hidden = true; });
        var wrap = document.createElement('div');
        wrap.className = 'ax-more';
        wrap.innerHTML = '<button type="button" class="ax-btn ax-btn--line">Show all ' + cards.length + ' articles <i class="ti-arrow-down" aria-hidden="true"></i></button>';
        cards[0].parentElement.insertAdjacentElement('afterend', wrap);
        wrap.firstElementChild.addEventListener('click', function () {
            rest.forEach(function (c, k) {
                c.hidden = false;
                if (!reduce) { c.style.setProperty('--ax-i', k % 9); c.classList.add('ax-pop'); }
            });
            wrap.remove();
            var first = rest[0].querySelector('.blog-grid-card');
            first.setAttribute('tabindex', '-1');
            first.focus({ preventScroll: true });
        });
    }

    /* ---------- Press: each release shows its opening, then opens in place ---------- */
    function initReleases(list) {
        function set(r, open) {
            r.classList.toggle('is-folded', !open);
            var b = r.querySelector('.ax-fold');
            b.setAttribute('aria-expanded', open ? 'true' : 'false');
            b.firstChild.nodeValue = open ? 'Close the release ' : 'Read the full release ';
        }
        list.forEach(function (r) {
            var lede = r.querySelector('.lede');
            if (!lede) { return; }
            var body = document.createElement('div');
            body.className = 'ax-fold-body';
            body.id = r.id + '-body';
            while (lede.nextSibling) { body.appendChild(lede.nextSibling); }
            r.appendChild(body);
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'ax-fold';
            b.setAttribute('aria-controls', body.id);
            b.appendChild(document.createTextNode(''));
            b.insertAdjacentHTML('beforeend', '<i class="ti-plus" aria-hidden="true"></i>');
            r.appendChild(b);
            b.addEventListener('click', function () {
                var open = r.classList.contains('is-folded');
                set(r, open);
                if (!open && r.getBoundingClientRect().top < 0) { r.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' }); }
            });
            set(r, false);
        });
        // a link to a release always lands on the open text
        function fromHash(hash) {
            var r = hash && hash.length > 1 && document.getElementById(decodeURIComponent(hash.slice(1)));
            if (r && list.indexOf(r) > -1) { set(r, true); return r; }
        }
        document.addEventListener('click', function (e) {
            var a = e.target.closest && e.target.closest('a[href^="#release-"]');
            if (a) { fromHash(a.getAttribute('href')); }
        }, true);
        window.addEventListener('hashchange', function () { fromHash(location.hash); });
        var start = fromHash(location.hash);
        if (start) { start.scrollIntoView(); }
        window.addEventListener('beforeprint', function () { list.forEach(function (r) { if (r.querySelector('.ax-fold')) { set(r, true); } }); });
    }

    /* ---------- Back to top ---------- */
    function initTop() {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'ax-top';
        b.setAttribute('aria-label', 'Back to top');
        b.innerHTML = '<i class="ti-arrow-up" aria-hidden="true"></i>';
        document.body.appendChild(b);
        function update() { b.classList.toggle('is-on', window.pageYOffset > window.innerHeight * 0.9); }
        b.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });
        window.addEventListener('scroll', update, { passive: true });
        update();
    }

    all('.ax-hero').forEach(initHero);
    all('[data-ax-arrows]').forEach(initRail);
    all('[data-ax-hover]').forEach(initHoverTabs);
    all('.ax-caps-list').forEach(initStrip);
    all('[data-ax-pick]').forEach(initPick);
    all('.ax-stories').forEach(initStories);
    all('.blog-sect').forEach(initMore);
    initReleases(all('.release'));
    initTop();
})();
