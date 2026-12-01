/* Parte 2 — año automático en el copyright del footer (módulo script-js-current-year) */
(function () {
    'use strict';
    var el = document.getElementById('footer-year');
    if (el) el.textContent = String(new Date().getFullYear());
})();
