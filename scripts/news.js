/**
 * Loupe v1.2.0 — Changelog Dispatch Hub (news.html · Industrial Ice-Glass)
 * Initializes shared single-DOM chrome + bilingual EN/ES state, machined release
 * cycle filtering & `/` instant search (FLIP via scripts/loupe-motion.js),
 * sticky desktop TOC scrollspy (IntersectionObserver), compositor-only scroll
 * spine progress, 44x44px permalink copy buttons (attachCopyMorph + loupe:toast),
 * and capped-stagger scroll reveal with deterministic pagehide teardown.
 */
import { initLoupeChrome } from './loupe-chrome.js';
import { t } from './loupe-i18n.js';
import { NEWS_ES } from './i18n-es.js';
import {
  LOUPE_MOTION_EASING,
  attachCopyMorph,
  attachTactilePress,
  isReducedMotionPreferred,
  observeScrollReveal,
  runFlipTransition
} from './loupe-motion.js';

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function isEditableTarget(target) {
  if (!target || !(target instanceof Element)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  return Boolean(target.closest('[contenteditable="true"], [contenteditable=""]'));
}

function buildPermalinkUrl(anchorId) {
  const base = window.location.href.split('#')[0];
  return `${base}#${anchorId}`;
}

document.addEventListener('DOMContentLoaded', () => {
  initLoupeChrome({ pageI18n: NEWS_ES });

  const timeline = document.getElementById('news-timeline');
  const timelineItems = Array.from(document.querySelectorAll('.news-timeline-item'));
  const filterButtons = Array.from(document.querySelectorAll('[data-news-filter]'));
  const searchInput = document.getElementById('news-search');
  const searchWrap = searchInput ? searchInput.closest('.news-search-wrap') : null;
  const matchCountEl = document.getElementById('news-match-count');
  const emptyStateEl = document.getElementById('news-empty-state');
  const resetBtn = document.getElementById('news-reset-btn');
  const permalinkButtons = Array.from(document.querySelectorAll('[data-copy-permalink]'));
  const tocLinks = Array.from(document.querySelectorAll('[data-toc-link]'));
  const tocItemsById = new Map(
    Array.from(document.querySelectorAll('[data-toc-for]')).map((el) => [el.dataset.tocFor, el])
  );
  const tocLinksById = new Map(tocLinks.map((el) => [el.dataset.tocLink, el]));

  let activeCycle = 'all';
  let searchQuery = '';
  let activeReleaseId = timelineItems[0]?.dataset.releaseId || '';
  let flipHandle = null;
  let spineRafId = 0;
  let spyObserver = null;
  const intersectingIds = new Set();
  const cleanupHandles = [];

  // --------------------------------------------------------------------------
  // 1. Dynamic Localized Copy (Match Count & Permalink Labels)
  // --------------------------------------------------------------------------
  function syncPermalinkLabels() {
    permalinkButtons.forEach((btn) => {
      const anchorId = btn.dataset.copyPermalink || '';
      const versionLabel = btn.dataset.versionLabel || anchorId;
      btn.setAttribute(
        'aria-label',
        t(`Copy link to ${versionLabel}`, `Copiar enlace a ${versionLabel}`)
      );
      btn.setAttribute(
        'title',
        t(`Copy permalink (#${anchorId})`, `Copiar enlace permanente (#${anchorId})`)
      );
    });
  }

  function updateMatchReadout(visibleCount) {
    if (!matchCountEl) return;
    const total = timelineItems.length;
    const trimmed = searchQuery.trim();
    if (visibleCount === 0) {
      matchCountEl.textContent = trimmed
        ? t(`No releases match "${trimmed}"`, `Sin versiones para «${trimmed}»`)
        : t('No matching releases', 'Sin versiones coincidentes');
      return;
    }
    matchCountEl.textContent = t(
      `Showing ${visibleCount} of ${total} releases`,
      `Mostrando ${visibleCount} de ${total} versiones`
    );
  }

  // --------------------------------------------------------------------------
  // 2. Scroll-Linked Compositor Timeline Spine (scaleY)
  // --------------------------------------------------------------------------
  function updateTimelineSpine() {
    spineRafId = 0;
    if (!timeline) return;

    const hasVisible = timelineItems.some((item) => !item.hidden);
    timeline.classList.toggle('is-empty', !hasVisible);
    if (!hasVisible) {
      timeline.style.setProperty('--timeline-progress', '0');
      return;
    }

    if (isReducedMotionPreferred()) {
      timeline.style.setProperty('--timeline-progress', '1');
      return;
    }

    const rect = timeline.getBoundingClientRect();
    const focalY = window.innerHeight * 0.36;
    const travel = Math.max(1, rect.height);
    const progress = clamp((focalY - rect.top) / travel, 0.04, 1);
    timeline.style.setProperty('--timeline-progress', progress.toFixed(4));
  }

  function scheduleSpineUpdate() {
    if (spineRafId) return;
    spineRafId = requestAnimationFrame(updateTimelineSpine);
  }

  // --------------------------------------------------------------------------
  // 3. Sticky Release TOC Scrollspy (IntersectionObserver)
  // --------------------------------------------------------------------------
  function setActiveRelease(releaseId) {
    if (!releaseId) return;
    activeReleaseId = releaseId;

    tocLinksById.forEach((link, id) => {
      const active = id === releaseId;
      link.classList.toggle('is-active', active);
      if (active) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    timelineItems.forEach((item) => {
      item.classList.toggle('is-active-entry', item.dataset.releaseId === releaseId);
    });
  }

  function pickClosestVisibleRelease() {
    const visibleItems = timelineItems.filter((item) => !item.hidden);
    if (visibleItems.length === 0) return;

    if (intersectingIds.size > 0) {
      const firstIntersecting = visibleItems.find((item) => intersectingIds.has(item.dataset.releaseId));
      if (firstIntersecting) {
        setActiveRelease(firstIntersecting.dataset.releaseId);
        return;
      }
    }

    const headerOffset =
      parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-height')) || 64;
    const anchorY = headerOffset + 48;
    let bestItem = visibleItems[0];
    let bestDistance = Infinity;

    for (const item of visibleItems) {
      const top = item.getBoundingClientRect().top;
      const distance = Math.abs(top - anchorY);
      if (top <= anchorY + 24 && distance <= bestDistance) {
        bestDistance = distance;
        bestItem = item;
      }
    }

    setActiveRelease(bestItem.dataset.releaseId);
  }

  if (typeof IntersectionObserver === 'function' && timelineItems.length > 0) {
    spyObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.dataset.releaseId;
          if (!id) continue;
          if (entry.isIntersecting && !entry.target.hidden) {
            intersectingIds.add(id);
          } else {
            intersectingIds.delete(id);
          }
        }
        pickClosestVisibleRelease();
      },
      {
        rootMargin: '-16% 0px -64% 0px',
        threshold: 0
      }
    );

    timelineItems.forEach((item) => spyObserver.observe(item));
  }

  tocLinks.forEach((link) => {
    link.addEventListener('click', () => {
      const id = link.dataset.tocLink;
      if (id) setActiveRelease(id);
    });
  });

  // --------------------------------------------------------------------------
  // 4. Filter & Instant Search Engine (FLIP via runFlipTransition)
  // --------------------------------------------------------------------------
  function itemMatchesFilter(item) {
    const cycle = item.dataset.releaseCycle || 'lineage';
    if (activeCycle !== 'all' && cycle !== activeCycle) return false;

    const query = searchQuery.trim().toLowerCase();
    if (!query) return true;

    const haystack = (item.textContent || '').toLowerCase();
    return query.split(/\s+/).every((token) => haystack.includes(token));
  }

  function applyFilters({ animate = true } = {}) {
    if (flipHandle) {
      flipHandle.cancel();
      flipHandle = null;
    }

    const matchMap = new Map();
    const survivingItems = [];
    const enteringItems = [];

    for (const item of timelineItems) {
      const matched = itemMatchesFilter(item);
      matchMap.set(item, matched);
      if (matched) {
        if (item.hidden) {
          enteringItems.push(item);
        } else {
          survivingItems.push(item);
        }
      }
    }

    const mutateDom = () => {
      const visibleItems = [];
      for (const item of timelineItems) {
        const matched = Boolean(matchMap.get(item));
        item.hidden = !matched;
        item.classList.remove('is-first-visible', 'is-last-visible');
        if (matched) {
          visibleItems.push(item);
        } else {
          intersectingIds.delete(item.dataset.releaseId);
        }

        const tocItem = tocItemsById.get(item.dataset.releaseId);
        if (tocItem) {
          tocItem.hidden = !matched;
        }
      }

      if (visibleItems.length > 0) {
        visibleItems[0].classList.add('is-first-visible');
        visibleItems[visibleItems.length - 1].classList.add('is-last-visible');
      }

      if (emptyStateEl) {
        emptyStateEl.hidden = visibleItems.length > 0;
      }

      updateMatchReadout(visibleItems.length);

      if (visibleItems.length > 0) {
        const stillVisible = visibleItems.some((item) => item.dataset.releaseId === activeReleaseId);
        if (!stillVisible) {
          setActiveRelease(visibleItems[0].dataset.releaseId);
        }
      }
    };

    if (animate && survivingItems.length > 0) {
      flipHandle = runFlipTransition(survivingItems, mutateDom, {
        duration: 280,
        easing: LOUPE_MOTION_EASING.fluid
      });
    } else {
      mutateDom();
    }

    if (animate && enteringItems.length > 0 && !isReducedMotionPreferred()) {
      enteringItems.forEach((item, index) => {
        if (typeof item.animate !== 'function') return;
        item.animate(
          [
            { opacity: 0, transform: 'translate3d(0, 8px, 0)' },
            { opacity: 1, transform: 'translate3d(0, 0, 0)' }
          ],
          {
            duration: 220,
            delay: Math.min(index * 30, 120),
            easing: LOUPE_MOTION_EASING.fluid,
            fill: 'backwards'
          }
        );
      });
    }

    scheduleSpineUpdate();
  }

  function setCycleFilter(nextCycle) {
    activeCycle = nextCycle;
    filterButtons.forEach((btn) => {
      const active = btn.dataset.newsFilter === nextCycle;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    applyFilters({ animate: true });
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextCycle = btn.dataset.newsFilter || 'all';
      if (nextCycle !== activeCycle) {
        setCycleFilter(nextCycle);
      }
    });
    cleanupHandles.push(attachTactilePress(btn, { pressScale: 0.97 }));
  });

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      searchQuery = searchInput.value;
      if (searchWrap) {
        searchWrap.classList.toggle('has-value', searchQuery.trim().length > 0);
      }
      applyFilters({ animate: true });
    });

    searchInput.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        if (searchInput.value) {
          searchInput.value = '';
          searchQuery = '';
          if (searchWrap) searchWrap.classList.remove('has-value');
          applyFilters({ animate: true });
        } else {
          searchInput.blur();
        }
      }
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      searchQuery = '';
      if (searchInput) searchInput.value = '';
      if (searchWrap) searchWrap.classList.remove('has-value');
      setCycleFilter('all');
      if (searchInput) searchInput.focus();
    });
    cleanupHandles.push(attachTactilePress(resetBtn, { pressScale: 0.97 }));
  }

  // Global `/` shortcut focuses instant search outside inputs & open dialogs
  const handleGlobalKeyDown = (event) => {
    if (
      event.key !== '/' ||
      event.metaKey ||
      event.ctrlKey ||
      event.altKey ||
      isEditableTarget(event.target) ||
      document.querySelector('dialog[open]')
    ) {
      return;
    }
    if (!searchInput) return;
    event.preventDefault();
    searchInput.focus();
    searchInput.select();
  };
  window.addEventListener('keydown', handleGlobalKeyDown);

  // --------------------------------------------------------------------------
  // 5. Permalink Copy Buttons (attachCopyMorph + loupe:toast)
  // --------------------------------------------------------------------------
  permalinkButtons.forEach((btn) => {
    const anchorId = btn.dataset.copyPermalink || '';
    if (!anchorId) return;

    cleanupHandles.push(
      attachCopyMorph(btn, {
        getText: () => buildPermalinkUrl(anchorId),
        getCopiedLabel: () => '✓',
        getDefaultLabel: () => '#',
        duration: 1800,
        onCopy: () => {
          window.dispatchEvent(
            new CustomEvent('loupe:toast', {
              detail: {
                message: t(
                  `Copied link to #${anchorId}`,
                  `Enlace copiado a #${anchorId}`
                ),
                tone: 'success'
              }
            })
          );
        }
      })
    );
    cleanupHandles.push(attachTactilePress(btn, { pressScale: 0.94 }));
  });

  // --------------------------------------------------------------------------
  // 6. Capped-Stagger Scroll Reveal & Hash Sync
  // --------------------------------------------------------------------------
  const revealHandle = observeScrollReveal(timelineItems, {
    staggerMs: 45,
    maxDelayMs: 180,
    distancePx: 12,
    duration: 300
  });
  cleanupHandles.push(revealHandle);

  const handleLangChange = () => {
    syncPermalinkLabels();
    const visibleCount = timelineItems.filter((item) => !item.hidden).length;
    updateMatchReadout(visibleCount);
  };

  const handleHashChange = () => {
    const hashId = window.location.hash.replace(/^#/, '');
    if (hashId && tocLinksById.has(hashId)) {
      setActiveRelease(hashId);
      scheduleSpineUpdate();
    }
  };

  window.addEventListener('scroll', scheduleSpineUpdate, { passive: true });
  window.addEventListener('resize', scheduleSpineUpdate, { passive: true });
  window.addEventListener('loupe:langchange', handleLangChange);
  window.addEventListener('hashchange', handleHashChange);

  // Initial state sync
  syncPermalinkLabels();
  applyFilters({ animate: false });
  if (window.location.hash) {
    handleHashChange();
  } else {
    pickClosestVisibleRelease();
  }
  updateTimelineSpine();

  // Deterministic teardown on pagehide
  window.addEventListener('pagehide', () => {
    if (spineRafId) {
      cancelAnimationFrame(spineRafId);
      spineRafId = 0;
    }
    if (flipHandle) {
      flipHandle.cancel();
      flipHandle = null;
    }
    if (spyObserver) {
      spyObserver.disconnect();
      spyObserver = null;
    }
    cleanupHandles.forEach((handle) => {
      if (handle && typeof handle.destroy === 'function') handle.destroy();
    });
    cleanupHandles.length = 0;
    window.removeEventListener('keydown', handleGlobalKeyDown);
    window.removeEventListener('scroll', scheduleSpineUpdate);
    window.removeEventListener('resize', scheduleSpineUpdate);
    window.removeEventListener('loupe:langchange', handleLangChange);
    window.removeEventListener('hashchange', handleHashChange);
  });
});
