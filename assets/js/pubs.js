/* Publications: 논문 목록 + 펼쳐 보는 Analysis & Search
   데이터: _data/publications.yml, _data/keywords.yml (페이지에 JSON으로 들어옵니다) */
(function () {
  var SECTIONS = window.PUB_DATA || [];
  var KEYWORDS = window.PUB_KEYWORDS || [];
  var CAT_LABEL = { 'int-journals': 'SCI', 'korean-journals': 'KCI', 'proceedings': 'Proceedings', 'books-and-chapters': 'Books' };
  var CAT_COLOR = { 'int-journals': '#1f5fa8', 'korean-journals': '#6aa84f', 'proceedings': '#e69138', 'books-and-chapters': '#8e7cc3' };

  /* ---------- 1. 논문 한 줄을 저자 / 제목 / 저널 / 연도로 나누기 ---------- */
  var tmp = document.createElement('div');
  function plain(html) { tmp.innerHTML = html; return (tmp.textContent || '').replace(/\s+/g, ' ').trim(); }
  var EN_NAME = /^(and\s+)?(([A-ZÀ-Ž]\.\s?)+|[A-Z]\s)([A-Z]\.?\s)?((van den|van|de|von)\s)?[A-ZÀ-Ž][A-Za-zÀ-ž'\-]+(\s[A-ZÀ-Ž][A-Za-zÀ-ž'\-]+)?\s?†?$/;
  var KO_NAME = /^[가-힣]{2,4}\s?†?$/;
  function isName(t) { t = t.trim(); return EN_NAME.test(t) || KO_NAME.test(t) || t === 'et al.'; }

  function parse(html) {
    var text = plain(html);
    var tokens = text.split(/,\s*/);
    var n = 0;
    while (n < tokens.length - 1 && isName(tokens[n])) n++;
    var authors = tokens.slice(0, n).map(function (a) { return a.replace(/^and\s+/, '').replace('†', '').trim(); });
    var rest = tokens.slice(n).join(', ');
    var venue = '';
    var m = html.match(/<i>([\s\S]*?)<\/i>/);
    if (m) venue = plain(m[1]);
    if (!venue) { var v = rest.match(/,\s*([^,]+?),\s*(Vol\.|vol\.|no\.|pp\.)/); if (v) venue = v[1]; }
    var title;
    if (venue && rest.indexOf(venue) > 0) title = rest.slice(0, rest.indexOf(venue)).replace(/[,\s]+$/, '');
    else { var parts = rest.split(/,\s*/); title = parts[0]; if (!venue) venue = parts[1] || ''; }
    return { authors: authors, title: title, venue: venue.replace(/[,.\s]+$/, '').trim(), text: text };
  }

  /* ---------- 2. 키워드 사전 → 정규식 ---------- */
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  KEYWORDS.forEach(function (k, i) {
    k.id = i;
    k.res = (k.match || []).map(function (term) {
      term = String(term);
      if (/^[\x00-\x7F]+$/.test(term)) {
        if (term.length <= 3) return new RegExp('(^|[^A-Za-z])' + esc(term) + '([^A-Za-z]|$)');      // AI, VR, GIS: 대소문자 구분
        return new RegExp('(^|[^A-Za-z])' + esc(term), 'i');
      }
      return new RegExp(esc(term));
    });
  });
  var KW_BY_NAME = {};
  KEYWORDS.forEach(function (k) { KW_BY_NAME[k.name.toLowerCase()] = k; if (k.ko) KW_BY_NAME[k.ko] = k; });

  /* ---------- 3. 전체 논문 목록 만들기 ---------- */
  var PAPERS = [];
  SECTIONS.forEach(function (sec) {
    (sec.years || []).forEach(function (y) {
      (y.items || []).forEach(function (it) {
        var html = typeof it === 'string' ? it : (it.text || '');
        if (!html) return;
        var p = parse(html);
        p.links = [];
        p.html = html.replace(/\s*<a [^>]*href="([^"]+)"[^>]*>(?:<b>)?\s*(Link|DOI|doi)\s*(?:<\/b>)?<\/a>\.?/g, function (m, href) { p.links.push(href); return ''; }).replace(/\s+$/, '');
        if (typeof it === 'object' && it.doi) p.links.unshift(/^https?:/.test(it.doi) ? it.doi : 'https://doi.org/' + it.doi);
        p.image = (typeof it === 'object' && it.image) || '';
        p.cat = sec.slug; p.catLabel = CAT_LABEL[sec.slug] || sec.button;
        var ym = p.text.replace(/ISBN[^)]*/gi, '').match(/(?:^|[^0-9])((?:19|20)\d{2})(?![0-9])/g);
        p.year = y.year || (ym ? +ym[0].replace(/\D/g, '') : null);
        var hay = p.title + ' ' + p.venue;
        var set = {};
        KEYWORDS.forEach(function (k) { if (k.res.some(function (r) { return r.test(hay); })) set[k.id] = 1; });
        ((typeof it === 'object' && it.keywords) || []).forEach(function (name) {
          var k = KW_BY_NAME[String(name).toLowerCase()] || KW_BY_NAME[name];
          if (k) set[k.id] = 1;
        });
        p.kws = Object.keys(set).map(Number);
        p.id = PAPERS.length;
        PAPERS.push(p);
      });
    });
  });

  /* ---------- 4. 공통 ---------- */
  var $ = function (id) { return document.getElementById(id); };
  var cats = SECTIONS.map(function (s) { return s.slug; });
  var years = PAPERS.map(function (p) { return p.year; }).filter(Boolean);
  var minY = Math.min.apply(null, years), maxY = Math.max.apply(null, years);
  var ANALYSIS = !!$('px-analysis');          // Analysis 페이지인지
  var state = { q: '', field: 'all', cats: {}, from: minY, to: maxY, kws: [] };
  cats.forEach(function (c) { state.cats[c] = true; });

  function fieldText(p, f) {
    if (f === 'title') return p.title;
    if (f === 'authors') return p.authors.join(', ');
    if (f === 'venue') return p.venue;
    if (f === 'keywords') return p.kws.map(function (i) { return KEYWORDS[i].name + ' ' + (KEYWORDS[i].ko || ''); }).join(' ');
    return p.text + ' ' + fieldText(p, 'keywords');
  }
  function matches(p, ignoreKw) {
    if (!state.cats[p.cat]) return false;
    if (p.year && (p.year < state.from || p.year > state.to)) return false;
    if (!ignoreKw && state.kws.some(function (k) { return p.kws.indexOf(k) < 0; })) return false;
    if (state.q) {
      var hay = fieldText(p, state.field).toLowerCase();
      var terms = state.q.toLowerCase().split(/\s+/).filter(Boolean);
      if (!terms.every(function (t) { return hay.indexOf(t) >= 0; })) return false;
    }
    return true;
  }
  function chip(k, extra) {
    if (k.type === 'method') return '<span class="kw method static">' + k.name + (extra || '') + '</span>';
    return '<button type="button" class="kw ' + k.type + (state.kws.indexOf(k.id) >= 0 ? ' sel' : '') + '" data-kw="' + k.id + '">' + k.name + (extra || '') + '</button>';
  }
  function toggleKw(id) {
    var i = state.kws.indexOf(id);
    if (i >= 0) state.kws.splice(i, 1); else state.kws.push(id);
    update();
  }
  function highlight(root) {
    if (!state.q) return;
    var terms = state.q.split(/\s+/).filter(Boolean).map(esc);
    if (!terms.length) return;
    var re = new RegExp('(' + terms.join('|') + ')', 'gi');
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    var nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (n) {
      if (n.parentNode.closest('.px-meta')) return;
      if (!re.test(n.nodeValue)) return; re.lastIndex = 0;
      var span = document.createElement('span');
      span.innerHTML = n.nodeValue.replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }).replace(re, '<mark>$1</mark>');
      n.parentNode.replaceChild(span, n);
    });
  }

  /* ---------- 5. 논문 목록 (두 페이지 공통) ---------- */
  function renderResults(list) {
    if ($('px-count')) $('px-count').innerHTML = '검색 결과 <b>' + list.length + '</b>편 <span>/ 전체 ' + PAPERS.length + '편</span>';
    if ($('px-active')) $('px-active').innerHTML = state.kws.map(function (id) { return chip(KEYWORDS[id], ' ✕'); }).join('');
    var html = '';
    SECTIONS.forEach(function (sec) {
      var total = PAPERS.filter(function (p) { return p.cat === sec.slug; }).length;
      var mine = list.filter(function (p) { return p.cat === sec.slug; });
      var cnt = mine.length === total ? total + '편' : mine.length + ' / ' + total + '편';
      html += '<div class="px-sec" id="px-sec-' + sec.slug + '"><p class="px-cathead"><i class="sq" style="background:' + CAT_COLOR[sec.slug] + '"></i>' + sec.title + ' <span class="px-catn">' + cnt + '</span>' +
        '<button type="button" class="px-top" title="맨 위로" aria-label="맨 위로"><svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 4l-7 7 1.4 1.4L11 7.8V20h2V7.8l4.6 4.6L19 11z"/></svg></button></p>';
      if (sec.note && mine.length) html += '<p class="px-note">' + sec.note + '</p>';
      if (!state.cats[sec.slug]) { html += '<p class="px-none">검색 조건에서 제외됨 — Search의 ' + CAT_LABEL[sec.slug] + ' 버튼을 켜면 보입니다.</p></div>'; return; }
      if (!mine.length) { html += '<p class="px-none">조건에 맞는 논문이 없습니다.</p></div>'; return; }
      html += '<ul class="px-list">';
      var curYear = null, no = 0, numbered = sec.slug !== 'books-and-chapters';
      mine.forEach(function (p) {
        if (p.year !== curYear && numbered) { html += '<li class="px-yr">' + (p.year || '') + '</li>'; curYear = p.year; no = 0; }
        no++;
        var meta = p.links.map(function (u) { return '<a class="px-doi" href="' + u + '" target="_blank" rel="noopener">' + (/doi\.org/.test(u) ? 'DOI' : 'Link') + '</a>'; }).join('');
        if (p.image) meta += '<button type="button" class="px-cover-btn" data-img="' + p.image + '">표지 보기</button>';
        meta += p.kws.map(function (k) { return chip(KEYWORDS[k]); }).join('');
        html += '<li class="px-item' + (numbered ? ' num' : '') + '" data-id="' + p.id + '">' + (numbered ? '<span class="px-no">' + no + '.</span>' : '') + '<div class="px-cite">' + p.html + '</div>' + (meta ? '<div class="px-meta">' + meta + '</div>' : '') + '</li>';
      });
      html += '</ul></div>';
    });
    var box = $('px-results');
    box.innerHTML = html;
    highlight(box);
  }

  // 표지 보기 (Books) · 키워드 클릭
  var lb = document.createElement('div');
  lb.className = 'lb'; lb.hidden = true; lb.innerHTML = '<img alt=""><p></p>';
  lb.onclick = function () { lb.hidden = true; };
  document.body.appendChild(lb);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') lb.hidden = true; });
  $('px-results').addEventListener('click', function (e) {
    if (e.target.closest('.px-top')) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    var cb = e.target.closest('.px-cover-btn');
    if (cb) {
      var p = PAPERS[+cb.closest('.px-item').dataset.id];
      lb.querySelector('img').src = cb.dataset.img;
      lb.querySelector('p').textContent = p.title;
      lb.hidden = false; return;
    }
    var k = e.target.closest('.kw');
    if (k && k.dataset.kw) {
      if ($('px-panel') && $('px-panel').hidden) $('px-toggle').click();   // 키워드를 누르면 Analysis & Search 를 펼치고 거름
      toggleKw(+k.dataset.kw);
    }
  });

  /* ---------- 6. Publications 페이지: 바로가기 버튼 ---------- */
  if ($('px-jump')) {
    cats.forEach(function (c) {
      var a = document.createElement('a');
      a.href = '#px-sec-' + c; a.textContent = CAT_LABEL[c];
      a.onclick = function (e) { e.preventDefault(); var t = $('px-sec-' + c); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
      $('px-jump').appendChild(a);
    });
  }

  if (!ANALYSIS) { renderResults(PAPERS); return; }

  /* ---------- 7. Analysis 페이지: 검색 조건 ---------- */
  var elQ = $('px-q'), elField = $('px-field'), elFrom = $('px-from'), elTo = $('px-to');
  var catBox = $('px-cats');
  cats.forEach(function (c) {
    var n = PAPERS.filter(function (p) { return p.cat === c; }).length;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'px-cat on';
    b.innerHTML = CAT_LABEL[c] + ' <span>' + n + '</span>';
    b.onclick = function () { state.cats[c] = !state.cats[c]; b.classList.toggle('on', state.cats[c]); update(); };
    catBox.appendChild(b);
  });
  for (var y = maxY; y >= minY; y--) {
    elFrom.insertAdjacentHTML('beforeend', '<option' + (y === minY ? ' selected' : '') + '>' + y + '</option>');
    elTo.insertAdjacentHTML('beforeend', '<option' + (y === maxY ? ' selected' : '') + '>' + y + '</option>');
  }
  elFrom.onchange = function () { state.from = +elFrom.value; update(); };
  elTo.onchange = function () { state.to = +elTo.value; update(); };
  var t;
  elQ.oninput = function () { clearTimeout(t); t = setTimeout(function () { state.q = elQ.value.trim(); update(); }, 120); };
  elField.onchange = function () { state.field = elField.value; update(); };
  $('px-reset').onclick = function () {
    state.q = ''; elQ.value = ''; state.field = 'all'; elField.value = 'all'; state.kws = [];
    state.from = minY; state.to = maxY; elFrom.value = minY; elTo.value = maxY;
    cats.forEach(function (c) { state.cats[c] = true; }); catBox.querySelectorAll('.px-cat').forEach(function (b) { b.classList.add('on'); });
    update();
  };
  $('px-kw-topic').addEventListener('click', function (e) { var k = e.target.closest('.kw'); if (k) toggleKw(+k.dataset.kw); });
  $('px-active').addEventListener('click', function (e) { var k = e.target.closest('.kw'); if (k) toggleKw(+k.dataset.kw); });

  function renderKwLists(base) {
    var items = KEYWORDS.filter(function (k) { return k.type === 'topic'; }).map(function (k) {
      return { k: k, n: base.filter(function (p) { return p.kws.indexOf(k.id) >= 0; }).length };
    }).sort(function (a, b) { return b.n - a.n; });
    $('px-kw-topic').innerHTML = items.map(function (x) {
      return chip(x.k, ' <span class="n">' + x.n + '</span>').replace('class="kw', 'class="kw' + (x.n ? '' : ' zero'));
    }).join('');
  }

  /* ---------- 8. 키워드 지도 (연구 주제만) ---------- */
  var map = { ready: false };
  function buildMap() {
    var el = $('px-map');
    if (!window.d3) { el.innerHTML = '<p class="px-empty">지도를 불러오지 못했습니다 (인터넷 연결 필요).</p>'; return; }
    var W = el.clientWidth || 900, H = 520;
    var TOPIC = {}; KEYWORDS.forEach(function (k) { if (k.type === 'topic') TOPIC[k.id] = 1; });
    var counts = {}; PAPERS.forEach(function (p) { p.kws.forEach(function (k) { if (TOPIC[k]) counts[k] = (counts[k] || 0) + 1; }); });
    var nodes = KEYWORDS.filter(function (k) { return TOPIC[k.id] && counts[k.id]; }).map(function (k) { return { id: k.id, k: k, n: counts[k.id] }; });
    var linkMap = {};
    PAPERS.forEach(function (p) {
      var ks = p.kws.filter(function (k) { return TOPIC[k]; });
      for (var a = 0; a < ks.length; a++) for (var b = a + 1; b < ks.length; b++) {
        var key = Math.min(ks[a], ks[b]) + '-' + Math.max(ks[a], ks[b]);
        linkMap[key] = (linkMap[key] || 0) + 1;
      }
    });
    var links = Object.keys(linkMap).map(function (key) { var s = key.split('-'); return { source: +s[0], target: +s[1], w: linkMap[key] }; })
      .filter(function (l) { return l.w >= 2; });
    var r = d3.scaleSqrt().domain([1, d3.max(nodes, function (d) { return d.n; })]).range([8, 34]);
    var svg = d3.select(el).append('svg').attr('viewBox', [0, 0, W, H]).attr('width', '100%').attr('height', H);
    var link = svg.append('g').attr('class', 'links').selectAll('line').data(links).join('line')
      .attr('stroke-width', function (d) { return Math.min(1 + d.w * 0.6, 9); });
    var node = svg.append('g').attr('class', 'nodes').selectAll('g').data(nodes).join('g').attr('class', 'node topic').style('cursor', 'pointer');
    node.append('circle').attr('r', function (d) { return r(d.n); });
    node.append('text').attr('class', 'lbl').attr('dy', function (d) { return r(d.n) + 13; }).attr('text-anchor', 'middle').text(function (d) { return d.k.name; });
    node.append('title').text(function (d) { return d.k.name + (d.k.ko ? ' · ' + d.k.ko : '') + ' — ' + d.n + '편'; });
    var sim = d3.forceSimulation(nodes)
      .force('link', d3.forceLink(links).id(function (d) { return d.id; }).distance(function (l) { return 170 - Math.min(l.w, 10) * 6; }).strength(function (l) { return Math.min(0.08 + l.w * 0.03, 0.5); }))
      .force('charge', d3.forceManyBody().strength(-700))
      .force('x', d3.forceX(W / 2).strength(0.05))
      .force('y', d3.forceY(H / 2).strength(0.1))
      .force('collide', d3.forceCollide(function (d) { return r(d.n) + 30; }).strength(0.9));
    sim.on('tick', function () {
      nodes.forEach(function (d) { var rr = r(d.n) + 4; d.x = Math.max(rr + 95, Math.min(W - rr - 95, d.x)); d.y = Math.max(rr, Math.min(H - rr - 16, d.y)); });
      link.attr('x1', function (d) { return d.source.x; }).attr('y1', function (d) { return d.source.y; }).attr('x2', function (d) { return d.target.x; }).attr('y2', function (d) { return d.target.y; });
      node.attr('transform', function (d) { return 'translate(' + d.x + ',' + d.y + ')'; });
    });
    node.call(d3.drag()
      .on('start', function (e, d) { if (!e.active) sim.alphaTarget(0.2).restart(); d.fx = d.x; d.fy = d.y; })
      .on('drag', function (e, d) { d.fx = e.x; d.fy = e.y; })
      .on('end', function (e, d) { if (!e.active) sim.alphaTarget(0); d.fx = null; d.fy = null; }));
    node.on('click', function (e, d) { toggleKw(d.id); });
    node.on('mouseenter', function (e, d) {
      var nb = {}; nb[d.id] = 1;
      links.forEach(function (l) { if (l.source.id === d.id) nb[l.target.id] = 1; if (l.target.id === d.id) nb[l.source.id] = 1; });
      node.classed('fade', function (n) { return !nb[n.id]; });
      link.classed('hot', function (l) { return l.source.id === d.id || l.target.id === d.id; }).classed('fade', function (l) { return !(l.source.id === d.id || l.target.id === d.id); });
    }).on('mouseleave', function () { node.classed('fade', false); link.classed('hot', false).classed('fade', false); });
    map = { ready: true, node: node };
  }
  function updateMap(list) {
    if (!map.ready) return;
    var live = {}; list.forEach(function (p) { p.kws.forEach(function (k) { live[k] = 1; }); });
    map.node.classed('sel', function (d) { return state.kws.indexOf(d.id) >= 0; }).classed('dim', function (d) { return !live[d.id]; });
  }

  /* ---------- 9. 연도별 논문 수 막대그래프 ---------- */
  /* 버튼마다 켜고 끌 수 있음(중복 선택). 모두 끌 수는 없게 마지막 하나는 남김 */
  var chartSel = {}; cats.forEach(function (c) { chartSel[c] = true; });
  function buildSeries() {
    var box = $('px-series');
    box.innerHTML = cats.map(function (c) {
      return '<button type="button" data-s="' + c + '" aria-pressed="' + !!chartSel[c] + '" class="' + (chartSel[c] ? 'on' : '') + '"><i class="sq" style="background:' + CAT_COLOR[c] + '"></i>' + CAT_LABEL[c] + '</button>';
    }).join('');
    box.querySelectorAll('button').forEach(function (b) {
      b.onclick = function () {
        var c = b.dataset.s, n = cats.filter(function (k) { return chartSel[k]; }).length;
        if (chartSel[c] && n === 1) return;
        chartSel[c] = !chartSel[c]; buildSeries(); drawChart();
      };
    });
  }
  function drawChart() {
    var el = $('px-chart');
    el.innerHTML = '';
    if (!window.d3) { el.innerHTML = '<p class="px-empty">그래프를 불러오지 못했습니다 (인터넷 연결 필요).</p>'; return; }
    var show = cats.filter(function (c) { return chartSel[c]; });
    var yrs = []; for (var y = minY; y <= maxY; y++) yrs.push(y);
    var rows = yrs.map(function (y) {
      var r = { year: y };
      cats.forEach(function (c) { r[c] = PAPERS.filter(function (p) { return p.cat === c && p.year === y; }).length; });
      return r;
    });
    var W = el.clientWidth || 900, H = 300, m = { t: 24, r: 10, b: 30, l: 34 };
    var x = d3.scaleBand().domain(yrs).range([m.l, W - m.r]).padding(0.22);
    var stack = d3.stack().keys(show)(rows);
    var ymax = d3.max(rows, function (r) { return d3.sum(show, function (c) { return r[c]; }); }) || 1;
    var yS = d3.scaleLinear().domain([0, ymax]).nice().range([H - m.b, m.t]);
    var svg = d3.select(el).append('svg').attr('viewBox', [0, 0, W, H]).attr('width', '100%').attr('height', H);
    svg.append('g').attr('class', 'grid').attr('transform', 'translate(' + m.l + ',0)')
      .call(d3.axisLeft(yS).ticks(5).tickSize(-(W - m.l - m.r)).tickFormat(d3.format('d')))
      .call(function (g) { g.select('.domain').remove(); });
    svg.append('g').attr('class', 'xaxis').attr('transform', 'translate(0,' + (H - m.b) + ')')
      .call(d3.axisBottom(x).tickSizeOuter(0).tickFormat(function (d) { return yrs.length > 14 ? "'" + String(d).slice(2) : d; }));
    stack.forEach(function (layer) {
      svg.append('g').attr('fill', CAT_COLOR[layer.key]).selectAll('rect').data(layer).join('rect')
        .attr('x', function (d) { return x(d.data.year); }).attr('width', x.bandwidth())
        .attr('y', function (d) { return yS(d[1]); }).attr('height', function (d) { return Math.max(0, yS(d[0]) - yS(d[1])); })
        .append('title').text(function (d) { return d.data.year + ' · ' + CAT_LABEL[layer.key] + ' ' + (d[1] - d[0]) + '편'; });
    });
    svg.append('g').selectAll('text').data(rows).join('text').attr('class', 'tot')
      .attr('x', function (d) { return x(d.year) + x.bandwidth() / 2; })
      .attr('y', function (d) { return yS(d3.sum(show, function (c) { return d[c]; })) - 5; })
      .attr('text-anchor', 'middle')
      .text(function (d) { var t = d3.sum(show, function (c) { return d[c]; }); return t || ''; });
  }

  /* ---------- 10. 갱신 ---------- */
  function update() {
    var list = PAPERS.filter(function (p) { return matches(p); });
    renderResults(list);
    renderKwLists(PAPERS.filter(function (p) { return matches(p, true); }));
    updateMap(list);
  }
  /* ---------- 11. 펼치기 / 접기 ---------- */
  var built = false;
  var panel = $('px-panel'), tg = $('px-toggle');
  function resetAll() { $('px-reset').click(); }
  tg.onclick = function () {
    var open = panel.hidden;
    panel.hidden = !open;
    tg.setAttribute('aria-expanded', open);
    tg.classList.toggle('open', open);
    if (open && !built) { built = true; drawChart(); buildMap(); update(); }
    if (!open) resetAll();      // 접으면 검색 조건을 지우고 전체 목록으로
  };
  buildSeries();
  update();
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { if (built) drawChart(); }, 200); });
})();
