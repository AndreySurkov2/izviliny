(function () {
  var E = IZ.esc, root = document.getElementById('prod-root');
  var id = new URLSearchParams(location.search).get('id');
  IZ.loadJSON('data/products.json').then(function (d) {
    var p = d.products.filter(function (x) { return x.id === id; })[0];
    if (!p) {
      root.innerHTML = '<div class="notice">Такого товара нет. <a href="catalog.html">Вернуться в каталог</a></div>';
      return;
    }
    var cat = IZ.catName(d.categories, p.category);
    document.title = p.name + ' | Извилины';
    var md = document.querySelector('meta[name="description"]'); if (md) md.setAttribute('content', p.short + ' Заказать в студии 3D-печати «Извилины».');
    var cover = IZ.isCover(p.image) ? ' style="padding:0;overflow:hidden"' : '';
    root.innerHTML = '<nav class="crumbs" aria-label="Путь"><a href="index.html">Главная</a> / <a href="catalog.html">Каталог</a> / <a href="catalog.html?cat=' + encodeURIComponent(p.category) + '">' + E(cat) + '</a></nav>' +
      '<div class="prod"><div class="big tone-' + E(p.tone || 'lav') + '"' + cover + '><img src="' + E(p.image) + '" alt="' + E(p.name) + '" width="500" height="500">' + (p.demo ? '<span class="badge-demo">пример</span>' : '') + '</div>' +
      '<div><span class="eyebrow">' + E(cat) + '</span><h1 class="h2" style="font-size:clamp(1.8rem,5vw,3rem)">' + E(p.name) + '</h1>' +
      '<p class="sub" style="margin-bottom:1rem">' + E(p.description || p.short) + '</p>' +
      '<div style="font-size:1.3rem;margin:1rem 0">' + IZ.price(p) + '</div>' +
      (p.details && p.details.length ? '<dl class="dl">' + p.details.map(function (r) { return '<div><dt>' + E(r[0]) + '</dt><dd>' + E(r[1]) + '</dd></div>'; }).join('') + '</dl>' : '') +
      '<div class="row"><a class="btn btn-pink" href="order.html?product=' + encodeURIComponent(p.id) + '">Заказать</a><a class="btn btn-line" href="catalog.html?cat=' + encodeURIComponent(p.category) + '">Назад в каталог</a></div></div></div>';
    var rel = d.products.filter(function (x) { return x.category === p.category && x.id !== p.id; });
    if (rel.length < 3) rel = rel.concat(d.products.filter(function (x) { return x.category !== p.category && x.featured && x.id !== p.id; })).slice(0, 3);
    if (rel.length) {
      document.getElementById('rel').innerHTML = rel.slice(0, 3).map(function (x) { return IZ.card(x, d.categories); }).join('');
      document.getElementById('rel-sec').hidden = false; IZ.observe(document);
    }
  }).catch(function () { root.innerHTML = '<p class="notice">Не удалось загрузить товар. Откройте сайт через адрес в интернете или локальный сервер.</p>'; });
})();
