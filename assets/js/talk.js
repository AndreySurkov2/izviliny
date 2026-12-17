/* Говорящий маскот: по клику меняет позу и реплику */
(function () {
  var lines = [
    ['point', 'Привет! Я Мозг. Давай придумаем что-нибудь невероятное!'],
    ['idea', 'Есть идея? У нас есть принтер. Это судьба!'],
    ['cool', 'Я не просто мозг. Я мозг в очках и кроссовках!'],
    ['wow', 'Ой! Ты нажал прямо на мою извилину!'],
    ['laugh', 'Заказ принят? Тогда я танцую!'],
    ['think', 'Хм... а если сделать то же самое, но в розовом?'],
    ['cool2', 'В игре я ловлю идеи лучше всех. Проверим?'],
    ['love', 'Обожаю, когда слой за слоем получается красота.'],
    ['thumbs', 'Отличный выбор! Пойду ставить принтер на разогрев.']
  ];
  document.querySelectorAll('[data-talk]').forEach(function (root) {
    var img = root.querySelector('img'), bubble = root.querySelector('.bubble'), btn = root.querySelector('.mascot');
    var i = 0;
    function say() {
      var n; do { n = Math.floor(Math.random() * lines.length); } while (n === i && lines.length > 1);
      i = n; img.src = 'assets/img/mascot/' + lines[n][0] + '.webp'; bubble.textContent = lines[n][1];
      if (window.IZ_SOUND) window.IZ_SOUND('pop');
    }
    btn.addEventListener('click', say);
    if (root.hasAttribute('data-auto') && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setInterval(function () { if (!document.hidden && !root.matches(':hover')) say(); }, 7000);
    }
  });
})();
