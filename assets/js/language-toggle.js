/* Parte 2 — toggle inglés/español (módulo language-toggle) */
(function () {
    'use strict';

    var LANG_KEY = 'pretty-smile-lang';
    var translations = null;
    var currentLang = (localStorage.getItem(LANG_KEY) === 'es') ? 'es' : 'en';

    function buildFlat(lang) {
        var flat = {};
        function walk(obj, prefix) {
            Object.keys(obj).forEach(function (k) {
                if (!Object.prototype.hasOwnProperty.call(obj, k)) return;
                var v = obj[k];
                var path = prefix ? prefix + '.' + k : k;
                var isLangMap = v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length > 0 && Object.keys(v).every(function (lk) { return typeof v[lk] === 'string'; });
                if (isLangMap) {
                    flat[path] = (v && v[lang]) ? v[lang] : v.en;
                } else if (v && typeof v === 'object') {
                    walk(v, path);
                } else {
                    flat[path] = v;
                }
            });
        }
        walk(translations, '');
        return flat;
    }

    function apply() {
        if (!translations) return;
        var flat = buildFlat(currentLang);
        var els = document.querySelectorAll('[data-i18n]');
        for (var i = 0; i < els.length; i++) {
            var el = els[i];
            var key = el.getAttribute('data-i18n');
            var text = flat[key];
            if (text == null) continue;
            if (text.indexOf('{year}') !== -1) {
                el.textContent = text.replace('{year}', String(new Date().getFullYear()));
                continue;
            }
            el.textContent = text;
        }
        if (document.documentElement.lang !== currentLang) {
            document.documentElement.lang = currentLang;
        }
    }

    function setLang(lang) {
        currentLang = (lang === 'es') ? 'es' : 'en';
        try { localStorage.setItem(LANG_KEY, currentLang); } catch (e) { /* noop */ }
        apply();
        return currentLang;
    }

    function updateButton() {
        var btn = document.getElementById('langToggle');
        if (!btn) return;
        btn.textContent = currentLang === 'en' ? 'ES' : 'EN';
        btn.setAttribute('aria-label', currentLang === 'en'
            ? 'Switch language to Spanish'
            : 'Switch language to English');
        btn.setAttribute('title', currentLang === 'en' ? 'Switch language' : 'Cambiar idioma');
    }

    function init() {
        var btn = document.getElementById('langToggle');
        if (btn) {
            btn.addEventListener('click', function () {
                setLang(currentLang === 'en' ? 'es' : 'en');
                updateButton();
            });
        }
        updateButton();
        fetch('data/translations.json')
            .then(function (r) { return r.ok ? r.json() : Promise.reject(new Error('translations')); })
            .then(function (data) { translations = data; apply(); })
            .catch(function () { apply(); });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
