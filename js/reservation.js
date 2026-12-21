/**
 * reservation.js
 * ─────────────────────────────────────────────────────────────
 * Handles:
 *   • Reservation form validation (live on blur + on submit)
 *   • Honest confirmation message (no fake booking backend)
 *   • Newsletter subscription (client-side only)
 *   • Copyright year auto-update
 *   • Keyboard-navigation CSS class helper
 * ─────────────────────────────────────────────────────────────
 */

'use strict';

(function () {

  /* ============================================================
     HELPERS
  ============================================================ */
  function getEl (id) { return document.getElementById(id); }

  function validateEmail (email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function validatePhone (phone) {
    // Allow digits, spaces, +, -, (, ) — 6 to 20 characters
    return /^[\d\s\+\-\(\)]{6,20}$/.test(phone.trim());
  }

  /* ============================================================
     COPYRIGHT YEAR
  ============================================================ */
  var yearEl = getEl('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ============================================================
     DATE MINIMUM — today
  ============================================================ */
  var resDateEl = getEl('resDate');
  if (resDateEl) {
    resDateEl.setAttribute('min', new Date().toISOString().split('T')[0]);
  }

  /* ============================================================
     RESERVATION FORM
  ============================================================ */
  var form = getEl('reservationForm');
  if (!form) return;

  /* ── Clear all error states ─────────────────────────────── */
  function clearErrors () {
    form.querySelectorAll('.form-input, .form-select, .form-textarea')
      .forEach(function (el) { el.classList.remove('invalid'); });
    form.querySelectorAll('.field-error')
      .forEach(function (el) { el.style.display = 'none'; });
  }

  /* ── Show a single field error ──────────────────────────── */
  function showError (fieldId, msg) {
    var field = getEl(fieldId);
    var error = getEl(fieldId + '-error');
    if (field) field.classList.add('invalid');
    if (error) {
      if (msg) error.textContent = msg;
      error.style.display = 'block';
    }
  }

  /* ── Full form validation — returns true if valid ───────── */
  function validateForm () {
    clearErrors();
    var valid = true;

    var name  = getEl('guestName').value.trim();
    var email = getEl('guestEmail').value.trim();
    var phone = getEl('guestPhone').value.trim();
    var count = getEl('guestCount').value;
    var date  = getEl('resDate').value;
    var time  = getEl('resTime').value;

    if (!name) {
      showError('guestName', 'Please enter your full name.');
      valid = false;
    }

    if (!email || !validateEmail(email)) {
      showError('guestEmail', 'Please enter a valid email address.');
      valid = false;
    }

    if (!phone || !validatePhone(phone)) {
      showError('guestPhone', 'Please enter a valid phone number.');
      valid = false;
    }

    if (!count) {
      showError('guestCount', 'Please select the number of guests.');
      valid = false;
    }

    if (!date) {
      showError('resDate', 'Please select a date.');
      valid = false;
    } else {
      var chosen = new Date(date);
      var now    = new Date(); now.setHours(0, 0, 0, 0);
      if (chosen < now) {
        showError('resDate', 'Please choose a date in the future.');
        valid = false;
      }
    }

    if (!time) {
      showError('resTime', 'Please select a preferred time.');
      valid = false;
    }

    return valid;
  }

  /* ── Show form-level message (success / error) ──────────── */
  function showFormMessage (type, msg) {
    var el = getEl('formMessage');
    if (!el) return;
    el.className  = 'form-message ' + type;
    el.textContent = msg;
    el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  /* ── Form submit ────────────────────────────────────────── */
  form.addEventListener('submit', function (e) {
    e.preventDefault();

    if (!validateForm()) return;

    var btn     = getEl('submitBtn');
    var btnText = btn.querySelector('span');

    btn.disabled    = true;
    btnText.textContent = 'Sending\u2026';

    /*
     * Send the request directly to KCC through Formspree.
     */
    var payload = {
      name:        getEl('guestName').value.trim(),
      email:       getEl('guestEmail').value.trim(),
      phone:       getEl('guestPhone').value.trim(),
      guests:      getEl('guestCount').value,
      date:        getEl('resDate').value,
      time:        getEl('resTime').value,
      requests:    getEl('specialRequests').value.trim() || 'None',
      submittedAt: new Date().toISOString()
    };

    fetch('https://formspree.io/f/meakrkzg', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        _subject: 'New KCC Reservation Request — ' + payload.name,
        _replyto: payload.email,
        name: payload.name,
        email: payload.email,
        phone: payload.phone,
        guests: payload.guests,
        date: payload.date,
        time: payload.time + ' GMT',
        special_requests: payload.requests
      })
    })
      .then(function (response) {
        if (!response.ok) throw new Error('Reservation email failed');
        return response.json();
      })
      .then(function () {
        btn.disabled        = false;
        btnText.textContent = 'Book Your Table';

        var guestLabel = payload.guests === '1' ? '1 guest' : payload.guests + ' guests';
        var dateLabel  = new Date(payload.date + 'T12:00').toLocaleDateString('en-GB', {
          weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
        });

        showFormMessage(
          'success',
          'Thank you, ' + payload.name + '. Your reservation request for ' + guestLabel +
          ' on ' + dateLabel + ' at ' + payload.time + ' GMT has been sent to KCC. ' +
          'For immediate assistance please call +233\u00a0054\u00a0987\u00a05117.'
        );

        form.reset();
      })
      .catch(function (error) {
        btn.disabled        = false;
        btnText.textContent = 'Book Your Table';
        console.error('[KCC] Reservation delivery failed:', error);
        showFormMessage(
          'error',
          'We could not send your reservation request. Please call +233 054 987 5117 or try again.'
        );
      });
  });

  /* ── Live validation on blur (per field) ────────────────── */
  ['guestName', 'guestEmail', 'guestPhone', 'guestCount', 'resDate', 'resTime']
    .forEach(function (id) {
      var el = getEl(id);
      if (!el) return;

      el.addEventListener('blur', function () {
        // Reset this field's error first
        el.classList.remove('invalid');
        var errEl = getEl(id + '-error');
        if (errEl) errEl.style.display = 'none';

        // Then re-validate just this field
        switch (id) {
          case 'guestName':
            if (!el.value.trim()) showError(id, 'Please enter your full name.');
            break;
          case 'guestEmail':
            if (el.value.trim() && !validateEmail(el.value.trim()))
              showError(id, 'Please enter a valid email address.');
            break;
          case 'guestPhone':
            if (el.value.trim() && !validatePhone(el.value.trim()))
              showError(id, 'Please enter a valid phone number.');
            break;
          case 'guestCount':
            if (!el.value) showError(id);
            break;
          case 'resDate':
            if (!el.value) showError(id);
            break;
          case 'resTime':
            if (!el.value) showError(id);
            break;
        }
      });
    });

  /* ============================================================
     NEWSLETTER
  ============================================================ */
  window.subscribeNewsletter = function () {
    var emailEl = getEl('newsletterEmail');
    var msgEl   = getEl('newsletterMsg');
    if (!emailEl || !msgEl) return;

    var val = emailEl.value.trim();

    if (!validateEmail(val)) {
      emailEl.style.borderColor = 'rgba(255,100,80,0.5)';
      return;
    }

    // Reset border and clear the input
    emailEl.style.borderColor = '';
    emailEl.value = '';
    msgEl.style.display = 'block';

    // Log for backend integration
    console.info('[KCC] Newsletter subscription:', { email: val, at: new Date().toISOString() });
  };

  // Allow pressing Enter in the newsletter input
  var nlInput = getEl('newsletterEmail');
  if (nlInput) {
    nlInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') window.subscribeNewsletter();
    });
  }

  /* ============================================================
     KEYBOARD NAVIGATION HELPER
     Adds a CSS class so focus rings can be shown only for
     keyboard users, not mouse users.
  ============================================================ */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Tab') document.body.classList.add('keyboard-nav');
  });
  document.addEventListener('mousedown', function () {
    document.body.classList.remove('keyboard-nav');
  });

})();

