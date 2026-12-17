/* Форма заказа: телефон или Telegram, имя, идея. Отправка в Cloudflare Worker, защита от повторов. */
(function () {
  var C = window.IZVILINY_CONFIG || {}, O = C.order || {}, E = IZ.esc;
  var form = document.getElementById('order'), statusEl = document.getElementById('status'), send = document.getElementById('send');
  var cooldown = (O.cooldownSec || 60) * 1000;
  var submitting = false, orderId = null;

  function $(id) { return document.getElementById(id); }
  function setErr(id, msg) {
    var el = form.querySelector('.err[data-for="' + id + '"]'), inp = $(id);
    if (el) el.textContent = msg || '';
    if (inp) { inp.classList.toggle('bad', !!msg); inp.setAttribute('aria-invalid', msg ? 'true' : 'false'); }
  }
  function say(kind, html) { statusEl.innerHTML = html ? '<div class="msg ' + kind + '">' + html + '</div>' : ''; }

  /* скидка, полученная в игре */
  function promo() {
    try {
      var d = JSON.parse(localStorage.getItem('izviliny-discount') || 'null');
      if (d && d.percent) return d;
    } catch (e) {}
    return null;
  }
  var pr = promo();
  if (pr) {
    var note = $('promo-note');
    note.hidden = false;
    note.innerHTML = 'Ура! У вас скидка <b>' + E(pr.percent) + '%</b> за игру. Код <b>' + E(pr.code) + '</b> добавится в заявку.';
  }

  /* предзаполнение из каталога и галереи */
  var q = new URLSearchParams(location.search);
  var pid = q.get('product'), like = q.get('like');
  if (like) $('f-idea').value = 'Хочу что-то похожее на: ' + like.slice(0, 90) + '\n';
  if (pid && window.IZ_PRODUCTS) {
    var p = window.IZ_PRODUCTS.products.filter(function (x) { return x.id === pid; })[0];
    if (p) $('f-idea').value = 'Хочу заказать: ' + p.name + '\n';
  }

  /* проверка полей */
  function validContact(v) {
    v = v.trim();
    if (/^@[A-Za-z0-9_]{4,32}$/.test(v)) return true;
    if (/(^|\/\/)(www\.)?(t\.me|telegram\.me)\/[A-Za-z0-9_]{4,32}/i.test(v)) return true;
    var digits = v.replace(/\D/g, '');
    return /^[+\d][\d\s\-().]{8,}$/.test(v) && digits.length >= 10 && digits.length <= 15;
  }
  function validate() {
    var ok = true;
    function need(id, test, msg) { var v = $(id).value.trim(); var bad = !test(v); setErr(id, bad ? msg : ''); if (bad) ok = false; }
    need('f-contact', validContact, 'Укажите телефон или Telegram, например @имя');
    need('f-name', function (v) { return v.length >= 2; }, 'Как к вам обращаться?');
    need('f-idea', function (v) { return v.length >= 10; }, 'Расскажите об идее хотя бы в паре слов');
    if (!ok) { var first = form.querySelector('.bad'); if (first) first.focus(); }
    return ok;
  }
  form.addEventListener('input', function (e) { if (e.target.id && e.target.classList.contains('bad')) setErr(e.target.id, ''); });

  function newId() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'o' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  }
  function lastTs() { try { return parseInt(localStorage.getItem('iz-last-order') || '0', 10) || 0; } catch (e) { return 0; } }
  function setTs() { try { localStorage.setItem('iz-last-order', String(Date.now())); } catch (e) {} }

  function promoText() { return pr ? 'Скидка ' + pr.percent + '% (игра, код ' + pr.code + ')' : ''; }
  function plainText() {
    var v = function (id) { return $(id).value.trim(); };
    var t = 'Здравствуйте! Хочу сделать заказ в Извилинах.\nИмя: ' + v('f-name') + '\nСвязь: ' + v('f-contact') + '\nИдея: ' + v('f-idea');
    if (pr) t += '\n' + promoText();
    return t;
  }

  function showDone() {
    form.hidden = true; $('done').hidden = false;
    if (window.IZ_SOUND) window.IZ_SOUND('win');
    $('done').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  $('again').addEventListener('click', function () { form.reset(); orderId = null; say('', ''); $('done').hidden = true; form.hidden = false; $('f-contact').focus(); });

  function fallback() {
    var t = plainText(), tg = (C.contacts && C.contacts.telegram) || '';
    say('info', '<b>Приём заказов на сайте ещё не подключён.</b> Скопируйте заявку и отправьте её нам в Telegram.' +
      '<div style="white-space:pre-wrap;margin:.8rem 0;background:#fff;border:2px dashed var(--violet);border-radius:16px;padding:.8rem;font-weight:600;overflow-wrap:anywhere">' + E(t) + '</div>' +
      '<div class="row"><button class="btn btn-pink btn-sm" type="button" id="cp" style="width:auto">Скопировать</button>' +
      (tg ? '<a class="btn btn-lemon btn-sm" href="' + E(tg) + '" target="_blank" rel="noopener" style="width:auto">Открыть Telegram</a>' : '') + '</div><span id="cpok"></span>');
    var cp = $('cp'); if (cp) cp.addEventListener('click', function () {
      function ok() { $('cpok').textContent = ' Скопировано'; }
      function manual() { $('cpok').textContent = ' Выделите текст и скопируйте вручную'; }
      try { navigator.clipboard.writeText(t).then(ok, manual); } catch (e) { manual(); }
    });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (submitting) return;
    say('', '');
    if (!validate()) return;
    if (form.elements.website && form.elements.website.value) { showDone(); return; } /* бот */
    if (!O.endpoint) { fallback(); return; }
    var wait = cooldown - (Date.now() - lastTs());
    if (wait > 0 && orderId === null) { say('err', 'Заказ уже отправлен. Следующий можно оформить через ' + Math.ceil(wait / 1000) + ' с.'); return; }

    submitting = true; send.disabled = true; send.textContent = 'Отправляем...';
    if (!orderId) orderId = newId();
    var fd = new FormData();
    fd.append('id', orderId);
    ['name', 'contact', 'idea'].forEach(function (k) { fd.append(k, form.elements[k].value.trim()); });
    if (pr) fd.append('promo', promoText());
    fd.append('website', '');
    fd.append('page', location.href.split('?')[0]);

    var ctl = new AbortController(), timer = setTimeout(function () { ctl.abort(); }, 30000);
    fetch(O.endpoint, { method: 'POST', body: fd, signal: ctl.signal })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok && j.ok, status: r.status, j: j }; }); })
      .then(function (r) {
        if (!r.ok) throw new Error((r.j && r.j.error) || ('HTTP ' + r.status));
        setTs(); orderId = null; form.reset(); showDone();
      })
      .catch(function (err) {
        var msg = err && err.name === 'AbortError' ? 'Сервер долго не отвечает.' : 'Не получилось отправить заказ.';
        var tg = C.contacts && C.contacts.telegram;
        say('err', msg + ' Проверьте интернет и нажмите кнопку ещё раз, повторная отправка не создаст дубль.' + (tg ? ' Или напишите нам в <a href="' + E(tg) + '" target="_blank" rel="noopener">Telegram</a>.' : ''));
      })
      .then(function () { clearTimeout(timer); submitting = false; send.disabled = false; send.textContent = 'Отправить заказ'; });
  });
})();
