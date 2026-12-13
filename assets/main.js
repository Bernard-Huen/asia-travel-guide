(function () {
  var header = document.querySelector('.site-header');
  var toTop = document.querySelector('.to-top');
  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop;
    if (header) header.classList.toggle('scrolled', y > 8);
    if (toTop) toTop.classList.toggle('show', y > 600);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

  // Mobile menu
  var btn = document.querySelector('.menu-btn');
  var menu = document.getElementById('site-menu');
  if (btn && menu) {
    function setOpen(open) {
      menu.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? '關閉選單' : '開啟選單');
    }
    btn.addEventListener('click', function () { setOpen(!menu.classList.contains('open')); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
  }

  // Reveal on scroll (content is visible by default without JS)
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    items.forEach(function (el) { io.observe(el); });
  } else { items.forEach(function (el) { el.classList.add('in'); }); }

  // GA4 outbound + CTA tracking
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-track]');
    if (a && typeof window.gtag === 'function') {
      window.gtag('event', a.getAttribute('data-track'), { link_url: a.href, link_text: (a.textContent || '').trim().slice(0, 80) });
    }
  });

  // Lucky draw (lucky.html)
  var form = document.getElementById('draw-form');
  if (form) {
    var POOL = [
      { c: '日本', city: '京都', name: '伏見稻荷大社', wish: '生意興隆', d: '千本鳥居一路延伸上稻荷山，自古以商業繁盛、五穀豐收聞名，新年參拜人潮全日本數一數二。', href: 'japan.html' },
      { c: '日本', city: '島根', name: '出雲大社', wish: '姻緣・人緣', d: '日本最具代表性的「結緣」神社，巨型注連繩打卡一流，單身朋友必拜。', href: 'japan.html' },
      { c: '日本', city: '東京', name: '淺草寺', wish: '平安・運程', d: '東京最古老寺院，雷門大燈籠之下抽一支御神籤，睇吓2027年運勢。', href: 'japan.html' },
      { c: '日本', city: '福岡', name: '太宰府天滿宮', wish: '學業・考試', d: '供奉學問之神菅原道真，考DSE、考牌、考專業試都啱嚟祈個願。', href: 'japan.html' },
      { c: '韓國', city: '首爾', name: '曹溪寺', wish: '平安・心願', d: '韓國佛教曹溪宗總本山，位處市中心，四季掛滿彩燈，靜心祈福好地方。', href: 'korea.html' },
      { c: '韓國', city: '釜山', name: '海東龍宮寺', wish: '心想事成', d: '罕見建在海邊岩岸上的古寺，聽住海浪聲許願，日出時份最震撼。', href: 'korea.html' },
      { c: '韓國', city: '首爾', name: 'N首爾塔愛情鎖', wish: '愛情長久', d: '南山頂上掛滿情侶同心鎖，順道睇埋首爾夜景，拍拖必去。', href: 'korea.html' },
      { c: '台灣', city: '台北', name: '霞海城隍廟', wish: '姻緣', d: '大稻埕的月老廟以「靈驗」聞名，每年吸引大量港人專程求姻緣。', href: 'taiwan.html' },
      { c: '台灣', city: '台北', name: '艋舺龍山寺', wish: '綜合祈福', d: '台北最具代表性的古剎，供奉多位神明，求財、求學、求平安一次過。', href: 'taiwan.html' },
      { c: '台灣', city: '台北', name: '行天宮', wish: '事業・正財', d: '主祀關聖帝君，香火鼎盛，打工仔新年祈求事業順利的熱門之選。', href: 'taiwan.html' },
      { c: '新加坡', city: '牛車水', name: '佛牙寺龍華院', wish: '平安・健康', d: '唐風建築金碧輝煌，頂樓有寧靜的屋頂花園，牛車水行街順道參拜。', href: 'singapore.html' },
      { c: '新加坡', city: '新達城', name: '財富之泉', wish: '財運', d: '曾列入健力士紀錄的大型噴泉，依傳統繞泉三圈、輕觸泉水，寓意財源滾滾。', href: 'singapore.html' }
    ];
    var results = document.getElementById('draw-results');
    var status = document.getElementById('draw-status');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var n = parseInt((form.querySelector('input[name="trips"]:checked') || {}).value || '1', 10);
      var only = form.querySelector('#draw-country').value;
      var pool = POOL.filter(function (p) { return !only || p.c === only; });
      // Fisher–Yates shuffle
      for (var i = pool.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = pool[i]; pool[i] = pool[j]; pool[j] = t; }
      var picks = pool.slice(0, Math.min(n, pool.length));
      results.innerHTML = '';
      picks.forEach(function (p, k) {
        var li = document.createElement('li');
        li.className = 'ticket';
        li.style.animationDelay = (k * 90) + 'ms';
        li.innerHTML = '<div class="no">第 ' + (k + 1) + ' 站</div>' +
          '<h3>' + p.name + '</h3>' +
          '<div class="meta">' + p.c + '・' + p.city + '</div>' +
          '<p>' + p.d + '</p>' +
          '<span class="wish">' + p.wish + '</span> ' +
          '<a class="small" style="margin-left:.5rem;color:var(--accent-ink);font-weight:700" href="' + p.href + '">' + p.c + '攻略 →</a>';
        results.appendChild(li);
      });
      var msg = picks.length < n ? '呢個地區暫時得 ' + picks.length + ' 個開運點，全部幫你抽晒！' : '抽好喇！2027 羊年就照住呢 ' + picks.length + ' 個地方出發啦。';
      status.textContent = msg;
      if (typeof window.gtag === 'function') window.gtag('event', 'lucky_draw', { trips: n, country: only || 'all' });
    });
  }
})();
