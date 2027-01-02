
(function(){
  "use strict";
  /* mobile nav */
  var t = document.getElementById('nav-toggle'), m = document.getElementById('mobile-nav');
  if (t && m) t.addEventListener('click', function(){
    var open = m.classList.toggle('open');
    t.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  /* old #art-<slug> anchors (old sitemap / old links) -> new article page */
  if (location.hash && location.hash.indexOf('#art-') === 0) {
    var slug = location.hash.slice(5).replace(/[^a-z0-9-]/g, '');
    if (slug && !document.getElementById('art-' + slug)) {
      var lang = document.documentElement.lang === 'en' ? '/en' : '';
      location.replace(lang + '/articles/' + slug + '/');
    }
  }
  /* newsletter: not wired yet - say so, never fake success */
  var nf = document.querySelector('.news-form');
  if (nf) nf.addEventListener('submit', function(ev){
    ev.preventDefault();
    var note = nf.parentElement.querySelector('.news-note');
    if (note) note.textContent = nf.getAttribute('data-pending');
  });
  /* ---------- article page ---------- */
  var bar = document.getElementById('progress');
  var topBtn = document.getElementById('to-top');
  function onScroll(){
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    if (bar) bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';
    if (topBtn) topBtn.classList.toggle('show', h.scrollTop > 600);
    updateProgLabel();
  }
  /* progress label: current chapter + minutes left. Chapters are the h2[id] inside
     .article-body; prologue/epilogue by id suffix (-pro / -epi / -end) or chno text,
     numbered chapters count in DOM order (ids vary: 'zh-1' vs '<slug>-zh-1'). */
  var progLabel = document.getElementById('progress-label');
  var progLang = document.documentElement.lang === 'en' ? 'en' : 'zh';
  var progMin = progLabel ? parseInt(progLabel.getAttribute('data-minutes'), 10) || 0 : 0;
  var progHeads = [];
  var progBody = document.querySelector('.article-body');
  if (progBody) progHeads = Array.prototype.slice.call(progBody.querySelectorAll('h2[id]'));
  var progNums = [];
  (function(){
    var c = 0;
    progHeads.forEach(function(h){
      var chno = h.querySelector('.chno');
      var num = chno ? chno.textContent.trim() : '';
      var id = h.id || '';
      var kind = (/-pro$/.test(id) || num === '序章' || num === 'PROLOGUE') ? 'pro'
        : ((/-epi$/.test(id) || /-end$/.test(id) || num === '終章' || num === 'EPILOGUE') ? 'end' : 'num');
      if (kind === 'num') c += 1;
      progNums.push({kind:kind, n:c, title:h.textContent.replace(num, '').trim()});
    });
  })();
  function progCurrent(){
    var y = window.scrollY + 140, cur = 0;
    progHeads.forEach(function(h, i){ if (h.getBoundingClientRect().top + window.scrollY <= y) cur = i; });
    return cur;
  }
  function progHeadText(info){
    if (progLang === 'en') {
      if (info.kind === 'pro') return 'Prologue ' + info.title;
      if (info.kind === 'end') return 'Epilogue ' + info.title;
      return 'Ch. ' + info.n + ' ' + info.title;
    }
    if (info.kind === 'pro') return '序章 ' + info.title;
    if (info.kind === 'end') return '終章 ' + info.title;
    return (info.n < 10 ? '0' + info.n : '' + info.n) + ' ' + info.title;
  }
  function updateProgLabel(){
    if (!progLabel || !progHeads.length) return;
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    var p = max > 0 ? h.scrollTop / max : 0;
    var done = (h.scrollTop + h.clientHeight >= h.scrollHeight - 2);
    var el = progLabel.querySelector('.pl-in');
    if (!el) return;
    if (done) {
      el.textContent = (progLang === 'en' ? 'Finished' : '已讀完');
    } else {
      var left = Math.max(1, Math.ceil((1 - p) * progMin));
      el.textContent = progHeadText(progNums[progCurrent()]) + (progLang === 'en' ? ' · ' + left + ' min left' : ' · 剩 ' + left + ' 分鐘');
    }
    progLabel.style.visibility = (h.scrollTop > 240) ? 'visible' : 'hidden';
  }
  window.addEventListener('scroll', onScroll, {passive:true}); onScroll();
  if (topBtn) topBtn.addEventListener('click', function(){ window.scrollTo({top:0, behavior:'smooth'}); });
  /* font size */
  var body = document.querySelector('.article-body');
  var saved = null;
  try { saved = localStorage.getItem('rjb-font'); } catch(e){}
  if (body && saved) body.style.setProperty('--art-size', saved + 'px');
  var cur = saved ? parseInt(saved, 10) : 19;
  function setSize(n){
    cur = Math.min(23, Math.max(16, n));
    if (body) body.style.setProperty('--art-size', cur + 'px');
    try { localStorage.setItem('rjb-font', String(cur)); } catch(e){}
  }
  var fsDown = document.getElementById('font-down'), fsUp = document.getElementById('font-up');
  if (fsDown) fsDown.addEventListener('click', function(){ setSize(cur - 1); });
  if (fsUp) fsUp.addEventListener('click', function(){ setSize(cur + 1); });
  /* reading tone (2.2): day / warm paper / dark — three-state cycle on one button.
     Old 'rjb-dark' pref migrates to the new 'rjb-mode' key. Classes stay mutually
     exclusive, so the dark-read var redefinition is never overridden by warm paper. */
  var modeBtn = document.getElementById('dark-toggle');
  var MODES = ['day', 'warm', 'dark'];
  var MODE_LABEL = {
    day: {zh: '☀', en: '☀'},
    warm: {zh: '◑', en: '◑'},
    dark: {zh: '◐', en: '◐'}
  };
  var pageLang = document.documentElement.lang === 'en' ? 'en' : 'zh';
  var mode = 'day';
  try {
    mode = localStorage.getItem('rjb-mode') || 'day';
    if (mode === 'day' && localStorage.getItem('rjb-dark') === '1') mode = 'dark';
  } catch(e){}
  if (MODES.indexOf(mode) < 0) mode = 'day';
  function applyMode(m){
    document.body.classList.toggle('warm-paper', m === 'warm');
    document.body.classList.toggle('dark-read', m === 'dark');
    if (modeBtn) modeBtn.textContent = MODE_LABEL[m][pageLang];
    try { localStorage.setItem('rjb-mode', m); } catch(e){}
  }
  applyMode(mode);
  if (modeBtn) modeBtn.addEventListener('click', function(){
    mode = MODES[(MODES.indexOf(mode) + 1) % MODES.length];
    applyMode(mode);
  });
  /* resume reading (2.2): remember the chapter in progress; offer to jump back */
  var resumeBar = document.getElementById('resume-bar');
  var artBody = document.querySelector('.article-body');
  var bmForSlug = document.getElementById('bookmark');
  var progSlug = bmForSlug ? bmForSlug.getAttribute('data-slug') : null;
  if (artBody && progSlug) {
    var progKey = 'rjb-progress-' + progSlug;
    var heads = Array.prototype.slice.call(artBody.querySelectorAll('h2[id]'));
    function currentChapter(){
      var y = window.scrollY + 140, cur = heads[0] || null;
      heads.forEach(function(h){ if (h.getBoundingClientRect().top + window.scrollY <= y) cur = h; });
      return cur;
    }
    function chapterLabel(h){
      if (!h) return '';
      var chno = h.querySelector('.chno');
      var num = chno ? chno.textContent.trim() : '';
      var title = h.textContent.replace(num, '').trim();
      if (!num) return title;
      return pageLang === 'en' ? num + ': ' + title : '〈' + num + '：' + title + '〉';
    }
    function saveProgress(){
      var h = currentChapter();
      if (!h) return;
      try { localStorage.setItem(progKey, JSON.stringify({id: h.id, label: chapterLabel(h), y: Math.round(window.scrollY), at: Date.now()})); } catch(e){}
    }
    var saveTimer = null;
    window.addEventListener('scroll', function(){
      if (saveTimer) return;
      saveTimer = setTimeout(function(){ saveTimer = null; saveProgress(); }, 1500);
    }, {passive:true});
    window.addEventListener('beforeunload', saveProgress);
    if (resumeBar) {
      var saved = null;
      try { saved = JSON.parse(localStorage.getItem(progKey) || 'null'); } catch(e){}
      var firstId = heads.length ? heads[0].id : null;
      var fresh = saved && (Date.now() - (saved.at || 0) < 30 * 24 * 3600 * 1000);
      if (fresh && saved.id && saved.id !== firstId && saved.y > 400) {
        var target = document.getElementById(saved.id);
        if (target) {
          var msg = resumeBar.querySelector('.resume-msg');
          if (msg) msg.textContent = (pageLang === 'en'
            ? 'Last time you reached ' + saved.label + ' — tap to jump back'
            : '上次讀到' + saved.label + '，點擊跳轉');
          resumeBar.hidden = false;
          var go = resumeBar.querySelector('.resume-go');
          if (go) go.addEventListener('click', function(){
            target.scrollIntoView({behavior:'smooth', block:'start'});
            resumeBar.hidden = true;
          });
          var dis = resumeBar.querySelector('.resume-dismiss');
          if (dis) dis.addEventListener('click', function(){ resumeBar.hidden = true; });
        }
      }
    }
  }
  /* bookmark */
  var bm = document.getElementById('bookmark');
  if (bm) {
    var key = 'rjb-bookmark-' + bm.getAttribute('data-slug');
    var marked = null;
    try { marked = localStorage.getItem(key); } catch(e){}
    if (marked === '1') { bm.setAttribute('aria-pressed','true'); bm.textContent = bm.getAttribute('data-on'); }
    bm.addEventListener('click', function(){
      var on = bm.getAttribute('aria-pressed') !== 'true';
      bm.setAttribute('aria-pressed', on ? 'true' : 'false');
      bm.textContent = on ? bm.getAttribute('data-on') : bm.getAttribute('data-off');
      try { localStorage.setItem(key, on ? '1' : '0'); } catch(e){}
    });
  }
  /* like (heart, count not shown) */
  var lk = document.querySelector('.like-btn');
  if (lk) {
    var lkey = 'sf-like-' + lk.getAttribute('data-slug');
    var lq = document.querySelector('.like-q');
    function likedUI(){ lk.classList.add('liked'); lk.setAttribute('aria-pressed','true'); if (lq) lq.textContent = lk.getAttribute('data-thanks'); }
    try { if (localStorage.getItem(lkey) === '1') likedUI(); } catch(e){}
    lk.addEventListener('click', function(){
      if (lk.classList.contains('liked')) return;
      likedUI();
      try { localStorage.setItem(lkey, '1'); } catch(e){}
      try { fetch('/api/like', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({slug: lk.getAttribute('data-slug')})}); } catch(e){}
    });
  }
  /* discuss: two-choice question, local only, no fake counts (2026-12-19) */
  var disc = document.querySelector('.discuss');
  if (disc) {
    var dkey = 'sf-discuss-' + disc.getAttribute('data-slug');
    var dopts = disc.querySelectorAll('.discuss-opt');
    var dresp = disc.querySelector('.discuss-resp');
    function dUI(idx){
      dopts.forEach(function(b, i){
        b.classList.toggle('chosen', i === idx);
        b.setAttribute('aria-pressed', i === idx ? 'true' : 'false');
      });
      if (dresp && idx >= 0) dresp.textContent = disc.getAttribute('data-resp');
    }
    try { var saved = localStorage.getItem(dkey); if (saved === '0' || saved === '1') dUI(parseInt(saved, 10)); } catch(e){}
    dopts.forEach(function(b, i){
      b.addEventListener('click', function(){
        dUI(i);
        try { localStorage.setItem(dkey, String(i)); } catch(e){}
      });
    });
  }
  /* print / save as PDF */
  var pb = document.getElementById('print-btn');
  if (pb) pb.addEventListener('click', function(){ window.print(); });
  /* copy link */
  var cp = document.getElementById('copy-link');
  if (cp) cp.addEventListener('click', function(){
    var url = location.href.split('#')[0];
    function done(){ cp.textContent = cp.getAttribute('data-done'); setTimeout(function(){ cp.textContent = cp.getAttribute('data-label'); }, 2000); }
    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(url).then(done, done); }
    else { var ta = document.createElement('textarea'); ta.value = url; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch(e){} document.body.removeChild(ta); done(); }
  });
  /* ---------- search page ---------- */
  var sq = document.getElementById('search-q'), sr = document.getElementById('search-results');
  if (sq && sr) {
    var data = null, lang = document.documentElement.lang === 'en' ? 'en' : 'zh';
    function render(q){
      q = (q || '').trim().toLowerCase();
      var cnt = document.getElementById('search-count');
      if (!q || !data) { sr.innerHTML = ''; if (cnt) cnt.textContent = ''; return; }
      var all = data.filter(function(it){
        var hay = (it.title + ' ' + it.title_en + ' ' + it.subtitle + ' ' + it.subtitle_en + ' ' + it.excerpt + ' ' + (it.excerpt_en || '') + ' ' + it.cat + ' ' + it.cat_en + ' ' + (it.tags || '') + ' ' + (it.text || '') + ' ' + (it.text_en || '')).toLowerCase();
        return q.split(/\s+/).every(function(w){ return hay.indexOf(w) !== -1; });
      });
      if (cnt) cnt.textContent = all.length ? (lang === 'en' ? 'Found ' + all.length + ' article' + (all.length > 1 ? 's' : '') + (all.length > 20 ? ', showing first 20' : '') : '找到 ' + all.length + ' 篇文章' + (all.length > 20 ? '，顯示前 20 篇' : '')) : '';
      var hits = all.slice(0, 20);
      if (!hits.length) { sr.innerHTML = '<li class="search-hint">' + sr.getAttribute('data-empty') + '</li>'; return; }
      sr.innerHTML = hits.map(function(it){
        var u = lang === 'en' ? it.url_en : it.url;
        var ti = lang === 'en' ? it.title_en : it.title;
        var sub = lang === 'en' ? it.subtitle_en : it.subtitle;
        var cat = lang === 'en' ? it.cat_en : it.cat;
        var im = lang === 'en' ? (it.img_en || it.img) : it.img;
        return '<li><img src="/' + im + '" alt="" loading="lazy" /><div><p class="art-meta"><span class="cat">' + cat + '</span></p><h3><a href="' + u + '">' + ti + '</a></h3><p>' + sub + '</p></div></li>';
      }).join('');
    }
    fetch('/search.json').then(function(r){ return r.json(); }).then(function(j){ data = j; render(sq.value); });
    var deb = null;
    sq.addEventListener('input', function(){ clearTimeout(deb); deb = setTimeout(function(){ render(sq.value); }, 150); });
    var params = new URLSearchParams(location.search);
    if (params.get('q')) { sq.value = params.get('q'); }
  }
})();

  var toc = document.querySelector('.toc');
  var tocWrap = document.querySelector('.toc-wrap');
  if (toc && window.innerWidth >= 1100) toc.setAttribute('open', '');
  if (toc && tocWrap) {
    var tocLinks = Array.prototype.slice.call(toc.querySelectorAll('a[href^="#"]'));
    var tocHeads = tocLinks.map(function(a){ return document.getElementById(a.getAttribute('href').slice(1)); });
    var artBody = document.querySelector('.article-body');
    function tocRail() {
      if (window.innerWidth < 1280) { toc.classList.remove('toc-rail'); tocWrap.style.minHeight = ''; return; }
      var wrapRect = tocWrap.getBoundingClientRect();
      var bodyBottom = artBody ? artBody.getBoundingClientRect().bottom : 9999;
      var rail = wrapRect.bottom < 104 && bodyBottom > 220;
      if (rail && !toc.classList.contains('toc-rail')) {
        tocWrap.style.minHeight = toc.offsetHeight + 'px';
        toc.setAttribute('open', '');
        toc.classList.add('toc-rail');
      } else if (!rail && toc.classList.contains('toc-rail')) {
        toc.classList.remove('toc-rail');
        tocWrap.style.minHeight = '';
      }
      if (toc.classList.contains('toc-rail')) {
        var cur = -1;
        tocHeads.forEach(function(h, i){ if (h && h.getBoundingClientRect().top <= 150) cur = i; });
        tocLinks.forEach(function(a, i){
          if (i === cur) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      }
    }
    window.addEventListener('scroll', tocRail, {passive:true});
    window.addEventListener('resize', tocRail);
    tocRail();
  }

  /* sources: collapsed <details>; open it when a [N] cite is clicked or the URL hash points at a source */
  var srcDet = document.querySelector('.src-details');
  if (srcDet) {
    document.querySelectorAll('a.cite').forEach(function(c){
      c.addEventListener('click', function(){ srcDet.setAttribute('open', ''); });
    });
    if (location.hash && /^#src-\d+$/.test(location.hash)) {
      srcDet.setAttribute('open', '');
      var srcT = document.getElementById(location.hash.slice(1));
      if (srcT) srcT.scrollIntoView();
    }
  }

  /* bookshelf: drag-to-scroll (mouse only; touch uses native swipe) + arrow buttons */
  var shelf = document.getElementById('bookshelf');
  if (shelf) {
    var shelfDrag = false, shelfMoved = false, shelfStartX = 0, shelfStartL = 0;
    var shelfArrows = document.querySelectorAll('[data-shelf-dir]');
    function updateShelfArrows(){
      var canScroll = shelf.scrollWidth > shelf.clientWidth + 1;
      var atStart = shelf.scrollLeft <= 0;
      var atEnd = shelf.scrollLeft + shelf.clientWidth >= shelf.scrollWidth - 1;
      shelfArrows.forEach(function(btn){
        var dir = parseInt(btn.getAttribute('data-shelf-dir'), 10);
        btn.disabled = !canScroll || (dir < 0 ? atStart : atEnd);
      });
    }
    shelf.addEventListener('pointerdown', function(ev){
      if (ev.pointerType !== 'mouse') return;
      shelfDrag = true; shelfMoved = false;
      shelfStartX = ev.clientX; shelfStartL = shelf.scrollLeft;
      shelf.classList.add('dragging');
    });
    shelf.addEventListener('pointermove', function(ev){
      if (!shelfDrag) return;
      if (Math.abs(ev.clientX - shelfStartX) > 6) shelfMoved = true;
      shelf.scrollLeft = shelfStartL - (ev.clientX - shelfStartX);
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function(evt){
      shelf.addEventListener(evt, function(){ shelfDrag = false; shelf.classList.remove('dragging'); });
    });
    shelf.addEventListener('click', function(ev){
      if (shelfMoved) { ev.preventDefault(); shelfMoved = false; }
    }, true);
    shelfArrows.forEach(function(btn){
      btn.addEventListener('click', function(){
        var card = shelf.querySelector('.shelf-card');
        var step = card ? card.getBoundingClientRect().width + 20 : 200;
        shelf.scrollBy({left: step * parseInt(btn.getAttribute('data-shelf-dir'), 10), behavior: 'smooth'});
      });
    });
    /* bookshelf auto-rotate: one card every 4s, step by step (not a marquee).
       Pauses while the user interacts, on hover/focus, when the tab is hidden
       or the shelf is off-screen; resumes 5s after the interaction ends.
       Disabled when the shelf cannot scroll, with prefers-reduced-motion,
       or on touch devices (pointer: coarse) — auto-rotate fights the user's
       own swipe there. Arrows and swipe still work on touch. */
    var shelfAutoTimer = null, shelfResumeTimer = null;
    var shelfHover = false, shelfFocus = false, shelfInView = true;
    var shelfReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var shelfCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
    function shelfCanAuto(){
      return !shelfReducedMotion && !shelfCoarsePointer && shelfInView && !document.hidden &&
        shelf.scrollWidth > shelf.clientWidth + 1;
    }
    function shelfStep(){
      if (!shelfCanAuto()) { shelfStopAuto(); return; }
      var card = shelf.querySelector('.shelf-card');
      var step = card ? card.getBoundingClientRect().width + 20 : 200;
      var atEnd = shelf.scrollLeft + shelf.clientWidth >= shelf.scrollWidth - 1;
      if (atEnd) shelf.scrollTo({left: 0, behavior: 'smooth'});
      else shelf.scrollBy({left: step, behavior: 'smooth'});
    }
    function shelfStopAuto(){
      if (shelfAutoTimer) { clearInterval(shelfAutoTimer); shelfAutoTimer = null; }
      if (shelfResumeTimer) { clearTimeout(shelfResumeTimer); shelfResumeTimer = null; }
    }
    function shelfStartAuto(){
      shelfStopAuto();
      if (shelfCanAuto()) shelfAutoTimer = setInterval(shelfStep, 4000);
    }
    function shelfPauseForAWhile(){
      shelfStopAuto();
      shelfResumeTimer = setTimeout(shelfStartAuto, 5000);
    }
    shelf.addEventListener('pointerdown', shelfPauseForAWhile);
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function(evt){
      shelf.addEventListener(evt, shelfPauseForAWhile);
    });
    shelf.addEventListener('mouseenter', function(){ shelfHover = true; shelfStopAuto(); });
    shelf.addEventListener('mouseleave', function(){ shelfHover = false; shelfPauseForAWhile(); });
    shelf.addEventListener('focusin', function(){ shelfFocus = true; shelfStopAuto(); });
    shelf.addEventListener('focusout', function(){ shelfFocus = false; shelfPauseForAWhile(); });
    document.addEventListener('visibilitychange', function(){
      if (document.hidden) shelfStopAuto(); else shelfStartAuto();
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function(entries){
        shelfInView = entries[0].isIntersecting;
        if (shelfInView) shelfStartAuto(); else shelfStopAuto();
      }, {threshold: 0.2}).observe(shelf);
    }
    shelfArrows.forEach(function(btn){
      btn.addEventListener('click', shelfPauseForAWhile);
    });
    window.addEventListener('resize', function(){
      if (!shelfHover && !shelfFocus && !shelfDrag) shelfStartAuto();
    });
    shelfStartAuto();
    shelf.addEventListener('scroll', updateShelfArrows);
    window.addEventListener('load', updateShelfArrows);
    window.addEventListener('resize', updateShelfArrows);
    updateShelfArrows();
  }

  /* audio player v3 (2026-12-07): bilingual; in-place queue (no page hops,
     so mobile autoplay policies never break 連播), sleep timer with fade-out,
     sticky mini bar, Media Session next/prev, persisted rate + queue toggle. */
  var ap = document.querySelector('.audio-player');
  if (ap) {
    var au = ap.querySelector('audio');
    var playBtn = ap.querySelector('.ap-play');
    var track = ap.querySelector('.ap-track');
    var fill = ap.querySelector('.ap-fill');
    var curEl = ap.querySelector('.ap-cur');
    var totalEl = ap.querySelector('.ap-total');
    var narratorEl = ap.querySelector('.ap-narrator');
    var nowEl = ap.querySelector('.ap-now');
    var nextLabel = ap.querySelector('.ap-next-label');
    var rateBtn = ap.querySelector('.ap-rate');
    var sleepBtn = ap.querySelector('.ap-sleep');
    var queueBtn = ap.querySelector('.ap-queue');
    var prevBtn = ap.querySelector('.ap-prev');
    var nextBtn = ap.querySelector('.ap-next');
    var heroBtn = document.querySelector('.hero-listen button');
    var mini = document.querySelector('.ap-mini');
    var miniPlay = mini ? mini.querySelector('.apm-play') : null;
    var miniTitle = mini ? mini.querySelector('.apm-title a') : null;
    var miniCur = mini ? mini.querySelector('.apm-cur') : null;
    var miniTotal = mini ? mini.querySelector('.apm-total') : null;
    var miniNext = mini ? mini.querySelector('.apm-next') : null;
    var miniProg = mini ? mini.querySelector('.apm-progress') : null;
    var lang = ap.getAttribute('data-lang') || 'zh';
    var zh = lang === 'zh';
    var T = zh ? { sleep:'睡眠定時', sleepEnd:'播完本篇停', queueOn:'連播：開', queueOff:'連播：關', nextPre:'下一篇：', last:'已是最後一篇', first:'已是第一篇' }
               : { sleep:'Sleep timer', sleepEnd:'Stop after this', queueOn:'Autoplay: on', queueOff:'Autoplay: off', nextPre:'Next: ', last:'End of queue', first:'Start of queue' };
    var queue = [];
    try { queue = JSON.parse(document.getElementById('sf-queue').textContent) || []; } catch (e) {}
    var curSlug = ap.getAttribute('data-slug') || '';
    var idx = 0;
    for (var qi = 0; qi < queue.length; qi++) { if (queue[qi].slug === curSlug) { idx = qi; break; } }
    var RATES = [1, 1.25, 1.5, 2, 0.8, 0.75];
    var rateIdx = 0;
    try { var sr = parseFloat(localStorage.getItem('sf-rate') || '1'); var ri = RATES.indexOf(sr); if (ri >= 0) rateIdx = ri; } catch (e) {}
    var queueOn = true;
    try { queueOn = localStorage.getItem('sf-queue-on') !== '0'; } catch (e) {}
    var started = false;
    var sleepMode = 0; /* 0=off, minutes>0, -1=stop after this track */
    var sleepDeadline = 0;
    var fadeTimer = null;
    function fmt(s){ s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
    function cur(){ return queue[idx] || null; }
    function setPlayGlyph(){
      var g = au.paused ? '▶' : '❚❚';
      if (playBtn) playBtn.textContent = g;
      if (heroBtn) { var hg = heroBtn.querySelector('.hl-glyph'); if (hg) hg.textContent = g; }
      if (miniPlay) miniPlay.textContent = g;
      ap.classList.toggle('is-playing', !au.paused);
      if (mini) mini.classList.toggle('is-playing', !au.paused);
    }
    function syncUI(){
      var d = au.duration || (cur() ? cur().dur : 0) || 0;
      var c = au.currentTime || 0;
      var pct = d > 0 ? (c / d) * 100 : 0;
      if (fill) fill.style.width = pct + '%';
      if (miniProg) miniProg.style.width = pct + '%';
      if (curEl) curEl.textContent = fmt(c);
      if (miniCur) miniCur.textContent = fmt(c);
      if (totalEl && d > 0) totalEl.textContent = fmt(d);
      if (miniTotal && d > 0) miniTotal.textContent = fmt(d);
      if (track) track.setAttribute('aria-valuenow', String(Math.floor(c)));
      if ('mediaSession' in navigator && navigator.mediaSession.setPositionState && d > 0) {
        try { navigator.mediaSession.setPositionState({ duration: d, position: Math.min(c, d), playbackRate: au.playbackRate || 1 }); } catch (e) {}
      }
    }
    function refreshLabels(){
      var c = cur();
      if (!c) return;
      if (narratorEl) narratorEl.textContent = c.narrator || '';
      if (nowEl) {
        nowEl.hidden = c.slug === curSlug && !started;
        var a = nowEl.querySelector('a');
        if (a) { a.href = c.page; a.textContent = c.title; }
      }
      if (miniTitle) { miniTitle.href = c.page; miniTitle.textContent = c.title; }
      if (nextLabel) nextLabel.textContent = idx + 1 < queue.length ? T.nextPre + queue[idx + 1].title : T.last;
      if (prevBtn) prevBtn.disabled = idx <= 0;
      if (nextBtn) nextBtn.disabled = idx >= queue.length - 1;
      if (miniNext) miniNext.disabled = idx >= queue.length - 1;
      if ('mediaSession' in navigator) {
        try {
          navigator.mediaSession.metadata = new MediaMetadata({ title: c.title, artist: zh ? 'SlowFolio 人間手札' : 'SlowFolio', album: 'Slowfolio', artwork: [{ src: '/assets/icon-512.png', sizes: '512x512', type: 'image/png' }] });
        } catch (e) {}
      }
    }
    var lastSave = 0;
    function savePos(force){
      try {
        var now = Date.now();
        if (!force && now - lastSave < 5000) return;
        lastSave = now;
        var c = cur(); if (!c) return;
        localStorage.setItem('sf-last-listen', JSON.stringify({ slug: c.slug, url: c.page, title: c.title, seconds: Math.floor(au.currentTime), lang: lang }));
      } catch (e) {}
    }
    function loadTrack(i, autoplay){
      if (i < 0 || i >= queue.length) return;
      idx = i;
      var c = cur();
      au.src = c.audio;
      au.playbackRate = RATES[rateIdx];
      au.volume = 1;
      refreshLabels();
      syncUI();
      if (autoplay) { var p = au.play(); if (p && p.catch) p.catch(function(){ setPlayGlyph(); }); }
    }
    function togglePlay(){
      if (au.paused) {
        if (playBtn) playBtn.textContent = '…';
        var p = au.play(); if (p && p.catch) p.catch(function(){ setPlayGlyph(); });
      } else { au.pause(); }
    }
    function stopSleep(){
      sleepMode = 0; sleepDeadline = 0;
      if (fadeTimer) { clearInterval(fadeTimer); fadeTimer = null; }
      au.volume = 1;
      if (sleepBtn) { sleepBtn.textContent = T.sleep; sleepBtn.setAttribute('aria-pressed', 'false'); }
    }
    function armSleep(){
      if (fadeTimer) { clearInterval(fadeTimer); fadeTimer = null; }
      if (sleepMode > 0) {
        sleepDeadline = Date.now() + sleepMode * 60000;
        fadeTimer = setInterval(function(){
          var remain = (sleepDeadline - Date.now()) / 1000;
          if (sleepBtn) sleepBtn.textContent = fmt(Math.max(0, remain));
          if (remain <= 15) au.volume = Math.max(0, remain / 15);
          if (remain <= 0) { au.pause(); stopSleep(); }
        }, 500);
      }
    }
    if (playBtn) playBtn.addEventListener('click', togglePlay);
    if (heroBtn) heroBtn.addEventListener('click', togglePlay);
    if (miniPlay) miniPlay.addEventListener('click', togglePlay);
    if (prevBtn) prevBtn.addEventListener('click', function(){ loadTrack(idx - 1, !au.paused); });
    if (nextBtn) nextBtn.addEventListener('click', function(){ loadTrack(idx + 1, true); });
    if (miniNext) miniNext.addEventListener('click', function(){ loadTrack(idx + 1, true); });
    au.addEventListener('play', function(){ started = true; setPlayGlyph(); });
    au.addEventListener('pause', function(){ setPlayGlyph(); savePos(true); });
    au.addEventListener('waiting', function(){ if (playBtn) playBtn.textContent = '…'; if (miniPlay) miniPlay.textContent = '…'; });
    au.addEventListener('playing', function(){ started = true; setPlayGlyph(); });
    au.addEventListener('ended', function(){
      try { localStorage.removeItem('sf-last-listen'); } catch (e) {}
      if (sleepMode === -1) { stopSleep(); au.currentTime = 0; setPlayGlyph(); syncUI(); return; }
      if (queueOn && idx + 1 < queue.length) { loadTrack(idx + 1, true); return; }
      au.currentTime = 0; setPlayGlyph(); syncUI();
    });
    au.addEventListener('timeupdate', function(){ syncUI(); savePos(false); });
    au.addEventListener('loadedmetadata', syncUI);
    if (track) track.addEventListener('click', function(ev){
      var r = track.getBoundingClientRect();
      var d = au.duration || (cur() ? cur().dur : 0) || 0;
      if (d > 0) au.currentTime = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)) * d;
      syncUI();
    });
    if (track) track.addEventListener('keydown', function(ev){
      var d = au.duration || 0;
      if (ev.key === 'ArrowRight') { au.currentTime = Math.min(d, au.currentTime + 10); syncUI(); ev.preventDefault(); }
      if (ev.key === 'ArrowLeft') { au.currentTime = Math.max(0, au.currentTime - 10); syncUI(); ev.preventDefault(); }
    });
    if (rateBtn) rateBtn.addEventListener('click', function(){
      rateIdx = (rateIdx + 1) % RATES.length;
      au.playbackRate = RATES[rateIdx];
      rateBtn.textContent = RATES[rateIdx].toFixed(2).replace(/0$/, '') + 'x';
      try { localStorage.setItem('sf-rate', String(RATES[rateIdx])); } catch (e) {}
    });
    if (sleepBtn) sleepBtn.addEventListener('click', function(){
      var modes = [0, 15, 30, 45, 60, -1];
      var mi = modes.indexOf(sleepMode);
      sleepMode = modes[(mi + 1) % modes.length];
      au.volume = 1;
      if (sleepMode === 0) { stopSleep(); return; }
      sleepBtn.setAttribute('aria-pressed', 'true');
      sleepBtn.textContent = sleepMode === -1 ? T.sleepEnd : fmt(sleepMode * 60);
      armSleep();
    });
    if (queueBtn) queueBtn.addEventListener('click', function(){
      queueOn = !queueOn;
      queueBtn.textContent = queueOn ? T.queueOn : T.queueOff;
      queueBtn.setAttribute('aria-pressed', queueOn ? 'true' : 'false');
      try { localStorage.setItem('sf-queue-on', queueOn ? '1' : '0'); } catch (e) {}
    });
    /* series playlist (slug list) overrides the track queue */
    function applySeriesQueue(slugs){
      fetch('/assets/audio-index.json').then(function(r){ return r.json(); }).then(function(aidx){
        var q = [];
        slugs.forEach(function(sl){
          var ent = aidx[sl] && aidx[sl][lang];
          if (ent) q.push({ slug: sl, title: ent.t, audio: ent.a, page: ent.p, dur: ent.d, narrator: ent.n });
        });
        if (q.length) {
          queue = q;
          idx = 0;
          for (var i = 0; i < q.length; i++) { if (q[i].slug === curSlug) { idx = i; break; } }
          refreshLabels();
        }
      }).catch(function(){});
    }
    try {
      var pl = JSON.parse(localStorage.getItem('sf-playlist') || 'null');
      if (pl && pl.length && pl.indexOf(curSlug) >= 0) applySeriesQueue(pl);
      else if (pl) localStorage.removeItem('sf-playlist');
    } catch (e) {}
    /* resume seek from #listen=<seconds> */
    var lm = location.hash.match(/^#listen=(\d+(?:\.\d+)?)$/);
    if (lm) {
      var seekTo = parseFloat(lm[1]);
      var applySeek = function(){
        var d = au.duration || (cur() ? cur().dur : 0) || 0;
        if (d > 0) { au.currentTime = Math.max(0, Math.min(d - 1, seekTo)); syncUI(); }
      };
      if (au.readyState >= 1) applySeek(); else au.addEventListener('loadedmetadata', applySeek, { once: true });
    }
    if ('mediaSession' in navigator) {
      try {
        navigator.mediaSession.setActionHandler('play', function(){ au.play(); });
        navigator.mediaSession.setActionHandler('pause', function(){ au.pause(); });
        navigator.mediaSession.setActionHandler('seekto', function(d){ if (d && typeof d.seekTime === 'number') au.currentTime = d.seekTime; });
        navigator.mediaSession.setActionHandler('nexttrack', function(){ loadTrack(idx + 1, true); });
        navigator.mediaSession.setActionHandler('previoustrack', function(){ loadTrack(idx - 1, true); });
      } catch (e) {}
    }
    /* sticky mini bar follows the main player out of view */
    if (mini && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function(entries){
        entries.forEach(function(en){
          mini.hidden = en.isIntersecting || !started;
        });
      }, { threshold: 0.05 });
      io.observe(ap);
    }
    au.playbackRate = RATES[rateIdx];
    if (rateBtn) rateBtn.textContent = RATES[rateIdx].toFixed(2).replace(/0$/, '') + 'x';
    if (queueBtn) { queueBtn.textContent = queueOn ? T.queueOn : T.queueOff; queueBtn.setAttribute('aria-pressed', queueOn ? 'true' : 'false'); }
    refreshLabels();
    syncUI();
    try {
      var wantPlay = sessionStorage.getItem('sf-autoplay') === '1' || /[?&]play=1/.test(location.search);
      if (wantPlay) {
        sessionStorage.removeItem('sf-autoplay');
        var p0 = au.play(); if (p0 && p0.catch) p0.catch(function(){});
      }
    } catch (e) {}
  }

  /* resume listening strip (batch 7): home page only; series play button. */
  (function(){
    function fmt(s){ s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
    var rl = document.getElementById('resume-listen');
    if (rl) {
      try {
        var data = JSON.parse(localStorage.getItem('sf-last-listen') || 'null');
        if (data && data.url && data.seconds >= 0) {
          var title = null;
          var cands = [data.url, data.url.replace('/articles/', '/en/articles/')];
          for (var i = 0; i < cands.length; i++) {
            var a = document.querySelector('a[href="' + cands[i] + '"]');
            if (a) { title = a.textContent.trim(); break; }
          }
          rl.href = data.url + '#listen=' + Math.floor(data.seconds);
          rl.querySelector('.rl-title').textContent = title || data.title || '';
          rl.querySelector('.rl-time').textContent = fmt(data.seconds);
          rl.hidden = false;
        }
      } catch (e) {}
    }
    var pb = document.querySelector('.series-play');
    if (pb) {
      pb.addEventListener('click', function(){
        try {
          var list = JSON.parse(pb.getAttribute('data-playlist') || '[]');
          var first = pb.getAttribute('data-first');
          if (list.length && first) {
            localStorage.setItem('sf-playlist', JSON.stringify(list));
            try { sessionStorage.setItem('sf-autoplay', '1'); } catch (e) {}
            window.location.href = first + '?play=1';
          }
        } catch (e) {}
      });
    }
  })();


  /* listen queue add/remove (2026-12-30): sf-playlist stays a slug array,
     the same format the article player resolves via audio-index.json. */
  (function(){
    var zh = document.documentElement.lang.indexOf('zh') === 0;
    function getQ(){ try { var q = JSON.parse(localStorage.getItem('sf-playlist') || '[]'); return Array.isArray(q) ? q : []; } catch(e){ return []; } }
    function setQ(q){ try { if (q.length) localStorage.setItem('sf-playlist', JSON.stringify(q)); else localStorage.removeItem('sf-playlist'); } catch(e){} }
    function paint(){
      var q = getQ();
      document.querySelectorAll('.queue-add').forEach(function(b){
        var on = q.indexOf(b.getAttribute('data-slug')) >= 0;
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        b.textContent = on ? (zh ? '已在佇列 ✓' : 'In queue ✓') : (zh ? '加入聽書佇列' : 'Add to listen queue');
      });
    }
    document.querySelectorAll('.queue-add').forEach(function(b){
      b.addEventListener('click', function(){
        var slug = b.getAttribute('data-slug'), q = getQ(), i = q.indexOf(slug);
        if (i >= 0) q.splice(i, 1); else q.push(slug);
        setQ(q); paint();
      });
    });
    paint();
    /* today-listen: pick by local date so it rotates daily even between
       builds; shuffle swaps in another book from the embedded pool. */
    var poolEl = document.getElementById('today-pool');
    var tl = document.querySelector('.today-listen');
    /* daily digest: bedtime story + line of the day rotate by local date */
    var dailyEl = document.getElementById('daily-pool');
    if (dailyEl) {
      try {
        var dp = JSON.parse(dailyEl.textContent) || {};
        var dn = new Date();
        var dnum = Math.floor(Date.UTC(dn.getFullYear(), dn.getMonth(), dn.getDate()) / 86400000);
        var dateEl = document.getElementById('daily-date');
        if (dateEl) dateEl.textContent = zh ? (dn.getMonth() + 1) + ' 月 ' + dn.getDate() + ' 日' : dn.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
        if (dp.bed && dp.bed.length) {
          var bed = dp.bed[dnum % dp.bed.length];
          var bt = document.querySelector('.daily-bed-title');
          if (bt) { bt.textContent = bed.title; bt.href = bed.url; }
          var bm = document.querySelector('.daily-bed-meta');
          if (bm) bm.textContent = bed.meta;
          var bp = document.querySelector('.daily-bed-play');
          if (bp) bp.href = bed.url + '?play=1#listen=0';
          var bq = document.querySelector('.daily-bed-queue');
          if (bq) bq.setAttribute('data-slug', bed.slug);
        }
        if (dp.quote && dp.quote.length) {
          var quo = dp.quote[(dnum + 37) % dp.quote.length];
          var qEl = document.querySelector('.daily-quote');
          if (qEl) qEl.textContent = quo.quote;
          var ql = document.querySelector('.daily-quote-link');
          if (ql) { ql.textContent = '《' + quo.book + '》'; ql.href = quo.url; }
          var qa = document.querySelector('.daily-quote-author');
          if (qa) qa.textContent = quo.author || '';
        }
        paint();
      } catch(e){}
    }
    if (poolEl && tl) {
      var pool = [];
      try { pool = JSON.parse(poolEl.textContent) || []; } catch(e){}
      var cur = -1;
      function show(i){
        if (!pool.length) return;
        cur = ((i % pool.length) + pool.length) % pool.length;
        var b = pool[cur];
        tl.querySelector('.tl-cover').src = b.cover;
        tl.querySelector('.tl-cover').alt = b.alt || '';
        var titleA = tl.querySelector('.tl-title a');
        titleA.textContent = b.title; titleA.href = b.url;
        tl.querySelector('.tl-sub').textContent = b.sub;
        tl.querySelector('.tl-meta').textContent = b.meta;
        tl.querySelector('.tl-play').href = b.url + '?play=1#listen=0';
        var qa = tl.querySelector('.queue-add'); if (qa) qa.setAttribute('data-slug', b.slug);
        var art = tl.querySelector('.cover-art');
        if (art) { art.href = b.url; art.setAttribute('aria-label', b.title); }
        paint();
      }
      if (pool.length) {
        var now = new Date();
        var dayNum = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
        show(dayNum % pool.length);
        var sh = tl.querySelector('.tl-shuffle');
        if (sh) sh.addEventListener('click', function(){
          if (pool.length < 2) return;
          var n = cur;
          while (n === cur) n = Math.floor(Math.random() * pool.length);
          show(n);
        });
      }
    }
  })();

  /* quote card (batch 8): select text in .article-body -> floating button ->
     canvas card (paper style, quote + title + SlowFolio mark), download/share. */
  (function(){
    var body = document.querySelector('.article-body');
    if (!body) return;
    var zh = document.documentElement.lang.indexOf('zh') === 0;
    var T = {
      make: zh ? '製成圖卡' : 'Make a card',
      download: zh ? '下載圖片' : 'Download image',
      share: zh ? '分享' : 'Share',
      close: zh ? '關閉' : 'Close',
      mark: zh ? 'SlowFolio 人間手札' : 'Slowfolio',
      title: zh ? '書摘圖卡' : 'Quote Card'
    };
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'quote-btn';
    btn.textContent = T.make;
    btn.hidden = true;
    document.body.appendChild(btn);
    var currentQuote = '';
    function hideBtn(){ btn.hidden = true; }
    function onSel(){
      var sel = window.getSelection();
      if (!sel || sel.isCollapsed) { hideBtn(); return; }
      var text = sel.toString().replace(/\s+/g, ' ').trim();
      if (text.length < 10) { hideBtn(); return; }
      var node = sel.anchorNode;
      if (!node || !body.contains(node.nodeType === 1 ? node : node.parentNode)) { hideBtn(); return; }
      currentQuote = text;
      try {
        var r = sel.getRangeAt(0).getBoundingClientRect();
        var x = Math.max(8, Math.min(window.innerWidth - 140, r.left + window.scrollX + r.width / 2 - 60));
        var y = r.bottom + window.scrollY + 10;
        btn.style.left = x + 'px';
        btn.style.top = y + 'px';
      } catch (e) {}
      btn.hidden = false;
    }
    document.addEventListener('mouseup', function(){ setTimeout(onSel, 10); });
    document.addEventListener('touchend', function(){ setTimeout(onSel, 10); });
    document.addEventListener('selectionchange', function(){
      var sel = window.getSelection();
      if (!sel || sel.isCollapsed) hideBtn();
    });
    var overlay = document.createElement('div');
    overlay.className = 'quote-modal';
    overlay.hidden = true;
    overlay.innerHTML = '<div class="quote-card-box" role="dialog" aria-label="' + T.title + '">' +
      '<canvas class="quote-canvas" width="1080" height="1350"></canvas>' +
      '<div class="quote-actions">' +
      '<button type="button" class="quote-download">' + T.download + '</button>' +
      '<button type="button" class="quote-share">' + T.share + '</button>' +
      '<button type="button" class="quote-close">' + T.close + '</button>' +
      '</div></div>';
    document.body.appendChild(overlay);
    var canvas = overlay.querySelector('.quote-canvas');
    function wrapText(ctx, text, maxW){
      var lines = [], cur = '';
      var chars = text.split('');
      for (var i = 0; i < chars.length; i++) {
        var test = cur + chars[i];
        if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = chars[i]; }
        else cur = test;
      }
      if (cur) lines.push(cur);
      return lines;
    }
    function drawCard(quote){
      var ctx = canvas.getContext('2d');
      var W = 1080, H = 1350;
      ctx.fillStyle = '#FDFCF8'; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#B89B5E'; ctx.lineWidth = 3;
      ctx.strokeRect(48, 48, W - 96, H - 96);
      ctx.fillStyle = '#1B1B18'; ctx.fillRect(90, 90, 72, 72);
      ctx.fillStyle = '#FDFCF8'; ctx.font = '700 44px Georgia, serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('S', 126, 128);
      ctx.fillStyle = '#8A8578'; ctx.font = '24px Georgia, "Songti TC", "Noto Serif TC", serif';
      ctx.textAlign = 'left'; ctx.fillText(T.mark, 182, 128);
      ctx.fillStyle = '#B89B5E'; ctx.fillRect(90, 200, 120, 4);
      var title = (document.querySelector('h1') || {}).textContent || '';
      ctx.fillStyle = '#1B1B18';
      ctx.font = '44px Georgia, "Songti TC", "Noto Serif TC", serif';
      ctx.textBaseline = 'top';
      var lines = wrapText(ctx, '「' + quote + '」', W - 180);
      if (lines.length > 12) { lines = lines.slice(0, 12); lines[11] += '…'; }
      var lineH = 72, startY = 330;
      for (var i = 0; i < lines.length; i++) ctx.fillText(lines[i], 90, startY + i * lineH);
      var ty = H - 220;
      ctx.fillStyle = '#B89B5E'; ctx.fillRect(90, ty - 24, 120, 4);
      ctx.fillStyle = '#1B1B18'; ctx.font = '34px Georgia, "Songti TC", "Noto Serif TC", serif';
      var tlines = wrapText(ctx, title, W - 180);
      if (tlines.length > 2) tlines = tlines.slice(0, 2);
      for (var j = 0; j < tlines.length; j++) ctx.fillText(tlines[j], 90, ty + j * 52);
      ctx.fillStyle = '#8A8578'; ctx.font = '24px Georgia, serif';
      ctx.fillText('slowfolio.app', 90, H - 110);
    }
    function cardBlob(cb){ canvas.toBlob(cb, 'image/png'); }
    function downloadBlob(blob){
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'slowfolio-card.png';
      a.click();
      setTimeout(function(){ URL.revokeObjectURL(a.href); }, 5000);
    }
    overlay.querySelector('.quote-download').addEventListener('click', function(){
      cardBlob(function(blob){ if (blob) downloadBlob(blob); });
    });
    overlay.querySelector('.quote-share').addEventListener('click', function(){
      cardBlob(function(blob){
        if (!blob) return;
        var file = new File([blob], 'slowfolio-card.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          navigator.share({ files: [file], title: document.title }).catch(function(){});
        } else {
          downloadBlob(blob);
        }
      });
    });
    overlay.querySelector('.quote-close').addEventListener('click', function(){ overlay.hidden = true; });
    overlay.addEventListener('click', function(ev){ if (ev.target === overlay) overlay.hidden = true; });
    btn.addEventListener('click', function(){
      if (!currentQuote) return;
      drawCard(currentQuote);
      overlay.hidden = false;
      hideBtn();
      try { window.getSelection().removeAllRanges(); } catch (e) {}
    });
  })();

  /* home cover ambience (2026-12-17 video pilot): muted loop behind the
     book cover. Lazy via IntersectionObserver + data-src so it never
     competes with the hero image (LCP); skipped entirely under
     prefers-reduced-motion or Save-Data, leaving the static poster/dark
     panel. Pauses when scrolled out of view. */
  var amb = document.querySelector('video.cover-amb');
  if (amb && !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
      !(navigator.connection && navigator.connection.saveData)) {
    var ambLoad = function(){
      if (!amb.src) { amb.src = amb.getAttribute('data-src'); }
      var p = amb.play(); if (p && p.catch) p.catch(function(){});
    };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function(es){
        es.forEach(function(e){ if (e.isIntersecting) ambLoad(); else if (!amb.paused) amb.pause(); });
      }, {threshold: 0.1}).observe(amb);
    } else { ambLoad(); }
  }
