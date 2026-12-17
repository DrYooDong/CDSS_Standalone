/**
 * CDSS Platform Suite — Master Hub Application
 * Bedside Clinical Command Launchpad (Minimalist, Fast, Icon-Centric)
 */
import { CDSS_MODULES, getCDSSModuleById, getCDSSModuleBySlug } from './cdss-registry';
import { CDSSModuleMeta } from './cdss-types';

export * from './cdss-types';
export * from './cdss-registry';

type ViewMode = 'grid' | 'tiles' | 'list';

interface BhytIndexCode {
  c: string;
  l: string;
  r?: string;
}

interface BhytIndexItem {
  id: string;
  kind: 'thuoc' | 'cls';
  name: string;
  category: string;
  riskLevel: string;
  rate: string;
  route: string;
  aliases: string[];
  legal: string[];
  rec: BhytIndexCode[];
  excl: BhytIndexCode[];
}

interface BhytSearchResult {
  query: string;
  isIcdQuery: boolean;
  icdCode: string;
  totalMatched: number;
  items: Array<{ item: BhytIndexItem; score: number; matchedRec: BhytIndexCode[]; matchedExcl: BhytIndexCode[] }>;
  reverse: {
    code: string;
    recommendedDrugs: Array<{ item: BhytIndexItem; matches: BhytIndexCode[] }>;
    recommendedCls: Array<{ item: BhytIndexItem; matches: BhytIndexCode[] }>;
    excludedItems: Array<{ item: BhytIndexItem; matches: BhytIndexCode[] }>;
    labels: string[];
  } | null;
}

interface BhytSharedIndexApi {
  stats: { totalItems: number; drugCount: number; clsCount: number; icdBindings: number };
  items: BhytIndexItem[];
  search: (query: string, limit?: number) => BhytSearchResult;
}

function getBhytIndex(): BhytSharedIndexApi | null {
  return (window as unknown as { CDSS_BHYT_INDEX?: BhytSharedIndexApi }).CDSS_BHYT_INDEX || null;
}

interface TriageItem {
  slug: string;
  label: string;
  trigger: string;
  icon: string;
  color: string;
}

const STAT_TRIAGE_ITEMS: TriageItem[] = [
  { slug: 'dengue', label: 'Dengue Sốc', trigger: 'Hct cao, cô đặc máu, sốc tụt HA', icon: 'fa-solid fa-droplet', color: '#e11d48' },
  { slug: 'infectosepsis', label: 'InfectoSepsis', trigger: 'Sepsis-3, Sốc NK, VKĐK MDR & 43 Kháng Sinh', icon: 'fa-solid fa-shield-virus', color: '#dc2626' },
  { slug: 'ecg', label: 'ECG STEMI', trigger: 'Đau ngực, STEMI định khu, QTc, Caliper', icon: 'fa-solid fa-heart-pulse', color: '#f43f5e' },
  { slug: 'abg', label: 'Khí Máu ABG', trigger: 'Toan kiềm, PaO2/PaCO2, Anion Gap', icon: 'fa-solid fa-lungs', color: '#0d9488' },
  { slug: 'csf', label: 'Dịch Não Tủy', trigger: 'Sốt, đau đầu, viêm màng não, SAH', icon: 'fa-solid fa-brain', color: '#9333ea' }
];

const PINNED_STORAGE_KEY = 'cdss_pinned_module_slugs';
const RECENT_STORAGE_KEY = 'cdss_recent_module_slugs';
const VIEW_MODE_STORAGE_KEY = 'cdss_preferred_view_mode';

function getPinnedSlugs(): string[] {
  try {
    const raw = localStorage.getItem(PINNED_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function setPinnedSlugs(slugs: string[]): void {
  try {
    localStorage.setItem(PINNED_STORAGE_KEY, JSON.stringify(slugs));
  } catch (e) { }
}

function getRecentSlugs(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function recordRecentSlug(slug: string): void {
  try {
    let recent = getRecentSlugs().filter(s => s !== slug);
    recent.unshift(slug);
    recent = recent.slice(0, 5);
    localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(recent));
  } catch (e) { }
}

function getStoredViewMode(): ViewMode {
  try {
    const mode = localStorage.getItem(VIEW_MODE_STORAGE_KEY) as ViewMode;
    return (mode === 'grid' || mode === 'tiles' || mode === 'list') ? mode : 'grid';
  } catch (e) {
    return 'grid';
  }
}

function setStoredViewMode(mode: ViewMode): void {
  try {
    localStorage.setItem(VIEW_MODE_STORAGE_KEY, mode);
  } catch (e) { }
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function initCDSSHub(containerId: string): void {
  const container = document.getElementById(containerId);
  if (!container) return;

  let activeCategory = 'all';
  let searchQuery = '';
  let viewMode: ViewMode = getStoredViewMode();
  let pinnedSlugs: string[] = getPinnedSlugs();
  let recentSlugs: string[] = getRecentSlugs();
  let infoModalSlug: string | null = null;
  let isCalculatorOpen = false;
  let isShortcutsOpen = false;
  let lastTriggerEl: HTMLElement | null = null;

  function syncNavbarStates() {
    const navCalc = document.getElementById('nav-calc-btn');
    if (navCalc) {
      navCalc.setAttribute('aria-pressed', String(isCalculatorOpen));
      navCalc.classList.toggle('is-active', isCalculatorOpen);
    }
    const navStat = document.getElementById('nav-stat-btn');
    const isStatActive = activeCategory === 'stat';
    if (navStat) {
      navStat.setAttribute('aria-pressed', String(isStatActive));
      navStat.classList.toggle('is-active-stat', isStatActive);
    }
    const navShortcuts = document.getElementById('nav-shortcuts-btn');
    if (navShortcuts) {
      navShortcuts.setAttribute('aria-pressed', String(isShortcutsOpen));
      navShortcuts.classList.toggle('is-active', isShortcutsOpen);
    }
  }

  function focusModalOnOpen(selector: string) {
    requestAnimationFrame(() => {
      const target = document.querySelector(selector) as HTMLElement | null;
      if (target) target.focus();
    });
  }

  function restoreLastFocus() {
    if (lastTriggerEl && document.contains(lastTriggerEl)) {
      lastTriggerEl.focus();
    }
    lastTriggerEl = null;
  }

  // Bedside Calculator State
  let calcTab: 'renal' | 'body' | 'map' | 'pf' = 'renal';
  let calcData = {
    age: 60,
    sex: 'male',
    weight: 65,
    height: 165,
    scr: 90, // umol/L
    sbp: 120,
    dbp: 80,
    pao2: 85,
    fio2: 21 // %
  };

  const categories = [
    { id: 'all', label: `Tất cả (${CDSS_MODULES.length})`, icon: 'fa-solid fa-shapes' },
    { id: 'stat', label: 'Cấp cứu STAT (5)', icon: 'fa-solid fa-bolt-lightning', isStat: true },
    { id: 'resus', label: 'Hồi sức', icon: 'fa-solid fa-truck-medical' },
    { id: 'cardio-resp', label: 'Tim - Hô hấp', icon: 'fa-solid fa-heart-pulse' },
    { id: 'pharma', label: 'Kháng sinh & Dược', icon: 'fa-solid fa-pills' },
    { id: 'internal', label: 'Nội khoa & Thần kinh', icon: 'fa-solid fa-hospital-user' },
    { id: 'insurance', label: 'BHYT & ICD-10', icon: 'fa-solid fa-file-shield' }
  ];

  function filterModules(modules: CDSSModuleMeta[]): CDSSModuleMeta[] {
    const q = searchQuery.toLowerCase().trim();
    return modules.filter(m => {
      let matchCat = false;
      if (activeCategory === 'all') {
        matchCat = true;
      } else if (activeCategory === 'stat') {
        matchCat = m.urgency === 'stat';
      } else if (activeCategory === 'resus') {
        matchCat = m.category === 'resuscitation';
      } else if (activeCategory === 'cardio-resp') {
        matchCat = m.category === 'cardiology' || m.category === 'respiratory';
      } else if (activeCategory === 'pharma') {
        matchCat = m.category === 'pharmacology' || m.slug === 'infectosepsis';
      } else if (activeCategory === 'internal') {
        matchCat = m.category === 'gastroenterology' || m.category === 'endocrinology' || m.category === 'neurology' || m.category === 'internal';
      } else {
        matchCat = m.category === activeCategory;
      }

      const matchSearch = !q ||
        m.title.toLowerCase().includes(q) ||
        (m.titleEn && m.titleEn.toLowerCase().includes(q)) ||
        (m.shortTitle && m.shortTitle.toLowerCase().includes(q)) ||
        (m.brandCode && m.brandCode.toLowerCase().includes(q)) ||
        (m.department && m.department.toLowerCase().includes(q)) ||
        (m.statTrigger && m.statTrigger.toLowerCase().includes(q)) ||
        (m.icd10 && m.icd10.some(code => code.toLowerCase().includes(q))) ||
        m.shortDesc.toLowerCase().includes(q) ||
        m.guidelineSource.toLowerCase().includes(q);

      return matchCat && matchSearch;
    });
  }

  // Calculator Formulas
  function calculateCrCl(): number {
    const age = Number(calcData.age) || 60;
    const wt = Number(calcData.weight) || 60;
    const scrMgDl = (Number(calcData.scr) || 90) / 88.4;
    if (scrMgDl <= 0) return 0;
    let crcl = ((140 - age) * wt) / (72 * scrMgDl);
    if (calcData.sex === 'female') crcl *= 0.85;
    return Math.round(crcl * 10) / 10;
  }

  function calculateCKDEPI(): number {
    const age = Number(calcData.age) || 60;
    const scrMgDl = (Number(calcData.scr) || 90) / 88.4;
    if (scrMgDl <= 0) return 0;

    const isFemale = calcData.sex === 'female';
    const kappa = isFemale ? 0.7 : 0.9;
    const alpha = isFemale ? -0.241 : -0.302;
    const minVal = Math.min(scrMgDl / kappa, 1);
    const maxVal = Math.max(scrMgDl / kappa, 1);

    let egfr = 142 * Math.pow(minVal, alpha) * Math.pow(maxVal, -1.200) * Math.pow(0.9938, age);
    if (isFemale) egfr *= 1.012;
    return Math.round(egfr * 10) / 10;
  }

  function calculateBMI(): { bmi: number; ibw: number; adjbw: number; cat: string } {
    const wt = Number(calcData.weight) || 60;
    const htCm = Number(calcData.height) || 165;
    const htM = htCm / 100;
    const bmi = htM > 0 ? Math.round((wt / (htM * htM)) * 10) / 10 : 0;

    const htInches = htCm / 2.54;
    const inchesOver5Ft = Math.max(0, htInches - 60);
    const baseIbw = calcData.sex === 'female' ? 45.5 : 50;
    const ibw = Math.round((baseIbw + 2.3 * inchesOver5Ft) * 10) / 10;

    let adjbw = wt;
    if (wt > 1.2 * ibw) {
      adjbw = Math.round((ibw + 0.4 * (wt - ibw)) * 10) / 10;
    }

    let cat = 'Bình thường';
    if (bmi < 18.5) cat = 'Thiếu cân';
    else if (bmi < 23) cat = 'Bình thường (Châu Á)';
    else if (bmi < 25) cat = 'Thừa cân (Châu Á)';
    else if (bmi < 30) cat = 'Béo phì độ I';
    else cat = 'Béo phì độ II+';

    return { bmi, ibw, adjbw, cat };
  }

  function calculateMAP(): { map: number; isHypotension: boolean } {
    const sbp = Number(calcData.sbp) || 120;
    const dbp = Number(calcData.dbp) || 80;
    const map = Math.round(((sbp + 2 * dbp) / 3) * 10) / 10;
    return { map, isHypotension: map < 65 };
  }

  function calculatePF(): { pf: number; ards: string; color: string } {
    const pao2 = Number(calcData.pao2) || 85;
    const fio2Percent = Number(calcData.fio2) || 21;
    const fio2 = fio2Percent / 100;
    const pf = fio2 > 0 ? Math.round(pao2 / fio2) : 0;

    let ards = 'Bình thường';
    let color = '#059669';
    if (pf < 100) {
      ards = 'ARDS Nặng (Berlin: P/F < 100)';
      color = '#dc2626';
    } else if (pf <= 200) {
      ards = 'ARDS Trung bình (Berlin: 100-200)';
      color = '#ea580c';
    } else if (pf <= 300) {
      ards = 'ARDS Nhẹ (Berlin: 200-300)';
      color = '#d97706';
    }
    return { pf, ards, color };
  }

  function renderBhytUnifiedResults(bhytRes: BhytSearchResult | null): string {
    if (!bhytRes) return '';
    const hasRev = bhytRes.isIcdQuery && bhytRes.reverse;
    const hasItems = bhytRes.items && bhytRes.items.length > 0;
    if (!hasRev && !hasItems) return '';

    if (hasRev && bhytRes.reverse) {
      const rev = bhytRes.reverse;
      const revUrl = `bhyt/index.html?q=${encodeURIComponent(rev.code)}&mode=icd`;
      return `
        <section class="cdss-bhyt-hub-panel" aria-label="Kết quả tra ngược mã ICD-10 từ kho dữ liệu BHYT">
          <div class="cdss-bhyt-hub-head">
            <div class="cdss-bhyt-hub-title-wrap">
              <span class="cdss-bhyt-hub-badge"><i class="fa-solid fa-file-shield" aria-hidden="true"></i> Kho Dữ Liệu BHYT · ICD-10</span>
              <h2 class="cdss-bhyt-hub-title">Tra ngược mã <code>${escapeHtml(rev.code)}</code></h2>
            </div>
            <a href="${revUrl}" class="cdss-bhyt-hub-open-all" data-slug="bhyt">
              <span>Mở đầy đủ trong BHYT</span>
              <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
            </a>
          </div>
          <div class="cdss-bhyt-rev-grid">
            <div class="cdss-bhyt-rev-col">
              <div class="cdss-bhyt-rev-col-head is-ok"><i class="fa-solid fa-capsules" aria-hidden="true"></i> Thuốc phù hợp (${rev.recommendedDrugs.length})</div>
              ${rev.recommendedDrugs.length > 0 ? `
                <div class="cdss-bhyt-rev-list">
                  ${rev.recommendedDrugs.slice(0, 6).map(d => `
                    <a href="bhyt/index.html?item=${encodeURIComponent(d.item.id)}" class="cdss-bhyt-rev-link" data-slug="bhyt">
                      <span class="cdss-bhyt-rev-name">${escapeHtml(d.item.name)}</span>
                      ${d.item.rate ? `<span class="cdss-bhyt-rate-pill">${escapeHtml(d.item.rate)}</span>` : ''}
                    </a>
                  `).join('')}
                </div>
              ` : '<div class="cdss-bhyt-rev-empty">Không có nhóm thuốc đặc thù khớp mã này.</div>'}
            </div>
            <div class="cdss-bhyt-rev-col">
              <div class="cdss-bhyt-rev-col-head is-cls"><i class="fa-solid fa-vial" aria-hidden="true"></i> CLS phù hợp (${rev.recommendedCls.length})</div>
              ${rev.recommendedCls.length > 0 ? `
                <div class="cdss-bhyt-rev-list">
                  ${rev.recommendedCls.slice(0, 6).map(c => `
                    <a href="bhyt/index.html?item=${encodeURIComponent(c.item.id)}" class="cdss-bhyt-rev-link" data-slug="bhyt">
                      <span class="cdss-bhyt-rev-name">${escapeHtml(c.item.name)}</span>
                      <span class="cdss-bhyt-cat-pill">${escapeHtml(c.item.category)}</span>
                    </a>
                  `).join('')}
                </div>
              ` : '<div class="cdss-bhyt-rev-empty">Không có nhóm CLS đặc thù khớp mã này.</div>'}
            </div>
            <div class="cdss-bhyt-rev-col">
              <div class="cdss-bhyt-rev-col-head is-danger"><i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i> Loại trừ / Nguy cơ xuất toán (${rev.excludedItems.length})</div>
              ${rev.excludedItems.length > 0 ? `
                <div class="cdss-bhyt-rev-list">
                  ${rev.excludedItems.slice(0, 6).map(ex => `
                    <a href="bhyt/index.html?item=${encodeURIComponent(ex.item.id)}" class="cdss-bhyt-rev-link is-danger" data-slug="bhyt">
                      <span class="cdss-bhyt-rev-name">${escapeHtml(ex.item.name)}</span>
                      ${ex.matches[0]?.r ? `<span class="cdss-bhyt-excl-reason">${escapeHtml(ex.matches[0].r)}</span>` : ''}
                    </a>
                  `).join('')}
                </div>
              ` : '<div class="cdss-bhyt-rev-empty">Chưa ghi nhận cảnh báo loại trừ cho mã này.</div>'}
            </div>
          </div>
        </section>
      `;
    }

    const searchUrl = `bhyt/index.html?q=${encodeURIComponent(bhytRes.query)}&mode=items`;
    return `
      <section class="cdss-bhyt-hub-panel" aria-label="Kết quả tìm kiếm từ kho dữ liệu BHYT và ICD-10">
        <div class="cdss-bhyt-hub-head">
          <div class="cdss-bhyt-hub-title-wrap">
            <span class="cdss-bhyt-hub-badge"><i class="fa-solid fa-file-shield" aria-hidden="true"></i> Kho Dữ Liệu BHYT &amp; ICD-10</span>
            <h2 class="cdss-bhyt-hub-title">Tìm thấy <strong>${bhytRes.totalMatched}</strong> nhóm Thuốc / CLS khớp "${escapeHtml(bhytRes.query)}"</h2>
          </div>
          <a href="${searchUrl}" class="cdss-bhyt-hub-open-all" data-slug="bhyt">
            <span>Xem tất cả trong BHYT</span>
            <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
          </a>
        </div>
        <div class="cdss-bhyt-items-grid">
          ${bhytRes.items.map(hit => {
            const it = hit.item;
            const recCodes = it.rec.slice(0, 5);
            const exclCodes = it.excl.slice(0, 3);
            return `
              <a href="bhyt/index.html?item=${encodeURIComponent(it.id)}" class="cdss-bhyt-item-card" data-slug="bhyt">
                <div class="cdss-bhyt-item-top">
                  <span class="cdss-bhyt-kind-pill ${it.kind === 'thuoc' ? 'is-drug' : 'is-cls'}">
                    <i class="${it.kind === 'thuoc' ? 'fa-solid fa-capsules' : 'fa-solid fa-vial'}" aria-hidden="true"></i>
                    ${it.kind === 'thuoc' ? 'Thuốc' : 'CLS'}
                  </span>
                  ${it.riskLevel === 'high' ? '<span class="cdss-bhyt-risk-pill">Nguy cơ cao</span>' : ''}
                  ${it.rate ? `<span class="cdss-bhyt-rate-pill">BHYT ${escapeHtml(it.rate)}</span>` : ''}
                </div>
                <div class="cdss-bhyt-item-name">${escapeHtml(it.name)}</div>
                <div class="cdss-bhyt-item-cat">${escapeHtml(it.category)}</div>
                <div class="cdss-bhyt-code-row">
                  ${recCodes.map(r => `<span class="cdss-bhyt-code-chip is-rec">${escapeHtml(r.c)}</span>`).join('')}
                  ${it.rec.length > 5 ? `<span class="cdss-bhyt-code-more">+${it.rec.length - 5}</span>` : ''}
                  ${exclCodes.map(e => `<span class="cdss-bhyt-code-chip is-excl">✕ ${escapeHtml(e.c)}</span>`).join('')}
                </div>
              </a>
            `;
          }).join('')}
        </div>
      </section>
    `;
  }

  function render() {
    const filtered = filterModules(CDSS_MODULES);
    const bhytApi = getBhytIndex();
    const bhytRes = searchQuery.trim().length >= 2 && bhytApi ? bhytApi.search(searchQuery, 8) : null;
    const bhytHitCount = bhytRes
      ? (bhytRes.isIcdQuery && bhytRes.reverse
          ? bhytRes.reverse.recommendedDrugs.length + bhytRes.reverse.recommendedCls.length + bhytRes.reverse.excludedItems.length
          : bhytRes.totalMatched)
      : 0;
    const pinnedModules = CDSS_MODULES.filter(m => pinnedSlugs.includes(m.slug));
    const recentModules = recentSlugs.map(s => CDSS_MODULES.find(m => m.slug === s)).filter(Boolean) as CDSSModuleMeta[];
    const modalModule = infoModalSlug ? CDSS_MODULES.find(m => m.slug === infoModalSlug) : null;
    const safeQuery = escapeHtml(searchQuery);

    syncNavbarStates();

    container.innerHTML = `
      <div class="cdss-hub-workspace">

        <!-- ================================================================
             0. COMPACT CLINICAL LAUNCHPAD HEADER
             ================================================================ -->
        <header class="cdss-launch-header">
          <div class="cdss-header-left">
            <div class="cdss-title-row">
              <h1 class="cdss-header-title">Hệ Thống Hỗ Trợ Quyết Định Lâm Sàng</h1>
            </div>
            <div class="cdss-header-meta">
              <span><strong>${CDSS_MODULES.length} chuyên khoa</strong></span>
              <span aria-hidden="true">·</span>
              <span><i class="fa-solid fa-shield-heart" aria-hidden="true"></i> Chuẩn Bộ Y Tế VN &amp; EBM Quốc Tế</span>
              <span aria-hidden="true">·</span>
              <span><i class="fa-solid fa-wifi" aria-hidden="true"></i> Hoạt động Offline</span>
            </div>
          </div>

          <div class="cdss-header-actions">
            <button type="button" id="hub-open-calc" class="cdss-icon-action-btn ${isCalculatorOpen ? 'active' : ''}" aria-pressed="${isCalculatorOpen}">
              <i class="fa-solid fa-calculator" aria-hidden="true"></i>
              <span class="cdss-action-label">Máy tính tại giường</span>
              <kbd class="cdss-btn-kbd" aria-hidden="true">Alt+C</kbd>
            </button>
            <button type="button" id="hub-open-palette" class="cdss-icon-action-btn cdss-icon-action-btn--primary">
              <i class="fa-solid fa-bolt" aria-hidden="true"></i>
              <span class="cdss-action-label">Chuyển nhanh</span>
              <kbd class="cdss-btn-kbd" aria-hidden="true">Ctrl+K</kbd>
            </button>
          </div>
        </header>

        <!-- ================================================================
             1. STAT RAPID EMERGENCY STRIP (1-Tap Immediate Jump)
             ================================================================ -->
        <section class="cdss-stat-rapid-strip" id="cdss-rapid-bar" aria-label="Lối tắt cấp cứu STAT">
          <div class="cdss-stat-strip-lead">
            <i class="fa-solid fa-bolt-lightning text-rose-500" aria-hidden="true"></i>
            <span>Cấp Cứu STAT</span>
          </div>
          <div class="cdss-stat-buttons-track">
            ${STAT_TRIAGE_ITEMS.map(item => `
              <a 
                href="${item.slug}/index.html" 
                class="cdss-stat-pill-btn" 
                data-slug="${item.slug}"
                title="${item.label}: ${item.trigger}"
              >
                <i class="${item.icon}" style="color: ${item.color};" aria-hidden="true"></i>
                <span class="cdss-stat-btn-title">${item.label}</span>
                <i class="fa-solid fa-arrow-right cdss-stat-arrow" aria-hidden="true"></i>
              </a>
            `).join('')}
          </div>
        </section>

        <!-- ================================================================
             2. SEARCH, CATEGORIES & VIEW SWITCHER
             ================================================================ -->
        <section class="cdss-control-deck" aria-label="Tìm kiếm và lọc công cụ CDSS">
          <!-- Search & View Mode Switcher Row -->
          <div class="cdss-search-row">
            <div class="cdss-search-wrap">
              <label for="cdss-search-input" class="cdss-sr-only">Tra cứu công cụ CDSS, thuốc, bệnh lý hoặc xét nghiệm</label>
              <i class="fa-solid fa-magnifying-glass cdss-search-icon" aria-hidden="true"></i>
              <input 
                id="cdss-search-input" 
                type="search" 
                class="cdss-search-input"
                placeholder="Tra cứu CDSS, tên thuốc, CLS, mã ICD-10 BHYT (VD: Statin, PCT, I50.9, M47)... (Nhấn /)" 
                value="${safeQuery}"
                autocomplete="off"
                spellcheck="false"
              />
              ${searchQuery ? `
                <button type="button" id="cdss-clear-search" class="cdss-search-clear" title="Xóa tìm kiếm" aria-label="Xóa từ khóa tìm kiếm">
                  <i class="fa-solid fa-xmark" aria-hidden="true"></i>
                </button>
              ` : `
                <span class="cdss-search-kbd" aria-hidden="true">/</span>
              `}
            </div>

            <!-- View Mode Switcher (Icon Buttons Only) -->
            <div class="cdss-view-switch-group" role="group" aria-label="Chế độ hiển thị danh sách">
              <button 
                type="button" 
                class="cdss-view-icon-btn ${viewMode === 'grid' ? 'active' : ''}" 
                data-mode="grid"
                title="Dạng Thẻ Gọn (Grid)"
                aria-label="Hiển thị dạng thẻ gọn"
                aria-pressed="${viewMode === 'grid'}"
              >
                <i class="fa-solid fa-table-cells-large" aria-hidden="true"></i>
              </button>
              <button 
                type="button" 
                class="cdss-view-icon-btn ${viewMode === 'tiles' ? 'active' : ''}" 
                data-mode="tiles"
                title="Dạng Ma Trận Biểu Tượng (Tiles)"
                aria-label="Hiển thị dạng ma trận biểu tượng"
                aria-pressed="${viewMode === 'tiles'}"
              >
                <i class="fa-solid fa-grip" aria-hidden="true"></i>
              </button>
              <button 
                type="button" 
                class="cdss-view-icon-btn ${viewMode === 'list' ? 'active' : ''}" 
                data-mode="list"
                title="Dạng Danh Sách Trực Đi Buồng (List)"
                aria-label="Hiển thị dạng danh sách trực đi buồng"
                aria-pressed="${viewMode === 'list'}"
              >
                <i class="fa-solid fa-list-ul" aria-hidden="true"></i>
              </button>
            </div>
          </div>

          <!-- Category Filter Buttons -->
          <div class="cdss-categories-bar" role="group" aria-label="Lọc theo chuyên khoa">
            ${categories.map(cat => {
      const isActive = activeCategory === cat.id;
      return `
                <button 
                  type="button" 
                  class="cdss-cat-btn ${isActive ? 'active' : ''} ${cat.isStat ? 'stat-cat' : ''}" 
                  data-cat="${cat.id}"
                  aria-pressed="${isActive}"
                >
                  <i class="${cat.icon}" aria-hidden="true"></i>
                  <span>${cat.label}</span>
                </button>
              `;
    }).join('')}
          </div>
        </section>

        <!-- ================================================================
             3. PINNED & RECENT QUICK ACCESS CHIPS
             ================================================================ -->
        ${(pinnedModules.length > 0 || recentModules.length > 0) ? `
          <div class="cdss-access-row">
            ${pinnedModules.length > 0 ? `
              <div class="cdss-chips-group">
                <span class="cdss-chips-label"><i class="fa-solid fa-star text-amber-500" aria-hidden="true"></i> Đã ghim:</span>
                <div class="cdss-chips-list">
                  ${pinnedModules.map(m => `
                    <div class="cdss-chip">
                      <a href="${m.standaloneUrl}" class="cdss-chip-link" data-slug="${m.slug}">
                        <i class="${m.icon}" aria-hidden="true"></i>
                        <span>${m.shortTitle || m.title}</span>
                      </a>
                      <button type="button" class="cdss-chip-unpin" data-unpin-slug="${m.slug}" title="Bỏ ghim ${m.shortTitle || m.title}" aria-label="Bỏ ghim ${m.shortTitle || m.title}">
                        <i class="fa-solid fa-xmark" aria-hidden="true"></i>
                      </button>
                    </div>
                  `).join('')}
                </div>
              </div>
            ` : ''}

            ${recentModules.length > 0 ? `
              <div class="cdss-chips-group">
                <span class="cdss-chips-label"><i class="fa-solid fa-clock-rotate-left" aria-hidden="true"></i> Mới mở:</span>
                <div class="cdss-chips-list">
                  ${recentModules.map(m => `
                    <a href="${m.standaloneUrl}" class="cdss-recent-chip" data-slug="${m.slug}" title="${m.title}">
                      <i class="${m.icon}" aria-hidden="true"></i>
                      <span>${m.shortTitle || m.title}</span>
                    </a>
                  `).join('')}
                </div>
              </div>
            ` : ''}
          </div>
        ` : ''}

        <!-- Active Results / Status Strip -->
        <div class="cdss-results-bar" aria-live="polite">
          <div class="cdss-results-text">
            <span>Hiển thị <strong>${filtered.length}</strong> / ${CDSS_MODULES.length} công cụ${bhytHitCount > 0 ? ` · <strong>${bhytHitCount}</strong> mục BHYT &amp; ICD-10` : ''}</span>
            ${activeCategory !== 'all' ? `
              <span class="cdss-active-tag">
                ${categories.find(c => c.id === activeCategory)?.label}
                <button type="button" data-reset="category" title="Bỏ lọc chuyên khoa" aria-label="Bỏ lọc chuyên khoa">
                  <i class="fa-solid fa-xmark" aria-hidden="true"></i>
                </button>
              </span>
            ` : ''}
            ${searchQuery ? `
              <span class="cdss-active-tag">
                "${safeQuery}"
                <button type="button" data-reset="search" title="Xóa tìm kiếm" aria-label="Xóa từ khóa tìm kiếm">
                  <i class="fa-solid fa-xmark" aria-hidden="true"></i>
                </button>
              </span>
            ` : ''}
          </div>

          ${(activeCategory !== 'all' || searchQuery) ? `
            <button type="button" id="cdss-reset-filters-btn" class="cdss-reset-btn">
              <i class="fa-solid fa-rotate-left" aria-hidden="true"></i> Đặt lại bộ lọc
            </button>
          ` : ''}
        </div>

        <!-- Empty State -->
        ${filtered.length === 0 && bhytHitCount === 0 ? `
          <div class="cdss-empty-box" role="status">
            <i class="fa-solid fa-magnifying-glass cdss-empty-icon" aria-hidden="true"></i>
            <h2 class="cdss-empty-title">Không tìm thấy công cụ hoặc dữ liệu phù hợp</h2>
            <p class="cdss-empty-desc">
              Không có công cụ CDSS hay dữ liệu BHYT/ICD-10 nào khớp với "<strong>${safeQuery}</strong>". Thử tìm với từ khóa khác như <em>Dengue, Sepsis, ABG, ECG, Vancomycin, Statin, Procalcitonin, I50.9, M47</em>.
            </p>
            <button type="button" id="cdss-empty-reset" class="cdss-empty-btn">
              <i class="fa-solid fa-arrows-rotate" aria-hidden="true"></i> Xem tất cả ${CDSS_MODULES.length} công cụ CDSS
            </button>
          </div>
        ` : ''}

        <!-- ================================================================
             4. VIEW MODES: CLEAN CARDS (NO LENGTHY TEXT), TILES MATRIX, COMPACT LIST
             ================================================================ -->

        <!-- VIEW MODE 1: CLEAN CARDS GRID (DEFAULT) -->
        ${viewMode === 'grid' && filtered.length > 0 ? `
          <div class="cdss-grid-clean">
            ${filtered.map(m => renderCleanCard(m)).join('')}
          </div>
        ` : ''}

        <!-- VIEW MODE 2: HIGH-DENSITY ICON TILES MATRIX -->
        ${viewMode === 'tiles' && filtered.length > 0 ? `
          <div class="cdss-tiles-matrix">
            ${filtered.map(m => renderCompactTile(m)).join('')}
          </div>
        ` : ''}

        <!-- VIEW MODE 3: BEDSIDE COMPACT LIST -->
        ${viewMode === 'list' && filtered.length > 0 ? `
          <div class="cdss-compact-list">
            ${filtered.map(m => renderCompactRow(m)).join('')}
          </div>
        ` : ''}

        <!-- UNIFIED BHYT & ICD-10 KNOWLEDGE SEARCH RESULTS -->
        ${renderBhytUnifiedResults(bhytRes)}

        <!-- Minimal Footnote -->
        <footer class="cdss-minimal-footnote">
          <div>
            <span>CDSS Platform Suite</span>
            <span aria-hidden="true">·</span>
            <span>Bộ Y Tế Việt Nam &amp; EBM Quốc Tế</span>
            <span aria-hidden="true">·</span>
            <span>100% Client-side Offline</span>
          </div>
        </footer>

      </div>

      <!-- ================================================================
           5. MODAL 1: BEDSIDE RAPID CALCULATOR (Alt+C)
           ================================================================ -->
      ${isCalculatorOpen ? `
        <div class="cdss-modal-overlay" id="cdss-calc-overlay">
          <div class="cdss-modal-container" role="dialog" aria-modal="true" aria-labelledby="calc-title">
            <div class="cdss-modal-header">
              <div class="cdss-modal-title-wrap">
                <div class="cdss-modal-icon-badge">
                  <i class="fa-solid fa-calculator"></i>
                </div>
                <div>
                  <h3 id="calc-title" class="cdss-modal-title">Máy Tính Lâm Sàng Cấp Tốc Tại Giường</h3>
                  <p class="cdss-modal-subtitle">Thanh thải thận, Thể trạng dinh dưỡng, Huyết động MAP và Trao đổi khí P/F</p>
                </div>
              </div>
              <button type="button" id="cdss-close-calc" class="cdss-modal-close-btn" title="Đóng (Esc)" aria-label="Đóng máy tính lâm sàng">
                <i class="fa-solid fa-xmark" aria-hidden="true"></i>
              </button>
            </div>

            <!-- Calculator Segmented Tabs -->
            <div class="cdss-calc-tabs" role="tablist" aria-label="Danh mục máy tính lâm sàng">
              <button type="button" role="tab" aria-selected="${calcTab === 'renal'}" class="cdss-calc-tab ${calcTab === 'renal' ? 'active' : ''}" data-calc-tab="renal">
                <i class="fa-solid fa-droplet" aria-hidden="true"></i>
                <span>Thanh Thải Thận (CrCl / eGFR)</span>
              </button>
              <button type="button" role="tab" aria-selected="${calcTab === 'body'}" class="cdss-calc-tab ${calcTab === 'body' ? 'active' : ''}" data-calc-tab="body">
                <i class="fa-solid fa-weight-scale" aria-hidden="true"></i>
                <span>Thể Trạng (BMI / IBW / AdjBW)</span>
              </button>
              <button type="button" role="tab" aria-selected="${calcTab === 'map'}" class="cdss-calc-tab ${calcTab === 'map' ? 'active' : ''}" data-calc-tab="map">
                <i class="fa-solid fa-heart-pulse" aria-hidden="true"></i>
                <span>Huyết Động (Huyết Áp MAP)</span>
              </button>
              <button type="button" role="tab" aria-selected="${calcTab === 'pf'}" class="cdss-calc-tab ${calcTab === 'pf' ? 'active' : ''}" data-calc-tab="pf">
                <i class="fa-solid fa-lungs" aria-hidden="true"></i>
                <span>Trao Đổi Khí (Tỷ số P/F)</span>
              </button>
            </div>

            <div class="cdss-modal-body" id="cdss-calc-modal-body">
              ${renderCalculatorContent()}
            </div>
          </div>
        </div>
      ` : ''}

      <!-- ================================================================
           6. MODAL 2: CLINICAL GUIDELINE & PROTOCOL QUICK SHEET
           ================================================================ -->
      ${modalModule ? `
        <div class="cdss-modal-overlay" id="cdss-info-overlay">
          <div class="cdss-modal-container" role="dialog" aria-modal="true" aria-labelledby="info-title">
            <div class="cdss-modal-header">
              <div class="cdss-modal-title-wrap">
                <div class="cdss-modal-icon-badge cdss-icon--${modalModule.category}" aria-hidden="true">
                  <i class="${modalModule.icon}"></i>
                </div>
                <div>
                  <h3 id="info-title" class="cdss-modal-title">${modalModule.title}</h3>
                  <div class="cdss-modal-sub-meta">
                    <span>${modalModule.department || modalModule.categoryName}</span>
                    <span aria-hidden="true">·</span>
                    <span>${modalModule.brandCode}</span>
                    ${modalModule.urgency === 'stat' ? '<span class="cdss-stat-tag"><i class="fa-solid fa-bolt-lightning" aria-hidden="true"></i> Cấp cứu STAT</span>' : ''}
                  </div>
                </div>
              </div>
              <button type="button" id="cdss-close-info" class="cdss-modal-close-btn" title="Đóng (Esc)" aria-label="Đóng cửa sổ thông tin">
                <i class="fa-solid fa-xmark" aria-hidden="true"></i>
              </button>
            </div>

            <div class="cdss-modal-body">
              <div class="cdss-info-section">
                <h4 class="cdss-info-head"><i class="fa-solid fa-file-medical"></i> Chỉ định &amp; Tình huống lâm sàng</h4>
                <p class="cdss-info-text">${modalModule.shortDesc}</p>
                ${modalModule.statTrigger ? `
                  <div class="cdss-info-alert">
                    <i class="fa-solid fa-triangle-exclamation text-amber-500"></i>
                    <span><strong>Tình huống kích hoạt:</strong> ${modalModule.statTrigger}</span>
                  </div>
                ` : ''}
              </div>

              <div class="cdss-info-section">
                <h4 class="cdss-info-head"><i class="fa-solid fa-book-medical" aria-hidden="true"></i> Căn cứ hướng dẫn y khoa (EBM)</h4>
                <p class="cdss-info-guide-text">${modalModule.guidelineSource}</p>
                ${modalModule.icd10 && modalModule.icd10.length > 0 ? `
                  <div class="cdss-info-icd-row">
                    <span class="cdss-info-icd-label">Phạm vi ICD-10:</span>
                    <span class="cdss-info-icd-codes">${modalModule.icd10.join(' · ')}</span>
                  </div>
                ` : ''}
              </div>

              ${modalModule.features && modalModule.features.length > 0 ? `
                <div class="cdss-info-section">
                  <h4 class="cdss-info-head"><i class="fa-solid fa-square-check" aria-hidden="true"></i> Tính năng &amp; Phác đồ tích hợp</h4>
                  <div class="cdss-info-features-grid">
                    ${modalModule.features.map(f => `
                      <div class="cdss-info-feat-item">
                        <i class="fa-solid fa-check text-teal-600" aria-hidden="true"></i>
                        <span>${f}</span>
                      </div>
                    `).join('')}
                  </div>
                </div>
              ` : ''}

              <p class="cdss-info-safety-note">
                <i class="fa-solid fa-circle-info" aria-hidden="true"></i>
                Công cụ hỗ trợ quyết định lâm sàng — bác sĩ điều trị luôn đối chiếu diễn tiến thực tế của người bệnh và phác đồ nội viện hiện hành.
              </p>

              <div class="cdss-info-actions">
                <a href="${modalModule.standaloneUrl}" class="cdss-info-launch-btn" data-slug="${modalModule.slug}">
                  <span>Mở Trực Tiếp Công Cụ Này</span>
                  <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
                </a>
              </div>
            </div>
          </div>
        </div>
      ` : ''}

      <!-- ================================================================
           7. MODAL 3: KEYBOARD SHORTCUTS
           ================================================================ -->
      ${isShortcutsOpen ? `
        <div class="cdss-modal-overlay" id="cdss-shortcuts-overlay">
          <div class="cdss-modal-container cdss-modal-sm" role="dialog" aria-modal="true" aria-labelledby="shortcuts-title">
            <div class="cdss-modal-header">
              <div class="cdss-modal-title-wrap">
                <div class="cdss-modal-icon-badge">
                  <i class="fa-solid fa-keyboard"></i>
                </div>
                <div>
                  <h3 id="shortcuts-title" class="cdss-modal-title">Phím Tắt Thao Tác Nhanh</h3>
                  <p class="cdss-modal-subtitle">Tối ưu tốc độ khám &amp; tra cứu tại giường bệnh</p>
                </div>
              </div>
              <button type="button" id="cdss-close-shortcuts" class="cdss-modal-close-btn" title="Đóng (Esc)" aria-label="Đóng bảng phím tắt">
                <i class="fa-solid fa-xmark" aria-hidden="true"></i>
              </button>
            </div>

            <div class="cdss-modal-body">
              <div class="cdss-shortcuts-list">
                <div class="cdss-shortcut-item">
                  <kbd>Ctrl</kbd> + <kbd>K</kbd>
                  <span>Mở bảng Chuyển nhanh &amp; Tra cứu toàn hệ thống</span>
                </div>
                <div class="cdss-shortcut-item">
                  <kbd>/</kbd>
                  <span>Tìm kiếm nhanh công cụ / chỉ định lâm sàng</span>
                </div>
                <div class="cdss-shortcut-item">
                  <kbd>Alt</kbd> + <kbd>C</kbd>
                  <span>Mở Máy tính lâm sàng cấp tốc (CrCl, eGFR, BMI, MAP, P/F)</span>
                </div>
                <div class="cdss-shortcut-item">
                  <kbd>Alt</kbd> + <kbd>S</kbd>
                  <span>Bật / Tắt lọc các công cụ Cấp Cứu STAT</span>
                </div>
                <div class="cdss-shortcut-item">
                  <kbd>?</kbd>
                  <span>Mở bảng hướng dẫn phím tắt này</span>
                </div>
                <div class="cdss-shortcut-item">
                  <kbd>Esc</kbd>
                  <span>Đóng tất cả cửa sổ bật lên / Xóa tìm kiếm</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      ` : ''}
    `;

    attachEvents();
  }

  // Render individual clean card (SCANNABLE, HIGH-CONTRAST, BEDSIDE-OPTIMIZED)
  function renderCleanCard(m: CDSSModuleMeta): string {
    const isPinned = pinnedSlugs.includes(m.slug);
    const isStat = m.urgency === 'stat';

    return `
      <article class="cdss-card-clean ${isStat ? 'is-stat-card' : ''}" data-slug="${m.slug}">
        <div class="cdss-card-body-main">
          <div class="cdss-card-clean-top">
            <!-- Icon Container -->
            <div class="cdss-icon-box cdss-icon--${m.category}" aria-hidden="true">
              <i class="${m.icon}"></i>
            </div>

            <!-- Title & Department -->
            <div class="cdss-card-title-col">
              <div class="cdss-card-dept-row">
                <span class="cdss-card-dept-label">${m.department || m.categoryName}</span>
                ${isStat ? `<span class="cdss-stat-micro-badge"><i class="fa-solid fa-bolt-lightning" aria-hidden="true"></i> STAT</span>` : ''}
              </div>
              <h2 class="cdss-card-clean-title">
                <a href="${m.standaloneUrl}" class="cdss-card-link-title" data-slug="${m.slug}">
                  ${m.shortTitle || m.title}
                </a>
              </h2>
            </div>
          </div>

          ${m.statTrigger ? `
            <p class="cdss-card-trigger" title="${escapeHtml(m.statTrigger)}">${m.statTrigger}</p>
          ` : ''}

          ${m.badge ? `
            <div class="cdss-card-meta-row">
              <span class="cdss-card-ebm-line"><i class="fa-solid fa-book-medical" aria-hidden="true"></i> ${m.badge}${m.icd10 && m.icd10.length > 0 ? ` · ${m.icd10[0]}` : ''}</span>
            </div>
          ` : ''}
        </div>

        <!-- Bottom Action Buttons Strip (Ergonomic touch targets >= 36px/44px) -->
        <div class="cdss-card-action-strip">
          <div class="cdss-action-left-icons">
            <!-- Pin Favorite Button -->
            <button 
              type="button" 
              class="cdss-tool-icon-btn ${isPinned ? 'is-pinned' : ''}" 
              data-pin-slug="${m.slug}" 
              title="${isPinned ? 'Bỏ ghim khỏi đầu trang' : 'Ghim công cụ yêu thích'}"
              aria-label="${isPinned ? `Bỏ ghim ${m.shortTitle || m.title}` : `Ghim ${m.shortTitle || m.title}`}"
              aria-pressed="${isPinned}"
            >
              <i class="${isPinned ? 'fa-solid' : 'fa-regular'} fa-star" aria-hidden="true"></i>
            </button>

            <!-- Quick Info / Guideline Modal Button -->
            <button 
              type="button" 
              class="cdss-tool-icon-btn cdss-info-trigger-btn" 
              data-info-slug="${m.slug}" 
              title="Xem nhanh chỉ định, hướng dẫn EBM &amp; phác đồ"
              aria-label="Xem thông tin lâm sàng ${m.shortTitle || m.title}"
            >
              <i class="fa-solid fa-circle-info" aria-hidden="true"></i>
            </button>
          </div>

          <!-- Primary Launch Button -->
          <a 
            href="${m.standaloneUrl}" 
            class="cdss-launch-btn-clean" 
            data-slug="${m.slug}"
            title="Mở công cụ ${m.shortTitle || m.title}"
          >
            <span>Mở công cụ</span>
            <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
          </a>
        </div>
      </article>
    `;
  }

  // Render Compact Tile (Ultra-dense Icon Tile View)
  function renderCompactTile(m: CDSSModuleMeta): string {
    const isPinned = pinnedSlugs.includes(m.slug);
    const isStat = m.urgency === 'stat';

    return `
      <div class="cdss-tile-item ${isStat ? 'is-stat-tile' : ''}" data-slug="${m.slug}">
        <div class="cdss-tile-header">
          <div class="cdss-icon-box-sm cdss-icon--${m.category}" aria-hidden="true">
            <i class="${m.icon}"></i>
          </div>
          <div class="cdss-tile-badges">
            ${isStat ? `<span class="cdss-tile-stat-label">STAT</span>` : ''}
            <button 
              type="button" 
              class="cdss-tile-pin ${isPinned ? 'is-pinned' : ''}" 
              data-pin-slug="${m.slug}"
              title="${isPinned ? 'Bỏ ghim' : 'Ghim'}"
              aria-label="${isPinned ? `Bỏ ghim ${m.shortTitle || m.title}` : `Ghim ${m.shortTitle || m.title}`}"
            >
              <i class="${isPinned ? 'fa-solid' : 'fa-regular'} fa-star" aria-hidden="true"></i>
            </button>
          </div>
        </div>

        <a href="${m.standaloneUrl}" class="cdss-tile-link" data-slug="${m.slug}">
          <h4 class="cdss-tile-title">${m.shortTitle || m.title}</h4>
          <span class="cdss-tile-sub">${m.department || m.categoryName}</span>
        </a>

        <div class="cdss-tile-footer">
          <button type="button" class="cdss-tile-info-btn" data-info-slug="${m.slug}" title="Thông tin hướng dẫn">
            <i class="fa-solid fa-circle-info"></i>
          </button>
          <a href="${m.standaloneUrl}" class="cdss-tile-go" data-slug="${m.slug}" title="Mở">
            <i class="fa-solid fa-arrow-right"></i>
          </a>
        </div>
      </div>
    `;
  }

  // Render Compact List Row (Bedside Rounds Table View)
  function renderCompactRow(m: CDSSModuleMeta): string {
    const isPinned = pinnedSlugs.includes(m.slug);
    const isStat = m.urgency === 'stat';

    return `
      <div class="cdss-row-item ${isStat ? 'is-stat-row' : ''}" data-slug="${m.slug}">
        <div class="cdss-row-left">
          <button 
            type="button" 
            class="cdss-tool-icon-btn ${isPinned ? 'is-pinned' : ''}" 
            data-pin-slug="${m.slug}" 
            title="${isPinned ? 'Bỏ ghim' : 'Ghim'}"
          >
            <i class="${isPinned ? 'fa-solid' : 'fa-regular'} fa-star"></i>
          </button>

          <div class="cdss-icon-box-xs cdss-icon--${m.category}">
            <i class="${m.icon}"></i>
          </div>

          <div class="cdss-row-title-wrap">
            <a href="${m.standaloneUrl}" class="cdss-row-link" data-slug="${m.slug}">
              ${m.shortTitle || m.title}
            </a>
            <span class="cdss-row-dept">${m.department || m.categoryName}</span>
          </div>
        </div>

        <div class="cdss-row-right">
          ${isStat ? `<span class="cdss-stat-micro-badge"><i class="fa-solid fa-bolt-lightning"></i> STAT</span>` : ''}

          <button 
            type="button" 
            class="cdss-tool-icon-btn cdss-info-trigger-btn" 
            data-info-slug="${m.slug}" 
            title="Xem thông tin"
          >
            <i class="fa-solid fa-circle-info"></i>
          </button>

          <a href="${m.standaloneUrl}" class="cdss-row-launch-btn" data-slug="${m.slug}">
            <span>Mở</span>
            <i class="fa-solid fa-arrow-right"></i>
          </a>
        </div>
      </div>
    `;
  }

  // Render Calculator Results Panel Inner HTML (Single Source of Truth)
  function renderCalculatorResultsInner(): string {
    if (calcTab === 'renal') {
      const crcl = calculateCrCl();
      const egfr = calculateCKDEPI();
      const kdigoStage =
        egfr >= 90 ? 'G1 (Bình thường / Cao)' :
        egfr >= 60 ? 'G2 (Giảm nhẹ)' :
        egfr >= 45 ? 'G3a (Giảm nhẹ – trung bình)' :
        egfr >= 30 ? 'G3b (Giảm trung bình – nặng)' :
        egfr >= 15 ? 'G4 (Giảm nặng — cần chỉnh liều chặt)' :
        'G5 (Suy thận giai đoạn cuối)';
      return `
        <h5 class="cdss-calc-res-title">Kết Quả Chức Năng Thận</h5>
        <div class="cdss-calc-metrics">
          <div class="cdss-metric-box">
            <span class="cdss-metric-label">Cockcroft-Gault (CrCl)</span>
            <span class="cdss-metric-val ${crcl < 30 ? 'text-red-500' : crcl < 60 ? 'text-amber-500' : 'text-teal-600'}">
              ${crcl} <small>mL/phút</small>
            </span>
            <span class="cdss-metric-sub">${crcl < 50 ? 'Cần hiệu chỉnh liều kháng sinh &amp; Vancomycin theo CrCl' : 'Dùng làm căn cứ tính liều kháng sinh &amp; Vancomycin'}</span>
          </div>

          <div class="cdss-metric-box">
            <span class="cdss-metric-label">CKD-EPI 2021 (eGFR)</span>
            <span class="cdss-metric-val ${egfr < 30 ? 'text-red-500' : egfr < 60 ? 'text-amber-500' : 'text-teal-600'}">
              ${egfr} <small>mL/phút/1.73m²</small>
            </span>
            <span class="cdss-metric-sub">Phân tầng KDIGO: <strong>${kdigoStage}</strong></span>
          </div>
        </div>

        <div class="cdss-calc-nav-hint">
          <i class="fa-solid fa-arrow-right text-teal-600" aria-hidden="true"></i>
          <a href="infectosepsis/index.html?stage=3" class="cdss-calc-link">Chuyển sang InfectoSepsis — Tính Liều 43 Kháng Sinh</a>
        </div>
      `;
    }

    if (calcTab === 'body') {
      const { bmi, ibw, adjbw, cat } = calculateBMI();
      return `
        <h5 class="cdss-calc-res-title">Chỉ Số Nhân Trắc &amp; Liều Dùng</h5>
        <div class="cdss-calc-metrics">
          <div class="cdss-metric-box">
            <span class="cdss-metric-label">BMI Thể Trạng: <strong>${cat}</strong></span>
            <span class="cdss-metric-val ${bmi >= 30 ? 'text-red-500' : bmi >= 25 ? 'text-amber-500' : 'text-teal-600'}">
              ${bmi} <small>kg/m²</small>
            </span>
          </div>

          <div class="cdss-metric-box">
            <span class="cdss-metric-label">Cân Nặng Lý Tưởng (IBW Devine)</span>
            <span class="cdss-metric-val">${ibw} <small>kg</small></span>
          </div>

          <div class="cdss-metric-box">
            <span class="cdss-metric-label">Cân Nặng Hiệu Chỉnh (AdjBW 40%)</span>
            <span class="cdss-metric-val">${adjbw} <small>kg</small></span>
            <span class="cdss-metric-sub">Sử dụng khi bệnh nhân béo phì (TBW &gt; 120% IBW)</span>
          </div>
        </div>
      `;
    }

    if (calcTab === 'map') {
      const { map, isHypotension } = calculateMAP();
      return `
        <h5 class="cdss-calc-res-title">Huyết Áp Động Mạch Trung Bình (MAP)</h5>
        <div class="cdss-calc-metrics">
          <div class="cdss-metric-box">
            <span class="cdss-metric-label">Công thức: MAP = [SBP + (2 × DBP)] / 3</span>
            <span class="cdss-metric-val ${isHypotension ? 'text-red-500' : 'text-teal-600'}">
              ${map} <small>mmHg</small>
            </span>
            ${isHypotension ? `
              <div class="cdss-alert-strip-red" role="alert">
                <i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i>
                <span><strong>CẢNH BÁO TỤT HUYẾT ÁP (MAP &lt; 65 mmHg):</strong> Nguy cơ giảm tưới máu tạng, kích hoạt hồi sức dịch Sepsis / Vận mạch!</span>
              </div>
            ` : `
              <span class="cdss-metric-sub cdss-metric-ok"><i class="fa-solid fa-circle-check" aria-hidden="true"></i> Đạt đích tưới máu mô tối thiểu (MAP ≥ 65 mmHg)</span>
            `}
          </div>
        </div>

        <div class="cdss-calc-nav-hint">
          <i class="fa-solid fa-arrow-right text-teal-600" aria-hidden="true"></i>
          <a href="infectosepsis/index.html?stage=1" class="cdss-calc-link">Chuyển sang InfectoSepsis — Sàng Lọc Sepsis &amp; Sốc Nhiễm Khuẩn</a>
        </div>
      `;
    }

    const { pf, ards, color } = calculatePF();
    return `
      <h5 class="cdss-calc-res-title">Chỉ Số Oxy Hóa Máu (Horowitz P/F Ratio)</h5>
      <div class="cdss-calc-metrics">
        <div class="cdss-metric-box">
          <span class="cdss-metric-label">Tỷ Số PaO2 / FiO2</span>
          <span class="cdss-metric-val" style="color: ${color};">
            ${pf} <small>mmHg</small>
          </span>
          <div class="cdss-metric-sub" style="font-weight: 700; color: ${color};">
            ${ards}
          </div>
        </div>
      </div>

      <div class="cdss-calc-nav-hint">
        <i class="fa-solid fa-arrow-right text-teal-600" aria-hidden="true"></i>
        <a href="abg/index.html" class="cdss-calc-link">Phân tích chuyên sâu tại Khí Máu Động Mạch ABG Pro</a>
      </div>
    `;
  }

  // Render Calculator Tab Content
  function renderCalculatorContent(): string {
    if (calcTab === 'renal') {
      return `
        <div class="cdss-calc-grid">
          <div class="cdss-calc-inputs">
            <div class="cdss-calc-form-group">
              <label for="calc-age">Tuổi (năm):</label>
              <input type="number" inputmode="numeric" id="calc-age" class="cdss-calc-input" value="${calcData.age}" min="1" max="120" />
            </div>
            <div class="cdss-calc-form-group">
              <span class="cdss-calc-group-label" id="calc-sex-label">Giới tính:</span>
              <div class="cdss-calc-radio-group" role="radiogroup" aria-labelledby="calc-sex-label">
                <label class="cdss-calc-radio-pill ${calcData.sex === 'male' ? 'checked' : ''}"><input type="radio" name="calc-sex" value="male" ${calcData.sex === 'male' ? 'checked' : ''} /> <span>Nam</span></label>
                <label class="cdss-calc-radio-pill ${calcData.sex === 'female' ? 'checked' : ''}"><input type="radio" name="calc-sex" value="female" ${calcData.sex === 'female' ? 'checked' : ''} /> <span>Nữ</span></label>
              </div>
            </div>
            <div class="cdss-calc-form-group">
              <label for="calc-weight">Cân nặng (kg):</label>
              <input type="number" inputmode="decimal" id="calc-weight" class="cdss-calc-input" value="${calcData.weight}" min="10" max="300" />
            </div>
            <div class="cdss-calc-form-group">
              <label for="calc-scr">Serum Creatinine (µmol/L):</label>
              <input type="number" inputmode="decimal" id="calc-scr" class="cdss-calc-input" value="${calcData.scr}" min="10" max="2000" />
            </div>
          </div>

          <div class="cdss-calc-results-card" id="calc-results-panel" aria-live="polite">
            ${renderCalculatorResultsInner()}
          </div>
        </div>
      `;
    }

    if (calcTab === 'body') {
      return `
        <div class="cdss-calc-grid">
          <div class="cdss-calc-inputs">
            <div class="cdss-calc-form-group">
              <label for="calc-height">Chiều cao (cm):</label>
              <input type="number" inputmode="decimal" id="calc-height" class="cdss-calc-input" value="${calcData.height}" min="50" max="250" />
            </div>
            <div class="cdss-calc-form-group">
              <label for="calc-weight-body">Cân nặng thực tế (kg):</label>
              <input type="number" inputmode="decimal" id="calc-weight-body" class="cdss-calc-input" value="${calcData.weight}" min="10" max="300" />
            </div>
            <div class="cdss-calc-form-group">
              <span class="cdss-calc-group-label" id="calc-sex-body-label">Giới tính:</span>
              <div class="cdss-calc-radio-group" role="radiogroup" aria-labelledby="calc-sex-body-label">
                <label class="cdss-calc-radio-pill ${calcData.sex === 'male' ? 'checked' : ''}"><input type="radio" name="calc-sex-body" value="male" ${calcData.sex === 'male' ? 'checked' : ''} /> <span>Nam</span></label>
                <label class="cdss-calc-radio-pill ${calcData.sex === 'female' ? 'checked' : ''}"><input type="radio" name="calc-sex-body" value="female" ${calcData.sex === 'female' ? 'checked' : ''} /> <span>Nữ</span></label>
              </div>
            </div>
          </div>

          <div class="cdss-calc-results-card" id="calc-results-panel" aria-live="polite">
            ${renderCalculatorResultsInner()}
          </div>
        </div>
      `;
    }

    if (calcTab === 'map') {
      return `
        <div class="cdss-calc-grid">
          <div class="cdss-calc-inputs">
            <div class="cdss-calc-form-group">
              <label for="calc-sbp">Huyết áp tâm thu (SBP mmHg):</label>
              <input type="number" inputmode="numeric" id="calc-sbp" class="cdss-calc-input" value="${calcData.sbp}" min="40" max="300" />
            </div>
            <div class="cdss-calc-form-group">
              <label for="calc-dbp">Huyết áp tâm trương (DBP mmHg):</label>
              <input type="number" inputmode="numeric" id="calc-dbp" class="cdss-calc-input" value="${calcData.dbp}" min="20" max="200" />
            </div>
          </div>

          <div class="cdss-calc-results-card" id="calc-results-panel" aria-live="polite">
            ${renderCalculatorResultsInner()}
          </div>
        </div>
      `;
    }

    return `
      <div class="cdss-calc-grid">
        <div class="cdss-calc-inputs">
          <div class="cdss-calc-form-group">
            <label for="calc-pao2">PaO2 (mmHg - từ khí máu động mạch):</label>
            <input type="number" inputmode="decimal" id="calc-pao2" class="cdss-calc-input" value="${calcData.pao2}" min="20" max="600" />
          </div>
          <div class="cdss-calc-form-group">
            <label for="calc-fio2">FiO2 (% - nồng độ oxy hít vào):</label>
            <input type="number" inputmode="numeric" id="calc-fio2" class="cdss-calc-input" value="${calcData.fio2}" min="21" max="100" />
            <span class="cdss-input-subtext">Khí phòng: 21%, Canula 1-6L: 24-44%, Mask: 40-100%</span>
          </div>
        </div>

        <div class="cdss-calc-results-card" id="calc-results-panel" aria-live="polite">
          ${renderCalculatorResultsInner()}
        </div>
      </div>
    `;
  }

  function updateCalculatorView() {
    const modalBody = document.getElementById('cdss-calc-modal-body');
    if (!modalBody) return;

    // Re-render tab buttons active state
    const calcTabBtns = container.querySelectorAll('.cdss-calc-tab');
    calcTabBtns.forEach(btn => {
      const t = btn.getAttribute('data-calc-tab');
      const isSelected = t === calcTab;
      btn.classList.toggle('active', isSelected);
      btn.setAttribute('aria-selected', String(isSelected));
    });

    modalBody.innerHTML = renderCalculatorContent();
    bindCalculatorInputs();
  }

  type NumericCalcKey = 'age' | 'weight' | 'height' | 'scr' | 'sbp' | 'dbp' | 'pao2' | 'fio2';
  function bindCalculatorInputs() {
    const bindLive = (id: string, key: NumericCalcKey) => {
      const el = document.getElementById(id) as HTMLInputElement;
      if (el) {
        el.addEventListener('input', () => {
          calcData[key] = Number(el.value);
          // Update only results panel for zero-flicker typing
          const panel = document.getElementById('calc-results-panel');
          if (panel) {
            panel.innerHTML = renderCalculatorResultsInner();
          }
        });
      }
    };

    bindLive('calc-age', 'age');
    bindLive('calc-weight', 'weight');
    bindLive('calc-weight-body', 'weight');
    bindLive('calc-height', 'height');
    bindLive('calc-scr', 'scr');
    bindLive('calc-sbp', 'sbp');
    bindLive('calc-dbp', 'dbp');
    bindLive('calc-pao2', 'pao2');
    bindLive('calc-fio2', 'fio2');

    const sexRadios = container.querySelectorAll('input[name="calc-sex"], input[name="calc-sex-body"]');
    sexRadios.forEach(radio => {
      radio.addEventListener('change', (e) => {
        calcData.sex = (e.target as HTMLInputElement).value;
        updateCalculatorView();
      });
    });
  }

  function attachEvents() {
    // 0. Header Quick Actions
    const hubCalcBtn = document.getElementById('hub-open-calc');
    if (hubCalcBtn) {
      hubCalcBtn.addEventListener('click', () => {
        lastTriggerEl = hubCalcBtn;
        isCalculatorOpen = !isCalculatorOpen;
        render();
        if (isCalculatorOpen) focusModalOnOpen('#cdss-close-calc');
      });
    }

    const hubPaletteBtn = document.getElementById('hub-open-palette');
    if (hubPaletteBtn) {
      hubPaletteBtn.addEventListener('click', () => {
        if ((window as any).CliniPortal && typeof (window as any).CliniPortal.openPalette === 'function') {
          (window as any).CliniPortal.openPalette();
        }
      });
    }

    // 1. Search Input
    const searchInput = document.getElementById('cdss-search-input') as HTMLInputElement;
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        const target = e.target as HTMLInputElement;
        searchQuery = target.value;
        const cursor = target.selectionStart;
        render();
        const updated = document.getElementById('cdss-search-input') as HTMLInputElement;
        if (updated) {
          updated.focus();
          if (cursor !== null) updated.setSelectionRange(cursor, cursor);
        }
      });
    }

    // 2. Clear Search Button
    const clearBtn = document.getElementById('cdss-clear-search');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        searchQuery = '';
        render();
      });
    }

    // 3. Category Buttons
    const catBtns = container.querySelectorAll('.cdss-cat-btn');
    catBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const cat = btn.getAttribute('data-cat') || 'all';
        activeCategory = cat;
        render();
      });
    });

    // 4. View Mode Switcher
    const viewBtns = container.querySelectorAll('.cdss-view-icon-btn');
    viewBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-mode') as ViewMode;
        if (mode && mode !== viewMode) {
          viewMode = mode;
          setStoredViewMode(mode);
          render();
        }
      });
    });

    // 5. Calculator Modal Close
    const closeCalcBtn = document.getElementById('cdss-close-calc');
    if (closeCalcBtn) {
      closeCalcBtn.addEventListener('click', () => {
        isCalculatorOpen = false;
        render();
        restoreLastFocus();
      });
    }

    const calcOverlay = document.getElementById('cdss-calc-overlay');
    if (calcOverlay) {
      calcOverlay.addEventListener('click', (e) => {
        if (e.target === calcOverlay) {
          isCalculatorOpen = false;
          render();
          restoreLastFocus();
        }
      });
    }

    // 6. Calculator Tab Switchers & Form Inputs
    const calcTabBtns = container.querySelectorAll('.cdss-calc-tab');
    calcTabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const t = btn.getAttribute('data-calc-tab') as 'renal' | 'body' | 'map' | 'pf';
        if (t) {
          calcTab = t;
          updateCalculatorView();
        }
      });
    });

    bindCalculatorInputs();

    // 7. Shortcuts Modal Close
    const closeShortcutsBtn = document.getElementById('cdss-close-shortcuts');
    if (closeShortcutsBtn) {
      closeShortcutsBtn.addEventListener('click', () => {
        isShortcutsOpen = false;
        render();
        restoreLastFocus();
      });
    }

    const shortcutsOverlay = document.getElementById('cdss-shortcuts-overlay');
    if (shortcutsOverlay) {
      shortcutsOverlay.addEventListener('click', (e) => {
        if (e.target === shortcutsOverlay) {
          isShortcutsOpen = false;
          render();
          restoreLastFocus();
        }
      });
    }

    // 8. Info / Guideline Modal Triggers
    const infoBtns = container.querySelectorAll('.cdss-info-trigger-btn, .cdss-tile-info-btn, [data-info-slug]');
    infoBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        e.preventDefault();
        const slug = btn.getAttribute('data-info-slug');
        if (slug) {
          lastTriggerEl = btn as HTMLElement;
          infoModalSlug = slug;
          render();
          focusModalOnOpen('#cdss-close-info');
        }
      });
    });

    const closeInfoBtn = document.getElementById('cdss-close-info');
    if (closeInfoBtn) {
      closeInfoBtn.addEventListener('click', () => {
        infoModalSlug = null;
        render();
        restoreLastFocus();
      });
    }

    const infoOverlay = document.getElementById('cdss-info-overlay');
    if (infoOverlay) {
      infoOverlay.addEventListener('click', (e) => {
        if (e.target === infoOverlay) {
          infoModalSlug = null;
          render();
          restoreLastFocus();
        }
      });
    }

    // 9. Star Pin Buttons
    const pinBtns = container.querySelectorAll('[data-pin-slug]');
    pinBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        e.preventDefault();
        const slug = btn.getAttribute('data-pin-slug');
        if (!slug) return;

        if (pinnedSlugs.includes(slug)) {
          pinnedSlugs = pinnedSlugs.filter(s => s !== slug);
        } else {
          pinnedSlugs = [...pinnedSlugs, slug];
        }
        setPinnedSlugs(pinnedSlugs);
        render();
      });
    });

    // 10. Unpin from Chip
    const unpinBtns = container.querySelectorAll('[data-unpin-slug]');
    unpinBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const slug = btn.getAttribute('data-unpin-slug');
        if (slug) {
          pinnedSlugs = pinnedSlugs.filter(s => s !== slug);
          setPinnedSlugs(pinnedSlugs);
          render();
        }
      });
    });

    // 11. Record Recent on link click
    const toolLinks = container.querySelectorAll('a[data-slug]');
    toolLinks.forEach(link => {
      link.addEventListener('click', () => {
        const slug = link.getAttribute('data-slug');
        if (slug) {
          recordRecentSlug(slug);
        }
      });
    });

    // 12. Reset filters
    const resetTagBtns = container.querySelectorAll('[data-reset]');
    resetTagBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-reset');
        if (target === 'category') activeCategory = 'all';
        if (target === 'search') searchQuery = '';
        render();
      });
    });

    const resetFiltersBtn = document.getElementById('cdss-reset-filters-btn');
    if (resetFiltersBtn) {
      resetFiltersBtn.addEventListener('click', () => {
        activeCategory = 'all';
        searchQuery = '';
        render();
      });
    }

    const emptyResetBtn = document.getElementById('cdss-empty-reset');
    if (emptyResetBtn) {
      emptyResetBtn.addEventListener('click', () => {
        activeCategory = 'all';
        searchQuery = '';
        render();
      });
    }

    // 13. Whole Card Click (except buttons/links)
    const cards = container.querySelectorAll('.cdss-card-clean');
    cards.forEach(card => {
      card.addEventListener('click', (e) => {
        const target = e.target as HTMLElement;
        if (target.closest('button') || target.closest('a')) return;
        const slug = card.getAttribute('data-slug');
        const meta = CDSS_MODULES.find(m => m.slug === slug);
        if (meta && meta.standaloneUrl) {
          recordRecentSlug(meta.slug);
          window.location.href = meta.standaloneUrl;
        }
      });
    });
  }

  // Bind Navbar Elements (ONLY ONCE outside render)
  const navCalcBtn = document.getElementById('nav-calc-btn');
  if (navCalcBtn) {
    navCalcBtn.addEventListener('click', (e) => {
      e.preventDefault();
      lastTriggerEl = navCalcBtn;
      isCalculatorOpen = !isCalculatorOpen;
      render();
      if (isCalculatorOpen) focusModalOnOpen('#cdss-close-calc');
      else restoreLastFocus();
    });
  }

  const navStatBtn = document.getElementById('nav-stat-btn');
  if (navStatBtn) {
    navStatBtn.addEventListener('click', (e) => {
      e.preventDefault();
      activeCategory = activeCategory === 'stat' ? 'all' : 'stat';
      render();
    });
  }

  const navShortcutsBtn = document.getElementById('nav-shortcuts-btn');
  if (navShortcutsBtn) {
    navShortcutsBtn.addEventListener('click', (e) => {
      e.preventDefault();
      lastTriggerEl = navShortcutsBtn;
      isShortcutsOpen = true;
      render();
      focusModalOnOpen('#cdss-close-shortcuts');
    });
  }

  // Global Keyboard Shortcuts (bound once)
  document.addEventListener('keydown', (e) => {
    // 1. / key: Search focus
    if (e.key === '/' &&
      document.activeElement?.tagName !== 'INPUT' &&
      document.activeElement?.tagName !== 'TEXTAREA') {
      e.preventDefault();
      const input = document.getElementById('cdss-search-input') as HTMLInputElement;
      if (input) {
        input.focus();
        input.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }

    // 2. Alt+C: Toggle Bedside Calculator
    if (e.altKey && e.key.toLowerCase() === 'c') {
      e.preventDefault();
      lastTriggerEl = document.activeElement as HTMLElement | null;
      isCalculatorOpen = !isCalculatorOpen;
      render();
      if (isCalculatorOpen) focusModalOnOpen('#cdss-close-calc');
      else restoreLastFocus();
    }

    // 3. Alt+S: Toggle STAT
    if (e.altKey && e.key.toLowerCase() === 's') {
      e.preventDefault();
      activeCategory = activeCategory === 'stat' ? 'all' : 'stat';
      render();
    }

    // 4. ?: Shortcuts help
    if (e.key === '?' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
      e.preventDefault();
      lastTriggerEl = document.activeElement as HTMLElement | null;
      isShortcutsOpen = true;
      render();
      focusModalOnOpen('#cdss-close-shortcuts');
    }

    // 5. Esc: Close modals or search
    if (e.key === 'Escape') {
      if (isCalculatorOpen || isShortcutsOpen || infoModalSlug) {
        isCalculatorOpen = false;
        isShortcutsOpen = false;
        infoModalSlug = null;
        render();
        restoreLastFocus();
      } else if (searchQuery) {
        searchQuery = '';
        render();
      }
    }
  });

  window.addEventListener('cdss-bhyt-index-ready', () => {
    if (searchQuery.trim().length >= 2) {
      render();
    }
  });

  // Initial render
  render();
}

// Auto-initialize when window loads or DOM is ready
if (typeof window !== 'undefined') {
  (window as any).initCDSSHub = initCDSSHub;
  (window as any).CDSS_MODULES = CDSS_MODULES;
  (window as any).getCDSSModuleById = getCDSSModuleById;
  (window as any).getCDSSModuleBySlug = getCDSSModuleBySlug;

  const runInit = () => {
    if (document.getElementById('cdss-hub-app')) {
      initCDSSHub('cdss-hub-app');
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', runInit);
  } else {
    runInit();
  }
}
