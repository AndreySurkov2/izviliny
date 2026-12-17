(function () {
  var E = IZ.esc, gal = document.getElementById('gal'), chipsEl = document.getElementById('chips'), empty = document.getElementById('empty');
  var lb = document.getElementById('lb'), works = [], cats = [], cur = 'all', shown = [], idx = 0;

  function card(w, i) {
    var cover = IZ.isCover(w.image) ? ' cover' : '';
    return '<div class="item rv"><button class="gcard' + (i % 3 === 1 ? ' tall' : '') + '" type="button" data-i="' + i + '" aria-label="Открыть: ' + E(w.title) + '">' +
      '<span class="pic tone-' + E(w.tone || 'lav') + cover + '" style="display:grid"><img src="' + E(w.image) + '" alt="' + E(w.title) + '" loading="lazy" width="400" height="400">' + (w.demo ? '<span class="badge-demo">пример</span>' : '') + '</span>' +
      '<span class="cap"><b>' + E(w.title) + '</b><span>' + E(w.caption) + '</span></span></button></div>';
  }
  function render() {
    shown = works.filter(function (w) { return cur === 'all' || w.category === cur; });
    gal.innerHTML = shown.map(card).join(''); empty.hidden = shown.length > 0; IZ.observe(gal);
    Array.prototype.forEach.call(chipsEl.children, function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-id') === cur)); });
  }
  function open(i) {
    idx = (i + shown.length) % shown.length; var w = shown[idx];
    document.getElementById('lb-pic').className = 'lb-pic tone-' + (w.tone || 'lav');
    document.getElementById('lb-pic').innerHTML = '<img src="' + E(w.image) + '" alt="' + E(w.title) + '">';
    document.getElementById('lb-title').textContent = w.title;
    document.getElementById('lb-cap').textContent = w.caption;
    document.getElementById('lb-like').href = 'order.html?like=' + encodeURIComponent(w.title);
    if (!lb.open) lb.showModal();
  }
  IZ.loadJSON('data/works.json').then(function (wd) {
    return IZ.loadJSON('data/products.json').then(function (pd) { works = wd.works; cats = pd.categories; });
  }).then(function () {
    document.getElementById('demo-note').hidden = !works.some(function (w) { return w.demo; });
    chipsEl.innerHTML = '<button class="chip" type="button" data-id="all">Все</button>' + cats.map(function (c) {
      return '<button class="chip" type="button" data-id="' + E(c.id) + '">' + E(c.name) + '</button>';
    }).join('');
    chipsEl.addEventListener('click', function (e) { var b = e.target.closest('.chip'); if (b) { cur = b.getAttribute('data-id'); render(); } });
    gal.addEventListener('click', function (e) { var b = e.target.closest('.gcard'); if (b) open(parseInt(b.getAttribute('data-i'), 10)); });
    document.getElementById('lb-close').addEventListener('click', function () { lb.close(); });
    document.getElementById('lb-prev').addEventListener('click', function () { open(idx - 1); });
    document.getElementById('lb-next').addEventListener('click', function () { open(idx + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
    lb.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') open(idx - 1); if (e.key === 'ArrowRight') open(idx + 1); });
    render();
  }).catch(function () { gal.innerHTML = '<p class="notice">Не удалось загрузить галерею. Откройте сайт через адрес в интернете или локальный сервер.</p>'; });
})();
