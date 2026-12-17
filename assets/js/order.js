/* Форма заказа: проверка полей, сжатие фото, отправка в Cloudflare Worker, защита от повторов */
(function () {
  var C = window.IZVILINY_CONFIG || {}, O = C.order || {}, E = IZ.esc;
  var form = document.getElementById('order'), statusEl = document.getElementById('status'), send = document.getElementById('send');
  var fileIn = document.getElementById('f-file'), prev = document.getElementById('preview'), dropText = document.getElementById('drop-text'), rm = document.getElementById('rm-file');
  var maxMB = O.maxFileMB || 5, cooldown = (O.cooldownSec || 60) * 1000;
  var submitting = false, orderId = null, photoBlob = null;

  function $(id) { return document.getElementById(id); }
  function setErr(id, msg) {
    var el = form.querySelector('.err[data-for="' + id + '"]'), inp = $(id);
    if (el) el.textContent = msg || '';
    if (inp) { inp.classList.toggle('bad', !!msg); inp.setAttribute('aria-invalid', msg ? 'true' : 'false'); }
  }
  function say(kind, html) { statusEl.innerHTML = html ? '<div class="msg ' + kind + '">' + html + '</div>' : ''; }

  /* подсказки и предзаполнение из ссылок каталога и галереи */
  var q = new URLSearchParams(location.search);
  IZ.loadJSON('data/products.json').then(function (d) {
    $('what-list').innerHTML = d.categories.map(function (c) { return '<option value="' + E(c.name) + '">'; }).join('') +
      d.products.map(function (p) { return '<option value="' + E(p.name) + '">'; }).join('');
    var pid = q.get('product');
    if (pid) { var p = d.products.filter(function (x) { return x.id === pid; })[0]; if (p && !$('f-what').value) $('f-what').value = p.name; }
  }).catch(function () {});
  if (q.get('like')) $('f-what').value = 'Хочу что-то похожее на: ' + q.get('like').slice(0, 90);
  var today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  $('f-date').min = today.toISOString().slice(0, 10);

  /* валидация */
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
    need('f-name', function (v) { return v.length >= 2; }, 'Как к тебе обращаться?');
    need('f-contact', validContact, 'Укажи телефон или Telegram, например @имя');
    need('f-what', function (v) { return v.length >= 3; }, 'Напиши, что хочешь заказать');
    need('f-idea', function (v) { return v.length >= 10; }, 'Расскажи об идее чуть подробнее, хотя бы пару слов');
    var qty = parseInt($('f-qty').value, 10);
    var badQty = !(qty >= 1 && qty <= 1000); setErr('f-qty', badQty ? 'Количество от 1 до 1000' : ''); if (badQty) ok = false;
    if (!ok) { var first = form.querySelector('.bad'); if (first) first.focus(); }
    return ok;
  }
  form.addEventListener('input', function (e) { if (e.target.id && e.target.classList.contains('bad')) setErr(e.target.id, ''); });

  /* фото: проверка, уменьшение, предпросмотр */
  function clearPhoto() { photoBlob = null; fileIn.value = ''; prev.hidden = true; prev.removeAttribute('src'); rm.hidden = true; dropText.textContent = 'Нажми, чтобы выбрать картинку (до ' + maxMB + ' МБ)'; setErr('f-file', ''); }
  rm.addEventListener('click', clearPhoto);
  fileIn.addEventListener('change', function () {
    var f = fileIn.files && fileIn.files[0]; if (!f) { clearPhoto(); return; }
    if (!/^image\//.test(f.type)) { clearPhoto(); setErr('f-file', 'Нужна картинка: JPG, PNG или WebP'); return; }
    shrink(f).then(function (blob) {
      if (blob.size > maxMB * 1024 * 1024) { clearPhoto(); setErr('f-file', 'Файл слишком большой, максимум ' + maxMB + ' МБ'); return; }
      photoBlob = blob; setErr('f-file', '');
      prev.src = URL.createObjectURL(blob); prev.hidden = false; rm.hidden = false;
      dropText.textContent = f.name + ' (' + Math.max(1, Math.round(blob.size / 1024)) + ' КБ)';
    }).catch(function () { clearPhoto(); setErr('f-file', 'Не получилось прочитать картинку. Попробуй другую'); });
  });
  function shrink(file) {
    return new Promise(function (res, rej) {
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        URL.revokeObjectURL(url);
        var max = 1600, w = img.naturalWidth, h = img.naturalHeight, k = Math.min(1, max / Math.max(w, h));
        if (k === 1 && file.size <= 1.5 * 1024 * 1024 && /jpeg|png|webp/.test(file.type)) { res(file); return; }
        var c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
        var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
        c.toBlob(function (b) { b ? res(b) : rej(new Error('toBlob')); }, 'image/jpeg', .86);
      };
      img.onerror = function () { URL.revokeObjectURL(url); rej(new Error('img')); };
      img.src = url;
    });
  }

  function newId() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'o' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  }
  function lastTs() { try { return parseInt(localStorage.getItem('iz-last-order') || '0', 10) || 0; } catch (e) { return 0; } }
  function setTs() { try { localStorage.setItem('iz-last-order', String(Date.now())); } catch (e) {} }

  function plainText() {
    var v = function (id) { return $(id).value.trim(); };
    var t = 'Здравствуйте! Хочу сделать заказ в Извилинах.\nИмя: ' + v('f-name') + '\nСвязь: ' + v('f-contact') + '\nЧто заказать: ' + v('f-what') + '\nИдея: ' + v('f-idea');
    if (v('f-size')) t += '\nРазмеры: ' + v('f-size');
    if (v('f-colors')) t += '\nЦвета: ' + v('f-colors');
    t += '\nКоличество: ' + (v('f-qty') || '1');
    if (v('f-date')) t += '\nДата: ' + v('f-date');
    return t;
  }

  function showDone() {
    form.hidden = true; $('done').hidden = false;
    if (window.IZ_SOUND) window.IZ_SOUND('win');
    $('done').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  $('again').addEventListener('click', function () { form.reset(); clearPhoto(); orderId = null; say('', ''); $('done').hidden = true; form.hidden = false; $('f-name').focus(); });

  function fallback() {
    var t = plainText(), tg = (C.contacts && C.contacts.telegram) || '';
    say('info', '<b>Приём заказов на сайте ещё не подключён.</b> Скопируй заявку и отправь её нам в Telegram.' +
      '<div class="brief" style="white-space:pre-wrap;margin:.8rem 0;background:#fff;border:2px dashed var(--violet);border-radius:16px;padding:.8rem;font-weight:600;overflow-wrap:anywhere">' + E(t) + '</div>' +
      '<div class="row"><button class="btn btn-pink btn-sm" type="button" id="cp" style="width:auto">Скопировать</button>' +
      (tg ? '<a class="btn btn-lemon btn-sm" href="' + E(tg) + '" target="_blank" rel="noopener" style="width:auto">Открыть Telegram</a>' : '') + '</div><span id="cpok"></span>');
    var cp = $('cp'); if (cp) cp.addEventListener('click', function () {
      function ok() { $('cpok').textContent = ' Скопировано'; }
      try { navigator.clipboard.writeText(t).then(ok, function () { $('cpok').textContent = ' Выдели текст и скопируй вручную'; }); } catch (e) { $('cpok').textContent = ' Выдели текст и скопируй вручную'; }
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
    ['name', 'contact', 'what', 'idea', 'size', 'colors', 'qty', 'date'].forEach(function (k) { fd.append(k, form.elements[k].value.trim()); });
    fd.append('website', '');
    fd.append('page', location.href.split('?')[0]);
    if (photoBlob) fd.append('photo', photoBlob, 'reference.' + (photoBlob.type === 'image/png' ? 'png' : photoBlob.type === 'image/webp' ? 'webp' : 'jpg'));

    var ctl = new AbortController(), timer = setTimeout(function () { ctl.abort(); }, 30000);
    fetch(O.endpoint, { method: 'POST', body: fd, signal: ctl.signal })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok && j.ok, status: r.status, j: j }; }); })
      .then(function (r) {
        if (!r.ok) throw new Error((r.j && r.j.error) || ('HTTP ' + r.status));
        setTs(); orderId = null; form.reset(); clearPhoto(); showDone();
      })
      .catch(function (err) {
        var msg = err && err.name === 'AbortError' ? 'Сервер долго не отвечает.' : 'Не получилось отправить заказ.';
        var tg = C.contacts && C.contacts.telegram;
        say('err', msg + ' Проверь интернет и нажми кнопку ещё раз, повторная отправка не создаст дубль.' + (tg ? ' Или напиши нам в <a href="' + E(tg) + '" target="_blank" rel="noopener">Telegram</a>.' : ''));
      })
      .then(function () { clearTimeout(timer); submitting = false; send.disabled = false; send.textContent = 'Отправить заказ'; });
  });
})();
