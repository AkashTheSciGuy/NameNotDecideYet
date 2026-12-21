import type { Job } from './api';

// This function is serialized by chrome.scripting; keep all helpers inside it.
export function extract(): Job {
  const read = (...selectors: string[]) => {
    for (const selector of selectors) {
      const text = document.querySelector(selector)?.textContent?.trim();
      if (text) return text;
    }
    return '';
  };
  const linkedin = location.hostname === 'linkedin.com' || location.hostname.endsWith('.linkedin.com');
  let url = location.href;
  if (linkedin && location.pathname.startsWith('/jobs/')) {
    const selected = new URL(url).searchParams.get('currentJobId');
    if (selected && /^\d+$/.test(selected)) url = 'https://www.linkedin.com/jobs/view/' + selected + '/';
  }
  return {
    title: read('.job-details-jobs-unified-top-card__job-title', '.jobs-unified-top-card__job-title', '.top-card-layout__title', 'h1') || document.title,
    company: read('.job-details-jobs-unified-top-card__company-name', '.jobs-unified-top-card__company-name', '.topcard__org-name-link', '[itemprop="hiringOrganization"]'),
    description: read('#job-details', '.jobs-description__content', '.show-more-less-html__markup', '[itemprop="description"]').slice(0, 12000),
    url,
  };
}
