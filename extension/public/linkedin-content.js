// Runs only on LinkedIn jobs pages. Never hides non-job content.
(() => {
  const cardSelectors = '.job-card-container, .jobs-search-results__list-item, [data-job-id].job-card-list';
  const hiddenClass = 'job-scam-detector-hidden';
  let ids = new Set();
  let scheduled = false;
  function jobId(url) {
    try {
      const parsed = new URL(url, location.href);
      if (parsed.hostname !== 'linkedin.com' && !parsed.hostname.endsWith('.linkedin.com')) return null;
      return parsed.pathname.match(/^\/jobs\/view\/(?:[^/]*-)?(\d+)(?:\/|$)/)?.[1] || null;
    } catch { return null; }
  }
  function refresh() {
    scheduled = false;
    document.querySelectorAll(cardSelectors).forEach(card => {
      const direct = card.getAttribute('data-job-id');
      const link = card.querySelector('a[href*="/jobs/view/"]');
      const id = direct && /^\d+$/.test(direct) ? direct : link && jobId(link.href);
      card.classList.toggle(hiddenClass, Boolean(id && ids.has(id)));
    });
    document.querySelectorAll('.' + hiddenClass).forEach(card => {
      if (!card.matches(cardSelectors)) card.classList.remove(hiddenClass);
    });
  }
  function schedule() {
    if (!scheduled) { scheduled = true; requestAnimationFrame(refresh); }
  }
  function update(value) {
    ids = new Set(Array.isArray(value) ? value.map(jobId).filter(Boolean) : []);
    schedule();
  }
  chrome.storage.local.get('hiddenTags').then(data => update(data.hiddenTags)).catch(() => {});
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes.hiddenTags) update(changes.hiddenTags.newValue);
  });
  new MutationObserver(schedule).observe(document.documentElement, {
    childList: true, subtree: true, attributes: true, attributeFilter: ['href', 'data-job-id'],
  });
})();
