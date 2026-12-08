(function () {
  'use strict';
  var P = window.PROFILE;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var tel = P.phone.replace(/\D/g, '');

  /* ---------- 내용 채우기 ---------- */
  $$('[data-phone]').forEach(function (el) { el.textContent = P.phone; });
  $$('[data-email]').forEach(function (el) { el.textContent = P.email; });
  $('[data-title]').textContent = P.title;
  $('[data-intro]').textContent = P.intro;
  $('[data-closing]').textContent = P.closing;
  $('#heroQuote').innerHTML = P.quote.map(function (l) { return '<span>' + esc(l) + '</span>'; }).join('');

  var mq = P.fields.map(function (f) { return '<span>' + esc(f) + '</span>'; }).join('');
  $('#marquee').innerHTML = mq + mq;

  $('#licList').innerHTML = P.licenses.map(function (l, i) {
    return '<li class="reveal" style="--d:' + (i * 0.06) + 's"><em>LICENSE ' + ('0' + (i + 1)) + '</em><strong>' + esc(l.name) + '</strong><small>' + esc(l.org) + '</small></li>';
  }).join('');

  $('#specList').innerHTML = P.specialties.map(function (s, i) {
    return '<li class="reveal" style="--d:' + (i * 0.05) + 's"><i>' + ('0' + (i + 1)) + '</i><b>' + esc(s.t) + '</b><span>' + esc(s.d) + '</span></li>';
  }).join('');

  var li = function (t) { return '<li>' + esc(t) + '</li>'; };
  $('#careerNow').innerHTML = P.careerNow.map(li).join('');
  $('#careerPast').innerHTML = P.careerPast.map(li).join('');
  $('#teachList').innerHTML = P.teaching.map(function (t, i) { return '<li class="reveal" style="--d:' + (i * 0.05) + 's">' + esc(t) + '</li>'; }).join('');
  $('#regularList').innerHTML = P.regular.map(function (r, i) {
    return '<div class="reveal" style="--d:' + ((i % 2) * 0.06) + 's"><b>' + esc(r[0]) + '</b><span>' + esc(r[1]) + '</span></div>';
  }).join('');

  /* ---------- 행사경력 탭 ---------- */
  var tabs = $('#evTabs'), panel = $('#evPanel');
  tabs.innerHTML = P.events.map(function (e, i) {
    return '<button type="button" role="tab" aria-selected="' + (i === 0) + '" data-i="' + i + '">' + esc(e.tab) + '</button>';
  }).join('');
  function showEvent(i) {
    var e = P.events[i], h = '';
    if (e.rows) h += '<ul class="evrows">' + e.rows.map(function (r) { return '<li><b>' + esc(r[0]) + '</b><span>' + esc(r[1]) + '</span></li>'; }).join('') + '</ul>';
    if (e.list) h += '<ul class="evlist">' + e.list.map(li).join('') + '</ul>';
    if (e.blocks) h += e.blocks.map(function (b) {
      return '<div class="evblock"><h3>' + esc(b.h) + '</h3><p>' + esc(b.d) + '</p><ul>' + b.tags.map(li).join('') + '</ul></div>';
    }).join('');
    if (e.note) h += '<p class="evnote">' + esc(e.note) + '</p>';
    panel.innerHTML = h;
    panel.style.animation = 'none'; void panel.offsetWidth; panel.style.animation = '';
    $$('button', tabs).forEach(function (b, k) { b.setAttribute('aria-selected', k === i); });
  }
  tabs.addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (b) showEvent(+b.dataset.i); });
  showEvent(0);

  /* ---------- 갤러리 ---------- */
  var photos = [];
  P.gallery.forEach(function (g) {
    g.sets.forEach(function (s) {
      for (var k = 1; k <= s[1]; k++) photos.push({ cat: g.cat, src: 'assets/photos/s' + s[0] + '_' + k + '.jpg' });
    });
  });
  var chips = $('#galChips'), grid = $('#galGrid'), current = '전체';
  chips.innerHTML = ['전체'].concat(P.gallery.map(function (g) { return g.cat; })).map(function (c) {
    var n = c === '전체' ? photos.length : photos.filter(function (p) { return p.cat === c; }).length;
    return '<button type="button" aria-pressed="' + (c === '전체') + '" data-c="' + esc(c) + '">' + esc(c) + '<small>' + n + '</small></button>';
  }).join('');
  grid.innerHTML = photos.map(function (p, i) {
    return '<button type="button" data-i="' + i + '" aria-label="' + esc(p.cat) + ' 사진 크게 보기"><img src="' + p.src + '" alt="' + esc(p.cat) + ' 진행 사진" loading="lazy"><span>' + esc(p.cat) + '</span></button>';
  }).join('');
  /* 가로로 긴 사진은 두 칸 */
  $$('img', grid).forEach(function (img) {
    var mark = function () { if (img.naturalWidth / img.naturalHeight > 2.2) img.parentNode.classList.add('is-wide'); };
    if (img.complete && img.naturalWidth) mark(); else img.addEventListener('load', mark);
  });
  chips.addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return;
    current = b.dataset.c;
    $$('button', chips).forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
    $$('button', grid).forEach(function (x) { x.classList.toggle('is-off', current !== '전체' && photos[+x.dataset.i].cat !== current); });
  });

  /* 크게 보기 */
  var lb = $('#lb'), lbImg = $('#lbImg'), lbCap = $('#lbCap'), at = 0, lastFocus = null;
  function visible() { return photos.map(function (p, i) { return i; }).filter(function (i) { return current === '전체' || photos[i].cat === current; }); }
  function openLb(i) {
    at = i; var list = visible();
    lbImg.src = photos[i].src; lbImg.alt = photos[i].cat + ' 진행 사진';
    lbCap.textContent = photos[i].cat + ' · ' + (list.indexOf(i) + 1) + ' / ' + list.length;
    if (lb.hidden) { lastFocus = document.activeElement; lb.hidden = false; document.body.style.overflow = 'hidden'; $('.lb__x').focus(); }
  }
  function closeLb() { lb.hidden = true; document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); }
  function step(d) { var list = visible(); openLb(list[(list.indexOf(at) + d + list.length) % list.length]); }
  grid.addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (b) openLb(+b.dataset.i); });
  lb.addEventListener('click', function (ev) {
    var a = ev.target.closest('[data-lb]');
    if (a) { a.dataset.lb === 'close' ? closeLb() : step(a.dataset.lb === 'next' ? 1 : -1); }
    else if (ev.target === lb) closeLb();
  });
  document.addEventListener('keydown', function (ev) {
    if (lb.hidden) return;
    if (ev.key === 'Escape') closeLb();
    if (ev.key === 'ArrowRight') step(1);
    if (ev.key === 'ArrowLeft') step(-1);
  });
  var tx = 0;
  lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) { var dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1); });

  /* ---------- 토스트 · 복사 ---------- */
  var toast = $('#toast'), tt;
  function say(msg) { toast.textContent = msg; toast.classList.add('is-on'); clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove('is-on'); }, 2800); }
  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (ok, no) {
      var t = document.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(t); t.select();
      try { document.execCommand('copy') ? ok() : no(); } catch (e) { no(e); }
      t.remove();
    });
  }
  $$('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      copy(b.dataset.copy).then(function () { say(b.dataset.copy + ' 복사했습니다'); }, function () { say(b.dataset.copy); });
    });
  });

  /* ---------- 문의 폼 → 문자 ---------- */
  var form = $('#askForm');
  form.kind.innerHTML = ['선택해 주세요'].concat(P.fields, ['기타']).map(function (f, i) { return '<option value="' + (i ? esc(f) : '') + '">' + esc(f) + '</option>'; }).join('');
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var v = function (n) { return form[n].value.trim(); };
    if (!v('who')) { say('성함이나 소속을 적어 주세요'); form.who.focus(); return; }
    var lines = ['[섭외 문의] 신용운 MC님께', '· 성함/소속: ' + v('who')];
    if (v('kind')) lines.push('· 행사 종류: ' + v('kind'));
    if (v('date')) lines.push('· 행사 날짜: ' + v('date'));
    if (v('place')) lines.push('· 장소/인원: ' + v('place'));
    if (v('memo')) lines.push('· 내용: ' + v('memo'));
    var body = lines.join('\n');
    var ua = navigator.userAgent;
    var mobile = /Android|iPhone|iPad|iPod/i.test(ua);
    if (mobile) {
      var sep = /iPhone|iPad|iPod/i.test(ua) ? '&' : '?';
      location.href = 'sms:' + tel + sep + 'body=' + encodeURIComponent(body);
    } else {
      copy(body).then(function () { say('문의 내용을 복사했습니다. ' + P.phone + ' 로 문자나 카톡에 붙여 보내 주세요'); },
        function () { say(P.phone + ' 로 전화 주세요'); });
    }
  });

  /* ---------- 스크롤 등장 ---------- */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else reveals.forEach(function (el) { el.classList.add('is-in'); });

  /* ---------- 네비 ---------- */
  var nav = $('#nav'), links = $('#navLinks'), menuBtn = $('#menuBtn'), lastY = 0;
  function setMenu(open) { links.classList.toggle('is-open', open); menuBtn.setAttribute('aria-expanded', open); menuBtn.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기'); }
  menuBtn.addEventListener('click', function () { setMenu(!links.classList.contains('is-open')); });
  links.addEventListener('click', function (e) { if (e.target.tagName === 'A') setMenu(false); });
  window.addEventListener('scroll', function () {
    var y = window.scrollY;
    nav.classList.toggle('is-solid', y > 30);
    nav.classList.toggle('is-hide', y > 500 && y > lastY && !links.classList.contains('is-open'));
    lastY = y;
  }, { passive: true });
  var navA = $$('a', links);
  if ('IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) navA.forEach(function (a) { a.classList.toggle('is-on', a.getAttribute('href') === '#' + e.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(function (s) { so.observe(s); });
  }
})();
