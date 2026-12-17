/**
 * CliniPortal CDSS — Master Shared Shell, Navigation, Theme & Command Palette
 * Path: /shared/cdss-shell.js
 * 
 * Features:
 * 1. Synchronized Light/Dark Theme Controller (Default: Light Mode)
 * 2. Universal Command Palette (Ctrl+K / Cmd+K Quick Switcher) for Laptop, Tablet, Mobile
 * 3. Mobile & Tablet Bedside Floating Bottom Navigation Dock
 * 4. Mobile Bottom Sheet for fast thumb-friendly module jumping
 * 5. Global Floating Back-to-Top Button
 * 6. Smooth Haptic Feedback & Toast Notification API
 * 7. PWA Offline Service Worker Registration
 */

(function () {
  'use strict';

  var THEME_KEY = 'cliniportal_theme';

  // Determine relative prefix depending on current page depth
  var isSubModule = /[\/\\](dengue|ecg|abg|hepa|infectosepsis|vancomycin|diacare|inpatient|csf|bhyt)[\/\\]/i.test(window.location.pathname);
  var rootPrefix = isSubModule ? '../' : './';

  // Master Registry of 10 CDSS Modules
  var MODULES = [
    {
      id: 'dengue',
      num: 1,
      title: 'SXHD Dengue & Chống Sốc (Bộ Y Tế 2023)',
      short: 'SXHD Dengue',
      desc: 'Cân nặng CDC 2014, cọc dịch 4 cột động học, bơm tiêm điện Dopamin/Noradrenalin',
      slug: 'dengue',
      url: rootPrefix + (isSubModule ? 'dengue/index.html' : 'dengue/index.html'),
      icon: 'fa-solid fa-droplet',
      color: '#0d9488',
      badge: 'Bộ Y Tế 2023'
    },
    {
      id: 'ecg',
      num: 2,
      title: 'Điện Tâm Đồ 12 Cần & STEMI (ECG Master)',
      short: 'ECG Master',
      desc: '21 ca lâm sàng, thước Caliper miligiây, định khu STEMI & thuật toán Brugada',
      slug: 'ecg',
      url: rootPrefix + (isSubModule ? 'ecg/index.html' : 'ecg/index.html'),
      icon: 'fa-solid fa-heart-pulse',
      color: '#e11d48',
      badge: '21 Ca + Caliper'
    },
    {
      id: 'abg',
      num: 3,
      title: 'Khí Máu Động Mạch & Toan Kiềm (ABG Pro)',
      short: 'Khí Máu ABG',
      desc: '6 bước toan kiềm, 24 ca lâm sàng, Nomogram Siggaard-Andersen, Anion Gap',
      slug: 'abg',
      url: rootPrefix + (isSubModule ? 'abg/index.html' : 'abg/index.html'),
      icon: 'fa-solid fa-lungs',
      color: '#0284c7',
      badge: '24 Ca + Nomogram'
    },
    {
      id: 'hepa',
      num: 4,
      title: 'Sinh Hóa Gan & R-ratio (HepaCDSS)',
      short: 'Sinh Hóa Gan',
      desc: 'Lưu đồ tiếp cận ACG, tính tỷ số R-ratio, De Ritis, FIB-4, APRI, Child-Pugh',
      slug: 'hepa',
      url: rootPrefix + (isSubModule ? 'hepa/index.html' : 'hepa/index.html'),
      icon: 'fa-solid fa-virus',
      color: '#10b981',
      badge: 'Chuẩn ACG 2017'
    },
    {
      id: 'infectosepsis',
      num: 5,
      title: 'Sepsis Giờ Vàng, VKĐK & 43 Kháng Sinh (InfectoSepsis CDSS)',
      short: 'InfectoSepsis',
      desc: 'Sàng lọc Sepsis NICE NG253 / SOFA / Phoenix, phác đồ VKĐK BVBND 2026 & tính liều 43 KS theo CrCl/HD/CRRT',
      slug: 'infectosepsis',
      url: rootPrefix + 'infectosepsis/index.html',
      icon: 'fa-solid fa-shield-virus',
      color: '#0d9488',
      badge: 'Sepsis 1h + 43 KS'
    },
    {
      id: 'vancomycin',
      num: 6,
      title: 'Dược Động Học Vancomycin & TDM (ASHP 2020)',
      short: 'Vancomycin PK',
      desc: 'Liều nạp 25-35 mg/kg, duy trì theo CrCl, mục tiêu AUC24/MIC 400-600, lọc máu IHD',
      slug: 'vancomycin',
      url: rootPrefix + 'vancomycin/index.html',
      icon: 'fa-solid fa-syringe',
      color: '#6366f1',
      badge: 'ASHP 2020 + AUC/MIC'
    },
    {
      id: 'diacare',
      num: 7,
      title: 'Insulin & Đường Huyết Nội Viện (DiaCare)',
      short: 'DiaCare Insulin',
      desc: 'Phác đồ Basal-Bolus, phác đồ trượt SSI, cấp cứu DKA/HHS theo ADA 2026',
      slug: 'diacare',
      url: rootPrefix + 'diacare/index.html',
      icon: 'fa-solid fa-vial-circle-check',
      color: '#f59e0b',
      badge: 'ADA 2026 + Basal-Bolus'
    },
    {
      id: 'inpatient',
      num: 8,
      title: 'Khám Bệnh Lâm Sàng & Bệnh Sử (Bates)',
      short: 'Khám Nội Trú',
      desc: 'Hỏi bệnh 7 thuộc tính OPQRST, khám hệ cơ quan Bates & Macleod có hệ thống',
      slug: 'inpatient',
      url: rootPrefix + 'inpatient/index.html',
      icon: 'fa-solid fa-stethoscope',
      color: '#059669',
      badge: 'Bates & Macleod'
    },
    {
      id: 'csf',
      num: 9,
      title: 'Phân Tích Dịch Não Tủy & Viêm Màng Não (CSF CDSS)',
      short: 'Dịch Não Tủy',
      desc: 'Phân tầng Vi khuẩn/Virus/Lao/Nấm, chạm mạch vs SAH, tỷ số glucose DNT & cẩm nang LP',
      slug: 'csf',
      url: rootPrefix + 'csf/index.html',
      icon: 'fa-solid fa-brain',
      color: '#4f46e5',
      badge: 'EFNS + LP Guide'
    },
    {
      id: 'bhyt',
      num: 0,
      title: 'Tra Cứu ICD-10 & Tiền Kiểm BHYT (Thuốc & CLS)',
      short: 'ICD-10 & BHYT',
      desc: 'Tra cứu 2 chiều 44 nhóm Thuốc & 50 CLS, tiền kiểm MA_BENH_KT chuẩn XML & đối chiếu tài liệu gốc',
      slug: 'bhyt',
      url: rootPrefix + 'bhyt/index.html',
      icon: 'fa-solid fa-file-shield',
      color: '#047857',
      badge: '94 Nhóm · 501 ICD-10'
    }
  ];

  // Clinical Quick Shortcuts
  var QUICK_ACTIONS = [
    {
      title: 'Sốc SXHD Dengue Ngày 4-6 (Cọc Dịch & Vận Mạch)',
      desc: 'Bù dịch nấc thang, chuyển Cao Phân Tử Dextran 40 khi Hct ≥ 40%',
      targetUrl: rootPrefix + 'dengue/index.html',
      icon: 'fa-solid fa-droplet',
      tag: 'Cấp Cứu'
    },
    {
      title: 'STEMI Nhồi Máu Cơ Tim Cấp (12 Chuyển Đạo)',
      desc: 'Khảo sát ST chênh lên định khu thành trước, dưới, bên & soi gương',
      targetUrl: rootPrefix + 'ecg/index.html',
      icon: 'fa-solid fa-heart-pulse',
      tag: 'Tim Mạch'
    },
    {
      title: 'Toan Chuyển Hóa Tăng Anion Gap (DKA / Lactic / Suy Thận)',
      desc: 'Định lượng Anion Gap hiệu chỉnh Albumin, Delta-Delta & công thức Winter',
      targetUrl: rootPrefix + 'abg/index.html',
      icon: 'fa-solid fa-lungs',
      tag: 'Hồi Sức'
    },
    {
      title: 'Sốc Nhiễm Khuẩn (Sepsis-3 SOFA & Gói 1 Giờ SSC)',
      desc: 'Nhận diện sốc nhiễm khuẩn, đích MAP ≥ 65 mmHg và kháng sinh sớm',
      targetUrl: rootPrefix + 'infectosepsis/index.html?stage=1',
      icon: 'fa-solid fa-shield-virus',
      tag: 'Cấp Cứu'
    },
    {
      title: 'Tổn Thương Gan Cấp / Vàng Da Ứ Mật (R-ratio)',
      desc: 'Tính tỷ số R phân định tế bào gan vs ứ mật theo ACG Clinical Guidelines',
      targetUrl: rootPrefix + 'hepa/index.html',
      icon: 'fa-solid fa-virus',
      tag: 'Gan Mật'
    },
    {
      title: 'Chỉnh Liều 43 Kháng Sinh Theo Chức Năng Thận (CrCl)',
      desc: 'Cá thể hóa liều theo Cockcroft-Gault & phác đồ lọc máu HD/CRRT',
      targetUrl: rootPrefix + 'infectosepsis/index.html?stage=3',
      icon: 'fa-solid fa-pills',
      tag: 'Dược Lý'
    },
    {
      title: 'Mục Tiêu Vancomycin AUC24/MIC 400 - 600',
      desc: 'Tính liều nạp 25-35 mg/kg và giám sát TDM nồng độ đáy Trough',
      targetUrl: rootPrefix + 'vancomycin/index.html',
      icon: 'fa-solid fa-syringe',
      tag: 'Dược Lý'
    },
    {
      title: 'Cấp Cứu Toan Ceton Đái Tháo Đường (DKA & HHS)',
      desc: 'Bù dịch đẳng trương, bù Kali, truyền Insulin tĩnh mạch liên tục',
      targetUrl: rootPrefix + 'diacare/index.html',
      icon: 'fa-solid fa-vial-circle-check',
      tag: 'Nội Tiết'
    },
    {
      title: 'Hội Chứng Màng Não & Phân Tích Dịch Não Tủy (CSF)',
      desc: 'Phân tầng Vi khuẩn vs Virus vs Lao vs Nấm, phân biệt Chạm mạch vs SAH',
      targetUrl: rootPrefix + 'csf/index.html',
      icon: 'fa-solid fa-brain',
      tag: 'Thần Kinh'
    },
    {
      title: 'Tiền Kiểm Y Lệnh BHYT & Tra Cứu Mã ICD-10 (Tránh Xuất Toán)',
      desc: 'Kiểm tra MA_BENH_CHINH, MA_BENH_KT, thiếu mã bảo vệ, mã loại trừ & xung đột PCT/CRP',
      targetUrl: rootPrefix + 'bhyt/index.html',
      icon: 'fa-solid fa-file-shield',
      tag: 'BHYT'
    }
  ];

  /* --------------------------------------------------------------------------
     1. THEME CONTROLLER (Auto Light Mode Default + Universal Synchronization)
     -------------------------------------------------------------------------- */
  var THEME_KEYS = ['cliniportal_theme', 'clinical_theme', 'theme', 'dsp-theme'];

  function saveStoredTheme(theme) {
    if (theme !== 'dark' && theme !== 'light') theme = 'light';
    THEME_KEYS.forEach(function (k) {
      try {
        localStorage.setItem(k, theme);
      } catch (e) {}
    });
    try {
      if (window.history && window.history.replaceState) {
        var url = new URL(window.location.href);
        url.searchParams.set('theme', theme);
        window.history.replaceState(null, '', url.toString());
      }
    } catch (e) {}
  }

  function getPreferredTheme() {
    try {
      // 1. URL search param has highest immediate priority (supports file:/// protocol)
      var urlParams = new URLSearchParams(window.location.search);
      var urlTheme = urlParams.get('theme');
      if (urlTheme === 'dark' || urlTheme === 'light') {
        saveStoredTheme(urlTheme);
        return urlTheme;
      }

      // 2. Check stored theme keys
      for (var i = 0; i < THEME_KEYS.length; i++) {
        var saved = localStorage.getItem(THEME_KEYS[i]);
        if (saved === 'dark' || saved === 'light') {
          saveStoredTheme(saved);
          return saved;
        }
      }
    } catch (e) {}

    // 3. Absolute Clinical Default: LIGHT MODE
    return 'light';
  }

  function applyTheme(theme, updateToggleBtn) {
    if (theme !== 'dark' && theme !== 'light') theme = 'light';
    if (typeof updateToggleBtn === 'undefined') updateToggleBtn = true;

    document.documentElement.setAttribute('data-theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      if (document.body) {
        document.body.classList.add('dark');
        document.body.setAttribute('data-theme', 'dark');
      }
    } else {
      document.documentElement.classList.remove('dark');
      if (document.body) {
        document.body.classList.remove('dark');
        document.body.setAttribute('data-theme', 'light');
      }
    }

    if (updateToggleBtn) {
      var toggleBtns = document.querySelectorAll('#theme-toggle, .cdss-portal-theme-btn, .cdss-theme-toggle, .cdss-dock-theme-btn');
      toggleBtns.forEach(function (btn) {
        btn.innerHTML = theme === 'dark'
          ? '<i class="fa-solid fa-sun" aria-hidden="true"></i>'
          : '<i class="fa-solid fa-moon" aria-hidden="true"></i>';
        btn.setAttribute('title', theme === 'dark' ? 'Chuyển sang chế độ Sáng' : 'Chuyển sang chế độ Tối');
        btn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
      });
    }

    window.dispatchEvent(new CustomEvent('cliniportal-theme-change', { detail: { theme: theme } }));
  }

  function toggleTheme() {
    triggerHaptic();
    var current = document.documentElement.getAttribute('data-theme') || 'light';
    var next = current === 'dark' ? 'light' : 'dark';
    saveStoredTheme(next);
    applyTheme(next, true);
    showToast(next === 'dark' ? 'Đã bật chế độ Tối (Dark Mode)' : 'Đã bật chế độ Sáng (Clinical Light)');
  }

  // Pre-apply theme before render to eliminate flash of unstyled content
  applyTheme(getPreferredTheme(), false);

  /* --------------------------------------------------------------------------
     2. HAPTIC & TOAST HELPERS
     -------------------------------------------------------------------------- */
  function triggerHaptic() {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      try {
        navigator.vibrate(10);
      } catch (e) {}
    }
  }

  function showToast(message) {
    var toast = document.querySelector('.cdss-shell-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'cdss-shell-toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.innerHTML = '<i class="fa-solid fa-circle-check" aria-hidden="true"></i> <span>' + message + '</span>';
    toast.classList.add('show');
    clearTimeout(toast._timeout);
    toast._timeout = setTimeout(function () {
      toast.classList.remove('show');
    }, 2800);
  }

  /* --------------------------------------------------------------------------
     3. COMMAND PALETTE (Ctrl+K / Cmd+K Quick Switcher)
     -------------------------------------------------------------------------- */
  var cmdOverlay = null;
  var cmdInput = null;
  var cmdBody = null;
  var selectedIndex = 0;
  var currentFilteredItems = [];
  var lastFocusedBeforeOverlay = null;

  function buildCommandPaletteDOM() {
    if (document.querySelector('.cdss-cmd-overlay')) return;

    cmdOverlay = document.createElement('div');
    cmdOverlay.className = 'cdss-cmd-overlay';
    cmdOverlay.innerHTML = [
      '<div class="cdss-cmd-modal" role="dialog" aria-modal="true" aria-label="Tra cứu và chuyển nhanh CDSS">',
      '  <div class="cdss-cmd-search-wrap">',
      '    <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>',
      '    <input type="text" class="cdss-cmd-input" aria-label="Tìm công cụ CDSS hoặc phác đồ lâm sàng" placeholder="Tìm CDSS, thuốc, BHYT, ICD-10, sốc, ECG, ABG, men gan... (nhấn 1-9, 0 để nhảy nhanh)" autocomplete="off" />',
      '    <span class="cdss-cmd-badge" aria-hidden="true">ESC</span>',
      '  </div>',
      '  <div class="cdss-cmd-body" role="listbox" aria-label="Kết quả tra cứu nhanh"></div>',
      '  <div class="cdss-cmd-footer">',
      '    <div class="cdss-cmd-hints">',
      '      <span><span class="cdss-cmd-kbd">↑</span> <span class="cdss-cmd-kbd">↓</span> Di chuyển</span>',
      '      <span><span class="cdss-cmd-kbd">↵</span> Mở ngay</span>',
      '      <span><span class="cdss-cmd-kbd">1-9, 0</span> Phím tắt</span>',
      '    </div>',
      '    <span>10 Chuyên Khoa CDSS</span>',
      '  </div>',
      '</div>'
    ].join('');

    document.body.appendChild(cmdOverlay);
    cmdInput = cmdOverlay.querySelector('.cdss-cmd-input');
    cmdBody = cmdOverlay.querySelector('.cdss-cmd-body');

    // Click outside to close
    cmdOverlay.addEventListener('click', function (e) {
      if (e.target === cmdOverlay) {
        closeCommandPalette();
      }
    });

    // Input search filter
    cmdInput.addEventListener('input', function () {
      renderCommandList(cmdInput.value.trim().toLowerCase());
    });

    // Keyboard navigation
    cmdInput.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        navigateList(1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        navigateList(-1);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        activateSelectedItem();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        closeCommandPalette();
      } else if (e.key >= '0' && e.key <= '9' && !cmdInput.value) {
        var idx = e.key === '0' ? 9 : parseInt(e.key, 10) - 1;
        var mod = MODULES[idx];
        if (mod) {
          e.preventDefault();
          window.location.href = mod.url;
        }
      }
    });
  }

  function openCommandPalette() {
    triggerHaptic();
    lastFocusedBeforeOverlay = document.activeElement;
    buildCommandPaletteDOM();
    cmdOverlay.classList.add('open');
    cmdInput.value = '';
    renderCommandList('');
    setTimeout(function () {
      cmdInput.focus();
    }, 50);
  }

  function closeCommandPalette() {
    if (cmdOverlay) {
      cmdOverlay.classList.remove('open');
    }
    if (lastFocusedBeforeOverlay && typeof lastFocusedBeforeOverlay.focus === 'function') {
      lastFocusedBeforeOverlay.focus();
      lastFocusedBeforeOverlay = null;
    }
  }

  function escapeHtmlShell(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  var bhytIndexRequested = false;
  function ensureBhytSearchIndex() {
    if (window.CDSS_BHYT_INDEX || bhytIndexRequested) return;
    bhytIndexRequested = true;
    try {
      var script = document.createElement('script');
      script.src = rootPrefix + 'shared/bhyt-search-index.js';
      script.async = true;
      document.head.appendChild(script);
    } catch (e) {}
  }

  function renderCommandList(query) {
    if (!cmdBody) return;
    ensureBhytSearchIndex();

    var filteredMods = MODULES.filter(function (m) {
      if (!query) return true;
      return m.title.toLowerCase().indexOf(query) !== -1 ||
             m.desc.toLowerCase().indexOf(query) !== -1 ||
             m.short.toLowerCase().indexOf(query) !== -1 ||
             m.slug.toLowerCase().indexOf(query) !== -1;
    });

    var filteredActions = QUICK_ACTIONS.filter(function (a) {
      if (!query) return true;
      return a.title.toLowerCase().indexOf(query) !== -1 ||
             a.desc.toLowerCase().indexOf(query) !== -1 ||
             a.tag.toLowerCase().indexOf(query) !== -1;
    });

    var bhytEntries = [];
    var bhytGroupMeta = '';
    if (query && query.length >= 2 && window.CDSS_BHYT_INDEX && typeof window.CDSS_BHYT_INDEX.search === 'function') {
      var bhytRes = window.CDSS_BHYT_INDEX.search(query, 6);
      if (bhytRes && bhytRes.isIcdQuery && bhytRes.reverse) {
        var rev = bhytRes.reverse;
        var totalRev = rev.recommendedDrugs.length + rev.recommendedCls.length + rev.excludedItems.length;
        bhytGroupMeta = 'Tra ngược ICD-10 · ' + totalRev + ' mục';
        bhytEntries.push({
          title: 'Tra ngược mã ICD-10 ' + rev.code + ' trong BHYT',
          desc: rev.recommendedDrugs.length + ' Thuốc phù hợp · ' + rev.recommendedCls.length + ' CLS phù hợp' + (rev.excludedItems.length > 0 ? ' · Cảnh báo loại trừ: ' + rev.excludedItems.length : ''),
          url: rootPrefix + 'bhyt/index.html?q=' + encodeURIComponent(rev.code) + '&mode=icd',
          icon: 'fa-solid fa-file-shield',
          color: '#047857',
          tag: 'ICD-10'
        });
        rev.excludedItems.slice(0, 3).forEach(function (ex) {
          bhytEntries.push({
            title: 'Loại trừ: ' + ex.item.name,
            desc: (ex.matches[0] && ex.matches[0].r) ? ex.matches[0].r : ('Nguy cơ xuất toán BHYT khi dùng mã ' + rev.code),
            url: rootPrefix + 'bhyt/index.html?item=' + encodeURIComponent(ex.item.id),
            icon: 'fa-solid fa-triangle-exclamation',
            color: '#be123c',
            tag: 'Loại trừ'
          });
        });
        rev.recommendedDrugs.concat(rev.recommendedCls).slice(0, 4).forEach(function (ok) {
          bhytEntries.push({
            title: ok.item.name,
            desc: 'Phù hợp mã ' + rev.code + (ok.item.rate ? ' · BHYT: ' + ok.item.rate : '') + ' · ' + ok.item.category,
            url: rootPrefix + 'bhyt/index.html?item=' + encodeURIComponent(ok.item.id),
            icon: ok.item.kind === 'thuoc' ? 'fa-solid fa-capsules' : 'fa-solid fa-vial',
            color: ok.item.kind === 'thuoc' ? '#0d9488' : '#0284c7',
            tag: ok.item.kind === 'thuoc' ? 'Thuốc BHYT' : 'CLS BHYT'
          });
        });
      } else if (bhytRes && bhytRes.items && bhytRes.items.length > 0) {
        bhytGroupMeta = bhytRes.totalMatched + ' mục khớp';
        bhytRes.items.forEach(function (hit) {
          var it = hit.item;
          var topCodes = it.rec.slice(0, 4).map(function (r) { return r.c; }).join(', ');
          var exclNote = it.excl.length > 0 ? (' · Loại trừ: ' + it.excl.slice(0, 2).map(function (e) { return e.c; }).join(', ')) : '';
          bhytEntries.push({
            title: it.name,
            desc: (topCodes ? 'ICD-10: ' + topCodes : it.category) + (it.rate ? ' · BHYT ' + it.rate : '') + exclNote,
            url: rootPrefix + 'bhyt/index.html?item=' + encodeURIComponent(it.id),
            icon: it.kind === 'thuoc' ? 'fa-solid fa-capsules' : 'fa-solid fa-vial',
            color: it.kind === 'thuoc' ? '#047857' : '#0284c7',
            tag: it.kind === 'thuoc' ? 'Thuốc BHYT' : 'CLS BHYT'
          });
        });
      }
    }

    currentFilteredItems = [];
    filteredMods.forEach(function (m) {
      currentFilteredItems.push({ type: 'module', url: m.url });
    });
    bhytEntries.forEach(function (b) {
      currentFilteredItems.push({ type: 'bhyt', url: b.url });
    });
    filteredActions.forEach(function (a) {
      currentFilteredItems.push({ type: 'action', url: a.targetUrl });
    });

    selectedIndex = 0;

    if (currentFilteredItems.length === 0) {
      cmdBody.innerHTML = '<div class="cdss-cmd-empty"><i class="fa-solid fa-search" style="font-size:1.5rem; margin-bottom:0.5rem; opacity:0.5;"></i><br>Không tìm thấy module, phác đồ hoặc dữ liệu BHYT/ICD-10 khớp với từ khóa "' + escapeHtmlShell(query) + '".</div>';
      return;
    }

    var html = [];
    var runningIndex = 0;

    if (filteredMods.length > 0) {
      html.push('<div class="cdss-cmd-group-title"><span>Hệ Thống 10 Module CDSS</span><span>Phím 1-9, 0</span></div>');
      filteredMods.forEach(function (m) {
        var idx = runningIndex++;
        var isCurrentPage = window.location.pathname.indexOf('/' + m.slug + '/') !== -1;
        html.push([
          '<a href="' + m.url + '" class="cdss-cmd-item ' + (idx === 0 ? 'selected' : '') + '" data-index="' + idx + '">',
          '  <div class="cdss-cmd-item-icon" style="color:' + m.color + ';"><i class="' + m.icon + '"></i></div>',
          '  <div class="cdss-cmd-item-content">',
          '    <div class="cdss-cmd-item-title">' + escapeHtmlShell(m.title) + (isCurrentPage ? ' <small style="color:var(--color-primary); font-weight:600;">(Đang mở)</small>' : '') + '</div>',
          '    <div class="cdss-cmd-item-desc">' + escapeHtmlShell(m.desc) + '</div>',
          '  </div>',
          '  <span class="cdss-cmd-item-shortcut">' + m.num + '</span>',
          '</a>'
        ].join(''));
      });
    }

    if (bhytEntries.length > 0) {
      html.push('<div class="cdss-cmd-group-title" style="margin-top:0.6rem;"><span>Kho Dữ Liệu BHYT &amp; ICD-10 (44 Thuốc · 50 CLS)</span><span>' + escapeHtmlShell(bhytGroupMeta) + '</span></div>');
      bhytEntries.forEach(function (b) {
        var overallIdx = runningIndex++;
        html.push([
          '<a href="' + b.url + '" class="cdss-cmd-item ' + (overallIdx === selectedIndex ? 'selected' : '') + '" data-index="' + overallIdx + '">',
          '  <div class="cdss-cmd-item-icon" style="color:' + b.color + ';"><i class="' + b.icon + '"></i></div>',
          '  <div class="cdss-cmd-item-content">',
          '    <div class="cdss-cmd-item-title">' + escapeHtmlShell(b.title) + '</div>',
          '    <div class="cdss-cmd-item-desc">' + escapeHtmlShell(b.desc) + '</div>',
          '  </div>',
          '  <span class="cdss-cmd-item-shortcut">' + escapeHtmlShell(b.tag) + '</span>',
          '</a>'
        ].join(''));
      });
    }

    if (filteredActions.length > 0) {
      html.push('<div class="cdss-cmd-group-title" style="margin-top:0.6rem;"><span>Tình Huống Cấp Cứu &amp; Phác Đồ Nhanh</span><span>' + filteredActions.length + ' tình huống</span></div>');
      filteredActions.forEach(function (a) {
        var overallIdx = runningIndex++;
        html.push([
          '<a href="' + a.targetUrl + '" class="cdss-cmd-item ' + (overallIdx === selectedIndex ? 'selected' : '') + '" data-index="' + overallIdx + '">',
          '  <div class="cdss-cmd-item-icon" style="color:var(--color-primary);"><i class="' + a.icon + '"></i></div>',
          '  <div class="cdss-cmd-item-content">',
          '    <div class="cdss-cmd-item-title">' + escapeHtmlShell(a.title) + '</div>',
          '    <div class="cdss-cmd-item-desc">' + escapeHtmlShell(a.desc) + '</div>',
          '  </div>',
          '  <span class="cdss-cmd-item-shortcut">' + escapeHtmlShell(a.tag) + '</span>',
          '</a>'
        ].join(''));
      });
    }

    cmdBody.innerHTML = html.join('');

    // Hover listeners
    var items = cmdBody.querySelectorAll('.cdss-cmd-item');
    items.forEach(function (el) {
      el.addEventListener('mouseenter', function () {
        items.forEach(function (i) { i.classList.remove('selected'); });
        el.classList.add('selected');
        selectedIndex = parseInt(el.getAttribute('data-index') || '0', 10);
      });
    });
  }

  function navigateList(direction) {
    if (!cmdBody || currentFilteredItems.length === 0) return;
    selectedIndex = (selectedIndex + direction + currentFilteredItems.length) % currentFilteredItems.length;
    var items = cmdBody.querySelectorAll('.cdss-cmd-item');
    items.forEach(function (el, idx) {
      if (idx === selectedIndex) {
        el.classList.add('selected');
        el.scrollIntoView({ block: 'nearest' });
      } else {
        el.classList.remove('selected');
      }
    });
  }

  function activateSelectedItem() {
    if (currentFilteredItems[selectedIndex]) {
      window.location.href = currentFilteredItems[selectedIndex].url;
    }
  }

  /* --------------------------------------------------------------------------
     4. MOBILE BOTTOM SHEET (Chạm Đổi Nhanh 10 CDSS)
     -------------------------------------------------------------------------- */
  var sheetOverlay = null;

  function buildBottomSheetDOM() {
    if (document.querySelector('.cdss-sheet-overlay')) return;

    sheetOverlay = document.createElement('div');
    sheetOverlay.className = 'cdss-sheet-overlay';
    
    var itemsHtml = MODULES.map(function (m) {
      var isCurrentPage = window.location.pathname.indexOf('/' + m.slug + '/') !== -1;
      return [
        '<a href="' + m.url + '" class="cdss-sheet-item ' + (isCurrentPage ? 'active' : '') + '">',
        '  <div class="cdss-sheet-item-icon" style="background:' + m.color + ';"><i class="' + m.icon + '" aria-hidden="true"></i></div>',
        '  <div class="cdss-sheet-item-info">',
        '    <div class="cdss-sheet-item-name">' + m.short + (isCurrentPage ? ' <span style="font-size:0.74rem; color:var(--color-primary-text); font-weight:700;">(Đang mở)</span>' : '') + '</div>',
        '    <div class="cdss-sheet-item-badge">' + m.badge + '</div>',
        '  </div>',
        '  <i class="fa-solid fa-chevron-right" aria-hidden="true" style="color:var(--color-text-muted); font-size:0.78rem;"></i>',
        '</a>'
      ].join('');
    }).join('');

    sheetOverlay.innerHTML = [
      '<div class="cdss-bottom-sheet">',
      '  <div class="cdss-sheet-handle"></div>',
      '  <div class="cdss-sheet-header">',
      '    <h3 class="cdss-sheet-title"><i class="fa-solid fa-layer-group text-teal-600"></i> Chọn Chuyên Khoa CDSS</h3>',
      '    <button type="button" class="cdss-sheet-close" aria-label="Đóng"><i class="fa-solid fa-xmark"></i></button>',
      '  </div>',
      '  <div class="cdss-sheet-body">',
      itemsHtml,
      '  </div>',
      '</div>'
    ].join('');

    document.body.appendChild(sheetOverlay);

    sheetOverlay.addEventListener('click', function (e) {
      if (e.target === sheetOverlay || e.target.closest('.cdss-sheet-close')) {
        closeBottomSheet();
      }
    });
  }

  function openBottomSheet() {
    triggerHaptic();
    lastFocusedBeforeOverlay = document.activeElement;
    buildBottomSheetDOM();
    sheetOverlay.classList.add('open');
    var closeBtn = sheetOverlay.querySelector('.cdss-sheet-close');
    if (closeBtn) {
      setTimeout(function () { closeBtn.focus(); }, 60);
    }
  }

  function closeBottomSheet() {
    if (sheetOverlay) {
      sheetOverlay.classList.remove('open');
    }
    if (lastFocusedBeforeOverlay && typeof lastFocusedBeforeOverlay.focus === 'function') {
      lastFocusedBeforeOverlay.focus();
      lastFocusedBeforeOverlay = null;
    }
  }

  /* --------------------------------------------------------------------------
     5. MOBILE & TABLET BEDSIDE DOCK (Thanh Công Cụ Đáy)
     -------------------------------------------------------------------------- */
  function buildBedsideDockDOM() {
    if (document.querySelector('.cdss-bedside-dock')) return;

    var dock = document.createElement('nav');
    dock.className = 'cdss-bedside-dock';
    dock.setAttribute('aria-label', 'Bedside Quick Navigation');

    var isHome = !isSubModule || window.location.pathname.endsWith('index.html') && !window.location.pathname.includes('/');
    var homeUrl = rootPrefix + 'index.html';

    dock.innerHTML = [
      '<a href="' + homeUrl + '" class="cdss-dock-btn ' + (!isSubModule ? 'active' : '') + '" title="Cổng CDSS Platform" aria-label="Cổng CDSS Platform">',
      '  <i class="fa-solid fa-microchip"></i>',
      '  <span>Cổng CDSS</span>',
      '</a>',
      '<button type="button" class="cdss-dock-btn cdss-dock-btn--accent" id="btn-dock-switcher" title="Đổi Chuyên Khoa CDSS (10 Modules)" aria-label="Đổi Chuyên Khoa CDSS">',
      '  <i class="fa-solid fa-shapes"></i>',
      '  <span>Đổi CDSS</span>',
      '</button>',
      '<button type="button" class="cdss-dock-btn" id="btn-dock-search" title="Tra cứu phác đồ & thuốc (Ctrl+K)" aria-label="Tra cứu phác đồ và thuốc">',
      '  <i class="fa-solid fa-magnifying-glass"></i>',
      '  <span>Tra Cứu</span>',
      '</button>',
      '<button type="button" class="cdss-dock-btn cdss-dock-theme-btn" id="btn-dock-theme" title="Chuyển chế độ Sáng / Tối" aria-label="Chuyển giao diện sáng tối">',
      '  <i class="fa-solid fa-moon"></i>',
      '  <span>Giao Diện</span>',
      '</button>',
      '<button type="button" class="cdss-dock-btn" id="btn-dock-top" title="Cuộn lên đầu trang" aria-label="Cuộn lên đầu trang">',
      '  <i class="fa-solid fa-arrow-up"></i>',
      '  <span>Lên Đầu</span>',
      '</button>'
    ].join('');

    document.body.appendChild(dock);

    // Event handlers for dock buttons
    dock.querySelector('#btn-dock-switcher').addEventListener('click', function () {
      openBottomSheet();
    });

    dock.querySelector('#btn-dock-search').addEventListener('click', function () {
      openCommandPalette();
    });

    dock.querySelector('#btn-dock-theme').addEventListener('click', function () {
      toggleTheme();
    });

    dock.querySelector('#btn-dock-top').addEventListener('click', function () {
      triggerHaptic();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* --------------------------------------------------------------------------
     6. FLOATING BACK TO TOP & NAVBAR QUICK-SWITCH INJECTION
     -------------------------------------------------------------------------- */
  function buildBackToTopDOM() {
    if (document.querySelector('.cdss-back-to-top')) return;

    var btn = document.createElement('button');
    btn.className = 'cdss-back-to-top';
    btn.setAttribute('title', 'Cuộn lên đầu trang');
    btn.setAttribute('aria-label', 'Scroll to top');
    btn.innerHTML = '<i class="fa-solid fa-arrow-up"></i>';
    document.body.appendChild(btn);

    btn.addEventListener('click', function () {
      triggerHaptic();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    window.addEventListener('scroll', function () {
      if (window.scrollY > 350) {
        btn.classList.add('visible');
      } else {
        btn.classList.remove('visible');
      }
    }, { passive: true });
  }

  function injectNavbarQuickSwitch() {
    var navRight = document.querySelector('.cdss-portal-nav-right');
    if (!navRight || navRight.querySelector('.cdss-nav-cmd-btn')) return;

    var cmdBtn = document.createElement('button');
    cmdBtn.type = 'button';
    cmdBtn.className = 'cdss-portal-nav-btn cdss-portal-icon-btn cdss-nav-cmd-btn';
    cmdBtn.setAttribute('title', 'Chuyển nhanh CDSS (Phím tắt: Ctrl+K / ⌘K)');
    cmdBtn.setAttribute('aria-label', 'Chuyển nhanh CDSS');
    cmdBtn.innerHTML = '<i class="fa-solid fa-bolt text-teal-600"></i>';
    
    // Insert before theme toggle button
    navRight.insertBefore(cmdBtn, navRight.firstChild);

    cmdBtn.addEventListener('click', function (e) {
      e.preventDefault();
      openCommandPalette();
    });
  }

  /* --------------------------------------------------------------------------
     7. PWA SERVICE WORKER REGISTRATION
     -------------------------------------------------------------------------- */
  function registerPwa() {
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator && window.location.protocol.indexOf('http') === 0) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register(rootPrefix + 'sw.js?v=' + Date.now()).then(function (reg) {
          if (reg) reg.update();
        }).catch(function () {});
      });
    }
  }

  /* --------------------------------------------------------------------------
     8. GLOBAL EVENT LISTENERS & SHORTCUTS
     -------------------------------------------------------------------------- */
  document.addEventListener('DOMContentLoaded', function () {
    applyTheme(getPreferredTheme(), true);
    buildCommandPaletteDOM();
    buildBottomSheetDOM();
    buildBedsideDockDOM();
    buildBackToTopDOM();
    injectNavbarQuickSwitch();
    registerPwa();
    ensureBhytSearchIndex();

    window.addEventListener('cdss-bhyt-index-ready', function () {
      if (cmdOverlay && cmdOverlay.classList.contains('open') && cmdInput && cmdInput.value.trim().length >= 2) {
        renderCommandList(cmdInput.value.trim().toLowerCase());
      }
    });

    // Universal Global Hotkey Listener
    window.addEventListener('keydown', function (e) {
      // Escape closes open command palette or bottom sheet
      if (e.key === 'Escape') {
        if (cmdOverlay && cmdOverlay.classList.contains('open')) {
          closeCommandPalette();
        } else if (sheetOverlay && sheetOverlay.classList.contains('open')) {
          closeBottomSheet();
        }
      }
      // Ctrl+K or Cmd+K
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (cmdOverlay && cmdOverlay.classList.contains('open')) {
          closeCommandPalette();
        } else {
          openCommandPalette();
        }
      }
      // Press '/' to search when focus is not inside an input/textarea
      if (e.key === '/' && !e.defaultPrevented && !cmdOverlay?.classList.contains('open')) {
        var activeTag = document.activeElement ? document.activeElement.tagName.toLowerCase() : '';
        if (activeTag !== 'input' && activeTag !== 'textarea' && activeTag !== 'select') {
          e.preventDefault();
          var localSearch = document.getElementById('cdss-search-input') || document.getElementById('lookup-search-input');
          if (localSearch) {
            localSearch.focus();
          } else {
            openCommandPalette();
          }
        }
      }
    });

    // Theme toggle delegate
    document.addEventListener('click', function (e) {
      var target = e.target;
      var btn = target && target.closest ? target.closest('#theme-toggle, .cdss-portal-theme-btn, .cdss-theme-toggle') : null;
      if (btn) {
        e.preventDefault();
        toggleTheme();
      }
    });

    // Storage listener across tabs
    window.addEventListener('storage', function (e) {
      if (THEME_KEYS.indexOf(e.key) !== -1 && (e.newValue === 'light' || e.newValue === 'dark')) {
        applyTheme(e.newValue, true);
      }
    });

    // Universal link theme decorator to ensure file:/// and cross-page navigation maintains theme
    document.addEventListener('click', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('a') : null;
      if (a && a.href) {
        var href = a.getAttribute('href');
        if (href && href.indexOf('.html') !== -1 && href.indexOf('javascript:') !== 0 && href.indexOf('#') !== 0) {
          var currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
          saveStoredTheme(currentTheme);
          var parts = href.split('#');
          var base = parts[0];
          var hash = parts.length > 1 ? '#' + parts[1] : '';
          var sep = base.indexOf('?') !== -1 ? '&' : '?';
          if (base.indexOf('theme=') !== -1) {
            base = base.replace(/theme=(dark|light)/g, 'theme=' + currentTheme);
          } else {
            base = base + sep + 'theme=' + currentTheme;
          }
          a.setAttribute('href', base + hash);
        }
      }
    }, true);
  });

  // Expose global controller
  window.CliniPortal = {
    theme: {
      get: getPreferredTheme,
      apply: applyTheme,
      toggle: toggleTheme
    },
    toast: showToast,
    openPalette: openCommandPalette,
    closePalette: closeCommandPalette,
    openSheet: openBottomSheet,
    closeSheet: closeBottomSheet,
    modules: MODULES
  };

  window.CliniPortalTheme = window.CliniPortal.theme;
})();
