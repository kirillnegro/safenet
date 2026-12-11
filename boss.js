/* ===== БОС-ФАЙТ: Димон Бурмалда =====
   2D-платформер. Стреляй золотом из пулемёта и победи босса.
   Управление: A/D или ← → — ходить, W / Space / ↑ — прыжок (двойной),
   S / ↓ — спрыгнуть с платформы, мышка (зажать) или K — стрелять. */
(function () {
  var cv = document.getElementById("game");
  var ctx = cv.getContext("2d");
  var overlay = document.getElementById("overlay");
  var W = 960, H = 540, GROUND = 490;

  /* ---------- Тексты UA / EN ---------- */
  var lang = localStorage.getItem("lang") === "en" ? "en" : "uk";
  var T = {
    uk: {
      title: "БОС-ФАЙТ", boss: "ДИМОН БУРМАЛДА · ШАХРАЙ",
      intro: "Димон Бурмалда видає себе за службу підтримки й виманює паролі. Зупини шахрая, поки його бот розсилає фішингові листи!",
      move: "Ходити", jump: "Стрибок (подвійний)", drop: "Зістрибнути", shoot: "Стріляти золотом",
      mouse: "Мишка (затисни) / K",
      start: "Почати бій", back: "← Назад на сайт",
      rage: "ДИМОН БУРМАЛДА ЗЛИТЬСЯ!", rage2: "ОСТАННІЙ ШАНС!",
      bot: "ФІШИНГ-БОТ", botTag: "СПІЛЬНИК БОСА", botDown: "БОТА ВИМКНЕНО!",
      win: "ПЕРЕМОГА!", winText: "Фішингову розсилку зупинено! Тунг Тунг Сахур вручив тобі підписку Claude Code за $10! Нагорода: +{g} золота. Час: {t} c.",
      lose: "ПОРАЗКА", loseText: "Димон Бурмалда виявився сильнішим. Спробуй ще раз!",
      again: "Ще раз",
      prizeSub: "Підписка · $10", prizeBanner: "ТУНГ ТУНГ САХУР ВРУЧАЄ ПРИЗ!",
      officer: "ПОЛІЦАЙ ПІСТОЛЕТОВ", officerTag: "ТВІЙ НАПАРНИК · КІБЕРПОЛІЦІЯ"
    },
    en: {
      title: "BOSS FIGHT", boss: "DIMON BURMALDA · SCAMMER",
      intro: "Dimon Burmalda poses as tech support to steal passwords. Stop the scammer and his phishing bot!",
      move: "Move", jump: "Jump (double)", drop: "Drop down", shoot: "Shoot gold",
      mouse: "Mouse (hold) / K",
      start: "Start fight", back: "← Back to site",
      rage: "DIMON BURMALDA IS ANGRY!", rage2: "LAST CHANCE!",
      bot: "PHISHING BOT", botTag: "THE BOSS'S ACCOMPLICE", botDown: "BOT OFFLINE!",
      win: "VICTORY!", winText: "The phishing campaign is over! Tung Tung Sahur gave you a $10 Claude Code subscription! Reward: +{g} gold. Time: {t} s.",
      lose: "DEFEAT", loseText: "Dimon Burmalda was stronger. Try again!",
      again: "Again",
      prizeSub: "Subscription · $10", prizeBanner: "TUNG TUNG SAHUR GIVES YOU A PRIZE!",
      officer: "OFFICER PISTOLETOV", officerTag: "YOUR PARTNER · CYBER POLICE"
    }
  }[lang];
  document.documentElement.lang = lang;

  var REWARD = 50;

  /* ---------- Картинка босса ---------- */
  var bossImg = new Image();
  bossImg.src = "photos/fun/boss.webp";
  var allyImg = new Image();          // помощник — Полицай Пистолетов
  allyImg.src = "photos/fun/pistoletov.png";

  /* ---------- Размер холста ---------- */
  function fit() {
    var s = Math.min((window.innerWidth - 24) / W, (window.innerHeight - 24) / H);
    var d = Math.min(window.devicePixelRatio || 1, 2);
    cv.style.width = W * s + "px";
    cv.style.height = H * s + "px";
    cv.width = W * d;
    cv.height = H * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
  }
  window.addEventListener("resize", fit);
  fit();

  /* ---------- Уровень ---------- */
  var platforms = [
    { x: 0,   y: GROUND, w: W,   h: 50, solid: true },
    { x: 80,  y: 385,    w: 170, h: 14 },
    { x: 395, y: 310,    w: 170, h: 14 },
    { x: 710, y: 385,    w: 170, h: 14 },
    { x: 210, y: 220,    w: 130, h: 14 },
    { x: 620, y: 220,    w: 130, h: 14 }
  ];
  var stars = [];
  for (var s = 0; s < 70; s++) stars.push({ x: Math.random() * W, y: Math.random() * 420, r: Math.random() * 1.6 + .3, t: Math.random() * 6 });

  /* ---------- Ввод ---------- */
  var keys = {}, mouse = { x: W / 2, y: H / 2, down: false }, aimByMouse = true;

  window.addEventListener("keydown", function (e) {
    var k = e.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].indexOf(k) !== -1) e.preventDefault();
    if (!keys[k]) {
      if (k === "w" || k === "arrowup" || k === " " || k === "ц") tryJump();
      if (k === "k" || k === "л") aimByMouse = false;
    }
    keys[k] = true;
  });
  window.addEventListener("keyup", function (e) { keys[e.key.toLowerCase()] = false; });

  function toCanvas(e) {
    var r = cv.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) / r.width * W;
    mouse.y = (e.clientY - r.top) / r.height * H;
  }
  cv.addEventListener("mousemove", function (e) { toCanvas(e); aimByMouse = true; });
  cv.addEventListener("mousedown", function (e) { toCanvas(e); mouse.down = true; aimByMouse = true; });
  window.addEventListener("mouseup", function () { mouse.down = false; });
  cv.addEventListener("contextmenu", function (e) { e.preventDefault(); });

  function down(list) { for (var i = 0; i < list.length; i++) if (keys[list[i]]) return true; return false; }

  /* ---------- Состояние игры ---------- */
  var state = "menu", player, boss, bullets, enemyShots, waves, parts, banners, shake, fireCd, time, endTimer, ally, cut, bot;

  function reset() {
    player = { x: 120, y: GROUND - 46, w: 30, h: 46, vx: 0, vy: 0, onGround: true, jumps: 0, hp: 5, inv: 0, aim: 0, face: 1, flash: 0 };
    boss = {
      x: 640, y: 80, w: 150, h: 267,
      hp: 400, max: 400,
      t: 0, mode: "float", modeT: 0,
      shotT: 90, slamT: 400, flash: 0, vy: 0,
      phase: 1, dead: false
    };
    bullets = []; enemyShots = []; waves = []; parts = []; banners = [];
    shake = 0; fireCd = 0; time = 0; endTimer = 0;
    ally = null; cut = null; bot = null;
  }

  function tryJump() {
    if (state !== "play") return;
    if (player.onGround || player.jumps < 2) {
      player.vy = -14;
      player.jumps = player.onGround ? 1 : player.jumps + 1;
      player.onGround = false;
      puff(player.x + player.w / 2, player.y + player.h, "#ffffff", 6);
    }
  }

  /* ---------- Частицы ---------- */
  function puff(x, y, color, n, speed) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2, sp = Math.random() * (speed || 3) + 1;
      parts.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1, life: 1, r: Math.random() * 3 + 1.5, color: color });
    }
  }

  function banner(text, size) { banners.push({ text: text, life: 1, size: size || 44 }); }

  /* ---------- Помощник: Полицай Пистолетов ----------
     Приходит, когда у игрока остаётся 2 сердечка. Стреляет золотом по боссу,
     но его пули наносят 1 урон — в 2 раза меньше, чем у игрока. */
  var ALLY_SIZE = 96;

  function callAlly() {
    if (ally) return;
    var lx = Math.max(ALLY_SIZE, Math.min(W - ALLY_SIZE, player.x + (player.x < W / 2 ? -100 : 100)));
    ally = { x: lx - ALLY_SIZE / 2, y: -ALLY_SIZE - 40, face: 1, fireCd: 30,
      flash: 0, t: 0, lx: lx, bolt: makeBolt(lx), mode: "intro", vy: 0, ring: 0, alpha: 1 };
  }

  function updateAlly(dt) {
    var a = ally;
    if (a.mode === "intro" && bot && bot.mode === "intro") return;
    a.t += dt;
    if (a.mode === "intro") {
      advanceEntrance(a, dt, ALLY_SIZE, true);
      return;
    }
    // держится рядом с игроком, со стороны, дальней от босса
    var side = player.x + player.w / 2 < boss.x + boss.w / 2 ? -1 : 1;
    var tx = player.x + player.w / 2 + side * 110 - ALLY_SIZE / 2;
    tx = Math.max(0, Math.min(W - ALLY_SIZE, tx));
    var dx = tx - a.x;
    a.x += Math.max(-4, Math.min(4, dx * .08)) * dt;
    a.face = boss.x + boss.w / 2 > a.x + ALLY_SIZE / 2 ? 1 : -1;

    // стрельба по боссу
    if (state !== "play" || boss.dead) return;
    a.fireCd -= dt;
    if (a.fireCd <= 0) {
      a.fireCd = 4.2;
      var gx = a.x + ALLY_SIZE / 2 + a.face * 34, gy = a.y + 22;   // из кулака
      var hb = bossBox();
      var ang = Math.atan2(hb.y + hb.h / 2 - gy, hb.x + hb.w / 2 - gx) + (Math.random() - .5) * .14;
      bullets.push({ x: gx, y: gy, vx: Math.cos(ang) * 14, vy: Math.sin(ang) * 14, a: ang, dmg: 1 });
      a.flash = 2;
    }
    if (a.flash > 0) a.flash -= dt;
  }

  /* ---------- Сообщник босса: Фишинг-бот ----------
     Появляется, когда у босса остаётся 50% здоровья. Эпичный выход:
     темнеет экран → удар красной молнии → бот падает с неба → ударная волна
     → карточка «СПІЛЬНИК БОСА» как в файтингах. Потом бегает по полу,
     кидает письма по дуге и иногда делает рывок (его надо перепрыгнуть). */
  var botImg = new Image(); botImg.src = "photos/fun/phishing-bot.svg";
  var KH = 132, KW = Math.round(KH * 222 / 558);
  var K = { strike: 34, drop: 44, card: 70, cardOut: 175, fight: 190 };

  function makeBolt(lx) {
    var bolt = [], x = lx, y = 0;
    while (y < GROUND) { bolt.push([x, y]); y += 24 + Math.random() * 26; x = lx + (Math.random() - .5) * 70; }
    bolt.push([lx, GROUND]);
    return bolt;
  }

  function summonBot() {
    if (bot) return;
    var lx = player.x + player.w / 2 < W / 2 ? W - 170 : 170;   // со стороны, где нет игрока
    bot = {
      mode: "intro", t: 0, lx: lx, bolt: makeBolt(lx),
      x: lx - KW / 2, y: -KH - 40, vx: 0, vy: 0,
      hp: 120, max: 120, flash: 0, face: -1, landed: false, ring: 0,
      throwT: 70, dashT: 300, modeT: 0, alpha: 1
    };
    enemyShots = [];   // сцена появления — честно убираем снаряды
  }

  // подкрашенная копия картинки (только сам бот, без прямоугольника вокруг)
  var tintCv = document.createElement("canvas"), tintCtx = tintCv.getContext("2d");
  function tintedBot(color) {
    tintCv.width = botImg.naturalWidth; tintCv.height = botImg.naturalHeight;
    tintCtx.drawImage(botImg, 0, 0);
    tintCtx.globalCompositeOperation = "source-atop";
    tintCtx.fillStyle = color;
    tintCtx.fillRect(0, 0, tintCv.width, tintCv.height);
    tintCtx.globalCompositeOperation = "source-over";
    return tintCv;
  }

  function botBox() { return { x: bot.x + 6, y: bot.y + 8, w: KW - 12, h: KH - 8 }; }

  function botHit(u) {
    if (!bot || bot.mode === "intro" || bot.mode === "dead" || bot.mode === "gone") return false;
    var b = botBox();
    if (u.x > b.x && u.x < b.x + b.w && u.y > b.y && u.y < b.y + b.h) {
      bot.hp -= u.dmg || 2;
      bot.flash = 4;
      puff(u.x, u.y, "#e5364f", 3, 3);
      if (bot.hp <= 0) {
        bot.mode = "dead"; bot.modeT = 70;
        banner(T.botDown, 34); shake = 20;
        puff(bot.x + KW / 2, bot.y + KH / 2, "#e5364f", 50, 7);
        puff(bot.x + KW / 2, bot.y + KH / 2, "#ffe680", 30, 6);
      }
      return true;
    }
    return false;
  }

  function throwEnvelope() {
    var kx = bot.x + KW / 2, ky = bot.y + 30;
    var px = player.x + player.w / 2, py = player.y + player.h / 2;
    var T0 = 48, g = .34;
    enemyShots.push({ x: kx, y: ky, vx: (px - kx) / T0, vy: (py - ky - .5 * g * T0 * T0) / T0, g: g, r: 10, t: 0, kind: "envelope" });
    puff(kx, ky, "#ffffff", 5, 2);
  }

  function advanceEntrance(k, dt, height, friendly) {
    if (k.t >= K.strike && k.t - dt < K.strike) { shake = 26; puff(k.lx, GROUND, friendly ? "#fff" : "#ff5fa2", 40, 8); }
    if (k.t >= K.drop) {
      if (!k.landed) {
        k.vy += 1.6 * dt;
        k.y += k.vy * dt;
        if (k.y + height >= GROUND) {
          k.y = GROUND - height; k.landed = true; k.ring = 1;
          shake = 34;
          puff(k.lx, GROUND, friendly ? "#fff" : "#e5364f", 50, 9);
          puff(k.lx, GROUND, friendly ? "#e4edf5" : "#c9b8a8", 40, 6);
        }
      }
    }
    if (k.ring > 0) k.ring += dt;
    if (k.t >= K.fight) { k.mode = "walk"; }
  }

  function updateBot(dt) {
    var k = bot;
    k.t += dt;
    if (k.flash > 0) k.flash -= dt;

    // босс побеждён — бот сбегает в облаке дыма
    if (boss.dead && k.mode !== "gone") {
      puff(k.x + KW / 2, k.y + KH / 2, "#888", 30, 5);
      k.mode = "gone";
      return;
    }

    if (k.mode === "intro") {
      advanceEntrance(k, dt, KH, false);
      return;
    }
    if (k.ring > 0) { k.ring += dt; if (k.ring > 60) k.ring = 0; }

    if (k.mode === "dead") {
      k.modeT -= dt; k.alpha = Math.max(0, k.modeT / 70);
      k.y -= 1.2 * dt;
      if (k.modeT <= 0) k.mode = "gone";
      return;
    }
    if (k.mode === "gone" || state !== "play") return;

    var pc = player.x + player.w / 2, kc = k.x + KW / 2;
    k.face = pc > kc ? 1 : -1;

    if (k.mode === "walk") {
      var tx = pc + (kc > pc ? 230 : -230) - KW / 2;
      tx = Math.max(0, Math.min(W - KW, tx));
      k.x += Math.max(-2.3, Math.min(2.3, (tx - k.x) * .05)) * dt;
      k.throwT -= dt;
      if (k.throwT <= 0) { throwEnvelope(); k.throwT = 95 + Math.random() * 30; }
      k.dashT -= dt;
      if (k.dashT <= 0) { k.mode = "windup"; k.modeT = 42; k.dashDir = k.face; }
    } else if (k.mode === "windup") {
      // трясётся и светится красным — предупреждение о рывке
      k.modeT -= dt;
      if (k.modeT <= 0) { k.mode = "dash"; k.modeT = 60; }
    } else if (k.mode === "dash") {
      k.x += k.dashDir * 12 * dt;
      if (Math.random() < .6) puff(k.x + KW / 2 - k.dashDir * 20, GROUND - 6, "#c9b8a8", 1, 2);
      k.modeT -= dt;
      if (k.x < 0 || k.x > W - KW || k.modeT <= 0) {
        k.x = Math.max(0, Math.min(W - KW, k.x));
        k.mode = "walk"; k.dashT = 330 + Math.random() * 120; shake = 8;
      }
    }

    if (rectHit(botBox(), player)) hurtPlayer();
  }

  function drawEnvelope(x, y, rot) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = "#ffdbe4";
    ctx.fillRect(-13, -9, 26, 18);
    ctx.strokeStyle = "#93254e";
    ctx.lineWidth = 2;
    ctx.strokeRect(-13, -9, 26, 18);
    ctx.beginPath();
    ctx.moveTo(-13, -9); ctx.lineTo(0, 1); ctx.lineTo(13, -9); ctx.stroke();
    ctx.restore();
  }

  function drawCharacter(now, k, friendly) {
    var width = friendly ? ALLY_SIZE : KW, height = friendly ? ALLY_SIZE : KH;
    var portrait = friendly ? allyImg : botImg;
    if (!k || k.mode === "gone") return;
    var aura = friendly ? "255,255,255" : "229,54,79";
    var intro = k.mode === "intro";

    // затемнение и красная пульсация во время появления
    if (intro || k.t < K.fight + 40) {
      var dk = intro ? Math.min(1, k.t / 30) : Math.max(0, 1 - (k.t - K.fight) / 40);
      ctx.save();
      ctx.fillStyle = "rgba(8,0,6," + (.68 * dk) + ")";
      ctx.fillRect(-20, -20, W + 40, H + 40);
      var v = ctx.createRadialGradient(W / 2, H / 2, 120, W / 2, H / 2, W * .7);
      v.addColorStop(0, "rgba(" + aura + ",0)");
      v.addColorStop(1, "rgba(" + aura + "," + (.45 * dk * (.7 + Math.sin(now / 120) * .3)) + ")");
      ctx.fillStyle = v;
      ctx.fillRect(-20, -20, W + 40, H + 40);
      ctx.restore();
    }

    // молния
    if (intro && k.t >= K.strike && k.t < K.strike + 26 && Math.floor(k.t / 3) % 3 !== 2) {
      ctx.save();
      if (k.t < K.strike + 5) { ctx.fillStyle = friendly ? "rgba(255,255,255,.55)" : "rgba(255,230,240,.55)"; ctx.fillRect(-20, -20, W + 40, H + 40); }
      ctx.shadowColor = friendly ? "#fff" : "#ff2a55"; ctx.shadowBlur = 30;
      [[9, friendly ? "#fff" : "#ff2a55"], [3.5, "#fff"]].forEach(function (s) {
        ctx.strokeStyle = s[1]; ctx.lineWidth = s[0];
        ctx.beginPath();
        k.bolt.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); });
        ctx.stroke();
      });
      ctx.restore();
    }

    // выжженное пятно и трещины на месте удара
    if (k.landed || (intro && k.t >= K.strike)) {
      ctx.save();
      ctx.globalAlpha = intro ? 1 : Math.max(0, 1 - (k.t - K.fight) / 120);
      ctx.strokeStyle = friendly ? "#fff" : "#ff5f7a"; ctx.lineWidth = 2; ctx.shadowColor = friendly ? "#fff" : "#ff2a55"; ctx.shadowBlur = 10;
      for (var c = 0; c < 6; c++) {
        var cx0 = k.lx, dir = c < 3 ? -1 : 1, len = 40 + (c % 3) * 30;
        ctx.beginPath(); ctx.moveTo(cx0, GROUND + 2);
        ctx.lineTo(cx0 + dir * len * .5, GROUND + 6 + (c % 3) * 5);
        ctx.lineTo(cx0 + dir * len, GROUND + 3 + (c % 3) * 9);
        ctx.stroke();
      }
      ctx.restore();
    }

    // ударная волна-кольцо при приземлении
    if (k.ring > 0 && k.ring < 60) {
      var rr = k.ring * 9;
      ctx.save();
      ctx.globalAlpha = 1 - k.ring / 60;
      ctx.strokeStyle = friendly ? "#fff" : "#ff5f7a"; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.ellipse(k.lx, GROUND, rr, rr * .22, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = friendly ? "#fff" : "#ffe680"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(k.lx, GROUND, rr * .7, rr * .16, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }

    // сам бот
    if (intro && k.t < K.drop) { /* ещё не появился */ }
    else {
      var sx = 0, sqx = 1, sqy = 1;
      if (k.mode === "windup") sx = (Math.random() - .5) * 6;
      if (k.landed && intro && k.t - K.drop < 60) {        // «пружинит» после приземления
        var q = Math.sin(Math.min(1, (k.ring) / 22) * Math.PI) * .18;
        sqx = 1 + q; sqy = 1 - q;
      }
      var lean = k.mode === "dash" ? k.dashDir * .18 : 0;
      ctx.save();
      ctx.globalAlpha = k.alpha;
      // красная аура
      var ag = ctx.createRadialGradient(k.x + width / 2, k.y + height / 2, 10, k.x + width / 2, k.y + height / 2, height * .8);
      ag.addColorStop(0, k.mode === "windup" || k.mode === "dash" ? "rgba(255,42,85,.6)" : "rgba(" + aura + ",.32)");
      ag.addColorStop(1, "rgba(" + aura + ",0)");
      ctx.fillStyle = ag;
      ctx.fillRect(k.x - height, k.y - 30, width + height * 2, height + 60);
      ctx.translate(k.x + width / 2 + sx, k.y + height);
      ctx.rotate(lean);
      ctx.scale(sqx * (k.face < 0 ? -1 : 1), sqy);
      if (portrait.complete && portrait.naturalWidth) {
        var tint = k.flash > 0 ? "rgba(255,255,255,.5)" : k.mode === "windup" ? "rgba(255,42,85," + (.35 + Math.sin(now / 40) * .15) + ")" : null;
        ctx.drawImage(tint ? tintedBot(tint) : portrait, -width / 2, -height, width, height);
      }
      ctx.restore();
      if (k.mode === "windup") {   // красная полоса — куда будет рывок
        ctx.fillStyle = "rgba(" + aura + "," + (.35 + Math.sin(now / 50) * .25) + ")";
        var wx = k.dashDir > 0 ? k.x + width : 0;
        ctx.fillRect(wx, GROUND - 5, k.dashDir > 0 ? W - wx : k.x, 5);
      }
    }

    // карточка «СПІЛЬНИК БОСА», как перед боем в файтингах
    if (intro && k.t >= K.card && k.t < K.cardOut + 20) {
      var inK = easeOutCubic(clamp01((k.t - K.card) / 18));
      var outK = clamp01((k.t - K.cardOut) / 18);
      var off = (1 - inK) * W - outK * W * 1.2;
      ctx.save();
      ctx.translate(off, 0);
      ctx.fillStyle = friendly ? "rgba(38,56,74,.95)" : "rgba(120,6,30,.92)";
      ctx.beginPath(); ctx.moveTo(0, 175); ctx.lineTo(W, 145); ctx.lineTo(W, 285); ctx.lineTo(0, 315); ctx.closePath(); ctx.fill();
      ctx.fillStyle = friendly ? "#fff" : "#ffd45a";
      ctx.fillRect(0, 170, W, 4);
      ctx.fillRect(0, 312, W, 4);
      // фото лица в рамке
      ctx.save();
      ctx.beginPath(); ctx.arc(250, 230, 58, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = "#14080c"; ctx.fillRect(190, 170, 120, 120);
      if (portrait.complete && portrait.naturalWidth) {
        var crop = friendly ? portrait.naturalWidth : 175;
        ctx.drawImage(portrait, (portrait.naturalWidth - crop) / 2, friendly ? 0 : 28, crop, crop, 192, 172, 116, 116);
      }
      ctx.restore();
      ctx.strokeStyle = friendly ? "#fff" : "#ffd45a"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(250, 230, 58, 0, Math.PI * 2); ctx.stroke();
      ctx.textAlign = "left";
      ctx.fillStyle = friendly ? "#fff" : "#ffb3c0";
      ctx.font = "800 18px Segoe UI, Arial";
      ctx.fillText(friendly ? T.officerTag : T.botTag, 330, 205);
      ctx.font = "900 40px Segoe UI, Arial";
      ctx.fillStyle = "#5a0418"; ctx.fillText(friendly ? T.officer : T.bot, 333, 253);
      ctx.fillStyle = "#fff";     ctx.fillText(friendly ? T.officer : T.bot, 330, 250);
      ctx.restore();
    }
  }

  function drawBotHud() {
    var k = bot;
    if (!k || k.mode === "gone" || k.mode === "dead" || k.t < K.cardOut) return;
    var bw = 260, bx = (W - bw) / 2, by = 46;
    ctx.fillStyle = "rgba(0,0,0,.6)";
    roundRect(bx - 3, by - 3, bw + 6, 18, 6); ctx.fill();
    ctx.fillStyle = "#c2183d";
    roundRect(bx, by, Math.max(1, bw * Math.max(0, k.hp / k.max)), 12, 5); ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = "800 10px Segoe UI, Arial";
    ctx.textAlign = "center";
    ctx.fillText(T.bot + "  " + Math.max(0, k.hp) + " / " + k.max, W / 2, by + 10);
  }

  /* ---------- Победа: Тунг Тунг Сахур спускается с облаков и вручает приз ----------
     Ангел собран из 3 картинок: тело и два крыла. Крылья вращаются вокруг плеч,
     один взмах ≈ 1.1 секунды — не быстро и не медленно. */
  var angelBody = new Image(); angelBody.src = "photos/fun/angel_body.png";
  var angelWL = new Image();   angelWL.src = "photos/fun/angel_wingL.png";
  var angelWR = new Image();   angelWR.src = "photos/fun/angel_wingR.png";
  var AW = 393, AH = 508, AS = .6;                   // размер исходника и масштаб
  var PIV_L = [190, 215], PIV_R = [266, 210];         // плечи (точки крепления крыльев)
  var FLAP = 66;                                      // кадров на один взмах
  var C = { descA: 40, descB: 230, pop: 245, fly: 330, land: 400, end: 560 };

  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function easeOutCubic(v) { return 1 - Math.pow(1 - v, 3); }
  function easeOutBack(v) { var c = 1.7; return 1 + (c + 1) * Math.pow(v - 1, 3) + c * Math.pow(v - 1, 2); }
  function easeInOut(v) { return v < .5 ? 2 * v * v : 1 - Math.pow(-2 * v + 2, 2) / 2; }

  function updateCutscene(dt) {
    cut.t += dt;
    if (!cut.bannered && cut.t >= C.pop) { cut.bannered = true; banner(T.prizeBanner, 32); }
    if (cut.t >= C.land && cut.t - dt < C.land) {
      puff(player.x + player.w / 2, player.y - 30, "#d97757", 24, 4);
      puff(player.x + player.w / 2, player.y - 30, "#ffe680", 24, 4);
    }
    if (!cut.shown && cut.t >= C.end) { cut.shown = true; showEnd(); }
  }

  // где сейчас ангел: левый верхний угол исходной картинки на холсте
  function angelPos() {
    var k = easeOutCubic(clamp01((cut.t - C.descA) / (C.descB - C.descA)));
    var ax = W / 2 - 222 * AS;
    var ayEnd = GROUND - AH * AS - 70;
    var ay = -AH * AS - 40 + (ayEnd + AH * AS + 40) * k;
    ay += Math.sin(cut.t / FLAP * Math.PI * 2) * 5 * (k > .98 ? 1 : k);   // подъём на взмахах
    return { x: ax, y: ay, k: k };
  }

  function drawCloud(cx, cy, sc, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "#ffffff";
    ctx.shadowColor = "rgba(255,240,200,.9)"; ctx.shadowBlur = 20;
    [[-70, 8, 30], [-35, -8, 38], [5, -16, 44], [45, -6, 36], [80, 8, 28], [0, 12, 46]].forEach(function (c) {
      ctx.beginPath(); ctx.arc(cx + c[0] * sc, cy + c[1] * sc, c[2] * sc, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
  }

  function drawWing(img, piv, ang, a) {
    ctx.save();
    ctx.translate(a.x + piv[0] * AS, a.y + piv[1] * AS);
    ctx.rotate(ang);
    ctx.drawImage(img, -piv[0] * AS, -piv[1] * AS, AW * AS, AH * AS);
    ctx.restore();
  }

  function drawPrize(cx, cy, sc, rot) {
    if (sc <= 0) return;
    ctx.save();
    ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(sc, sc);
    ctx.shadowColor = "#d97757"; ctx.shadowBlur = 25;
    var g = ctx.createLinearGradient(-110, -65, 110, 65);
    g.addColorStop(0, "#2a1f1b"); g.addColorStop(1, "#141012");
    ctx.fillStyle = g;
    roundRect(-110, -65, 220, 130, 16); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 4; ctx.strokeStyle = "#d97757";
    roundRect(-110, -65, 220, 130, 16); ctx.stroke();
    // звёздочка-логотип
    ctx.fillStyle = "#d97757";
    ctx.save(); ctx.translate(-72, -26);
    for (var i = 0; i < 8; i++) { ctx.rotate(Math.PI / 4); ctx.fillRect(-2, 0, 4, 16); }
    ctx.restore();
    ctx.textAlign = "left";
    ctx.fillStyle = "#fff";
    ctx.font = "900 26px Segoe UI, Arial";
    ctx.fillText("Claude", -48, -16);
    ctx.fillStyle = "#d97757";
    ctx.fillText("Code", -48, 12);
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffd45a";
    ctx.font = "800 17px Segoe UI, Arial";
    ctx.fillText(T.prizeSub, 0, 46);
    ctx.restore();
  }

  function drawCutscene(now) {
    var t = cut.t;
    if (t < C.descA - 30) return;
    var a = angelPos();
    var bodyCx = a.x + 222 * AS;

    // небесный луч
    var beamA = clamp01((t - (C.descA - 30)) / 40) * .85;
    ctx.save();
    ctx.globalAlpha = beamA * (.8 + Math.sin(now / 300) * .2);
    var bg = ctx.createLinearGradient(0, 0, 0, GROUND);
    bg.addColorStop(0, "rgba(255,244,200,.55)"); bg.addColorStop(1, "rgba(255,244,200,0)");
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(bodyCx - 60, 0); ctx.lineTo(bodyCx + 60, 0);
    ctx.lineTo(bodyCx + 220, GROUND); ctx.lineTo(bodyCx - 220, GROUND);
    ctx.closePath(); ctx.fill();
    ctx.restore();

    // перья-искорки в луче
    if (Math.random() < .25) parts.push({ x: bodyCx + (Math.random() - .5) * 260, y: a.y + Math.random() * 200, vx: 0, vy: .6, life: 1, r: Math.random() * 2 + 1, color: "#fff6d0" });

    // крылья: взмах вверх-вниз, правое — зеркально
    var flap = Math.sin(t / FLAP * Math.PI * 2);
    var ang = flap * .32 - .05;
    if (angelWL.complete) drawWing(angelWL, PIV_L, ang, a);
    if (angelWR.complete) drawWing(angelWR, PIV_R, -ang, a);

    // облако под ногами
    drawCloud(a.x + 215 * AS, a.y + 500 * AS, 1.05, .95);

    // тело
    if (angelBody.complete) ctx.drawImage(angelBody, a.x, a.y, AW * AS, AH * AS);

    // нимб
    ctx.save();
    ctx.strokeStyle = "#ffd45a"; ctx.lineWidth = 5;
    ctx.shadowColor = "#ffe680"; ctx.shadowBlur = 18 + Math.sin(now / 200) * 6;
    ctx.beginPath();
    ctx.ellipse(bodyCx + 2, a.y + 22 * AS + Math.sin(now / 400) * 2, 52 * AS, 14 * AS, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // приз: появляется у руки, летит к игроку и остаётся у него над головой
    if (t >= C.pop) {
      var hx = a.x + 150 * AS, hy = a.y + 330 * AS;
      var px = player.x + player.w / 2, py = player.y - 34;
      var cx, cy, sc, rot = 0;
      if (t < C.fly) {
        var kp = clamp01((t - C.pop) / 40);
        sc = easeOutBack(kp) * .75;
        cx = hx - 70; cy = hy - 20 + Math.sin(now / 250) * 4;
        // вращающиеся лучи за картой
        ctx.save();
        ctx.translate(cx, cy); ctx.rotate(now / 900);
        ctx.globalAlpha = .35 * kp;
        ctx.fillStyle = "#ffe680";
        for (var i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-14, 150); ctx.lineTo(14, 150); ctx.fill(); }
        ctx.restore();
      } else {
        var kf = easeInOut(clamp01((t - C.fly) / (C.land - C.fly)));
        cx = hx - 70 + (px - (hx - 70)) * kf;
        cy = hy - 20 + (py - (hy - 20)) * kf - Math.sin(kf * Math.PI) * 120;
        sc = .75 - .45 * kf;
        rot = Math.sin(kf * Math.PI) * .5;
        if (t >= C.land) { cx = px; cy = py + Math.sin(now / 300) * 3; sc = .3; rot = 0; }
      }
      drawPrize(cx, cy, sc, rot);
    }
  }

  function drawAlly() {
    var a = ally;
    if (!a || a.mode === "intro") return;
    var bob = Math.sin(a.t * .12) * 3;
    ctx.save();
    // белое сияние под ногами
    var g = ctx.createRadialGradient(a.x + ALLY_SIZE / 2, GROUND, 4, a.x + ALLY_SIZE / 2, GROUND, ALLY_SIZE * .7);
    g.addColorStop(0, "rgba(255,255,255,.45)"); g.addColorStop(1, "rgba(245,184,46,0)");
    ctx.fillStyle = g;
    ctx.fillRect(a.x - 20, GROUND - 40, ALLY_SIZE + 40, 50);
    ctx.translate(a.x + ALLY_SIZE / 2, a.y + bob);
    if (a.face < 0) ctx.scale(-1, 1);
    if (allyImg.complete && allyImg.naturalWidth) ctx.drawImage(allyImg, -ALLY_SIZE / 2, 0, ALLY_SIZE, ALLY_SIZE);
    if (a.flash > 0) {   // вспышка у кулака
      ctx.fillStyle = "#fff6c4";
      ctx.beginPath(); ctx.arc(34, 22, 7, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  /* ---------- Логика ---------- */
  function hurtPlayer() {
    if (player.inv > 0 || state !== "play" || (ally && ally.mode === "intro")) return;
    player.hp--;
    player.inv = 70;
    player.vy = -8;
    shake = 12;
    puff(player.x + player.w / 2, player.y + player.h / 2, "#e5364f", 18, 4);
    if (player.hp === 2) callAlly();
    if (player.hp <= 0) { state = "lose"; endTimer = 60; puff(player.x + 15, player.y + 20, "#e5364f", 40, 6); }
  }

  function rectHit(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }

  function bossBox() { return { x: boss.x + 18, y: boss.y + 20, w: boss.w - 36, h: boss.h - 30 }; }

  function updatePlayer(dt) {
    var p = player;
    var dir = (down(["d", "arrowright", "в"]) ? 1 : 0) - (down(["a", "arrowleft", "ф"]) ? 1 : 0);
    p.vx = dir * 5.2;
    if (dir) p.face = dir;

    p.vy += 0.75 * dt;
    if (p.vy > 16) p.vy = 16;

    p.x += p.vx * dt;
    if (p.x < 0) p.x = 0;
    if (p.x > W - p.w) p.x = W - p.w;

    var prevBottom = p.y + p.h;
    p.y += p.vy * dt;
    p.onGround = false;
    var dropping = down(["s", "arrowdown", "ы", "і"]);
    platforms.forEach(function (pl) {
      if (p.vy >= 0 && prevBottom <= pl.y + 1 && p.y + p.h >= pl.y &&
          p.x + p.w > pl.x && p.x < pl.x + pl.w && (pl.solid || !dropping)) {
        p.y = pl.y - p.h; p.vy = 0; p.onGround = true; p.jumps = 0;
      }
    });

    // прицел
    var cx = p.x + p.w / 2, cy = p.y + 20;
    if (aimByMouse) p.aim = Math.atan2(mouse.y - cy, mouse.x - cx);
    else p.aim = p.face > 0 ? 0 : Math.PI;
    if (Math.cos(p.aim) !== 0) p.face = Math.cos(p.aim) > 0 ? 1 : -1;

    // пулемёт
    fireCd -= dt;
    if ((mouse.down || down(["k", "л"])) && fireCd <= 0) {
      fireCd = 4.2;   // ~14 выстрелов в секунду
      var a = p.aim + (Math.random() - .5) * .12;
      var gx = cx + Math.cos(p.aim) * 30, gy = cy + Math.sin(p.aim) * 30;
      bullets.push({ x: gx, y: gy, vx: Math.cos(a) * 15, vy: Math.sin(a) * 15, a: a });
      p.flash = 2;
      p.x -= Math.cos(p.aim) * .6;   // небольшая отдача
    }
    if (p.flash > 0) p.flash -= dt;
    if (p.inv > 0) p.inv -= dt;
  }

  function fireAtPlayer(count, spread, speed) {
    var bx = boss.x + boss.w / 2, by = boss.y + boss.h * .62;   // изо рта
    var a0 = Math.atan2(player.y + 20 - by, player.x + 15 - bx);
    for (var i = 0; i < count; i++) {
      var a = a0 + (i - (count - 1) / 2) * spread;
      enemyShots.push({ x: bx, y: by, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, r: 11, t: 0 });
    }
    puff(bx, by, "#ff5fa2", 6);
  }

  function updateBoss(dt) {
    var b = boss;
    b.t += dt / 60;
    if (b.flash > 0) b.flash -= dt;

    // фазы
    var ratio = b.hp / b.max;
    if (b.phase === 1 && ratio <= .5) { b.phase = 2; summonBot(); }   // на 50% приходит сообщник
    // пока бот эпично появляется — босс просто парит и не атакует
    if (bot && bot.mode === "intro") {
      b.x += (W / 2 - b.w / 2 - b.x) * .02 * dt;
      b.y += (40 - b.y) * .05 * dt;
      if (b.mode !== "float") { b.mode = "float"; }
      return;
    }
    if (b.phase === 2 && ratio <= .2) { b.phase = 3; banner(T.rage2); shake = 18; }

    if (b.mode === "float") {
      var tx = W / 2 - b.w / 2 + Math.sin(b.t * (.5 + b.phase * .15)) * 330;
      var ty = 50 + Math.sin(b.t * 1.4) * 35;
      b.x += (tx - b.x) * .035 * dt;
      b.y += (ty - b.y) * .05 * dt;

      b.shotT -= dt;
      if (b.shotT <= 0) {
        if (b.phase === 1) { fireAtPlayer(1, 0, 5.5); b.shotT = 70; }
        // после 50% босс слабее: реже стреляет и меньше шаров (зато рядом бот)
        else if (b.phase === 2) { fireAtPlayer(2, .26, 5.5); b.shotT = 80; }
        else { fireAtPlayer(3, .22, 6); b.shotT = 62; }
      }

      b.slamT -= dt;
      if (b.slamT <= 0) { b.mode = "aim"; b.modeT = 45; }
    } else if (b.mode === "aim") {
      // зависает над игроком и трясётся — предупреждение
      var ax = player.x + player.w / 2 - b.w / 2;
      b.x += (ax - b.x) * .12 * dt;
      b.y += (-30 - b.y) * .1 * dt;
      b.modeT -= dt;
      if (b.modeT <= 0) { b.mode = "drop"; b.vy = 4; }
    } else if (b.mode === "drop") {
      b.vy += 1.4 * dt;
      b.y += b.vy * dt;
      if (b.y + b.h >= GROUND) {
        b.y = GROUND - b.h;
        b.mode = "land"; b.modeT = 55;
        shake = 22;
        var sp = b.phase === 1 ? 7 : 6.5;
        waves.push({ x: b.x + b.w / 2, dir: -1, sp: sp, life: 1 });
        waves.push({ x: b.x + b.w / 2, dir: 1, sp: sp, life: 1 });
        puff(b.x + b.w / 2, GROUND, "#f5b82e", 30, 6);
      }
    } else if (b.mode === "land") {
      b.modeT -= dt;
      if (b.modeT <= 0) { b.mode = "float"; b.slamT = b.phase === 1 ? 420 : b.phase === 2 ? 460 : 360; b.shotT = 40; }
    }

    if (!b.dead && rectHit(bossBox(), player)) hurtPlayer();
  }

  function update(dt) {
    if (state === "play") time += dt / 60;
    if (state === "play" || state === "lose") updatePlayerIfAlive(dt);
    if (state === "play" && !(ally && ally.mode === "intro")) updateBoss(dt);
    if (ally) updateAlly(dt);
    if (bot) updateBot(dt);

    // золотые пули
    for (var i = bullets.length - 1; i >= 0; i--) {
      var u = bullets[i];
      u.x += u.vx * dt; u.y += u.vy * dt;
      if (botHit(u)) { bullets.splice(i, 1); continue; }
      var hb = bossBox();
      if (!boss.dead && u.x > hb.x && u.x < hb.x + hb.w && u.y > hb.y && u.y < hb.y + hb.h) {
        boss.hp -= u.dmg || 2;   // пуля игрока — 2 урона, пуля Пистолетова — 1
        boss.flash = 4;
        puff(u.x, u.y, Math.random() < .5 ? "#ffe680" : "#f5b82e", 4, 3);
        bullets.splice(i, 1);
        if (boss.hp <= 0 && state === "play") win();
        continue;
      }
      if (u.x < -20 || u.x > W + 20 || u.y < -20 || u.y > H + 20) bullets.splice(i, 1);
    }

    // снаряды босса
    for (var j = enemyShots.length - 1; j >= 0; j--) {
      var e = enemyShots[j];
      if (e.g) e.vy += e.g * dt;   // письма бота летят по дуге
      e.x += e.vx * dt; e.y += e.vy * dt; e.t += dt;
      var px = player.x + player.w / 2, py = player.y + player.h / 2;
      if (Math.abs(e.x - px) < e.r + 12 && Math.abs(e.y - py) < e.r + 20) { hurtPlayer(); enemyShots.splice(j, 1); continue; }
      if (e.x < -30 || e.x > W + 30 || e.y < -30 || e.y > H + 30) enemyShots.splice(j, 1);
    }

    // ударные волны
    for (var k = waves.length - 1; k >= 0; k--) {
      var w = waves[k];
      w.x += w.dir * w.sp * dt;
      if (w.x < -40 || w.x > W + 40) { waves.splice(k, 1); continue; }
      if (player.y + player.h > GROUND - 34 && Math.abs(player.x + player.w / 2 - w.x) < 22) hurtPlayer();
    }

    // частицы
    for (var m = parts.length - 1; m >= 0; m--) {
      var p = parts[m];
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += .15 * dt; p.life -= .025 * dt;
      if (p.life <= 0) parts.splice(m, 1);
    }
    for (var n = banners.length - 1; n >= 0; n--) { banners[n].life -= .008 * dt; if (banners[n].life <= 0) banners.splice(n, 1); }

    if (shake > 0) shake -= dt;

    // взрыв босса после победы
    if (state === "win") {
      if (Math.random() < .5) puff(boss.x + Math.random() * boss.w, boss.y + Math.random() * boss.h, Math.random() < .5 ? "#f5b82e" : "#e5364f", 6, 5);
      boss.y += 1.5 * dt;
    }
    if (endTimer > 0) { endTimer -= dt; if (endTimer <= 0) showEnd(); }
    if (cut) updateCutscene(dt);
  }

  function updatePlayerIfAlive(dt) { if (player.hp > 0) updatePlayer(dt); }

  function win() {
    boss.dead = true;
    state = "win";
    endTimer = 0;
    cut = { t: 0, shown: false, bannered: false };   // ангел спускается с наградой
    shake = 30;
    enemyShots = []; waves = [];
    puff(boss.x + boss.w / 2, boss.y + boss.h / 2, "#f5b82e", 80, 9);
    var g = parseInt(localStorage.getItem("gold") || "0", 10) || 0;
    localStorage.setItem("gold", g + REWARD);
  }

  /* ---------- Отрисовка ---------- */
  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawBg(now) {
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#14081f");
    g.addColorStop(1, boss && boss.phase > 1 ? "#3a0712" : "#1d0b10");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    stars.forEach(function (s) {
      ctx.globalAlpha = .4 + Math.sin(now / 500 + s.t) * .3;
      ctx.fillStyle = "#fff";
      ctx.fillRect(s.x, s.y, s.r, s.r);
    });
    ctx.globalAlpha = 1;
    // колонны на фоне
    ctx.fillStyle = "rgba(255,255,255,.04)";
    for (var i = 0; i < 6; i++) ctx.fillRect(40 + i * 175, 120, 34, GROUND - 120);
  }

  function drawPlatforms() {
    platforms.forEach(function (p) {
      if (p.solid) {
        var g = ctx.createLinearGradient(0, p.y, 0, H);
        g.addColorStop(0, "#2b2233"); g.addColorStop(1, "#120d18");
        ctx.fillStyle = g;
        ctx.fillRect(p.x, p.y, p.w, H - p.y);
        ctx.fillStyle = "#f5b82e";
        ctx.fillRect(p.x, p.y, p.w, 4);
      } else {
        ctx.fillStyle = "#2b2233";
        roundRect(p.x, p.y, p.w, p.h, 6); ctx.fill();
        ctx.fillStyle = "#f5b82e";
        ctx.fillRect(p.x + 4, p.y, p.w - 8, 3);
      }
    });
  }

  function drawGoldBar(x, y, a, w) {
    var h = w * .45;
    ctx.save();
    ctx.translate(x, y); ctx.rotate(a);
    var g = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
    g.addColorStop(0, "#fff0a0"); g.addColorStop(.5, "#f5b82e"); g.addColorStop(1, "#b9740a");
    ctx.fillStyle = g;
    ctx.shadowColor = "#f5b82e"; ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.moveTo(-w / 2, h / 2); ctx.lineTo(w / 2, h / 2); ctx.lineTo(w * .38, -h / 2); ctx.lineTo(-w * .38, -h / 2);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function drawPlayer() {
    var p = player;
    if (p.hp <= 0) return;
    if (p.inv > 0 && Math.floor(p.inv / 4) % 2 === 0) return;   // мигание после удара
    var cx = p.x + p.w / 2;
    ctx.save();

    // ноги
    ctx.fillStyle = "#111";
    var step = p.onGround && p.vx ? Math.sin(time * 18) * 4 : 0;
    ctx.fillRect(p.x + 6, p.y + 36, 7, 10 + step);
    ctx.fillRect(p.x + 17, p.y + 36, 7, 10 - step);
    // пиджак
    ctx.fillStyle = "#1b1b24";
    roundRect(p.x + 2, p.y + 16, p.w - 4, 24, 5); ctx.fill();
    // рубашка и галстук
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.moveTo(cx - 6, p.y + 16); ctx.lineTo(cx + 6, p.y + 16); ctx.lineTo(cx, p.y + 28); ctx.fill();
    ctx.fillStyle = "#111";
    ctx.fillRect(cx - 1.5, p.y + 18, 3, 12);
    // голова
    ctx.fillStyle = "#d9a679";
    ctx.beginPath(); ctx.arc(cx, p.y + 9, 10, 0, Math.PI * 2); ctx.fill();
    // волосы
    ctx.fillStyle = "#1a1210";
    ctx.beginPath(); ctx.arc(cx, p.y + 6, 10.5, Math.PI, 0); ctx.fill();
    // пиксельные очки
    ctx.fillStyle = "#000";
    ctx.fillRect(cx - 10, p.y + 7, 20, 5);
    ctx.fillStyle = "#fff";
    ctx.fillRect(cx - 8 + (p.face > 0 ? 2 : 0), p.y + 8, 2, 2);
    ctx.fillRect(cx + 2 + (p.face > 0 ? 2 : 0), p.y + 8, 2, 2);

    // золотой пулемёт
    ctx.translate(cx, p.y + 22);
    ctx.rotate(p.aim);
    if (Math.cos(p.aim) < 0) ctx.scale(1, -1);
    var g = ctx.createLinearGradient(0, -6, 0, 6);
    g.addColorStop(0, "#ffe680"); g.addColorStop(1, "#b9740a");
    ctx.fillStyle = g;
    roundRect(4, -6, 22, 12, 3); ctx.fill();        // корпус
    ctx.fillRect(24, -3, 14, 6);                     // ствол
    ctx.fillStyle = "#7a4a05";
    ctx.fillRect(10, 5, 5, 8);                       // магазин
    if (p.flash > 0) {                               // вспышка выстрела
      ctx.fillStyle = "#fff6c4";
      ctx.beginPath(); ctx.arc(42, 0, 7, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawBoss(now) {
    var b = boss;
    if (!b) return;
    ctx.save();
    var sx = b.mode === "aim" ? (Math.random() - .5) * 6 : 0;
    var x = b.x + sx, y = b.y;

    // аура
    var aura = ctx.createRadialGradient(x + b.w / 2, y + b.h / 2, 20, x + b.w / 2, y + b.h / 2, b.w);
    aura.addColorStop(0, b.phase > 1 ? "rgba(229,54,79,.55)" : "rgba(255,95,162,.35)");
    aura.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = aura;
    ctx.fillRect(x - b.w / 2, y - 40, b.w * 2, b.h + 80);

    // предупреждение перед ударом
    if (b.mode === "aim") {
      ctx.fillStyle = "rgba(229,54,79," + (.35 + Math.sin(now / 50) * .25) + ")";
      ctx.fillRect(x, GROUND - 6, b.w, 6);
    }

    if (b.dead) ctx.globalAlpha = Math.max(0, 1 - (cut ? cut.t : 110) / 110);
    roundRect(x, y, b.w, b.h, 18);
    ctx.save();
    ctx.clip();
    if (bossImg.complete && bossImg.naturalWidth) {
      // обрезаем фото под рамку босса без растягивания (лицо слева, поэтому сдвиг к левому краю)
      var iw = bossImg.naturalWidth, ih = bossImg.naturalHeight, r = b.w / b.h;
      var sw = iw, sh = ih;
      if (iw / ih > r) sw = ih * r; else sh = iw / r;
      var sx = (iw - sw) * 0.15, sy = (ih - sh) * 0.5;
      ctx.drawImage(bossImg, sx, sy, sw, sh, x, y, b.w, b.h);
    }
    else { ctx.fillStyle = "#7a4a3a"; ctx.fillRect(x, y, b.w, b.h); }
    if (b.phase > 1) { ctx.fillStyle = "rgba(229,54,79," + (b.phase === 3 ? .3 : .18) + ")"; ctx.fillRect(x, y, b.w, b.h); }
    if (b.flash > 0) { ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.fillRect(x, y, b.w, b.h); }
    ctx.restore();
    ctx.lineWidth = 4;
    ctx.strokeStyle = b.phase > 1 ? "#e5364f" : "#ff5fa2";
    roundRect(x, y, b.w, b.h, 18); ctx.stroke();
    ctx.restore();
  }

  function drawShots(now) {
    bullets.forEach(function (u) { drawGoldBar(u.x, u.y, u.a, 16); });

    enemyShots.forEach(function (e) {
      if (e.kind === "envelope") { drawEnvelope(e.x, e.y, e.t * .25); return; }
      var radius = e.r + 5;
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.rotate((e.t || 0) * 0.04);
      ctx.beginPath();
      ctx.moveTo(0, -radius);
      ctx.lineTo(radius * 0.8, 0);
      ctx.lineTo(0, radius);
      ctx.lineTo(-radius * 0.8, 0);
      ctx.closePath();
      ctx.shadowColor = "#aa66ff";
      ctx.shadowBlur = 8;
      ctx.fillStyle = "#9555e7";
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "#edcaff";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -radius);
      ctx.lineTo(0, radius * 0.25);
      ctx.lineTo(-radius * 0.8, 0);
      ctx.closePath();
      ctx.fillStyle = "#f6daff";
      ctx.fill();
      ctx.restore();
    });

    waves.forEach(function (w) {
      var h = 34 + Math.sin(now / 40) * 4;
      var g = ctx.createLinearGradient(0, GROUND - h, 0, GROUND);
      g.addColorStop(0, "rgba(245,184,46,0)"); g.addColorStop(1, "rgba(245,184,46,.95)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(w.x - 22, GROUND); ctx.quadraticCurveTo(w.x, GROUND - h * 2, w.x + 22, GROUND);
      ctx.fill();
    });

    parts.forEach(function (p) {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  function drawHud() {
    if (!boss) return;
    // полоска здоровья босса
    var bw = 520, bx = (W - bw) / 2, by = 18;
    ctx.fillStyle = "rgba(0,0,0,.6)";
    roundRect(bx - 4, by - 4, bw + 8, 26, 8); ctx.fill();
    var r = Math.max(0, boss.hp / boss.max);
    var g = ctx.createLinearGradient(bx, 0, bx + bw, 0);
    g.addColorStop(0, "#e5364f"); g.addColorStop(1, "#ff5fa2");
    ctx.fillStyle = g;
    roundRect(bx, by, Math.max(1, bw * r), 18, 6); ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = "800 13px Segoe UI, Arial";
    ctx.textAlign = "center";
    ctx.fillText(T.boss + "  " + Math.max(0, boss.hp) + " / " + boss.max, W / 2, by + 14);

    drawBotHud();

    // сердечки игрока
    for (var i = 0; i < 5; i++) {
      ctx.fillStyle = i < player.hp ? "#e5364f" : "rgba(255,255,255,.2)";
      var hx = 24 + i * 30, hy = 26;
      ctx.beginPath();
      ctx.moveTo(hx, hy + 8);
      ctx.bezierCurveTo(hx - 14, hy - 2, hx - 6, hy - 12, hx, hy - 4);
      ctx.bezierCurveTo(hx + 6, hy - 12, hx + 14, hy - 2, hx, hy + 8);
      ctx.fill();
    }

    // таймер
    ctx.textAlign = "right";
    ctx.fillStyle = "#ffd45a";
    ctx.font = "800 16px Segoe UI, Arial";
    ctx.fillText(time.toFixed(1) + " s", W - 20, 33);

    // баннеры фаз
    banners.forEach(function (b) {
      ctx.globalAlpha = Math.min(1, b.life * 2);
      ctx.textAlign = "center";
      ctx.font = "900 " + b.size + "px Segoe UI, Arial";
      ctx.fillStyle = "#8a1030";
      ctx.fillText(b.text, W / 2 + 3, H / 2 - 40 + 3);
      ctx.fillStyle = "#ffd45a";
      ctx.fillText(b.text, W / 2, H / 2 - 40);
    });
    ctx.globalAlpha = 1;
  }

  /* ---------- Экраны меню / победы / поражения ---------- */
  function showMenu() {
    overlay.hidden = false;
    overlay.innerHTML =
      '<img class="boss-pic" src="photos/fun/boss.webp" alt="">' +
      '<h1>' + T.title + '</h1>' +
      '<p>' + T.intro + '</p>' +
      '<div class="keys">' +
        '<b>A / D, ← →</b><span>' + T.move + '</span>' +
        '<b>W / Space / ↑</b><span>' + T.jump + '</span>' +
        '<b>S / ↓</b><span>' + T.drop + '</span>' +
        '<b>' + T.mouse + '</b><span>' + T.shoot + '</span>' +
      '</div>' +
      '<div class="row"><button class="btn" id="go">' + T.start + '</button>' +
      '<a class="btn ghost" href="main.html">' + T.back + '</a></div>';
    document.getElementById("go").onclick = start;
  }

  function showEnd() {
    var won = state === "win";
    overlay.hidden = false;
    overlay.innerHTML =
      '<h1>' + (won ? T.win : T.lose) + '</h1>' +
      (won ? '<div class="prize-card"><b>✳ Claude <span>Code</span></b><small>' + T.prizeSub + '</small></div>' : '') +
      '<p>' + (won ? T.winText.replace("{g}", REWARD).replace("{t}", time.toFixed(1)) : T.loseText) + '</p>' +
      '<div class="row"><button class="btn" id="go">' + T.again + '</button>' +
      '<a class="btn ghost" href="main.html">' + T.back + '</a></div>';
    document.getElementById("go").onclick = start;
  }

  function start() {
    reset();
    overlay.hidden = true;
    state = "play";
    mouse.down = false;
  }

  /* ---------- Главный цикл ---------- */
  var last = 0;
  function loop(now) {
    var dt = last ? Math.min((now - last) / 16.67, 3) : 1;
    last = now;
    if (state !== "menu") update(dt);

    ctx.save();
    if (shake > 0) ctx.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake);
    drawBg(now);
    drawPlatforms();
    if (boss) drawBoss(now);
    drawAlly();
    if (player) drawPlayer();
    if (player) drawShots(now);
    if (bot) drawCharacter(now, bot, false);
    if (ally && ally.mode === "intro" && !(bot && bot.mode === "intro") && state === "play") drawCharacter(now, ally, true);
    if (cut) drawCutscene(now);
    ctx.restore();
    if (state !== "menu") drawHud();

    requestAnimationFrame(loop);
  }

  reset();
  showMenu();
  requestAnimationFrame(loop);
})();
