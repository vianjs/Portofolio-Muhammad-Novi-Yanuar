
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
//  ACTIVE NAV HIGHLIGHT
// ══════════════════════════════════════
(function initNavHighlight() {
  const navLinks = document.querySelectorAll('.nav-links a[data-nav]');
  const sections = document.querySelectorAll('section[data-section]');

  if (!navLinks.length || !sections.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('data-section');
        navLinks.forEach(a => {
          a.classList.toggle('nav-active', a.getAttribute('data-nav') === id);
        });
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px', threshold: 0 });

  sections.forEach(sec => observer.observe(sec));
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
  setTimeout(() => {
    const screen = document.getElementById('loading-screen');
    if (screen) screen.classList.add('hide');
  }, 1800);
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