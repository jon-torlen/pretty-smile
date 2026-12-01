/* Parte 2 — volver arriba (módulo back-to-top) */
(function () {
    'use strict';
    var top = document.querySelector('.back-to-top');
    if (!top) return;
    document.addEventListener('click', function (event) {
        if (event.target.closest && event.target.closest('.back-to-top')) {
            if (window.lenis && typeof window.lenis.scrollTo === 'function') window.lenis.scrollTo(0);
            else window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    });
    function update() { top.classList.toggle('is-visible', window.scrollY > 400); }
    window.addEventListener('scroll', update, { passive: true });
    update();
})();
