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
    if (e.target.closest('button, a, .lightbox, .intro, .polaroid, .scratch')) return;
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
      : `${totalDays.toLocaleString()} days of loving you · ${toNext} days until our next anniversary`;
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
    b.onclick = () => openLb(i);
    wall.appendChild(b);
  });

  // Lightbox
  const lb = $('lightbox');
  let lbi = 0;
  function openLb(i) {
    lbi = (i + photos.length) % photos.length;
    $('lbImg').src = photos[lbi].src;
    $('lbCap').textContent = photos[lbi].caption || `${lbi + 1} / ${photos.length}`;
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

  // ---------- Scratch card ----------
  (function () {
    const wrap = $('scratch'), cv = $('scratchCanvas');
    if (!wrap || !cv) return;
    const S = C.scratch || {};
    $('scratchTitle').textContent = S.title || 'You just won…';
    $('scratchMsg').textContent = S.message || 'One forever with me.';
    const ctx = cv.getContext('2d');
    let done = false, drawing = false, last = null, moves = 0;

    function paint() {
      const r = wrap.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
      cv.width = r.width * dpr; cv.height = r.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const g = ctx.createLinearGradient(0, 0, r.width, r.height);
      g.addColorStop(0, '#f7d9b0'); g.addColorStop(.5, '#d9a66f'); g.addColorStop(1, '#f3c9a0');
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = g; ctx.fillRect(0, 0, r.width, r.height);
      for (let i = 0; i < 260; i++) { // sparkle grain
        ctx.fillStyle = `rgba(255,255,255,${Math.random() * .35})`;
        ctx.fillRect(Math.random() * r.width, Math.random() * r.height, 1.5, 1.5);
      }
      ctx.fillStyle = 'rgba(90,40,30,.75)';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '600 13px Poppins, sans-serif';
      ctx.fillText('S C R A T C H   M E', r.width / 2, r.height / 2 - 14);
      ctx.font = '28px "Great Vibes", cursive';
      ctx.fillText('a little love ticket', r.width / 2, r.height / 2 + 16);
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineCap = ctx.lineJoin = 'round'; ctx.lineWidth = 42;
    }
    function pos(e) { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    function scratchTo(p) {
      ctx.beginPath(); ctx.moveTo(...(last || p)); ctx.lineTo(...p); ctx.stroke();
      last = p;
      if (++moves % 12 === 0) check();
    }
    function check() {
      const d = ctx.getImageData(0, 0, cv.width, cv.height).data;
      let clear = 0, n = 0;
      for (let i = 3; i < d.length; i += 64) { n++; if (d[i] === 0) clear++; }
      if (clear / n > 0.5) finish();
    }
    function finish() {
      if (done) return;
      done = true; wrap.classList.add('won');
      $('scratchHint').textContent = 'keep this ticket forever';
      const [x, y] = centerOf(wrap); burst(x, y, 40, 260);
    }
    cv.addEventListener('pointerdown', (e) => { if (done) return; drawing = true; last = null; try { cv.setPointerCapture(e.pointerId); } catch (err) {} scratchTo(pos(e)); });
    cv.addEventListener('pointermove', (e) => { if (drawing && !done) scratchTo(pos(e)); });
    ['pointerup', 'pointercancel'].forEach((t) => cv.addEventListener(t, () => { drawing = false; if (!done) check(); }));
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(paint);
    paint();
    let rw = wrap.clientWidth;
    window.addEventListener('resize', () => { if (!done && wrap.clientWidth !== rw) { rw = wrap.clientWidth; paint(); } });
  })();

  // ---------- 11:11 wish ----------
  $('wishBtn').addEventListener('click', (e) => {
    const btn = e.currentTarget;
    const [x, y] = centerOf(btn);
    burst(x, y, 36, 240);
    for (let i = 0; i < 5; i++) setTimeout(shootingStar, i * 260);
    btn.innerHTML = 'Wish made — it\'s still you <svg class="ico"><use href="#pheart"/></svg>';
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
