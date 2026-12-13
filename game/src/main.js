// TIDEBREAK — boot and frame loop: canvas, campaign unlocks kept in
// local storage, pointer wiring, staged screenshot scenes and the
// headless self-test hook.
'use strict';
var TB = window.TB;

(function boot() {
  var canvas = document.getElementById('stage');
  var ctx = canvas.getContext('2d');
  var params = new URLSearchParams(window.location.search);
  var app = { screen: 'title', game: null, unlocked: 0, instant: false };
  try {
    app.unlocked = Math.min(2, parseInt(window.localStorage.getItem('tidebreak-unlocked') || '0', 10) || 0);
  } catch (e) { app.unlocked = 0; }

  app.startMission = function (index) {
    app.game = TB.newGame(index, (Date.now() % 100000) + index * 7919);
    app.screen = 'play';
  };
  app.toTitle = function () { app.screen = 'title'; };
  app.onRoundEnd = function () {
    var g = app.game;
    if (g && g.over && g.over.win) {
      app.unlocked = Math.max(app.unlocked, Math.min(2, g.missionIndex + 1));
      try { window.localStorage.setItem('tidebreak-unlocked', String(app.unlocked)); } catch (e) {}
    }
  };

  if (params.get('shot')) {
    app.game = TB.stageShot(params.get('shot'));
    app.screen = 'play';
    app.instant = true;
  } else if (params.get('selftest')) {
    var report = TB.runSelfTest();
    app.game = TB.newGame(0, 20261213);
    app.game.frozen = true;
    app.screen = 'play';
    window.__selftest = report;
    console.log('SELFTEST ' + report.passed + '/' + report.total);
    report.results.forEach(function (r) {
      console.log((r.ok ? 'PASS ' : 'FAIL ') + r.name);
    });
    document.title = 'SELFTEST ' + report.passed + '/' + report.total;
  } else {
    app.game = TB.newGame(0, 20261213);   // backdrop state for the title
  }

  function pointerPos(ev) {
    var rect = canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - rect.left) * 1280 / rect.width,
      y: (ev.clientY - rect.top) * 800 / rect.height
    };
  }
  canvas.addEventListener('mousemove', function (ev) {
    if (app.screen !== 'play') return;
    var p = pointerPos(ev);
    app.game.hover = TB.boardTileFromPx(p.x, p.y);
    TB.refreshPreview(app.game);
  });
  canvas.addEventListener('click', function (ev) {
    var p = pointerPos(ev), g = app.game;
    for (var i = g.buttons.length - 1; i >= 0; i--) {
      var b = g.buttons[i];
      if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
        TB.pressButton(g, b.id, app);
        app.onRoundEnd();
        return;
      }
    }
    if (app.screen !== 'play') return;
    var tile = TB.boardTileFromPx(p.x, p.y);
    if (tile) TB.clickTile(g, tile.x, tile.y);
    app.onRoundEnd();
  });
  window.addEventListener('keydown', function (ev) {
    if (ev.key === 'Tab' || ev.key === ' ') ev.preventDefault();
    if (app.screen === 'play') TB.handleKey(app.game, ev.key, app);
  });

  var last = performance.now();
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    var g = app.game;
    if (!g.frozen) {
      g.time += dt;
      g.fx = g.fx.filter(function (fx) { fx.age += dt; return fx.age < 0.55; });
      g.floaters = g.floaters.filter(function (f) { f.age += dt; return f.age < 1.15; });
      g.units.forEach(function (u) { if (u.flash > 0) u.flash = Math.max(0, u.flash - dt * 4); });
    }
    g.buttons = [];
    if (app.screen === 'title') {
      TB.drawTitle(ctx, g, app.unlocked);
    } else {
      TB.drawBoard(ctx, g);
      TB.drawTopBar(ctx, g);
      TB.drawRail(ctx, g);
      if (g.over) TB.drawVerdict(ctx, g);
      if (params.get('selftest')) {
        ctx.fillStyle = 'rgba(11,20,24,0.9)';
        ctx.fillRect(28, 92, 560, 44);
        ctx.fillStyle = TB.PALETTE.sonar;
        ctx.font = '900 26px system-ui, sans-serif';
        ctx.fillText('SELFTEST ' + window.__selftest.passed + '/' + window.__selftest.total, 48, 122);
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
