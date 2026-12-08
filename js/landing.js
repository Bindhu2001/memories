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

  // ---------- Our 4 years: one page per year, then the pages still to come ----------
  (function () {
    const years = C.years || [];
    const list = C.milestones || [];
    if (!$('story') || (!years.length && !list.length)) { if ($('story')) $('story').hidden = true; return; }
    const since = new Date(C.since + 'T00:00:00');
    const day = (s) => new Date(s + 'T00:00:00');
    const addY = (d, y) => { const x = new Date(d); x.setFullYear(x.getFullYear() + y); return x; };
    const fmt = (d) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    const yearOf = (d) => { let y = 0; while (addY(since, y + 1) <= d) y++; return y; }; // 0 = Year 1
    const ms = list.filter((m) => m.date).map((m) => ({ ...m, d: day(m.date) })).sort((a, b) => a.d - b.d);
    const count = Math.max(years.length, ...ms.map((m) => yearOf(m.d) + 1));
    const groups = Array.from({ length: count }, () => []);
    ms.forEach((m) => groups[yearOf(m.d)].push(m));
    const src = (p) => (p.includes('/') ? p : 'images/milestones/' + p);
    const shots = years.filter((y) => y.photo).map((y) => ({ src: y.photo, caption: y.note || '' }));
    const heart = '<svg class="ico"><use href="#pheart"/></svg>';
    // 1st, 2nd, 3rd, 4th ... 11th, 12th, 13th ... 21st
    const nth = (n) => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
    const el =(tag, cls, text) => {
      const x = document.createElement(tag);
      if (cls) x.className = cls;
      if (text) x.textContent = text;
      return x;
    };
    // A photo that opens full size in the lightbox
    function photoButton(cls, path, label, album) {
      const b = el('button', cls);
      b.setAttribute('aria-label', label);
      const img = el('img');
      img.loading = 'lazy';
      img.alt = '';
      img.src = path;
      b.appendChild(img);
      b.addEventListener('click', () => openLb(album.findIndex((s) => s.src === path), album));
      return b;
    }

    function yearPage(i) {
      const y = years[i] || {};
      const page = el('article', 'yr-page');
      const end = new Date(addY(since, i + 1) - 864e5);
      page.append(
        el('h3', 'yr-title', nth(i + 1) + ' Year'),
        el('p', 'yr-range', fmt(addY(since, i)) + ' – ' + (end > new Date() ? 'today' : fmt(end)))
      );
      if (y.photo) {
        const shot = photoButton('yr-shot', y.photo, 'Open the ' + nth(i + 1) + ' year photo', shots);
        shot.firstChild.style.objectPosition = y.focus || '50% 50%';
        page.appendChild(shot);
      }
      if (y.note) page.appendChild(el('p', 'yr-note', y.note));
      if (groups[i].length) {
        const ol = el('ol', 'ms-list');
        const own = groups[i].filter((m) => m.photo).map((m) => ({ src: src(m.photo), caption: m.title + ' · ' + fmt(m.d) }));
        groups[i].forEach((m) => {
          const li = el('li', 'ms');
          let mark;
          if (m.photo) mark = photoButton('ms-photo', src(m.photo), 'Open photo: ' + m.title, own);
          else { mark = el('span', 'ms-dot'); mark.innerHTML = heart; }
          const body = el('div', 'ms-body');
          body.append(el('time', '', fmt(m.d)), el('h4', '', m.title || ''), el('p', '', m.note || ''));
          li.append(mark, body);
          ol.appendChild(li);
        });
        page.appendChild(ol);
      }
      return page;
    }

    // The last page: everything still to be written
    function futurePage() {
      const page = el('article', 'yr-page yr-future');
      page.innerHTML =
        '<div class="yr-book" aria-hidden="true"><i></i><i></i><span>' + heart + '</span></div>' +
        '<p class="yr-big"><b id="yrBig">100</b>+</p>' +
        '<h3 class="yr-title">pages still waiting for us</h3>' +
        '<p class="yr-note">The 5th year, the 10th, the 50th and every one after. I want to fill them all with you.</p>' +
        '<button class="yr-again" type="button">Read from the 1st Year</button>';
      page.querySelector('.yr-again').addEventListener('click', () => show(0));
      return page;
    }

    const pages = groups.map((g, i) => yearPage(i)).concat(futurePage());
    const last = pages.length - 1;
    $('yrPages').append(...pages);

    const nums = pages.map((page, i) => {
      if (i === last) $('yrNums').appendChild(el('span', 'yr-gap', '…'));
      const b = el('button', i === last ? 'yr-more' : '', i === last ? '100+' : String(i + 1));
      b.type = 'button';
      b.setAttribute('aria-label', i === last ? 'The pages still to come' : nth(i + 1) + ' year');
      b.addEventListener('click', () => show(i));
      $('yrNums').appendChild(b);
      return b;
    });

    // Rolls the big number up from the next page to 100
    let roll = 0;
    function countUp() {
      clearInterval(roll);
      const out = $('yrBig'), from = count + 1, steps = 40;
      if (reduce) { out.textContent = 100; return; }
      let n = 0;
      out.textContent = from;
      roll = setInterval(() => {
        n++;
        out.textContent = Math.round(from + (100 - from) * (1 - Math.pow(1 - n / steps, 3)));
        if (n >= steps) clearInterval(roll);
      }, 40);
    }

    let cur = -1;
    function show(i) {
      i = Math.max(0, Math.min(last, i));
      if (i === cur) return;
      const first = cur === -1;
      const dir = i > cur ? 'from-right' : 'from-left';
      cur = i;
      pages.forEach((p, k) => {
        p.classList.remove('on', 'from-right', 'from-left');
        p.setAttribute('aria-hidden', k !== i);
      });
      void pages[i].offsetWidth; // restart the page-turn animation
      pages[i].classList.add('on');
      if (!first) pages[i].classList.add(dir);
      nums.forEach((b, k) => {
        b.classList.toggle('on', k === i);
        if (k === i) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
      });
      $('yrPrev').disabled = i === 0;
      $('yrNext').disabled = i === last;
      $('yrCount').textContent = i === last ? 'To be continued, forever' : 'Page ' + (i + 1) + ' of 100+';
      if (i === last) {
        countUp();
        setTimeout(() => { if (cur === last) burst(...centerOf(pages[last].querySelector('.yr-book')), 28, 170); }, 350);
      }
    }
    $('yrPrev').addEventListener('click', () => show(cur - 1));
    $('yrNext').addEventListener('click', () => show(cur + 1));
    $('yrPanel').addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') show(cur - 1);
      if (e.key === 'ArrowRight') show(cur + 1);
    });
    // swipe left/right on the panel to turn the page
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
