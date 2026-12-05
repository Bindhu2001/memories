(function () {
  const C = window.MEMORY_CONFIG || {};
  const $ = (id) => document.getElementById(id);
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = {
    get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} },
  };

  // ---------- Heart burst effect ----------
  const fx = $('fx');
  function burst(x, y, n, spread) {
    if (reduce) n = Math.min(n, 6);
    for (let i = 0; i < n; i++) {
      const h = document.createElement('span');
      h.className = 'pop';
      h.innerHTML = '<svg viewBox="0 0 24 24"><use href="#pheart"/></svg>';
      const a = Math.random() * Math.PI * 2;
      const d = (spread || 120) * (0.4 + Math.random() * 0.8);
      const s = 12 + Math.random() * 18;
      h.style.cssText = `left:${x}px;top:${y}px;width:${s}px;height:${s}px;` +
        `--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d - 40}px;--r:${Math.random() * 120 - 60}deg;` +
        `animation-duration:${0.9 + Math.random() * 0.8}s`;
      fx.appendChild(h);
      setTimeout(() => h.remove(), 1800);
    }
  }
  function centerOf(el) {
    const r = el.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  }

  // Little hearts wherever she taps (but not on controls)
  document.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button, a, .lightbox, .intro, .polaroid, .yr-panel')) return;
    burst(e.clientX, e.clientY, 6, 50);
  });

  // ---------- Music (optional) ----------
  let audio = null;
  if (C.music) {
    audio = new Audio(C.music);
    audio.loop = true;
    const mb = $('musicBtn');
    mb.hidden = false;
    const sync = () => mb.classList.toggle('playing', !audio.paused);
    mb.onclick = () => { audio.paused ? audio.play().catch(() => {}) : audio.pause(); };
    audio.addEventListener('play', sync);
    audio.addEventListener('pause', sync);
  }

  // ---------- Gift intro ----------
  const intro = $('intro');
  if (C.giftTo) $('giftTo').textContent = C.giftTo;

  function revealHero() {
    document.body.classList.remove('is-locked');
    document.body.classList.add('is-open');
    const lines = document.querySelectorAll('#verse .line');
    lines.forEach((l, i) => setTimeout(() => l.classList.add('in'), reduce ? 0 : 900 + i * 900));
  }

  if (store.get('giftOpened')) {
    intro.remove();
    revealHero();
  } else {
    $('giftBtn').addEventListener('click', () => {
      const gift = $('giftBtn');
      if (gift.classList.contains('opening')) return;
      gift.classList.add('opening');
      if (audio) audio.play().catch(() => {});
      const [x, y] = centerOf(gift);
      setTimeout(() => { burst(x, y, 40, 260); }, 450);
      setTimeout(() => { burst(x, y, 24, 180); }, 750);
      setTimeout(() => { intro.classList.add('gone'); revealHero(); }, 1100);
      setTimeout(() => intro.remove(), 2400);
      store.set('giftOpened', '1');
    });
  }

  // ---------- Live counter ----------
  const since = new Date((C.since || '2022-12-31') + 'T00:00:00');
  const pad = (n) => String(n).padStart(2, '0');
  function addYears(d, n) { const x = new Date(d); x.setFullYear(x.getFullYear() + n); return x; }
  function tick() {
    const now = new Date();
    let years = now.getFullYear() - since.getFullYear();
    if (addYears(since, years) > now) years--;
    const anchor = addYears(since, years);
    let ms = now - anchor;
    const days = Math.floor(ms / 864e5); ms -= days * 864e5;
    const hours = Math.floor(ms / 36e5); ms -= hours * 36e5;
    const mins = Math.floor(ms / 6e4); ms -= mins * 6e4;
    const secs = Math.floor(ms / 1e3);
    $('cYears').textContent = years;
    $('cDays').textContent = days;
    $('cHours').textContent = pad(hours);
    $('cMins').textContent = pad(mins);
    $('cSecs').textContent = pad(secs);

    const totalDays = Math.floor((now - since) / 864e5);
    const next = addYears(since, years + 1);
    const isToday = now.getMonth() === since.getMonth() && now.getDate() === since.getDate();
    const toNext = Math.ceil((next - now) / 864e5);
    $('counterSub').textContent = isToday
      ? `${totalDays.toLocaleString()} days of loving you — and today is our day.`
      : `${totalDays.toLocaleString()} days of loving you · ${toNext} days until our next Anniversary`;
  }
  tick();
  setInterval(tick, 1000);

  // ---------- Polaroid wall ----------
  const photos = (C.photos || [1, 4, 2, 8, 7, 9, 12, 10, 5, 11, 3, 6].map((n) => ({ src: `images/collage/${n}.jpg` })));
  const wall = $('polaroids');
  photos.forEach((p, i) => {
    const b = document.createElement('button');
    b.className = 'polaroid reveal';
    b.style.setProperty('--tilt', ((i * 37) % 13 - 6) + 'deg');
    b.style.setProperty('--delay', (i % 4) * 90 + 'ms');
    b.setAttribute('aria-label', 'Open photo ' + (i + 1));
    b.innerHTML = `<span class="tape"></span><img loading="lazy" alt="" src="${p.src}"><span class="cap"></span>`;
    b.querySelector('.cap').textContent = p.caption || '';
    if (!p.caption) b.querySelector('.cap').innerHTML = '<svg class="ico"><use href="#pheart"/></svg>';
    b.onclick = () => openLb(i, photos);
    wall.appendChild(b);
  });

  // Lightbox
  const lb = $('lightbox');
  let lbi = 0, lbList = photos;
  function openLb(i, list) {
    if (list) lbList = list;
    lbi = (i + lbList.length) % lbList.length;
    $('lbImg').src = lbList[lbi].src;
    $('lbCap').textContent = lbList[lbi].caption || `${lbi + 1} / ${lbList.length}`;
    lb.classList.add('open');
    lb.setAttribute('aria-hidden', 'false');
  }
  function closeLb() { lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true'); }
  $('lbPrev').onclick = () => openLb(lbi - 1);
  $('lbNext').onclick = () => openLb(lbi + 1);
  $('lbClose').onclick = closeLb;
  lb.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', (e) => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowLeft') openLb(lbi - 1);
    if (e.key === 'ArrowRight') openLb(lbi + 1);
  });
  let sx = null;
  lb.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', (e) => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 50) openLb(lbi + (dx < 0 ? 1 : -1));
    sx = null;
  });

  // ---------- Our 4 years (milestone timeline) ----------
  (function () {
    const list = C.milestones || [];
    if (!$('story') || !list.length) { if ($('story')) $('story').hidden = true; return; }
    const since = new Date(C.since + 'T00:00:00');
    const day = (s) => new Date(s + 'T00:00:00');
    const addY = (d, y) => { const x = new Date(d); x.setFullYear(x.getFullYear() + y); return x; };
    const fmt = (d) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    const yearOf = (d) => { let y = 0; while (addY(since, y + 1) <= d) y++; return y; }; // 0 = Year 1
    const ms = list.filter((m) => m.date).map((m) => ({ ...m, d: day(m.date) })).sort((a, b) => a.d - b.d);
    const count = Math.max(yearOf(new Date()) + 1, ...ms.map((m) => yearOf(m.d) + 1));
    const groups = Array.from({ length: count }, () => []);
    ms.forEach((m) => groups[yearOf(m.d)].push(m));
    const src = (p) => (p.includes('/') ? p : 'images/milestones/' + p);

    const tabs = groups.map((g, i) => {
      const t = document.createElement('button');
      t.setAttribute('role', 'tab');
      t.textContent = 'Year ' + (i + 1);
      t.addEventListener('click', () => show(i));
      $('yrTabs').appendChild(t);
      return t;
    });

    let cur = -1;
    function show(i) {
      i = Math.max(0, Math.min(count - 1, i));
      if (i === cur) return;
      const dir = i > cur ? 1 : -1;
      cur = i;
      tabs.forEach((t, k) => { t.classList.toggle('on', k === i); t.setAttribute('aria-selected', k === i); });
      $('yrPrev').disabled = i === 0;
      $('yrNext').disabled = i === count - 1;
      $('yrTitle').textContent = 'Year ' + (i + 1);
      const end = new Date(addY(since, i + 1) - 864e5);
      $('yrRange').textContent = fmt(addY(since, i)) + ' – ' + (end > new Date() ? 'today' : fmt(end));
      const ol = $('msList');
      ol.replaceChildren();
      const shots = groups[i].filter((m) => m.photo).map((m) => ({ src: src(m.photo), caption: m.title + ' · ' + fmt(m.d) }));
      groups[i].forEach((m) => {
        const li = document.createElement('li');
        li.className = 'ms';
        const ph = document.createElement(m.photo ? 'button' : 'span');
        ph.className = 'ms-photo' + (m.photo ? '' : ' no-photo');
        if (m.photo) {
          ph.setAttribute('aria-label', 'Open photo: ' + m.title);
          ph.innerHTML = '<img loading="lazy" alt="">';
          ph.querySelector('img').src = src(m.photo);
          const k = shots.findIndex((s) => s.src === src(m.photo));
          ph.addEventListener('click', () => openLb(k, shots));
        } else ph.innerHTML = '<svg class="ico"><use href="#pheart"/></svg>';
        const body = document.createElement('div');
        body.className = 'ms-body';
        body.innerHTML = '<time></time><h4></h4><p></p>';
        body.querySelector('time').textContent = fmt(m.d);
        body.querySelector('h4').textContent = m.title || '';
        body.querySelector('p').textContent = m.note || '';
        li.append(ph, body);
        ol.appendChild(li);
      });
      if (!groups[i].length) ol.innerHTML = '<li class="ms-empty">No milestones here yet.</li>';
      const p = $('yrPanel');
      p.classList.remove('slide-l', 'slide-r');
      void p.offsetWidth;
      p.classList.add(dir > 0 ? 'slide-l' : 'slide-r');
    }
    $('yrPrev').addEventListener('click', () => show(cur - 1));
    $('yrNext').addEventListener('click', () => show(cur + 1));
    // swipe left/right on the panel to change year
    let sx = null, sy = 0;
    $('yrPanel').addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    $('yrPanel').addEventListener('touchend', (e) => {
      if (sx === null) return;
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) show(cur + (dx < 0 ? 1 : -1));
      sx = null;
    });
    show(0);
  })();

  // ---------- 11:11 wish ----------
  $('wishBtn').addEventListener('click', (e) => {
    const btn = e.currentTarget;
    const [x, y] = centerOf(btn);
    burst(x, y, 36, 240);
    for (let i = 0; i < 5; i++) setTimeout(shootingStar, i * 260);
    const t = document.createElement('span');
    t.className = 'wish-text';
    t.innerHTML = 'Your wish will come true very <span class="nb">soon <svg class="ico"><use href="#pheart"/></svg></span>';
    btn.replaceChildren(t);
  });
  function shootingStar() {
    const st = document.createElement('span');
    st.className = 'shoot';
    st.style.top = Math.random() * 40 + '%';
    st.style.left = 40 + Math.random() * 60 + '%';
    fx.appendChild(st);
    setTimeout(() => st.remove(), 1400);
  }

  // ---------- Reveal on scroll ----------
  const io = 'IntersectionObserver' in window
    ? new IntersectionObserver((entries) => entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      }), { threshold: 0.15, rootMargin: '0px 0px -40px 0px' })
    : null;
  document.querySelectorAll('.reveal').forEach((el) => (io ? io.observe(el) : el.classList.add('in')));
})();
