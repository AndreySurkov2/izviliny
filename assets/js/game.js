/* Мини-игра «Ловец идей» */
(function () {
  var W = 360, H = 540, PH = 120, MAXLIVES = 3;
  var GC = (window.IZVILINY_CONFIG || {}).game || {};
  var DISC = { score: GC.discountScore || 500, percent: GC.discountPercent || 10, code: GC.discountCode || 'MOZG10' };
  var canvas = document.getElementById('cv'), ctx = canvas.getContext('2d');
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var arena = document.getElementById('arena');
  /* Широкое поле на компьютере, вертикальное на телефоне */
  function configure() {
    var land = window.innerWidth >= 760;
    W = land ? 760 : 360; H = land ? 480 : 540; PH = land ? 112 : 120;
    canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (arena) { arena.style.setProperty('--ar', W + ' / ' + H); arena.style.setProperty('--arn', String(W / H)); }
  }
  configure();

  var elScore = document.getElementById('score'), elBest = document.getElementById('best'), elPips = document.getElementById('pips');
  var overlay = document.getElementById('overlay'), ovTitle = document.getElementById('ov-title'), ovText = document.getElementById('ov-text');
  var ovBtn = document.getElementById('ov-btn'), ovOrder = document.getElementById('ov-order'), ovImg = document.getElementById('ov-img'), ovRec = document.getElementById('ov-rec');
  var soundBtn = document.getElementById('sound');
  var snd = function (n) { if (window.IZ_SOUND) window.IZ_SOUND(n); };

  var elMeter = document.getElementById('meter-fill'), elDisc = document.getElementById('disc-line');
  var earned = null;
  try { var dd = JSON.parse(localStorage.getItem('izviliny-discount') || 'null'); if (dd && dd.percent) earned = dd; } catch (e) {}
  function updateDiscUI(score) {
    if (elMeter) elMeter.style.width = Math.min(100, Math.round((earned ? DISC.score : score) / DISC.score * 100)) + '%';
    if (elDisc) elDisc.innerHTML = earned
      ? 'Скидка <b>' + DISC.percent + '%</b> получена! Код <b>' + earned.code + '</b> добавится в заявку автоматически.'
      : 'Наберите <b>' + DISC.score + '</b> очков и получите скидку <b>' + DISC.percent + '%</b> на заказ. Сейчас: <b>' + score + '</b>.';
  }
  function checkDiscount() {
    updateDiscUI(st.score);
    if (!earned && st.score >= DISC.score) {
      earned = { code: DISC.code, percent: DISC.percent };
      try { localStorage.setItem('izviliny-discount', JSON.stringify(earned)); } catch (e) {}
      st.banner = 4; snd('win'); updateDiscUI(st.score);
    }
  }
  var best = 0;
  try { best = parseInt(localStorage.getItem('izviliny-best') || '0', 10) || 0; } catch (e) {}
  elBest.textContent = best;

  function syncSound() { var on = window.IZ_SOUND_STATE && window.IZ_SOUND_STATE(); soundBtn.textContent = on ? 'Звук: вкл' : 'Звук: выкл'; soundBtn.setAttribute('aria-pressed', String(!!on)); }
  soundBtn.addEventListener('click', function () { window.IZ_SOUND_TOGGLE(); syncSound(); }); syncSound();

  var poses = {};
  ['thumbs', 'laugh', 'wow', 'cool'].forEach(function (n) { var im = new Image(); im.src = 'assets/img/mascot/' + n + '.webp'; poses[n] = im; });

  var st = null, keys = { left: false, right: false }, raf = 0, last = 0, paused = false;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function newState() { return { run: false, score: 0, lives: MAXLIVES, items: [], spawn: 0.5, px: W / 2, tx: W / 2, pose: 'thumbs', poseT: 0, shake: 0, pops: [], banner: 0 }; }
  function setPips() {
    var h = ''; for (var i = 0; i < MAXLIVES; i++) h += '<span class="pip' + (i < st.lives ? '' : ' off') + '"></span>';
    elPips.innerHTML = h; elPips.setAttribute('aria-label', 'Осталось жизней: ' + st.lives);
  }

  function start() {
    configure(); st = newState(); st.run = true; paused = false;
    elScore.textContent = 0; setPips(); overlay.hidden = true; ovRec.hidden = true;
    try { arena.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' }); } catch (e) {}
    snd('start'); last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
  }

  function end() {
    st.run = false;
    var s = st.score, isBest = s > best && s > 0;
    if (isBest) { best = s; elBest.textContent = best; try { localStorage.setItem('izviliny-best', String(best)); } catch (e) {} }
    var msg = s < 10 ? 'Разминка. Извилины только греются.' : s < 30 ? 'Неплохо. Идеи ловятся!' : s < 60 ? 'Мозг в отличной форме!' : 'Легенда печатного стола!';
    ovTitle.textContent = 'Счёт: ' + s; ovText.textContent = msg + (earned && s >= DISC.score ? ' Скидка ' + DISC.percent + '% ваша, код ' + earned.code + '.' : '');
    ovRec.hidden = !isBest;
    ovRec.textContent = isBest ? 'Новый рекорд! Поздравляем, ты настоящий ловец идей!' : '';
    ovImg.src = 'assets/img/mascot/' + (isBest ? 'cool' : s >= 20 ? 'laugh' : 'wow') + '.webp';
    ovBtn.textContent = 'Играть снова'; ovBtn.dataset.resume = '';
    ovOrder.textContent = earned ? 'Забрать скидку и оформить заказ' : 'Заказать настоящую печать';
    ovOrder.hidden = false; overlay.hidden = false;
    snd(isBest ? 'win' : 'over'); draw(); ovBtn.focus();
  }

  function spawn() {
    var r = Math.random(), pt = Math.min(0.3, 0.12 + st.score * 0.002);
    var type = r < pt ? 'tangle' : r < pt + 0.2 ? 'spool' : 'bulb';
    var rad = type === 'spool' ? 17 : type === 'bulb' ? 14 : 16;
    var it = { type: type, x: 24 + Math.random() * (W - 48), y: -rad, r: rad, v: Math.min(120 + st.score * 1.6, 290) + Math.random() * 40, rot: Math.random() * 6.28, pts: null };
    if (type === 'tangle') { it.pts = []; for (var i = 0; i < 9; i++) it.pts.push([(Math.random() - .5) * rad * 2, (Math.random() - .5) * rad * 2]); }
    st.items.push(it);
  }

  function loop(now) {
    if (!st || !st.run) return;
    var dt = Math.min((now - last) / 1000, 0.05); last = now;
    update(dt); draw();
    if (st.run) raf = requestAnimationFrame(loop);
  }

  function update(dt) {
    var sp = 340;
    if (keys.left) st.tx -= sp * dt; if (keys.right) st.tx += sp * dt;
    st.tx = Math.max(40, Math.min(W - 40, st.tx)); st.px += (st.tx - st.px) * Math.min(1, dt * 16);
    st.spawn -= dt;
    if (st.spawn <= 0) { spawn(); st.spawn = Math.max(0.38, 0.95 - st.score * 0.006); }
    var img = poses.thumbs, ph = PH, pw = img.naturalWidth ? img.naturalWidth * ph / img.naturalHeight : 90, top = H - 16 - ph;
    for (var i = st.items.length - 1; i >= 0; i--) {
      var it = st.items[i]; it.y += it.v * dt; it.rot += dt * 2;
      var hit = Math.abs(it.x - st.px) < pw * 0.36 + it.r * 0.5 && it.y + it.r > top + 4 && it.y - it.r < top + ph * 0.6;
      if (hit) {
        st.items.splice(i, 1);
        if (it.type === 'tangle') {
          st.lives--; setPips(); st.pose = 'wow'; st.poseT = 0.6; if (!reduce) st.shake = 0.3; snd('hit');
          st.pops.push({ x: it.x, y: it.y, t: 0, txt: '-1', c: '#ff5d8f' });
          if (st.lives <= 0) { end(); return; }
        } else {
          var add = it.type === 'spool' ? 3 : 1; st.score += add; elScore.textContent = st.score;
          st.pose = 'laugh'; st.poseT = 0.28; snd(it.type === 'spool' ? 'spool' : 'bulb'); checkDiscount();
          st.pops.push({ x: it.x, y: it.y, t: 0, txt: '+' + add, c: '#d8ff3a' });
        }
      } else if (it.y - it.r > H) st.items.splice(i, 1);
    }
    if (st.poseT > 0) { st.poseT -= dt; if (st.poseT <= 0) st.pose = 'thumbs'; }
    if (st.shake > 0) st.shake -= dt;
    if (st.banner > 0) st.banner -= dt;
    for (var k = st.pops.length - 1; k >= 0; k--) { st.pops[k].t += dt; if (st.pops[k].t > 0.7) st.pops.splice(k, 1); }
  }

  function circle(x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); }
  function drawBulb(it) {
    var g = ctx.createRadialGradient(it.x, it.y, 2, it.x, it.y, it.r * 2.2);
    g.addColorStop(0, 'rgba(255,217,58,.55)'); g.addColorStop(1, 'rgba(255,217,58,0)');
    ctx.fillStyle = g; circle(it.x, it.y, it.r * 2.2); ctx.fill();
    ctx.fillStyle = '#ffd93a'; circle(it.x, it.y - 2, it.r * 0.85); ctx.fill();
    ctx.fillStyle = '#c9bde6'; ctx.fillRect(it.x - 5, it.y + it.r * 0.6, 10, 8);
    ctx.fillStyle = '#9b8bc4'; ctx.fillRect(it.x - 4, it.y + it.r * 0.6 + 8, 8, 3);
    ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 1.5; ctx.beginPath();
    ctx.moveTo(it.x - 4, it.y + 6); ctx.lineTo(it.x - 3, it.y - 4); ctx.lineTo(it.x, it.y); ctx.lineTo(it.x + 3, it.y - 4); ctx.lineTo(it.x + 4, it.y + 6); ctx.stroke();
  }
  function drawSpool(it) {
    ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(it.rot);
    ctx.fillStyle = '#8b3dff'; circle(0, 0, it.r); ctx.fill();
    ctx.strokeStyle = '#b88cff'; ctx.lineWidth = 2; circle(0, 0, it.r * 0.78); ctx.stroke(); circle(0, 0, it.r * 0.58); ctx.stroke();
    ctx.fillStyle = '#0d0720'; circle(0, 0, it.r * 0.3); ctx.fill();
    ctx.fillStyle = '#f6f0ff';
    for (var a = 0; a < 3; a++) { circle(Math.cos(a * 2.094) * it.r * 0.9, Math.sin(a * 2.094) * it.r * 0.9, 1.8); ctx.fill(); }
    ctx.restore();
  }
  function drawTangle(it) {
    ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(it.rot * 0.4);
    ctx.fillStyle = 'rgba(255,77,109,.2)'; circle(0, 0, it.r * 1.25); ctx.fill();
    ctx.strokeStyle = '#ff5d8f'; ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(it.pts[0][0], it.pts[0][1]);
    for (var i = 1; i < it.pts.length; i++) ctx.lineTo(it.pts[i][0], it.pts[i][1]); ctx.stroke();
    ctx.strokeStyle = '#f6f0ff'; ctx.lineWidth = 1; ctx.beginPath();
    ctx.moveTo(it.pts[3][0], it.pts[3][1]); ctx.lineTo(it.pts[7][0], it.pts[7][1]); ctx.lineTo(it.pts[1][0], it.pts[1][1]); ctx.stroke();
    ctx.restore();
  }

  function draw() {
    ctx.save(); ctx.clearRect(0, 0, W, H);
    if (st && st.shake > 0) ctx.translate((Math.random() - .5) * 8, (Math.random() - .5) * 8);
    var bg = ctx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0d0720'); bg.addColorStop(1, '#2a1255');
    ctx.fillStyle = bg; ctx.fillRect(-10, -10, W + 20, H + 20);
    ctx.strokeStyle = 'rgba(184,140,255,.09)'; ctx.lineWidth = 1; ctx.beginPath();
    for (var x = 0; x <= W; x += 30) { ctx.moveTo(x + .5, 0); ctx.lineTo(x + .5, H); }
    for (var y = 0; y <= H; y += 30) { ctx.moveTo(0, y + .5); ctx.lineTo(W, y + .5); }
    ctx.stroke();
    ctx.fillStyle = '#3a2468'; ctx.fillRect(0, H - 14, W, 14);
    ctx.fillStyle = '#b88cff'; for (var tx = 6; tx < W; tx += 20) ctx.fillRect(tx, H - 14, 1.5, 5);
    if (st) {
      st.items.forEach(function (it) { if (it.type === 'bulb') drawBulb(it); else if (it.type === 'spool') drawSpool(it); else drawTangle(it); });
      var im = poses[st.pose];
      if (im && im.naturalWidth) { var ph = PH, pw = im.naturalWidth * ph / im.naturalHeight; ctx.drawImage(im, st.px - pw / 2, H - 16 - ph, pw, ph); }
      ctx.font = '800 20px Manrope, sans-serif'; ctx.textAlign = 'center';
      st.pops.forEach(function (p) { ctx.globalAlpha = 1 - p.t / 0.7; ctx.fillStyle = p.c; ctx.fillText(p.txt, p.x, p.y - 12 - p.t * 50); });
      ctx.globalAlpha = 1;
      if (st.banner > 0) {
        var bw = Math.min(W - 40, 440);
        ctx.globalAlpha = Math.min(1, st.banner); ctx.fillStyle = '#d8ff2e'; ctx.fillRect((W - bw) / 2, 18, bw, 50);
        ctx.fillStyle = '#26093f'; ctx.font = '800 19px Manrope, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('Скидка ' + DISC.percent + '%! Код ' + DISC.code, W / 2, 50); ctx.globalAlpha = 1;
      }
    }
    ctx.restore();
  }

  function moveTo(cx) { var r = canvas.getBoundingClientRect(); if (st) st.tx = Math.max(40, Math.min(W - 40, (cx - r.left) / r.width * W)); }
  canvas.addEventListener('pointerdown', function (e) { moveTo(e.clientX); });
  canvas.addEventListener('pointermove', function (e) { moveTo(e.clientX); });
  function isL(k) { return k === 'ArrowLeft' || k === 'a' || k === 'A' || k === 'ф' || k === 'Ф'; }
  function isR(k) { return k === 'ArrowRight' || k === 'd' || k === 'D' || k === 'в' || k === 'В'; }
  window.addEventListener('keydown', function (e) {
    if (isL(e.key)) { keys.left = true; if (st && st.run) e.preventDefault(); }
    if (isR(e.key)) { keys.right = true; if (st && st.run) e.preventDefault(); }
  });
  window.addEventListener('keyup', function (e) { if (isL(e.key)) keys.left = false; if (isR(e.key)) keys.right = false; });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden && st && st.run) {
      st.run = false; paused = true; cancelAnimationFrame(raf);
      ovTitle.textContent = 'Пауза'; ovText.textContent = 'Счёт: ' + st.score; ovRec.hidden = true; ovBtn.textContent = 'Продолжить';
      ovBtn.dataset.resume = '1'; ovOrder.hidden = true; ovImg.src = 'assets/img/mascot/thumbs.webp'; overlay.hidden = false;
    }
  });
  ovBtn.addEventListener('click', function () {
    if (ovBtn.dataset.resume === '1' && st && st.lives > 0 && paused) {
      ovBtn.dataset.resume = ''; paused = false; st.run = true; overlay.hidden = true; last = performance.now(); raf = requestAnimationFrame(loop);
    } else start();
  });

  window.addEventListener('resize', function () {
    if (st && !st.run && !paused) { configure(); st = newState(); setPips(); draw(); }
  });
  st = newState(); setPips(); updateDiscUI(0); poses.thumbs.addEventListener('load', draw); draw();
})();
