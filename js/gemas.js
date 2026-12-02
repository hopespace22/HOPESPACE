/* HOPE SPACE · Latar bergerak yang lucu + ledakan kecil saat diketuk.
   Hanya dekorasi: tidak menyentuh data, formulir, atau navigasi. */
(function () {
  'use strict';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var COL = ['#CDBFEF', '#F2B8D6', '#F7DE96', '#B9DCC3', '#B7A5E3'];

  var SHAPES = {
    star: function (c) { return '<svg viewBox="0 0 24 24"><path d="M12 1.5c.9 5.6 4.9 9.6 10.5 10.5-5.6.9-9.6 4.9-10.5 10.5C11.1 16.9 7.1 12.9 1.5 12 7.1 11.1 11.1 7.1 12 1.5Z" fill="' + c + '"/></svg>'; },
    heart: function (c) { return '<svg viewBox="0 0 24 24"><path d="M12 21S3 15.2 3 8.6C3 5.5 5.4 3.5 7.9 3.5c1.7 0 3.2.9 4.1 2.4.9-1.5 2.4-2.4 4.1-2.4 2.5 0 4.9 2 4.9 5.1C21 15.2 12 21 12 21Z" fill="' + c + '"/></svg>'; },
    cloud: function (c) { return '<svg viewBox="0 0 40 24"><path d="M10 22a7 7 0 0 1-.6-14A9 9 0 0 1 27 6.5 7.5 7.5 0 0 1 31 22Z" fill="' + c + '"/></svg>'; },
    sprout: function (c) { return '<svg viewBox="0 0 24 24"><path d="M12 22V12" stroke="' + c + '" stroke-width="2" stroke-linecap="round" fill="none"/><path d="M12 13c0-4.4 2.8-7 8-7 0 4.4-3 7-8 7Z" fill="' + c + '"/><path d="M12 16c0-3.2-2.2-5.2-6.5-5.2 0 3.2 2.3 5.2 6.5 5.2Z" fill="' + c + '" opacity=".75"/></svg>'; },
    dot: function (c) { return '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="' + c + '"/><circle cx="8.5" cy="8.5" r="2.6" fill="#fff" opacity=".7"/></svg>'; }
  };
  var KINDS = ['star', 'heart', 'star', 'sprout', 'cloud', 'dot', 'heart'];
  function rnd(a, b) { return a + Math.random() * (b - a); }

  var layer = document.createElement('div');
  layer.className = 'gemas';
  layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML = '<span class="gemas__blob gemas__blob--1"></span><span class="gemas__blob gemas__blob--2"></span><span class="gemas__blob gemas__blob--3"></span><span class="gemas__blob gemas__blob--4"></span>';

  var count = window.innerWidth < 760 ? 9 : 16;
  for (var n = 0; n < count; n++) {
    var kind = KINDS[n % KINDS.length], color = COL[Math.floor(rnd(0, COL.length))];
    var w = kind === 'cloud' ? rnd(56, 92) : rnd(20, 38), h = kind === 'cloud' ? w * 0.6 : w;
    var item = document.createElement('span');
    item.className = 'gemas__item';
    item.style.left = rnd(2, 96) + '%';
    item.style.width = w + 'px'; item.style.height = h + 'px';
    item.style.opacity = kind === 'cloud' ? '.6' : '.95';
    var dur = rnd(20, 38);
    item.style.animationDuration = dur + 's';
    item.style.animationDelay = (-rnd(0, dur)) + 's';           // sebar sejak awal
    var inner = document.createElement('i');
    inner.style.animationDuration = rnd(3.5, 7) + 's';
    inner.style.animationDelay = (-rnd(0, 5)) + 's';
    inner.innerHTML = SHAPES[kind](color);
    item.appendChild(inner);
    layer.appendChild(item);
  }
  document.body.insertBefore(layer, document.body.firstChild);

  /* ---- ledakan hati & bintang saat mengetuk ---- */
  if (reduce) return;
  function burst(x, y, total, spread) {
    for (var i = 0; i < total; i++) {
      var p = document.createElement('span');
      p.className = 'gemas-pop';
      var a = (Math.PI * 2 * i) / total + rnd(-.3, .3), d = rnd(spread * .5, spread);
      p.style.left = x + 'px'; p.style.top = y + 'px';
      p.style.setProperty('--dx', Math.cos(a) * d + 'px');
      p.style.setProperty('--dy', (Math.sin(a) * d - spread * .35) + 'px');
      p.style.setProperty('--rot', rnd(-120, 120) + 'deg');
      p.innerHTML = SHAPES[i % 2 ? 'heart' : 'star'](COL[i % COL.length]);
      document.body.appendChild(p);
      setTimeout(function (el) { el.remove(); }.bind(null, p), 800);
    }
  }
  document.addEventListener('pointerdown', function (e) {
    if (e.button > 0) return;
    if (e.target.closest && e.target.closest('textarea, input[type="text"], input[type="radio"], select, video')) return;
    burst(e.clientX, e.clientY, 6, 46);
  }, { passive: true });

  /* ---- pesta kecil saat modul ditandai selesai ---- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#doneBtn');
    if (!b || b.disabled) return;
    var r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    burst(x, y, 22, 150);
    setTimeout(function () { burst(x, y, 16, 110); }, 180);
  });
})();
