(function () {
  var E = IZ.esc;
  Promise.all([IZ.loadJSON('data/products.json'), IZ.loadJSON('data/works.json')]).then(function (r) {
    var cats = r[0].categories, products = r[0].products, works = r[1].works;
    var catsEl = document.getElementById('home-cats');
    catsEl.innerHTML = cats.map(function (c) {
      var first = products.filter(function (p) { return p.category === c.id; })[0];
      if (!first) return '';
      var cover = IZ.isCover(first.image) ? ' cover' : '';
      return '<a class="card rv" href="catalog.html?cat=' + encodeURIComponent(c.id) + '" style="text-decoration:none">' +
        '<span class="pic tone-' + E(first.tone || 'lav') + cover + '" style="aspect-ratio:1/.8"><img src="' + E(first.image) + '" alt="" loading="lazy" width="300" height="240"></span>' +
        '<span class="body" style="padding-block:1rem"><h3 style="font-size:1rem">' + E(c.name) + '</h3></span></a>';
    }).join('');
    var feat = products.filter(function (p) { return p.featured; }).slice(0, 6);
    document.getElementById('home-products').innerHTML = feat.map(function (p) { return IZ.card(p, cats); }).join('');
    document.getElementById('home-works').innerHTML = works.slice(0, 6).map(function (w) {
      var cover = IZ.isCover(w.image) ? ' cover' : '';
      return '<a class="card rv" href="works.html" style="text-decoration:none"><span class="pic tone-' + E(w.tone || 'lav') + cover + '"><img src="' + E(w.image) + '" alt="' + E(w.title) + '" loading="lazy" width="400" height="360">' + (w.demo ? '<span class="badge-demo">пример</span>' : '') + '</span>' +
        '<span class="body"><span class="cat">' + E(IZ.catName(cats, w.category)) + '</span><h3>' + E(w.title) + '</h3><p>' + E(w.caption) + '</p></span></a>';
    }).join('');
    IZ.observe(document);
  }).catch(function () {
    ['home-cats', 'home-products', 'home-works'].forEach(function (id) {
      document.getElementById(id).innerHTML = '<p class="notice" style="grid-column:1/-1">Не удалось загрузить данные. Откройте сайт через адрес в интернете или локальный сервер, а не двойным щелчком по файлу.</p>';
    });
  });
})();
