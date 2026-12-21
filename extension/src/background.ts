import { analyzeJob } from './api';
import { extract } from './extract';
import { directLinkedInUrl, scanKey, shouldScan, type ScanRecord } from './scan-policy';

const inFlight = new Set<string>();
const session = chrome.storage.session;
const local = chrome.storage.local;

async function currentUrl(tabId: number): Promise<string | null> {
  try { return directLinkedInUrl((await chrome.tabs.get(tabId)).url || ''); }
  catch { return null; }
}

async function setRecord(tabId: number, record: ScanRecord) {
  await session.set({ [scanKey(tabId)]: record });
  if (await currentUrl(tabId) !== record.url) return;
  const text = record.status === 'complete' ? String(record.result?.risk_score ?? '?')
      : record.status === 'error' ? '!' : '…';
  const color = record.status === 'complete' && record.result?.verdict === 'suspicious' ? '#b91c1c' : '#475569';
  await chrome.action.setBadgeBackgroundColor({ tabId, color });
  await chrome.action.setBadgeText({ tabId, text });
}

async function scan(tabId: number, pageUrl: string) {
  const url = directLinkedInUrl(pageUrl);
  if (!url) return;
  const flight = tabId + ':' + url;
  if (inFlight.has(flight)) return;
  inFlight.add(flight);
  try {
    if (await currentUrl(tabId) !== url) return;
    const [settings, data] = await Promise.all([
      local.get('autoScan'), session.get(scanKey(tabId)),
    ]);
    const record = data[scanKey(tabId)] as ScanRecord | undefined;
    if (!shouldScan(url, settings.autoScan === true, record, Date.now())) {
      if (record?.url === url && record.status === 'complete' && settings.autoScan === true) await setRecord(tabId, record);
      return;
    }
    const [response] = await chrome.scripting.executeScript({ target: { tabId }, func: extract });
    const job = response?.result;
    if (!job || directLinkedInUrl(job.url) !== url || !job.description.trim() || !job.title.trim()) return;
    // Recheck consent and navigation immediately before transmitting the listing.
    const latest = await local.get('autoScan');
    if (await currentUrl(tabId) !== url || !shouldScan(url, latest.autoScan === true, record, Date.now())) return;
    await setRecord(tabId, { url, status: 'running', at: Date.now() });
    try {
      const result = await analyzeJob(job);
      if (await currentUrl(tabId) === url) await setRecord(tabId, { url, status: 'complete', at: Date.now(), result });
    } catch (error) {
      if (await currentUrl(tabId) === url) await setRecord(tabId, {
        url, status: 'error', at: Date.now(),
        message: error instanceof Error ? error.message : 'Automatic analysis failed.',
      });
    }
  } finally { inFlight.delete(flight); }
}

async function openJob(raw: string) {
  const url = directLinkedInUrl(raw);
  if (!url) throw new Error('Enter an HTTPS LinkedIn job-view link.');
  const tab = await chrome.tabs.create({ url: 'about:blank', active: false });
  if (tab.id == null) throw new Error('Could not open the job tab.');
  try {
    await session.set({ [scanKey(tab.id)]: { url, status: 'pending', at: Date.now() } satisfies ScanRecord });
    await chrome.tabs.update(tab.id, { url, active: true });
  } catch (error) {
    await session.remove(scanKey(tab.id));
    await chrome.tabs.remove(tab.id).catch(() => {});
    throw error;
  }
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (sender.id !== chrome.runtime.id) return;
  if (message?.type === 'listing-ready' && sender.tab?.id != null && sender.frameId === 0 && sender.url) {
    void scan(sender.tab.id, sender.url).then(() => sendResponse({ ok: true }), () => sendResponse({ ok: false }));
    return true;
  }
  if (message?.type === 'open-job' && sender.url === chrome.runtime.getURL('index.html') && typeof message.url === 'string') {
    void openJob(message.url).then(() => sendResponse({ ok: true }), error => sendResponse({
      ok: false, message: error instanceof Error ? error.message : 'Could not open job.',
    }));
    return true;
  }
});

chrome.tabs.onRemoved.addListener(tabId => { void session.remove(scanKey(tabId)).catch(() => {}); });
chrome.tabs.onUpdated.addListener((tabId, change) => {
  if (!change.url) return;
  void chrome.action.setBadgeText({ tabId, text: '' }).catch(() => {});
});
