// 소식 사진 슬라이드
document.querySelectorAll('.carousel').forEach(function (c) {
  var imgs = c.querySelectorAll('.slides img');
  var dots = c.querySelectorAll('.dots button');
  var i = 0;
  function show(n) {
    i = (n + imgs.length) % imgs.length;
    imgs.forEach(function (im, k) { im.hidden = k !== i; });
    dots.forEach(function (d, k) { d.classList.toggle('on', k === i); });
  }
  dots.forEach(function (d, k) { d.addEventListener('click', function () { show(k); }); });
  if (imgs.length > 1) c.querySelector('.slides').addEventListener('click', function () { show(i + 1); });
});

// 사진 크게 보기 (앨범·세미나)
(function () {
  var lb = document.getElementById('lb');
  if (!lb) return;
  document.querySelectorAll('a.lightbox').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var img = a.querySelector('img');
      lb.querySelector('img').src = a.href;
      lb.querySelector('p').textContent = img ? img.alt : '';
      lb.hidden = false;
    });
  });
  lb.addEventListener('click', function () { lb.hidden = true; });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') lb.hidden = true; });
})();

// 메인 화면 가로 캐로셀 (Recent News / Publications / Seminars)
document.querySelectorAll('.hcar').forEach(function (car) {
  var track = car.querySelector('.hcar-track');
  var arrow = function (d) { return '<svg viewBox="0 0 24 24"><path fill="currentColor" d="' + (d < 0 ? 'M15.4 7.4 14 6l-6 6 6 6 1.4-1.4L10.8 12z' : 'M8.6 16.6 10 18l6-6-6-6-1.4 1.4 4.6 4.6z') + '"/></svg>'; };
  var prev = document.createElement('button'); prev.className = 'hcar-btn prev'; prev.setAttribute('aria-label', '이전'); prev.innerHTML = arrow(-1);
  var next = document.createElement('button'); next.className = 'hcar-btn next'; next.setAttribute('aria-label', '다음'); next.innerHTML = arrow(1);
  var dots = document.createElement('div'); dots.className = 'hcar-dots';
  car.appendChild(prev); car.appendChild(next); car.appendChild(dots);
  function gap() { return parseFloat(getComputedStyle(track).columnGap) || 0; }
  function step() { return track.clientWidth + gap(); }
  function pages() { return Math.max(1, Math.ceil((track.scrollWidth + gap()) / step() - 0.02)); }
  function page() { return Math.round(track.scrollLeft / step()); }
  function go(p) { track.scrollTo({ left: Math.max(0, Math.min(p, pages() - 1)) * step(), behavior: 'smooth' }); }
  function draw() {
    var n = pages(), p = page();
    if (dots.children.length !== n) {
      dots.innerHTML = '';
      for (var i = 0; i < n; i++) { (function (k) { var b = document.createElement('button'); b.setAttribute('aria-label', (k + 1) + '페이지'); b.onclick = function () { go(k); }; dots.appendChild(b); })(i); }
    }
    Array.prototype.forEach.call(dots.children, function (b, k) { b.classList.toggle('on', k === p); });
    prev.disabled = track.scrollLeft < 5;
    next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 5;
    dots.style.display = n > 1 ? '' : 'none';
  }
  prev.onclick = function () { go(page() - 1); };
  next.onclick = function () { go(page() + 1); };
  track.addEventListener('scroll', function () { clearTimeout(track._t); track._t = setTimeout(draw, 80); });
  window.addEventListener('resize', draw);
  draw();
});

// Professor / Members: Google Scholar · ResearchGate · ORCID 링크를 아이콘으로 표시
(function () {
  var ICONS = [
    { test: /scholar\.google/, label: 'Google Scholar', cls: 'gs',
      svg: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 3 1 9l11 6 9-4.9V17h2V9L12 3zm-6.8 9.2v4.1L12 20l6.8-3.7v-4.1L12 16l-6.8-3.8z"/></svg>' },
    { test: /researchgate\.net/, label: 'ResearchGate', cls: 'rg',
      svg: '<svg viewBox="0 0 24 24"><text x="12" y="16.5" text-anchor="middle" font-family="Arial, sans-serif" font-size="12" font-weight="700" fill="currentColor">R<tspan font-size="9" dy="-3">G</tspan></text></svg>' },
    { test: /orcid\.org/, label: 'ORCID', cls: 'orcid',
      svg: '<svg viewBox="0 0 24 24"><text x="12" y="16.5" text-anchor="middle" font-family="Arial, sans-serif" font-size="11.5" font-weight="700" fill="currentColor">iD</text></svg>' }
  ];
  document.querySelectorAll('.prof-info p, .person-info li').forEach(function (el) {
    if (!/Google Scholar|ResearchGate|ORCID/.test(el.textContent)) return;
    var html = '';
    el.querySelectorAll('a').forEach(function (a) {
      var ic = ICONS.filter(function (i) { return i.test.test(a.href); })[0];
      if (ic) html += '<a class="sns ' + ic.cls + '" href="' + a.href + '" target="_blank" rel="noopener" title="' + ic.label + '" aria-label="' + ic.label + '">' + ic.svg + '</a>';
    });
    if (!html) { el.remove(); return; }          // 주소가 없는 줄은 숨김
    el.innerHTML = html;
    el.classList.add('sns-row');
  });
})();
