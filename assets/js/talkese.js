/* Talkese: mobile menu and Web3Forms submission with inline status. */
(function () {
  var burger = document.querySelector('.burger'), mnav = document.getElementById('mnav');
  if (burger && mnav) {
    burger.addEventListener('click', function () {
      var open = burger.getAttribute('aria-expanded') === 'true';
      burger.setAttribute('aria-expanded', String(!open));
      mnav.hidden = open;
    });
    mnav.addEventListener('click', function (ev) { if (ev.target.closest('a')) { mnav.hidden = true; burger.setAttribute('aria-expanded', 'false'); } });
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && !mnav.hidden) { mnav.hidden = true; burger.setAttribute('aria-expanded', 'false'); burger.focus(); } });
  }

  document.querySelectorAll('form[data-form]').forEach(function (form) {
    var note = form.querySelector('.note');
    form.noValidate = true;
    function say(el, text) {
      var id = el.id + '-err', err = document.getElementById(id);
      var box = el.closest('.f,.tick') || el.parentNode;
      if (text) {
        if (!err) { err = document.createElement('span'); err.id = id; err.className = 'err'; box.appendChild(err); }
        err.textContent = text; el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', id);
      } else if (err) { err.remove(); el.removeAttribute('aria-invalid'); el.removeAttribute('aria-describedby'); }
    }
    function check(el) {
      var v = el.validity;
      say(el, v.valid ? '' : v.valueMissing ? (el.dataset.need || el.validationMessage) : v.typeMismatch ? form.dataset.badEmail : el.validationMessage);
      return v.valid;
    }
    form.addEventListener('input', function (ev) { if (ev.target.hasAttribute('aria-invalid')) check(ev.target); });
    form.addEventListener('change', function (ev) { if (ev.target.hasAttribute('aria-invalid')) check(ev.target); });
    form.addEventListener('submit', async function (ev) {
      ev.preventDefault();
      note.textContent = ''; note.className = 'note full';
      var bad = Array.prototype.filter.call(form.elements, function (el) { return el.willValidate && !check(el); });
      if (bad.length) { bad[0].focus(); return; }
      if (form.elements.botcheck && form.elements.botcheck.checked) return;
      var btn = form.querySelector('[type=submit]'), label = btn.textContent;
      btn.disabled = true; btn.textContent = form.dataset.sending;
      try {
        var data = {};
        new FormData(form).forEach(function (value, key) {
          if (key === 'botcheck') return;
          if (key in data) { data[key] = [].concat(data[key], value); } else { data[key] = value; }
        });
        if (Array.isArray(data.languages)) data.languages = data.languages.join(', ');
        data.page_language = document.documentElement.lang;
        var r = await fetch(form.action, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });
        var j = await r.json().catch(function () { return {}; });
        if (!r.ok || j.success === false) throw new Error(String(r.status));
        note.textContent = form.dataset.done; note.className = 'note full ok'; form.reset();
      } catch (err) {
        note.textContent = form.dataset.fail; note.className = 'note full bad';
      }
      btn.disabled = false; btn.textContent = label;
    });
  });
})();
