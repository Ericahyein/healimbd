// Generic Debounce Utility (Used for auto-save and input handlers)
function debounce(fn, delay = 300) {
  let timer = null;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => {
      fn.apply(this, args);
    }, delay);
  };
}

// Author demographic formatter with legacy nickname fallback
function formatAuthorInfo(item) {
  if (!item) return '익명';
  if (item.region && item.ageText && item.gender) {
    const genderText = (item.gender === 'male' || item.gender === '남') ? '남' : ((item.gender === 'female' || item.gender === '여') ? '여' : item.gender);
    return `${item.region} · ${item.ageText} · ${genderText}`;
  }
  if (item.nickname) {
    return item.nickname;
  }
  return '익명';
}
// Healim Bundang Clinic - Interactions & UI Script
document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initTreatmentMenu();
  initInquiryModal();
  initSelfCheck();
  initFAQ();
  initScrollEffects();
  initSmoothScroll();
  initPhotoCarousels();
  initReviewTabs();
  initNaverReviewsBoard();
  initAuth();
  initAdminCaseWriter();
  initAdminColumnBoard();
  initOnlineInquiry();
  initReviewDetailPage();
});

// Hover disclosure on desktop; ArrowDown opens the linked list for keyboard users.
function initTreatmentMenu() {
  const root = document.getElementById('nav-treatment');
  if (!root) return;
  const trigger = root.querySelector('.treatment-menu-toggle');
  const panel = document.getElementById('treatment-dropdown');
  const setOpen = open => {
    panel.hidden = !open;
    trigger.setAttribute('aria-expanded', String(open));
  };
  root.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') setOpen(true); });
  root.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse' && !root.contains(document.activeElement)) setOpen(false);
  });
  trigger.addEventListener('click', event => {
    // First touch opens the list; a second touch follows the guide link.
    if (event.pointerType === 'touch' && trigger.getAttribute('aria-expanded') !== 'true') {
      event.preventDefault();
      setOpen(true);
    }
  });
  root.addEventListener('focusout', event => { if (!root.contains(event.relatedTarget)) setOpen(false); });
  root.addEventListener('keydown', event => {
    if (event.key === 'Escape') { setOpen(false); trigger.focus(); }
    if (event.key === 'ArrowDown' && !panel.contains(event.target)) {
      event.preventDefault(); setOpen(true); panel.querySelector('a').focus();
    }
  });
  document.addEventListener('pointerdown', event => { if (!root.contains(event.target)) setOpen(false); });
  window.matchMedia('(max-width: 1024px)').addEventListener('change', () => setOpen(false));
}

function initReviewDetailPage() {
  const pageRoot = document.getElementById('review-detail-page-root');
  if (!pageRoot) return;
  const params = new URLSearchParams(window.location.search);
  const reviewId = (params.get('id') || '').trim();
  if (!reviewId || !/^(tr_\d+_[a-zA-Z0-9_-]+|legacy_custom-\d+)$/.test(reviewId)) {
    const loadingState = document.getElementById('review-detail-loading');
    if (loadingState) loadingState.innerHTML = '<i class="ph-bold ph-warning-circle"></i><strong>올바른 치료후기 주소가 아닙니다.</strong><a href="/reviews/" class="btn btn-outline-sm">목록으로 돌아가기</a>';
    return;
  }
  openCustomCaseReader(reviewId);
}

// 1. Mobile Menu Drawer
function initMobileMenu() {
  const toggleBtn = document.getElementById('mobile-menu-toggle');
  const closeBtn = document.getElementById('drawer-close');
  const drawer = document.getElementById('mobile-drawer');
  const overlay = document.getElementById('drawer-overlay');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');

  if (!toggleBtn || !drawer || !overlay) return;

  function openDrawer() {
    drawer.classList.add('active');
    overlay.classList.add('active');
    toggleBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    drawer.classList.remove('active');
    overlay.classList.remove('active');
    toggleBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  toggleBtn.addEventListener('click', openDrawer);
  if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
  overlay.addEventListener('click', closeDrawer);

  mobileLinks.forEach(link => {
    link.addEventListener('click', closeDrawer);
  });
}

// 2. Inquiry Modal (문의하기 모달 팝업)
function initInquiryModal() {
  const openBtnHeader = document.getElementById('btn-open-inquiry');
  const openBtnDrawer = document.getElementById('btn-drawer-inquiry');
  const modal = document.getElementById('inquiry-modal');
  const closeBtn = document.getElementById('modal-close');
  const overlay = document.getElementById('modal-overlay');

  if (!modal) return;

  function openModal() {
    // If mobile drawer is open, close it first
    const drawer = document.getElementById('mobile-drawer');
    const drawerOverlay = document.getElementById('drawer-overlay');
    if (drawer && drawer.classList.contains('active')) {
      drawer.classList.remove('active');
      if (drawerOverlay) drawerOverlay.classList.remove('active');
    }

    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }

  if (openBtnHeader) openBtnHeader.addEventListener('click', openModal);
  if (openBtnDrawer) openBtnDrawer.addEventListener('click', openModal);
  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (overlay) overlay.addEventListener('click', closeModal);

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) {
      closeModal();
    }
  });
}

// 3. Interactive Self-Check (Adult & Child)
function initSelfCheck() {
  // Adult Check
  const adultCheckboxes = document.querySelectorAll('.adult-check');
  const adultResultBox = document.getElementById('adult-result-box');
  const adultCountSpan = document.getElementById('adult-checked-count');
  const adultFeedback = document.getElementById('adult-feedback-text');

  if (adultCheckboxes.length > 0 && adultResultBox) {
    const promptEl = adultResultBox.querySelector('.result-prompt');
    const contentEl = adultResultBox.querySelector('.result-active-content');

    adultCheckboxes.forEach(cb => {
      cb.addEventListener('change', () => {
        const checkedCount = document.querySelectorAll('.adult-check:checked').length;
        if (adultCountSpan) adultCountSpan.textContent = checkedCount;

        if (checkedCount > 0) {
          if (promptEl) promptEl.style.display = 'none';
          if (contentEl) contentEl.style.display = 'block';

          if (checkedCount === 1) {
            adultFeedback.textContent = '현재 1가지 불편 증상이 확인되었습니다. 초기 불균형 상태일 때 적절한 관리와 진단을 통해 증상의 심화를 예방할 수 있습니다.';
          } else if (checkedCount === 2) {
            adultFeedback.textContent = '2가지 증상이 복합적으로 나타나고 있습니다. 자율신경과 뇌신경 긴장도가 높아진 상태일 수 있으므로 정밀 검사 상담을 추천합니다.';
          } else {
            adultFeedback.textContent = '3가지 주요 증상이 모두 해당됩니다. 만성화되기 전에 원인 집중 진단과 맞춤 한방 치료를 통한 적극적인 회복 치료가 필요합니다.';
          }
        } else {
          if (promptEl) promptEl.style.display = 'flex';
          if (contentEl) contentEl.style.display = 'none';
        }
      });
    });
  }

  // Child Check
  const childCheckboxes = document.querySelectorAll('.child-check');
  const childResultBox = document.getElementById('child-result-box');
  const childCountSpan = document.getElementById('child-checked-count');
  const childFeedback = document.getElementById('child-feedback-text');

  if (childCheckboxes.length > 0 && childResultBox) {
    const promptEl = childResultBox.querySelector('.result-prompt');
    const contentEl = childResultBox.querySelector('.result-active-content');

    childCheckboxes.forEach(cb => {
      cb.addEventListener('change', () => {
        const checkedCount = document.querySelectorAll('.child-check:checked').length;
        if (childCountSpan) childCountSpan.textContent = checkedCount;

        if (checkedCount > 0) {
          if (promptEl) promptEl.style.display = 'none';
          if (contentEl) contentEl.style.display = 'block';

          if (checkedCount === 1) {
            childFeedback.textContent = '우리 아이에게 초기 긴장 또는 행동 신호가 관찰됩니다. 혼내거나 억제하지 마시고 부드러운 관심과 원인 관찰이 필요합니다.';
          } else if (checkedCount === 2) {
            childFeedback.textContent = '두뇌의 정서·주의집중 조절 기능이 피로해진 상태일 수 있습니다. 아이 발달 단계에 맞춘 1:1 맞춤 평가를 권장합니다.';
          } else {
            childFeedback.textContent = '아이가 일상에서 상당한 정서적 긴장과 집중 부담을 느끼고 있습니다. 뉴로피드백 및 순한 맞춤 한약 치료를 통한 조절력 강화 상담을 추천합니다.';
          }
        } else {
          if (promptEl) promptEl.style.display = 'flex';
          if (contentEl) contentEl.style.display = 'none';
        }
      });
    });
  }
}

// 4. FAQ Accordion
function initFAQ() {
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(item => {
    const button = item.querySelector('.faq-question');
    if (!button) return;

    button.addEventListener('click', () => {
      const isActive = item.classList.contains('active');

      // Close all other items
      faqItems.forEach(otherItem => {
        if (otherItem !== item) {
          otherItem.classList.remove('active');
          const otherBtn = otherItem.querySelector('.faq-question');
          if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
        }
      });

      // Toggle current item
      if (isActive) {
        item.classList.remove('active');
        button.setAttribute('aria-expanded', 'false');
      } else {
        item.classList.add('active');
        button.setAttribute('aria-expanded', 'true');
      }
    });
  });
}

// 5. Scroll Effects, Hero Header Transparency & Floating Top
function initScrollEffects() {
  const scrollTopBtn = document.getElementById('scroll-to-top');
  const siteHeader = document.getElementById('site-header');
  const isHomePage = document.body.classList.contains('home-page');
  const hasPageHero = !!document.querySelector('.page-hero-banner');
  const hasTransparentHero = !document.body.classList.contains('condition-editorial-body') && (isHomePage || hasPageHero || document.body.classList.contains('guide-page') || document.body.classList.contains('philosophy-page') || document.body.classList.contains('reviews-page') || document.body.classList.contains('blog-page') || document.body.classList.contains('inquiry-page') || document.body.classList.contains('location-page'));

  function updateHeaderTransparency() {
    if (!siteHeader || !hasTransparentHero) return;
    const scrollPos = window.scrollY;
    if (scrollPos > 60) {
      siteHeader.classList.add('scrolled');
      siteHeader.classList.remove('hero-transparent');
    } else {
      siteHeader.classList.remove('scrolled');
      siteHeader.classList.add('hero-transparent');
    }
  }

  // Initial execution for hero header
  if (hasTransparentHero && siteHeader) {
    updateHeaderTransparency();
  }

  window.addEventListener('scroll', () => {
    const scrollPos = window.scrollY;
    updateHeaderTransparency();

    // Floating top button
    if (scrollTopBtn) {
      if (scrollPos > 300) {
        scrollTopBtn.classList.add('visible');
      } else {
        scrollTopBtn.classList.remove('visible');
      }
    }
  }, { passive: true });

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }
}

// Photo & Academic Activity Horizontal Carousels with Seamless Infinite Loop
function initPhotoCarousels() {
  setupSeamlessInfiniteLoop('clinic-carousel', 0.8);
  setupSeamlessInfiniteLoop('academic-carousel', 0.65);
}

function setupSeamlessInfiniteLoop(trackId, speed = 0.8) {
  const track = document.getElementById(trackId);
  if (!track) return;

  let isPaused = false;
  let isTouching = false;
  let animId = null;

  function step() {
    if (!isPaused && !isTouching) {
      track.scrollLeft += speed;
      const halfWidth = track.scrollWidth / 2;
      if (halfWidth > 0 && track.scrollLeft >= halfWidth) {
        track.scrollLeft -= halfWidth;
      }
    }
    animId = requestAnimationFrame(step);
  }

  animId = requestAnimationFrame(step);

  track.addEventListener('mouseenter', () => { isPaused = true; });
  track.addEventListener('mouseleave', () => { isPaused = false; });
  track.addEventListener('touchstart', () => { isTouching = true; }, { passive: true });
  track.addEventListener('touchend', () => {
    const halfWidth = track.scrollWidth / 2;
    if (halfWidth > 0) {
      if (track.scrollLeft >= halfWidth) track.scrollLeft -= halfWidth;
      else if (track.scrollLeft < 0) track.scrollLeft += halfWidth;
    }
    setTimeout(() => { isTouching = false; }, 800);
  }, { passive: true });
}

// 6. Smooth Scroll for Anchor Links
function initSmoothScroll() {
  const anchorLinks = document.querySelectorAll('a[href^="#"]');

  anchorLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      if (targetId === '#' || targetId === '') return;

      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        const headerHeight = document.getElementById('site-header')?.offsetHeight || 80;
        const targetPos = targetEl.getBoundingClientRect().top + window.scrollY - headerHeight - 10;

        window.scrollTo({
          top: targetPos,
          behavior: 'smooth'
        });
      }
    });
  });
}

// 7. Handwritten Patient Reviews Pagination & Disease Category Engine
const HANDWRITTEN_ITEMS_PER_PAGE = 9;
let currentHandwrittenPage = 1;
let currentHandwrittenFilter = 'all';

const STATIC_MARKDOWN_CASES = [];

function getReviewTimestamp(item) {
  if (!item) return 0;
  if (item.createdAt) {
    if (typeof item.createdAt.toMillis === 'function') {
      return item.createdAt.toMillis();
    }
    if (typeof item.createdAt.toDate === 'function') {
      return item.createdAt.toDate().getTime();
    }
    if (typeof item.createdAt.seconds === 'number') {
      return item.createdAt.seconds * 1000;
    }
    const t = new Date(item.createdAt).getTime();
    if (!isNaN(t)) return t;
  }
  if (item.date) {
    const t = new Date(item.date).getTime();
    if (!isNaN(t)) return t;
  }
  return 0;
}

function isLocalhostDevEnvironment() {
  if (typeof window === 'undefined' || !window.location) return false;
  const host = window.location.hostname;
  return host === 'localhost' || host === '127.0.0.1' || host === '[::1]';
}

function isLocalhostDevFixtureEnabled() {
  if (!isLocalhostDevEnvironment()) return false;
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get('no_fixture') === 'true') return false;
  return true;
}

function isAllowedPublicPreviewUrl(url) {
  if (!url || typeof url !== 'string') return false;
  // 1. Strictly forbid protected originals and long-term download token URLs
  if (url.includes('treatment-reviews/') || url.includes('original.') || url.includes('token=')) {
    return false;
  }
  // 2. Strictly forbid generic disease placeholder graphics
  if (url.includes('/images/reviews/review-') || url.endsWith('.svg')) {
    return false;
  }
  // 3. Forbid raw storage path being used directly as relative URL (prevents localhost:1313/public-review-previews/.. 404s)
  if (url.startsWith('public-review-previews/')) {
    return false;
  }
  // 4. Allow verified public preview storage URL or verified local preview path
  if (url.includes('public-review-previews') || url.startsWith('/images/reviews/previews/')) {
    return true;
  }
  return false;
}

function getPublicPreviewMediaUrl(previewPath) {
  if (!previewPath || typeof previewPath !== 'string') return '';
  const trimmed = previewPath.trim();
  // 1. Must strictly start with public-review-previews/
  if (!trimmed.startsWith('public-review-previews/')) return '';
  // 2. Reject path traversal, backslash, null bytes, protected originals, tokens
  if (trimmed.includes('..') || trimmed.includes('\\') || trimmed.includes('\0') ||
      trimmed.includes('treatment-reviews/') || trimmed.includes('original.') || trimmed.includes('token=')) {
    return '';
  }
  // 3. Must end with safe image extension
  if (!/\.(webp|png|jpe?g)$/i.test(trimmed)) return '';

  // Localhost development fixture environment: route to local candidate preview server
  if (isLocalhostDevFixtureEnabled()) {
    return `http://localhost:4200/${trimmed}`;
  }

  const config = typeof getFirebaseConfig === 'function' ? getFirebaseConfig() : (typeof DEFAULT_FIREBASE_CONFIG !== 'undefined' ? DEFAULT_FIREBASE_CONFIG : {});
  const bucket = config.storageBucket || 'healimbd-b726f.firebasestorage.app';
  // Form safe public media URL without long-term download tokens
  return `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodeURIComponent(trimmed)}?alt=media`;
}

function getReviewImageUrl(item) {
  if (!item) return '';

  // 1. previewPath (safely converted to public media URL)
  if (item.previewPath) {
    const convertedUrl = getPublicPreviewMediaUrl(item.previewPath);
    if (isAllowedPublicPreviewUrl(convertedUrl)) return convertedUrl;
  }

  // 2. previewUrl or thumbnailUrl
  if (isAllowedPublicPreviewUrl(item.previewUrl)) return item.previewUrl;
  if (isAllowedPublicPreviewUrl(item.thumbnailUrl)) return item.thumbnailUrl;

  // 4. Explicit verified public image / imageUrl
  const candidateUrl = item.imageUrl || item.image;
  if (isAllowedPublicPreviewUrl(candidateUrl)) return candidateUrl;

  // 5. Match against canonical STATIC_REVIEW_PREVIEWS dataset if present (for legacy reviews)
  if (typeof STATIC_REVIEW_PREVIEWS !== 'undefined' && Array.isArray(STATIC_REVIEW_PREVIEWS)) {
    const itemId = item.id || item.reviewId;
    const legacyId = item.legacyId;
    const match = STATIC_REVIEW_PREVIEWS.find(s =>
      s.id === itemId || s.reviewId === itemId ||
      (legacyId && (s.id === legacyId || s.reviewId === legacyId || s.legacyId === legacyId))
    );
    if (match) {
      const staticUrl = match.previewUrl || match.image || match.imageUrl;
      if (isAllowedPublicPreviewUrl(staticUrl)) return staticUrl;
    }
  }

  // 6. Default fallback
  return '';
}

function getAllDirectCases() {
  const rawList = [];

  // 1. Firestore Review Previews (or fallback STATIC_REVIEW_PREVIEWS)
  if (typeof firestoreReviewPreviews !== 'undefined' && Array.isArray(firestoreReviewPreviews)) {
    rawList.push(...firestoreReviewPreviews);
  } else if (typeof STATIC_REVIEW_PREVIEWS !== 'undefined' && Array.isArray(STATIC_REVIEW_PREVIEWS)) {
    rawList.push(...STATIC_REVIEW_PREVIEWS);
  }

  // 2. Unmigrated LocalStorage Cases
  try {
    const localCases = JSON.parse(localStorage.getItem('healim_custom_cases') || '[]');
    if (Array.isArray(localCases)) {
      rawList.push(...localCases);
    }
  } catch (e) {}

  // 3. Static Markdown Reviews
  if (Array.isArray(STATIC_MARKDOWN_CASES)) {
    rawList.push(...STATIC_MARKDOWN_CASES);
  }

  // 4. Strict Deduplication by ID (preserve existing IDs: reviewId || id || legacyId)
  const seenIds = new Set();
  const deduplicated = [];
  for (const item of rawList) {
    const idKey = item.id || item.reviewId;
    if (!idKey || seenIds.has(idKey)) continue;

    const legacyKey = item.legacyId;
    if (legacyKey && seenIds.has(legacyKey)) continue;

    seenIds.add(idKey);
    if (legacyKey) seenIds.add(legacyKey);
    deduplicated.push(item);
  }

  // 5. Strict createdAt / date newest-first sort with deterministic ID secondary criterion
  deduplicated.sort((a, b) => {
    const timeA = getReviewTimestamp(a);
    const timeB = getReviewTimestamp(b);
    if (timeA !== timeB) {
      return timeB - timeA;
    }
    const idA = String(a.id || a.reviewId || '');
    const idB = String(b.id || b.reviewId || '');
    return idA.localeCompare(idB);
  });

  return deduplicated;
}

function matchesHandwrittenCategory(item, filter) {
  if (!filter || filter === 'all') return true;
  const cat = (item.category || '').toLowerCase();
  const catName = (item.categoryName || '').toLowerCase();
  const title = (item.title || '').toLowerCase();

  // New reviews use the exact categories offered by the admin writer.
  if (cat === filter) return true;

  // Keep older reviews discoverable after splitting the former grouped tabs.
  if (cat === 'tic-adhd') return filter === 'tic' || filter === 'adhd';
  if (cat === 'insomnia') return filter === 'sleep';
  if (cat === 'phobia') return filter === 'anxiety';
  if (cat === 'mood' || cat === 'depression' || cat === 'hwabyung') return filter === 'etc';

  // Very old local reviews may not have a normalized category value.
  if (cat) return false;
  const searchableText = `${catName} ${title}`;
  const legacyKeywords = {
    tic: ['틱', '뚜렛'],
    adhd: ['adhd', '주의집중'],
    panic: ['공황'],
    anxiety: ['불안', '사회공포'],
    sleep: ['수면', '불면'],
    autonomic: ['자율신경'],
    hyperhidrosis: ['다한'],
    ibs: ['과민성대장'],
    syncope: ['어지럼', '미주신경', '실신'],
    etc: ['기타', '우울', '기분', '화병']
  };
  return (legacyKeywords[filter] || []).some(keyword => searchableText.includes(keyword));
}

function renderHandwrittenReviewsPage() {
  const container = document.getElementById('direct-cases-grid');
  const paginationContainer = document.getElementById('handwritten-reviews-pagination');
  if (!container) return;

  const allItems = getAllDirectCases();
  const filtered = allItems.filter(item => matchesHandwrittenCategory(item, currentHandwrittenFilter));

  const totalItems = filtered.length;
  const totalPages = Math.ceil(totalItems / HANDWRITTEN_ITEMS_PER_PAGE) || 1;

  if (currentHandwrittenPage > totalPages) currentHandwrittenPage = totalPages;
  if (currentHandwrittenPage < 1) currentHandwrittenPage = 1;

  const startIndex = (currentHandwrittenPage - 1) * HANDWRITTEN_ITEMS_PER_PAGE;
  const endIndex = Math.min(startIndex + HANDWRITTEN_ITEMS_PER_PAGE, totalItems);
  const pageItems = filtered.slice(startIndex, endIndex);

  // Clear container
  container.innerHTML = '';

  if (pageItems.length === 0) {
    container.innerHTML = `
      <div class="reviews-empty-state" style="grid-column: 1 / -1; text-align: center; padding: 64px 20px; color: #64748B;">
        <i class="ph-bold ph-newspaper" style="font-size: 2.5rem; color: #CBD5E1; margin-bottom: 12px; display: block;"></i>
        <p style="font-size: 1.05rem; font-weight: 600;">선택하신 질환 분류의 자필 후기가 준비 중입니다.</p>
        <p style="font-size: 0.9rem; color: #94A3B8; margin-top: 4px;">다른 카테고리를 선택하시거나 전체 후기를 확인해보세요.</p>
      </div>
    `;
    if (paginationContainer) paginationContainer.innerHTML = '';
    return;
  }

  // Render cards
  pageItems.forEach(item => {
    const card = document.createElement('article');
    card.className = 'healim-case-card injected-custom-case';
    card.setAttribute('data-id', item.id);
    card.setAttribute('data-category', item.category || '');
    card.setAttribute('data-review-type', 'direct');

    const { titleRole, descRole } = parsePublicSummaryParts(item);
    const clickHandler = `openProtectedCaseReader('${item.id}', '${item.permalink || ''}')`;
    const imgSrc = getReviewImageUrl(item);

    const thumbHtml = imgSrc
      ? `<img src="${imgSrc}" alt="${escapeHtml(titleRole || item.categoryName || '치료사례')} 자필 후기" class="case-thumb-img" loading="lazy" onerror="this.style.display='none'; const fb = this.nextElementSibling; if (fb) fb.style.display='flex';">
          <div class="case-thumb-fallback" id="thumb-fallback-${item.id}" style="display:none;">
            <div class="thumb-watermark-icon"><i class="ph-bold ph-file-text"></i></div>
            <span class="thumb-title-badge">해아림 임상 치험례</span>
            <span class="thumb-lock-hint"><i class="ph-bold ph-lock-key"></i> 자필 전문은 인증 후 열람</span>
          </div>`
      : `<div class="case-thumb-fallback" id="thumb-fallback-${item.id}" style="display:flex;">
          <div class="thumb-watermark-icon"><i class="ph-bold ph-file-text"></i></div>
          <span class="thumb-title-badge">해아림 임상 치험례</span>
          <span class="thumb-lock-hint"><i class="ph-bold ph-lock-key"></i> 자필 전문은 인증 후 열람</span>
        </div>`;

    const titleHtml = titleRole ? `<h3 class="case-card-title">${escapeHtml(titleRole)}</h3>` : '';
    const descHtml = descRole ? `<p class="case-summary-text">${escapeHtml(descRole)}</p>` : '';

    card.innerHTML = `
      <div class="case-card-anchor" style="cursor: pointer;" onclick="${clickHandler}">
        <div class="case-thumb-wrap">
          ${thumbHtml}
          <span class="case-tag-pill ${item.category || ''}">${escapeHtml(item.categoryName || '치료사례')}</span>
          <span class="case-direct-badge">📝 자필 후기</span>
        </div>
        <div class="case-body-wrap">
          ${titleHtml}
          <div class="case-meta-top">
            <span class="case-duration-text"><i class="ph-bold ph-calendar-blank"></i> 치료기간: ${escapeHtml(item.duration || '치료 완료')}</span>
          </div>
          ${descHtml}
        </div>
      </div>
    `;
    container.appendChild(card);
  });

  // Render Pagination (Hide if <= 9 items, i.e., totalPages <= 1)
  if (paginationContainer) {
    if (totalPages <= 1) {
      paginationContainer.innerHTML = '';
      return;
    }

    let pagHtml = `
      <button type="button" class="handwritten-page-btn handwritten-page-prev" ${currentHandwrittenPage === 1 ? 'disabled' : ''} onclick="goToHandwrittenPage(${currentHandwrittenPage - 1})">
        <i class="ph-bold ph-caret-left"></i> 이전
      </button>
    `;

    for (let p = 1; p <= totalPages; p++) {
      pagHtml += `
        <button type="button" class="handwritten-page-btn ${p === currentHandwrittenPage ? 'active' : ''}" onclick="goToHandwrittenPage(${p})">
          ${p}
        </button>
      `;
    }

    pagHtml += `
      <button type="button" class="handwritten-page-btn handwritten-page-next" ${currentHandwrittenPage === totalPages ? 'disabled' : ''} onclick="goToHandwrittenPage(${currentHandwrittenPage + 1})">
        다음 <i class="ph-bold ph-caret-right"></i>
      </button>
    `;

    paginationContainer.innerHTML = pagHtml;
  }
}

function goToHandwrittenPage(page) {
  currentHandwrittenPage = page;
  renderHandwrittenReviewsPage();
  const targetSection = document.getElementById('handwritten-reviews');
  if (targetSection) {
    const siteHeader = document.getElementById('site-header');
    const headerHeight = siteHeader ? siteHeader.offsetHeight : 80;
    const targetTop = targetSection.getBoundingClientRect().top + window.scrollY - headerHeight - 20;
    window.scrollTo({
      top: Math.max(0, targetTop),
      behavior: 'smooth'
    });
  }
}

async function openProtectedCaseReader(caseId, permalink) {
  if (!caseId) return;
  if (document.getElementById('review-detail-page-root')) {
    return openCustomCaseReader(caseId);
  }
  sessionStorage.setItem('pendingReviewTarget', caseId);
  window.location.href = `/reviews/view/?id=${encodeURIComponent(caseId)}`;
}

async function openStaticCaseReader(id, permalink) {
  return openProtectedCaseReader(id, permalink);
}

// Generic Custom Mobile Dropdown Handler & Synchronizer
let mobileDropdownGlobalBound = false;
function bindMobileDropdownGlobalEvents() {
  if (mobileDropdownGlobalBound) return;
  mobileDropdownGlobalBound = true;

  document.addEventListener('click', () => {
    document.querySelectorAll('.mobile-category-dropdown.is-open').forEach(dd => {
      dd.classList.remove('is-open');
      dd.querySelector('.mobile-dropdown-toggle')?.setAttribute('aria-expanded', 'false');
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.mobile-category-dropdown.is-open').forEach(dd => {
        dd.classList.remove('is-open');
        dd.querySelector('.mobile-dropdown-toggle')?.setAttribute('aria-expanded', 'false');
      });
    }
  });
}

function setupCustomDropdown(dropdownId, onSelect) {
  const dd = document.getElementById(dropdownId);
  if (!dd) return;
  const toggleBtn = dd.querySelector('.mobile-dropdown-toggle');
  const options = dd.querySelectorAll('.dropdown-option');
  const labelEl = dd.querySelector('.dropdown-selected-label');

  if (toggleBtn) {
    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = dd.classList.contains('is-open');
      document.querySelectorAll('.mobile-category-dropdown.is-open').forEach(other => {
        if (other !== dd) {
          other.classList.remove('is-open');
          other.querySelector('.mobile-dropdown-toggle')?.setAttribute('aria-expanded', 'false');
        }
      });
      dd.classList.toggle('is-open', !isOpen);
      toggleBtn.setAttribute('aria-expanded', String(!isOpen));
    });
  }

  options.forEach(opt => {
    opt.addEventListener('click', (e) => {
      e.stopPropagation();
      const val = opt.getAttribute('data-value') || 'all';
      const text = opt.querySelector('span')?.textContent.trim() || '전체';

      options.forEach(o => {
        o.classList.remove('active');
        o.setAttribute('aria-selected', 'false');
      });
      opt.classList.add('active');
      opt.setAttribute('aria-selected', 'true');
      if (labelEl) labelEl.textContent = text;

      dd.classList.remove('is-open');
      toggleBtn?.setAttribute('aria-expanded', 'false');

      if (typeof onSelect === 'function') {
        onSelect(val, text);
      }
    });
  });
}

function syncDropdownSelected(dropdownId, value) {
  const dd = document.getElementById(dropdownId);
  if (!dd) return;
  const options = dd.querySelectorAll('.dropdown-option');
  const labelEl = dd.querySelector('.dropdown-selected-label');
  options.forEach(opt => {
    if (opt.getAttribute('data-value') === value) {
      opt.classList.add('active');
      opt.setAttribute('aria-selected', 'true');
      if (labelEl) labelEl.textContent = opt.querySelector('span')?.textContent.trim() || '전체';
    } else {
      opt.classList.remove('active');
      opt.setAttribute('aria-selected', 'false');
    }
  });
}

function setHandwrittenFilter(filterKey) {
  currentHandwrittenFilter = filterKey;
  currentHandwrittenPage = 1;

  // Sync Desktop tabs
  const catBtns = document.querySelectorAll('#category-tabs-container .cases-tab-btn');
  catBtns.forEach(b => {
    if (b.getAttribute('data-filter') === filterKey) {
      b.classList.add('active');
    } else {
      b.classList.remove('active');
    }
  });

  // Sync Mobile dropdown
  syncDropdownSelected('handwritten-mobile-dropdown', filterKey);

  renderHandwrittenReviewsPage();
}

function initReviewTabs() {
  bindMobileDropdownGlobalEvents();

  const catBtns = document.querySelectorAll('#category-tabs-container .cases-tab-btn');
  if (catBtns.length > 0) {
    catBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const filterKey = btn.getAttribute('data-filter') || 'all';
        setHandwrittenFilter(filterKey);
      });
    });
  }

  // Setup Mobile Dropdown
  setupCustomDropdown('handwritten-mobile-dropdown', (filterKey) => {
    setHandwrittenFilter(filterKey);
  });

  const urlParams = new URLSearchParams(window.location.search);
  const filterParam = urlParams.get('filter');
  if (filterParam) {
    setHandwrittenFilter(filterParam);
  } else {
    renderHandwrittenReviewsPage();
  }
}

// 7-2. Naver Place Real-Time Reviews Board & Pagination Engine (분당점 플레이스 연동)
const BUNDANG_NAVER_PLACE_ID = '1272285133';
const BUNDANG_NAVER_REVIEW_URL = `https://map.naver.com/p/entry/place/${BUNDANG_NAVER_PLACE_ID}?placePath=%2Freview%2Fvisitor`;

const NAVER_REVIEWS_DATA = [
  {
    "id": "n-rev-01",
    "author": "예찬맘21님",
    "date": "2026.08.11",
    "rating": 5,
    "category": "autonomic",
    "categoryName": "자율신경실조증",
    "title": "자율신경실조 진단받고 한약과 침치료로 가슴두근거림, 상열감이 많이 좋아졌습니다",
    "keywords": [
      "자율신경 치료",
      "뇌파검사진행",
      "친절하고 차분해요"
    ],
    "summary": "올 초 호르몬, 스트레스, 갱년기전 증상이 겹쳐 자율신경실조 진단받고 3월부터 치료받기 시작했습니다. 가슴두근거림, 상열감등 전반적인 컨디션이 좋아졌습니다. 한약복용과 함께 주1회 침치료 병행하였구요, 원장님 상담도 큰 도움이 되었습니다. 해아림은 뇌파등 다른 검사들을 진행합니다. 원장님과 직원분들 모두 차분하셔서 저는 더 좋았던 거 같아요. 자율신경실조로 고생하시는 분들 꼭 적극적으로 치료받으세요."
  },
  {
    "id": "n-rev-02",
    "author": "지윤호49님",
    "date": "2026.07.24",
    "rating": 5,
    "category": "hyperhidrosis-ibs",
    "categoryName": "다한증 치료",
    "title": "원장님의 친절한 상담 및 치료 덕분에 손과 발 다한증이 많이 완화되었습니다",
    "keywords": [
      "다한증 완화",
      "친절한 상담",
      "원장님 감사해요"
    ],
    "summary": "다한증 증상으로 방문 했었습니다. 원장님의 친절한 상담 및 치료 덕분에 치료 받기 전이랑 손과 발을 비교하면 현재 많이 완화되었습니다. 감사합니다."
  },
  {
    "id": "n-rev-03",
    "author": "applelove님",
    "date": "2026.07.03",
    "rating": 5,
    "category": "autonomic",
    "categoryName": "브레인포그·자율신경",
    "title": "브레인포그 증상으로 방문했는데 따뜻한 상담과 치료로 많이 좋아졌습니다",
    "keywords": [
      "브레인포그 호전",
      "따뜻한 상담",
      "원장선생님 감사"
    ],
    "summary": "브레인포그 증상으로 방문했는데 많이 좋아졌습니다. 따뜻하게 상담해주시고 치료해 주신 원장선생님 감사드립니다."
  },
  {
    "id": "n-rev-04",
    "author": "hh1****님",
    "date": "2026.06.17",
    "rating": 5,
    "category": "autonomic",
    "categoryName": "신경정신과 한방치료",
    "title": "작년 11월부터 다녔는데 검사결과 비교해보니 너무나 좋아져서 감사할 따름입니다",
    "keywords": [
      "검사결과 호전",
      "편안한 분위기",
      "친절해요"
    ],
    "summary": "작년 11월부터 다녔는데요. 그때랑 지금이랑 검사결과를 비교해봤는데요. 너무나 좋아져서 감사할 따름입니다. 다들 친절하시고 편안하게 해주셔서 방문시 좋았습니다. 한약 다먹고 또 방문할께요^^"
  },
  {
    "id": "n-rev-05",
    "author": "친절한엄마이길님",
    "date": "2026.06.13",
    "rating": 5,
    "category": "tic-adhd",
    "categoryName": "소아 틱장애",
    "title": "아이 틱증상과 감정적으로 힘든 시기에 뜸, 한약, 행동치료 병행하며 큰 효과를 보았습니다",
    "keywords": [
      "소아틱 전문",
      "행동치료 병행",
      "현실적인 조언"
    ],
    "summary": "아이가 틱증상이랑 감정적으로 힘든시기에 찾게되었습니다. 매주 원장선생님의 현실적인 상담과 조언을 들으면서 아이도 부모인 저희들도 치료를 넘어서 방향과 방법을 찾게 된 것 같습니다. 뜸, 한약, 행동치료도 병행하며 효과를 더욱 잘 받은 것 같습니다. 데스크 선생님들도 친절하게 받아주셔서 아이가 어색함 없이 여러달을 잘 다녔던 것 같고요. 아이가 생각과 행동의 힘을 알게되는 소중한 시간이였습니다."
  },
  {
    "id": "n-rev-06",
    "author": "haniel423님",
    "date": "2026.06.10",
    "rating": 5,
    "category": "autonomic",
    "categoryName": "소아 자율신경이상",
    "title": "속 메스꺼움, 손발 차가움 증상으로 6개월 한약·침·뜸 치료 후 훨씬 좋아졌습니다",
    "keywords": [
      "자율신경이상 호전",
      "6개월 완치",
      "가족 모두 만족"
    ],
    "summary": "아이가 초등학교 1학년때부터 하기 싫은 일을 할때마다 갑자기 속이 메스껍고 울렁거린다고 하고 손발이 차가워지면서 움직이지도 못하는 증상이 생겼어요. 1년에 한번씩 한달가량을 증상이 지속되다 너무 힘들어 자율신경이상증상검사를 위해 해아림한의원을 찾게되었습니다. 6개월 치료 마무리가 되었네요. 증상도 빨리 사라졌고 한약, 침, 뜸치료 상담을 통해 예전보다 훨씬 좋아졌습니다. 감사합니다."
  },
  {
    "id": "n-rev-07",
    "author": "lssaa님",
    "date": "2026.05.30",
    "rating": 5,
    "category": "tic-adhd",
    "categoryName": "소아 틱장애",
    "title": "초저학년 아들 틱이 심해져 1년 다녔는데 한약 거부감 없이 먹고 틱이 완전히 사라졌습니다",
    "keywords": [
      "틱 완치",
      "아이 불안 해소",
      "부모 추천"
    ],
    "summary": "거의 1년정도 다녔어요. 아들이 갑자기 틱이 심해져서 밤새 병원 알아보고 후기찾아보고 선택한 곳입니다. 초저학년이라 양방병원보다는 한의원이 나을듯해서 집과 거리가 있음에도 내원하였는데 먼저 병원 전 직원분들이 너무 친절하게 맞이하여주셔서 좋았어요. 초반에 한약 먹는것에 대해 거부감이 있던 아이도 어느새 스스로 찾아먹게되고 틱도 어느순간 사라져있더라구요. 아이 틱이 사라지니 엄마인 제 불안도 사라져서 넘 좋았습니다. 틱이 고민이신 부모님들은 이 곳 정말 추천드릴께요!"
  },
  {
    "id": "n-rev-08",
    "author": "하나사랑78님",
    "date": "2026.05.23",
    "rating": 5,
    "category": "panic",
    "categoryName": "불안·과민성대장",
    "title": "중학생 아들 불안증상으로 인한 과민성대장증후군, 한약 처방 6개월 후 말끔히 없어졌습니다",
    "keywords": [
      "불안 과민대장 호전",
      "청소년 한방치료",
      "약 중단 성공"
    ],
    "summary": "6개월 전 중학생 아들이 불안증상으로 과민성대장증후군이 자주 발병해서 진료받게 됐는데 원장님 처방으로 이제는 말끔히 없어졌어요. 학교가는게 불규칙해서 고민이 많이 됐었는데요. 한약 처방받고 3개월정도에 증상이 거의 완화됐고 나머지 3개월 정도는 관리 차원에서 약하게 처방받았는데 지금은 더이상 약을 안먹어도 됩니다. 망설이시는 분들은 지금 치료를 시작하시라고 말씀드리고 싶어요~ 원장님과 선생님들 모두 친절하시고 좋아요~^^"
  },
  {
    "id": "n-rev-09",
    "author": "윤수경67님",
    "date": "2026.05.11",
    "rating": 5,
    "category": "panic",
    "categoryName": "불안·심신안정",
    "title": "처음에는 걱정과 불안이 가득했는데 원장님의 편안한 상담으로 가벼운 발걸음으로 나가게 되었습니다",
    "keywords": [
      "불안 해소",
      "원장님 편안한 상담",
      "병원 깔끔해요"
    ],
    "summary": "선생님들 모두 친절하시고 특히 원장선생님께서 편안하게 상담을 잘 해주십니다~ 병원 내부도 깔끔하고 분위기가 편안해서 거부감 없이 진료 받을 수 있었습니다~ 처음에는 걱정과 불안이 가득했었는데 이제 가벼운 발걸음으로 나가게 되었습니다~ 그동안 애써주신 선생님들께 감사하다고 꼭 이야기 하고 싶습니다^^"
  },
  {
    "id": "n-rev-10",
    "author": "onl****님",
    "date": "2026.02.25",
    "rating": 5,
    "category": "tic-adhd",
    "categoryName": "소아 복합 틱장애",
    "title": "복합 틱으로 9개월 다녔는데 점차 증상이 줄어들어 지금은 찾아볼 수 없을 정도로 호전되었습니다",
    "keywords": [
      "복합틱 근본치료",
      "호전율 높음",
      "믿고 맡기는 한의원"
    ],
    "summary": "9개월 정도 아이의 틱 증상으로 본 한의원을 다니게 되었습니다. 한 달 정도 지켜보다가 증상이 심해지고 여러 가지 틱들이 복합적으로 나타나 어떤 치료를 받아야 하나 고민하다 한의원에서 더 근본적인 치료를 받을 수 있다는 사실을 알게 되어 결정하였습니다. 아이의 증상이 심각하여 처음에는 별 차도가 없는 듯 보였지만 3개월 정도가 지나자 점차 증상의 개수가 줄어들고 9개월이 지난 지금은 증상을 찾아볼 수 없을 정도로 호전되었습니다. 틱으로 고민하시는 분들에게 적극 추천드립니다."
  }
];

let currentNaverFilter = 'all';

function setNaverFilter(filterKey) {
  currentNaverFilter = filterKey;

  // Sync Desktop tabs
  const filterTabs = document.getElementById('naver-filter-tabs');
  if (filterTabs) {
    const filterBtns = filterTabs.querySelectorAll('.naver-filter-btn');
    filterBtns.forEach(b => {
      if (b.getAttribute('data-filter') === filterKey) {
        b.classList.add('active');
      } else {
        b.classList.remove('active');
      }
    });
  }

  // Sync Mobile dropdown
  syncDropdownSelected('naver-mobile-dropdown', filterKey);

  renderNaverReviewsPage();
}

function initNaverReviewsBoard() {
  const container = document.getElementById('naver-reviews-grid');
  const filterTabs = document.getElementById('naver-filter-tabs');
  if (!container) return;

  if (filterTabs) {
    const filterBtns = filterTabs.querySelectorAll('.naver-filter-btn');
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const val = btn.getAttribute('data-filter') || 'all';
        setNaverFilter(val);
      });
    });
  }

  // Setup Mobile Dropdown
  setupCustomDropdown('naver-mobile-dropdown', (filterKey) => {
    setNaverFilter(filterKey);
  });

  renderNaverReviewsPage();
}

function getFilteredNaverReviews() {
  if (currentNaverFilter === 'all') {
    return NAVER_REVIEWS_DATA;
  }
  return NAVER_REVIEWS_DATA.filter(item => {
    const cat = (item.category || '').toLowerCase();
    if (currentNaverFilter === 'panic') return cat === 'panic';
    if (currentNaverFilter === 'autonomic') return cat === 'autonomic';
    if (currentNaverFilter === 'tic-adhd') return cat === 'tic-adhd';
    if (currentNaverFilter === 'sleep') return cat === 'sleep';
    if (currentNaverFilter === 'mood') return cat === 'mood';
    if (currentNaverFilter === 'etc') return cat === 'etc' || cat === 'hyperhidrosis-ibs' || cat === 'hyperhidrosis' || cat === 'ibs';
    return cat === currentNaverFilter;
  });
}

function renderNaverReviewsPage() {
  const container = document.getElementById('naver-reviews-grid');
  if (!container) return;

  const filtered = getFilteredNaverReviews();

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="naver-reviews-empty" style="text-align: center; padding: 60px 20px; color: #64748B;">
        <i class="ph-bold ph-chats-circle" style="font-size: 2.5rem; color: #CBD5E1; margin-bottom: 12px; display: block;"></i>
        <p style="font-size: 1.05rem; font-weight: 600;">선택하신 분류의 네이버 후기가 준비 중입니다.</p>
        <p style="font-size: 0.9rem; color: #94A3B8; margin-top: 4px;">상단 또는 하단 더보기 버튼을 통해 네이버 플레이스의 전체 방문자 리뷰를 확인하실 수 있습니다.</p>
      </div>
    `;
    return;
  }

  let html = '';
  filtered.forEach(item => {
    const hasKeywords = Array.isArray(item.keywords) && item.keywords.length > 0;
    const keywordChipsHtml = hasKeywords 
      ? `<div class="naver-row-keywords">${item.keywords.map(k => `<span class="n-keyword-chip">#${escapeHtml(k)}</span>`).join(' ')}</div>` 
      : '';

    html += `
      <article class="naver-review-row" data-category="${escapeHtml(item.category || '')}">
        <div class="naver-row-meta">
          <div class="naver-badge-rating">
            <span class="n-green-badge">N</span>
            ${item.rating ? `<span class="naver-row-score">★ <strong>${item.rating.toFixed(1)}</strong></span>` : ''}
          </div>
          <div class="naver-user-date">
            ${item.author ? `<span class="naver-row-author">${escapeHtml(item.author)}</span>` : ''}
            ${item.date ? `<span class="naver-row-date">${escapeHtml(item.date)}</span>` : ''}
          </div>
          ${item.categoryName ? `<span class="naver-row-cat-pill">${escapeHtml(item.categoryName)}</span>` : ''}
        </div>
        <div class="naver-row-content">
          ${item.title ? `<h4 class="naver-row-title">"${escapeHtml(item.title)}"</h4>` : ''}
          ${item.summary ? `<p class="naver-row-summary">${escapeHtml(item.summary)}</p>` : ''}
          ${keywordChipsHtml}
        </div>
      </article>
    `;
  });

  container.innerHTML = html;
}

// 8. Medical Law Member Auth System (로그인 / 회원가입 & 보호 콘텐츠 열람)
let authReadyPromise = null;
let authReadyResolve = null;

function ensureAuthReady() {
  if (authReadyPromise) return authReadyPromise;
  authReadyPromise = new Promise((resolve) => {
    authReadyResolve = resolve;
  });
  return authReadyPromise;
}

function initAuth() {
  ensureAuthReady();
  setupFirebaseAuthListener();
}

let firebaseAuthListenerAttached = false;
async function setupFirebaseAuthListener() {
  if (firebaseAuthListenerAttached) return;
  firebaseAuthListenerAttached = true;

  try {
    await ensureFirebaseAuth();
    if (!auth) {
      if (authReadyResolve) {
        authReadyResolve(null);
        authReadyResolve = null;
      }
      return;
    }

    auth.onAuthStateChanged(async (user) => {
      console.log('[FIREBASE AUTH STATE]', user ? (user.uid + ' (anon: ' + user.isAnonymous + ')') : 'unauthenticated');

      if (user && !user.isAnonymous) {
        let isAdmin = false;
        try {
          isAdmin = await checkAdminPrivileges(user);
        } catch (e) {
          console.warn('[ADMIN CHECK NOTICE]', e);
        }

        // The verified Firebase user owns the state on every page.
        if (auth.currentUser?.uid !== user.uid) return;
        isAdminVerified = isAdmin;
        if (isAdmin) {
          sessionStorage.setItem('healim_admin_auth', 'true');
          sessionStorage.setItem('healim_admin_user', JSON.stringify({ name: '대표원장', email: user.email, isAdmin: true }));
          localStorage.setItem('healim_admin_logged', 'true');
        }

        if (!isAdmin) {
          sessionStorage.removeItem('healim_admin_auth');
          sessionStorage.removeItem('healim_admin_user');
          localStorage.removeItem('healim_admin_logged');
        }

        const isKakao = user.uid.startsWith('kakao:');
        let displayName = user.displayName;
        if (!displayName) {
          if (isKakao) displayName = '카카오 회원';
          else if (user.email) displayName = user.email.split('@')[0];
          else displayName = '회원';
        }

        const memberData = {
          uid: user.uid,
          name: displayName,
          email: user.email || (isKakao ? '카카오 인증계정' : ''),
          isAdmin: isAdmin,
          provider: isKakao ? 'kakao' : ((user.providerData && user.providerData[0] && user.providerData[0].providerId) || 'password')
        };

        localStorage.setItem('healim_auth_user', JSON.stringify(memberData));
        updateAuthUI(memberData);

        // Resume target review if pending
        const pending = sessionStorage.getItem('pendingReviewTarget');
        if (pending) {
          sessionStorage.removeItem('pendingReviewTarget');
          setTimeout(() => {
            openProtectedCaseReader(pending);
          }, 350);
        }
      } else {
        isAdminVerified = false;
        localStorage.removeItem('healim_auth_user');
        sessionStorage.removeItem('healim_admin_auth');
        sessionStorage.removeItem('healim_admin_user');
        localStorage.removeItem('healim_admin_logged');
        document.body.classList.remove('is-admin');
        updateAuthUI(null);
      }

      if (authReadyResolve) {
        authReadyResolve(user && !user.isAnonymous ? user : null);
        authReadyResolve = null;
      }
    });
  } catch (err) {
    console.warn('[AUTH LISTENER INIT NOTICE]', err);
    if (authReadyResolve) {
      authReadyResolve(null);
      authReadyResolve = null;
    }
  }
}

function openAuthModal(tab = 'login') {
  const modal = document.getElementById('auth-modal');
  if (!modal) return;
  switchAuthTab(tab);
  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeAuthModal() {
  const modal = document.getElementById('auth-modal');
  if (!modal) return;
  modal.classList.remove('active');
  document.body.style.overflow = '';
}

function switchAuthTab(tab) {
  const loginView = document.getElementById('auth-view-login');
  const signupView = document.getElementById('auth-view-signup');
  const adminView = document.getElementById('auth-view-admin');

  // Fallback in case legacy form IDs are queried directly
  const loginForm = document.getElementById('login-form');
  const signupForm = document.getElementById('signup-form');
  const adminForm = document.getElementById('admin-login-form');

  if (loginView) loginView.style.display = 'none';
  else if (loginForm) loginForm.style.display = 'none';

  if (signupView) signupView.style.display = 'none';
  else if (signupForm) signupForm.style.display = 'none';

  if (adminView) adminView.style.display = 'none';
  else if (adminForm) adminForm.style.display = 'none';

  if (tab === 'signup') {
    if (signupView) signupView.style.display = 'block';
    else if (signupForm) signupForm.style.display = 'block';
    setTimeout(() => {
      document.getElementById('signup-name')?.focus();
    }, 100);
  } else if (tab === 'admin') {
    if (adminView) adminView.style.display = 'block';
    else if (adminForm) adminForm.style.display = 'block';
    // Pre-warm Firebase Auth SDK (app + auth only) in background while typing
    ensureFirebaseAuth().catch(() => {});
    setTimeout(() => {
      document.getElementById('admin-direct-pwd')?.focus();
    }, 100);
  } else {
    if (loginView) loginView.style.display = 'block';
    else if (loginForm) loginForm.style.display = 'block';
    setTimeout(() => {
      document.getElementById('login-email')?.focus();
    }, 100);
  }
}

// ==========================================================================
// ON-DEMAND LAZY LOAD FOR FIREBASE AUTH (No Firestore SDK loaded on general pages)
// ==========================================================================
let firebaseAuthPromise = null;

function loadScriptAsync(src) {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      if (existing.getAttribute('data-loaded') === 'true') {
        return resolve();
      }
      existing.addEventListener('load', () => resolve());
      existing.addEventListener('error', () => reject(new Error(`Failed to load script: ${src}`)));
      return;
    }

    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.setAttribute('data-loaded', 'false');
    script.onload = () => {
      script.setAttribute('data-loaded', 'true');
      resolve();
    };
    script.onerror = () => reject(new Error(`Failed to load script: ${src}`));
    document.head.appendChild(script);
  });
}

async function ensureFirebaseAuth() {
  if (auth) {
    return auth;
  }

  if (firebaseAuthPromise) {
    return firebaseAuthPromise;
  }

  firebaseAuthPromise = (async () => {
    // 1. If window.firebase is not present, dynamically load app-compat SDK
    if (typeof firebase === 'undefined') {
      await loadScriptAsync('https://www.gstatic.com/firebasejs/12.17.1/firebase-app-compat.js');
    }

    // 2. If firebase.auth is not present, dynamically load auth-compat SDK
    if (typeof firebase === 'undefined' || typeof firebase.auth !== 'function') {
      await loadScriptAsync('https://www.gstatic.com/firebasejs/12.17.1/firebase-auth-compat.js');
    }

    // 3. Initialize Firebase App if not already initialized
    if (!firebase.apps || !firebase.apps.length) {
      const config = getFirebaseConfig();
      firebase.initializeApp(config);
    }

    // 4. Initialize Auth instance
    if (!auth && typeof firebase.auth === 'function') {
      auth = firebase.auth();
    }

    return auth;
  })();

  try {
    return await firebaseAuthPromise;
  } catch (err) {
    firebaseAuthPromise = null;
    throw err;
  }
}

let appCheckPromise = null;
async function ensureFirebaseAppCheck() {
  if (appCheck) return appCheck;
  if (appCheckPromise) return appCheckPromise;

  appCheckPromise = (async () => {
    await ensureFirebaseAuth();

    if (typeof firebase === 'undefined' || typeof firebase.appCheck !== 'function') {
      await loadScriptAsync('https://www.gstatic.com/firebasejs/12.17.1/firebase-app-check-compat.js');
    }

    if (typeof firebase !== 'undefined' && typeof firebase.appCheck === 'function') {
      return initFirebaseAppCheck();
    }
    return null;
  })();

  try {
    return await appCheckPromise;
  } catch (e) {
    console.warn('[ADMIN AUTH] App Check initialization notice:', e);
    appCheckPromise = null;
    return null;
  }
}

let firestorePromise = null;
async function ensureFirestore() {
  await ensureFirebaseAuth();
  await ensureFirebaseAppCheck();

  if (db && typeof firebase !== 'undefined' && typeof firebase.firestore === 'function') {
    return db;
  }

  if (firestorePromise) {
    return firestorePromise;
  }

  firestorePromise = (async () => {
    if (typeof firebase === 'undefined' || typeof firebase.firestore !== 'function') {
      await loadScriptAsync('https://www.gstatic.com/firebasejs/12.17.1/firebase-firestore-compat.js');
    }
    if (typeof firebase !== 'undefined' && typeof firebase.firestore === 'function' && !db) {
      db = firebase.firestore();
      isFirebaseConnected = true;
    }
    return db;
  })();

  try {
    return await firestorePromise;
  } catch (err) {
    firestorePromise = null;
    throw err;
  }
}

let storagePromise = null;
async function ensureFirebaseStorage() {
  await ensureFirebaseAuth();
  await ensureFirebaseAppCheck();

  if (typeof firebase !== 'undefined' && typeof firebase.storage === 'function') {
    return firebase.storage();
  }

  if (storagePromise) {
    return storagePromise;
  }

  storagePromise = (async () => {
    if (typeof firebase === 'undefined' || typeof firebase.storage !== 'function') {
      await loadScriptAsync('https://www.gstatic.com/firebasejs/12.17.1/firebase-storage-compat.js');
    }
    if (typeof firebase !== 'undefined' && typeof firebase.storage === 'function') {
      return firebase.storage();
    }
    return null;
  })();

  try {
    return await storagePromise;
  } catch (err) {
    storagePromise = null;
    throw err;
  }
}

async function checkAdminPrivileges(user) {
  if (!user) return false;

  console.log('[ADMIN AUTH] privilege verification start');
  console.log('[ADMIN AUTH] current UID:', user.uid);

  // 1. Custom Claim Check
  try {
    const tokenResult = await user.getIdTokenResult(true);
    if (tokenResult && tokenResult.claims && tokenResult.claims.admin === true) {
      console.log('[ADMIN AUTH] final admin verified true (Custom Claim admin=true)');
      return true;
    }
  } catch (claimErr) {
    console.warn('[ADMIN AUTH] Custom claim check notice:', claimErr.code || claimErr.message || claimErr);
  }

  // 2. Firestore admins/{uid} document existence check (App Check loaded first)
  let adminDoc = null;
  try {
    const firestoreDb = await ensureFirestore();
    if (!firestoreDb) {
      throw new Error('Firestore DB instance could not be initialized');
    }
    adminDoc = await firestoreDb.collection('admins').doc(user.uid).get();
  } catch (docErr) {
    console.error('[ADMIN AUTH] privilege verification error:', docErr.code || docErr.message || docErr);
    throw docErr;
  }

  const docExists = !!(adminDoc && adminDoc.exists);
  console.log('[ADMIN AUTH] admins document result:', docExists);

  if (docExists) {
    console.log('[ADMIN AUTH] final admin verified true (admins document exists)');
    return true;
  }

  console.log('[ADMIN AUTH] final admin verified false');
  return false;
}

async function purgeAdminSession() {
  isAdminVerified = false;
  sessionStorage.removeItem('healim_admin_auth');
  sessionStorage.removeItem('healim_admin_user');
  localStorage.removeItem('healim_admin_logged');
  window.adminTargetModal = null;
  document.body.classList.remove('is-admin');
  updateAuthUI(null);
  if (auth && auth.currentUser) {
    try {
      await auth.signOut();
    } catch (e) {}
  }
}

let adminSessionVerificationPromise = null;
async function verifyExistingAdminSession() {
  if (adminSessionVerificationPromise) return adminSessionVerificationPromise;

  adminSessionVerificationPromise = (async () => {
    try {
      await ensureFirebaseAuth();
      await ensureFirestore();

      return new Promise((resolve) => {
        if (!auth) {
          resolve(false);
          return;
        }

        const unsubscribe = auth.onAuthStateChanged(async (user) => {
          unsubscribe();
          if (user) {
            try {
              const isVerified = await checkAdminPrivileges(user);
              if (isVerified) {
                isAdminVerified = true;
                sessionStorage.setItem('healim_admin_auth', 'true');
                sessionStorage.setItem('healim_admin_user', JSON.stringify({ name: '대표원장', email: user.email, isAdmin: true }));
                updateAuthUI({ name: '대표원장', email: user.email, isAdmin: true });
                resolve(true);
              } else {
                console.warn('[ADMIN AUTH] user is confirmed non-admin during session restore');
                await purgeAdminSession();
                resolve(false);
              }
            } catch (privErr) {
              // App Check or network error: preserve session, do NOT sign out
              console.warn('[ADMIN AUTH] privilege verification error during session restore:', privErr.code || privErr.message || privErr);
              isAdminVerified = false;
              document.body.classList.remove('is-admin');
              resolve(false);
            }
          } else {
            isAdminVerified = false;
            sessionStorage.removeItem('healim_admin_auth');
            sessionStorage.removeItem('healim_admin_user');
            localStorage.removeItem('healim_admin_logged');
            document.body.classList.remove('is-admin');
            updateAuthUI(null);
            resolve(false);
          }
        });
      });
    } catch (e) {
      console.warn('[ADMIN AUTH] session verification init notice:', e);
      isAdminVerified = false;
      document.body.classList.remove('is-admin');
      return false;
    }
  })();

  return adminSessionVerificationPromise;
}

async function handleDedicatedAdminLogin(e) {
  e.preventDefault();
  const emailInput = document.getElementById('admin-email');
  const pwdInput = document.getElementById('admin-direct-pwd');
  const errorEl = document.getElementById('admin-login-error');
  const submitBtn = document.getElementById('admin-login-btn');

  const email = emailInput ? emailInput.value.trim() : '';
  const password = pwdInput ? pwdInput.value.trim() : '';

  if (!email || !password) {
    if (errorEl) {
      errorEl.textContent = '관리자 이메일과 비밀번호를 모두 입력해주세요.';
      errorEl.style.display = 'block';
    }
    return;
  }

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="ph-bold ph-spinner ph-spin"></i> <span>인증 확인 중...</span>';
  }
  if (errorEl) errorEl.style.display = 'none';

  try {
    // 1. Ensure Firebase Auth and Firestore SDKs are loaded
    await ensureFirebaseAuth();
    await ensureFirestore();

    if (!auth) {
      throw new Error('Firebase Auth 모듈을 불러올 수 없습니다. 네트워크 연결을 확인해주세요.');
    }

    // Set SESSION persistence so login clears on browser close
    if (typeof firebase !== 'undefined' && firebase.auth && firebase.auth.Auth) {
      await auth.setPersistence(firebase.auth.Auth.Persistence.SESSION);
    }

    // 2. Firebase Authentication
    let userCredential = null;
    try {
      userCredential = await auth.signInWithEmailAndPassword(email, password);
      console.log('[ADMIN AUTH] Firebase login success');
    } catch (loginErr) {
      console.warn('[ADMIN AUTH] Firebase login fail:', loginErr.code || loginErr.message);
      throw loginErr;
    }

    const user = userCredential.user;

    // 3. Existing Admin Privilege Verification
    let isVerified = false;
    try {
      isVerified = await checkAdminPrivileges(user);
    } catch (verifyErr) {
      console.error('[ADMIN AUTH] privilege verification error:', verifyErr.code || verifyErr.message || verifyErr);
      if (errorEl) {
        errorEl.textContent = '관리자 권한 확인 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.';
        errorEl.style.display = 'block';
      }
      return;
    }

    if (!isVerified) {
      console.warn('[ADMIN AUTH] Confirmed non-admin account');
      await purgeAdminSession();
      if (errorEl) {
        errorEl.textContent = '관리자 권한이 등록되지 않은 계정입니다. 로그인 권한이 거부되었습니다.';
        errorEl.style.display = 'block';
      }
      return;
    }

    // 4. Verification Succeeded
    isAdminVerified = true;
    sessionStorage.setItem('healim_admin_auth', 'true');
    sessionStorage.setItem('healim_admin_user', JSON.stringify({ name: '대표원장', email: user.email, isAdmin: true }));
    localStorage.setItem('healim_admin_logged', 'true');
    updateAuthUI({ name: '대표원장', email: user.email, isAdmin: true });

    closeAuthModal();

    window.adminTargetModal = null; // Always clear after use

    const isAdminPage = window.location.pathname.startsWith('/admin');
    if (isAdminPage) {
      showAuthToast('👑 관리자 인증되었습니다. 관리자 센터로 이동합니다...');
      const loginCard = document.getElementById('admin-auth-login-card');
      const adminPanel = document.getElementById('admin-authenticated-panel');
      if (loginCard) loginCard.style.display = 'none';
      if (adminPanel) adminPanel.style.display = 'block';
      if (typeof listenToAdminInquiries === 'function') listenToAdminInquiries();
    } else {
      showAuthToast('👑 관리자 인증되었습니다.');
    }
  } catch (err) {
    console.error('[ADMIN AUTH ERROR]', err);
    isAdminVerified = false;
    if (errorEl) {
      let msg = '로그인에 실패했습니다.';
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        msg = '이메일 또는 비밀번호가 일치하지 않습니다.';
      } else if (err.message) {
        msg = err.message;
      }
      errorEl.textContent = msg;
      errorEl.style.display = 'block';
    }
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<span>관리자 로그인</span> <i class="ph-bold ph-arrow-right"></i>';
    }
  }
}

let activeSocialAuthPopup = null;
let activeSocialAuthCleanup = null;

async function handleSocialLogin(provider) {
  const providerName = provider === 'naver' ? '네이버' : '카카오';

  // 1. Read configuration flag injected by Hugo in <head>
  const isSocialAuthDeployed = !!(
    (typeof window.HEALIM_CONFIG !== 'undefined' && window.HEALIM_CONFIG.SOCIAL_AUTH_DEPLOYED) ||
    window.HEALIM_SOCIAL_AUTH_DEPLOYED === true
  );

  if (!isSocialAuthDeployed) {
    if (typeof showAuthToast === 'function') {
      showAuthToast('💡 네이버·카카오 간편 로그인은 현재 보안 연동 준비 중입니다. 현재는 이메일 회원가입 및 로그인을 이용해 주세요.');
    }
    const emailInput = document.getElementById('login-email');
    if (emailInput) {
      emailInput.focus();
    }
    return;
  }

  if (provider !== 'kakao' && provider !== 'naver') return;

  // 2. Prevent concurrent / duplicate popup launches
  if (activeSocialAuthPopup && !activeSocialAuthPopup.closed) {
    try {
      activeSocialAuthPopup.focus();
    } catch (e) {}
    if (typeof showAuthToast === 'function') {
      showAuthToast(`⚠️ 이미 ${providerName} 로그인 창이 열려 있습니다. 진행 중인 창에서 인증을 완료해 주세요.`);
    }
    return;
  }

  // Cleanup any leftover listener from previous attempts
  if (typeof activeSocialAuthCleanup === 'function') {
    activeSocialAuthCleanup(false);
  }

  // 3. SYNCHRONOUS POPUP INITIALIZATION (Directly within user click call-stack before any await)
  // Modern browsers (Chrome, Safari, Edge) discard user activation if window.open is called after an await.
  // Opening 'about:blank' synchronously guarantees the popup is never blocked.
  const width = 500;
  const height = 650;
  const left = Math.max(0, (window.screen.width - width) / 2);
  const top = Math.max(0, (window.screen.height - height) / 2);

  const popup = window.open(
    'about:blank',
    `${provider}_oauth_popup`,
    `width=${width},height=${height},top=${top},left=${left},scrollbars=yes,resizable=yes`
  );

  // Failure Case A: Browser Popup Blocked
  if (!popup || popup.closed || typeof popup.closed === 'undefined') {
    showAuthToast('⚠️ 브라우저에 의해 팝업이 차단되었습니다. 주소창의 팝업 차단을 해제한 후 다시 시도해 주세요.');
    return;
  }

  activeSocialAuthPopup = popup;

  // 4. Await Firebase Auth Initialization
  try {
    await ensureFirebaseAuth();
  } catch (e) {
    console.warn('[AUTH INIT NOTICE]', e);
  }

  // Failure Case B: Firebase Auth initialization failed
  if (!auth) {
    try { popup.close(); } catch (_) {}
    activeSocialAuthPopup = null;
    showAuthToast('⚠️ 인증 모듈을 초기화할 수 없습니다. 네트워크 연결을 확인한 후 다시 시도해 주세요.');
    return;
  }

  // Failure Case C: User closed blank popup while waiting for auth initialization
  if (popup.closed) {
    activeSocialAuthPopup = null;
    showAuthToast(`💡 ${providerName} 로그인 창이 닫혔습니다.`);
    return;
  }

  // 5. Strict postMessage & lifecycle validation (Success, Explicit Failure, User Cancel, Timeout)
  const expectedSuccessType = provider === 'kakao' ? 'KAKAO_AUTH_SUCCESS' : 'NAVER_AUTH_SUCCESS';
  const expectedErrorType = provider === 'kakao' ? 'KAKAO_AUTH_ERROR' : 'NAVER_AUTH_ERROR';
  let isMessageProcessed = false;
  let pollTimer = null;
  let graceTimer = null;
  let timeoutTimer = null;

  const cleanup = (shouldClosePopup = true) => {
    window.removeEventListener('message', onSocialAuthMessage);
    if (pollTimer) {
      clearInterval(pollTimer);
      pollTimer = null;
    }
    if (graceTimer) {
      clearTimeout(graceTimer);
      graceTimer = null;
    }
    if (timeoutTimer) {
      clearTimeout(timeoutTimer);
      timeoutTimer = null;
    }
    if (shouldClosePopup && activeSocialAuthPopup && !activeSocialAuthPopup.closed) {
      try {
        activeSocialAuthPopup.close();
      } catch (e) {}
    }
    activeSocialAuthPopup = null;
    activeSocialAuthCleanup = null;
  };
  activeSocialAuthCleanup = cleanup;

  const onSocialAuthMessage = async (event) => {
    // Condition 1: Whitelist of allowed Cloud Functions / Cloud Run and local emulator origins
    const allowedAuthOrigins = [
      'https://asia-northeast3-healimbd-b726f.cloudfunctions.net',
      'https://kakaoauthcallback-xhogzpofbq-du.a.run.app',
      'https://naverauthcallback-xhogzpofbq-du.a.run.app',
      'http://localhost:5001',
      'http://127.0.0.1:5001'
    ];

    if (!allowedAuthOrigins.includes(event.origin)) return;

    // Condition 2: Exact popup window instance check
    if (event.source !== popup) return;

    if (!event.data) return;

    // Condition 3A: Immediate error message handling from Cloud Functions
    if (event.data.type === expectedErrorType) {
      if (isMessageProcessed) return;
      isMessageProcessed = true;
      cleanup(true);
      const errCode = event.data.error;
      if (errCode === 'access_denied') {
        showAuthToast(`💡 ${providerName} 로그인이 취소되었습니다.`);
      } else if (errCode === 'state_mismatch') {
        showAuthToast(`❌ 보안 검증(CSRF state)에 실패했습니다. 다시 시도해 주세요.`);
      } else {
        showAuthToast(`❌ ${providerName} 로그인 처리 중 오류가 발생했습니다. 다시 시도해 주세요.`);
      }
      return;
    }

    // Condition 3B: Expected data payload & provider check
    if (event.data.type !== expectedSuccessType) return;
    if (event.data.provider !== provider) return;

    // Condition 4: Server state verification status check
    if (event.data.stateVerified !== true || event.data.status !== 'success') {
      if (isMessageProcessed) return;
      isMessageProcessed = true;
      cleanup(true);
      showAuthToast(`❌ ${providerName} 인증 상태 검증(CSRF)에 실패했습니다.`);
      return;
    }

    // Condition 5: Single execution guarantee - atomic flag set & immediate cleanup
    if (isMessageProcessed) return;
    isMessageProcessed = true;
    cleanup(true);

    // Condition 6: Custom Token validation & memory-only consumption
    let customToken = event.data.customToken;
    if (!customToken || typeof customToken !== 'string') {
      showAuthToast(`❌ ${providerName} 토큰 정보가 유효하지 않습니다.`);
      return;
    }

    try {
      // Memory-only sign-in: Never written to URL, localStorage, sessionStorage, or logs
      await auth.signInWithCustomToken(customToken);
      customToken = null; // Purge immediately from memory

      closeAuthModal();
      showAuthToast(`🎉 ${providerName} 회원 인증이 완료되었습니다! 모든 치료사례를 열람하실 수 있습니다.`);

      // Resume pending review reader if target exists
      const pendingTarget = sessionStorage.getItem('pendingReviewTarget');
      if (pendingTarget) {
        sessionStorage.removeItem('pendingReviewTarget');
        if (typeof openCustomCaseReader === 'function') {
          openCustomCaseReader(pendingTarget);
        }
      }
    } catch (err) {
      customToken = null;
      console.error(`[${providerName.toUpperCase()} AUTH ERROR]`, err.code || 'sign_in_failed');
      showAuthToast(`❌ ${providerName} 인증 처리 실패: 다시 시도해 주세요.`);
    }
  };

  // Register listener BEFORE redirecting popup location
  window.addEventListener('message', onSocialAuthMessage);

  // Poll for user manually closing the popup window with a minimum 1,500ms grace period
  pollTimer = setInterval(() => {
    if (popup.closed) {
      if (pollTimer) {
        clearInterval(pollTimer);
        pollTimer = null;
      }
      if (!isMessageProcessed && !graceTimer) {
        graceTimer = setTimeout(() => {
          graceTimer = null;
          if (!isMessageProcessed) {
            cleanup(false);
            showAuthToast(`💡 ${providerName} 로그인 창이 닫혔습니다.`);
          }
        }, 1500);
      }
    }
  }, 500);

  // 5 minutes timeout guard
  timeoutTimer = setTimeout(() => {
    if (!isMessageProcessed) {
      cleanup(true);
      showAuthToast(`⏱️ ${providerName} 로그인 대기 시간이 초과되었습니다. 다시 시도해 주세요.`);
    }
  }, 5 * 60 * 1000);

  // 6. Resolve HTTPS start endpoint and redirect popup location
  const currentOrigin = window.location.origin;
  const baseEndpoint = provider === 'kakao'
    ? (window.HEALIM_KAKAO_AUTH_START_URL || 'https://asia-northeast3-healimbd-b726f.cloudfunctions.net/kakaoAuthStart')
    : (window.HEALIM_NAVER_AUTH_START_URL || 'https://asia-northeast3-healimbd-b726f.cloudfunctions.net/naverAuthStart');

  // Securely pass origin query param (server strictly validates against ALLOWED_ORIGINS)
  let targetUrl = baseEndpoint;
  try {
    const parsed = new URL(baseEndpoint, window.location.href);
    parsed.searchParams.set('origin', currentOrigin);
    targetUrl = parsed.toString();
  } catch (e) {
    targetUrl = `${baseEndpoint}?origin=${encodeURIComponent(currentOrigin)}`;
  }

  try {
    popup.location.href = targetUrl;
  } catch (e) {
    try {
      popup.location = targetUrl;
    } catch (_) {}
  }

  showAuthToast(`${providerName} 로그인 창이 열렸습니다. 인증을 진행해 주세요.`);
}

async function handleEmailLogin(e) {
  e.preventDefault();
  const emailInput = document.getElementById('login-email');
  const passwordInput = document.getElementById('login-password');
  const errorEl = document.getElementById('login-error');
  const submitBtn = document.getElementById('btn-login-submit') || e.target.querySelector('button[type="submit"]');

  const email = emailInput ? emailInput.value.trim() : '';
  const password = passwordInput ? passwordInput.value.trim() : '';

  if (!email || !password) {
    if (errorEl) {
      errorEl.textContent = '이메일과 비밀번호를 모두 입력해 주세요.';
      errorEl.style.display = 'block';
    }
    return;
  }

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="ph-bold ph-spinner ph-spin"></i> <span>로그인 중...</span>';
  }
  if (errorEl) errorEl.style.display = 'none';

  try {
    await ensureFirebaseAuth();
    if (!auth) throw new Error('Firebase Auth 모듈을 불러올 수 없습니다.');

    // Real Firebase Email Login
    await auth.signInWithEmailAndPassword(email, password);
    closeAuthModal();
    showAuthToast('🎉 로그인되었습니다.');
  } catch (err) {
    console.warn('[EMAIL LOGIN FAIL]', err.code || err.message);
    if (errorEl) {
      let msg = '로그인에 실패했습니다. 이메일과 비밀번호를 확인해 주세요.';
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        msg = '이메일 또는 비밀번호가 일치하지 않습니다.';
      } else if (err.code === 'auth/invalid-email') {
        msg = '올바른 이메일 형식을 입력해 주세요.';
      } else if (err.code === 'auth/too-many-requests') {
        msg = '너무 많은 로그인 시도가 감지되었습니다. 잠시 후 다시 시도해 주세요.';
      }
      errorEl.textContent = msg;
      errorEl.style.display = 'block';
    }
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<span>로그인하고 치료수기 열람하기</span> <i class="ph-bold ph-arrow-right"></i>';
    }
  }
}

async function handleEmailSignup(e) {
  e.preventDefault();
  const nameInput = document.getElementById('signup-name');
  const emailInput = document.getElementById('signup-email');
  const passwordInput = document.getElementById('signup-password');
  const errorEl = document.getElementById('signup-error');
  const submitBtn = e.target.querySelector('button[type="submit"]');

  const name = nameInput ? nameInput.value.trim() : '회원';
  const email = emailInput ? emailInput.value.trim() : '';
  const password = passwordInput ? passwordInput.value.trim() : '';

  if (!email || !password) {
    if (errorEl) {
      errorEl.textContent = '이메일과 비밀번호를 모두 입력해 주세요.';
      errorEl.style.display = 'block';
    }
    return;
  }

  if (password.length < 6) {
    if (errorEl) {
      errorEl.textContent = '비밀번호는 최소 6자리 이상이어야 합니다.';
      errorEl.style.display = 'block';
    }
    return;
  }

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="ph-bold ph-spinner ph-spin"></i> <span>가입 처리 중...</span>';
  }
  if (errorEl) errorEl.style.display = 'none';

  try {
    await ensureFirebaseAuth();
    if (!auth) throw new Error('Firebase Auth 모듈을 불러올 수 없습니다.');

    const userCred = await auth.createUserWithEmailAndPassword(email, password);
    if (name && userCred.user && typeof userCred.user.updateProfile === 'function') {
      await userCred.user.updateProfile({ displayName: name });
    }
    closeAuthModal();
    showAuthToast(`🎉 회원가입이 완료되었습니다! ${name}님 환영합니다.`);
  } catch (err) {
    console.warn('[EMAIL SIGNUP FAIL]', err.code || err.message);
    if (errorEl) {
      let msg = '회원가입에 실패했습니다.';
      if (err.code === 'auth/email-already-in-use') {
        msg = '이미 가입된 이메일 주소입니다. 로그인 탭을 이용해 주세요.';
      } else if (err.code === 'auth/invalid-email') {
        msg = '올바른 이메일 형식을 입력해 주세요.';
      } else if (err.code === 'auth/weak-password') {
        msg = '비밀번호는 최소 6자리 이상이어야 합니다.';
      }
      errorEl.textContent = msg;
      errorEl.style.display = 'block';
    }
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<span>회원가입 완료 &amp; 수기 열람</span> <i class="ph-bold ph-check"></i>';
    }
  }
}

async function logoutUser() {
  try {
    await ensureFirebaseAuth();
    if (auth) {
      await auth.signOut();
    }
  } catch (e) {
    console.warn('Firebase signOut notice:', e);
  }
  isAdminVerified = false;
  window.adminTargetModal = null;
  localStorage.removeItem('healim_auth_user');
  sessionStorage.removeItem('healim_admin_auth');
  sessionStorage.removeItem('healim_admin_user');
  sessionStorage.removeItem('pendingReviewTarget');
  localStorage.removeItem('healim_admin_logged');
  document.body.classList.remove('is-admin');
  updateAuthUI(null);

  if (typeof revokeActiveReviewBlobUrl === 'function') {
    revokeActiveReviewBlobUrl();
  }
  if (typeof closeCustomCaseReader === 'function') {
    closeCustomCaseReader();
  }
  showAuthToast('로그아웃 되었습니다.');
  if (typeof renderInquiryList === 'function') {
    renderInquiryList();
  }
  if (currentOpenedInquiryId) {
    openInquiryDetailModal(currentOpenedInquiryId);
  }
}

function updateAuthUI(user) {
  const isAdmin = !!(user && user.isAdmin && isAdminVerified);
  document.body.classList.toggle('is-admin', isAdmin);
  for (const id of ['inquiry-admin-controls', 'standalone-inquiry-admin-controls']) {
    const controls = document.getElementById(id);
    if (controls) controls.style.display = isAdmin ? 'flex' : 'none';
  }
  console.log('[ADMIN AUTH] UI update: isAdmin =', isAdmin);

  const headerLoginBtn = document.getElementById('btn-header-login');
  const headerUserBadge = document.getElementById('header-user-badge');
  const loggedUserName = document.getElementById('logged-user-name');

  const drawerGuestBox = document.getElementById('drawer-guest-box');
  const drawerUserBox = document.getElementById('drawer-user-box');
  const drawerLoggedUserName = document.getElementById('drawer-logged-user-name');

  const protectedWrapper = document.getElementById('case-protected-wrapper');
  const unlockedBanner = document.getElementById('case-unlocked-banner');
  const unlockedUserName = document.getElementById('unlocked-user-name');

  const isAuthorized = !!user;
  let displayName = (user && user.name) || (isAdmin ? '대표원장' : '회원');
  let headerDisplayName = displayName;
  if (headerDisplayName === '카카오 인증회원') {
    headerDisplayName = '카카오 회원';
  } else if (headerDisplayName === '네이버 인증회원') {
    headerDisplayName = '네이버 회원';
  }

  if (isAuthorized) {
    // Header state
    if (headerLoginBtn) headerLoginBtn.style.display = 'none';
    if (headerUserBadge) headerUserBadge.style.display = 'inline-flex';
    if (loggedUserName) loggedUserName.textContent = headerDisplayName;

    // Mobile drawer state
    if (drawerGuestBox) drawerGuestBox.style.display = 'none';
    if (drawerUserBox) drawerUserBox.style.display = 'flex';
    if (drawerLoggedUserName) drawerLoggedUserName.textContent = displayName;

    // Protected case single page unlock
    if (protectedWrapper) {
      protectedWrapper.classList.remove('is-locked');
    }
    if (unlockedBanner) {
      unlockedBanner.style.display = 'flex';
    }
    if (unlockedUserName) {
      unlockedUserName.textContent = displayName;
    }
    // Start Treatment Reviews Sync & Migration UI
    if (typeof startTreatmentReviewsSync === 'function') {
      startTreatmentReviewsSync();
    }
    if (isAdmin && typeof checkAndRenderMigrationUI === 'function') {
      checkAndRenderMigrationUI();
    }
  } else {
    // Header state
    if (headerLoginBtn) headerLoginBtn.style.display = 'inline-flex';
    if (headerUserBadge) headerUserBadge.style.display = 'none';

    // Mobile drawer state
    if (drawerGuestBox) drawerGuestBox.style.display = 'block';
    if (drawerUserBox) drawerUserBox.style.display = 'none';

    // Protected case single page lock
    if (protectedWrapper) {
      protectedWrapper.classList.add('is-locked');
    }
    if (unlockedBanner) {
      unlockedBanner.style.display = 'none';
    }

    // Stop Treatment Reviews Sync & Hide Migration UI
    if (typeof stopTreatmentReviewsSync === 'function') {
      stopTreatmentReviewsSync();
    }
  }
}

// Simple Toast Notification
function showAuthToast(message) {
  let toast = document.getElementById('auth-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'auth-toast';
    toast.className = 'auth-toast';
    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.classList.add('show');

  setTimeout(() => {
    toast.classList.remove('show');
  }, 3500);
}

// ==========================================================================
// 10. Admin Direct Case Writer & Reader (관리자 직접 글쓰기 및 사진 업로드 시스템)
// ==========================================================================
let currentUploadedImageDataUrl = '';
let currentOpenedCustomCaseId = null;

const CATEGORY_NAME_MAP = {
  tic: '소아 틱장애',
  adhd: '소아·성인 ADHD',
  panic: '공황장애',
  anxiety: '불안장애·공포증',
  sleep: '수면·불면증',
  autonomic: '자율신경실조증',
  hyperhidrosis: '다한증',
  ibs: '과민성대장증후군',
  syncope: '어지럼증·실신',
  etc: '기타 신경정신'
};

function isUserAdmin() {
  return !!(
    auth &&
    auth.currentUser &&
    isAdminVerified === true
  );
}

function initAdminCaseWriter() {
  renderCustomCasesToList();
  if (typeof startTreatmentReviewsSync === 'function') {
    startTreatmentReviewsSync();
  }
}

async function openAdminCaseWriter() {
  if (isUserAdmin()) {
    openAdminWriterModal();
    return;
  }

  // If sessionStorage hint is present, wait for in-flight verification
  if (sessionStorage.getItem('healim_admin_auth') === 'true') {
    if (adminSessionVerificationPromise) {
      await adminSessionVerificationPromise;
      if (isUserAdmin()) {
        openAdminWriterModal();
        return;
      }
    }
  }

  // Open Firebase admin login directly
  openAuthModal('admin');
}

function openAdminAuthModal(targetType = 'case') {
  window.adminTargetModal = targetType;
  // Legacy bypass: directly open real auth modal in admin mode
  openAuthModal('admin');
}

function closeAdminAuthModal() {
  const modal = document.getElementById('admin-auth-modal');
  if (modal) {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }
}

function handleAdminAuthSubmit(e) {
  e.preventDefault();
  closeAdminAuthModal();
  openAuthModal('admin');
}

function openAdminWriterModal() {
  const modal = document.getElementById('admin-case-writer-modal');
  if (modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    loadCaseDraft();
    setupCaseAutoSave();
  }
}

function closeAdminWriterModal() {
  const modal = document.getElementById('admin-case-writer-modal');
  if (modal) {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }
}

let caseAutoSaveBound = false;
function setupCaseAutoSave() {
  if (caseAutoSaveBound) return;
  caseAutoSaveBound = true;
  const form = document.getElementById('admin-case-write-form');
  if (!form) return;

  const debouncedSave = debounce(() => {
    saveCaseDraft();
  }, 1000);

  form.addEventListener('input', debouncedSave);
}

const QUESTION_TEMPLATE = [
  {
    id: 'q1',
    num: '01',
    question: '치료 받기 전 증상들로 인해 얼마나 힘들었는지 구체적으로 적어주세요.'
  },
  {
    id: 'q2',
    num: '02',
    question: '치료받기 전과 비교해 나아진 몸상태에 대해 적어주세요.'
  },
  {
    id: 'q3',
    num: '03',
    question: '비슷한 질환을 앓고 계신 환자들에게 하고싶은 말이 있으면 적어주세요.'
  }
];

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function parseLegacyContentToQuestions(rawContent) {
  if (!rawContent || typeof rawContent !== 'string') return null;

  // Strict semantic keyword verification for all 3 questions
  const hasQ1 = /(?:치료\s*받기\s*전\s*증상|얼마나\s*힘들었는지)/i.test(rawContent);
  const hasQ2 = /(?:치료받기\s*전과\s*비교|나아진\s*몸\s*상태|나아진\s*몸상태)/i.test(rawContent);
  const hasQ3 = /(?:비슷한\s*질환|환자들에게\s*하고\s*싶은\s*말|하고싶은\s*말)/i.test(rawContent);

  if (!hasQ1 || !hasQ2 || !hasQ3) {
    return null; // Require all 3 questions to avoid false positive separation
  }

  // Check for clear headers (e.g. ### 1. or 1. or Q1)
  const q1Regex = /(?:###\s*)?(?:1\.|Q1[\.:]?)\s*[^\n]*(?:치료\s*받기\s*전\s*증상|얼마나\s*힘들었는지)[^\n]*/i;
  const q2Regex = /(?:###\s*)?(?:2\.|Q2[\.:]?)\s*[^\n]*(?:비교해\s*나아진|나아진\s*몸)[^\n]*/i;
  const q3Regex = /(?:###\s*)?(?:3\.|Q3[\.:]?)\s*[^\n]*(?:비슷한\s*질환|하고\s*싶은\s*말|하고싶은\s*말)[^\n]*/i;

  const m1 = rawContent.match(q1Regex);
  const m2 = rawContent.match(q2Regex);
  const m3 = rawContent.match(q3Regex);

  if (!m1 || !m2 || !m3) return null;

  const idx1 = rawContent.indexOf(m1[0]);
  const idx2 = rawContent.indexOf(m2[0]);
  const idx3 = rawContent.indexOf(m3[0]);

  if (idx1 === -1 || idx2 === -1 || idx3 === -1 || !(idx1 < idx2 && idx2 < idx3)) {
    return null;
  }

  const rawAns1 = rawContent.slice(idx1 + m1[0].length, idx2);
  const rawAns2 = rawContent.slice(idx2 + m2[0].length, idx3);
  const rawAns3 = rawContent.slice(idx3 + m3[0].length);

  function cleanAnswer(str) {
    return str
      .replace(/^---+$/gm, '')
      .replace(/^[>#\s]+/gm, '')
      .trim();
  }

  const ans1 = cleanAnswer(rawAns1);
  const ans2 = cleanAnswer(rawAns2);
  const ans3 = cleanAnswer(rawAns3);

  if (!ans1 && !ans2 && !ans3) return null;

  return { q1: ans1, q2: ans2, q3: ans3 };
}

function parsePublicSummaryParts(item) {
  if (!item) return { titleRole: '', descRole: '' };

  // Explicit policy: Only use verified publicSummary field
  // (item.summary is NEVER used as an unvetted direct fallback on production)
  const raw = (item.publicSummary && typeof item.publicSummary === 'string') ? item.publicSummary.trim() : '';
  if (!raw) return { titleRole: '', descRole: '' };

  const clean = raw.replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!clean) return { titleRole: '', descRole: '' };

  // Match first complete sentence ending in ., !, or ? followed by space, newline, or end
  const match = clean.match(/^([^.!?]+[.!?]+)(?:\s+(.*))?$/);
  if (match) {
    const first = match[1].trim();
    let rest = (match[2] || '').trim();

    // Deduplication check: if rest equals first sentence or starts with it, strip it
    if (rest === first) {
      rest = '';
    } else if (rest.startsWith(first)) {
      rest = rest.slice(first.length).trim();
    }

    return {
      titleRole: first,
      descRole: rest
    };
  }

  // Single sentence without terminator
  return {
    titleRole: clean,
    descRole: ''
  };
}

function getCaseSummaryPreview(item) {
  const parts = parsePublicSummaryParts(item);
  return parts.descRole || '';
}

function getQuestionIcon(numOrId) {
  const s = String(numOrId || '').toLowerCase();
  if (s.includes('1') || s.includes('q1')) return '<i class="ph-bold ph-clipboard-text"></i>';
  if (s.includes('2') || s.includes('q2')) return '<i class="ph-bold ph-brain"></i>';
  if (s.includes('3') || s.includes('q3')) return '<i class="ph-bold ph-chat-circle-dots"></i>';
  return '<i class="ph-bold ph-check-circle"></i>';
}

function renderCustomCaseBody(item) {
  if (!item) return '';

  // 1. Single source of truth: structured sections
  if (item.sections && Array.isArray(item.sections) && item.sections.length > 0) {
    return `
      <div class="case-structured-container">
        ${item.sections.map((sec, idx) => {
          const tpl = QUESTION_TEMPLATE.find(q => q.id === sec.id) || QUESTION_TEMPLATE[idx] || {
            num: String(idx + 1).padStart(2, '0'),
            question: sec.question || `질문 ${idx + 1}`
          };
          const answer = sec.answer || '';
          const icon = getQuestionIcon(tpl.num || sec.id || idx + 1);
          return `
            <div class="case-display-section" data-section-id="${sec.id || idx}">
              <div class="case-section-head">
                <div class="section-badge-group">
                  <span class="section-num-badge">${tpl.num}</span>
                  <span class="section-head-icon">${icon}</span>
                  <h4 class="section-question-title">${escapeHtml(tpl.question)}</h4>
                </div>
                <i class="ph-bold ph-quotes case-quote-icon"></i>
              </div>
              <div class="case-section-body">
                <div class="case-section-answer">${escapeHtml(answer)}</div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  // 2. Safe parse for legacy content matching the 3 questions
  if (item.content) {
    const parsed = parseLegacyContentToQuestions(item.content);
    if (parsed) {
      return `
        <div class="case-structured-container">
          <div class="case-display-section" data-section-id="q1">
            <div class="case-section-head">
              <div class="section-badge-group">
                <span class="section-num-badge">01</span>
                <span class="section-head-icon"><i class="ph-bold ph-clipboard-text"></i></span>
                <h4 class="section-question-title">${escapeHtml(QUESTION_TEMPLATE[0].question)}</h4>
              </div>
              <i class="ph-bold ph-quotes case-quote-icon"></i>
            </div>
            <div class="case-section-body">
              <div class="case-section-answer">${escapeHtml(parsed.q1)}</div>
            </div>
          </div>
          <div class="case-display-section" data-section-id="q2">
            <div class="case-section-head">
              <div class="section-badge-group">
                <span class="section-num-badge">02</span>
                <span class="section-head-icon"><i class="ph-bold ph-brain"></i></span>
                <h4 class="section-question-title">${escapeHtml(QUESTION_TEMPLATE[1].question)}</h4>
              </div>
              <i class="ph-bold ph-quotes case-quote-icon"></i>
            </div>
            <div class="case-section-body">
              <div class="case-section-answer">${escapeHtml(parsed.q2)}</div>
            </div>
          </div>
          <div class="case-display-section" data-section-id="q3">
            <div class="case-section-head">
              <div class="section-badge-group">
                <span class="section-num-badge">03</span>
                <span class="section-head-icon"><i class="ph-bold ph-chat-circle-dots"></i></span>
                <h4 class="section-question-title">${escapeHtml(QUESTION_TEMPLATE[2].question)}</h4>
              </div>
              <i class="ph-bold ph-quotes case-quote-icon"></i>
            </div>
            <div class="case-section-body">
              <div class="case-section-answer">${escapeHtml(parsed.q3)}</div>
            </div>
          </div>
        </div>
      `;
    }

    // 3. Fallback for unparseable free-form content: preserve raw content
    return `
      <div class="case-legacy-container">
        <div class="case-legacy-body">${escapeHtml(item.content)}</div>
      </div>
    `;
  }

  return '<div class="case-empty-body">작성된 본문 내용이 없습니다.</div>';
}

function saveCaseDraft() {
  const cat = document.getElementById('case-input-category')?.value || '';
  const startMonth = document.getElementById('case-input-start-month')?.value || '';
  const endMonth = document.getElementById('case-input-end-month')?.value || '';
  const q1 = document.getElementById('case-input-q1')?.value || '';
  const q2 = document.getElementById('case-input-q2')?.value || '';
  const q3 = document.getElementById('case-input-q3')?.value || '';
  const hashtags = document.getElementById('case-input-hashtags')?.value || '';

  if (!q1 && !q2 && !q3 && !startMonth && !hashtags && !currentUploadedImageDataUrl) return;

  const draft = {
    category: cat,
    startMonth: startMonth,
    endMonth: endMonth,
    questionSetVersion: 1,
    sections: [
      { id: 'q1', answer: q1 },
      { id: 'q2', answer: q2 },
      { id: 'q3', answer: q3 }
    ],
    hashtags: hashtags,
    image: currentUploadedImageDataUrl || '',
    savedAt: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })
  };
  localStorage.setItem('healim_draft_case', JSON.stringify(draft));
}

function saveCaseDraftManual() {
  saveCaseDraft();
  showAuthToast('💾 치료사례 작성 내용이 임시저장되었습니다.');
}

function loadCaseDraft() {
  const draftStr = localStorage.getItem('healim_draft_case');
  if (!draftStr) return;
  try {
    const draft = JSON.parse(draftStr);
    const hasAnswers = draft.sections && draft.sections.some(s => s.answer && s.answer.trim());
    if (!hasAnswers && !draft.content && !draft.startMonth && !draft.image && !draft.hashtags) return;

    if (draft.category) {
      const catEl = document.getElementById('case-input-category');
      if (catEl) catEl.value = draft.category;
    }
    if (draft.startMonth) {
      const el = document.getElementById('case-input-start-month');
      if (el) el.value = draft.startMonth;
    }
    if (draft.endMonth) {
      const el = document.getElementById('case-input-end-month');
      if (el) el.value = draft.endMonth;
    }

    if (draft.sections && Array.isArray(draft.sections)) {
      draft.sections.forEach(s => {
        const el = document.getElementById(`case-input-${s.id}`);
        if (el) el.value = s.answer || '';
      });
    } else if (draft.content) {
      const parsed = parseLegacyContentToQuestions(draft.content);
      if (parsed) {
        const q1El = document.getElementById('case-input-q1');
        const q2El = document.getElementById('case-input-q2');
        const q3El = document.getElementById('case-input-q3');
        if (q1El) q1El.value = parsed.q1 || '';
        if (q2El) q2El.value = parsed.q2 || '';
        if (q3El) q3El.value = parsed.q3 || '';
      } else {
        const q1El = document.getElementById('case-input-q1');
        if (q1El) q1El.value = draft.content;
      }
    }

    if (draft.hashtags) {
      const el = document.getElementById('case-input-hashtags');
      if (el) el.value = draft.hashtags;
    }
    if (draft.image) {
      currentUploadedImageDataUrl = draft.image;
      const imgEl = document.getElementById('case-preview-img');
      const promptEl = document.getElementById('uploader-prompt');
      const previewEl = document.getElementById('uploader-preview');
      if (imgEl) imgEl.src = draft.image;
      if (promptEl) promptEl.style.display = 'none';
      if (previewEl) previewEl.style.display = 'flex';
    }
    updateDurationCalcPreview();
    showAuthToast(`📝 [${draft.savedAt || '이전'}] 임시저장된 치료사례를 불러왔습니다.`);
  } catch (e) {}
}

function clearCaseDraft() {
  localStorage.removeItem('healim_draft_case');
}

function handleCasePhotoSelect(e) {
  const file = e.target.files[0];
  if (!file) return;

  if (!file.type.startsWith('image/')) {
    alert('이미지 파일(JPG, PNG 등)만 첨부할 수 있습니다.');
    return;
  }

  const reader = new FileReader();
  reader.onload = function(evt) {
    currentUploadedImageDataUrl = evt.target.result;
    const promptEl = document.getElementById('uploader-prompt');
    const previewEl = document.getElementById('uploader-preview');
    const imgEl = document.getElementById('case-preview-img');

    if (imgEl) imgEl.src = currentUploadedImageDataUrl;
    if (promptEl) promptEl.style.display = 'none';
    if (previewEl) previewEl.style.display = 'flex';
    saveCaseDraft();
  };
  reader.readAsDataURL(file);
}

function removeCasePhoto() {
  currentUploadedImageDataUrl = '';
  const fileInput = document.getElementById('case-photo-file-input');
  const promptEl = document.getElementById('uploader-prompt');
  const previewEl = document.getElementById('uploader-preview');
  const imgEl = document.getElementById('case-preview-img');

  if (fileInput) fileInput.value = '';
  if (imgEl) imgEl.src = '';
  if (promptEl) promptEl.style.display = 'flex';
  if (previewEl) previewEl.style.display = 'none';
  saveCaseDraft();
}

function calculateDurationText(startMonthStr, endMonthStr) {
  if (!startMonthStr || !endMonthStr) return '';
  const [startYear, startMonth] = startMonthStr.split('-').map(Number);
  const [endYear, endMonth] = endMonthStr.split('-').map(Number);

  const totalMonths = (endYear - startYear) * 12 + (endMonth - startMonth) + 1;
  if (totalMonths <= 0) {
    return `${startYear}.${String(startMonth).padStart(2, '0')}`;
  }

  const years = Math.floor(totalMonths / 12);
  const remainingMonths = totalMonths % 12;

  let totalSpan = '';
  if (years > 0 && remainingMonths > 0) {
    totalSpan = `${years}년 ${remainingMonths}개월`;
  } else if (years > 0) {
    totalSpan = `${years}년`;
  } else {
    totalSpan = `${remainingMonths}개월`;
  }

  const formattedStart = `${startYear}.${String(startMonth).padStart(2, '0')}`;
  const formattedEnd = `${endYear}.${String(endMonth).padStart(2, '0')}`;

  return `${formattedStart} ~ ${formattedEnd} (총 ${totalSpan})`;
}

function updateDurationCalcPreview() {
  const startMonthEl = document.getElementById('case-input-start-month');
  const endMonthEl = document.getElementById('case-input-end-month');
  const previewEl = document.getElementById('duration-calc-preview');
  if (!startMonthEl || !endMonthEl || !previewEl) return;

  const startVal = startMonthEl.value;
  const endVal = endMonthEl.value;

  if (startVal && endVal) {
    const formatted = calculateDurationText(startVal, endVal);
    const match = formatted.match(/\(총 [^)]+\)/);
    if (match) {
      previewEl.textContent = `✨ ${match[0].replace(/[()]/g, '')}`;
      previewEl.classList.add('calculated');
    } else {
      previewEl.textContent = '총 기간 자동 계산';
      previewEl.classList.remove('calculated');
    }
  } else {
    previewEl.textContent = '총 기간 자동 계산';
    previewEl.classList.remove('calculated');
  }
}

function parseHashtags(rawInput) {
  if (!rawInput) return [];
  if (Array.isArray(rawInput)) return rawInput;
  return rawInput
    .split(/[\s,]+/)
    .map(tag => tag.trim().replace(/^#+/, ''))
    .filter(tag => tag.length > 0)
    .map(tag => '#' + tag);
}

function renderHashtagPills(hashtags) {
  if (!hashtags) return '';
  const list = Array.isArray(hashtags) ? hashtags : parseHashtags(hashtags);
  if (!list.length) return '';
  return `
    <div class="hashtag-pill-group">
      ${list.map(tag => `<span class="hashtag-pill">${tag}</span>`).join('')}
    </div>
  `;
}

const STATIC_REVIEW_PREVIEWS = [
  {
    id: 'legacy_custom-1788853493974',
    reviewId: 'legacy_custom-1788853493974',
    category: 'autonomic',
    categoryName: '자율신경실조증',
    duration: '2024.02 ~ 2024.08 (총 7개월)',
    date: '2026-09-08',
    title: '가슴 두근거림으로 잠을 자기 어려움',
    summary: '가슴 두근거림으로 잠을 자기 어려움 식욕이 없고 소화불량 오한, 미열이 지속됨 두통과 어지러움 끊어지지 않는 생각과 걱정, 스트레스',
    previewUrl: '/images/reviews/previews/legacy_custom-1788853493974.png',
    hashtags: ['#자율신경실조증', '#불안장애', '#불면증']
  },
  {
    id: 'legacy_custom-1788853741152',
    reviewId: 'legacy_custom-1788853741152',
    category: 'panic',
    categoryName: '공황장애',
    duration: '2025.04 ~ 2025.11 (총 8개월)',
    date: '2026-09-08',
    title: '운전을 하기 힘들었고 사고날거 같은 두려움이 있었다.',
    summary: '운전을 하기 힘들었고 사고날거 같은 두려움이 있었다. 밖에 나가기가 힘들고 집에만 있고 싶었다. 약속을 잡을 수도 없었고 일상생활이 불가능해질 거 같았다.',
    previewUrl: '/images/reviews/previews/legacy_custom-1788853741152.png',
    hashtags: ['#공황장애', '#불안장애']
  },
  {
    id: 'legacy_custom-1788853924135',
    reviewId: 'legacy_custom-1788853924135',
    category: 'hyperhidrosis',
    categoryName: '다한증',
    duration: '2020.10 ~ 2021.02 (총 5개월)',
    date: '2026-09-08',
    title: '손발 시림 증상',
    summary: '손발 시림 증상 학업 중 땀으로 노트가 젖음',
    previewUrl: '/images/reviews/previews/legacy_custom-1788853924135.png',
    hashtags: ['#다한증', '#손다한증']
  },
  {
    id: 'legacy_custom-1788854026332',
    reviewId: 'legacy_custom-1788854026332',
    category: 'sleep',
    categoryName: '수면·불면증',
    duration: '2023.12 ~ 2024.05 (총 6개월)',
    date: '2026-09-08',
    title: '잠 들기 전 심장이 빨리 뒤어 그 뒤로 잠이 안듬',
    summary: '잠 들기 전 심장이 빨리 뒤어 그 뒤로 잠이 안듬',
    previewUrl: '/images/reviews/previews/legacy_custom-1788854026332.png',
    hashtags: ['#불면증', '#수면장애', '#심장두근거림']
  },
  {
    id: 'legacy_custom-1788854170617',
    reviewId: 'legacy_custom-1788854170617',
    category: 'anxiety',
    categoryName: '불안장애·공포증',
    duration: '2019.05 ~ 2020.09 (총 1년 5개월)',
    date: '2026-09-08',
    title: '시도때도 없이 불안함이 가득해져 일상생활에 불편함을 겼었다',
    summary: '시도때도 없이 불안함이 가득해져 일상생활에 불편함을 겼었다',
    previewUrl: '/images/reviews/previews/legacy_custom-1788854170617.png',
    hashtags: ['#불안장애', '#불안함']
  },
  {
    id: 'legacy_custom-1788854289740',
    reviewId: 'legacy_custom-1788854289740',
    category: 'etc',
    categoryName: '기타 신경정신',
    duration: '2024.05 ~ 2024.07 (총 3개월)',
    date: '2026-09-08',
    title: '가슴이 답답하고 숨쉬기가 어려웠음',
    summary: '가슴이 답답하고 숨쉬기가 어려웠음 기운이 많이 소진 되었음 우울 하였음',
    previewUrl: '/images/reviews/previews/legacy_custom-1788854289740.png',
    hashtags: ['#화병', '#가슴답답함', '#우울증', '#무기력증']
  },
  {
    id: 'legacy_custom-1788854418794',
    reviewId: 'legacy_custom-1788854418794',
    category: 'tic',
    categoryName: '소아 틱장애',
    duration: '2019.12 ~ 2020.10 (총 11개월)',
    date: '2026-09-08',
    title: '음성, 행동 틱이 심해지고 있었음',
    summary: '음성, 행동 틱이 심해지고 있었음 하루내 여러번, 학기초나 학원 등 노출시 증상 악화',
    previewUrl: '/images/reviews/previews/legacy_custom-1788854418794.png',
    hashtags: ['#틱장애', '#음성틱', '#행동틱']
  }
];

let treatmentReviewsUnsubscribe = null;
let firestoreReviewPreviews = [...STATIC_REVIEW_PREVIEWS];
let firestoreTreatmentReviews = [...STATIC_REVIEW_PREVIEWS];
const reviewDetailCache = new Map();
let activeReviewBlobUrl = null;

function revokeActiveReviewBlobUrl() {
  if (activeReviewBlobUrl) {
    try {
      URL.revokeObjectURL(activeReviewBlobUrl);
    } catch (e) {}
    activeReviewBlobUrl = null;
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', revokeActiveReviewBlobUrl);
}

const OFFICIAL_STREAM_PROD_URL = 'https://asia-northeast3-healimbd-b726f.cloudfunctions.net/streamReviewOriginal';
const OFFICIAL_STREAM_EMULATOR_URL = 'http://127.0.0.1:5001/healimbd-b726f/asia-northeast3/streamReviewOriginal';

function getStreamReviewOriginalUrl() {
  if (typeof window !== 'undefined') {
    const hostname = window.location && typeof window.location.hostname === 'string' ? window.location.hostname.toLowerCase() : '';
    // 1. Production domain and any non-localhost strictly use production endpoint
    if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
      return OFFICIAL_STREAM_PROD_URL;
    }
    // 2. On localhost/127.0.0.1 only, switch to production endpoint if boolean flag is strictly true
    if (window.HEALIM_USE_PROD_STREAM_ON_LOCALHOST === true) {
      return OFFICIAL_STREAM_PROD_URL;
    }
    // 3. Default on localhost is official local Emulator endpoint
    return OFFICIAL_STREAM_EMULATOR_URL;
  }
  return OFFICIAL_STREAM_PROD_URL;
}

async function resolveReviewImageUrl(item) {
  if (!item) return '';
  const reviewId = item.id || item.reviewId;
  if (!reviewId) return '';

  try {
    // 1. Strictly verify non-anonymous authenticated member
    const currentUser = auth ? auth.currentUser : (typeof firebase !== 'undefined' && firebase.auth ? firebase.auth().currentUser : null);
    if (!currentUser || currentUser.isAnonymous) {
      console.warn('[REVIEW STREAM] Authentication required to fetch review original blob');
      return '';
    }

    // 2. Obtain fresh Firebase ID Token
    const idToken = await currentUser.getIdToken();
    if (!idToken) return '';

    // 3. Obtain official App Check Token
    let appCheckToken = '';
    if (typeof firebase !== 'undefined' && typeof firebase.appCheck === 'function') {
      try {
        const tokenObj = await firebase.appCheck().getToken(true);
        if (tokenObj && tokenObj.token) {
          appCheckToken = tokenObj.token;
        }
      } catch (appCheckErr) {
        // App Check failure handled without exposing details
      }
    }

    // 4. Resolve endpoint (Local Functions Emulator vs Production)
    const baseUrl = getStreamReviewOriginalUrl();
    const requestUrl = `${baseUrl}?reviewId=${encodeURIComponent(reviewId)}`;

    const headers = {
      'Authorization': `Bearer ${idToken}`
    };
    if (appCheckToken) {
      headers['X-Firebase-AppCheck'] = appCheckToken;
    }

    const res = await fetch(requestUrl, {
      method: 'GET',
      headers: headers
    });

    // 5. Must strictly be HTTP 200
    if (res.status !== 200) {
      console.warn('[REVIEW STREAM NOTICE] Stream status:', res.status);
      return '';
    }

    // 6. Verify Content-Type is valid image MIME
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    const isAllowedMime = contentType.startsWith('image/png') ||
                          contentType.startsWith('image/jpeg') ||
                          contentType.startsWith('image/webp');
    if (!isAllowedMime) {
      console.warn('[REVIEW STREAM NOTICE] Invalid content-type received');
      return '';
    }

    // 7. Extract binary blob and verify non-empty
    const blob = await res.blob();
    if (!blob || blob.size === 0) {
      return '';
    }

    // 8. Bind ephemeral memory Blob URL (Zero permanent URLs exposed)
    revokeActiveReviewBlobUrl();
    activeReviewBlobUrl = URL.createObjectURL(blob);
    return activeReviewBlobUrl;
  } catch (err) {
    console.warn('[REVIEW STREAM EXCEPTION]', err.code || err.message || 'fetch_failed');
  }
  return '';
}

async function startTreatmentReviewsSync() {
  const directGrid = document.getElementById('direct-cases-grid');
  const homeGrid = document.querySelector('.cases-home-grid');
  if (!directGrid && !homeGrid) return;
  if (treatmentReviewsUnsubscribe) return;

  // Isolated localhost dev fixture eager loading:
  // Allows verifying full card layout (50 cards with previewPath and publicExcerpt) on localhost
  // even if production Firestore App Check denies unauthenticated access or emulator is offline.
  if (isLocalhostDevFixtureEnabled() && firestoreReviewPreviews.length < 50) {
    try {
      const fixtureRes = await fetch('http://localhost:4200/fixtures/reviews_preview_fixture.json');
      if (fixtureRes.ok) {
        firestoreReviewPreviews = await fixtureRes.json();
        firestoreTreatmentReviews = firestoreReviewPreviews;
        renderCustomCasesToList();
      }
    } catch (e) {
      // Quietly ignore if local fixture server is offline
    }
  }

  try {
    const firestoreDb = await ensureFirestore();
    if (!firestoreDb) return;

    // Public catalog query on treatment_review_previews (accessible to unauthenticated and authenticated users)
    treatmentReviewsUnsubscribe = firestoreDb
      .collection('treatment_review_previews')
      .orderBy('createdAt', 'desc')
      .onSnapshot(async (snapshot) => {
        firestoreReviewPreviews = [];
        snapshot.forEach((doc) => {
          const data = doc.data();
          data.id = doc.id;
          firestoreReviewPreviews.push(data);
        });

        // Isolated localhost dev fixture enrichment:
        // Allows verifying full card layout (including verbatim publicExcerpt and previewPath) on localhost
        // without writing unapproved data to production Firestore.
        if (isLocalhostDevFixtureEnabled()) {
          try {
            const fixtureRes = await fetch('http://localhost:4200/fixtures/reviews_preview_fixture.json');
            if (fixtureRes.ok) {
              const fixtures = await fixtureRes.json();
              const fixtureMap = new Map(fixtures.map(f => [f.id || f.reviewId, f]));
              firestoreReviewPreviews.forEach(p => {
                const fix = fixtureMap.get(p.id);
                if (fix) {
                  if (!p.publicSummary && fix.publicSummary) p.publicSummary = fix.publicSummary;
                  if (!p.previewPath && fix.previewPath) p.previewPath = fix.previewPath;
                }
              });
            }
          } catch (e) {
            // Quietly ignore if local fixture server is offline
          }
        }

        firestoreTreatmentReviews = firestoreReviewPreviews;
        renderCustomCasesToList();
        checkAndRenderMigrationUI();
      }, async (err) => {
        console.warn('[REVIEWS PREVIEW SYNC] onSnapshot notice:', err.code || err.message);
        if (isLocalhostDevFixtureEnabled() && firestoreReviewPreviews.length < 50) {
          try {
            const fixtureRes = await fetch('http://localhost:4200/fixtures/reviews_preview_fixture.json');
            if (fixtureRes.ok) {
              firestoreReviewPreviews = await fixtureRes.json();
              firestoreTreatmentReviews = firestoreReviewPreviews;
              renderCustomCasesToList();
            }
          } catch (e) {}
        }
      });
  } catch (err) {
    console.warn('[REVIEWS PREVIEW SYNC] Failed to attach listener:', err);
    if (isLocalhostDevFixtureEnabled() && firestoreReviewPreviews.length < 50) {
      try {
        const fixtureRes = await fetch('http://localhost:4200/fixtures/reviews_preview_fixture.json');
        if (fixtureRes.ok) {
          firestoreReviewPreviews = await fixtureRes.json();
          firestoreTreatmentReviews = firestoreReviewPreviews;
          renderCustomCasesToList();
        }
      } catch (e) {}
    }
  }
}

function stopTreatmentReviewsSync() {
  // Public catalog cards remain visible for unauthenticated users
  // Only admin migration UI container is hidden on logout
  const migrationContainer = document.getElementById('admin-cases-migration-container');
  if (migrationContainer) migrationContainer.style.display = 'none';
}

// ==========================================================================
// TREATMENT REVIEWS AUTOMATION & ADMIN PIPELINE (Canvas Crop, Masking, Excerpts, Edit)
// ==========================================================================

async function generateReviewPreviewCanvas(imageSrc) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const naturalW = img.naturalWidth;
        const naturalH = img.naturalHeight;
        if (!naturalW || !naturalH) {
          throw new Error('유효하지 않은 이미지 규격입니다.');
        }

        // Validate aspect ratio (Fail Closed on non-sheet or distorted images)
        const ratio = naturalW / naturalH;
        if (ratio < 0.4 || ratio > 2.5) {
          throw new Error(`비정상적인 가로세로 비율(${ratio.toFixed(2)})입니다. 표준 자필 설문지 양식을 첨부해주세요.`);
        }

        const isWide = naturalW > naturalH * 1.2; // 2-page side-by-side
        const canvas = document.createElement('canvas');
        canvas.width = 793;
        canvas.height = 335;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, 793, 335);

        let sx = 0, sy = 0, sw = naturalW, sh = naturalW * (335 / 793);
        if (isWide) {
          // crop left page
          sw = naturalW / 2;
          sh = (naturalW / 2) * (335 / 793);
        }

        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, 793, 335);

        // Apply solid opaque white mask over name / chart number area (strictly no blur)
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(145, 268, 575, 32);

        canvas.toBlob((blob) => {
          if (!blob) {
            try {
              const dataUrl = canvas.toDataURL('image/webp', 0.85);
              const byteString = atob(dataUrl.split(',')[1]);
              const ab = new ArrayBuffer(byteString.length);
              const ia = new Uint8Array(ab);
              for (let i = 0; i < byteString.length; i++) ia[i] = byteString.charCodeAt(i);
              resolve({ canvas, blob: new Blob([ab], { type: 'image/webp' }), isWide });
            } catch (e) {
              reject(new Error('WebP 변환에 실패했습니다: ' + e.message));
            }
            return;
          }
          resolve({ canvas, blob, isWide });
        }, 'image/webp', 0.85);
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = () => reject(new Error('이미지를 불러오거나 디코딩할 수 없습니다.'));
    img.src = imageSrc;
  });
}

function isPiiSafeText(text) {
  if (!text) return true;
  const piiPatterns = [
    /01[0-9]-?[0-9]{3,4}-?[0-9]{4}/,
    /\d{6}-[1-4]\d{6}/,
    /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/,
    /차트\s*번호/i,
    /관리\s*번호/i,
    /진료\s*번호/i,
    /초등학교|중학교|고등학교|대학교/
  ];
  return !piiPatterns.some(pat => pat.test(text));
}

function isDuplicateWithTitle(sentence, title) {
  const normS = (sentence || '').replace(/[\s\.,\?!~…\-_'"`()\[\]{}:;]/g, '').toLowerCase();
  const normT = (title || '').replace(/[\s\.,\?!~…\-_'"`()\[\]{}:;]/g, '').toLowerCase();
  if (!normS || !normT) return false;
  if (normS === normT) return true;
  if (normS.length >= 6 && normT.includes(normS)) return true;
  if (normT.length >= 6 && normS.includes(normT)) return true;
  if (normS.length >= 8 && normT.length >= 8 && normS.slice(0, 8) === normT.slice(0, 8)) return true;
  return false;
}

function extractExcerptCandidatesFromSections(q1, q2, q3, title) {
  const sections = [
    { id: 'q1', text: q1 || '' },
    { id: 'q2', text: q2 || '' },
    { id: 'q3', text: q3 || '' }
  ];
  const candidates = [];

  for (const sec of sections) {
    if (!sec.text) continue;
    const lines = sec.text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    for (const line of lines) {
      const parts = line.split(/(?<=[.!?])\s+/);
      for (let i = 0; i < parts.length; i++) {
        const s = parts[i].trim();
        if (s.length >= 15 && sec.text.includes(s)) {
          candidates.push({ text: s, sectionId: sec.id });
        }
        if (i + 1 < parts.length) {
          const pair = `${parts[i]} ${parts[i+1]}`.trim();
          if (pair.length >= 25 && pair.length <= 85 && sec.text.includes(pair)) {
            candidates.push({ text: pair, sectionId: sec.id });
          }
        }
      }
      if (line.length >= 20 && line.length <= 80 && sec.text.includes(line)) {
        candidates.push({ text: line, sectionId: sec.id });
      }
    }
  }

  const valid = [];
  const seen = new Set();
  for (const c of candidates) {
    if (seen.has(c.text)) continue;
    seen.add(c.text);

    if (c.text.includes('적어주세요') || c.text.includes('치료 받기 전 증상들로')) continue;
    if (!isPiiSafeText(c.text)) continue;
    if (isDuplicateWithTitle(c.text, title)) continue;

    valid.push(c);
  }

  valid.sort((a, b) => Math.abs(a.text.length - 45) - Math.abs(b.text.length - 45));
  return valid.slice(0, 3);
}

let pendingAdminCaseData = null;
let pendingAdminCasePreviewBlob = null;

async function handleAdminCaseFormPreflight(e) {
  e.preventDefault();
  if (!isUserAdmin()) {
    alert('관리자 권한이 필요합니다.');
    return;
  }

  const cat = document.getElementById('case-input-category').value;
  const startMonth = document.getElementById('case-input-start-month').value;
  const endMonth = document.getElementById('case-input-end-month').value;
  const q1 = document.getElementById('case-input-q1')?.value.trim() || '';
  const q2 = document.getElementById('case-input-q2')?.value.trim() || '';
  const q3 = document.getElementById('case-input-q3')?.value.trim() || '';
  const hashtagsVal = document.getElementById('case-input-hashtags')?.value.trim() || '';

  if (!startMonth || !endMonth) {
    alert('치료 시작년월과 종료년월을 선택해주세요.');
    return;
  }
  if (!q1 && !q2 && !q3) {
    alert('환자 자필 후기 답변 내용을 최소 하나 이상 입력해주세요.');
    return;
  }
  if (!currentUploadedImageDataUrl) {
    alert('치료사례 사진(자필 수기 또는 진료 사진)을 첨부해주세요.');
    return;
  }

  const catName = CATEGORY_NAME_MAP[cat] || '치료사례';
  const durationStr = calculateDurationText(startMonth, endMonth);
  const firstLine = (q1 || q2 || q3).split('\n')[0].replace(/^[#>\s*"]+/, '').trim();
  const generatedTitle = firstLine.length > 5 ? (firstLine.slice(0, 45) + (firstLine.length > 45 ? '...' : '')) : `${catName} 임상 치료사례`;

  // 1. Generate Cropped Preview on Canvas
  let previewResult = null;
  try {
    previewResult = await generateReviewPreviewCanvas(currentUploadedImageDataUrl);
  } catch (err) {
    alert('공개 미리보기 자동 생성 실패 (Fail Closed):\n' + err.message + '\n안전을 위해 검증되지 않은 원본은 공개되지 않습니다.');
    return;
  }

  const preflightCanvas = document.getElementById('preflight-canvas');
  if (preflightCanvas && previewResult.canvas) {
    const pctx = preflightCanvas.getContext('2d');
    pctx.clearRect(0, 0, 793, 335);
    pctx.drawImage(previewResult.canvas, 0, 0);
  }

  // 2. Set card simulation metadata
  const badgeEl = document.getElementById('preflight-badge');
  if (badgeEl) {
    badgeEl.textContent = catName;
    badgeEl.className = 'case-tag-pill ' + cat;
  }
  const titleEl = document.getElementById('preflight-card-title');
  if (titleEl) titleEl.textContent = generatedTitle;
  const durEl = document.getElementById('preflight-card-duration');
  if (durEl) durEl.innerHTML = `<i class="ph-bold ph-calendar-blank"></i> 치료기간: ${escapeHtml(durationStr)}`;

  // 3. Set candidate publicSummary
  const candidateSummary = [q1, q2].filter(Boolean).join(' ').trim().replace(/\s+/g, ' ');
  const summaryInput = document.getElementById('preflight-input-public-summary');
  if (summaryInput) {
    summaryInput.value = candidateSummary;
  }

  pendingAdminCaseData = {
    cat,
    catName,
    startMonth,
    endMonth,
    durationStr,
    generatedTitle,
    q1,
    q2,
    q3,
    hashtagsVal,
    fullRaw: [q1, q2, q3].join('\n')
  };
  pendingAdminCasePreviewBlob = previewResult.blob;

  updatePreflightSummaryPreview();

  const modal = document.getElementById('admin-case-preflight-modal');
  if (modal) {
    modal.classList.add('active');
  }
}

function updatePreflightSummaryPreview() {
  const summaryInput = document.getElementById('preflight-input-public-summary');
  const val = summaryInput ? summaryInput.value.trim() : '';
  const titleEl = document.getElementById('preflight-card-title');
  const excerptEl = document.getElementById('preflight-card-excerpt');
  const valEl = document.getElementById('preflight-excerpt-validation');

  const parts = parsePublicSummaryParts({ publicSummary: val });

  if (titleEl) {
    titleEl.textContent = parts.titleRole || (pendingAdminCaseData ? pendingAdminCaseData.generatedTitle : '치료 후기');
  }

  if (parts.descRole) {
    if (excerptEl) {
      excerptEl.textContent = parts.descRole;
      excerptEl.style.display = 'block';
    }
  } else {
    if (excerptEl) {
      excerptEl.textContent = '';
      excerptEl.style.display = 'none';
    }
  }

  if (valEl) {
    if (!val) {
      valEl.innerHTML = '<span style="color:#D97706;">⚠️ publicSummary가 비어 있습니다. 저장 시 설명글이 생략됩니다.</span>';
    } else if (!isPiiSafeText(val)) {
      valEl.innerHTML = '<span style="color:#DC2626;">❌ 개인정보(연락처, 주민번호, 이메일, 차트번호, 학교 등) 의심 패턴이 감지되어 저장이 차단됩니다.</span>';
    } else {
      valEl.innerHTML = '<span style="color:#16A34A;">✓ 첫 문장(제목) / 나머지 문장(설명) 분리 완료 | ✓ 개인정보 자동 검사 통과</span>';
    }
  }
}

function closeAdminCasePreflight() {
  const modal = document.getElementById('admin-case-preflight-modal');
  if (modal) modal.classList.remove('active');
}

function handleAdminCaseSubmit(e) {
  if (e && e.preventDefault) e.preventDefault();
  if (!isUserAdmin()) {
    alert('관리자 권한이 필요합니다.');
    return;
  }

  // Preflight check: If not yet confirmed via preflight modal, run preflight modal flow
  if (!window._adminCasePreflightApproved) {
    handleAdminCaseFormPreflight(e);
    return;
  }

  const submitBtn = document.getElementById('admin-case-write-form')?.querySelector('button[type="submit"]');
  const confirmBtn = document.getElementById('btn-preflight-confirm-submit');
  const originalHtml = confirmBtn ? confirmBtn.innerHTML : '승인 및 서버 저장';
  if (confirmBtn) {
    confirmBtn.disabled = true;
    confirmBtn.innerHTML = '<i class="ph-bold ph-spinner ph-spin"></i> <span>안전 저장 및 미리보기 등록 중...</span>';
  }

  (async () => {
    let storageRef = null;
    let originalRef = null;
    let previewRef = null;

    try {
      const storage = await ensureFirebaseStorage();
      const firestoreDb = await ensureFirestore();
      if (!storage || !firestoreDb) throw new Error('Firebase 연결에 실패했습니다.');

      const reviewId = 'tr_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6);

      const mimeMatch = currentUploadedImageDataUrl.match(/^data:([^;]+);base64,/);
      const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';
      const ext = mimeType.includes('png') ? 'png' : 'jpg';

      const originalPath = `treatment-reviews/${reviewId}/original.${ext}`;
      const previewPath = `public-review-previews/${reviewId}_preview.webp`;

      // 1. Upload protected original
      const origRes = await fetch(currentUploadedImageDataUrl);
      const blob = await origRes.blob();
      const origBlob = blob;
      storageRef = storage.ref(originalPath);
      originalRef = storageRef;
      await storageRef.put(blob, { contentType: mimeType });

      // 2. Upload public preview WebP
      previewRef = storage.ref(previewPath);
      await previewRef.put(pendingAdminCasePreviewBlob, { contentType: 'image/webp' });

      // 3. Prepare Firestore docs
      const legacyCombinedContent = `### 1. ${QUESTION_TEMPLATE[0].question}\n\n${pendingAdminCaseData.q1}\n\n---\n\n### 2. ${QUESTION_TEMPLATE[1].question}\n\n${pendingAdminCaseData.q2}\n\n---\n\n### 3. ${QUESTION_TEMPLATE[2].question}\n\n${pendingAdminCaseData.q3}`;

      const summaryInput = document.getElementById('preflight-input-public-summary');
      const approvedSummary = summaryInput ? summaryInput.value.trim() : '';

      if (!approvedSummary) {
        if (!confirm('publicSummary가 비어 있습니다. 설명글 없이 저장을 진행하시겠습니까?')) {
          if (confirmBtn) {
            confirmBtn.disabled = false;
            confirmBtn.innerHTML = originalHtml;
          }
          return;
        }
      }

      const docData = {
        id: reviewId,
        reviewType: 'direct',
        category: pendingAdminCaseData.cat,
        categoryName: pendingAdminCaseData.catName,
        duration: pendingAdminCaseData.durationStr,
        date: new Date().toISOString().split('T')[0],
        title: pendingAdminCaseData.generatedTitle,
        publicSummary: approvedSummary,
        revision: 1,
        questionSetVersion: 1,
        sections: [
          { id: 'q1', question: QUESTION_TEMPLATE[0].question, answer: pendingAdminCaseData.q1 },
          { id: 'q2', question: QUESTION_TEMPLATE[1].question, answer: pendingAdminCaseData.q2 },
          { id: 'q3', question: QUESTION_TEMPLATE[2].question, answer: pendingAdminCaseData.q3 }
        ],
        content: legacyCombinedContent,
        hashtags: parseHashtags(pendingAdminCaseData.hashtagsVal),
        imagePath: originalPath,
        imageUrl: '',
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
        updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
        createdBy: auth && auth.currentUser ? auth.currentUser.uid : 'admin'
      };

      const previewData = {
        id: reviewId,
        reviewId: reviewId,
        category: pendingAdminCaseData.cat,
        categoryName: pendingAdminCaseData.catName,
        duration: pendingAdminCaseData.durationStr,
        date: new Date().toISOString().split('T')[0],
        title: pendingAdminCaseData.generatedTitle,
        publicSummary: approvedSummary,
        previewPath: previewPath,
        revision: 1,
        hashtags: parseHashtags(pendingAdminCaseData.hashtagsVal),
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      };

      const batch = firestoreDb.batch();
      batch.set(firestoreDb.collection('treatment_reviews').doc(reviewId), docData);
      batch.set(firestoreDb.collection('treatment_review_previews').doc(reviewId), previewData);
      await batch.commit();

      reviewDetailCache.set(reviewId, docData);

      // Success cleanup
      window._adminCasePreflightApproved = false;
      pendingAdminCaseData = null;
      pendingAdminCasePreviewBlob = null;
      clearCaseDraft();
      closeAdminCasePreflight();
      closeAdminWriterModal();
      document.getElementById('admin-case-write-form')?.reset();
      removeCasePhoto();
      updateDurationCalcPreview();

      showAuthToast('🎉 자필후기와 공개 미리보기가 성공적으로 자동 생성 및 등록되었습니다!');
      renderCustomCasesToList();
    } catch (err) {
      console.error('[ADMIN CASE SUBMIT ERROR with Safe Rollback]', err);
      window._adminCasePreflightApproved = false;
      if (storageRef) await storageRef.delete().catch(() => {});
      if (originalRef) await originalRef.delete().catch(() => {});
      if (previewRef) await previewRef.delete().catch(() => {});
      alert('후기 등록 중 오류가 발생하여 안전하게 롤백되었습니다:\n' + (err.message || err));
    } finally {
      if (confirmBtn) {
        confirmBtn.disabled = false;
        confirmBtn.innerHTML = originalHtml;
      }
    }
  })();
}

async function executeApprovedCaseSubmit() {
  if (!isUserAdmin() || !pendingAdminCaseData || !pendingAdminCasePreviewBlob) {
    alert('검수 데이터가 올바르지 않습니다. 다시 시도해주세요.');
    return;
  }

  const summaryInput = document.getElementById('preflight-input-public-summary');
  const approvedSummary = summaryInput ? summaryInput.value.trim() : '';

  if (approvedSummary) {
    if (!isPiiSafeText(approvedSummary)) {
      alert('보안 오류: 개인정보(연락처, 주민번호 등) 의심 패턴이 감지되어 승인할 수 없습니다.');
      return;
    }
  }

  window._adminCasePreflightApproved = true;
  handleAdminCaseSubmit({ preventDefault: () => {} });
}

// ==========================================================================
// ADMIN CASE EDITOR (기존 자필후기 관리자 수정 파이프라인)
// ==========================================================================
let editorCurrentReviewData = null;
let editorCurrentRevision = 1;
let editorNewPhotoBlob = null;
let editorNewPhotoMime = '';

async function openAdminCaseEditor(caseId) {
  if (!isUserAdmin()) {
    alert('관리자 권한이 필요합니다.');
    return;
  }
  if (!caseId) {
    alert('수정할 후기 ID를 확인할 수 없습니다.');
    return;
  }

  try {
    const firestoreDb = await ensureFirestore();
    let detail = reviewDetailCache.get(caseId);
    if (!detail && firestoreDb) {
      const snap = await firestoreDb.collection('treatment_reviews').doc(caseId).get();
      if (snap.exists) {
        detail = snap.data();
        detail.id = snap.id;
        reviewDetailCache.set(caseId, detail);
      }
    }
    if (!detail) {
      throw new Error('해당 후기의 상세 데이터를 찾을 수 없습니다.');
    }

    editorCurrentReviewData = detail;
    editorCurrentRevision = typeof detail.revision === 'number' ? detail.revision : 1;
    editorNewPhotoBlob = null;

    document.getElementById('editor-target-id').value = caseId;
    document.getElementById('editor-target-revision').value = editorCurrentRevision;
    document.getElementById('editor-review-id').textContent = caseId;
    document.getElementById('editor-review-revision').textContent = `v${editorCurrentRevision}`;
    document.getElementById('editor-submit-revision').textContent = editorCurrentRevision + 1;

    document.getElementById('editor-input-title').value = detail.title || '';
    document.getElementById('editor-input-category').value = detail.category || 'etc';
    document.getElementById('editor-input-duration').value = detail.duration || '';

    // Sections
    const q1 = detail.sections?.find(s => s.id === 'q1')?.answer || '';
    const q2 = detail.sections?.find(s => s.id === 'q2')?.answer || '';
    const q3 = detail.sections?.find(s => s.id === 'q3')?.answer || '';
    document.getElementById('editor-input-q1').value = q1;
    document.getElementById('editor-input-q2').value = q2;
    document.getElementById('editor-input-q3').value = q3;

    // Current preview image
    const curImg = getReviewImageUrl(detail);
    const prevEl = document.getElementById('editor-current-preview-img');
    if (prevEl) {
      prevEl.src = curImg || '/images/reviews/previews/' + caseId + '.png';
    }

    // Reset new photo replacement box
    cancelEditorPhotoReplacement();

    // Populate publicSummary and validate
    const editorSummaryInput = document.getElementById('editor-input-public-summary');
    if (editorSummaryInput) {
      editorSummaryInput.value = detail.publicSummary || detail.summary || '';
    }
    validateEditorSummary();

    // Open Modal
    const modal = document.getElementById('admin-case-editor-modal');
    if (modal) modal.classList.add('active');
  } catch (err) {
    console.error('[OPEN EDITOR ERROR]', err);
    alert('후기 수정 화면을 여는 중 오류가 발생했습니다: ' + err.message);
  }
}

function closeAdminCaseEditor() {
  const modal = document.getElementById('admin-case-editor-modal');
  if (modal) modal.classList.remove('active');
  editorCurrentReviewData = null;
  editorNewPhotoBlob = null;
}

async function handleEditorPhotoSelect(e) {
  const file = e.target.files && e.target.files[0];
  if (!file) return;

  editorNewPhotoMime = file.type || 'image/jpeg';
  const reader = new FileReader();
  reader.onload = async (evt) => {
    try {
      const dataUrl = evt.target.result;
      const res = await generateReviewPreviewCanvas(dataUrl);
      const canvas = document.getElementById('editor-new-preview-canvas');
      if (canvas && res.canvas) {
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, 793, 335);
        ctx.drawImage(res.canvas, 0, 0);
      }
      editorNewPhotoBlob = res.blob;
      document.getElementById('editor-new-preview-box').style.display = 'block';
    } catch (err) {
      alert('새 이미지 미리보기 생성 실패: ' + err.message);
      cancelEditorPhotoReplacement();
    }
  };
  reader.readAsDataURL(file);
}

function cancelEditorPhotoReplacement() {
  editorNewPhotoBlob = null;
  const input = document.getElementById('editor-photo-file-input');
  if (input) input.value = '';
  const box = document.getElementById('editor-new-preview-box');
  if (box) box.style.display = 'none';
}

function validateEditorSummary() {
  const val = document.getElementById('editor-input-public-summary')?.value.trim() || '';
  const valEl = document.getElementById('editor-summary-validation');
  if (!valEl) return;

  if (!val) {
    valEl.innerHTML = '<span style="color:#D97706;">⚠️ publicSummary가 비어 있습니다. 저장 시 설명글이 생략됩니다.</span>';
    return;
  }

  if (!isPiiSafeText(val)) {
    valEl.innerHTML = '<span style="color:#DC2626;">❌ 개인정보(연락처, 실명, 학교 등) 의심 패턴이 감지되어 저장이 차단됩니다.</span>';
    return;
  }

  const parts = parsePublicSummaryParts({ publicSummary: val });
  valEl.innerHTML = `<span style="color:#16A34A;">✓ 첫 문장(제목): "${escapeHtml(parts.titleRole.slice(0, 35))}${parts.titleRole.length > 35 ? '...' : ''}" ${parts.descRole ? `| ✓ 설명(${parts.descRole.length}자)` : '| (설명 생략)'} | ✓ 개인정보 검사 통과</span>`;
}

async function handleAdminCaseEditSubmit(e) {
  e.preventDefault();
  if (!isUserAdmin() || !editorCurrentReviewData) {
    alert('관리자 권한이 필요합니다.');
    return;
  }

  const caseId = document.getElementById('editor-target-id').value;
  const openedRevision = parseInt(document.getElementById('editor-target-revision').value, 10) || 1;
  const newTitle = document.getElementById('editor-input-title').value.trim();
  const newCategory = document.getElementById('editor-input-category').value;
  const newCatName = CATEGORY_NAME_MAP[newCategory] || '치료사례';
  const newDuration = document.getElementById('editor-input-duration').value.trim();
  const q1 = document.getElementById('editor-input-q1').value.trim();
  const q2 = document.getElementById('editor-input-q2').value.trim();
  const q3 = document.getElementById('editor-input-q3').value.trim();
  const newPublicSummary = document.getElementById('editor-input-public-summary')?.value.trim() || '';

  if (newPublicSummary && !isPiiSafeText(newPublicSummary)) {
    alert('보안 오류: 개인정보(연락처, 주민번호 등) 의심 패턴이 감지되어 저장할 수 없습니다.');
    return;
  }

  const submitBtn = document.getElementById('btn-editor-submit');
  const originalHtml = submitBtn ? submitBtn.innerHTML : '수정사항 저장';
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="ph-bold ph-spinner ph-spin"></i> <span>버전 안전 저장 중...</span>';
  }

  const nextRevision = openedRevision + 1;
  let newOriginalRef = null;
  let newPreviewRef = null;

  try {
    const storage = await ensureFirebaseStorage();
    const firestoreDb = await ensureFirestore();
    if (!storage || !firestoreDb) throw new Error('Firebase 모듈 초기화 실패');

    let updatedImagePath = editorCurrentReviewData.imagePath || `treatment-reviews/${caseId}/original.png`;
    let updatedPreviewPath = editorCurrentReviewData.previewPath || `public-review-previews/${caseId}_preview.webp`;

    // 1. If Photo Replaced: Upload with version paths
    if (editorNewPhotoBlob) {
      const ext = editorNewPhotoMime.includes('png') ? 'png' : 'jpg';
      const fileInput = document.getElementById('editor-photo-file-input');
      const origFile = fileInput.files[0];

      const verOrigPath = `treatment-reviews/${caseId}/original-v${nextRevision}.${ext}`;
      const verPrevPath = `public-review-previews/${caseId}_preview_v${nextRevision}.webp`;

      newOriginalRef = storage.ref(verOrigPath);
      await newOriginalRef.put(origFile, { contentType: editorNewPhotoMime });

      newPreviewRef = storage.ref(verPrevPath);
      await newPreviewRef.put(editorNewPhotoBlob, { contentType: 'image/webp' });

      updatedImagePath = verOrigPath;
      updatedPreviewPath = verPrevPath;
    }

    // 2. Optimistic Locking & Firestore Transaction
    await firestoreDb.runTransaction(async (transaction) => {
      const reviewRef = firestoreDb.collection('treatment_reviews').doc(caseId);
      const previewRefDoc = firestoreDb.collection('treatment_review_previews').doc(caseId);

      const reviewDoc = await transaction.get(reviewRef);
      if (!reviewDoc.exists) throw new Error('해당 후기 문서를 찾을 수 없습니다.');

      const currentRev = typeof reviewDoc.data().revision === 'number' ? reviewDoc.data().revision : 1;
      if (currentRev !== openedRevision) {
        throw new Error('다른 관리자 또는 브라우저에서 먼저 수정되었습니다. 최신 내용을 다시 불러와주세요.');
      }

      const legacyCombinedContent = `### 1. ${QUESTION_TEMPLATE[0].question}\n\n${q1}\n\n---\n\n### 2. ${QUESTION_TEMPLATE[1].question}\n\n${q2}\n\n---\n\n### 3. ${QUESTION_TEMPLATE[2].question}\n\n${q3}`;

      const reviewUpdates = {
        title: newTitle,
        category: newCategory,
        categoryName: newCatName,
        duration: newDuration,
        publicSummary: newPublicSummary,
        sections: [
          { id: 'q1', question: QUESTION_TEMPLATE[0].question, answer: q1 },
          { id: 'q2', question: QUESTION_TEMPLATE[1].question, answer: q2 },
          { id: 'q3', question: QUESTION_TEMPLATE[2].question, answer: q3 }
        ],
        content: legacyCombinedContent,
        imagePath: updatedImagePath,
        revision: nextRevision,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
        updatedBy: auth.currentUser ? auth.currentUser.uid : 'admin'
      };

      const previewUpdates = {
        title: newTitle,
        category: newCategory,
        categoryName: newCatName,
        duration: newDuration,
        publicSummary: newPublicSummary,
        previewPath: updatedPreviewPath,
        revision: nextRevision,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      };

      transaction.update(reviewRef, reviewUpdates);
      transaction.update(previewRefDoc, previewUpdates);
    });

    // 3. Update in-memory cache and close
    const cached = reviewDetailCache.get(caseId);
    if (cached) {
      cached.title = newTitle;
      cached.category = newCategory;
      cached.categoryName = newCatName;
      cached.duration = newDuration;
      cached.publicSummary = newPublicSummary;
      cached.imagePath = updatedImagePath;
      cached.previewPath = updatedPreviewPath;
      cached.revision = nextRevision;
    }

    closeAdminCaseEditor();
    closeCustomCaseReader();
    showAuthToast('🎉 자필후기 수정사항이 성공적으로 저장되었습니다!');

    // Re-render list if open
    renderCustomCasesToList();
  } catch (err) {
    console.error('[ADMIN CASE EDIT ERROR]', err);
    // If transaction failed, delete newly created version files only
    if (newOriginalRef) await newOriginalRef.delete().catch(() => {});
    if (newPreviewRef) await newPreviewRef.delete().catch(() => {});
    alert('후기 수정 중 오류가 발생했습니다: ' + (err.message || err));
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalHtml;
    }
  }
}

function renderCustomCasesToList() {
  const directGrid = document.getElementById('direct-cases-grid');
  const homeGrid = document.querySelector('.cases-home-grid');
  if (!directGrid && !homeGrid) return;

  // 1. Direct Cases Grid on /reviews/ with coordinated pagination and filtering
  if (directGrid) {
    if (typeof renderHandwrittenReviewsPage === 'function') {
      renderHandwrittenReviewsPage();
    }
  }

  // 2. Cases Home Grid on Homepage (#reviews)
  if (homeGrid) {
    homeGrid.querySelectorAll('.injected-custom-case').forEach(el => el.remove());
    const combined = typeof getAllDirectCases === 'function' ? getAllDirectCases() : [...firestoreReviewPreviews];
    combined.slice(0, 2).reverse().forEach(item => {
      const card = document.createElement('article');
      card.className = 'healim-case-card injected-custom-case';
      card.setAttribute('data-category', item.category);

      const hashtagsHtml = renderHashtagPills(item.hashtags);
      const { titleRole, descRole } = parsePublicSummaryParts(item);
      const clickHandler = `openProtectedCaseReader('${item.id}', '${item.permalink || ''}')`;
      const imgSrc = getReviewImageUrl(item);

      const thumbHtml = imgSrc
        ? `<img src="${imgSrc}" alt="${escapeHtml(titleRole || item.categoryName)} 자필 후기" class="case-thumb-img" loading="lazy" onerror="this.style.display='none'; const fb = this.nextElementSibling; if (fb) fb.style.display='flex';">
            <div class="case-thumb-fallback" id="thumb-fallback-${item.id}" style="display:none;">
              <div class="thumb-watermark-icon"><i class="ph-bold ph-file-text"></i></div>
              <span class="thumb-title-badge">해아림 임상 치험례</span>
              <span class="thumb-lock-hint"><i class="ph-bold ph-lock-key"></i> 자필 전문은 인증 후 열람</span>
            </div>`
        : `<div class="case-thumb-fallback" id="thumb-fallback-${item.id}" style="display:flex;">
            <div class="thumb-watermark-icon"><i class="ph-bold ph-file-text"></i></div>
            <span class="thumb-title-badge">해아림 임상 치험례</span>
            <span class="thumb-lock-hint"><i class="ph-bold ph-lock-key"></i> 자필 전문은 인증 후 열람</span>
          </div>`;

      const titleHtml = titleRole ? `<h3 class="case-card-title">${escapeHtml(titleRole)}</h3>` : '';
      const descHtml = descRole ? `<p class="case-summary-text">${escapeHtml(descRole)}</p>` : '';

      card.innerHTML = `
        <div class="case-card-anchor" style="cursor: pointer;" onclick="${clickHandler}">
          <div class="case-thumb-wrap">
            ${thumbHtml}
            <span class="case-tag-pill ${item.category}">${item.categoryName}</span>
            <span class="case-direct-badge">📝 임상 치료사례</span>
          </div>
          <div class="case-body-wrap">
            ${titleHtml}
            <div class="case-meta-top">
              <span class="case-duration-text"><i class="ph-bold ph-calendar-blank"></i> 치료기간: ${escapeHtml(item.duration || '치료 완료')}</span>
            </div>
            ${descHtml}
            ${hashtagsHtml}
          </div>
        </div>
      `;
      homeGrid.prepend(card);
    });
  }
}

async function openCustomCaseReader(caseId) {
  const pageRoot = document.getElementById('review-detail-page-root');
  if (!pageRoot) {
    if (caseId) window.location.href = `/reviews/view/?id=${encodeURIComponent(caseId)}`;
    return;
  }

  // 1. Check user authentication status - Real non-anonymous Firebase user required
  try {
    await Promise.race([
      ensureAuthReady(),
      new Promise(resolve => setTimeout(resolve, 8000))
    ]);
  } catch (e) {}

  const currentUser = auth ? auth.currentUser : null;
  const isNonAnonymousMember = !!(currentUser && !currentUser.isAnonymous);

  if (!isNonAnonymousMember) {
    sessionStorage.setItem('pendingReviewTarget', caseId);
    const loadingState = document.getElementById('review-detail-loading');
    const lockedState = document.getElementById('review-detail-locked');
    if (loadingState) loadingState.style.display = 'none';
    if (lockedState) lockedState.style.display = 'flex';
    if (typeof showAuthToast === 'function') {
      showAuthToast('🔒 치료후기 상세 내용은 의료법 및 원내 규정에 따라 회원 로그인 후 열람 가능합니다.');
    }
    if (typeof openAuthModal === 'function') {
      openAuthModal('login');
    }
    return;
  }

  // 2. Authenticated: Fetch detail document from treatment_reviews (or use in-memory cache)
  let found = reviewDetailCache.get(caseId);
  if (!found) {
    try {
      const firestoreDb = await ensureFirestore();
      if (firestoreDb) {
        const docSnap = await Promise.race([
          firestoreDb.collection('treatment_reviews').doc(caseId).get(),
          new Promise((_, reject) => setTimeout(() => reject(new Error('review_detail_timeout')), 15000))
        ]);
        if (docSnap.exists) {
          found = docSnap.data();
          found.id = docSnap.id;
          reviewDetailCache.set(caseId, found);
        }
      }
    } catch (err) {
      console.error('[TREATMENT REVIEWS DETAIL FETCH ERROR]', err);
    }
  }

  // Fallback for unmigrated local cases if any
  if (!found) {
    const localCases = JSON.parse(localStorage.getItem('healim_custom_cases') || '[]');
    found = localCases.find(c => c.id === caseId || ('legacy_' + c.id.replace(/[^a-zA-Z0-9_-]/g, '_')) === caseId);
  }

  if (!found) {
    const loadingState = document.getElementById('review-detail-loading');
    if (loadingState) {
      loadingState.innerHTML = '<i class="ph-bold ph-warning-circle"></i><strong>치료후기 상세 정보를 불러오지 못했습니다.</strong><a href="/reviews/" class="btn btn-outline-sm">목록으로 돌아가기</a>';
    }
    return;
  }

  currentOpenedCustomCaseId = caseId;
  const modal = document.getElementById('custom-case-reader-modal');
  const catEl = document.getElementById('custom-reader-category');
  const titleEl = document.getElementById('custom-case-reader-title');
  const durationEl = document.getElementById('custom-reader-duration');
  const photoEl = document.getElementById('custom-reader-photo');
  const bodyEl = document.getElementById('custom-reader-body');

  if (catEl) {
    catEl.textContent = found.categoryName;
    catEl.className = 'case-tag-pill ' + found.category;
  }
  if (titleEl) titleEl.textContent = found.title;
  if (durationEl) durationEl.textContent = `치료기간: ${found.duration || '치료 완료'}`;

  // Show the readable review immediately. Original image loading must never block the page.
  if (bodyEl) bodyEl.innerHTML = renderCustomCaseBody(found);

  const tagList = Array.isArray(found.hashtags) ? found.hashtags.filter(Boolean) : [];
  const hashtagsBox = document.getElementById('custom-reader-hashtags');
  const hashtagsList = document.getElementById('custom-reader-hashtags-list');
  if (tagList.length > 0) {
    if (hashtagsList) {
      hashtagsList.innerHTML = tagList.map(tag => {
        const clean = escapeHtml(String(tag).replace(/^#/, '').trim());
        return `<span class="reader-tag-chip">#${clean}</span>`;
      }).join('');
    }
    if (hashtagsBox) hashtagsBox.style.display = 'flex';
  } else if (hashtagsBox) {
    hashtagsBox.style.display = 'none';
  }

  const loadingState = document.getElementById('review-detail-loading');
  const lockedState = document.getElementById('review-detail-locked');
  if (loadingState) loadingState.style.display = 'none';
  if (lockedState) lockedState.style.display = 'none';
  pageRoot.style.display = 'block';

  // Image resolution for authenticated user
  const photoBox = document.getElementById('custom-reader-photo-box');
  const photoStatus = document.getElementById('review-photo-status');
  if (photoEl) {
    photoEl.onload = null;
    photoEl.onerror = null;
    photoEl.src = '';
    photoEl.style.display = 'none';
  }
  if (photoBox) {
    photoBox.style.display = 'block';
  }
  if (photoStatus) {
    photoStatus.className = 'review-photo-status';
    photoStatus.innerHTML = '<i class="ph-bold ph-spinner-gap review-loading-icon"></i> 원본 이미지를 불러오는 중입니다.';
    photoStatus.style.display = 'flex';
  }

  const resolvedUrl = await Promise.race([
    resolveReviewImageUrl(found),
    new Promise(resolve => setTimeout(() => resolve(''), 15000))
  ]);
  if (resolvedUrl && photoEl) {
    photoEl.onload = function() {
      if (this.naturalWidth > 0 && this.naturalHeight > 0) {
        this.style.display = 'block';
        if (photoStatus) photoStatus.style.display = 'none';
        if (photoBox) photoBox.style.display = 'block';
      } else {
        this.style.display = 'none';
        if (photoBox) photoBox.style.display = 'none';
      }
    };
    photoEl.onerror = function() {
      this.style.display = 'none';
      if (photoStatus) {
        photoStatus.className = 'review-photo-status is-error';
        photoStatus.innerHTML = '<i class="ph-bold ph-warning-circle"></i><span>원본 후기 이미지를 불러오지 못했습니다.<br>페이지를 새로고침한 뒤 다시 확인해주세요.</span>';
        photoStatus.style.display = 'flex';
      }
      console.warn('[REVIEW PHOTO LOAD NOTICE] Could not render handwritten review photo');
    };
    photoEl.src = resolvedUrl;
  } else if (photoStatus) {
    photoStatus.className = 'review-photo-status is-error';
    photoStatus.innerHTML = '<i class="ph-bold ph-warning-circle"></i><span>원본 후기 이미지를 불러오지 못했습니다.<br>로그인 상태를 확인한 뒤 새로고침해주세요.</span>';
  }

  if (modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
}

function closeCustomCaseReader() {
  if (document.getElementById('review-detail-page-root')) {
    revokeActiveReviewBlobUrl();
    window.location.href = '/reviews/';
    return;
  }
  const modal = document.getElementById('custom-case-reader-modal');
  currentOpenedCustomCaseId = null;
  revokeActiveReviewBlobUrl();
  closeReviewPhotoLightbox();
  const photoEl = document.getElementById('custom-reader-photo');
  if (photoEl) {
    photoEl.onload = null;
    photoEl.onerror = null;
    photoEl.src = '';
    photoEl.style.display = 'none';
  }
  const photoBox = document.getElementById('custom-reader-photo-box');
  if (photoBox) {
    photoBox.style.display = 'none';
  }
  if (modal) {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }
}

function openReviewPhotoLightbox() {
  const photoEl = document.getElementById('custom-reader-photo');
  const lightboxModal = document.getElementById('review-photo-lightbox-modal');
  const lightboxImg = document.getElementById('review-lightbox-img');
  if (!photoEl || !photoEl.src || photoEl.style.display === 'none') return;
  if (lightboxImg) lightboxImg.src = photoEl.src;
  if (lightboxModal) {
    lightboxModal.style.display = 'flex';
    lightboxModal.classList.add('active');
  }
}

function closeReviewPhotoLightbox() {
  const lightboxModal = document.getElementById('review-photo-lightbox-modal');
  if (lightboxModal) {
    lightboxModal.classList.remove('active');
    lightboxModal.style.display = 'none';
  }
}


// Synchronized helper for creating or editing treatment reviews
async function saveOrUpdateTreatmentReview(reviewId, detailDocData, previewDocData) {
  const firestoreDb = await ensureFirestore();
  if (!firestoreDb) throw new Error('Firestore 모듈을 불러올 수 없습니다.');

  const batch = firestoreDb.batch();
  if (detailDocData) {
    batch.set(firestoreDb.collection('treatment_reviews').doc(reviewId), detailDocData, { merge: true });
  }
  if (previewDocData) {
    batch.set(firestoreDb.collection('treatment_review_previews').doc(reviewId), previewDocData, { merge: true });
  }
  await batch.commit();

  if (detailDocData) {
    reviewDetailCache.set(reviewId, { ...detailDocData, id: reviewId });
  }
}

function deleteCurrentCustomCase() {
  if (!isUserAdmin()) {
    alert('관리자 권한이 필요합니다.');
    return;
  }
  if (!currentOpenedCustomCaseId) return;
  if (!confirm('정말 이 치료사례를 삭제하시겠습니까?')) return;

  (async () => {
    try {
      const targetId = currentOpenedCustomCaseId;
      const firestoreCase = reviewDetailCache.get(targetId) || firestoreReviewPreviews.find(c => c.id === targetId);

      // 1. Delete image from Firebase Storage if path exists
      if (firestoreCase && firestoreCase.imagePath) {
        try {
          const storage = await ensureFirebaseStorage();
          if (storage) {
            await storage.ref(firestoreCase.imagePath).delete().catch(() => {});
          }
        } catch (e) {}
      }

      // 2. Delete document from BOTH Firestore collections in an atomic batch
      const firestoreDb = await ensureFirestore();
      if (firestoreDb) {
        const batch = firestoreDb.batch();
        batch.delete(firestoreDb.collection('treatment_reviews').doc(targetId));
        batch.delete(firestoreDb.collection('treatment_review_previews').doc(targetId));
        await batch.commit();
      }

      // 3. Invalidate caches
      reviewDetailCache.delete(targetId);

      // 4. Clean up from localStorage if present
      let customCases = JSON.parse(localStorage.getItem('healim_custom_cases') || '[]');
      customCases = customCases.filter(c => c.id !== targetId && ('legacy_' + c.id.replace(/[^a-zA-Z0-9_-]/g, '_')) !== targetId);
      localStorage.setItem('healim_custom_cases', JSON.stringify(customCases));

      closeCustomCaseReader();
      showAuthToast('🗑️ 게시글이 삭제되었습니다.');
    } catch (err) {
      console.error('[DELETE CASE ERROR]', err);
      alert('삭제 중 오류가 발생했습니다: ' + (err.message || err));
    }
  })();
}

// ==========================================================================
// LOCAL REVIEWS INSPECTION, BACKUP & DETERMINISTIC MIGRATION SUITE
// ==========================================================================

function inspectLocalReviewsData() {
  let cases = [];
  try {
    cases = JSON.parse(localStorage.getItem('healim_custom_cases') || '[]');
    if (!Array.isArray(cases)) cases = [];
  } catch (e) {
    cases = [];
  }

  const byCategory = {};
  let totalBytes = 0;
  const itemsSummary = [];

  cases.forEach((c, idx) => {
    const catName = c.categoryName || (CATEGORY_NAME_MAP[c.category] || c.category || '기타');
    byCategory[catName] = (byCategory[catName] || 0) + 1;

    const itemStr = JSON.stringify(c);
    totalBytes += itemStr.length;

    const imgLen = c.image ? c.image.length : 0;
    const approxImgKb = Math.round((imgLen * 0.75) / 1024);

    itemsSummary.push({
      index: idx + 1,
      id: c.id,
      categoryName: catName,
      title: c.title || '제목 없음',
      hasSections: !!(c.sections && Array.isArray(c.sections) && c.sections.length === 3),
      hasImage: !!c.image,
      approxImgKb: approxImgKb > 0 ? approxImgKb + ' KB' : 'None',
      sizeKb: Math.round(itemStr.length / 1024) + ' KB'
    });
  });

  const totalSizeMb = (totalBytes / (1024 * 1024)).toFixed(2);

  return {
    count: cases.length,
    cases,
    byCategory,
    totalBytes,
    totalSizeFormatted: totalBytes > 1024 * 1024 ? totalSizeMb + ' MB' : Math.round(totalBytes / 1024) + ' KB',
    itemsSummary
  };
}

function downloadLocalCasesBackup() {
  const diagnostic = inspectLocalReviewsData();
  if (diagnostic.count === 0) {
    alert('다운로드할 로컬 치료후기 데이터가 없습니다.');
    return;
  }

  const now = new Date();
  const dateStr = now.toISOString().replace(/[:T]/g, '-').slice(0, 19);

  const backupPayload = {
    exportSource: 'healim_custom_cases',
    exportTimestamp: now.toISOString(),
    exportLocalTime: now.toLocaleString('ko-KR'),
    itemCount: diagnostic.count,
    totalSize: diagnostic.totalSizeFormatted,
    categoryBreakdown: diagnostic.byCategory,
    itemsSummary: diagnostic.itemsSummary,
    cases: diagnostic.cases // raw original array including Base64 images
  };

  const blob = new Blob([JSON.stringify(backupPayload, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `healim_reviews_backup_${dateStr}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  showAuthToast(`💾 치료후기 원본 백업 파일(${diagnostic.count}건, ${diagnostic.totalSizeFormatted})이 다운로드되었습니다.`);
}

function checkAndRenderMigrationUI() {
  const container = document.getElementById('admin-cases-migration-container');
  if (!container) return;

  if (!isUserAdmin()) {
    container.style.display = 'none';
    return;
  }

  const diagnostic = inspectLocalReviewsData();
  if (diagnostic.count === 0) {
    container.style.display = 'none';
    return;
  }

  const existingFirestoreIds = new Set(firestoreTreatmentReviews.map(r => r.legacyId || r.id));
  const unmigratedCases = diagnostic.cases.filter(c => {
    const deterministicId = 'legacy_' + c.id.replace(/[^a-zA-Z0-9_-]/g, '_');
    return !existingFirestoreIds.has(deterministicId) && !existingFirestoreIds.has(c.id);
  });

  if (unmigratedCases.length === 0) {
    container.style.display = 'none';
    return;
  }

  const chipsHtml = Object.entries(diagnostic.byCategory).map(([cat, count]) => {
    return `<span class="migration-stat-chip">${cat}: <strong>${count}건</strong></span>`;
  }).join('');

  container.style.display = 'block';
  container.innerHTML = `
    <div class="admin-migration-card">
      <div class="migration-badge-header">
        <span class="migration-tag"><i class="ph-bold ph-database"></i> 로컬 브라우저 데이터 감지</span>
        <span class="migration-tag" style="background:#FEF3C7;color:#92400E;border-color:#FDE68A;">미이전 ${unmigratedCases.length}건 / 총 ${diagnostic.count}건</span>
      </div>
      <h3 class="migration-title">이 PC 브라우저에 임시 등록된 치료후기 <strong>${unmigratedCases.length}건</strong>이 있습니다.</h3>
      <p class="migration-desc">
        현재 후기는 이 PC의 로컬 저장소(localStorage)에만 보관되어 있어 다른 기기에서는 보이지 않습니다.<br>
        모든 기기(모바일/다른 PC)에서 영구적으로 노출되도록 <strong>서버(Firestore & Storage)로 안전하게 이전</strong>하세요.
      </p>
      <div class="migration-stat-grid">
        ${chipsHtml}
        <span class="migration-stat-chip">데이터 용량: <strong>${diagnostic.totalSizeFormatted}</strong></span>
      </div>
      <div class="migration-button-group">
        <button type="button" class="btn btn-migration-backup" onclick="downloadLocalCasesBackup()">
          <i class="ph-bold ph-download-simple"></i> [1단계] 원본 JSON 백업 다운로드
        </button>
        <button type="button" class="btn btn-migration-run" id="btn-run-migration" onclick="executeCasesMigration()">
          <i class="ph-bold ph-cloud-arrow-up"></i> [2단계] 서버(Firestore & Storage)로 ${unmigratedCases.length}건 이전 시작
        </button>
      </div>
      <div id="migration-progress-box" class="migration-progress-box" style="display: none;">
        <div class="migration-progress-bar-wrap">
          <div id="migration-progress-fill" class="migration-progress-bar-fill"></div>
        </div>
        <div id="migration-progress-text" class="migration-progress-text">서버 이전 준비 중...</div>
      </div>
    </div>
  `;
}

async function executeCasesMigration() {
  if (!isUserAdmin()) {
    alert('관리자 권한이 필요합니다.');
    return;
  }

  const diagnostic = inspectLocalReviewsData();
  const existingFirestoreIds = new Set(firestoreTreatmentReviews.map(r => r.legacyId || r.id));
  const unmigratedCases = diagnostic.cases.filter(c => {
    const deterministicId = 'legacy_' + c.id.replace(/[^a-zA-Z0-9_-]/g, '_');
    return !existingFirestoreIds.has(deterministicId) && !existingFirestoreIds.has(c.id);
  });

  if (unmigratedCases.length === 0) {
    alert('모든 로컬 후기가 이미 Firestore로 이전 완료되었습니다!');
    checkAndRenderMigrationUI();
    return;
  }

  const breakdownText = Object.entries(diagnostic.byCategory).map(([k, v]) => `• ${k}: ${v}건`).join('\n');
  const confirmMsg = `총 ${unmigratedCases.length}건의 로컬 치료후기를 서버(Firestore 및 Firebase Storage)로 이전하시겠습니까?\n\n[질환별 내역]\n${breakdownText}\n\n※ 이전 중에도 브라우저 원본 데이터(localStorage)는 절대 삭제되지 않고 백업으로 안전하게 보존됩니다.`;

  if (!confirm(confirmMsg)) return;

  const btnRun = document.getElementById('btn-run-migration');
  const progressBox = document.getElementById('migration-progress-box');
  const progressFill = document.getElementById('migration-progress-fill');
  const progressText = document.getElementById('migration-progress-text');

  if (btnRun) btnRun.disabled = true;
  if (progressBox) progressBox.style.display = 'block';

  let successCount = 0;
  let failCount = 0;
  const failedItems = [];

  try {
    const storage = await ensureFirebaseStorage();
    const firestoreDb = await ensureFirestore();

    if (!storage || !firestoreDb) {
      throw new Error('Firebase 모듈 초기화 실패. 네트워크를 확인해주세요.');
    }

    for (let i = 0; i < unmigratedCases.length; i++) {
      const item = unmigratedCases[i];
      const progressPercent = Math.round(((i + 1) / unmigratedCases.length) * 100);

      if (progressFill) progressFill.style.width = `${progressPercent}%`;
      if (progressText) progressText.textContent = `이전 진행 중 (${i + 1} / ${unmigratedCases.length}): "${item.title || '치료사례'}" 업로드 중...`;

      try {
        const deterministicDocId = 'legacy_' + item.id.replace(/[^a-zA-Z0-9_-]/g, '_');

        // 1. Resolve image path (Resume/Repair: Reuse existing Storage image, NEVER re-upload!)
        let storagePath = `treatment-reviews/${deterministicDocId}/original.jpg`;
        let alreadyInStorage = false;

        try {
          await storage.ref(storagePath).getMetadata();
          alreadyInStorage = true;
        } catch (e1) {
          try {
            const pngPath = `treatment-reviews/${deterministicDocId}/original.png`;
            await storage.ref(pngPath).getMetadata();
            storagePath = pngPath;
            alreadyInStorage = true;
          } catch (e2) {
            alreadyInStorage = false;
          }
        }

        // Only upload if NOT already present in Storage
        if (!alreadyInStorage && item.image && typeof item.image === 'string' && item.image.startsWith('data:image/')) {
          const mimeMatch = item.image.match(/^data:([^;]+);base64,/);
          const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';
          const ext = mimeType.includes('png') ? 'png' : 'jpg';
          storagePath = `treatment-reviews/${deterministicDocId}/original.${ext}`;

          const res = await fetch(item.image);
          const blob = await res.blob();

          const storageRef = storage.ref(storagePath);
          await storageRef.put(blob, { contentType: mimeType });
        }

        // 2. Prepare Firestore Document (Only relative storagePath stored, zero permanent download URLs)
        const docData = {
          id: deterministicDocId,
          reviewType: 'direct',
          category: item.category || 'etc',
          categoryName: item.categoryName || (CATEGORY_NAME_MAP[item.category] || '임상 치료사례'),
          duration: item.duration || '치료 완료',
          date: item.date || new Date().toISOString().split('T')[0],
          title: item.title || '환자 자필 치료후기',
          summary: item.summary || getCaseSummaryPreview(item),
          questionSetVersion: item.questionSetVersion || 1,
          sections: (item.sections && Array.isArray(item.sections)) ? item.sections : [
            { id: 'q1', question: QUESTION_TEMPLATE[0].question, answer: '' },
            { id: 'q2', question: QUESTION_TEMPLATE[1].question, answer: '' },
            { id: 'q3', question: QUESTION_TEMPLATE[2].question, answer: '' }
          ],
          content: item.content || '',
          hashtags: item.hashtags || [],
          imagePath: storagePath,
          imageUrl: '',
          legacyId: item.id,
          migratedAt: firebase.firestore.FieldValue.serverTimestamp(),
          createdAt: item.createdAt ? new Date(item.createdAt) : firebase.firestore.FieldValue.serverTimestamp(),
          updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
          createdBy: auth && auth.currentUser ? auth.currentUser.uid : 'admin_migration'
        };

        // 3. Save to Firestore (idempotent merge)
        await firestoreDb.collection('treatment_reviews').doc(deterministicDocId).set(docData, { merge: true });
        successCount++;
      } catch (itemErr) {
        console.error('[MIGRATION ITEM ERROR]', item.id, itemErr);
        failCount++;
        failedItems.push({ id: item.id, title: item.title, error: itemErr.message });
      }
    }

    if (progressText) {
      progressText.textContent = `이전 완료: 성공 ${successCount}건 / 실패 ${failCount}건`;
    }

    const toastMsg = failCount === 0
      ? `🎉 ${successCount}건의 치료후기가 서버(Firestore/Storage)로 안전하게 이전되었습니다!`
      : `⚠️ ${successCount}건 이전 성공, ${failCount}건 실패. 실패 항목은 다시 시도할 수 있습니다.`;
    showAuthToast(toastMsg);

    checkAndRenderMigrationUI();
  } catch (err) {
    console.error('[MIGRATION GENERAL ERROR]', err);
    alert('서버 이전 중 오류가 발생했습니다: ' + (err.message || err));
  } finally {
    if (btnRun) btnRun.disabled = false;
  }
}

/* ==========================================================================
   DOCTOR'S COLUMN BOARD & ADMIN WRITER SUITE
   ========================================================================== */

let currentUploadedColPhotoDataUrl = '';
let currentOpenedCustomColumnId = null;

const DEFAULT_COLUMNS_DATA = {};

function initAdminColumnBoard() {
  const dateInput = document.getElementById('column-input-date');
  if (dateInput && !dateInput.value) {
    dateInput.value = new Date().toISOString().split('T')[0];
  }
  renderCustomColumns();
}

async function openAdminColumnWriter() {
  if (isUserAdmin()) {
    openAdminColumnWriterModal();
    return;
  }

  if (sessionStorage.getItem('healim_admin_auth') === 'true') {
    if (adminSessionVerificationPromise) {
      await adminSessionVerificationPromise;
      if (isUserAdmin()) {
        openAdminColumnWriterModal();
        return;
      }
    }
  }

  window.adminTargetModal = 'column';
  openAuthModal('admin');
}

function openAdminColumnWriterModal() {
  const modal = document.getElementById('admin-column-writer-modal');
  const dateInput = document.getElementById('column-input-date');
  if (dateInput && !dateInput.value) {
    dateInput.value = new Date().toISOString().split('T')[0];
  }
  if (modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    loadColumnDraft();
    setupColumnAutoSave();
  }
}

function closeAdminColumnWriterModal() {
  const modal = document.getElementById('admin-column-writer-modal');
  if (modal) {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }
}

let columnAutoSaveBound = false;
function setupColumnAutoSave() {
  if (columnAutoSaveBound) return;
  columnAutoSaveBound = true;
  const form = document.getElementById('admin-column-write-form');
  if (!form) return;

  const debouncedSave = debounce(() => {
    saveColumnDraft();
  }, 1000);

  form.addEventListener('input', debouncedSave);
}

function saveColumnDraft() {
  const cat = document.getElementById('column-input-category')?.value || '';
  const title = document.getElementById('column-input-title')?.value || '';
  const date = document.getElementById('column-input-date')?.value || '';
  const content = document.getElementById('column-input-content')?.value || '';
  const hashtags = document.getElementById('column-input-hashtags')?.value || '';

  if (!title && !content && !hashtags && !currentUploadedColPhotoDataUrl) return;

  const draft = {
    category: cat,
    title: title,
    date: date,
    content: content,
    hashtags: hashtags,
    image: currentUploadedColPhotoDataUrl || '',
    savedAt: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })
  };
  localStorage.setItem('healim_draft_column', JSON.stringify(draft));
}

function saveColumnDraftManual() {
  saveColumnDraft();
  showAuthToast('💾 칼럼 작성 내용이 임시저장되었습니다.');
}

function loadColumnDraft() {
  const draftStr = localStorage.getItem('healim_draft_column');
  if (!draftStr) return;
  try {
    const draft = JSON.parse(draftStr);
    if (!draft.title && !draft.content && !draft.image && !draft.hashtags) return;

    if (draft.category) {
      const el = document.getElementById('column-input-category');
      if (el) el.value = draft.category;
    }
    if (draft.title) {
      const el = document.getElementById('column-input-title');
      if (el) el.value = draft.title;
    }
    if (draft.date) {
      const el = document.getElementById('column-input-date');
      if (el) el.value = draft.date;
    }
    if (draft.content) {
      const el = document.getElementById('column-input-content');
      if (el) el.value = draft.content;
    }
    if (draft.hashtags) {
      const el = document.getElementById('column-input-hashtags');
      if (el) el.value = draft.hashtags;
    }
    if (draft.image) {
      currentUploadedColPhotoDataUrl = draft.image;
      const imgEl = document.getElementById('col-preview-img');
      const promptEl = document.getElementById('col-uploader-prompt');
      const previewEl = document.getElementById('col-uploader-preview');
      if (imgEl) imgEl.src = draft.image;
      if (promptEl) promptEl.style.display = 'none';
      if (previewEl) previewEl.style.display = 'flex';
    }
    showAuthToast(`📝 [${draft.savedAt || '이전'}] 임시저장된 칼럼을 불러왔습니다.`);
  } catch (e) {}
}

function clearColumnDraft() {
  localStorage.removeItem('healim_draft_column');
}

function handleColumnPhotoSelect(e) {
  const file = e.target.files[0];
  if (!file) return;

  if (!file.type.startsWith('image/')) {
    alert('이미지 파일(JPG, PNG 등)만 첨부할 수 있습니다.');
    return;
  }

  const reader = new FileReader();
  reader.onload = function(evt) {
    currentUploadedColPhotoDataUrl = evt.target.result;
    const promptEl = document.getElementById('col-uploader-prompt');
    const previewEl = document.getElementById('col-uploader-preview');
    const imgEl = document.getElementById('col-preview-img');

    if (imgEl) imgEl.src = currentUploadedColPhotoDataUrl;
    if (promptEl) promptEl.style.display = 'none';
    if (previewEl) previewEl.style.display = 'flex';
    saveColumnDraft();
  };
  reader.readAsDataURL(file);
}

function removeColumnPhoto() {
  currentUploadedColPhotoDataUrl = '';
  const fileInput = document.getElementById('col-photo-file-input');
  const promptEl = document.getElementById('col-uploader-prompt');
  const previewEl = document.getElementById('col-uploader-preview');
  const imgEl = document.getElementById('col-preview-img');

  if (fileInput) fileInput.value = '';
  if (imgEl) imgEl.src = '';
  if (promptEl) promptEl.style.display = 'flex';
  if (previewEl) previewEl.style.display = 'none';
  saveColumnDraft();
}

function handleAdminColumnSubmit(e) {
  e.preventDefault();

  const category = document.getElementById('column-input-category').value;
  const title = document.getElementById('column-input-title').value.trim();
  const dateVal = document.getElementById('column-input-date').value || new Date().toISOString().split('T')[0];
  const content = document.getElementById('column-input-content').value.trim();
  const hashtagsVal = document.getElementById('column-input-hashtags')?.value.trim() || '';

  if (!title || !content) {
    alert('칼럼 제목과 본문 내용을 모두 입력해주세요.');
    return;
  }

  const categoryName = CATEGORY_NAME_MAP[category] || '신경정신 칼럼';
  const formattedDate = dateVal.replace(/-/g, '.');

  const newColumn = {
    id: 'col_' + Date.now(),
    category: category,
    categoryName: categoryName,
    title: title,
    date: formattedDate,
    author: '손지웅 대표원장',
    image: currentUploadedColPhotoDataUrl || '',
    content: content,
    hashtags: parseHashtags(hashtagsVal),
    summary: content.slice(0, 110) + (content.length > 110 ? '...' : '')
  };

  const customColumns = JSON.parse(localStorage.getItem('healim_custom_columns') || '[]');
  customColumns.unshift(newColumn);
  localStorage.setItem('healim_custom_columns', JSON.stringify(customColumns));

  clearColumnDraft();
  showAuthToast('🎉 원장 칼럼이 성공적으로 게시판에 등록되었습니다!');
  closeAdminColumnWriterModal();

  // Reset form
  document.getElementById('admin-column-write-form').reset();
  removeColumnPhoto();

  renderCustomColumns();
}

const CLINIC_THUMB_MAP = {
  tic: 'images/clinics/tic.jpg',
  adhd: 'images/clinics/adhd.jpg',
  panic: 'images/clinics/panic.jpg',
  anxiety: 'images/clinics/anxiety.jpg',
  sleep: 'images/clinics/sleep.jpg',
  autonomic: 'images/clinics/autonomic.jpg',
  hyperhidrosis: 'images/clinics/hyperhidrosis.jpg',
  ibs: 'images/clinics/ibs.jpg',
  syncope: 'images/clinics/syncope.jpg',
  general: 'images/clinics/autonomic.jpg'
};

function renderCustomColumns() {
  const grids = document.querySelectorAll('#column-cards-grid');
  if (!grids.length) return;

  const customColumns = JSON.parse(localStorage.getItem('healim_custom_columns') || '[]');

  grids.forEach(grid => {
    grid.querySelectorAll('.injected-custom-column').forEach(el => el.remove());

    const emptyState = grid.querySelector('.column-empty-state');
    const staticCards = grid.querySelectorAll('.static-column-card');

    if (customColumns.length > 0) {
      if (emptyState) emptyState.style.display = 'none';

      customColumns.slice().reverse().forEach(col => {
        const card = document.createElement('article');
        const isGridLayout = grid.classList.contains('blog-grid-layout');
        const colImg = col.image || CLINIC_THUMB_MAP[col.category] || 'images/clinics/autonomic.jpg';

        if (isGridLayout) {
          card.className = 'doctor-column-row-item blog-card-item custom-column-card injected-custom-column';
          card.setAttribute('data-category', col.category);
          card.onclick = () => openCustomColumnReader(col.id);

          card.innerHTML = `
            <div class="col-card-thumb-wrap">
              <img src="${colImg}" alt="${col.title}" class="col-card-thumb-img" loading="lazy">
            </div>
            <div class="col-card-body">
              <div class="col-card-meta-top">
                <span class="col-badge-pill-inline ${col.category}">${col.categoryName}</span>
                <span class="col-card-date">${col.date}</span>
              </div>
              <h3 class="col-card-title">
                <span class="col-card-title-link">${col.title}</span>
              </h3>
              <p class="col-card-desc">${col.summary}</p>
              <div class="col-card-footer">
                <span class="col-card-author"><i class="ph-bold ph-stethoscope"></i> ${col.author}</span>
                <span class="col-card-read-btn">
                  <span>칼럼 전문 읽기</span>
                  <i class="ph-bold ph-arrow-right"></i>
                </span>
              </div>
            </div>
          `;
        } else {
          card.className = 'doctor-column-row-item custom-column-card injected-custom-column';
          card.setAttribute('data-category', col.category);
          card.onclick = () => openCustomColumnReader(col.id);
          const hashtagsHtml = renderHashtagPills(col.hashtags);

          card.innerHTML = `
            <div class="col-row-thumb-wrap">
              <img src="${colImg}" alt="${col.title}" class="col-row-thumb-img" loading="lazy">
              <span class="col-badge-pill ${col.category}">${col.categoryName}</span>
            </div>
            <div class="col-row-body">
              <div class="col-row-meta-top">
                <span class="col-badge-pill-inline ${col.category}">${col.categoryName}</span>
                <span class="col-row-date">${col.date}</span>
              </div>
              <h3 class="col-row-title">${col.title}</h3>
              <p class="col-row-desc">${col.summary}</p>
              <div class="col-row-footer">
                <span class="col-row-author"><i class="ph-bold ph-stethoscope"></i> ${col.author}</span>
                ${hashtagsHtml}
                <span class="col-row-read-btn">전문 읽기 <i class="ph-bold ph-arrow-right"></i></span>
              </div>
            </div>
          `;
        }
        grid.prepend(card);
      });
    } else {
      if (staticCards.length === 0 && emptyState) {
        emptyState.style.display = 'flex';
      } else if (emptyState) {
        emptyState.style.display = 'none';
      }
    }
  });
}

// ==========================================================================
// 8. DOCTOR COLUMN (/blog/) - EDITORIAL ARCHIVE & REAL PAGINATION ENGINE
// ==========================================================================
let currentBlogFilter = 'all';
let currentBlogPage = 1;
const BLOG_ITEMS_PER_PAGE = 6;
let cachedBlogArticles = null;

// Priority for blog list: 1. thumbnail -> 2. image -> 3. generic fallback
function getArticleThumbnail(item) {
  if (!item) return '/images/philosophy/philosophy-consult.jpg';
  return item.thumbnail || item.image || '/images/philosophy/philosophy-consult.jpg';
}

// Keep the browser-selected <picture> source and its fallback image in sync.
function getArticleWebpThumbnail(item) {
  if (!item) return '';
  return item.thumbnailWebp || '';
}

function syncFeaturedArticleThumbnail(imageEl, item) {
  if (!imageEl || !item) return;

  const imageUrl = getArticleThumbnail(item);
  const webpUrl = getArticleWebpThumbnail(item);
  const pictureEl = imageEl.closest('picture');

  if (pictureEl) {
    let sourceEl = pictureEl.querySelector('source[type="image/webp"]');

    if (webpUrl) {
      if (!sourceEl) {
        sourceEl = imageEl.ownerDocument.createElement('source');
        sourceEl.type = 'image/webp';
        pictureEl.insertBefore(sourceEl, imageEl);
      }
      sourceEl.srcset = webpUrl;
    } else if (sourceEl) {
      sourceEl.remove();
    }
  }

  imageEl.src = imageUrl;
  imageEl.alt = item.title || '';
}

function getBlogArticlesData() {
  if (cachedBlogArticles) return cachedBlogArticles;
  const scriptEl = document.getElementById('blog-articles-data');
  if (scriptEl) {
    try {
      cachedBlogArticles = JSON.parse(scriptEl.textContent.trim());
      // Ensure sorted by date descending (safeguard)
      cachedBlogArticles.sort((a, b) => new Date(b.date) - new Date(a.date));
      return cachedBlogArticles;
    } catch (e) {
      console.error('Failed to parse blog articles data:', e);
    }
  }
  return [];
}

function filterColumnCategory(filterKey) {
  currentBlogFilter = filterKey;
  currentBlogPage = 1;

  // Update Tab Active state (Desktop)
  const tabs = document.querySelectorAll('.column-category-tabs .col-tab-btn');
  tabs.forEach(tab => {
    if (tab.getAttribute('data-filter') === filterKey) {
      tab.classList.add('active');
    } else {
      tab.classList.remove('active');
    }
  });

  // Update Mobile Dropdown
  syncDropdownSelected('blog-mobile-dropdown', filterKey);

  renderBlogArchive();
}
window.filterColumnCategory = filterColumnCategory;

function goToBlogArchivePage(page) {
  currentBlogPage = page;
  renderBlogArchive();

  // Smooth scroll to top of archive section
  const section = document.getElementById('blog-archive-section');
  if (section) {
    const headerHeight = document.getElementById('site-header')?.offsetHeight || 72;
    const targetPos = section.getBoundingClientRect().top + window.scrollY - headerHeight - 15;
    window.scrollTo({ top: targetPos, behavior: 'smooth' });
  }
}

function renderBlogArchive() {
  const allArticles = getBlogArticlesData();
  if (!allArticles || allArticles.length === 0) return;

  // 1. Filter articles by category
  let filtered = allArticles;
  if (currentBlogFilter !== 'all') {
    filtered = allArticles.filter(item => {
      if (item.category === currentBlogFilter) return true;
      if (currentBlogFilter === 'tic' && (item.category === 'tic-adhd' || item.category === 'tic')) return true;
      if (currentBlogFilter === 'adhd' && (item.category === 'tic-adhd' || item.category === 'adhd')) return true;
      if (currentBlogFilter === 'anxiety' && item.category === 'anxiety') return true;
      if (currentBlogFilter === 'panic' && item.category === 'panic') return true;
      if (currentBlogFilter === 'sleep' && item.category === 'sleep') return true;
      if (currentBlogFilter === 'autonomic' && item.category === 'autonomic') return true;
      if (currentBlogFilter === 'hyperhidrosis' && item.category === 'hyperhidrosis') return true;
      if (currentBlogFilter === 'ibs' && item.category === 'ibs') return true;
      if (currentBlogFilter === 'syncope' && item.category === 'syncope') return true;
      if (currentBlogFilter === 'general' && item.category === 'general') return true;
      return false;
    });
  }

  const featContainer = document.getElementById('featured-article-container');
  const archiveGrid = document.getElementById('column-cards-grid');
  const pagNav = document.getElementById('blog-pagination-nav');

  // Case A: No articles in this category
  if (filtered.length === 0) {
    if (featContainer) featContainer.style.display = 'none';
    if (archiveGrid) {
      archiveGrid.innerHTML = `
        <div class="column-empty-state" style="grid-column: 1 / -1; padding: 60px 20px; text-align: center;">
          <div class="empty-icon" style="font-size: 2.4rem; color: #CBD5E1; margin-bottom: 12px;"><i class="ph-bold ph-newspaper-clipping"></i></div>
          <p class="empty-title" style="font-size: 1.1rem; font-weight: 700; color: #334155; margin-bottom: 6px;">선택하신 카테고리의 등록된 칼럼이 없습니다.</p>
          <p class="empty-sub" style="font-size: 0.92rem; color: #64748B;">손지웅 대표원장의 전문 의학 칼럼이 곧 업데이트될 예정입니다.</p>
        </div>
      `;
    }
    if (pagNav) pagNav.innerHTML = '';
    return;
  }

  // Case B: At least 1 article exists -> Featured Article is the latest 1 (filtered[0])
  const featuredArticle = filtered[0];
  if (featContainer) {
    featContainer.style.display = 'block';
    const featEl = document.getElementById('featured-article-element');
    if (featEl) {
      featEl.setAttribute('data-category', featuredArticle.category);
      featEl.onclick = () => { location.href = featuredArticle.url; };
    }
    const featThumbWrap = featContainer.querySelector('.featured-thumb-wrap');
    if (featThumbWrap) {
      featThumbWrap.href = featuredArticle.url;
      featThumbWrap.setAttribute('aria-label', featuredArticle.title);
      featThumbWrap.classList.toggle('square-thumbnail', featuredArticle.thumbnailFormat === 'square');
    }
    const featThumbImg = document.getElementById('featured-thumb-img');
    if (featThumbImg) {
      syncFeaturedArticleThumbnail(featThumbImg, featuredArticle);
      featThumbImg.setAttribute('height', featuredArticle.thumbnailFormat === 'square' ? '600' : '375');
    }
    const featCatBadge = document.getElementById('featured-cat-badge');
    if (featCatBadge) {
      featCatBadge.textContent = featuredArticle.categoryName;
      featCatBadge.className = 'editorial-cat-badge col-badge-pill-inline ' + featuredArticle.category;
    }
    const featTitleLink = document.getElementById('featured-title-link');
    if (featTitleLink) {
      featTitleLink.textContent = featuredArticle.title;
      featTitleLink.href = featuredArticle.url;
    }
    const featSummary = document.getElementById('featured-summary');
    if (featSummary) {
      featSummary.textContent = featuredArticle.summary;
    }
    const featDate = document.getElementById('featured-date');
    if (featDate) {
      featDate.textContent = featuredArticle.date;
    }
    const featAuthor = document.getElementById('featured-author');
    if (featAuthor) {
      featAuthor.innerHTML = '<i class="ph-bold ph-stethoscope"></i> ' + (featuredArticle.author || '손지웅 대표원장');
    }
    const featReadLink = document.getElementById('featured-read-link');
    if (featReadLink) {
      featReadLink.href = featuredArticle.url;
    }
  }

  // 2. Remaining articles go to Archive Grid (Desktop 3-Column, Tablet 2-Column, Mobile 1-Column)
  const remaining = filtered.slice(1);
  const totalRemaining = remaining.length;
  const totalPages = Math.ceil(totalRemaining / BLOG_ITEMS_PER_PAGE) || 1;

  if (currentBlogPage > totalPages) currentBlogPage = totalPages;
  if (currentBlogPage < 1) currentBlogPage = 1;

  if (archiveGrid) {
    if (totalRemaining === 0) {
      archiveGrid.innerHTML = `
        <div style="grid-column: 1 / -1; padding: 48px 20px; text-align: center; color: #64748B;">
          <p style="font-size: 0.95rem; font-weight: 500;">상단에 소개된 대표 칼럼 외 추가 아카이브 칼럼이 곧 업데이트될 예정입니다.</p>
        </div>
      `;
    } else {
      const startIndex = (currentBlogPage - 1) * BLOG_ITEMS_PER_PAGE;
      const endIndex = Math.min(startIndex + BLOG_ITEMS_PER_PAGE, totalRemaining);
      const pageItems = remaining.slice(startIndex, endIndex);

      let gridHtml = '';
      pageItems.forEach(item => {
        const itemImgSrc = getArticleThumbnail(item);
        const itemWebpSrc = getArticleWebpThumbnail(item);
        const itemPictureOpen = itemWebpSrc
          ? `<picture><source srcset="${itemWebpSrc}" type="image/webp">`
          : '';
        const itemPictureClose = itemWebpSrc ? '</picture>' : '';
        gridHtml += `
          <article class="brand-archive-item static-column-card" 
                   data-category="${item.category}"
                   onclick="location.href='${item.url}'">
            <a href="${item.url}" class="brand-archive-thumb-wrap${item.thumbnailFormat === 'square' ? ' square-thumbnail' : ''}" aria-label="${item.title}">
              ${itemPictureOpen}
              <img src="${itemImgSrc}" alt="${item.title}" class="brand-archive-thumb-img" loading="lazy">
              ${itemPictureClose}
            </a>
            <div class="brand-archive-info">
              <h3 class="brand-archive-title">
                <a href="${item.url}" class="brand-archive-title-link">${item.title}</a>
              </h3>
              <div class="brand-archive-meta">
                <span class="brand-archive-date">${item.date}</span>
                <span class="brand-archive-sep">·</span>
                <span class="brand-archive-author">${item.author || '손지웅 대표원장'}</span>
              </div>
              <a href="${item.url}" class="brand-archive-read-link">
                <span>칼럼 읽기</span>
                <i class="ph-bold ph-arrow-right"></i>
              </a>
            </div>
          </article>
        `;
      });
      archiveGrid.innerHTML = gridHtml;
    }
  }

  // 3. Render Pagination
  if (pagNav) {
    if (totalPages <= 1) {
      pagNav.innerHTML = '';
    } else {
      let pagHtml = `
        <button type="button" class="blog-pag-btn prev" ${currentBlogPage === 1 ? 'disabled' : ''} onclick="goToBlogArchivePage(${currentBlogPage - 1})" aria-label="이전 페이지">
          <i class="ph-bold ph-caret-left"></i>
        </button>
      `;

      for (let p = 1; p <= totalPages; p++) {
        pagHtml += `
          <button type="button" class="blog-pag-btn ${p === currentBlogPage ? 'active' : ''}" ${p === currentBlogPage ? 'aria-current="page"' : ''} onclick="goToBlogArchivePage(${p})">
            ${p}
          </button>
        `;
      }

      pagHtml += `
        <button type="button" class="blog-pag-btn next" ${currentBlogPage === totalPages ? 'disabled' : ''} onclick="goToBlogArchivePage(${currentBlogPage + 1})" aria-label="다음 페이지">
          <i class="ph-bold ph-caret-right"></i>
        </button>
      `;
      pagNav.innerHTML = pagHtml;
    }
  }
}

function initBlogArchiveEngine() {
  bindMobileDropdownGlobalEvents();

  // Setup Mobile Dropdown for Blog
  setupCustomDropdown('blog-mobile-dropdown', (filterKey) => {
    filterColumnCategory(filterKey);
  });

  const dataEl = document.getElementById('blog-articles-data');
  if (dataEl) {
    renderBlogArchive();
  }
}

function openDefaultColumnModal(catKey) {
  const found = DEFAULT_COLUMNS_DATA[catKey];
  if (!found) return;

  currentOpenedCustomColumnId = null; // Default column cannot be deleted
  const modal = document.getElementById('column-reader-modal');
  const catEl = document.getElementById('col-reader-category');
  const titleEl = document.getElementById('col-reader-title');
  const authorEl = document.getElementById('col-reader-author');
  const dateEl = document.getElementById('col-reader-date');
  const photoBox = document.getElementById('col-reader-photo-box');
  const photoEl = document.getElementById('col-reader-photo');
  const bodyEl = document.getElementById('col-reader-body');
  const hashtagsEl = document.getElementById('col-reader-hashtags');
  const deleteBtn = document.getElementById('btn-delete-custom-col');

  if (catEl) {
    catEl.textContent = found.categoryName;
    catEl.className = 'case-tag-pill ' + found.category;
  }
  if (titleEl) titleEl.textContent = found.title;
  if (authorEl) authorEl.textContent = found.author;
  if (dateEl) dateEl.textContent = found.date;

  if (found.image && photoBox && photoEl) {
    photoEl.src = found.image;
    photoBox.style.display = 'block';
  } else if (photoBox) {
    photoBox.style.display = 'none';
  }

  if (bodyEl) bodyEl.innerHTML = found.content.replace(/\n/g, '<br>');
  if (hashtagsEl) {
    hashtagsEl.innerHTML = '';
    hashtagsEl.style.display = 'none';
  }
  if (deleteBtn) deleteBtn.style.display = 'none';

  if (modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
}

function openCustomColumnReader(colId) {
  const customColumns = JSON.parse(localStorage.getItem('healim_custom_columns') || '[]');
  const found = customColumns.find(c => c.id === colId);
  if (!found) return;

  currentOpenedCustomColumnId = colId;
  const modal = document.getElementById('column-reader-modal');
  const catEl = document.getElementById('col-reader-category');
  const titleEl = document.getElementById('col-reader-title');
  const authorEl = document.getElementById('col-reader-author');
  const dateEl = document.getElementById('col-reader-date');
  const photoBox = document.getElementById('col-reader-photo-box');
  const photoEl = document.getElementById('col-reader-photo');
  const bodyEl = document.getElementById('col-reader-body');
  const hashtagsEl = document.getElementById('col-reader-hashtags');
  const deleteBtn = document.getElementById('btn-delete-custom-col');

  if (catEl) {
    catEl.textContent = found.categoryName;
    catEl.className = 'case-tag-pill ' + found.category;
  }
  if (titleEl) titleEl.textContent = found.title;
  if (authorEl) authorEl.textContent = found.author || '손지웅 대표원장';
  if (dateEl) dateEl.textContent = found.date;

  if (found.image && photoBox && photoEl) {
    photoEl.src = found.image;
    photoBox.style.display = 'block';
  } else if (photoBox) {
    photoBox.style.display = 'none';
  }

  if (bodyEl) bodyEl.innerHTML = found.content.replace(/\n/g, '<br>');

  if (hashtagsEl) {
    const list = found.hashtags || [];
    if (list.length) {
      hashtagsEl.innerHTML = renderHashtagPills(list);
      hashtagsEl.style.display = 'block';
    } else {
      hashtagsEl.innerHTML = '';
      hashtagsEl.style.display = 'none';
    }
  }

  if (deleteBtn) deleteBtn.style.display = 'inline-flex';

  if (modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
}

function closeColumnReader() {
  const modal = document.getElementById('column-reader-modal');
  currentOpenedCustomColumnId = null;
  if (modal) {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }
}

function deleteCurrentCustomColumn() {
  if (!currentOpenedCustomColumnId) return;
  if (!confirm('정말 이 칼럼을 삭제하시겠습니까?')) return;

  let customColumns = JSON.parse(localStorage.getItem('healim_custom_columns') || '[]');
  customColumns = customColumns.filter(c => c.id !== currentOpenedCustomColumnId);
  localStorage.setItem('healim_custom_columns', JSON.stringify(customColumns));

  closeColumnReader();
  showAuthToast('🗑️ 칼럼이 삭제되었습니다.');
  renderCustomColumns();
}

function downloadColumnMarkdown() {
  const cat = document.getElementById('column-input-category').value;
  const title = document.getElementById('column-input-title').value.trim() || '의학 칼럼';
  const dateVal = document.getElementById('column-input-date').value || new Date().toISOString().split('T')[0];
  const content = document.getElementById('column-input-content').value.trim() || '';
  const hashtagsVal = document.getElementById('column-input-hashtags')?.value.trim() || '';
  const catName = CATEGORY_NAME_MAP[cat] || '신경정신';

  const mdContent = `---
title: "${title}"
date: ${dateVal}
category: "${cat}"
category_name: "${catName}"
author: "손지웅 대표원장"
hashtags: "${hashtagsVal}"
summary: "${content.slice(0, 120)}..."
---

${content}
`;

  const blob = new Blob([mdContent], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `column-${cat}-${dateVal}.md`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}



// ==========================================================================
// 12. ONLINE INQUIRY & 1:1 Q&A CONSULTATION ENGINE
// ==========================================================================
let currentInquiryFilter = 'all';
let currentInquirySearchQuery = '';
let currentOpenedInquiryId = null;
let inquiryUnsubscribe = null;
let adminInquiryUnsubscribe = null;
let lastInquirySubmitTime = 0;

// ==========================================================================
// FIREBASE REAL-TIME CLOUD DATABASE SETUP & CONFIG
// ==========================================================================
let db = null;
let auth = null;
let isFirebaseConnected = false;

// Default Firebase Configuration (Official Production healimbd-web app)
const DEFAULT_FIREBASE_CONFIG = {
  apiKey: "AIzaSyDkvUH811bBK5FepUZqIk7s7_n-yYydMn4",
  authDomain: "healimbd-b726f.firebaseapp.com",
  projectId: "healimbd-b726f",
  storageBucket: "healimbd-b726f.firebasestorage.app",
  messagingSenderId: "456254993853",
  appId: "1:456254993853:web:e4d01aa0f32607bb5eced4",
  measurementId: "G-VT6QHEM9MR"
};

function getFirebaseConfig() {
  const custom = localStorage.getItem('healim_custom_firebase_config');
  if (custom) {
    try {
      return JSON.parse(custom);
    } catch (e) {}
  }
  return DEFAULT_FIREBASE_CONFIG;
}

// XSS Prevention / HTML Sanitizer Utility
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// ReCAPTCHA Enterprise Site Key for Firebase App Check
const RECAPTCHA_ENTERPRISE_SITE_KEY = "6Lc48KItAAAAAFD-0iaoa_Q7WeLAouQWWk_MGjCW";
let appCheck = null;

let isAdminVerified = false;

function initFirebase() {
  if (typeof firebase === 'undefined') {
    return;
  }

  try {
    const config = getFirebaseConfig();
    
    // 1. Initialize Firebase App or reuse existing instance
    if (!firebase.apps || !firebase.apps.length) {
      firebase.initializeApp(config);
    }

    // 2. Initialize Firebase App Check IMMEDIATELY AFTER app initialization AND BEFORE Firestore calls
    initFirebaseAppCheck();

    // 3. Initialize Firebase Auth
    auth = firebase.auth ? firebase.auth() : null;

    // 4. Initialize Firestore AFTER App Check is initialized
    db = firebase.firestore();
    isFirebaseConnected = true;

    // Share the member/admin listener instead of overwriting member UI with
    // a second, administrator-only interpretation of the same account.
    setupFirebaseAuthListener();

    // 6. Listen to real-time updates from Cloud Firestore
    listenToCloudInquiries();
  } catch (err) {
    console.warn('Firebase initialization notice:', err);
    isFirebaseConnected = false;
  }
}

function initFirebaseAppCheck() {
  if (typeof firebase === 'undefined' || typeof firebase.appCheck !== 'function') {
    return null;
  }
  if (appCheck) {
    return appCheck;
  }

  try {
    // Development / Localhost Debug Token: separated so it only runs on local dev hostnames
    if (typeof location !== 'undefined' && (location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      self.FIREBASE_APPCHECK_DEBUG_TOKEN = true;
    }

    const appCheckInstance = firebase.appCheck();
    if (firebase.appCheck.ReCaptchaEnterpriseProvider) {
      appCheckInstance.activate(
        new firebase.appCheck.ReCaptchaEnterpriseProvider(RECAPTCHA_ENTERPRISE_SITE_KEY),
        true // isTokenAutoRefreshEnabled: true
      );
      appCheck = appCheckInstance;
    }
    return appCheckInstance;
  } catch (e) {
    console.warn('Firebase App Check initialization notice:', e);
    return null;
  }
}

// Singleton Realtime Listener with Duplicate Prevention & Limit
let cloudInquiriesCache = [];

// Singleton Realtime Listener with Duplicate Prevention & Limit (Pure Firestore Source of Truth)
function isServerInquiryList() {
  return Boolean(document.querySelector('#inquiry-list-tbody[data-server-inquiry-list="true"]'));
}

function inquiryArchiveUrl(page, category, search) {
  const params = new URLSearchParams({ page: String(page) });
  if (category && category !== 'all') params.set('category', category);
  if (search) params.set('q', search);
  return '/inquiry/?' + params;
}

function listenToCloudInquiries() {
  // The public archive is paginated on the server. A limited live snapshot
  // must never replace its older pages or their crawlable links.
  if (isServerInquiryList() || document.getElementById('inquiry-detail-data') || !db) return;

  // Purge any stale legacy local inquiries cache
  try {
    localStorage.removeItem('healim_online_inquiries');
  } catch (e) {}

  // Unsubscribe existing listener if already active
  if (inquiryUnsubscribe) {
    inquiryUnsubscribe();
    inquiryUnsubscribe = null;
  }

  try {
    inquiryUnsubscribe = db.collection('online_inquiries')
      .orderBy('createdAt', 'desc')
      .limit(50)
      .onSnapshot((snapshot) => {
        // Track doc changes for logging / removed events
        snapshot.docChanges().forEach((change) => {
          if (change.type === 'removed') {
            console.log('[FIRESTORE STREAM] Document removed:', change.doc.id);
          }
        });

        // Authoritative reconstruction directly from current snapshot docs
        const cloudItems = [];
        snapshot.docs.forEach(doc => {
          const data = doc.data();
          let dateStr = '';
          if (data.createdAt && typeof data.createdAt.toDate === 'function') {
            const d = data.createdAt.toDate();
            dateStr = `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
          } else if (data.date) {
            dateStr = data.date;
          }

          cloudItems.push({
            id: doc.id,
            region: data.region || '',
            ageText: data.ageText || '',
            gender: data.gender || '',
            nickname: data.nickname || '',
            category: data.category || 'etc',
            disease: getCategoryTitle(data.category || 'etc'),
            title: data.title || '',
            content: data.content || '',
            status: data.status || 'pending',
            answer: data.answer || '',
            date: dateStr
          });
        });

        cloudInquiriesCache = cloudItems;
        try {
          localStorage.setItem('healim_cloud_inquiries', JSON.stringify(cloudItems));
        } catch (e) {}

        // Re-render UI strictly from current Firestore snapshot
        renderInquiryList();
      }, (error) => {
        console.warn('Cloud Firestore stream notice:', error.message);
      });
  } catch (e) {}
}

function initOnlineInquiry() {
  const detailData = document.getElementById('inquiry-detail-data');
  if (detailData) {
    initStandaloneInquiry(detailData);
    return;
  }
  const tbody = document.getElementById('inquiry-list-tbody');
  if (!tbody) return;

  // Initialize Mobile Category Dropdown events
  bindMobileDropdownGlobalEvents();
  setupCustomDropdown('inquiry-mobile-dropdown', (val, label) => {
    filterInquiryCategory(val, label);
  });

  if (isServerInquiryList()) {
    currentInquiryFilter = document.getElementById('inquiry-search-category')?.value || 'all';
    currentInquirySearchQuery = document.getElementById('inquiry-search-input')?.value || '';
    syncDropdownSelected('inquiry-mobile-dropdown', currentInquiryFilter);
    const option = document.querySelector('#inquiry-category-tabs .inquiry-tab-btn.active');
    const label = document.querySelector('#inquiry-mobile-dropdown .dropdown-selected-label');
    if (label && currentInquiryFilter !== 'all' && option) label.textContent = option.textContent;
  }

  // Initialize Firebase Cloud connection for writing and administrator controls.
  initFirebase();

  renderInquiryList();

  // Bind browser history navigation (Back / Forward)
  if (!window.inquiryPopstateBound) {
    window.inquiryPopstateBound = true;
    window.addEventListener('popstate', () => {
      const match = window.location.pathname.match(/\/inquiry\/(inq_[0-9A-Za-z_-]+)\/?$/);
      if (match && match[1]) {
        openInquiryDetailModal(match[1]);
      } else {
        const modal = document.getElementById('inquiry-detail-modal');
        if (modal && modal.classList.contains('active')) {
          modal.classList.remove('active');
          currentOpenedInquiryId = null;
        }
      }
    });
  }

  // Auto-open modal if URL contains valid inquiryId on initial load
  const initialMatch = window.location.pathname.match(/\/inquiry\/(inq_[0-9A-Za-z_-]+)\/?$/);
  if (initialMatch && initialMatch[1]) {
    setTimeout(() => {
      openInquiryDetailModal(initialMatch[1]);
    }, 300);
  }
}

// A direct detail URL subscribes only to its own document, including old posts
// outside the list cache. Public SSR remains readable before Firebase loads.
function initStandaloneInquiry(dataElement) {
  let inquiry;
  try {
    inquiry = JSON.parse(dataElement.textContent);
    if (!/^inq_[0-9A-Za-z_-]{1,64}$/.test(inquiry.id)) return;
  } catch (error) {
    console.warn('[INQUIRY DETAIL DATA]', error.message);
    return;
  }
  currentOpenedInquiryId = inquiry.id;
  cloudInquiriesCache = [inquiry];
  renderStandaloneInquiryAnswer(inquiry);
  initFirebase();
  if (!db) return;
  inquiryUnsubscribe = db.collection('online_inquiries').doc(inquiry.id).onSnapshot(snapshot => {
    if (!snapshot.exists) {
      window.location.assign('/inquiry/');
      return;
    }
    const data = snapshot.data();
    const answeredAt = data.answeredAt?.toDate?.();
    const answerDate = answeredAt ? answeredAt.toLocaleDateString('sv-SE').replace(/-/g, '.') : inquiry.answerDate;
    const current = { ...inquiry, ...data, id: inquiry.id, answerDate };
    cloudInquiriesCache = [current];
    renderStandaloneInquiryAnswer(current);
  }, error => {
    console.warn('[INQUIRY DETAIL SYNC]', error.code || error.message);
  });
}

function renderStandaloneInquiryAnswer(inquiry) {
  const answered = inquiry.status === 'answered' && Boolean(inquiry.answer?.trim());
  const status = document.getElementById('standalone-inquiry-status');
  status.textContent = answered ? '답변완료' : '답변대기';
  status.className = 'detail-status-tag ' + (answered ? 'answered' : 'pending');
  document.getElementById('doctor-answer').style.display = answered ? 'block' : 'none';
  document.getElementById('standalone-unanswered').style.display = answered ? 'none' : 'block';
  document.getElementById('standalone-answer-content').innerHTML = renderDoctorAnswer(inquiry.answer);
  document.getElementById('standalone-answer-date').textContent = '답변일: ' + (inquiry.answerDate || inquiry.date);
  document.getElementById('standalone-reply-label').textContent = answered ? '원장님 답변 수정하기' : '원장님 답변 작성하기';
}

function getStoredInquiries() {
  let cloudInquiries = cloudInquiriesCache;
  if (!cloudInquiries || !cloudInquiries.length) {
    const cloudStored = localStorage.getItem('healim_cloud_inquiries');
    if (cloudStored) {
      try {
        cloudInquiries = JSON.parse(cloudStored);
        if (!Array.isArray(cloudInquiries)) cloudInquiries = [];
      } catch (e) {
        cloudInquiries = [];
      }
    }
  }

  return cloudInquiries || [];
}

let currentInquiryPage = 1;
const INQUIRY_PAGE_SIZE = 10;

function goToInquiryPage(page) {
  if (isServerInquiryList()) {
    window.location.assign(inquiryArchiveUrl(page, currentInquiryFilter, currentInquirySearchQuery));
    return;
  }
  currentInquiryPage = page;
  renderInquiryList();

  const boardSection = document.querySelector('.inquiry-board-section') || document.getElementById('inquiry-table');
  if (boardSection) {
    const headerHeight = document.getElementById('site-header')?.offsetHeight || 72;
    const targetPos = boardSection.getBoundingClientRect().top + window.scrollY - headerHeight - 15;
    window.scrollTo({ top: targetPos, behavior: 'smooth' });
  }
}
window.goToInquiryPage = goToInquiryPage;

function renderInquiryList() {
  if (isServerInquiryList()) return;
  const tbody = document.getElementById('inquiry-list-tbody');
  const table = document.getElementById('inquiry-table');
  const emptyState = document.getElementById('inquiry-empty-state');
  const pagNav = document.getElementById('inquiry-pagination-nav');
  if (!tbody) return;

  const allItems = getStoredInquiries();

  // Keep the server-rendered, crawlable links visible until Firestore has
  // delivered the authoritative browser-side snapshot.
  if (allItems.length === 0 && tbody.querySelector('[data-ssr-inquiry="true"]')) {
    return;
  }

  // Filter by Category
  let filtered = allItems;
  if (currentInquiryFilter !== 'all') {
    filtered = filtered.filter(item => item.category === currentInquiryFilter);
  }

  // Filter by Search Query
  if (currentInquirySearchQuery) {
    const q = currentInquirySearchQuery.toLowerCase();
    filtered = filtered.filter(item => 
      (item.title && item.title.toLowerCase().includes(q)) ||
      (item.disease && item.disease.toLowerCase().includes(q)) ||
      (item.content && item.content.toLowerCase().includes(q)) ||
      (item.nickname && item.nickname.toLowerCase().includes(q)) ||
      (item.region && item.region.toLowerCase().includes(q)) ||
      (item.ageText && item.ageText.toLowerCase().includes(q))
    );
  }

  if (filtered.length === 0) {
    tbody.innerHTML = '';
    if (table) table.style.display = 'none';
    if (emptyState) emptyState.style.display = 'block';
    if (pagNav) {
      pagNav.style.display = 'none';
      pagNav.innerHTML = '';
    }
    return;
  }

  if (table) table.style.display = '';
  if (emptyState) emptyState.style.display = 'none';

  const totalItems = filtered.length;
  const totalPages = Math.ceil(totalItems / INQUIRY_PAGE_SIZE);
  if (currentInquiryPage > totalPages) {
    currentInquiryPage = Math.max(1, totalPages);
  }

  const startIndex = (currentInquiryPage - 1) * INQUIRY_PAGE_SIZE;
  const pagedItems = filtered.slice(startIndex, startIndex + INQUIRY_PAGE_SIZE);

  let html = '';
  pagedItems.forEach((item, index) => {
    const num = totalItems - (startIndex + index);
    const catClass = escapeHtml(item.category || 'etc');
    const isAnswered = item.status === 'answered';
    const statusText = isAnswered ? '답변완료' : '답변대기';
    const statusClass = isAnswered ? 'answered' : 'pending';
    const cleanTitle = escapeHtml(item.title);
    const authorInfo = formatAuthorInfo(item);
    const cleanNickname = escapeHtml(authorInfo);
    const cleanDate = escapeHtml(item.date || '');
    const cleanDisease = escapeHtml(item.disease || getCategoryTitle(item.category));
    const cleanId = escapeHtml(item.id);

    html += `
      <tr onclick="handleInquiryRowClick(event, '${cleanId}')">
        <td class="col-num">${num}</td>
        <td class="col-cat">
          <span class="inq-cat-tag ${catClass}">${cleanDisease}</span>
        </td>
        <td class="col-title">
          <a href="/inquiry/${cleanId}/" class="table-title-link" onclick="handleInquiryLinkClick(event, '${cleanId}')">
            <span>${cleanTitle}</span>
          </a>
        </td>
        <td class="col-info">${cleanNickname}</td>
        <td class="col-date">${cleanDate}</td>
        <td class="col-status">
          <span class="inq-status-indicator ${statusClass}">
            <span class="inq-status-dot">●</span>
            <span class="inq-status-text">${statusText}</span>
          </span>
        </td>
      </tr>
    `;
  });

  tbody.innerHTML = html;

  // Real Pagination Render (Only when > 10 items)
  if (pagNav) {
    if (totalItems > INQUIRY_PAGE_SIZE && totalPages > 1) {
      pagNav.style.display = 'flex';
      let pagHtml = `
        <button type="button" class="inquiry-pag-btn prev" ${currentInquiryPage === 1 ? 'disabled' : ''} onclick="goToInquiryPage(${currentInquiryPage - 1})" aria-label="이전 페이지">
          <i class="ph-bold ph-caret-left"></i>
        </button>
      `;
      for (let p = 1; p <= totalPages; p++) {
        pagHtml += `
          <button type="button" class="inquiry-pag-btn ${p === currentInquiryPage ? 'active' : ''}" ${p === currentInquiryPage ? 'aria-current="page"' : ''} onclick="goToInquiryPage(${p})">
            ${p}
          </button>
        `;
      }
      pagHtml += `
        <button type="button" class="inquiry-pag-btn next" ${currentInquiryPage === totalPages ? 'disabled' : ''} onclick="goToInquiryPage(${currentInquiryPage + 1})" aria-label="다음 페이지">
          <i class="ph-bold ph-caret-right"></i>
        </button>
      `;
      pagNav.innerHTML = pagHtml;
    } else {
      pagNav.style.display = 'none';
      pagNav.innerHTML = '';
    }
  }
}

function getCategoryTitle(cat) {
  const map = {
    tic: '틱장애·뚜렛',
    adhd: 'ADHD·집중력',
    panic: '공황장애',
    anxiety: '불안·공포',
    sleep: '수면·불면증',
    autonomic: '자율신경',
    hyperhidrosis: '다한증',
    ibs: '과민성대장',
    headache: '두통·어지럼',
    depression: '우울·강박',
    child: '소아 성장·야뇨',
    fatigue: '만성피로·번아웃',
    etc: '기타 질환'
  };
  return map[cat] || '기타 질환';
}

function filterInquiryCategory(cat, label) {
  if (isServerInquiryList()) {
    window.location.assign(inquiryArchiveUrl(1, cat, currentInquirySearchQuery));
    return;
  }
  currentInquiryFilter = cat;
  currentInquiryPage = 1;

  // Sync Desktop tabs
  const btns = document.querySelectorAll('#inquiry-category-tabs .inquiry-tab-btn');
  btns.forEach(btn => {
    if (btn.getAttribute('data-category') === cat) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  // Sync Mobile Dropdown options
  syncDropdownSelected('inquiry-mobile-dropdown', cat);

  // Sync Mobile Dropdown toggle label
  const toggleLabel = document.querySelector('#inquiry-mobile-dropdown .dropdown-selected-label');
  if (toggleLabel) {
    if (cat === 'all') {
      toggleLabel.textContent = '질환 선택하기';
    } else {
      const activeOpt = document.querySelector(`#inquiry-mobile-dropdown .dropdown-option[data-value="${cat}"]`);
      toggleLabel.textContent = activeOpt?.querySelector('span')?.textContent.trim() || label || '질환 선택하기';
    }
  }

  renderInquiryList();
}
window.filterInquiryCategory = filterInquiryCategory;

function handleInquirySearch(query) {
  if (isServerInquiryList()) {
    window.location.assign(inquiryArchiveUrl(1, currentInquiryFilter, query.trim()));
    return;
  }
  currentInquirySearchQuery = query.trim();
  currentInquiryPage = 1;
  renderInquiryList();
}

// Detail Modal & Link Handlers
function handleInquiryLinkClick(event, id) {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.button === 1) {
    return; // Allow native new tab navigation
  }
  event.preventDefault();
  handleInquiryOpen(id);
}

function handleInquiryRowClick(event, id) {
  if (event.target.closest('a')) {
    return;
  }
  handleInquiryOpen(id);
}

function handleInquiryClick(id) {
  handleInquiryOpen(id);
}

function handleInquiryOpen(id) {
  try {
    if (window.location.pathname.includes('/inquiry')) {
      history.pushState({ inquiryId: id }, '', '/inquiry/' + id + '/');
    }
  } catch (e) {}
  openInquiryDetailModal(id);
}

function openAuthorDeleteModal() {
  const modal = document.getElementById('inquiry-author-delete-modal');
  const input = document.getElementById('author-delete-pwd-input');
  const errorEl = document.getElementById('author-delete-pwd-error');
  if (input) input.value = '';
  if (errorEl) errorEl.style.display = 'none';
  if (modal) modal.style.display = 'flex';
  setTimeout(() => { if (input) input.focus(); }, 100);
}

function closeAuthorDeleteModal() {
  const modal = document.getElementById('inquiry-author-delete-modal');
  if (modal) modal.style.display = 'none';
}

async function handleAuthorDeleteSubmit(e) {
  e.preventDefault();
  if (!currentOpenedInquiryId) return;

  const input = document.getElementById('author-delete-pwd-input');
  const errorEl = document.getElementById('author-delete-pwd-error');
  const submitBtn = document.getElementById('author-delete-confirm-btn');
  const pwd = input ? input.value.trim() : '';

  if (!/^\d{6}$/.test(pwd)) {
    if (errorEl) {
      errorEl.textContent = '삭제 비밀번호는 숫자 6자리여야 합니다.';
      errorEl.style.display = 'block';
    }
    return;
  }

  if (!confirm('문의를 삭제하시겠습니까?\n문의와 등록된 답변이 모두 삭제되며 복구할 수 없습니다.')) {
    return;
  }

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = '삭제 확인 중...';
  }
  if (errorEl) errorEl.style.display = 'none';

  try {
    let appCheckToken = '';
    if (typeof firebase !== 'undefined' && typeof firebase.appCheck === 'function') {
      try {
        const tokenObj = await firebase.appCheck().getToken();
        if (tokenObj && tokenObj.token) {
          appCheckToken = tokenObj.token;
        }
      } catch (err) {
        console.warn('App Check token notice:', err);
      }
    }

    const resp = await fetch('/api/delete-inquiry', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Firebase-AppCheck': appCheckToken
      },
      body: JSON.stringify({
        inquiryId: currentOpenedInquiryId,
        password: pwd
      })
    });

    const result = await resp.json();

    if (!resp.ok || !result.success) {
      if (errorEl) {
        errorEl.textContent = result.message || '삭제 비밀번호가 일치하지 않습니다.';
        errorEl.style.display = 'block';
      }
      return;
    }

    closeAuthorDeleteModal();
    closeInquiryDetailModal();
    showAuthToast('상담글이 성공적으로 삭제되었습니다.');
  } catch (err) {
    console.error('[AUTHOR DELETE ERROR]', err);
    if (errorEl) {
      errorEl.textContent = '문의 삭제 처리 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.';
      errorEl.style.display = 'block';
    }
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = '삭제하기';
    }
  }
}


function openInquiryDetailModal(id) {
  const items = getStoredInquiries();
  const inquiry = items.find(item => item.id === id);
  if (!inquiry) return;

  currentOpenedInquiryId = id;

  const modal = document.getElementById('inquiry-detail-modal');
  const diseaseEl = document.getElementById('view-inq-disease');
  const statusEl = document.getElementById('view-inq-status');
  const titleEl = document.getElementById('view-inq-title');
  const nicknameEl = document.getElementById('view-inq-nickname');
  const dateEl = document.getElementById('view-inq-date');
  const contentEl = document.getElementById('view-inq-content');
  const answerWrapper = document.getElementById('view-doctor-answer-wrapper');
  const answerContentEl = document.getElementById('view-doctor-answer-content');
  const unansweredBox = document.getElementById('view-unanswered-box');
  const adminControls = document.getElementById('inquiry-admin-controls');

  if (diseaseEl) diseaseEl.textContent = inquiry.disease || getCategoryTitle(inquiry.category);
  if (statusEl) {
    const isAnswered = inquiry.status === 'answered';
    statusEl.textContent = isAnswered ? '답변완료' : '답변대기';
    statusEl.className = 'detail-status-tag ' + (isAnswered ? 'answered' : 'pending');
  }
  if (titleEl) titleEl.textContent = inquiry.title;
  const authorEl = document.getElementById('view-inq-author') || nicknameEl;
  if (authorEl) authorEl.textContent = formatAuthorInfo(inquiry);
  if (nicknameEl && nicknameEl !== authorEl) nicknameEl.textContent = formatAuthorInfo(inquiry);
  if (dateEl) dateEl.textContent = inquiry.date || '';
  if (contentEl) contentEl.textContent = inquiry.content;

  if (inquiry.status === 'answered' && inquiry.answer) {
    if (answerWrapper) answerWrapper.style.display = 'block';
    if (unansweredBox) unansweredBox.style.display = 'none';
    if (answerContentEl) answerContentEl.textContent = inquiry.answer;
  } else {
    if (answerWrapper) answerWrapper.style.display = 'none';
    if (unansweredBox) unansweredBox.style.display = 'block';
  }

  // Admin buttons visibility
  if (adminControls) {
    const isAdmin = checkIsAdminUser();
    adminControls.style.display = isAdmin ? 'flex' : 'none';
  }

  if (modal) modal.classList.add('active');
}

function closeInquiryDetailModal() {
  const modal = document.getElementById('inquiry-detail-modal');
  if (modal) modal.classList.remove('active');
  currentOpenedInquiryId = null;
  try {
    if (window.location.pathname.match(/\/inquiry\/inq_[^/]+\/?$/)) {
      history.pushState({}, '', '/inquiry/');
    }
  } catch (e) {}
}

function checkIsAdminUser() {
  return isAdminVerified && auth && auth.currentUser !== null;
}

function openInquiryWriteModal() {
  const modal = document.getElementById('inquiry-write-modal');
  if (modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    loadInquiryDraft();
    setupInquiryAutoSave();
  }
}

function closeInquiryWriteModal() {
  const modal = document.getElementById('inquiry-write-modal');
  if (modal) {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }
}

let inqAutoSaveBound = false;
function setupInquiryAutoSave() {
  if (inqAutoSaveBound) return;
  inqAutoSaveBound = true;
  const form = document.getElementById('inquiry-submit-form');
  if (!form) return;

  const debouncedSave = debounce(() => {
    saveInquiryDraft();
  }, 1000);

  form.addEventListener('input', debouncedSave);
  form.addEventListener('change', debouncedSave);
}

function saveInquiryDraft() {
  const region = document.getElementById('inq-region')?.value || '';
  const age = document.getElementById('inq-age')?.value || '';
  const gender = document.querySelector('input[name="inq-gender"]:checked')?.value || '남';
  const author = document.getElementById('inq-author')?.value || '';
  const diseaseEl = document.querySelector('input[name="inq-disease"]:checked');
  const diseaseVal = diseaseEl ? diseaseEl.value : '';
  const title = document.getElementById('inq-title')?.value || '';
  const content = document.getElementById('inq-content')?.value || '';

  if (!title && !content && !author) return;

  const draft = {
    region: region,
    age: age,
    gender: gender,
    author: author,
    disease: diseaseVal,
    title: title,
    content: content,
    savedAt: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })
  };
  localStorage.setItem('healim_draft_inquiry', JSON.stringify(draft));
}

function saveInquiryDraftManual() {
  saveInquiryDraft();
  showAuthToast('💾 상담 문의글이 임시저장되었습니다.');
}

function loadInquiryDraft() {
  const draftStr = localStorage.getItem('healim_draft_inquiry');
  if (!draftStr) return;
  try {
    const draft = JSON.parse(draftStr);
    if (!draft.title && !draft.content && !draft.author) return;

    if (draft.region) {
      const el = document.getElementById('inq-region');
      if (el) el.value = draft.region;
    }
    if (draft.age) {
      const el = document.getElementById('inq-age');
      if (el) el.value = draft.age;
    }
    if (draft.gender) {
      const el = document.querySelector(`input[name="inq-gender"][value="${draft.gender}"]`);
      if (el) el.checked = true;
    }
    if (draft.author) {
      const el = document.getElementById('inq-author');
      if (el) el.value = draft.author;
    }
    if (draft.disease) {
      const el = document.querySelector(`input[name="inq-disease"][value="${draft.disease}"]`);
      if (el) el.checked = true;
    }
    if (draft.title) {
      const el = document.getElementById('inq-title');
      if (el) el.value = draft.title;
    }
    if (draft.content) {
      const el = document.getElementById('inq-content');
      if (el) el.value = draft.content;
    }
    showAuthToast(`📝 [${draft.savedAt || '이전'}] 임시저장된 상담글을 불러왔습니다.`);
  } catch (e) {}
}

function clearInquiryDraft() {
  localStorage.removeItem('healim_draft_inquiry');
}

async function handleInquirySubmit(e) {
  e.preventDefault();

  console.log('[INQUIRY SUBMIT] 1. start');

  const submitBtn = document.getElementById('inquiry-submit-btn');

  // Rate Limiting & Cooldown Protection (Anti-Spam)
  const now = Date.now();
  if (now - lastInquirySubmitTime < 5000) {
    alert('상담글은 5초 간격으로 등록하실 수 있습니다. 잠시 후 다시 시도해주세요.');
    return;
  }

  const region = document.getElementById('inq-region')?.value.trim() || '';
  const ageText = document.getElementById('inq-age')?.value.trim() || '';
  const gender = document.querySelector('input[name="inq-gender"]:checked')?.value || 'male';

  const selectedDiseaseEl = document.querySelector('input[name="inq-disease"]:checked');
  const category = selectedDiseaseEl ? selectedDiseaseEl.getAttribute('data-category') : 'tic';
  const disease = selectedDiseaseEl ? selectedDiseaseEl.value : '틱장애·뚜렛';
  const title = document.getElementById('inq-title')?.value.trim() || '';
  const content = document.getElementById('inq-content')?.value.trim() || '';

  const deletePwd = document.getElementById('inq-delete-password')?.value.trim() || '';
  const deletePwdConfirm = document.getElementById('inq-delete-password-confirm')?.value.trim() || '';

  // Input Validation
  if (!region || region.length < 1 || region.length > 30) {
    alert('거주지역을 1자 이상 30자 이하로 입력해주세요. (예: 분당 / 성남시 / 서울 강남구)');
    return;
  }

  if (!ageText || ageText.length < 1 || ageText.length > 20) {
    alert('나이를 1자 이상 20자 이하로 입력해주세요. (예: 35세 또는 30대)');
    return;
  }

  if (!['male', 'female'].includes(gender)) {
    alert('성별을 올바르게 선택해주세요.');
    return;
  }

  if (title.length < 2 || title.length > 100) {
    alert('제목은 2자 이상 100자 이하로 입력해주세요.');
    return;
  }
  if (content.length < 5 || content.length > 3000) {
    alert('상담 내용은 5자 이상 3000자 이하로 입력해주세요.');
    return;
  }

  const sixDigitPinPattern = /^[0-9]{6}$/;

  console.log('[DELETE PIN VALIDATION]', {
    passwordLength: deletePwd.length,
    confirmLength: deletePwdConfirm.length,
    passwordValid: sixDigitPinPattern.test(deletePwd),
    confirmValid: sixDigitPinPattern.test(deletePwdConfirm),
    valuesMatch: deletePwd === deletePwdConfirm
  });

  if (!sixDigitPinPattern.test(deletePwd)) {
    alert('삭제 비밀번호는 정확히 숫자 6자리로 입력해주세요. (문자/특수문자/공백 불가)');
    return;
  }

  if (deletePwd !== deletePwdConfirm) {
    alert('삭제 비밀번호가 일치하지 않습니다.');
    return;
  }

  console.log('[INQUIRY SUBMIT] 2. validation passed');

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="ph-bold ph-spinner ph-spin"></i> <span>등록 중...</span>';
  }

  try {
    console.log('[INQUIRY SUBMIT] 3. obtaining app check token & calling /api/create-inquiry');

    let appCheckToken = '';
    if (typeof firebase !== 'undefined' && typeof firebase.appCheck === 'function') {
      try {
        const tokenObj = await firebase.appCheck().getToken();
        if (tokenObj && tokenObj.token) {
          appCheckToken = tokenObj.token;
        }
      } catch (err) {
        console.warn('App Check token notice:', err);
      }
    }

    const resp = await fetch('/api/create-inquiry', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Firebase-AppCheck': appCheckToken
      },
      body: JSON.stringify({
        region: region,
        ageText: ageText,
        gender: gender,
        category: category,
        title: title,
        content: content,
        deletePassword: deletePwd
      })
    });

    const result = await resp.json();

    if (!resp.ok || !result.success) {
      throw new Error(result.message || '상담글 등록에 실패했습니다. 잠시 후 다시 시도해주세요.');
    }

    console.log('[INQUIRY SUBMIT] 4. server create success -> docId:', result.inquiryId);

    lastInquirySubmitTime = Date.now();
    clearInquiryDraft();

    console.log('[INQUIRY SUBMIT] 5. cleanup and closing modal');
    document.getElementById('inquiry-submit-form')?.reset();
    closeInquiryWriteModal();
    showAuthToast('🎉 온라인 상담글이 성공적으로 등록되었습니다. 손지웅 원장님이 확인 후 성심성의껏 전문 답변을 등록해 드립니다.');
    if (isServerInquiryList() && /^inq_[0-9A-Za-z_-]{1,64}$/.test(result.inquiryId || '')) {
      window.location.assign('/inquiry/' + result.inquiryId + '/');
    }
  } catch (err) {
    console.error('[INQUIRY SUBMIT] Error caught:', err);
    alert(err.message || '상담글 등록에 실패했습니다. 잠시 후 다시 시도해주세요.');
  } finally {
    console.log('[INQUIRY SUBMIT] 6. finally block executed - button state restored');
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<i class="ph-bold ph-paper-plane-tilt"></i> <span>상담글 등록하기</span>';
    }
  }
}

function handleInquiryClick(id) {
  // Publicly readable for all visitors
  openInquiryDetailModal(id);
}

function openInquiryPwdModal(id) {
  currentPendingVerifyInquiryId = id;
  const modal = document.getElementById('inquiry-pwd-modal');
  const input = document.getElementById('inq-verify-pwd-input');
  const errorEl = document.getElementById('inq-pwd-error');

  if (input) input.value = '';
  if (errorEl) errorEl.style.display = 'none';

  if (modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    setTimeout(() => { if (input) input.focus(); }, 100);
  }
}

function closeInquiryPwdModal() {
  const modal = document.getElementById('inquiry-pwd-modal');
  currentPendingVerifyInquiryId = null;
  if (modal) {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }
}

function handleInquiryPwdSubmit(e) {
  e.preventDefault();
  if (!currentPendingVerifyInquiryId) return;

  const input = document.getElementById('inq-verify-pwd-input');
  const errorEl = document.getElementById('inq-pwd-error');
  const enteredPwd = input ? input.value.trim() : '';

  const items = getStoredInquiries();
  const found = items.find(item => item.id === currentPendingVerifyInquiryId);

  if (found && enteredPwd === found.password) {
    sessionStorage.setItem(`inq_verified_${found.id}`, 'true');
    const targetId = found.id;
    closeInquiryPwdModal();
    openInquiryDetailModal(targetId);
  } else {
    if (errorEl) errorEl.style.display = 'block';
    if (input) {
      input.classList.add('error');
      input.focus();
    }
  }
}

function renderDoctorAnswer(rawAnswer) {
  if (!rawAnswer) return '';
  const lines = String(rawAnswer).split(/\r?\n/);
  const htmlParts = [];
  let currentParaLines = [];

  function flushPara() {
    if (currentParaLines.length > 0) {
      const text = currentParaLines.join('<br>');
      if (text.trim()) {
        htmlParts.push(`<p class="doc-paragraph">${text}</p>`);
      }
      currentParaLines = [];
    }
  }

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (!trimmed) {
      flushPara();
      continue;
    }

    const isBracketHeader = /^\[[^\]]+\]$/.test(trimmed);
    const isMarkdownHeader = /^#{2,4}\s+[^\n]+$/.test(trimmed);
    const isNumberedHeader = /^[0-9]{1,2}\.\s+[^\n]{2,35}$/.test(trimmed) && !trimmed.endsWith('.');
    const isBulletHeader = /^[■◆▶●]\s*[^\n]{2,35}$/.test(trimmed);
    const isKeySectionHeader = (trimmed.length <= 30 && /^(증상|원인|검사|치료|소견|관리|생활|특징|한방|진단|예후)/.test(trimmed) && !trimmed.endsWith('.'));
    const isQuestionHeading = (trimmed.length <= 32 && trimmed.endsWith('?') && !trimmed.includes('안녕하세요') && !trimmed.includes('감사합니다'));

    if (isBracketHeader || isMarkdownHeader || isNumberedHeader || isBulletHeader || isKeySectionHeader || isQuestionHeading) {
      flushPara();
      let headingText = trimmed
        .replace(/^\[/, '').replace(/\]$/, '')
        .replace(/^#{2,4}\s*/, '')
        .replace(/^[■◆▶●]\s*/, '')
        .trim();
      htmlParts.push(`<div class="doc-subheading-pill">${escapeHtml(headingText)}</div>`);
    } else {
      currentParaLines.push(escapeHtml(rawLine));
    }
  }
  flushPara();

  return htmlParts.join('\n');
}

function openInquiryDetailModal(id) {
  if (document.getElementById('inquiry-detail-data')) return;
  const items = getStoredInquiries();
  const found = items.find(item => item.id === id);
  if (!found) return;

  currentOpenedInquiryId = id;

  const modal = document.getElementById('inquiry-detail-modal');
  const diseaseTag = document.getElementById('view-inq-disease');
  const statusTag = document.getElementById('view-inq-status');
  const titleEl = document.getElementById('view-inq-title');
  const authorEl = document.getElementById('view-inq-author');
  const regionEl = document.getElementById('view-inq-region');
  const ageEl = document.getElementById('view-inq-age');
  const genderEl = document.getElementById('view-inq-gender');
  const dateEl = document.getElementById('view-inq-date');
  const contentEl = document.getElementById('view-inq-content');

  const answerWrapper = document.getElementById('view-doctor-answer-wrapper');
  const answerContentEl = document.getElementById('view-doctor-answer-content');
  const answerDateEl = document.getElementById('view-answer-date');
  const unansweredBox = document.getElementById('view-unanswered-box');
  const replyBtnText = document.getElementById('admin-reply-btn-text');
  const adminControls = document.getElementById('inquiry-admin-controls');

  if (diseaseTag) diseaseTag.textContent = found.disease || getCategoryTitle(found.category || 'etc');
  if (statusTag) {
    statusTag.textContent = found.status === 'answered' ? '답변완료' : '답변대기';
    statusTag.className = 'detail-status-tag ' + (found.status === 'answered' ? 'answered' : 'pending');
  }
  if (titleEl) titleEl.textContent = found.title;
  if (authorEl) authorEl.textContent = formatAuthorInfo(found);
  if (regionEl) regionEl.textContent = found.region;
  if (ageEl) ageEl.textContent = found.ageText || found.age || '';
  if (genderEl) genderEl.textContent = found.gender;
  if (dateEl) dateEl.textContent = found.date;
  if (contentEl) contentEl.textContent = found.content;

  if (found.status === 'answered' && found.answer) {
    if (answerWrapper) answerWrapper.style.display = 'block';
    if (unansweredBox) unansweredBox.style.display = 'none';
    if (answerContentEl) answerContentEl.innerHTML = renderDoctorAnswer(found.answer);
    if (answerDateEl) answerDateEl.textContent = `답변일 ${found.answerDate || found.date}`;
    if (replyBtnText) replyBtnText.textContent = '원장님 답변 수정하기';
  } else {
    if (answerWrapper) answerWrapper.style.display = 'none';
    if (unansweredBox) unansweredBox.style.display = 'block';
    if (replyBtnText) replyBtnText.textContent = '원장님 답변 작성하기';
  }

  // Admin controls visibility
  if (adminControls) {
    adminControls.style.display = checkIsAdminUser() ? 'flex' : 'none';
  }

  const authorDeleteTrigger = document.getElementById('btn-author-delete-trigger');
  if (authorDeleteTrigger) {
    authorDeleteTrigger.setAttribute('onclick', `openAuthorDeleteModal('${id}')`);
    authorDeleteTrigger.style.display = 'inline-flex';
  }

  if (modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
}

function closeInquiryDetailModal() {
  const modal = document.getElementById('inquiry-detail-modal');
  currentOpenedInquiryId = null;
  if (modal) {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }
  try {
    if (window.location.pathname.match(/\/inquiry\/inq_[^/]+\/?$/)) {
      history.pushState({}, '', '/inquiry/');
    }
  } catch (e) {}
}

// Doctor Answer Composer Modal
function openDoctorReplyEditorModal() {
  if (!currentOpenedInquiryId) return;

  const items = getStoredInquiries();
  const found = items.find(item => item.id === currentOpenedInquiryId);
  if (!found) return;

  const modal = document.getElementById('inquiry-reply-editor-modal');
  const summaryEl = document.getElementById('reply-target-summary');
  const textarea = document.getElementById('doctor-reply-textarea');

  if (summaryEl) {
    const diseaseName = found.disease || getCategoryTitle(found.category || 'etc');
    const authorInfo = formatAuthorInfo(found);
    summaryEl.innerHTML = `<strong>상담 대상:</strong> [${escapeHtml(diseaseName)}] ${escapeHtml(found.title)} (${escapeHtml(authorInfo)})`;
  }
  if (textarea) {
    textarea.value = found.answer || '';
  }

  if (modal) {
    modal.classList.add('active');
    setTimeout(() => { if (textarea) textarea.focus(); }, 100);
  }
}

function closeDoctorReplyEditorModal() {
  const modal = document.getElementById('inquiry-reply-editor-modal');
  if (modal) {
    modal.classList.remove('active');
  }
}

async function handleDoctorReplySubmit(e) {
  e.preventDefault();
  if (!currentOpenedInquiryId) return;

  const textarea = document.getElementById('doctor-reply-textarea');
  const answerText = textarea ? textarea.value.trim() : '';
  if (!answerText) {
    alert('답변 내용을 입력해주세요.');
    return;
  }

  // 1. Check if user is logged in with verified admin privileges
  if (!auth || !auth.currentUser || !isAdminVerified) {
    alert('관리자 인증이 필요하거나 권한이 없습니다. 다시 로그인해주세요.');
    return;
  }

  const submitBtn = document.querySelector('#inquiry-reply-editor-modal button[type="submit"]');
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="ph-bold ph-spinner ph-spin"></i> <span>저장 중...</span>';
  }

  try {
    const targetId = currentOpenedInquiryId;
    const reference = db.collection('online_inquiries').doc(targetId);
    await db.runTransaction(async transaction => {
      const snapshot = await transaction.get(reference);
      if (!snapshot.exists) throw new Error('상담글이 삭제되었거나 존재하지 않습니다.');
      const updateData = {
        answer: answerText,
        status: 'answered',
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      };
      if (snapshot.data().status !== 'answered') {
        updateData.answeredAt = firebase.firestore.FieldValue.serverTimestamp();
      }
      transaction.update(reference, updateData);
    });
    console.log('[DOCTOR REPLY SUBMIT] Successfully saved to Cloud Firestore for doc:', targetId);

    closeDoctorReplyEditorModal();
    showAuthToast('🩺 손지웅 대표원장의 전문 답변이 성공적으로 등록되었습니다.');

    openInquiryDetailModal(currentOpenedInquiryId);
  } catch (err) {
    console.error('[DOCTOR REPLY SUBMIT ERROR]', err.code, err.message);
    alert('답변 저장에 실패했습니다. (오류: ' + (err.code || err.message) + ')');
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '답변 등록 및 완료 처리';
    }
  }
}

async function handleAdminDeleteInquiry() {
  if (!currentOpenedInquiryId) return;
  if (!auth || !auth.currentUser || !isAdminVerified) {
    alert('관리자 인증이 필요합니다.');
    return;
  }
  if (!confirm('정말 이 상담글을 삭제하시겠습니까?')) return;

  const targetId = currentOpenedInquiryId;

  try {
    await db.collection('online_inquiries').doc(targetId).delete();
    console.log('[ADMIN DELETE] Deleted doc:', targetId);

    closeInquiryDetailModal();
    showAuthToast('상담글이 삭제되었습니다.');
  } catch (err) {
    console.error('[ADMIN DELETE ERROR]', err.code, err.message);
    alert('상담글 삭제에 실패했습니다. (오류: ' + (err.code || err.message) + ')');
  }
}

function openAuthorDeleteModal(id) {
  const targetId = id || currentOpenedInquiryId;
  console.log('[AUTHOR DELETE] button clicked', {
    inquiryIdPresent: !!targetId
  });

  if (!targetId) {
    console.warn('[AUTHOR DELETE] inquiryId missing');
  } else {
    currentOpenedInquiryId = targetId;
  }

  const modal = document.getElementById('inquiry-author-delete-modal');
  const input = document.getElementById('author-delete-pwd-input');
  const errorEl = document.getElementById('author-delete-pwd-error');
  if (input) input.value = '';
  if (errorEl) errorEl.style.display = 'none';
  if (modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    setTimeout(() => { if (input) input.focus(); }, 100);
  }
}

function closeAuthorDeleteModal() {
  const modal = document.getElementById('inquiry-author-delete-modal');
  if (modal) {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }
}

async function handleAuthorDeleteSubmit(e) {
  e.preventDefault();
  if (!currentOpenedInquiryId) return;

  const input = document.getElementById('author-delete-pwd-input');
  const errorEl = document.getElementById('author-delete-pwd-error');
  const submitBtn = document.getElementById('author-delete-confirm-btn');
  const pwd = input ? input.value.trim() : '';

  const sixDigitPinPattern = /^[0-9]{6}$/;

  if (!sixDigitPinPattern.test(pwd)) {
    if (errorEl) {
      errorEl.textContent = '삭제 비밀번호는 숫자 6자리여야 합니다.';
      errorEl.style.display = 'block';
    }
    return;
  }

  if (!confirm('문의를 삭제하시겠습니까?\n문의와 등록된 답변이 모두 삭제되며 복구할 수 없습니다.')) {
    return;
  }

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = '삭제 확인 중...';
  }
  if (errorEl) errorEl.style.display = 'none';

  try {
    let appCheckToken = '';
    if (typeof firebase !== 'undefined' && typeof firebase.appCheck === 'function') {
      try {
        const tokenObj = await firebase.appCheck().getToken();
        if (tokenObj && tokenObj.token) {
          appCheckToken = tokenObj.token;
        }
      } catch (err) {
        console.warn('App Check token notice:', err);
      }
    }

    const resp = await fetch('/api/delete-inquiry', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Firebase-AppCheck': appCheckToken
      },
      body: JSON.stringify({
        inquiryId: currentOpenedInquiryId,
        password: pwd
      })
    });

    const result = await resp.json();

    if (!resp.ok || !result.success) {
      if (errorEl) {
        errorEl.textContent = result.message || '삭제 비밀번호가 일치하지 않습니다.';
        errorEl.style.display = 'block';
      }
      return;
    }

    closeAuthorDeleteModal();
    closeInquiryDetailModal();
    showAuthToast('상담글이 성공적으로 삭제되었습니다.');
  } catch (err) {
    console.error('[AUTHOR DELETE ERROR]', err);
    if (errorEl) {
      errorEl.textContent = '문의 삭제 처리 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.';
      errorEl.style.display = 'block';
    }
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = '삭제하기';
    }
  }
}


// ==========================================================================
// ADMIN DASHBOARD CONTROLLER (/admin)
// ==========================================================================
let currentAdminFilter = 'all';
let currentAdminSearch = '';
let adminInquiriesCache = [];
let editingInquiryId = null;

function initAdminDashboard() {
  const adminPanel = document.getElementById('admin-authenticated-panel');
  const loginCard = document.getElementById('admin-auth-login-card');
  if (!adminPanel && !loginCard) return;

  // Initialize Firebase base services
  initFirebase();

  // Initialize Firebase Auth ONLY on the admin dashboard page
  if (typeof firebase !== 'undefined' && typeof firebase.auth === 'function') {
    auth = firebase.auth();
    auth.onAuthStateChanged((user) => {
      if (user) {
        if (loginCard) loginCard.style.display = 'none';
        if (adminPanel) adminPanel.style.display = 'block';
        const emailEl = document.getElementById('admin-logged-user-email');
        if (emailEl) emailEl.textContent = user.email || '관리자 접속 중';
        listenToAdminInquiries();
      } else {
        if (loginCard) loginCard.style.display = 'block';
        if (adminPanel) adminPanel.style.display = 'none';
        sessionStorage.removeItem('healim_admin_auth');
        sessionStorage.removeItem('healim_admin_user');
        if (adminInquiryUnsubscribe) {
          adminInquiryUnsubscribe();
          adminInquiryUnsubscribe = null;
        }
      }
    });
  } else {
    if (loginCard) loginCard.style.display = 'block';
  }
}

async function handleFirebaseAdminLogin(e) {
  e.preventDefault();
  const email = document.getElementById('admin-auth-email')?.value.trim();
  const password = document.getElementById('admin-auth-password')?.value.trim();
  const errorEl = document.getElementById('admin-login-error');
  const submitBtn = document.getElementById('admin-login-submit-btn');

  if (errorEl) errorEl.style.display = 'none';
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="ph-bold ph-spinner ph-spin"></i> <span>로그인 중...</span>';
  }

  if (!auth) {
    if (errorEl) {
      errorEl.textContent = 'Firebase 인증 모듈을 불러올 수 없습니다. 네트워크를 확인해주세요.';
      errorEl.style.display = 'block';
    }
    if (submitBtn) { submitBtn.disabled = false; submitBtn.innerHTML = '<i class="ph-bold ph-sign-in"></i> <span>관리자 로그인</span>'; }
    return;
  }

  try {
    await auth.signInWithEmailAndPassword(email, password);
    localStorage.setItem('healim_admin_logged', 'true');
    showAuthToast('🩺 관리자 인증에 성공하였습니다.');
  } catch (err) {
    console.warn('Firebase login error:', err.message);
    if (errorEl) {
      errorEl.textContent = '로그인 실패: 이메일 또는 비밀번호를 다시 확인해주세요. (' + err.code + ')';
      errorEl.style.display = 'block';
    }
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<i class="ph-bold ph-sign-in"></i> <span>관리자 로그인</span>';
    }
  }
}

async function handleFirebaseAdminLogout() {
  if (auth) {
    await auth.signOut();
  }
  isAdminVerified = false;
  window.adminTargetModal = null;
  localStorage.removeItem('healim_admin_logged');
  sessionStorage.removeItem('healim_admin_auth');
  sessionStorage.removeItem('healim_admin_user');
  document.body.classList.remove('is-admin');
  updateAuthUI(null);
  showAuthToast('로그아웃되었습니다.');
}

function listenToAdminInquiries() {
  if (!db) return;

  if (adminInquiryUnsubscribe) {
    adminInquiryUnsubscribe();
    adminInquiryUnsubscribe = null;
  }

  adminInquiryUnsubscribe = db.collection('online_inquiries')
    .orderBy('createdAt', 'desc')
    .onSnapshot((snapshot) => {
      adminInquiriesCache = [];
      snapshot.forEach(doc => {
        const d = doc.data();
        let dateStr = '';
        if (d.createdAt && typeof d.createdAt.toDate === 'function') {
          const dt = d.createdAt.toDate();
          dateStr = `${dt.getFullYear()}.${String(dt.getMonth() + 1).padStart(2, '0')}.${String(dt.getDate()).padStart(2, '0')}`;
        }
        adminInquiriesCache.push({
          id: doc.id,
          region: d.region || '',
          ageText: d.ageText || '',
          gender: d.gender || '',
          nickname: d.nickname || '',
          category: d.category || 'etc',
          disease: getCategoryTitle(d.category || 'etc'),
          title: d.title || '',
          content: d.content || '',
          status: d.status || 'pending',
          answer: d.answer || '',
          date: dateStr
        });
      });

      renderAdminInquiries();
      updateAdminStats();
    }, (error) => {
      console.warn('Admin onSnapshot error:', error.message);
    });
}

function updateAdminStats() {
  const total = adminInquiriesCache.length;
  const pending = adminInquiriesCache.filter(i => i.status === 'pending').length;
  const answered = adminInquiriesCache.filter(i => i.status === 'answered').length;

  const totalEl = document.getElementById('admin-stat-total');
  const pendingEl = document.getElementById('admin-stat-pending');
  const answeredEl = document.getElementById('admin-stat-answered');

  if (totalEl) totalEl.textContent = total;
  if (pendingEl) pendingEl.textContent = pending;
  if (answeredEl) answeredEl.textContent = answered;
}

function filterAdminStatus(status) {
  currentAdminFilter = status;
  const btns = document.querySelectorAll('.admin-filter-btn');
  btns.forEach(b => {
    if (b.getAttribute('data-status') === status) b.classList.add('active');
    else b.classList.remove('active');
  });
  renderAdminInquiries();
}

function handleAdminSearch(val) {
  currentAdminSearch = val.trim().toLowerCase();
  renderAdminInquiries();
}

function renderAdminInquiries() {
  const tbody = document.getElementById('admin-inquiries-tbody');
  const emptyState = document.getElementById('admin-inquiries-empty');
  if (!tbody) return;

  let list = adminInquiriesCache;
  if (currentAdminFilter !== 'all') {
    list = list.filter(i => i.status === currentAdminFilter);
  }
  if (currentAdminSearch) {
    list = list.filter(i => 
      i.title.toLowerCase().includes(currentAdminSearch) ||
      i.content.toLowerCase().includes(currentAdminSearch) ||
      (i.nickname && i.nickname.toLowerCase().includes(currentAdminSearch)) ||
      (i.region && i.region.toLowerCase().includes(currentAdminSearch)) ||
      (i.ageText && i.ageText.toLowerCase().includes(currentAdminSearch))
    );
  }

  if (list.length === 0) {
    tbody.innerHTML = '';
    if (emptyState) emptyState.style.display = 'block';
    return;
  }
  if (emptyState) emptyState.style.display = 'none';

  let html = '';
  list.forEach((item, idx) => {
    const num = list.length - idx;
    const isAnswered = item.status === 'answered';
    const statusBadge = isAnswered 
      ? '<span class="status-badge answered">답변완료</span>' 
      : '<span class="status-badge pending">답변대기</span>';

    const safeTitle = escapeHtml(item.title);
    const safeContent = escapeHtml(item.content.substring(0, 70)) + (item.content.length > 70 ? '...' : '');
    const safeNick = escapeHtml(formatAuthorInfo(item));
    const safeDate = escapeHtml(item.date);
    const safeDisease = escapeHtml(item.disease);
    const safeId = escapeHtml(item.id);

    html += `
      <tr>
        <td class="col-num">${num}</td>
        <td><span class="cat-badge ${item.category}">${safeDisease}</span></td>
        <td>
          <div style="font-weight:700; color:#0F172A; margin-bottom:3px;">${safeTitle}</div>
          <div style="font-size:0.84rem; color:#64748B;">${safeContent}</div>
        </td>
        <td>${safeNick}</td>
        <td>${safeDate}</td>
        <td>${statusBadge}</td>
        <td>
          <button type="button" class="btn-admin-action reply" onclick="openAdminDoctorReplyModal('${safeId}')">
            <i class="ph-bold ph-pencil"></i> ${isAnswered ? '수정' : '답변'}
          </button>
          <button type="button" class="btn-admin-action delete" onclick="handleAdminDeleteInquiryFromTable('${safeId}')">
            <i class="ph-bold ph-trash"></i>
          </button>
        </td>
      </tr>
    `;
  });

  tbody.innerHTML = html;
}

function openAdminDoctorReplyModal(id) {
  const item = adminInquiriesCache.find(i => i.id === id);
  if (!item) return;

  editingInquiryId = id;
  const modal = document.getElementById('admin-doctor-reply-modal');
  const catEl = document.getElementById('admin-modal-q-category');
  const nickEl = document.getElementById('admin-modal-q-nickname');
  const dateEl = document.getElementById('admin-modal-q-date');
  const titleEl = document.getElementById('admin-modal-q-title');
  const contentEl = document.getElementById('admin-modal-q-content');
  const textarea = document.getElementById('admin-doctor-reply-text');

  if (catEl) catEl.textContent = item.disease;
  const authorEl = document.getElementById('admin-modal-q-author') || nickEl;
  if (authorEl) authorEl.textContent = '작성자: ' + formatAuthorInfo(item);
  if (nickEl && nickEl !== authorEl) nickEl.textContent = '작성자: ' + formatAuthorInfo(item);
  if (dateEl) dateEl.textContent = item.date;
  if (titleEl) titleEl.textContent = item.title;
  if (contentEl) contentEl.textContent = item.content;
  if (textarea) textarea.value = item.answer || '';

  if (modal) modal.classList.add('active');
}

function closeAdminDoctorReplyModal() {
  const modal = document.getElementById('admin-doctor-reply-modal');
  if (modal) modal.classList.remove('active');
  editingInquiryId = null;
}

async function handleAdminSaveDoctorReply(e) {
  e.preventDefault();
  if (!editingInquiryId || !db) return;

  const textarea = document.getElementById('admin-doctor-reply-text');
  const answerText = textarea ? textarea.value.trim() : '';
  if (!answerText) return;

  const saveBtn = document.getElementById('admin-save-reply-btn');
  if (saveBtn) {
    saveBtn.disabled = true;
    saveBtn.innerHTML = '<i class="ph-bold ph-spinner ph-spin"></i> <span>저장 중...</span>';
  }

  try {
    const existing = adminInquiriesCache.find(i => i.id === editingInquiryId);
    const isFirstAnswer = !existing || existing.status !== 'answered';

    const updatePayload = {
      answer: answerText,
      status: 'answered',
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    };

    if (isFirstAnswer) {
      updatePayload.answeredAt = firebase.firestore.FieldValue.serverTimestamp();
    }

    await db.collection('online_inquiries').doc(editingInquiryId).update(updatePayload);

    closeAdminDoctorReplyModal();
    showAuthToast('🩺 손지웅 대표원장의 전문 답변이 실시간 등록되었습니다.');
  } catch (err) {
    alert('답변 저장 실패: ' + err.message);
  } finally {
    if (saveBtn) {
      saveBtn.disabled = false;
      saveBtn.innerHTML = '<i class="ph-bold ph-check"></i> <span>답변 등록 / 완료 처리</span>';
    }
  }
}

async function handleAdminDeleteInquiryFromTable(id) {
  if (!confirm('정말 이 상담글을 영구 삭제하시겠습니까?')) return;
  if (!db) return;

  try {
    await db.collection('online_inquiries').doc(id).delete();
    showAuthToast('🗑️ 상담글이 삭제되었습니다.');
  } catch (err) {
    alert('삭제 실패: ' + err.message);
  }
}

// Global ESC Key Listener for Accessibility Modal Close
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' || e.key === 'Esc') {
    const lightbox = document.getElementById('review-photo-lightbox-modal');
    if (lightbox && lightbox.style.display !== 'none' && lightbox.classList.contains('active')) {
      closeReviewPhotoLightbox();
      return;
    }
    const caseModal = document.getElementById('custom-case-reader-modal');
    if (caseModal && caseModal.classList.contains('active')) {
      closeCustomCaseReader();
      return;
    }
    const inqModal = document.getElementById('inquiry-detail-modal');
    if (inqModal && inqModal.classList.contains('active')) {
      closeInquiryDetailModal();
      return;
    }
  }
});

// Attach inits to DOMContentLoaded
document.addEventListener('DOMContentLoaded', () => {
  initAdminDashboard();
  initBlogArchiveEngine();
});

