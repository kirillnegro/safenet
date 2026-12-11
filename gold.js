/* ===== Золото слева от контента =====
   В левом боковом поле стоит Тунг Тунг Сахур
   и скидывает вниз слитки золота.
   Наведи мышку — слитки немного отталкиваются.
   Кликни по слитку — он разлетается искрами, а счётчик золота растёт.
   Кликни по ангелу — он сразу кинет ещё один слиток. */
(function () {
  var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var canvas = document.createElement("canvas");
  canvas.id = "goldCanvas";
  document.body.appendChild(canvas);
  var ctx = canvas.getContext("2d");

  /* ---------- Ангелы в арках ---------- */
  var angels = [0].map(function (side) {
    var el = document.createElement("div");
    el.className = "angel";
    el.innerHTML = '<img src="photos/fun/angel.png" alt="">';
    document.body.appendChild(el);
    el.addEventListener("click", function () { throwBar(side, true); });
    return { el: el, side: side, next: performance.now() + 900 + side * 1400, cx: 0, hy: 0 };
  });

  /* ---------- Счётчик золота ---------- */
  var counter = document.createElement("div");
  counter.className = "gold-counter";
  counter.innerHTML = '<span class="gold-ic"></span><b>0</b>';
  document.body.appendChild(counter);
  var countEl = counter.querySelector("b");
  var gold = parseInt(localStorage.getItem("gold") || "0", 10) || 0;
  countEl.textContent = gold;

  function setGold(v) {
    gold = v;
    countEl.textContent = gold;
    localStorage.setItem("gold", gold);
    counter.classList.remove("pop");
    void counter.offsetWidth;
    counter.classList.add("pop");
  }

  var W, H, dpr, gutter, on, maxPerSide;
  var bars = [], parts = [];
  var mouse = { x: -999, y: -999 };

  function rand(a, b) { return a + Math.random() * (b - a); }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // ширина пустого поля сбоку от контента (.container = max 1160px)
    gutter = (W - Math.min(1160, W)) / 2;
    on = gutter >= 60 && !calm;
    maxPerSide = Math.round(Math.min(9, 3 + gutter / 40) * Math.max(1, H / 800));

    var aw = Math.min(88, gutter * 0.65);
    angels.forEach(function (a) {
      a.el.style.display = on ? "block" : "none";
      a.el.style.width = aw + "px";
      a.cx = a.side === 0 ? gutter / 2 : W - gutter / 2;
      a.el.style.left = (a.cx - aw / 2) + "px";
      // руки ангела — примерно на 60% высоты арки
      a.hy = 96 + aw * 1.29 * 0.6;
    });
    if (!on) bars.length = 0;
  }

  /* Ангел кидает слиток */
  function throwBar(side, force) {
    if (!on) return;
    var count = 0;
    for (var i = 0; i < bars.length; i++) if (bars[i].side === side) count++;
    if (count >= maxPerSide && !force) return;

    var a = angels[side];
    var size = Math.min(rand(30, 50), gutter * 0.7);
    var dir = side === 0 ? 1 : -1;
    bars.push({
      side: side,
      size: size,
      x: a.cx + dir * rand(-10, 18),
      y: a.hy,
      vx: rand(-1.4, 1.4),
      vy: rand(-3.2, -1.8),          // подбрасывает вверх, потом падает
      rot: rand(-0.4, 0.4),
      vr: rand(-0.05, 0.05),
      shine: rand(0, Math.PI * 2)
    });

    a.el.classList.remove("throw");
    void a.el.offsetWidth;
    a.el.classList.add("throw");
  }

  /* Рисуем один слиток */
  function drawBar(b) {
    var w = b.size, h = w * 0.42, t = w * 0.75;
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.rot);

    ctx.shadowColor = "rgba(255, 190, 40, 0.75)";
    ctx.shadowBlur = 18;

    var g = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
    g.addColorStop(0, "#ffe680");
    g.addColorStop(0.5, "#f5b82e");
    g.addColorStop(1, "#b9740a");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-w / 2, h / 2);
    ctx.lineTo(w / 2, h / 2);
    ctx.lineTo(t / 2, -h / 2);
    ctx.lineTo(-t / 2, -h / 2);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;

    var g2 = ctx.createLinearGradient(0, -h / 2 - h * 0.45, 0, -h / 2);
    g2.addColorStop(0, "#fff6c4");
    g2.addColorStop(1, "#ffd45a");
    ctx.fillStyle = g2;
    ctx.beginPath();
    ctx.moveTo(-t / 2, -h / 2);
    ctx.lineTo(t / 2, -h / 2);
    ctx.lineTo(t / 2 - w * 0.1, -h / 2 - h * 0.45);
    ctx.lineTo(-t / 2 + w * 0.1, -h / 2 - h * 0.45);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "rgba(120, 70, 0, 0.55)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-w / 2, h / 2); ctx.lineTo(w / 2, h / 2); ctx.lineTo(t / 2, -h / 2);
    ctx.lineTo(t / 2 - w * 0.1, -h / 2 - h * 0.45); ctx.lineTo(-t / 2 + w * 0.1, -h / 2 - h * 0.45);
    ctx.lineTo(-t / 2, -h / 2); ctx.closePath();
    ctx.moveTo(-t / 2, -h / 2); ctx.lineTo(t / 2, -h / 2);
    ctx.stroke();

    ctx.fillStyle = "rgba(130, 75, 0, 0.6)";
    ctx.font = "bold " + Math.round(h * 0.6) + "px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("G", 0, h * 0.06);

    var s = (Math.sin(b.shine) + 1) / 2;
    var sx = -w / 2 + s * w;
    var g3 = ctx.createLinearGradient(sx - 10, 0, sx + 10, 0);
    g3.addColorStop(0, "rgba(255,255,255,0)");
    g3.addColorStop(0.5, "rgba(255,255,255,0.55)");
    g3.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g3;
    ctx.beginPath();
    ctx.moveTo(-w / 2, h / 2); ctx.lineTo(w / 2, h / 2); ctx.lineTo(t / 2, -h / 2); ctx.lineTo(-t / 2, -h / 2);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  /* Искры и «+1» */
  function burst(x, y) {
    for (var i = 0; i < 22; i++) {
      var a = rand(0, Math.PI * 2), sp = rand(1.5, 5);
      parts.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1.5, life: 1, r: rand(1.5, 3.5) });
    }
    parts.push({ x: x, y: y - 10, vx: 0, vy: -1.2, life: 1, text: "+1" });
  }

  var last = 0;
  function step(now) {
    // dt = сколько «кадров по 60 fps» прошло — скорость одинакова на любом экране
    var dt = last ? Math.min((now - last) / 16.67, 3) : 1;
    last = now;
    ctx.clearRect(0, 0, W, H);

    if (on) {
      angels.forEach(function (a) {
        if (now > a.next) {
          throwBar(a.side, false);
          a.next = now + rand(2800, 4500);
        }
      });
    }

    for (var i = bars.length - 1; i >= 0; i--) {
      var b = bars[i];

      // слабое отталкивание от мышки — слиток можно поймать
      var dx = b.x - mouse.x, dy = b.y - mouse.y;
      var d = Math.sqrt(dx * dx + dy * dy);
      var R = 60;
      if (d < R && d > 0.1) {
        var f = (1 - d / R) * 0.25 * dt;
        b.vx += dx / d * f;
        b.vy += dy / d * f * 0.3;
        b.vr += (dx > 0 ? 1 : -1) * 0.002;
      }
      if (b.vx > 2) b.vx = 2;
      if (b.vx < -2) b.vx = -2;

      b.vy += 0.05 * dt;             // гравитация
      if (b.vy > 2.6) b.vy = 2.6;
      b.vx *= Math.pow(0.97, dt);
      b.vr *= Math.pow(0.985, dt);
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.rot += b.vr * dt;
      b.shine += 0.04 * dt;

      // держим слиток внутри своего бокового поля
      var pad = b.size / 2;
      if (b.side === 0) {
        if (b.x < pad) { b.x = pad; b.vx = Math.abs(b.vx) * 0.5; }
        if (b.x > gutter - pad) { b.x = gutter - pad; b.vx = -Math.abs(b.vx) * 0.5; }
      } else {
        if (b.x > W - pad) { b.x = W - pad; b.vx = -Math.abs(b.vx) * 0.5; }
        if (b.x < W - gutter + pad) { b.x = W - gutter + pad; b.vx = Math.abs(b.vx) * 0.5; }
      }

      if (b.y - b.size > H) bars.splice(i, 1);
      else drawBar(b);
    }

    for (var j = parts.length - 1; j >= 0; j--) {
      var p = parts[j];
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.life -= (p.text ? 0.02 : 0.03) * dt;
      if (!p.text) p.vy += 0.12 * dt;
      if (p.life <= 0) { parts.splice(j, 1); continue; }
      ctx.globalAlpha = p.life;
      if (p.text) {
        ctx.fillStyle = "#f5b82e";
        ctx.font = "bold 22px Segoe UI, Arial, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(p.text, p.x, p.y);
      } else {
        ctx.fillStyle = Math.random() < 0.5 ? "#ffe680" : "#f5b82e";
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    requestAnimationFrame(step);
  }

  /* Клик по слитку — собираем золото */
  function findBar(x, y) {
    for (var i = bars.length - 1; i >= 0; i--) {
      var dx = x - bars[i].x, dy = y - bars[i].y;
      var r = bars[i].size * 0.8;
      if (dx * dx + dy * dy < r * r) return i;
    }
    return -1;
  }

  function inGutter(x) { return x < gutter || x > W - gutter; }

  window.addEventListener("mousemove", function (e) {
    mouse.x = e.clientX; mouse.y = e.clientY;
    document.body.classList.toggle("gold-hover", on && inGutter(e.clientX) && findBar(e.clientX, e.clientY) !== -1);
  });
  window.addEventListener("mouseleave", function () { mouse.x = mouse.y = -999; });
  window.addEventListener("pointerdown", function (e) {
    if (!on || !inGutter(e.clientX)) return;
    var i = findBar(e.clientX, e.clientY);
    if (i === -1) return;
    burst(bars[i].x, bars[i].y);
    bars.splice(i, 1);
    setGold(gold + 1);
  });

  window.addEventListener("resize", resize);
  resize();
  requestAnimationFrame(step);

  /* ---------- Секретна кнопка в підвалі: 3 кліки поспіль → бос-файт ---------- */
  var secret = document.getElementById("secret");
  if (secret) {
    var clicks = 0, resetTimer;
    secret.addEventListener("click", function () {
      clicks++;
      clearTimeout(resetTimer);
      secret.classList.remove("c1", "c2");
      if (clicks >= 3) { location.href = "boss.html"; return; }
      secret.classList.add("c" + clicks);
      resetTimer = setTimeout(function () { clicks = 0; secret.classList.remove("c1", "c2"); }, 1500);
    });
  }
})();
