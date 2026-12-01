/* Parte 2 — parallax robusto para la sección "tour our practice".
   Mantiene el efecto del original (el fondo se mueve más despacio que el scroll)
   sin background-attachment: fixed, por lo que la imagen siempre se ve. */
(function () {
    'use strict';
    var el = document.querySelector('.visit-clinic');
    if (!el) return;

    function update() {
        var rect = el.getBoundingClientRect();
        var vh = window.innerHeight || document.documentElement.clientHeight;
        if (rect.bottom < -100 || rect.top > vh + 100) return;
        var progress = (vh - rect.top) / (vh + rect.height);
        progress = Math.max(0, Math.min(1, progress));
        el.style.backgroundPosition = '50% ' + (35 + progress * 30).toFixed(2) + '%';
    }

    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
})();
