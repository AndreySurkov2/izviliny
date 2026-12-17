(function () {
  var E = IZ.esc, list = document.getElementById('list'), chipsEl = document.getElementById('chips'),
      q = document.getElementById('q'), empty = document.getElementById('empty');
  var cats = [], products = [], cur = 'all';

  function render() {
    var term = q.value.trim().toLowerCase();
    var shown = products.filter(function (p) {
      return (cur === 'all' || p.category === cur) &&
        (!term || (p.name + ' ' + p.short + ' ' + IZ.catName(cats, p.category)).toLowerCase().indexOf(term) !== -1);
    });
    list.innerHTML = shown.map(function (p) { return IZ.card(p, cats); }).join('');
    empty.hidden = shown.length > 0;
    IZ.observe(list);
    Array.prototype.forEach.call(chipsEl.children, function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-id') === cur)); });
    try {
      var u = new URL(location.href); if (cur === 'all') u.searchParams.delete('cat'); else u.searchParams.set('cat', cur);
      history.replaceState(null, '', u);
    } catch (e) {}
  }

  IZ.loadJSON('data/products.json').then(function (d) {
    cats = d.categories; products = d.products;
    chipsEl.innerHTML = '<button class="chip" type="button" data-id="all">Все</button>' + cats.map(function (c) {
      return '<button class="chip" type="button" data-id="' + E(c.id) + '">' + E(c.name) + '</button>';
    }).join('');
    var want = new URLSearchParams(location.search).get('cat');
    if (want && cats.some(function (c) { return c.id === want; })) cur = want;
    chipsEl.addEventListener('click', function (e) { var b = e.target.closest('.chip'); if (b) { cur = b.getAttribute('data-id'); render(); } });
    q.addEventListener('input', render);
    render();
  }).catch(function () {
    list.innerHTML = '<p class="notice" style="grid-column:1/-1">Не удалось загрузить каталог. Откройте сайт через адрес в интернете или локальный сервер.</p>';
  });
})();
