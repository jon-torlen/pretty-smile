/* Parte 2 — formulario de contacto / citas (módulo contact-form) */
(function () {
    'use strict';

    // Configuración: cuando exista backend, poner la URL en endpoint o en data-endpoint del form.
    // El servicio se puede preseleccionar con ?service=dental_implants o con data-service en el form.
    var CONFIG = {
        endpoint: '',
        storageKey: 'pretty-smile-leads',
        serviceParam: 'service'
    };
    window.PRETTY_SMILE_FORM_CONFIG = CONFIG;

    function message(form, ok, text) {
        var box = form.querySelector('#msgSubmit');
        if (!box) return;
        box.className = ok ? 'h3 text-success form-feedback' : 'h3 text-danger form-feedback';
        box.textContent = text;
    }

    function handleSubmit(form, event) {
        event.preventDefault();
        event.stopImmediatePropagation(); // evita el AJAX PHP original de function.js

        if (!form.checkValidity()) {
            form.reportValidity();
            message(form, false, 'Please complete the required fields.');
            return;
        }

        // Validación de teléfono: 7 a 15 dígitos.
        var phoneValid = true;
        var phoneInputs = form.querySelectorAll('input[name="phone"]');
        for (var i = 0; i < phoneInputs.length; i++) {
            var phone = phoneInputs[i];
            var value = (phone.value || '').trim();
            var digits = value.replace(/\D/g, '').length;
            if (value && (digits < 7 || digits > 15)) {
                phone.setCustomValidity('Por favor introduce un número de teléfono válido (7 a 15 dígitos).');
                phoneValid = false;
            } else {
                phone.setCustomValidity('');
            }
        }
        if (!phoneValid) {
            form.reportValidity();
            message(form, false, 'Phone number looks invalid.');
            return;
        }

        var data = {};
        new FormData(form).forEach(function (value, key) { data[key] = value; });
        if (!data.service && data.services) data.service = data.services;
        if (!data.service && form.dataset.service) data.service = form.dataset.service;
        delete data.services;
        data.receivedAt = new Date().toISOString();
        data.source = location.pathname;

        var leads = [];
        try { leads = JSON.parse(localStorage.getItem(CONFIG.storageKey) || '[]'); } catch (e) { leads = []; }
        leads.push(data);
        try { localStorage.setItem(CONFIG.storageKey, JSON.stringify(leads)); } catch (e) { /* modo privado */ }

        message(form, true, 'Thank you — your request has been saved. We will be in touch shortly.');
        form.reset();

        var endpoint = form.dataset.endpoint || CONFIG.endpoint;
        if (endpoint) {
            fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            }).catch(function () {
                message(form, false, 'Saved locally, but we could not reach the server yet.');
            });
        }
    }

    ['#contactForm', '#appointmentForm'].forEach(function (selector) {
        var form = document.querySelector(selector);
        if (form) form.addEventListener('submit', function (event) { handleSubmit(form, event); }, true);
    });

    var params = new URLSearchParams(location.search);
    var service = params.get(CONFIG.serviceParam);
    if (service) {
        var select = document.querySelector('#service') || document.querySelector('#services');
        if (select) select.value = service;
    }
})();
