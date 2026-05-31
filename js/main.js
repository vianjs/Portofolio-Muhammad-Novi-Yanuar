

// ══════════════════════════════════════
//  VISITOR COUNTER
// ══════════════════════════════════════
(function initVisitorCounter() {

  const KEY_COUNT   = 'mny_visitor_count_v1';
  const KEY_VISITED = 'mny_has_visited_v1';

  // ── Seed realistis: mulai dari angka acak 180–340
  //    supaya tidak kelihatan baru dari 1
  function getSeed() {
    const KEY_SEED = 'mny_visitor_seed_v1';
    let seed = parseInt(localStorage.getItem(KEY_SEED) || '0', 10);
    if (!seed) {
      seed = 180 + Math.floor(Math.random() * 160); // 180–339
      localStorage.setItem(KEY_SEED, seed);
    }
    return seed;
  }

  // ── Ambil / increment counter ──────────────────────────
  function getCount() {
    const seed  = getSeed();
    const raw   = parseInt(localStorage.getItem(KEY_COUNT) || '0', 10);
    return raw < seed ? seed : raw;
  }

  function incrementIfNew() {
    const alreadyVisited = localStorage.getItem(KEY_VISITED);
    let count = getCount();
    if (!alreadyVisited) {
      count++;
      localStorage.setItem(KEY_COUNT,   count);
      localStorage.setItem(KEY_VISITED, '1');
    }
    return count;
  }

  // ── Count-up animation ─────────────────────────────────
  function animateCountUp(el, from, to, duration) {
    const start = performance.now();
    const diff  = to - from;
    function tick(now) {
      const prog = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - prog, 3);
      el.textContent = Math.round(from + diff * ease).toLocaleString('id-ID');
      if (prog < 1) requestAnimationFrame(tick);
      else {
        el.textContent = to.toLocaleString('id-ID');
        el.classList.add('pop');
        setTimeout(() => el.classList.remove('pop'), 400);
      }
    }
    requestAnimationFrame(tick);
  }

  // ── Simulate "live" trickle: sesekali +1 setelah beberapa menit ──
  function startLiveTrickle(currentCount) {
    // Setiap 3–8 menit ada pengunjung baru (simulasi)
    function scheduleNext() {
      const delay = (180 + Math.random() * 300) * 1000; // 3–8 menit
      setTimeout(() => {
        currentCount++;
        localStorage.setItem(KEY_COUNT, currentCount);
        const numEl = document.getElementById('visitor-num');
        if (numEl) {
          const prev = parseInt(numEl.textContent.replace(/\./g, ''), 10) || currentCount - 1;
          animateCountUp(numEl, prev, currentCount, 600);
        }
        updateFooter(currentCount);
        scheduleNext();
      }, delay);
    }
    scheduleNext();
  }

  // ── Update footer text ─────────────────────────────────
  function updateFooter(count) {
    const el = document.getElementById('footer-visitor-text');
    if (el) el.textContent = `Sudah ${count.toLocaleString('id-ID')} orang mengunjungi portofolio ini`;
  }

  // ── Init ───────────────────────────────────────────────
  document.addEventListener('DOMContentLoaded', () => {
    const count = incrementIfNew();
    const numEl = document.getElementById('visitor-num');

    if (numEl) {
      // Start dari angka sedikit lebih kecil biar count-up terasa
      const startFrom = Math.max(count - Math.floor(Math.random() * 18 + 8), 1);
      // Tunda sedikit supaya muncul setelah loading screen
      setTimeout(() => {
        animateCountUp(numEl, startFrom, count, 1400);
        updateFooter(count);
        startLiveTrickle(count);
      }, 2600);
    }
  });

})();

// ══════════════════════════════════════
//  HIRE ME — KONFETTI + MODAL
// ══════════════════════════════════════
(function () {
  const COLORS = ['#244855','#f97316','#ef4444','#3fb950','#58a6ff','#e3b341','#FBE9D0','#25d366'];
  const MESSAGES = [
    { emoji:'🎉', title:'Yeay, kamu serius!',      msg:'Saya siap terbang ke tim kamu kapanpun. Hubungi via email atau WhatsApp ya!' },
    { emoji:'🚀', title:'Houston, we have a dev!', msg:'Konfirmasi: satu UI/UX Developer siap launch. Tunggu apa lagi? Hubungi sekarang!' },
    { emoji:'🤝', title:'Deal! Tinggal berjabat!', msg:'Portofolio sudah kamu lihat, skill sudah terbukti. Yuk diskusi proyeknya!' },
    { emoji:'💡', title:'Ide kamu + skill saya =', msg:'= sesuatu yang keren banget. Serius, hubungi dulu, kita ngobrol santai!' },
    { emoji:'☕', title:'Kopi dulu, ngobrol dulu', msg:'Traktir kopi virtual, saya traktir balik dengan desain & kode terbaik!' },
    { emoji:'🌴', title:'Dev dari Kalimantan siap!', msg:'Remote-friendly, fast-learner, deadline-lover. Apalagi yang kamu cari?' },
  ];
  let clickCount = 0;

  function spawnConfetti(btn) {
    const rect = btn.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const count = Math.min(80 + clickCount * 15, 150);
    for (let i = 0; i < count; i++) {
      const el = document.createElement('div');
      el.className = 'confetti-piece';
      const color = COLORS[Math.floor(Math.random() * COLORS.length)];
      const size  = 7 + Math.random() * 10;
      const isStrip = Math.random() > .65;
      const angle = Math.random() * 360;
      const dist  = 60 + Math.random() * 190;
      const rad   = (angle * Math.PI) / 180;
      const tx    = Math.cos(rad) * dist;
      const ty    = Math.sin(rad) * dist - 110;
      const dur   = 0.8 + Math.random() * 1.3;
      el.style.cssText = `
        left:${cx}px; top:${cy}px;
        width:${isStrip ? size * 0.35 : size}px;
        height:${isStrip ? size * 2.5 : size}px;
        background:${color};
        border-radius:${isStrip ? '2px' : '50%'};
        transition-duration:${dur}s;
        transition-timing-function:cubic-bezier(.2,.8,.4,1);
        transform:translate(-50%,-50%);
        opacity:1;
      `;
      document.body.appendChild(el);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        el.style.transform = `translate(calc(-50% + ${tx}px),calc(-50% + ${ty}px)) rotate(${angle*3}deg) scale(.2)`;
        el.style.opacity = '0';
      }));
      setTimeout(() => el.remove(), (dur + .4) * 1000);
    }
  }

  window.fireHireMe = function (btn) {
    spawnConfetti(btn);
    btn.classList.remove('fired');
    void btn.offsetWidth;
    btn.classList.add('fired');
    const m = MESSAGES[clickCount % MESSAGES.length];
    clickCount++;
    document.getElementById('hireme-modal-emoji').textContent = m.emoji;
    document.getElementById('hireme-modal-title').textContent = m.title;
    document.getElementById('hireme-modal-msg').textContent   = m.msg;
    setTimeout(() => document.getElementById('hireme-overlay').classList.add('open'), 300);
  };

  window.closeHireMe = function () {
    document.getElementById('hireme-overlay').classList.remove('open');
  };

  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeHireMe(); });
})();

// ══════════════════════════════════════
//  SCROLL TO TOP
// ══════════════════════════════════════
window.addEventListener('scroll', () => {
  const btn = document.getElementById('scroll-top');
  if (!btn) return;
  if (window.scrollY > 400) btn.classList.add('visible');
  else btn.classList.remove('visible');
});

// ══════════════════════════════════════
//  ACTIVE NAV HIGHLIGHT  (scroll-based, robust)
// ══════════════════════════════════════
(function initNavHighlight() {
  const navLinks = Array.from(document.querySelectorAll('.nav-links a[data-nav]'));
  const sections = Array.from(document.querySelectorAll('section[data-section]'));
  if (!navLinks.length || !sections.length) return;

  function setActive(id) {
    navLinks.forEach(a => {
      const match = a.getAttribute('data-nav') === id;
      a.classList.toggle('nav-active', match);
      // also bold the text directly so font-weight transition is instant
      a.style.fontWeight = match ? '700' : '';
    });
  }

  function getActiveSection() {
    const mid = window.scrollY + window.innerHeight * 0.38;
    // find deepest section whose top is above mid-point
    let active = sections[0];
    for (const sec of sections) {
      if (sec.offsetTop <= mid) active = sec;
    }
    return active ? active.getAttribute('data-section') : null;
  }

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      setActive(getActiveSection());
      ticking = false;
    });
  }, { passive: true });

  // Set on load
  setActive(getActiveSection());
})();

// ══════════════════════════════════════
//  TYPEWRITER — Hero badge (loops forever)
// ══════════════════════════════════════
(function initTypewriter() {
  const el = document.getElementById('hero-typewriter');
  if (!el) return;

  const phrases = [
    'UI/UX Designer',
    'Web Developer',
    'Laravel Engineer',
    'Figma Enthusiast',
    'UI/UX & Web Developer',
  ];

  const SPEED_TYPE   = 72;   // ms per char
  const SPEED_DELETE = 38;   // ms per char delete
  const PAUSE_AFTER  = 1800; // ms hold setelah selesai diketik
  const PAUSE_BEFORE = 400;  // ms jeda sebelum ketik berikutnya

  let pIdx = 0;
  let cIdx = 0;
  let mode = 'type'; // 'type' | 'pause' | 'delete' | 'wait'

  function tick() {
    const phrase = phrases[pIdx];

    if (mode === 'type') {
      cIdx++;
      el.textContent = phrase.slice(0, cIdx);
      if (cIdx === phrase.length) {
        // Selesai diketik — tahan sebentar lalu hapus (SELALU, termasuk phrase terakhir)
        mode = 'pause';
        setTimeout(tick, PAUSE_AFTER);
        return;
      }
      setTimeout(tick, SPEED_TYPE + Math.random() * 28);

    } else if (mode === 'pause') {
      mode = 'delete';
      setTimeout(tick, SPEED_DELETE);

    } else if (mode === 'delete') {
      cIdx--;
      el.textContent = phrase.slice(0, cIdx);
      if (cIdx === 0) {
        // Pindah ke phrase berikutnya (looping)
        pIdx = (pIdx + 1) % phrases.length;
        mode = 'wait';
        setTimeout(tick, PAUSE_BEFORE);
        return;
      }
      setTimeout(tick, SPEED_DELETE + Math.random() * 18);

    } else if (mode === 'wait') {
      mode = 'type';
      setTimeout(tick, SPEED_TYPE);
    }
  }

  // Mulai setelah loading screen selesai
  setTimeout(tick, 2000);
})();

// ══════════════════════════════════════
//  PORTO CARD — Link handler
//  Replace '#' below with real URLs
// ══════════════════════════════════════
const portoLinks = {
  porto1: '#',   // ganti dengan link proyek 1
  porto2: '#',   // ganti dengan link proyek 2
  porto3: '#',   // ganti dengan link proyek 3
  porto4: '#',   // ganti dengan link proyek 4
  porto5: '#',   // ganti dengan link proyek 5
  porto6: '#',   // ganti dengan link proyek 6
};


// ══════════════════════════════════════
//  LOADING SCREEN
// ══════════════════════════════════════
// Loading screen — hilang setelah animasi selesai (tidak tunggu aset)
document.addEventListener('DOMContentLoaded', () => {
  const screen  = document.getElementById('loading-screen');
  const bar     = document.getElementById('loader-bar');
  const pct     = document.getElementById('loader-pct');
  const infoEl  = document.getElementById('loader-info');
  if (!screen) return;

  const messages = [
    'Menyiapkan portofolio terbaik Kamu\u2026',
    'Memuat desain & proyek kreatif\u2026',
    'Mengatur semua elemen visual\u2026',
    'Hampir siap, sebentar lagi\u2026',
    'Selamat datang di portofolio MNY \u2728',
  ];

  const TOTAL = 2400; // ms total durasi loading
  const start = performance.now();
  let msgIdx  = 0;

  // Ganti teks tiap ~480ms (5 pesan dalam 2400ms)
  const msgInterval = setInterval(() => {
    if (!infoEl) return;
    infoEl.classList.add('fade-swap');
    setTimeout(() => {
      msgIdx = (msgIdx + 1) % messages.length;
      infoEl.textContent = messages[msgIdx];
      infoEl.classList.remove('fade-swap');
    }, 260);
  }, 460);

  function tick(now) {
    const elapsed  = now - start;
    const progress = Math.min(elapsed / TOTAL, 1);
    // Easing: lambat awal → cepat tengah → lambat akhir
    const eased    = progress < .5
      ? 2 * progress * progress
      : 1 - Math.pow(-2 * progress + 2, 2) / 2;
    const num = Math.round(eased * 100);

    if (bar) bar.style.width = num + '%';
    if (pct) pct.textContent  = num + '%';

    if (progress < 1) {
      requestAnimationFrame(tick);
    } else {
      clearInterval(msgInterval);
      if (infoEl) infoEl.textContent = messages[messages.length - 1];
      setTimeout(() => screen.classList.add('hide'), 320);
    }
  }
  requestAnimationFrame(tick);
});

// ══════════════════════════════════════
//  DARK MODE
// ══════════════════════════════════════
function toggleTheme() {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const newTheme = isDark ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', newTheme);
  localStorage.setItem('mny_theme', newTheme);
  const knob = document.getElementById('toggle-knob');
  if (knob) knob.textContent = newTheme === 'dark' ? '🌙' : '☀️';
}

// Restore saved theme
(function() {
  const saved = localStorage.getItem('mny_theme');
  if (saved === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
    const knob = document.getElementById('toggle-knob');
    if (knob) knob.textContent = '🌙';
  }
})();

// ══════════════════════════════════════
//  COUNTER ANIMATION
// ══════════════════════════════════════
function animateCounter(el) {
  const target = +el.dataset.target || 0;
  const duration = 1600;
  const start = performance.now();
  function tick(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    // easeOutExpo
    const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
    const current = Math.floor(ease * target);
    el.textContent = current;
    if (progress < 1) requestAnimationFrame(tick);
    else el.textContent = target;
  }
  requestAnimationFrame(tick);
}

// ══════════════════════════════════════════
//  AUTH — Ganti PASSWORD di bawah ini
// ══════════════════════════════════════════
const ADMIN_PASSWORD = 'mny2026';   // <-- ganti password kamu di sini
const AUTH_KEY       = 'mny_admin_auth';

function isLoggedIn() {
  return sessionStorage.getItem(AUTH_KEY) === 'true';
}

function showAdminUI() {
  // Tampilkan semua tombol upload/ganti
  document.querySelectorAll('.thumb-actions').forEach(el => {
    el.style.display = 'flex';
  });
  // Tampilkan tombol login jadi logout
  const btn = document.getElementById('admin-toggle-btn');
  if (btn) {
    btn.textContent = 'Logout Admin';
    btn.style.background = 'rgba(36,72,85,.15)';
  }
}

function hideAdminUI() {
  document.querySelectorAll('.thumb-actions').forEach(el => {
    el.style.display = 'none';
  });
  const btn = document.getElementById('admin-toggle-btn');
  if (btn) {
    btn.textContent = '🔒 Admin';
    btn.style.background = '';
  }
}

function toggleAdmin() {
  if (isLoggedIn()) {
    sessionStorage.removeItem(AUTH_KEY);
    hideAdminUI();
    return;
  }
  // Show login modal
  document.getElementById('login-modal').classList.add('open');
  setTimeout(() => document.getElementById('login-input').focus(), 100);
}

function submitLogin() {
  const val = document.getElementById('login-input').value;
  if (val === ADMIN_PASSWORD) {
    sessionStorage.setItem(AUTH_KEY, 'true');
    document.getElementById('login-modal').classList.remove('open');
    document.getElementById('login-input').value = '';
    document.getElementById('login-error').style.display = 'none';
    showAdminUI();
  } else {
    const err = document.getElementById('login-error');
    err.style.display = 'block';
    document.getElementById('login-input').value = '';
    document.getElementById('login-input').focus();
    setTimeout(() => err.style.display = 'none', 2500);
  }
}

// ── LIGHTBOX FUNCTIONS ──
  function openLightbox(src, caption) {
    const overlay = document.getElementById('lightbox');
    const img     = document.getElementById('lightbox-img');
    const cap     = document.getElementById('lightbox-caption');
    if (!overlay || !img) return;
    img.src = src;
    if (cap) cap.textContent = caption || '';
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    const overlay = document.getElementById('lightbox');
    if (!overlay) return;
    overlay.classList.remove('open');
    document.body.style.overflow = '';
    setTimeout(() => {
      const img = document.getElementById('lightbox-img');
      if (img) img.src = '';
    }, 380);
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLightbox(); });

  document.addEventListener('DOMContentLoaded', () => {
    const cursor = document.getElementById('cursor');
    const follower = document.getElementById('follower');
    let mx=0, my=0, fx=0, fy=0;

    document.addEventListener('mousemove', e => {
      mx = e.clientX; my = e.clientY;
      cursor.style.left = mx+'px'; cursor.style.top = my+'px';
    });

    (function anim() {
      fx += (mx-fx)*0.12; fy += (my-fy)*0.12;
      follower.style.left = fx+'px'; follower.style.top = fy+'px';
      requestAnimationFrame(anim);
    })();

    document.querySelectorAll('a,button').forEach(el => {
      el.addEventListener('mouseenter', () => {
        cursor.style.transform = 'translate(-50%,-50%) scale(2)';
        follower.style.transform = 'translate(-50%,-50%) scale(1.5)';
      });
      el.addEventListener('mouseleave', () => {
        cursor.style.transform = 'translate(-50%,-50%) scale(1)';
        follower.style.transform = 'translate(-50%,-50%) scale(1)';
      });
    });

    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          if (entry.target.classList.contains('tentang-right')) {
            entry.target.querySelectorAll('.skill-fill').forEach(bar => {
              bar.style.width = bar.dataset.pct + '%';
            });
          }
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    document.querySelectorAll('.animate-in').forEach(el => io.observe(el));


  // ── SKILL BAR COLOR PICKER ──
  const skillPalettes = [
    // [bar gradient start, bar gradient mid, label color]
    ['#244855','#3a7a8f','#244855'],   // default teal
    ['#e9a84c','#f5c87a','#e9a84c'],   // gold
    ['#7c3aed','#a855f7','#7c3aed'],   // purple
    ['#0891b2','#22d3ee','#0891b2'],   // cyan
    ['#16a34a','#4ade80','#16a34a'],   // green
    ['#dc2626','#f87171','#dc2626'],   // red
    ['#db2777','#f472b6','#db2777'],   // pink
    ['#d97706','#fbbf24','#d97706'],   // amber
  ];

  // Color dot picker UI
  function buildColorPicker(skillItem, fillEl, pctEl) {
    // Remove existing picker
    const old = skillItem.querySelector('.skill-picker');
    if (old) old.remove();

    const picker = document.createElement('div');
    picker.className = 'skill-picker';
    picker.innerHTML = skillPalettes.map((p, i) =>
      `<span class="skill-color-dot" data-idx="${i}" style="background:${p[0]}" title="Warna ${i+1}"></span>`
    ).join('');

    picker.querySelectorAll('.skill-color-dot').forEach(dot => {
      dot.addEventListener('click', function(e) {
        e.stopPropagation();
        const pal = skillPalettes[+this.dataset.idx];
        fillEl.style.background = `linear-gradient(90deg,${pal[0]},${pal[1]},${pal[0]})`;
        fillEl.style.backgroundSize = '200% 100%';
        pctEl.style.color = pal[0];
        // mark active dot
        picker.querySelectorAll('.skill-color-dot').forEach(d => d.classList.remove('active'));
        this.classList.add('active');
      });
    });

    skillItem.style.position = 'relative';
    skillItem.appendChild(picker);
  }

  document.querySelectorAll('.skill-item').forEach(item => {
    const fill = item.querySelector('.skill-fill');
    const pct  = item.querySelector('.skill-pct');
    if (!fill || !pct) return;
    buildColorPicker(item, fill, pct);

    // Show picker on hover
    item.addEventListener('mouseenter', () => {
      const p = item.querySelector('.skill-picker');
      if (p) p.classList.add('visible');
    });
    item.addEventListener('mouseleave', () => {
      const p = item.querySelector('.skill-picker');
      if (p) p.classList.remove('visible');
    });
  });




  // Porto card — inject overlay link button
  Object.keys(portoLinks).forEach(id => {
    const thumb = document.getElementById(id + '-thumb');
    if (!thumb) return;
    // Add overlay link if not exists
    let overlay = thumb.querySelector('.porto-thumb-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.className = 'porto-thumb-overlay';
      thumb.appendChild(overlay);
    }
    overlay.innerHTML = `
      <span class="porto-overlay-text">Lihat Proyek</span>
      <a class="porto-overlay-link" href="${portoLinks[id]}" target="_blank" onclick="event.stopPropagation()">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3"/>
        </svg>
        Buka Proyek
      </a>
    `;
  });

  // Counter observer
  const counterIO = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterIO.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('.count-num').forEach(el => counterIO.observe(el));

  // Auth init — hide upload buttons by default, show only if logged in
  hideAdminUI();
  if (isLoggedIn()) showAdminUI();

  // Login form keyboard
  document.getElementById('login-input')?.addEventListener('keydown', e => {
    if (e.key === 'Enter') submitLogin();
    if (e.key === 'Escape') {
      document.getElementById('login-modal').classList.remove('open');
      document.getElementById('login-input').value = '';
    }
  });
  document.getElementById('login-modal')?.addEventListener('click', function(e) {
    if (e.target === this) this.classList.remove('open');
  });

    // Hamburger menu
    const ham = document.getElementById('hamburger');
    const mobileMenu = document.getElementById('mobileMenu');
    ham.addEventListener('click', () => {
      ham.classList.toggle('open');
      mobileMenu.classList.toggle('open');
    });
    // Close mobile menu on link click
    mobileMenu.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        ham.classList.remove('open');
        mobileMenu.classList.remove('open');
      });
    });

  });

// ── Persistent Image Upload (IndexedDB) ──
  const DB_NAME = 'MNY_Portfolio';
  const DB_VER  = 1;
  const STORE   = 'images';

  function openDB() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VER);
      req.onupgradeneeded = e => e.target.result.createObjectStore(STORE);
      req.onsuccess = e => resolve(e.target.result);
      req.onerror   = e => reject(e);
    });
  }

  async function saveImg(key, dataUrl) {
    const db = await openDB();
    return new Promise((res, rej) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put(dataUrl, key);
      tx.oncomplete = () => res();
      tx.onerror    = e => rej(e);
    });
  }

  async function loadImg(key) {
    const db = await openDB();
    return new Promise((res, rej) => {
      const tx  = db.transaction(STORE, 'readonly');
      const req = tx.objectStore(STORE).get(key);
      req.onsuccess = e => res(e.target.result || null);
      req.onerror   = e => rej(e);
    });
  }

  function applyImg(thumbId, dataUrl, iconSel) {
    const thumb = document.getElementById(thumbId);
    const img   = document.getElementById(thumbId.replace('-thumb','-img'));
    if (!thumb || !img || !dataUrl) return;
    img.src = dataUrl;
    img.style.display = 'block';
    // hide placeholder icon/emoji
    [iconSel, '.sert-icon', '.pkl-doc-emoji', '.porto-thumb-icon', '.porto-thumb-overlay'].forEach(sel => {
      const el = thumb.querySelector(sel);
      if (el) el.style.opacity = '0';
    });
  }

  // ── Unified click-to-upload + lightbox ──
  const SLOT_MAP = {
    profile:'Foto Profil',
    cert1:'Web Design Fundamentals', cert2:'Front-End Web Developer',
    cert3:'UI/UX Design Expert',     cert4:'JavaScript Algorithms',
    cert5:'Laravel Framework',        cert6:'Figma for Beginners',
    cert7:'Responsive Web Design',    cert8:'Python Programming',
    pkl1:'Dokumentasi PKL 1',  pkl2:'Dokumentasi PKL 2',
    pkl3:'Dokumentasi PKL 3',  pkl4:'Dokumentasi PKL 4',
    porto1:'Sistem Informasi Akademik', porto2:'E-Commerce Platform',
    porto3:'UI Kit Design System',      porto4:'Landing Page UMKM',
    porto5:'App Manajemen Klinik',      porto6:'Dashboard Admin Analytics',
  };

  function applyImg(thumbId, dataUrl) {
    const thumb = document.getElementById(thumbId);
    const img   = document.getElementById(thumbId.replace('-thumb','-img'));
    if (!thumb || !img || !dataUrl) return;
    img.src = dataUrl;
    img.style.display = 'block';
    // hide all placeholder icons/emojis inside thumb
    thumb.querySelectorAll('.sert-icon, .pkl-doc-emoji, .porto-thumb-icon, svg.porto-thumb-icon').forEach(el => {
      el.style.opacity = '0';
    });
    thumb.classList.add('has-image');
    thumb.style.cursor = 'zoom-in';
  }

  const ICON_CHANGE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>';
  const ICON_ZOOM   = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35M11 8v6M8 11h6"/></svg>';

  function buildActions(thumb, id) {
    // Remove existing actions div if any
    const old = thumb.querySelector('.thumb-actions');
    if (old) old.remove();

    const imgId = id + '-img';
    const img   = document.getElementById(imgId);
    const hasImg = img && img.src && img.style.display !== 'none' && !img.src.endsWith(window.location.pathname);

    const div = document.createElement('div');
    div.className = 'thumb-actions' + (hasImg ? '' : ' empty');

    const btnChange = document.createElement('button');
    btnChange.className = 'thumb-btn thumb-btn-change';
    btnChange.innerHTML = ICON_CHANGE + (hasImg ? ' Ganti' : ' Upload Foto');
    btnChange.onclick = function(e) {
      e.stopPropagation();
      const input = getOrCreateInput(id);
      input.value = '';
      input.click();
    };

    const btnZoom = document.createElement('button');
    btnZoom.className = 'thumb-btn thumb-btn-zoom';
    btnZoom.innerHTML = ICON_ZOOM + ' Lihat';
    btnZoom.onclick = function(e) {
      e.stopPropagation();
      const imgEl = document.getElementById(imgId);
      if (imgEl && imgEl.src) openLightbox(imgEl.src, SLOT_MAP[id] || '');
    };

    div.appendChild(btnChange);
    if (hasImg) div.appendChild(btnZoom);
    thumb.appendChild(div);
  }

  function getOrCreateInput(id) {
    const inputId = id + '-input';
    let input = document.getElementById(inputId);
    if (!input) {
      input = document.createElement('input');
      input.type = 'file'; input.accept = 'image/*';
      input.id = inputId; input.style.display = 'none';
      document.body.appendChild(input);
    }
    return input;
  }

  function setupSlot(id) {
    const thumbId = id + '-thumb';
    const imgId   = id + '-img';
    const thumb   = document.getElementById(thumbId);
    if (!thumb) return;

    // Disable old onclick
    thumb.onclick = null;
    thumb.style.cursor = 'default';

    // Build action buttons overlay
    buildActions(thumb, id);

    // File input change handler
    const input = getOrCreateInput(id);
    // Remove old listeners
    const newInput = input.cloneNode(false);
    input.parentNode.replaceChild(newInput, input);

    newInput.addEventListener('change', async function() {
      const file = this.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async function(e) {
        const dataUrl = e.target.result;
        applyImg(thumbId, dataUrl);
        await saveImg(thumbId, dataUrl);
        // Rebuild actions to show Zoom button
        buildActions(thumb, id);
      };
      reader.readAsDataURL(file);
    });

    // Restore from IndexedDB
    loadImg(thumbId).then(dataUrl => {
      if (dataUrl) {
        applyImg(thumbId, dataUrl);
        buildActions(thumb, id);
      }
    });
  }

  // Init all slots
  // Init all slots
  Object.keys(SLOT_MAP).forEach(id => setupSlot(id));

  // Profile photo special setup — thumb is the profile-card itself
  (function() {
    const card  = document.querySelector('.profile-card');
    const img   = card ? card.querySelector('img') : null;
    if (!card || !img) return;

    // Give it an id so setupSlot can find it
    card.id = 'profile-thumb';
    img.id  = 'profile-img';

    // Make card position relative for overlay
    card.style.position = 'relative';

    setupSlot('profile');

    // After setupSlot, restore from IndexedDB overrides the src=assets/foto.jpg
    // If no saved photo, keep the original foto.jpg
  })();

  window.applyImg = applyImg;

  // Re-run restore so lightbox gets hooked to already-saved images
  setTimeout(() => {
    const allIds = [
      ...['cert1','cert2','cert3','cert4','cert5','cert6','cert7','cert8'].map(id=>({id, sel:'.sert-icon'})),
      ...['pkl1','pkl2','pkl3','pkl4'].map(id=>({id, sel:'.pkl-doc-emoji'})),
      ...['porto1','porto2','porto3','porto4','porto5','porto6'].map(id=>({id, sel:'.porto-thumb-icon'})),
    ];
    allIds.forEach(({id, sel}) => {
      loadImg(id+'-thumb').then(dataUrl => {
        if (dataUrl) applyImgWithLightbox(id+'-thumb', dataUrl, sel);
      });
    });
  }, 300);


  // PKL hero & Exp hero upload
  ['pkl-hero','exp-hero'].forEach(function(id) {
    var inputId = id + '-input';
    var imgId   = id + '-img';
    var thumbId = id + '-thumb';
    var emojiId = id === 'pkl-hero' ? 'pkl-hero-emoji' : null;
    var actId   = id + '-actions';

    var input = getOrCreateInput(id);
    var newInput = input.cloneNode(false);
    if (input.parentNode) input.parentNode.replaceChild(newInput, input);

    newInput.addEventListener('change', function() {
      var file = this.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = async function(e) {
        var dataUrl = e.target.result;
        var img = document.getElementById(imgId);
        if (img) { img.src = dataUrl; img.style.display = 'block'; }
        if (emojiId) { var em = document.getElementById(emojiId); if(em) em.style.opacity='0'; }
        // hide svg placeholders
        var thumb = document.getElementById(thumbId);
        if (thumb) thumb.querySelectorAll('svg,.img-deco1,.img-deco2').forEach(function(el){ el.style.opacity='0'; });
        // show zoom button, update change label
        var act = document.getElementById(actId);
        if (act) {
          act.classList.remove('empty');
          var zoomBtn = act.querySelector('.thumb-btn-zoom');
          if (zoomBtn) zoomBtn.style.display = 'flex';
          var changeBtn = act.querySelector('.thumb-btn-change');
          if (changeBtn) changeBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg> Ganti';
        }
        await saveImg(thumbId, dataUrl);
      };
      reader.readAsDataURL(file);
    });

    // Restore
    loadImg(thumbId).then(function(dataUrl) {
      if (!dataUrl) return;
      var img = document.getElementById(imgId);
      if (img) { img.src = dataUrl; img.style.display = 'block'; }
      if (emojiId) { var em = document.getElementById(emojiId); if(em) em.style.opacity='0'; }
      var thumb = document.getElementById(thumbId);
      if (thumb) thumb.querySelectorAll('svg,.img-deco1,.img-deco2').forEach(function(el){ el.style.opacity='0'; });
      var act = document.getElementById(actId);
      if (act) {
        act.classList.remove('empty');
        var zoomBtn = act.querySelector('.thumb-btn-zoom');
        if (zoomBtn) zoomBtn.style.display = 'flex';
        var changeBtn = act.querySelector('.thumb-btn-change');
        if (changeBtn) changeBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg> Ganti';
      }
    });
  });

// ══════════════════════════════════════
//  AMBER CURSOR TRAIL + PORTO CARD GLOW
// ══════════════════════════════════════
(function initAmberEffects() {

  // ── Particle pool config ──
  const COLORS   = ['#fb923c','#fdba74','#fcd34d','#fef08a','#f97316','#fb923c'];
  const MAX_POOL = 40;   // max live particles
  const pool     = [];
  let   mouseX   = 0, mouseY = 0;
  let   lastX    = 0, lastY  = 0;
  let   lastTime = 0;
  let   active   = false;

  // Inject CSS once
  if (!document.getElementById('amber-trail-css')) {
    const s = document.createElement('style');
    s.id = 'amber-trail-css';
    s.textContent = `
      .amb-particle {
        position: fixed;
        pointer-events: none;
        z-index: 9995;
        border-radius: 50%;
        transform: translate(-50%, -50%) scale(1);
        will-change: transform, opacity;
        mix-blend-mode: screen;
      }
      /* Porto card glow on hover */
      .porto-card {
        transition: transform .3s ease, box-shadow .3s ease;
        position: relative;
        overflow: hidden;
      }
      .porto-card::after {
        content: '';
        position: absolute;
        inset: 0;
        border-radius: inherit;
        opacity: 0;
        transition: opacity .35s ease;
        pointer-events: none;
        background: radial-gradient(circle at var(--mx,50%) var(--my,50%),
          rgba(251,146,60,.18) 0%,
          transparent 65%);
      }
      .porto-card:hover::after { opacity: 1; }
      .porto-card:hover {
        transform: translateY(-6px) scale(1.015);
        box-shadow: 0 20px 48px rgba(251,146,60,.15), 0 0 0 1px rgba(251,146,60,.12);
      }

      /* Sparkle ring on porto hover */
      .porto-spark {
        position: absolute;
        width: 6px; height: 6px;
        border-radius: 50%;
        pointer-events: none;
        z-index: 10;
        background: #fb923c;
        box-shadow: 0 0 6px 2px rgba(251,146,60,.6);
        animation: sparkFloat .8s ease-out forwards;
      }
      @keyframes sparkFloat {
        0%   { transform: translate(0,0) scale(1); opacity: 1; }
        100% { transform: translate(var(--dx), var(--dy)) scale(0); opacity: 0; }
      }
    `;
    document.head.appendChild(s);
  }

  // ── Create one particle element ──
  function createParticleEl() {
    const el = document.createElement('div');
    el.className = 'amb-particle';
    document.body.appendChild(el);
    return el;
  }

  // ── Get or reuse particle from pool ──
  function getParticle() {
    const dead = pool.find(p => !p.alive);
    if (dead) return dead;
    if (pool.length < MAX_POOL) {
      const p = { el: createParticleEl(), alive: false };
      pool.push(p);
      return p;
    }
    return null;
  }

  // ── Spawn one trail particle ──
  function spawnParticle(x, y) {
    const p = getParticle();
    if (!p) return;

    const size   = 4 + Math.random() * 8;          // 4–12px
    const color  = COLORS[Math.floor(Math.random() * COLORS.length)];
    const life   = 420 + Math.random() * 280;       // ms
    const vx     = (Math.random() - 0.5) * 1.8;
    const vy     = (Math.random() - 0.5) * 1.8 - 0.5; // slight upward
    const angle  = Math.random() * Math.PI * 2;

    p.alive  = true;
    p.x      = x;
    p.y      = y;
    p.vx     = vx;
    p.vy     = vy;
    p.life   = life;
    p.born   = performance.now();
    p.color  = color;
    p.size   = size;

    const el = p.el;
    el.style.cssText = `
      position:fixed; pointer-events:none; z-index:9995;
      border-radius:50%; transform:translate(-50%,-50%) scale(1);
      will-change:transform,opacity; mix-blend-mode:screen;
      width:${size}px; height:${size}px;
      background:${color};
      box-shadow:0 0 ${size * 1.5}px ${color};
      left:${x}px; top:${y}px;
      opacity:1;
    `;
  }

  // ── Animation loop for particles ──
  function animateParticles(now) {
    pool.forEach(p => {
      if (!p.alive) return;
      const elapsed = now - p.born;
      const t = elapsed / p.life;

      if (t >= 1) {
        p.alive = false;
        p.el.style.opacity = '0';
        return;
      }

      const easeOut = 1 - t * t;
      const scale   = (1 - t) * 0.9 + 0.1;
      p.x += p.vx;
      p.y += p.vy;

      p.el.style.left    = p.x + 'px';
      p.el.style.top     = p.y + 'px';
      p.el.style.opacity = easeOut.toFixed(3);
      p.el.style.transform = `translate(-50%,-50%) scale(${scale.toFixed(3)})`;
    });

    requestAnimationFrame(animateParticles);
  }
  requestAnimationFrame(animateParticles);

  // ── Throttled mousemove → spawn trail ──
  document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;

    const now  = performance.now();
    const dx   = mouseX - lastX;
    const dy   = mouseY - lastY;
    const dist = Math.sqrt(dx*dx + dy*dy);
    const dt   = now - lastTime;

    // Only spawn when cursor moves fast enough & enough time passed
    if (dist > 4 && dt > 16) {
      const speed = Math.min(dist / dt * 100, 1);   // 0–1 speed factor
      const count = Math.ceil(speed * 2) + 1;        // 1–3 particles per move

      for (let i = 0; i < count; i++) {
        const jx = mouseX + (Math.random() - 0.5) * 6;
        const jy = mouseY + (Math.random() - 0.5) * 6;
        spawnParticle(jx, jy);
      }

      lastX = mouseX;
      lastY = mouseY;
      lastTime = now;
    }
  });

  // ── Porto card: spotlight glow follows mouse + sparkle on enter ──
  function initPortoHover() {
    document.querySelectorAll('.porto-card').forEach(card => {
      // Spotlight: update CSS vars for the radial gradient
      card.addEventListener('mousemove', e => {
        const rect = card.getBoundingClientRect();
        const mx   = ((e.clientX - rect.left) / rect.width  * 100).toFixed(1);
        const my   = ((e.clientY - rect.top)  / rect.height * 100).toFixed(1);
        card.style.setProperty('--mx', mx + '%');
        card.style.setProperty('--my', my + '%');
      });

      // Sparkle burst on mouseenter
      card.addEventListener('mouseenter', e => {
        const rect = card.getBoundingClientRect();
        const cx   = e.clientX - rect.left;
        const cy   = e.clientY - rect.top;
        const N    = 8;

        for (let i = 0; i < N; i++) {
          const sp   = document.createElement('div');
          sp.className = 'porto-spark';
          const angle  = (i / N) * Math.PI * 2;
          const dist   = 24 + Math.random() * 20;
          sp.style.left = cx + 'px';
          sp.style.top  = cy + 'px';
          sp.style.setProperty('--dx', Math.cos(angle) * dist + 'px');
          sp.style.setProperty('--dy', Math.sin(angle) * dist + 'px');
          sp.style.animationDelay = (i * 30) + 'ms';
          sp.style.background = COLORS[i % COLORS.length];
          sp.style.boxShadow  = `0 0 6px 2px ${COLORS[i % COLORS.length]}88`;
          card.appendChild(sp);
          setTimeout(() => sp.remove(), 900);
        }
      });
    });
  }

  // Run after DOM ready (cards may already exist)
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPortoHover);
  } else {
    initPortoHover();
  }

})();


// ══════════════════════════════════════
//  TERMINAL EASTER EGG
//  Open: press ~ | type "help" anywhere
//  Close: Escape or click ×
// ══════════════════════════════════════
(function initTerminal() {

  /* ─── inject CSS ─── */
  const style = document.createElement('style');
  style.textContent = `
    /* ── backdrop ── */
    #term-backdrop {
      position:fixed; inset:0; z-index:99990;
      background:rgba(0,0,0,.55);
      backdrop-filter:blur(4px);
      opacity:0; pointer-events:none;
      transition:opacity .25s ease;
    }
    #term-backdrop.term-open { opacity:1; pointer-events:all; }

    /* ── window ── */
    #term-win {
      position:fixed; z-index:99991;
      bottom:48px; left:50%; transform:translateX(-50%) translateY(28px);
      width:min(760px, 92vw);
      background:#0d1117;
      border:1px solid rgba(251,146,60,.25);
      border-radius:14px;
      box-shadow:0 32px 80px rgba(0,0,0,.6), 0 0 0 1px rgba(251,146,60,.08);
      font-family:'JetBrains Mono','Fira Code','Cascadia Code',monospace;
      font-size:.82rem;
      overflow:hidden;
      opacity:0; pointer-events:none;
      transition:opacity .28s ease, transform .28s cubic-bezier(.34,1.36,.64,1);
    }
    #term-win.term-open {
      opacity:1; pointer-events:all;
      transform:translateX(-50%) translateY(0);
    }

    /* ── title bar ── */
    #term-titlebar {
      display:flex; align-items:center; gap:8px;
      background:#161b22; padding:10px 16px;
      border-bottom:1px solid rgba(251,146,60,.1);
      user-select:none; cursor:default;
    }
    .term-dot {
      width:12px; height:12px; border-radius:50%;
      transition:filter .2s;
    }
    .term-dot:hover { filter:brightness(1.4); }
    .term-dot-red    { background:#ff5f57; }
    .term-dot-yellow { background:#febc2e; }
    .term-dot-green  { background:#28c840; }
    #term-titlebar span {
      margin-left:auto; margin-right:auto;
      color:rgba(255,255,255,.35); font-size:.72rem; letter-spacing:.5px;
    }
    #term-close-btn {
      position:absolute; right:14px;
      background:none; border:none; color:rgba(255,255,255,.3);
      font-size:.9rem; cursor:pointer; padding:2px 4px;
      transition:color .15s;
    }
    #term-close-btn:hover { color:#fb923c; }

    /* ── output area ── */
    #term-output {
      height:340px; overflow-y:auto; padding:16px 20px 8px;
      scroll-behavior:smooth;
    }
    #term-output::-webkit-scrollbar { width:4px; }
    #term-output::-webkit-scrollbar-track { background:transparent; }
    #term-output::-webkit-scrollbar-thumb { background:rgba(251,146,60,.25); border-radius:4px; }

    .term-line { line-height:1.65; white-space:pre-wrap; word-break:break-word; margin:0; }
    .term-blank { height:6px; }
    .term-prompt-color { color:#fb923c; }
    .term-cmd-color    { color:#fef3c7; }
    .term-dim          { color:rgba(255,255,255,.3); }
    .term-success      { color:#4ade80; }
    .term-error        { color:#f87171; }
    .term-info         { color:#60a5fa; }
    .term-amber        { color:#fb923c; }
    .term-white        { color:#fef3c7; }
    .term-cyan         { color:#fb923c; }
    .term-purple       { color:#c084fc; }
    .term-ascii        { color:#fb923c; line-height:1.35; font-size:.73rem; }

    /* ── input row ── */
    #term-input-row {
      display:flex; align-items:center;
      padding:10px 20px 14px;
      border-top:1px solid rgba(251,146,60,.08);
      gap:8px;
    }
    #term-prompt { color:#fb923c; white-space:nowrap; }
    #term-input {
      flex:1; background:transparent; border:none; outline:none;
      color:#fef3c7; font-family:inherit; font-size:.82rem; caret-color:#fb923c;
    }
    #term-cursor-blink {
      width:7px; height:15px; background:#fb923c;
      animation:termBlink .8s step-end infinite;
      flex-shrink:0;
    }
    @keyframes termBlink { 0%,100%{opacity:1} 50%{opacity:0} }
  `;
  document.head.appendChild(style);

  /* ─── build DOM ─── */
  const backdrop = document.createElement('div');
  backdrop.id = 'term-backdrop';
  document.body.appendChild(backdrop);

  const win = document.createElement('div');
  win.id = 'term-win';
  win.setAttribute('aria-label','Terminal easter egg');
  win.innerHTML = `
    <div id="term-titlebar">
      <div class="term-dot term-dot-red"   title="Tutup" id="term-dot-close"></div>
      <div class="term-dot term-dot-yellow"></div>
      <div class="term-dot term-dot-green"></div>
      <span>mny@portfolio:~</span>
      <button id="term-close-btn" title="Tutup [Esc]">✕</button>
    </div>
    <div id="term-output"></div>
    <div id="term-input-row">
      <span id="term-prompt">mny@portfolio:~$&nbsp;</span>
      <input id="term-input" type="text" autocomplete="off" autocorrect="off"
             autocapitalize="off" spellcheck="false" placeholder="ketik help..." />
      <div id="term-cursor-blink"></div>
    </div>
  `;
  document.body.appendChild(win);

  const output   = win.querySelector('#term-output');
  const input    = win.querySelector('#term-input');
  const closeBtn = win.querySelector('#term-close-btn');
  const dotClose = win.querySelector('#term-dot-close');

  /* ─── helpers ─── */
  let isOpen    = false;
  let history   = [];
  let histIdx   = -1;
  let inputBuf  = '';   // buffer for "help" detection

  function line(html, cls = '') {
    const p = document.createElement('p');
    p.className = 'term-line' + (cls ? ' ' + cls : '');
    p.innerHTML = html;
    output.appendChild(p);
    output.scrollTop = output.scrollHeight;
  }
  function blank() {
    const d = document.createElement('div');
    d.className = 'term-blank';
    output.appendChild(d);
  }
  function clear() { output.innerHTML = ''; }
  function echoCmd(cmd) {
    line(`<span class="term-prompt-color">mny@portfolio:~$</span> <span class="term-cmd-color">${esc(cmd)}</span>`);
  }
  function esc(s) {
    return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  /* ─── ASCII art ─── */
  const ASCII = [
    ' ███╗   ███╗███╗   ██╗██╗   ██╗',
    ' ████╗ ████║████╗  ██║╚██╗ ██╔╝',
    ' ██╔████╔██║██╔██╗ ██║ ╚████╔╝ ',
    ' ██║╚██╔╝██║██║╚██╗██║  ╚██╔╝  ',
    ' ██║ ╚═╝ ██║██║ ╚████║   ██║   ',
    ' ╚═╝     ╚═╝╚═╝  ╚═══╝   ╚═╝   ',
  ];

  /* ─── boot sequence ─── */
  function printBoot() {
    clear();
    ASCII.forEach(l => line(esc(l), 'term-ascii'));
    blank();
    line('<span class="term-dim">──────────────────────────────────────</span>');
    line('<span class="term-amber">Muhammad Novi Yanuar</span> <span class="term-dim">— Portfolio OS v1.0.0</span>');
    line('<span class="term-dim">UI/UX Designer & Web Developer, Tenggarong</span>');
    line('<span class="term-dim">──────────────────────────────────────</span>');
    blank();
    line('<span class="term-success">✓</span> <span class="term-dim">System ready. Ketik </span><span class="term-amber">help</span><span class="term-dim"> untuk melihat perintah.</span>');
    blank();
  }

  /* ─── commands ─── */
  const CMDS = {

    help() {
      blank();
      line('<span class="term-amber">╔══════════════════════════════════════╗</span>');
      line('<span class="term-amber">║</span>  <span class="term-white">PERINTAH TERSEDIA</span>                    <span class="term-amber">║</span>');
      line('<span class="term-amber">╚══════════════════════════════════════╝</span>');
      blank();
      const cmds = [
        ['whoami',    'Siapa saya'],
        ['skills',   'Stack teknologi & keahlian'],
        ['projects',  'Daftar proyek portofolio'],
        ['contact',   'Info kontak & sosial media'],
        ['experience','Pengalaman PKL'],
        ['secret',    '???'],
        ['spiderman', '🕷️ ???'],
        ['avengers',  '⚡ ???'],
        ['theavengers','🎬 ???'],
        ['marvel', '🔐 ???'],
        ['clear',     'Bersihkan terminal'],
        ['exit',      'Tutup terminal'],
      ];
      cmds.forEach(([cmd, desc]) => {
        line(`  <span class="term-amber">${cmd.padEnd(14)}</span><span class="term-dim">${esc(desc)}</span>`);
      });
      blank();
      line('<span class="term-dim">Tip: gunakan ↑↓ untuk riwayat perintah</span>');
      blank();
    },

    whoami() {
      blank();
      line('<span class="term-cyan">┌─ PROFIL ─────────────────────────────┐</span>');
      line('<span class="term-cyan">│</span>');
      line(`<span class="term-cyan">│</span>  <span class="term-amber">Nama     </span> Muhammad Novi Yanuar`);
      line(`<span class="term-cyan">│</span>  <span class="term-amber">Alias    </span> MNY`);
      line(`<span class="term-cyan">│</span>  <span class="term-amber">Role     </span> UI/UX Designer & Web Developer`);
      line(`<span class="term-cyan">│</span>  <span class="term-amber">Lokasi   </span> Tenggarong, Kalimantan Timur 🏝️`);
      line(`<span class="term-cyan">│</span>  <span class="term-amber">Sekolah  </span> SMK Negeri 1 Tenggarong`);
      line(`<span class="term-cyan">│</span>  <span class="term-amber">Status   </span> <span class="term-success">● Open for collaboration</span>`);
      line('<span class="term-cyan">│</span>');
      line('<span class="term-cyan">└──────────────────────────────────────┘</span>');
      blank();
    },

    skills() {
      blank();
      line('<span class="term-purple">◆ TECH STACK</span>');
      blank();
      const skills = [
        ['Laravel / PHP', 88],
        ['JavaScript',    80],
        ['Figma / UI/UX', 85],
        ['MySQL',         82],
        ['Tailwind CSS',  78],
        ['React',         60],
      ];
      skills.forEach(([name, pct]) => {
        const filled = Math.round(pct / 5);
        const empty  = 20 - filled;
        const bar    = '█'.repeat(filled) + '░'.repeat(empty);
        line(`  <span class="term-white">${name.padEnd(16)}</span> <span class="term-amber">${bar}</span> <span class="term-dim">${pct}%</span>`);
      });
      blank();
      line('<span class="term-purple">◆ TOOLS</span>');
      blank();
      line('  <span class="term-dim">Figma · VS Code · Git · Postman · TablePlus</span>');
      blank();
    },

    projects() {
      blank();
      line('<span class="term-cyan">◆ PROYEK PORTOFOLIO</span>');
      blank();
      const projects = [
        ['Sistem Informasi Sekolah', 'Laravel + MySQL', '2024'],
        ['E-Commerce Platform',      'Laravel + JS',    '2024'],
        ['UI Kit Design System',     'Figma',           '2025'],
        ['Landing Page UMKM',        'PHP + Tailwind',  '2025'],
        ['App Manajemen Klinik',     'Laravel + Figma', '2025'],
        ['Dashboard Admin Analytics','React + JS',      '2025'],
      ];
      projects.forEach(([name, stack, year]) => {
        line(`  <span class="term-success">▸</span> <span class="term-white">${esc(name)}</span>`);
        line(`    <span class="term-dim">${esc(stack)}  ·  ${year}</span>`);
        blank();
      });
    },

    contact() {
      blank();
      line('<span class="term-amber">◆ KONTAK & SOSIAL</span>');
      blank();
      line('  <span class="term-dim">Email   </span> <span class="term-info">muhammadnoviyanuar@gmail.com</span>');
      line('  <span class="term-dim">GitHub  </span> <span class="term-info">github.com/mny-dev</span>');
      line('  <span class="term-dim">LinkedIn</span> <span class="term-info">linkedin.com/in/mny-dev</span>');
      line('  <span class="term-dim">IG      </span> <span class="term-info">@mny.dev</span>');
      blank();
      line('<span class="term-success">✓ Terbuka untuk proyek freelance & kolaborasi!</span>');
      blank();
    },

    experience() {
      blank();
      line('<span class="term-purple">◆ PENGALAMAN PKL</span>');
      blank();
      line('  <span class="term-amber">Perusahaan</span>  Polres Tenggarong');
      line('  <span class="term-amber">Divisi    </span>  Administrasi SKCK');
      line('  <span class="term-amber">Periode   </span>  Juni – Desember 2025');
      line('  <span class="term-amber">Durasi    </span>  6 Bulan');
      blank();
      line('<span class="term-cyan">Pencapaian:</span>');
      blank();
      line('  <span class="term-success">✓</span> Dipercaya menangani tugas mandiri dari atasan');
      line('  <span class="term-success">✓</span> Melayani 30+ pemohon/hari dengan akurasi tinggi');
      line('  <span class="term-success">✓</span> Optimasi alur administrasi digital SKCK');
      line('  <span class="term-success">✓</span> Sertifikat PKL dengan nilai memuaskan');
      blank();
    },

    spiderman() {
      blank();
      line('<span class="term-cyan">╔══════════════════════════════════════╗</span>');
      line('<span class="term-cyan">║</span>  <span style="color:#FBE9D0">🕷️  S P I D E R M A N  U N L O C K E D</span>  <span class="term-cyan">║</span>');
      line('<span class="term-cyan">╚══════════════════════════════════════╝</span>');
      blank();
      line('<span class="term-success">  ✓ Secret video unlocked.</span>');
      line('<span class="term-dim">  "With great power comes great responsibility."</span>');
      line('<span class="term-dim">   — Uncle Ben</span>');
      blank();
      line('<span class="term-cyan">  ► Membuka Spiderman Video Secret...</span>');
      blank();
      setTimeout(() => {
        const ov = document.getElementById('spiderman-overlay');
        if (ov) {
          ov.style.display = 'flex';
          const vid = document.getElementById('spiderman-video');
          if (vid) { vid.currentTime = 0; vid.play(); }
        }
      }, 800);
    },

    avengers() {
      blank();
      line('<span class="term-amber">╔══════════════════════════════════════╗</span>');
      line('<span class="term-amber">║</span>  <span style="color:#FBE9D0">⚡  A V E N G E R S  A S S E M B L E</span>   <span class="term-amber">║</span>');
      line('<span class="term-amber">╚══════════════════════════════════════╝</span>');
      blank();
      line('<span class="term-success">  ✓ Secret video unlocked.</span>');
      line('<span class="term-dim">  Kamu adalah salah satu dari sedikit orang</span>');
      line('<span class="term-dim">  yang menemukan easter egg ini. 🎖️</span>');
      blank();
      line('<span class="term-cyan">  "Part of the journey is the end."</span>');
      line('<span class="term-dim">   — Tony Stark</span>');
      blank();
      line('<span class="term-amber">  ► Membuka Avengers Video Secret...</span>');
      blank();
      setTimeout(() => {
        const ov = document.getElementById('avengers-video-overlay');
        if (ov) {
          ov.style.display = 'flex';
          const vid = document.getElementById('avengers-video');
          if (vid) { vid.currentTime = 0; vid.play().catch(() => {}); }
        }
      }, 800);
    },

    marvel() {
      blank();
      line('<span class="term-amber">╔══════════════════════════════════════╗</span>');
      line('<span class="term-amber">║</span>  <span style="color:#fb923c">🔐  W E R T Y U 8 9 0  —  C L A S S I F I E D</span>  <span class="term-amber">║</span>');
      line('<span class="term-amber">╚══════════════════════════════════════╝</span>');
      blank();
      line('<span class="term-success">  ✓ Akses level tertinggi diberikan.</span>');
      line('<span class="term-dim">  Hanya segelintir orang yang tahu kode ini.</span>');
      line('<span class="term-dim">  Kamu salah satunya. 🔐</span>');
      blank();
      line('<span class="term-cyan">  "Those who know, know."</span>');
      line('<span class="term-dim">   — MNY.</span>');
      blank();
      line('<span class="term-amber">  ► Membuka marvel Secret Video...</span>');
      blank();
      setTimeout(() => {
        const ov = document.getElementById('marvel-overlay');
        if (ov) {
          ov.style.display = 'flex';
          const vid = document.getElementById('marvel-video');
          if (vid) { vid.currentTime = 0; vid.play().catch(() => {}); }
        }
      }, 800);
    },

    secret() {
      blank();
      line('<span class="term-amber">  🎉 Selamat! Kamu menemukan easter egg ini.</span>');
      blank();
      line('<span class="term-dim">  Tidak banyak yang sampai sini.</span>');
      line('<span class="term-dim">  Ini artinya kamu benar-benar perhatian terhadap detail —</span>');
      line('<span class="term-dim">  persis seperti saya saat membangun portofolio ini. 😄</span>');
      blank();
      line('<span class="term-purple">  "The details are not the details.</span>');
      line('<span class="term-purple">   They make the design."</span>');
      line('<span class="term-dim">   — Charles Eames</span>');
      blank();
      line('<span class="term-success">  Tertarik kolaborasi? Ketik: contact</span>');
      blank();
    },

    clear() { clear(); },

    exit() {
      line('<span class="term-dim">Goodbye 👋</span>');
      setTimeout(closeTerminal, 600);
    },
  };

  /* ─── run command ─── */
  function runCmd(raw) {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;

    history.unshift(raw);
    histIdx = -1;

    echoCmd(raw);

    if (CMDS[cmd]) {
      CMDS[cmd]();
    } else if (cmd === 'ls') {
      CMDS['projects']();
    } else if (cmd === 'man' || cmd === '?') {
      CMDS['help']();
    } else {
      blank();
      line(`<span class="term-error">bash: ${esc(cmd)}: perintah tidak ditemukan.</span> <span class="term-dim">Ketik <span class="term-amber">help</span> untuk daftar perintah.</span>`);
      blank();
    }
  }

  /* ─── open / close ─── */
  function openTerminal() {
    if (isOpen) return;
    isOpen = true;
    printBoot();
    backdrop.classList.add('term-open');
    win.classList.add('term-open');
    setTimeout(() => input.focus(), 80);
  }

  function closeTerminal() {
    if (!isOpen) return;
    isOpen = false;
    backdrop.classList.remove('term-open');
    win.classList.remove('term-open');
    input.blur();
  }

  /* ─── input listeners ─── */
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      const val = input.value;
      input.value = '';
      runCmd(val);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (histIdx < history.length - 1) { histIdx++; input.value = history[histIdx]; }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histIdx > 0) { histIdx--; input.value = history[histIdx]; }
      else if (histIdx === 0) { histIdx = -1; input.value = ''; }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      // autocomplete
      const partial = input.value.toLowerCase().trim();
      if (!partial) return;
      const match = Object.keys(CMDS).find(k => k.startsWith(partial));
      if (match) input.value = match;
    }
  });

  closeBtn.addEventListener('click', closeTerminal);
  dotClose.addEventListener('click', closeTerminal);
  backdrop.addEventListener('click', closeTerminal);

  /* ─── global keyboard triggers ─── */
  // Tilde key trigger dihapus — terminal hanya dibuka dari panel pengaturan
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && isOpen) {
      closeTerminal();
      return;
    }
  });

  // 2) Type "help" anywhere (not in inputs) → open terminal
  document.addEventListener('keypress', e => {
    if (isOpen) return;
    const tag = document.activeElement.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || document.activeElement.isContentEditable) return;

    inputBuf += e.key.toLowerCase();
    if (inputBuf.length > 8) inputBuf = inputBuf.slice(-8);
    if (inputBuf.endsWith('help')) {
      openTerminal();
      inputBuf = '';
    }
  });

})();


// ══════════════════════════════════════
//  AMBIENT MUSIC PLAYER
//  Lo-fi streams via free radio URLs
//  Position: bottom-right above admin btn
// ══════════════════════════════════════
(function initAmbientPlayer() {

  /* ── tracks: royalty-free / radio streams ── */
  const TRACKS = [
    {
      title : 'About You',
      artist: 'Local Track',
      src   : 'assets/audio/About-you.mp3',
      emoji : '🎧',
    },
  ];

  /* ── inject CSS ── */
  const css = document.createElement('style');
  css.id = 'ambient-player-css';
  css.textContent = `
    /* ── vinyl disc button ── */
    #amp-pill {
      position: fixed;
      bottom: 148px; right: 28px;
      z-index: 9978;
      width: 64px; height: 64px;
      background: none;
      border: none;
      padding: 0;
      cursor: pointer;
      user-select: none;
      display: flex; align-items: center; justify-content: center;
    }

    /* outer vinyl disc */
    #amp-vinyl {
      width: 64px; height: 64px;
      border-radius: 50%;
      background:
        radial-gradient(circle at 50% 50%, #1a1a1a 0%, #111 28%, #222 29%, #1a1a1a 34%, #111 35%, #222 42%, #1a1a1a 43%, #111 52%, #222 53%, #1a1a1a 60%, #111 61%, #1a1a1a 68%, #244855 69%, #2f5e6e 75%, #244855 80%, #1a1a1a 81%);
      box-shadow: 0 4px 20px rgba(36,72,85,.45), inset 0 0 0 1px rgba(255,255,255,.06);
      display: flex; align-items: center; justify-content: center;
      transition: box-shadow .2s, transform .15s;
      animation: vinylSpin 4s linear infinite;
      animation-play-state: paused;
      position: relative;
    }
    #amp-pill:hover #amp-vinyl {
      box-shadow: 0 8px 28px rgba(36,72,85,.6), inset 0 0 0 1px rgba(255,255,255,.1);
    }
    #amp-pill.amp-playing #amp-vinyl {
      animation-play-state: running;
      box-shadow: 0 4px 24px rgba(251,146,60,.5), inset 0 0 0 1px rgba(255,255,255,.08);
    }

    @keyframes vinylSpin {
      from { transform: rotate(0deg); }
      to   { transform: rotate(360deg); }
    }

    /* center label */
    #amp-center {
      width: 22px; height: 22px;
      border-radius: 50%;
      background: var(--teal, #244855);
      display: flex; align-items: center; justify-content: center;
      font-size: .6rem;
      color: rgba(255,255,255,.9);
      position: absolute;
      transition: background .25s;
      box-shadow: 0 0 0 2px rgba(255,255,255,.08);
    }
    #amp-pill.amp-playing #amp-center {
      background: #fb923c;
    }

    /* hide old inner elements */
    #amp-icon, #amp-label, #amp-eq, #amp-vol-wrap, #amp-next { display: none !important; }

    /* tooltip on hover */
    #amp-pill::after {
      content: attr(data-tooltip);
      position: absolute;
      bottom: 72px; right: 0;
      background: var(--teal, #244855);
      color: #fff;
      font-family: 'Syne', sans-serif;
      font-size: .68rem;
      font-weight: 700;
      letter-spacing: .5px;
      padding: 5px 10px;
      border-radius: 8px;
      white-space: nowrap;
      opacity: 0;
      pointer-events: none;
      transition: opacity .2s;
      box-shadow: 0 2px 10px rgba(36,72,85,.3);
    }
    #amp-pill:hover::after { opacity: 1; }

    /* dark mode */
    html[data-theme="dark"] #amp-center {
      background: #292524;
    }
    html[data-theme="dark"] #amp-pill.amp-playing #amp-center {
      background: #fb923c;
    }

    /* mobile */
    @media (max-width: 768px) {
      #amp-pill { bottom: 128px; right: 16px; width: 54px; height: 54px; }
      #amp-vinyl { width: 54px; height: 54px; }
      #amp-center { width: 18px; height: 18px; font-size: .55rem; }
    }
  `;
  document.head.appendChild(css);

  /* ── build DOM ── */
  const pill = document.createElement('button');
  pill.id = 'amp-pill';
  pill.setAttribute('aria-label', 'Ambient music player');
  pill.setAttribute('data-tooltip', '▶ Putar Musik');
  pill.innerHTML = `
    <div id="amp-vinyl">
      <div id="amp-center">▶</div>
    </div>
    <div id="amp-icon" style="display:none"></div>
    <div id="amp-label" style="display:none">
      <span id="amp-title">Lo-fi Chill</span>
      <span id="amp-artist">Lo-fi Radio</span>
    </div>
    <div id="amp-eq" style="display:none">
      <div class="amp-bar"></div>
      <div class="amp-bar"></div>
      <div class="amp-bar"></div>
      <div class="amp-bar"></div>
    </div>
    <div id="amp-vol-wrap" style="display:none">
      <span id="amp-vol-icon">🔈</span>
      <input id="amp-vol" type="range" min="0" max="1" step="0.05" value="0.45" />
    </div>
    <button id="amp-next" style="display:none" title="Lagu berikutnya" aria-label="Next track">⏭</button>
  `;
  document.body.appendChild(pill);
  /* Sembunyikan vinyl pill — kontrol musik kini ada di Settings panel */
  pill.style.setProperty('display', 'none', 'important');

  /* ── state ── */
  let audio      = null;
  let trackIdx   = 0;
  let isPlaying  = false;
  let expanded   = false;
  let volVal     = 0.45;
  let autoExpand = null;
  let switching  = false;   // guard: prevents nextTrack re-entrancy

  const icon    = pill.querySelector('#amp-icon');
  const titleEl = pill.querySelector('#amp-title');
  const artistEl= pill.querySelector('#amp-artist');
  const nextBtn = pill.querySelector('#amp-next');
  const volEl   = pill.querySelector('#amp-vol');

  /* ── helpers ── */
  function getTrack() { return TRACKS[trackIdx % TRACKS.length]; }

  /* Completely destroy current audio element — remove ALL listeners first,
     then pause + empty src + call load() to abort any pending network request. */
  function destroyAudio() {
    if (!audio) return;
    audio.removeEventListener('error',   onError);
    audio.removeEventListener('playing', onPlaying);
    audio.removeEventListener('waiting', onWaiting);
    audio.pause();
    audio.src = '';
    try { audio.load(); } catch (_) {}  // abort buffering
    audio = null;
  }

  /* Build a fresh Audio element — never reuse the old one. */
  function createAudio(src) {
    destroyAudio();                      // clean slate first
    const a = new Audio();
    a.crossOrigin = 'anonymous';
    a.preload     = 'none';
    a.volume      = volVal;
    a.src         = src;
    a.addEventListener('error',   onError);
    a.addEventListener('playing', onPlaying);
    a.addEventListener('waiting', onWaiting);
    audio = a;
  }

  function updateUI() {
    const t = getTrack();
    titleEl.textContent  = t.title;
    artistEl.textContent = t.artist;
    icon.innerHTML = isPlaying ? '⏸' : '▶';
    const center = pill.querySelector('#amp-center');
    if (center) center.textContent = isPlaying ? '⏸' : '▶';
    pill.setAttribute('data-tooltip', isPlaying ? '⏸ Pause' : '▶ Putar Musik');
    pill.classList.toggle('amp-playing', isPlaying);
  }

  function setExpanded(v) {
    expanded = v;
    pill.classList.toggle('amp-expanded', v);
  }

  function onPlaying() {
    switching = false;
    isPlaying = true;
    updateUI();
    setExpanded(true);
    clearTimeout(autoExpand);
    autoExpand = setTimeout(() => setExpanded(false), 3500);
  }

  function onWaiting() { /* buffering — UI stays as-is */ }

  function onError() {
    if (switching) return;  // already handling a switch — ignore stale event
    console.warn('[AMP] Stream error on track', trackIdx);
    // small delay so we don't hammer servers
    setTimeout(() => nextTrack(), 800);
  }

  function play() {
    if (!audio) createAudio(getTrack().src);
    const p = audio.play();
    if (p) p.catch(err => {
      console.warn('[AMP] Autoplay blocked:', err.message);
      isPlaying = false;
      updateUI();
    });
  }

  function pause() {
    if (audio) audio.pause();
    isPlaying = false;
    updateUI();
  }

  /* Fade old stream out over 300 ms, then hard-switch to next track.
     This eliminates the jarring cut/lag on next. */
  function nextTrack() {
    if (switching) return;   // prevent double-fire
    switching = true;

    const wasPlaying = isPlaying;
    trackIdx = (trackIdx + 1) % TRACKS.length;

    // Fade out current audio
    if (audio && wasPlaying) {
      const old = audio;
      const startVol = old.volume;
      const step = startVol / 6;           // 6 steps × 50ms = 300ms fade
      let ticks = 0;
      const fadeTimer = setInterval(() => {
        ticks++;
        old.volume = Math.max(0, startVol - step * ticks);
        if (ticks >= 6) {
          clearInterval(fadeTimer);
          old.removeEventListener('error',   onError);
          old.removeEventListener('playing', onPlaying);
          old.removeEventListener('waiting', onWaiting);
          old.pause();
          old.src = '';
          try { old.load(); } catch (_) {}
          // Now bring in new track
          audio = null;
          createAudio(TRACKS[trackIdx].src);
          updateUI();
          play();
        }
      }, 50);
    } else {
      // Nothing playing — just swap cleanly
      createAudio(TRACKS[trackIdx].src);
      updateUI();
      if (wasPlaying) play();
      else switching = false;
    }

    // Expand pill to show new track name
    setExpanded(true);
    clearTimeout(autoExpand);
    autoExpand = setTimeout(() => setExpanded(false), 3000);
  }

  /* ── events ── */
  pill.addEventListener('click', e => {
    if (e.target === nextBtn || nextBtn.contains(e.target)) return;
    if (e.target === volEl) return;
    if (isPlaying) pause();
    else {
      if (!audio) createAudio(getTrack().src);
      play();
    }
  });

  pill.addEventListener('mouseenter', () => {
    clearTimeout(autoExpand);
    setExpanded(true);
  });
  pill.addEventListener('mouseleave', () => {
    autoExpand = setTimeout(() => setExpanded(false), 1200);
  });

  nextBtn.addEventListener('click', e => {
    e.stopPropagation();
    nextTrack();
  });

  volEl.addEventListener('input', e => {
    e.stopPropagation();
    volVal = parseFloat(e.target.value);
    if (audio) audio.volume = volVal;
    pill.querySelector('#amp-vol-icon').textContent =
      volVal === 0 ? '🔇' : volVal < 0.4 ? '🔈' : '🔉';
  });

  // init UI
  updateUI();

  /* Expose untuk Settings panel */
  window.ambientIsPlaying = function() { return isPlaying; };
  window.ambientToggle    = function() {
    if (isPlaying) pause();
    else {
      if (!audio) createAudio(getTrack().src);
      play();
    }
  };

})();


// ══════════════════════════════════════
//  i18n — LANGUAGE TOGGLE  ID ↔ EN
//  Tombol di footer, semua teks pakai
//  data-i18n="key" di HTML
// ══════════════════════════════════════
(function initI18n() {

  /* ── translation dictionary ── */
  const DICT = {
    id: {
      'loading'          : 'Memuat Portofolio',

      'nav.about'        : 'Tentang',
      'nav.cert'         : 'Sertifikat',
      'nav.exp'          : 'Pengalaman',
      'nav.porto'        : 'Portofolio',
      'nav.contact'      : 'Kontak',

      'hero.available'   : 'Available for work',
      'hero.desc'        : 'Membangun pengalaman digital yang bersih, intuitif, dan bermakna melalui desain UI/UX dan web development modern.',
      'hero.cv'          : 'Download CV',
      'hero.about'       : 'Tentang Saya',
      'hero.stat1'       : 'Proyek Selesai',
      'hero.stat2'       : 'Tahun Pengalaman',
      'hero.stat3'       : 'Sertifikasi',

      'about.label'      : 'Tentang Saya',
      'about.heading'    : 'Saya seorang<br><span class="hl">Developer</span> yang<br>bersemangat.',
      'about.p1'         : 'Mahasiswa aktif SMK 1 Tenggarong yang berfokus pada UI/UX Design dan Web Development. Saya senang menciptakan antarmuka yang bersih dan pengalaman pengguna yang menyenangkan.',
      'about.p2'         : 'Terampil menggunakan Laravel, PHP, JavaScript, dan berbagai tools desain modern dalam berbagai proyek nyata.',
      'about.cert'       : 'Sertifikat',
      'about.skills'     : 'Keahlian',

      'cert.label'       : 'Prestasi',
      'cert.heading'     : 'Sertifikat',

      'exp.label'        : 'Karier',
      'exp.heading'      : 'Pengalaman',
      'exp.year1'        : '2023 — Sekarang',
      'exp.desc1'        : 'Merancang antarmuka untuk aplikasi mobile dan web, berkolaborasi dengan tim pengembang, serta melakukan user research dan usability testing.',
      'exp.desc2'        : 'Membangun website untuk UMKM dan startup menggunakan Laravel, PHP, dan MySQL. Mengelola proyek dari konsep hingga deployment.',
      'exp.title3'       : 'Membuat Modul Debian dan Web',
      'exp.desc3'        : 'Membuat Modul Praktikum untuk mata pelajaran Pemrograman Dasar dan Pengembangan Web.',

      'porto.heading'    : 'Portofolio',
      'porto.desc2'      : 'Platform belanja online lengkap dengan manajemen produk dan pembayaran.',
      'porto.desc3'      : 'Komponen UI lengkap di Figma untuk konsistensi desain tim.',
      'porto.desc4'      : 'Website profil dan pemasaran untuk pelaku usaha kecil menengah.',
      'porto.desc5'      : 'Sistem pencatatan pasien dan jadwal dokter berbasis web.',
      'porto.desc6'      : 'Dashboard visualisasi data penjualan dan monitoring performa bisnis.',

      'pkl.label'        : 'Praktik Kerja Lapangan',
      'pkl.heading'      : 'Pengalaman PKL',
      'pkl.place'        : 'Tempat PKL',
      'pkl.address'      : 'Bagian SKCK — Tenggarong, Kalimantan Timur',
      'pkl.divisi'       : 'Divisi',
      'pkl.divisiVal'    : 'Administrasi SKCK',
      'pkl.periode'      : 'Periode',
      'pkl.periodeVal'   : 'Juni — Desember 2025',
      'pkl.durasi'       : 'Durasi',
      'pkl.durasiVal'    : '6 Bulan',
      'pkl.descLabel'    : 'Deskripsi Kegiatan',
      'pkl.descText'     : 'Selama PKL di Polres Tenggarong bagian SKCK, saya melayani lebih dari 30 pemohon per hari dengan akurasi tinggi. Memverifikasi dan menginput data pemohon ke sistem administrasi kepolisian secara teliti, mengelola arsip dan mendigitalisasi dokumen fisik, serta membuat laporan rekap data harian menggunakan Microsoft Excel dan sistem berbasis web.',
      'pkl.achieveLabel' : 'Pencapaian',
      'pkl.achieve1Title': 'Kepercayaan Mandiri',
      'pkl.achieve1Sub'  : 'Mendapat kepercayaan menangani tugas secara mandiri dari atasan atas kinerja yang konsisten.',
      'pkl.achieve2Title': 'Digitalisasi Dokumen',
      'pkl.achieve2Sub'  : 'Berhasil mengelola arsip dan mendigitalisasi dokumen fisik ke format digital secara efisien.',
      'pkl.achieve3Title': 'Temukan 3+ Ketidaksesuaian Data',
      'pkl.achieve3Sub'  : 'Mengidentifikasi lebih dari 3 ketidaksesuaian data dalam sistem administrasi untuk perbaikan akurasi.',
      'pkl.docLabel'     : 'Dokumentasi Kegiatan',
      'pkl.techLabel'    : 'Teknologi yang Digunakan Selama PKL',
      'pkl.tech1'        : 'Microsoft Word',
      'pkl.tech2'        : 'Microsoft Excel',
      'pkl.tech3'        : 'Google Workspace',
      'pkl.tech4'        : 'Sistem Administrasi Web',
      'pkl.tech5'        : 'Pengarsipan Digital',

      'gb.label'         : 'Guestbook',
      'gb.title'         : 'Tinggalkan <span class="hl-gb">Pesan</span>',
      'gb.sub'           : 'Terima kasih sudah mengunjungi portofolio saya. Tulis pesan, saran, atau sapa — saya selalu senang mendengarnya! 👋',
      'gb.nama'          : 'Nama',
      'gb.asal'          : 'Asal / Profesi',
      'gb.pesan'         : 'Pesan',
      'gb.mood'          : 'Mood',
      'gb.send'          : 'Kirim Pesan',
      'gb.inbox'         : 'Pesan Masuk',
      'gb.toast'         : '✅ Pesan berhasil dikirim!',
      'gb.empty'         : 'Belum ada pesan. Jadilah yang pertama! 💬',
      'gb.clearAll'      : 'Hapus semua',

      'contact.label'    : 'Hubungi Saya',
      'contact.heading'  : 'Mari Berkolaborasi',
      'contact.sub'      : 'Terbuka untuk proyek freelance, kerja sama, atau sekadar ngobrol seputar desain dan web development.',
      'contact.email'    : 'Email',
      'contact.location' : 'Lokasi',
      'contact.formTitle': 'Kirim Pesan 💌',
      'contact.name'     : 'Nama',
      'contact.subject'  : 'Subjek',
      'contact.message'  : 'Pesan',
      'contact.send'     : 'Kirim Pesan',
      'contact.success'  : '✅ Pesan terkirim! Saya akan segera membalas.',

      'footer.copy'      : '© 2025 Muhammad Novi Yanuar · Dibuat dengan ❤️ di Tenggarong',
    },

    en: {
      'loading'          : 'Loading Portfolio',

      'nav.about'        : 'About',
      'nav.cert'         : 'Certificates',
      'nav.exp'          : 'Experience',
      'nav.porto'        : 'Portfolio',
      'nav.contact'      : 'Contact',

      'hero.available'   : 'Available for work',
      'hero.desc'        : 'Building clean, intuitive, and meaningful digital experiences through modern UI/UX design and web development.',
      'hero.cv'          : 'Download CV',
      'hero.about'       : 'About Me',
      'hero.stat1'       : 'Projects Done',
      'hero.stat2'       : 'Years Experience',
      'hero.stat3'       : 'Certifications',

      'about.label'      : 'About Me',
      'about.heading'    : 'I am a passionate<br><span class="hl">Developer</span> who<br>loves to build.',
      'about.p1'         : 'An active student at SMK 1 Tenggarong focused on UI/UX Design and Web Development. I enjoy crafting clean interfaces and delightful user experiences.',
      'about.p2'         : 'Proficient in Laravel, PHP, JavaScript, and various modern design tools across real-world projects.',
      'about.cert'       : 'Certificates',
      'about.skills'     : 'Skills',

      'cert.label'       : 'Achievements',
      'cert.heading'     : 'Certificates',

      'exp.label'        : 'Career',
      'exp.heading'      : 'Experience',
      'exp.year1'        : '2023 — Present',
      'exp.desc1'        : 'Designing interfaces for mobile and web applications, collaborating with development teams, and conducting user research and usability testing.',
      'exp.desc2'        : 'Building websites for SMEs and startups using Laravel, PHP, and MySQL. Managing projects from concept to deployment.',
      'exp.title3'       : 'Creating Debian & Web Modules',
      'exp.desc3'        : 'Creating practicum modules for Basic Programming and Web Development subjects.',

      'porto.heading'    : 'Portfolio',
      'porto.desc2'      : 'Full-featured online shopping platform with product management and payments.',
      'porto.desc3'      : 'Complete UI component library in Figma for consistent team design.',
      'porto.desc4'      : 'Profile and marketing website for small and medium enterprises.',
      'porto.desc5'      : 'Web-based patient records and doctor scheduling system.',
      'porto.desc6'      : 'Sales data visualization dashboard and business performance monitoring.',

      'pkl.label'        : 'Internship Program',
      'pkl.heading'      : 'Internship Experience',
      'pkl.place'        : 'Internship Location',
      'pkl.address'      : 'SKCK Division — Tenggarong, East Kalimantan',
      'pkl.divisi'       : 'Division',
      'pkl.divisiVal'    : 'SKCK Administration',
      'pkl.periode'      : 'Period',
      'pkl.periodeVal'   : 'June — December 2025',
      'pkl.durasi'       : 'Duration',
      'pkl.durasiVal'    : '6 Months',
      'pkl.descLabel'    : 'Activity Description',
      'pkl.descText'     : 'During my internship at Polres Tenggarong\'s SKCK division, I served more than 30 applicants per day with high accuracy. I verified and entered applicant data into the police administration system meticulously, managed archives and digitized physical documents, and created daily data recap reports using Microsoft Excel and web-based systems.',
      'pkl.achieveLabel' : 'Achievements',
      'pkl.achieve1Title': 'Independent Trust',
      'pkl.achieve1Sub'  : 'Earned the trust to handle tasks independently from supervisors due to consistent performance.',
      'pkl.achieve2Title': 'Document Digitization',
      'pkl.achieve2Sub'  : 'Successfully managed archives and digitized physical documents into digital formats efficiently.',
      'pkl.achieve3Title': 'Found 3+ Data Discrepancies',
      'pkl.achieve3Sub'  : 'Identified more than 3 data discrepancies in the administration system to improve accuracy.',
      'pkl.docLabel'     : 'Activity Documentation',
      'pkl.techLabel'    : 'Technologies Used During Internship',
      'pkl.tech1'        : 'Microsoft Word',
      'pkl.tech2'        : 'Microsoft Excel',
      'pkl.tech3'        : 'Google Workspace',
      'pkl.tech4'        : 'Web Administration System',
      'pkl.tech5'        : 'Digital Archiving',

      'gb.label'         : 'Guestbook',
      'gb.title'         : 'Leave a <span class="hl-gb">Message</span>',
      'gb.sub'           : 'Thank you for visiting my portfolio. Write a message, suggestion, or just say hi — I always love hearing from you! 👋',
      'gb.nama'          : 'Name',
      'gb.asal'          : 'Origin / Profession',
      'gb.pesan'         : 'Message',
      'gb.mood'          : 'Mood',
      'gb.send'          : 'Send Message',
      'gb.inbox'         : 'Incoming Messages',
      'gb.toast'         : '✅ Message sent successfully!',
      'gb.empty'         : 'No messages yet. Be the first! 💬',
      'gb.clearAll'      : 'Clear all',

      'contact.label'    : 'Get In Touch',
      'contact.heading'  : "Let's Collaborate",
      'contact.sub'      : 'Open to freelance projects, collaborations, or just a chat about design and web development.',
      'contact.email'    : 'Email',
      'contact.location' : 'Location',
      'contact.formTitle': 'Send a Message 💌',
      'contact.name'     : 'Name',
      'contact.subject'  : 'Subject',
      'contact.message'  : 'Message',
      'contact.send'     : 'Send Message',
      'contact.success'  : '✅ Message sent! I\'ll get back to you soon.',

      'footer.copy'      : '© 2025 Muhammad Novi Yanuar · Made with ❤️ in Tenggarong',
    },
  };

  /* ── placeholder translations ── */
  const PLACEHOLDERS = {
    id: {
      'form-nama'   : 'Nama kamu',
      'form-email'  : 'email@kamu.com',
      'form-subjek' : 'Tentang apa?',
      'form-pesan'  : 'Tulis pesanmu di sini...',
      'gb-nama'     : 'Nama kamu',
      'gb-asal'     : 'Jakarta / Designer',
      'gb-pesan'    : 'Tulis pesanmu di sini...',
    },
    en: {
      'form-nama'   : 'Your name',
      'form-email'  : 'email@you.com',
      'form-subjek' : 'What is it about?',
      'form-pesan'  : 'Write your message here...',
      'gb-nama'     : 'Your name',
      'gb-asal'     : 'City / Profession',
      'gb-pesan'    : 'Write your message here...',
    },
  };

  /* ── typewriter phrases per lang ── */
  const TW_PHRASES = {
    id: ['UI/UX Designer', 'Web Developer', 'Laravel Engineer', 'Figma Enthusiast', 'UI/UX & Web Developer'],
    en: ['UI/UX Designer', 'Web Developer', 'Laravel Engineer', 'Figma Enthusiast', 'UI/UX & Web Developer'],
  };

  /* ── state ── */
  let lang = localStorage.getItem('mny-lang') || 'id';

  /* ── apply translations ── */
  function applyLang(l) {
    const d = DICT[l];
    if (!d) return;

    // data-i18n elements — use innerHTML to preserve nested tags (like <span class="hl">)
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (d[key] !== undefined) el.innerHTML = d[key];
    });

    // Placeholders
    const ph = PLACEHOLDERS[l];
    Object.entries(ph).forEach(([id, text]) => {
      const el = document.getElementById(id);
      if (el) el.placeholder = text;
    });

    // Toggle button UI
    const flag  = document.getElementById('lang-flag');
    const label = document.getElementById('lang-label');
    if (flag && label) {
      if (l === 'id') { flag.textContent = '🇬🇧'; label.textContent = 'EN'; }
      else            { flag.textContent = '🇮🇩'; label.textContent = 'ID'; }
    }

    // html lang attribute
    document.documentElement.lang = l === 'id' ? 'id' : 'en';

    // persist
    localStorage.setItem('mny-lang', l);
    lang = l;
  }

  /* ── public toggle ── */
  window.toggleLang = function () {
    applyLang(lang === 'id' ? 'en' : 'id');
  };

  /* ── init ── */
  applyLang(lang);

})();


// ══════════════════════════════════════════════════════════════
//  TERMINAL EASTER EGG
//  Keyboard : tekan ~ untuk buka/tutup
//  Mobile   : tombol >_ pojok kanan bawah
// ══════════════════════════════════════════════════════════════
(function initTerminal() {

  /* ── state ── */
  let isOpen    = false;
  let history   = [];
  let histIdx   = -1;
  let minimized = false;
  const PROMPT  = 'mny@portfolio:~$ ';

  /* ── DOM refs (dibuat setelah DOMContentLoaded) ── */
  let overlay, output, input;

  /* ── data ── */
  const SKILLS = ['HTML/CSS', 'JavaScript', 'PHP', 'Laravel', 'MySQL', 'Figma', 'Git', 'UI/UX Design'];
  const PORTO  = [
    { n:'Sistem Informasi Akademik', t:'Laravel · MySQL · Tailwind' },
    { n:'E-Commerce Platform',        t:'Laravel · JS · MySQL'       },
    { n:'UI Kit Design System',        t:'Figma · UI/UX'             },
    { n:'Landing Page UMKM',           t:'PHP · JS · Tailwind'       },
    { n:'App Manajemen Klinik',        t:'Laravel · MySQL · Figma'   },
    { n:'Dashboard Analytics',         t:'JS · Chart.js · Laravel'   },
  ];

  const ASCII = `
  ███╗   ███╗███╗   ██╗██╗   ██╗
  ████╗ ████║████╗  ██║╚██╗ ██╔╝
  ██╔████╔██║██╔██╗ ██║ ╚████╔╝
  ██║╚██╔╝██║██║╚██╗██║  ╚██╔╝
  ██║ ╚═╝ ██║██║ ╚████║   ██║
  ╚═╝     ╚═╝╚═╝  ╚═══╝   ╚═╝  `.trim();

  /* ── commands ── */
  const COMMANDS = {

    help(args) {
      return [
        ['', 'bold'],
        ['  📋 DAFTAR PERINTAH TERSEDIA', 'accent'],
        ['  ─────────────────────────────────────────', 'muted'],
        ['  about        → Tentang Muhammad Novi Yanuar',    'info'],
        ['  skills       → Daftar keahlian teknis',          'info'],
        ['  portfolio    → Semua proyek yang sudah dibuat',  'info'],
        ['  contact      → Info kontak & sosial media',      'info'],
        ['  cv           → Link download CV',                'info'],
        ['  stack        → Tech stack favorit',              'info'],
        ['  whoami       → Siapa saya sebenarnya?',          'info'],
        ['  fun          → Fakta random tentang saya 🎲',    'info'],
        ['  clear        → Bersihkan terminal',              'info'],
        ['  exit         → Tutup terminal',                  'info'],
        ['  ─────────────────────────────────────────', 'muted'],
        ['  spiderman    → 🕷️ ???',                          'muted'],
        ['  avengers     → ⚡ ???',                          'muted'],
        ['  theavengers  → 🎬 ???',                          'muted'],
        ['  marvel    → 🔐 ???',                          'muted'],
        ['  ─────────────────────────────────────────', 'muted'],
        ['  💡 Tip: gunakan ↑ ↓ untuk riwayat perintah', 'muted'],
        ['', ''],
      ];
    },

    about() {
      return [
        ['', ''],
        ['  👤 Muhammad Novi Yanuar', 'bold'],
        ['  UI/UX Designer & Web Developer', 'success'],
        ['  📍 Tenggarong, Kalimantan Timur', ''],
        ['  🏫 SMK Negeri 1 Tenggarong', ''],
        ['', ''],
        ['  Saya seorang developer yang passionate dalam membangun', ''],
        ['  pengalaman digital yang bersih, intuitif, dan bermakna.', ''],
        ['  Berfokus pada UI/UX Design dan Web Development modern.', ''],
        ['', ''],
      ];
    },

    whoami() {
      return [
        ['', ''],
        ['  $ whoami', 'cmd'],
        ['  → mny (Muhammad Novi Yanuar)', 'success'],
        ['  → Siswa SMK yang jatuh cinta sama koding 💙', ''],
        ['  → Desainer yang mikirin UX sebelum tidur 🌙', ''],
        ['  → Developer yang debug sampe subuh ☕', ''],
        ['  → Kalimantan Timur represent 🌴', 'accent'],
        ['', ''],
      ];
    },

    skills() {
      const lines = [['', ''], ['  🛠  TECH SKILLS', 'accent'], ['', '']];
      SKILLS.forEach((s, i) => {
        const bar = '█'.repeat(Math.floor(Math.random() * 4) + 7);
        const pct = [90,92,80,85,78,88,75,90][i] || 80;
        lines.push([`  ${s.padEnd(18)} ${'▓'.repeat(Math.round(pct/10))}${'░'.repeat(10-Math.round(pct/10))} ${pct}%`, 'info']);
      });
      lines.push(['', '']);
      return lines;
    },

    portfolio() {
      const lines = [['', ''], ['  🗂  PORTFOLIO PROJECTS', 'accent'], ['  ──────────────────────────────────', 'muted']];
      PORTO.forEach((p, i) => {
        lines.push([`  ${i+1}. ${p.n}`, 'bold']);
        lines.push([`     └─ ${p.t}`, 'muted']);
      });
      lines.push(['', '']);
      lines.push(['  📌 Scroll ke #portofolio untuk detail lengkap', 'success']);
      lines.push(['', '']);
      return lines;
    },

    contact() {
      return [
        ['', ''],
        ['  📬 KONTAK', 'accent'],
        ['  ─────────────────────────────────────', 'muted'],
        ['  📧 Email    muhammadnoviyanuar1@gmail.com', 'info'],
        ['  💬 WhatsApp +62 822-5386-4318',             'info'],
        ['  💼 LinkedIn muhammad-novi-yanuar',           'info'],
        ['  📍 Lokasi   Tenggarong, Kaltim',             'info'],
        ['', ''],
        ['  Ketik "cv" untuk link download CV', 'muted'],
        ['', ''],
      ];
    },

    cv() {
      return [
        ['', ''],
        ['  📄 CURRICULUM VITAE', 'accent'],
        ['  Membuka link download CV...', 'success'],
        ['  → assets/CV Muhammad Novi Yanuar.pdf', 'info'],
        ['', ''],
      ];
    },

    stack() {
      return [
        ['', ''],
        ['  ⚡ FAVORITE TECH STACK', 'accent'],
        ['', ''],
        ['  Frontend  →  HTML · CSS · JavaScript · Tailwind', 'info'],
        ['  Backend   →  PHP · Laravel · MySQL',               'info'],
        ['  Design    →  Figma · Adobe XD',                    'info'],
        ['  Tools     →  Git · GitHub · VS Code · Postman',    'info'],
        ['  Deploy    →  Vercel · cPanel · Railway',           'info'],
        ['', ''],
        ['  🔥 Currently learning: React · Node.js · Docker', 'accent'],
        ['', ''],
      ];
    },

    fun() {
      const facts = [
        '☕  Saya bisa ngoding 6 jam non-stop kalau udah masuk flow state.',
        '🎮  Hobi main game tapi selalu kepikiran "bisa gak ya gue bikin ini?"',
        '🌙  Bug paling susah selalu ketemu jam 11 malem.',
        '🎨  Desain ulang UI app yang saya pakai sehari-hari... di kepala.',
        '📚  Stack Overflow adalah sahabat terbaik saya sejak 2022.',
        '🚀  Impian: bikin startup yang solve masalah nyata di Indonesia.',
        '🌴  Bangga jadi developer dari Kalimantan Timur!',
        '💡  Selalu nyalain dark mode, di semua aplikasi, tanpa terkecuali.',
      ];
      const f = facts[Math.floor(Math.random() * facts.length)];
      return [['', ''], ['  🎲 RANDOM FACT', 'accent'], [`  ${f}`, 'info'], ['', '']];
    },

    spiderman() {
      setTimeout(() => {
        const ov = document.getElementById('spiderman-overlay');
        if (ov) {
          ov.style.display = 'flex';
          const vid = document.getElementById('spiderman-video');
          if (vid) { vid.currentTime = 0; vid.play().catch(() => {}); }
        }
      }, 600);
      return [
        ['', ''],
        ['  ╔══════════════════════════════════════╗', 'cmd'],
        ['  ║  🕷️  SPIDERMAN UNLOCKED               ║', 'cmd'],
        ['  ╚══════════════════════════════════════╝', 'cmd'],
        ['', ''],
        ['  ✓ Secret video unlocked!', 'success'],
        ['  "With great power comes great responsibility."', 'muted'],
        ['   — Uncle Ben', 'muted'],
        ['', ''],
        ['  ► Membuka Spiderman Secret Video...', 'accent'],
        ['', ''],
      ];
    },

    avengers() {
      setTimeout(() => {
        const ov = document.getElementById('avengers-video-overlay');
        if (ov) {
          ov.style.display = 'flex';
          const vid = document.getElementById('avengers-video');
          if (vid) { vid.currentTime = 0; vid.play().catch(() => {}); }
        }
      }, 600);
      return [
        ['', ''],
        ['  ╔══════════════════════════════════════╗', 'accent'],
        ['  ║  ⚡  AVENGERS ASSEMBLE               ║', 'accent'],
        ['  ╚══════════════════════════════════════╝', 'accent'],
        ['', ''],
        ['  ✓ Secret video unlocked!', 'success'],
        ['  "Part of the journey is the end."', 'muted'],
        ['   — Tony Stark', 'muted'],
        ['', ''],
        ['  ► Membuka Avengers Secret Video...', 'accent'],
        ['', ''],
      ];
    },

    theavengers() {
      setTimeout(() => {
        if (typeof showTheAvengersEgg === 'function') showTheAvengersEgg();
      }, 600);
      return [
        ['', ''],
        ['  ╔══════════════════════════════════════╗', 'accent'],
        ['  ║  🎬  THE AVENGERS — UNLOCKED         ║', 'accent'],
        ['  ╚══════════════════════════════════════╝', 'accent'],
        ['', ''],
        ['  ✓ Secret video unlocked!', 'success'],
        ['  "There was an idea... to bring together', 'muted'],
        ['   a group of remarkable people."', 'muted'],
        ['   — Nick Fury', 'muted'],
        ['', ''],
        ['  ► Membuka The Avengers Secret Video...', 'accent'],
        ['', ''],
      ];
    },

    marvel() {
      setTimeout(() => {
        if (typeof showMarvelEasterEgg === 'function') showMarvelEasterEgg();
      }, 600);
      return [
        ['', ''],
        ['  ╔══════════════════════════════════════╗', 'accent'],
        ['  ║  🔐  MARVEL — CLASSIFIED             ║', 'accent'],
        ['  ╚══════════════════════════════════════╝', 'accent'],
        ['', ''],
        ['  ✓ Akses level tertinggi diberikan.', 'success'],
        ['  "Those who know, know."', 'muted'],
        ['   — MNY.', 'muted'],
        ['', ''],
        ['  ► Membuka Marvel Secret Video...', 'accent'],
        ['', ''],
      ];
    },

    clear() { output.innerHTML = ''; printWelcome(); return []; },

    exit()  { setTimeout(terminalClose, 200); return [['  Sampai jumpa! 👋', 'success'], ['', '']]; },
  };

  /* ── render helpers ── */
  function line(text, cls = '') {
    const s = document.createElement('span');
    s.className = 't-line' + (cls ? ' t-' + cls : '');
    s.textContent = text;
    output.appendChild(s);
  }

  function printLines(arr) {
    arr.forEach(([t, c]) => line(t, c));
  }

  function printWelcome() {
    const asc = document.createElement('pre');
    asc.className = 't-ascii';
    asc.textContent = ASCII;
    output.appendChild(asc);
    printLines([
      ['', ''],
      ['  Selamat datang di terminal portofolio MNY! 👾', 'bold'],
      ['  Ketik  help  untuk melihat daftar perintah.', 'muted'],
      ['  Klik  ✕  untuk keluar.', 'muted'],
      ['', ''],
    ]);
  }

  function scrollBottom() {
    output.scrollTop = output.scrollHeight;
  }

  /* ── command runner ── */
  function runCommand(raw) {
    const cmd = raw.trim().toLowerCase().replace(/^\//, '');
    if (!cmd) return;

    // echo prompt
    line(PROMPT + raw, 'prompt-echo');

    // history
    history.unshift(raw);
    if (history.length > 30) history.pop();
    histIdx = -1;

    const fn = COMMANDS[cmd] || COMMANDS[cmd.split(' ')[0]];
    if (fn) {
      const result = fn(cmd.split(' ').slice(1));
      if (result && result.length) printLines(result);
      // special: cv opens link
      if (cmd === 'cv') {
        window.open('assets/CV Muhammad Novi Yanuar.pdf', '_blank');
      }
    } else {
      printLines([
        [`  bash: ${cmd}: perintah tidak ditemukan`, 'error'],
        ['  Ketik  help  untuk daftar perintah yang tersedia.', 'muted'],
        ['', ''],
      ]);
    }
    scrollBottom();
  }

  /* ── open / close / min ── */
  window.terminalOpen = function () {
    if (!overlay) return;
    overlay.classList.add('open');
    isOpen = true; minimized = false;
    setTimeout(() => input && input.focus(), 350);
  };

  window.terminalClose = function () {
    if (!overlay) return;
    overlay.classList.remove('open');
    isOpen = false;
  };

  window.terminalMin = function () {
    // minimise = tutup tapi FAB tetap ada
    terminalClose();
  };

  /* ── keyboard: ↑↓ history, ESC close ── */
  document.addEventListener('keydown', (e) => {
    if (!isOpen) return;

    if (e.key === 'Escape') { terminalClose(); return; }

    // History navigation
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (histIdx < history.length - 1) histIdx++;
      input.value = history[histIdx] || '';
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histIdx > 0) histIdx--;
      else { histIdx = -1; input.value = ''; return; }
      input.value = history[histIdx] || '';
    }
  });

  /* ── "help" trigger: ketik h-e-l-p di halaman utama ── */
  let secretBuffer = '';
  document.addEventListener('keypress', (e) => {
    if (isOpen) return;
    // jangan trigger saat sedang di input lain
    if (['INPUT','TEXTAREA'].includes(document.activeElement.tagName)) return;
    secretBuffer += e.key.toLowerCase();
    if (secretBuffer.length > 6) secretBuffer = secretBuffer.slice(-6);
    if (secretBuffer.endsWith('help')) {
      secretBuffer = '';
      terminalOpen();
    }
  });

  /* ── input submit ── */
  function onEnter(e) {
    if (e.key !== 'Enter') return;
    const val = input.value;
    input.value = '';
    runCommand(val);
  }

  /* ── init setelah DOM ready ── */
  document.addEventListener('DOMContentLoaded', () => {
    overlay = document.getElementById('terminal-overlay');
    output  = document.getElementById('terminal-output');
    input   = document.getElementById('terminal-input');
    if (!overlay || !output || !input) return;

    input.addEventListener('keydown', onEnter);
    printWelcome();
  });

})();

// ══════════════════════════════════════
//  SETTINGS FAB PANEL
// ══════════════════════════════════════
(function initSettingsFab() {

  const wrap = document.getElementById('settings-fab-wrap');
  if (!wrap) return;

  let isOpen = false;

  /* ── Toggle panel buka/tutup ── */
  window.sfabToggle = function () {
    isOpen = !isOpen;
    wrap.classList.toggle('open', isOpen);
    sfabUpdateLang();
    sfabUpdateMusik();
    sfabUpdateAdmin();
  };

  /* ── Musik: toggle play/pause via fungsi ambient player ── */
  window.sfabToggleMusik = function () {
    if (typeof window.ambientToggle === 'function') {
      window.ambientToggle();
      // Beri sedikit delay supaya state terupdate dulu
      setTimeout(sfabUpdateMusik, 150);
    }
  };

  function sfabUpdateMusik() {
    const btn = document.getElementById('sfab-btn-musik');
    if (!btn) return;
    const playing = typeof window.ambientIsPlaying === 'function' && window.ambientIsPlaying();
    btn.classList.toggle('sfab-musik-playing', playing);
    // Ganti ikon
    btn.innerHTML = playing
      ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>`
      : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`;
    const label = btn.closest('.sfab-item')?.querySelector('.sfab-label');
    if (label) label.textContent = playing ? '⏸ Pause' : 'Musik';
  }

  /* ── Admin: sinkron state login ── */
  window.sfabUpdateAdmin = function () {
    const btn = document.getElementById('sfab-btn-admin');
    if (!btn) return;
    const loggedIn = typeof isLoggedIn === 'function' && isLoggedIn();
    btn.classList.toggle('sfab-active', loggedIn);
    btn.innerHTML = loggedIn
      ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>`
      : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>`;
    const label = btn.closest('.sfab-item')?.querySelector('.sfab-label');
    if (label) label.textContent = loggedIn ? '🔓 Logout' : '🔒 Admin';
  };

  /* ── Bahasa: sinkron flag ── */
  window.sfabUpdateLang = function () {
    const flag  = document.getElementById('sfab-lang-flag');
    const label = document.getElementById('sfab-lang-label');
    if (!flag) return;
    const lang = localStorage.getItem('mny-lang') || 'id';
    flag.textContent  = lang === 'id' ? '🇬🇧' : '🇮🇩';
    if (label) label.textContent = lang === 'id' ? 'English' : 'Indonesia';
  };

  /* Tutup panel kalau klik di luar */
  document.addEventListener('click', (e) => {
    if (!isOpen) return;
    if (!wrap.contains(e.target)) {
      isOpen = false;
      wrap.classList.remove('open');
    }
  });

  /* Tutup saat Escape */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen) {
      isOpen = false;
      wrap.classList.remove('open');
    }
  });

  /* Init sync */
  document.addEventListener('DOMContentLoaded', () => {
    sfabUpdateLang();
    sfabUpdateMusik();
    sfabUpdateAdmin();
  });

  /* Patch toggleAdmin supaya update badge setelah aksi */
  const _origToggleAdmin = window.toggleAdmin;
  if (typeof _origToggleAdmin === 'function') {
    window.toggleAdmin = function () {
      _origToggleAdmin();
      setTimeout(sfabUpdateAdmin, 200);
    };
  }

})();

// ══════════════════════════════════════
//  SECRET WORD — MARVEL EASTER EGG
//  Ketik "marvel" di halaman untuk aktifkan
// ══════════════════════════════════════
(function initKonamiCode() {
  const SECRET = 'marvel'; // ← ganti kata rahasia di sini
  let secretBuffer = '';
  let konamiUnlocked = false;

  document.addEventListener('keydown', (e) => {
    // Jangan trigger saat sedang mengetik di input/textarea
    if (['INPUT','TEXTAREA'].includes(document.activeElement.tagName)) return;

    // Hanya huruf, angka, dan karakter biasa
    if (e.key.length !== 1) return;

    secretBuffer += e.key;

    // Potong buffer supaya tidak terlalu panjang
    if (secretBuffer.length > SECRET.length) {
      secretBuffer = secretBuffer.slice(-SECRET.length);
    }

    // Cek apakah buffer cocok dengan kata rahasia
    if (secretBuffer === SECRET) {
      secretBuffer = '';
      triggerKonamiEasterEgg();
    }
  });

  function triggerKonamiEasterEgg() {
    // Unlock tombol shield di panel settings (sekali saja)
    if (!konamiUnlocked) {
      konamiUnlocked = true;
      const marvelItem = document.getElementById('sfab-marvel');
      if (marvelItem) {
        marvelItem.style.display = '';
      }
    }
    showMarvelEasterEgg();
  }

  window.showMarvelEasterEgg = function () {
    const ov = document.getElementById('marvel-overlay');
    if (ov) ov.classList.add('open');
  };

  window.closeMarvelEgg = function () {
    const ov = document.getElementById('marvel-overlay');
    if (ov) ov.classList.remove('open');
  };

  // Tutup dengan Escape (tambahan handler khusus easter egg)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMarvelEgg();
  });

})();

// ══════════════════════════════════════
//  CAPTAIN AMERICA SHIELD NAV TRANSITION
// ══════════════════════════════════════
(function () {
  const canvas = document.getElementById('web-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const C_RED   = '#B22234';
  const C_WHITE = '#F5F0E8';
  const C_BLUE  = '#1E2C5E';
  const C_TEAL  = '#244855';
  const C_CREAM = 'rgba(251,233,208,';

  let W, H, originX, originY;
  let animId    = null;
  let phase     = 'idle'; // idle | shoot | hold | retract
  let startTime = 0;
  let targetSection = null;

  const SHOOT_DUR   = 560;
  const HOLD_DUR    = 100;
  const RETRACT_DUR = 400;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

  function hexAlpha(hex, alpha) {
    const r = parseInt(hex.slice(1,3), 16);
    const g = parseInt(hex.slice(3,5), 16);
    const b = parseInt(hex.slice(5,7), 16);
    return `rgba(${r},${g},${b},${alpha})`;
  }

  function drawStar(cx, cy, outerR, innerR, points, fillStyle) {
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 === 0 ? outerR : innerR;
      i === 0
        ? ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r)
        : ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fillStyle = fillStyle;
    ctx.fill();
  }

  function drawShield(prog) {
    ctx.clearRect(0, 0, W, H);
    if (prog <= 0) return;

    // Background teal fill melebar dari origin
    const maxR  = Math.hypot(Math.max(originX, W - originX), Math.max(originY, H - originY)) * 1.08;
    const fillR = maxR * Math.min(prog * 1.35, 1);
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const a      = (i / 24) * Math.PI * 2;
      const wobble = 1 + 0.025 * Math.sin(i * 3.1 + prog * 8);
      const x = originX + Math.cos(a) * fillR * wobble;
      const y = originY + Math.sin(a) * fillR * wobble;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = C_TEAL;
    ctx.fill();
    ctx.restore();

    // Shield terbang dari origin ke tengah layar sambil berputar
    const shP  = Math.min(prog * 1.1, 1);
    const cx   = originX + (W / 2 - originX) * easeOut(shP);
    const cy   = originY + (H / 2 - originY) * easeOut(shP);
    const shR  = Math.min(W, H) * 0.52 * easeOut(shP);
    if (shR < 4) return;

    const rot   = shP * Math.PI * 1.8;
    const alpha = Math.min(shP * 2, 1);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);

    const r4 = shR;
    const r3 = shR * 0.75;
    const r2 = shR * 0.50;
    const r1 = shR * 0.25;

    // Cincin tameng
    [[r4, C_RED], [r3, C_WHITE], [r2, C_BLUE], [r1, C_WHITE]].forEach(([r, color]) => {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fillStyle = hexAlpha(color, alpha);
      ctx.fill();
    });

    // Bintang di tengah
    if (shR > 20) drawStar(0, 0, r1 * 0.72, r1 * 0.32, 5, hexAlpha(C_BLUE, alpha));

    // Shine highlight
    ctx.beginPath();
    ctx.arc(-r4 * 0.22, -r4 * 0.28, r4 * 0.45, -0.6, 0.8);
    ctx.strokeStyle = C_CREAM + (0.18 * alpha) + ')';
    ctx.lineWidth   = r4 * 0.08;
    ctx.stroke();

    // Border cincin
    [r4, r3, r2, r1].forEach(r => {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.strokeStyle = C_CREAM + (0.28 * alpha) + ')';
      ctx.lineWidth   = Math.max(1, r4 * 0.012);
      ctx.stroke();
    });

    ctx.restore();

    // Speed lines memancar dari tameng
    if (shP > 0.15) {
      const la = Math.sin(shP * Math.PI) * 0.35;
      ctx.save();
      ctx.translate(cx, cy);
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2 + rot * 0.5;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * (r4 + 4),              Math.sin(a) * (r4 + 4));
        ctx.lineTo(Math.cos(a) * (r4 + 4 + shR * 0.6),  Math.sin(a) * (r4 + 4 + shR * 0.6));
        ctx.strokeStyle = C_CREAM + la + ')';
        ctx.lineWidth   = Math.max(0.8, r4 * 0.008);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function animate(ts) {
    if (!startTime) startTime = ts;
    const elapsed = ts - startTime;

    if (phase === 'shoot') {
      const rawP = Math.min(elapsed / SHOOT_DUR, 1);
      drawShield(easeOut(rawP));
      if (rawP >= 1) {
        phase     = 'hold';
        startTime = ts;
        if (targetSection) {
          const el = document.getElementById(targetSection);
          if (el) el.scrollIntoView({ behavior: 'instant' });
          targetSection = null;
        }
      }
    } else if (phase === 'hold') {
      drawShield(1);
      if (elapsed >= HOLD_DUR) { phase = 'retract'; startTime = ts; }
    } else if (phase === 'retract') {
      const rawP = Math.min(elapsed / RETRACT_DUR, 1);
      drawShield(1 - easeOut(rawP));
      if (rawP >= 1) {
        phase = 'idle';
        canvas.classList.remove('active');
        ctx.clearRect(0, 0, W, H);
        cancelAnimationFrame(animId);
        animId = null;
        return;
      }
    }

    animId = requestAnimationFrame(animate);
  }

  function shieldTransition(ox, oy, sectionId) {
    if (phase !== 'idle') return;
    originX = ox; originY = oy;
    targetSection = sectionId;
    phase     = 'shoot';
    startTime = 0;
    canvas.classList.add('active');
    animId = requestAnimationFrame(animate);
  }

  document.addEventListener('DOMContentLoaded', () => {
    const allNavLinks = document.querySelectorAll(
      '.nav-links a[href^="#"], #mobileMenu a[href^="#"], .sfab-item a[href^="#"]'
    );
    allNavLinks.forEach(link => {
      link.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (!href || !href.startsWith('#')) return;
        const sectionId = href.slice(1);
        if (!document.getElementById(sectionId)) return;
        e.preventDefault();
        const rect = this.getBoundingClientRect();
        shieldTransition(rect.left + rect.width / 2, rect.top + rect.height / 2, sectionId);
      });
    });

    const scrollTopBtn = document.getElementById('scroll-top');
    if (scrollTopBtn) {
      scrollTopBtn.addEventListener('click', function (e) {
        e.preventDefault();
        const rect = this.getBoundingClientRect();
        shieldTransition(rect.left + rect.width / 2, rect.top + rect.height / 2, 'home');
      });
    }
  });
})();

// ══════════════════════════════════════
//  SPIDERMAN SECRET EASTER EGG
//  Ketik "Spiderman" di halaman → tombol muncul di nav
// ══════════════════════════════════════
(function initSpidermanSecret() {
  const SECRET = 'Spiderman';
  let buffer = '';
  let unlocked = false;

  document.addEventListener('keydown', (e) => {
    // Skip saat mengetik di input/textarea
    if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
    if (e.key.length !== 1) return;

    buffer += e.key;
    if (buffer.length > SECRET.length) buffer = buffer.slice(-SECRET.length);

    if (buffer === SECRET) {
      buffer = '';
      unlockSpiderman();
    }
  });

  function unlockSpiderman() {
    // Tampilkan tombol di settings FAB (sekali saja)
    if (!unlocked) {
      unlocked = true;
      const fabItem = document.getElementById('sfab-spiderman');
      if (fabItem) fabItem.style.display = '';

      // Notif kecil muncul sejenak
      const toast = document.createElement('div');
      toast.innerHTML = '🕷️ Secret unlocked! Cek tombol <strong>Pengaturan ⚙️</strong>';
      toast.style.cssText = `
        position:fixed;bottom:32px;left:50%;transform:translateX(-50%) translateY(20px);
        background:linear-gradient(135deg,#8B0000,#cc0000);color:white;
        padding:12px 24px;border-radius:30px;font-family:'DM Sans',sans-serif;
        font-size:.9rem;z-index:99998;box-shadow:0 4px 20px rgba(200,0,0,0.5);
        opacity:0;transition:opacity .4s,transform .4s;white-space:nowrap;
      `;
      document.body.appendChild(toast);
      requestAnimationFrame(() => {
        toast.style.opacity = '1';
        toast.style.transform = 'translateX(-50%) translateY(0)';
      });
      setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(-50%) translateY(20px)';
        setTimeout(() => toast.remove(), 400);
      }, 3500);
    }

    showSpidermanEgg();
  }

  // ── Show overlay ──
  window.showSpidermanEgg = function () {
    const ov = document.getElementById('spiderman-overlay');
    if (!ov) return;
    ov.style.display = 'flex';
    const vid = document.getElementById('spiderman-video');
    if (vid) { vid.currentTime = 0; vid.play(); }
  };

  // ── Close overlay ──
  window.closeSpidermanEgg = function () {
    const ov = document.getElementById('spiderman-overlay');
    if (!ov) return;
    ov.style.display = 'none';
    const vid = document.getElementById('spiderman-video');
    if (vid) vid.pause();
  };

  // Tutup dengan klik backdrop
  document.addEventListener('click', (e) => {
    const ov = document.getElementById('spiderman-overlay');
    if (e.target === ov) closeSpidermanEgg();
  });

  // Tutup dengan Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeSpidermanEgg();
  });

})();

// ══════════════════════════════════════
//  AVENGERS SECRET EASTER EGG
//  Ketik "Avengers" di halaman → video overlay muncul
// ══════════════════════════════════════
(function initAvengersSecret() {
  const SECRET = 'Avengers';
  let buffer = '';
  let unlocked = false;

  document.addEventListener('keydown', (e) => {
    if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
    if (e.key.length !== 1) return;

    buffer += e.key;
    if (buffer.length > SECRET.length) buffer = buffer.slice(-SECRET.length);

    if (buffer === SECRET) {
      buffer = '';
      unlockAvengers();
    }
  });

  function unlockAvengers() {
    if (!unlocked) {
      unlocked = true;
      const fabItem = document.getElementById('sfab-avengers');
      if (fabItem) fabItem.style.display = '';

      const toast = document.createElement('div');
      toast.innerHTML = '⚡ <strong>Avengers Assembled!</strong> Easter egg terbuka!';
      toast.style.cssText = `
        position:fixed;bottom:32px;left:50%;transform:translateX(-50%) translateY(20px);
        background:linear-gradient(135deg,#1E3A8A,#B22234);color:white;
        padding:12px 24px;border-radius:30px;font-family:'DM Sans',sans-serif;
        font-size:.9rem;z-index:99998;box-shadow:0 4px 20px rgba(178,34,52,0.5);
        opacity:0;transition:opacity .4s,transform .4s;white-space:nowrap;
      `;
      document.body.appendChild(toast);
      requestAnimationFrame(() => {
        toast.style.opacity = '1';
        toast.style.transform = 'translateX(-50%) translateY(0)';
      });
      setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(-50%) translateY(20px)';
        setTimeout(() => toast.remove(), 400);
      }, 3500);
    }

    showAvengersEgg();
  }

  window.showAvengersEgg = function () {
    const ov = document.getElementById('avengers-video-overlay');
    if (!ov) return;
    ov.style.display = 'flex';
  };

  window.closeAvengersEgg = function () {
    const ov = document.getElementById('avengers-video-overlay');
    if (!ov) return;
    ov.style.display = 'none';
    const vid = document.getElementById('avengers-video');
    if (vid) vid.pause();
  };

  document.addEventListener('click', (e) => {
    const ov = document.getElementById('avengers-video-overlay');
    if (e.target === ov) closeAvengersEgg();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAvengersEgg();
  });

})();

// ══════════════════════════════════════
//  marvel SECRET
// ══════════════════════════════════════
window.closemarvel = function () {
  const ov = document.getElementById('marvel-overlay');
  if (!ov) return;
  ov.style.display = 'none';
  const vid = document.getElementById('marvel-video');
  if (vid) vid.pause();
};

document.addEventListener('click', (e) => {
  const ov = document.getElementById('marvel-overlay');
  if (e.target === ov) closemarvel();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const ov = document.getElementById('marvel-overlay');
    if (ov && ov.style.display === 'flex') closemarvel();
  }
});

// ══════════════════════════════════════
//  THE AVENGERS SECRET EASTER EGG
//  Ketik "theavengers" di halaman → video overlay muncul
// ══════════════════════════════════════
(function initTheAvengersSecret() {
  const SECRET = 'theavengers';
  let buffer = '';
  let unlocked = false;

  document.addEventListener('keydown', (e) => {
    if (['INPUT','TEXTAREA'].includes(document.activeElement.tagName)) return;
    if (e.key.length !== 1) return;
    buffer += e.key.toLowerCase();
    if (buffer.length > SECRET.length) buffer = buffer.slice(-SECRET.length);
    if (buffer === SECRET) {
      buffer = '';
      unlockTheAvengers();
    }
  });

  function unlockTheAvengers() {
    if (!unlocked) {
      unlocked = true;
      const fabItem = document.getElementById('sfab-theavengers');
      if (fabItem) fabItem.style.display = '';

      const toast = document.createElement('div');
      toast.innerHTML = '🎬 <strong>The Avengers!</strong> Easter egg terbuka!';
      toast.style.cssText = `
        position:fixed;bottom:32px;left:50%;transform:translateX(-50%) translateY(20px);
        background:linear-gradient(135deg,#3C3B6E,#B22234);color:white;
        padding:12px 24px;border-radius:30px;font-family:'DM Sans',sans-serif;
        font-size:.9rem;z-index:99998;box-shadow:0 4px 20px rgba(178,34,52,0.5);
        opacity:0;transition:opacity .4s,transform .4s;white-space:nowrap;
      `;
      document.body.appendChild(toast);
      requestAnimationFrame(() => {
        toast.style.opacity = '1';
        toast.style.transform = 'translateX(-50%) translateY(0)';
      });
      setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(-50%) translateY(20px)';
        setTimeout(() => toast.remove(), 400);
      }, 3500);
    }
    showTheAvengersEgg();
  }

  window.showTheAvengersEgg = function () {
    const ov = document.getElementById('theavengers-overlay');
    if (!ov) return;
    ov.style.display = 'flex';
    const vid = document.getElementById('theavengers-video');
    if (vid) { vid.currentTime = 0; vid.play().catch(() => {}); }
  };

  window.closeTheAvengersEgg = function () {
    const ov = document.getElementById('theavengers-overlay');
    if (!ov) return;
    ov.style.display = 'none';
    const vid = document.getElementById('theavengers-video');
    if (vid) vid.pause();
  };

  document.addEventListener('click', (e) => {
    const ov = document.getElementById('theavengers-overlay');
    if (e.target === ov) closeTheAvengersEgg();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const ov = document.getElementById('theavengers-overlay');
      if (ov && ov.style.display === 'flex') closeTheAvengersEgg();
    }
  });

})();
