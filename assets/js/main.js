/* Общие функции сайта: шапка, подвал, плавающие кнопки, анимации, данные */
(function () {
  var C = window.IZVILINY_CONFIG || {};
  var CT = C.contacts || {};
  var IZ = window.IZ = {};

  IZ.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  /* Данные сайта лежат в папке data/ (подключаются как скрипты). */
  var KEYS = { products: 'IZ_PRODUCTS', works: 'IZ_WORKS' };
  IZ.data = function (name) {
    var d = window[KEYS[name]];
    if (d) return Promise.resolve(d);
    return Promise.reject(new Error('Не найден файл data/' + name + '.js. Загрузите папку data в репозиторий на GitHub.'));
  };
  IZ.errorText = function (e) {
    return (e && e.message && /^Не найден/.test(e.message)) ? e.message : 'Что-то пошло не так при загрузке. Обновите страницу.';
  };

  IZ.price = function (p) {
    if (p && p.price != null && !isNaN(p.price)) {
      return '<span class="price">' + (p.priceFrom ? 'от ' : '') + IZ.esc(Number(p.price).toLocaleString('ru-RU')) + ' ₽</span>';
    }
    return '<span class="price ask">Цена по запросу</span>';
  };

  IZ.catName = function (cats, id) {
    for (var i = 0; i < cats.length; i++) if (cats[i].id === id) return cats[i].name;
    return '';
  };

  IZ.isCover = function (src) { return /\.(jpe?g|png)$/i.test(src || ''); };

  IZ.card = function (p, cats) {
    var cover = IZ.isCover(p.image) ? ' cover' : '';
    return '<article class="card rv">' +
      '<a class="pic tone-' + IZ.esc(p.tone || 'lav') + cover + '" href="product.html?id=' + encodeURIComponent(p.id) + '" aria-label="Подробнее: ' + IZ.esc(p.name) + '">' +
      '<img src="' + IZ.esc(p.image) + '" alt="' + IZ.esc(p.name) + '" loading="lazy" width="400" height="360">' +
      (p.demo ? '<span class="badge-demo">пример</span>' : '') + '</a>' +
      '<div class="body"><span class="cat">' + IZ.esc(IZ.catName(cats, p.category)) + '</span>' +
      '<h3>' + IZ.esc(p.name) + '</h3><p>' + IZ.esc(p.short) + '</p>' +
      '<div class="foot">' + IZ.price(p) +
      '<span class="row" style="gap:.5rem"><a class="btn btn-line btn-sm" href="product.html?id=' + encodeURIComponent(p.id) + '">Подробнее</a>' +
      '<a class="btn btn-pink btn-sm" href="order.html?product=' + encodeURIComponent(p.id) + '">Заказать</a></span></div></div></article>';
  };

  var io = null;
  IZ.observe = function (root) {
    var els = (root || document).querySelectorAll('.rv:not(.in)');
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    if (!io) io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } });
    }, { threshold: .12, rootMargin: '0px 0px -40px 0px' });
    els.forEach(function (e) { io.observe(e); });
  };

  var ICON = {
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>',
    up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="width:24px;height:24px"><path d="M12 19V5M5 12l7-7 7 7"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'
  };
  IZ.icon = ICON;

  function socials() {
    var out = [];
    if (CT.telegram) out.push(['Telegram', CT.telegram]);
    if (CT.vk) out.push(['ВКонтакте', CT.vk]);
    if (CT.instagram) out.push(['Instagram', CT.instagram]);
    if (CT.whatsapp) out.push(['WhatsApp', CT.whatsapp]);
    return out;
  }
  IZ.socialsHTML = function () {
    return socials().map(function (s) {
      return '<a class="social" href="' + IZ.esc(s[1]) + '" target="_blank" rel="noopener">' + IZ.esc(s[0]) + '</a>';
    }).join('');
  };

  var NAV = [
    ['index.html', 'Главная', 'home'], ['catalog.html', 'Каталог', 'catalog'], ['works.html', 'Наши работы', 'works'],
    ['about.html', 'Об Извилинах', 'about'], ['game.html', 'Игра', 'game']
  ];

  function buildHeader() {
    var page = document.body.getAttribute('data-page') || '';
    var cur = page === 'product' ? 'catalog' : page;
    var links = NAV.map(function (n) {
      return '<a href="' + n[0] + '"' + (n[2] === cur ? ' aria-current="page"' : '') + '>' + n[1] + '</a>';
    }).join('') + '<a class="nav-cta" href="order.html"' + (cur === 'order' ? ' aria-current="page"' : '') + '>Оформить заказ</a>';
    var h = document.createElement('header');
    h.className = 'site-head';
    h.innerHTML = '<div class="wrap head-row"><a class="brand" href="index.html" aria-label="Извилины, на главную">' +
      '<img src="favicon-180.png" alt="" width="42" height="42"><span class="logo">ИЗВИЛИНЫ</span></a>' +
      '<button class="burger" type="button" aria-label="Открыть меню" aria-expanded="false" aria-controls="nav"><span></span></button>' +
      '<nav class="nav" id="nav" aria-label="Основное меню">' + links + '</nav></div>';
    document.body.insertBefore(h, document.body.firstChild);
    var skip = document.createElement('a'); skip.className = 'skip'; skip.href = '#main'; skip.textContent = 'К содержимому';
    document.body.insertBefore(skip, document.body.firstChild);
    var b = h.querySelector('.burger'), nav = h.querySelector('.nav');
    function close() { nav.classList.remove('open'); b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-label', 'Открыть меню'); document.body.style.overflow = ''; }
    b.addEventListener('click', function () {
      var o = nav.classList.toggle('open');
      if (o) nav.style.setProperty('--head-bottom', Math.round(h.getBoundingClientRect().bottom) + 'px');
      b.setAttribute('aria-expanded', String(o)); b.setAttribute('aria-label', o ? 'Закрыть меню' : 'Открыть меню');
      document.body.style.overflow = o ? 'hidden' : '';
    });
    nav.addEventListener('click', function (e) { if (e.target.tagName === 'A') close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    window.addEventListener('resize', function () { if (window.innerWidth > 820) close(); });
  }

  function buildFooter() {
    var pills = socials().map(function (x) { return '<a class="social" href="' + IZ.esc(x[1]) + '" target="_blank" rel="noopener">' + IZ.esc(x[0]) + '</a>'; });
    if (CT.phone) pills.push('<a class="social" href="tel:' + IZ.esc(CT.phone.replace(/[^\d+]/g, '')) + '">' + IZ.esc(CT.phone) + '</a>');
    if (CT.email) pills.push('<a class="social" href="mailto:' + IZ.esc(CT.email) + '">' + IZ.esc(CT.email) + '</a>');
    var links = NAV.map(function (n) { return '<a href="' + n[0] + '">' + n[1] + '</a>'; }).join('') + '<a href="order.html">Оформить заказ</a>';
    var f = document.createElement('footer');
    f.className = 'site-foot';
    f.innerHTML = '<div class="wrap">' +
      '<div class="foot-top"><div class="foot-brand"><span class="logo">ИЗВИЛИНЫ</span><p>' + IZ.esc(C.slogan2 || '') + '</p><p class="muted">3D-печать · ' + IZ.esc(C.city || '') + '</p></div>' +
      '<div class="foot-contact"><h4>Связаться</h4><div class="socials">' + pills.join('') + '</div></div></div>' +
      '<nav class="foot-nav" aria-label="Разделы сайта">' + links + '</nav>' +
      '<p class="copy">© ' + new Date().getFullYear() + ' Извилины. Все идеи пойманы.</p></div>';
    document.body.appendChild(f);
  }

  function buildFloat() {
    var items = socials().map(function (s) { return '<a href="' + IZ.esc(s[1]) + '" target="_blank" rel="noopener">' + IZ.esc(s[0]) + '</a>'; });
    if (CT.phone) items.push('<a href="tel:' + IZ.esc(CT.phone.replace(/[^\d+]/g, '')) + '">Позвонить</a>');
    if (document.body.getAttribute('data-page') !== 'order') items.push('<a href="order.html">Оформить заказ</a>');
    var w = document.createElement('div');
    w.className = 'float-wrap';
    w.innerHTML = '<button class="float-btn to-top" type="button" aria-label="Наверх">' + ICON.up + '</button>' +
      '<div class="float-menu" id="fmenu" hidden>' + items.join('') + '</div>' +
      '<button class="float-btn" type="button" id="fbtn" aria-label="Связаться с нами" aria-expanded="false" aria-controls="fmenu">' + ICON.chat + '</button>';
    document.body.appendChild(w);
    var btn = w.querySelector('#fbtn'), menu = w.querySelector('#fmenu'), top = w.querySelector('.to-top');
    btn.addEventListener('click', function () {
      var o = menu.hidden; menu.hidden = !o; btn.setAttribute('aria-expanded', String(o));
      btn.innerHTML = o ? ICON.x : ICON.chat;
    });
    document.addEventListener('click', function (e) { if (!w.contains(e.target) && !menu.hidden) { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); btn.innerHTML = ICON.chat; } });
    top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); });
    function onScroll() { top.classList.toggle('show', window.scrollY > 500); }
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  function init() {
    buildHeader(); buildFooter(); buildFloat();
    document.querySelectorAll('[data-socials]').forEach(function (el) { el.innerHTML = IZ.socialsHTML(); });
    document.querySelectorAll('[data-slogan]').forEach(function (el) { el.textContent = C.slogan; });
    document.querySelectorAll('[data-slogan2]').forEach(function (el) { el.textContent = C.slogan2; });
    IZ.observe(document);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
