import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { analyzeJob, normalizeUrl, type Job, type Verdict } from './api';
import { extract } from './extract';
import { directLinkedInUrl, scanKey, SCAN_TTL, type ScanRecord } from './scan-policy';
import './style.css';

const empty: Job = { title: '', company: '', description: '', url: '' };
const fields = { url: 'Job URL', title: 'Job title', company: 'Company', description: 'Job description' };
const errorMessage = (error: unknown) => error instanceof Error ? error.message : 'An unexpected error occurred.';

async function activeJob(): Promise<Job> {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab?.id == null) throw new Error('No active tab.');
  const [response] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: extract });
  if (!response?.result) throw new Error('No listing found.');
  return { ...response.result, url: normalizeUrl(response.result.url) };
}

function App() {
  const [job, setJob] = useState<Job>(empty);
  const [tags, setTags] = useState<string[]>([]);
  const [hidden, setHidden] = useState<string[]>([]);
  const [message, setMessage] = useState('');
  const [result, setResult] = useState<Verdict | null>(null);
  const [busy, setBusy] = useState(true);
  const [storageBusy, setStorageBusy] = useState(true);
  const [storageReady, setStorageReady] = useState(false);
  const [autoScan, setAutoScan] = useState(false);
  const [autoSaving, setAutoSaving] = useState(false);
  const [backgroundScan, setBackgroundScan] = useState<ScanRecord | null>(null);
  const [activeTabId, setActiveTabId] = useState<number | null>(null);
  const [edited, setEdited] = useState(false);

  useEffect(() => {
    chrome.storage.local.get(['tags', 'hiddenTags', 'autoScan'])
      .then(data => {
        const urls = (value: unknown): string[] => Array.isArray(value)
          ? value.filter((item): item is string => typeof item === 'string').flatMap(item => {
            try { return [normalizeUrl(item)]; } catch { return []; }
          }) : [];
        setTags([...new Set(urls(data.tags))]);
        setHidden([...new Set(urls(data.hiddenTags))]);
        setAutoScan(data.autoScan === true);
        setStorageReady(true);
      })
      .catch(() => setMessage('Could not load saved tags.'))
      .finally(() => setStorageBusy(false));
    // The activeTab permission is granted when the extension popup is opened.
    activeJob().then(setJob)
      .catch(() => setMessage('Open a job listing or enter details manually.'))
      .finally(() => setBusy(false));
  }, []);

  useEffect(() => {
    chrome.tabs.query({ active: true, currentWindow: true }).then(([tab]) => {
      if (tab?.id != null) setActiveTabId(tab.id);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (activeTabId == null) return;
    const key = scanKey(activeTabId);
    let alive = true;
    chrome.storage.session.get(key).then(data => {
      if (alive) setBackgroundScan(data[key] as ScanRecord ?? null);
    }).catch(() => {});
    const listener = (changes: Record<string, chrome.storage.StorageChange>, area: string) => {
      if (area === 'session' && changes[key]) setBackgroundScan(changes[key].newValue as ScanRecord ?? null);
    };
    chrome.storage.onChanged.addListener(listener);
    return () => { alive = false; chrome.storage.onChanged.removeListener(listener); };
  }, [activeTabId]);

  async function changeAutoScan(enabled: boolean) {
    setAutoSaving(true);
    try { await chrome.storage.local.set({ autoScan: enabled }); setAutoScan(enabled); }
    catch { setMessage('Could not save automatic scanning preference.'); }
    finally { setAutoSaving(false); }
  }

  async function openUrl() {
    setMessage('');
    try {
      const url = normalizeUrl(job.url);
      if (directLinkedInUrl(url)) {
        const response = await chrome.runtime.sendMessage({ type: 'open-job', url });
        if (!response?.ok) throw new Error(response?.message || 'Could not open job.');
      } else {
        await chrome.tabs.create({ url });
      }
    } catch (error) { setMessage(errorMessage(error)); }
  }

  async function scan() {
    setBusy(true); setMessage(''); setResult(null);
    try { setJob(await activeJob()); setEdited(false); setMessage('Review the extracted details before analysis.'); }
    catch { setMessage('Cannot read this page. Enter the job details manually.'); }
    finally { setBusy(false); }
  }

  async function analyze() {
    setBusy(true); setMessage(''); setResult(null); setEdited(true);
    try { setResult(await analyzeJob(job)); }
    catch (error) { setMessage(errorMessage(error)); }
    finally { setBusy(false); }
  }

  async function save(nextTags: string[], nextHidden: string[]) {
    setStorageBusy(true);
    try {
      await chrome.storage.local.set({ tags: nextTags, hiddenTags: nextHidden });
      setTags(nextTags); setHidden(nextHidden); setMessage('Personal tags updated.');
    } catch { setMessage('Could not save tags. Try again.'); }
    finally { setStorageBusy(false); }
  }

  function toggleTag() {
    try {
      const url = normalizeUrl(job.url);
      if (tags.includes(url)) void save(tags.filter(t => t !== url), hidden.filter(t => t !== url));
      else void save([...tags, url], hidden);
    } catch (error) { setMessage(errorMessage(error)); }
  }

  const currentUrl = (() => { try { return normalizeUrl(job.url); } catch { return ''; } })();
  const cached = !edited && backgroundScan?.url === currentUrl ? backgroundScan : null;
  const displayedResult = result ?? cached?.result ?? null;
  const isLinkedIn = Boolean(directLinkedInUrl(currentUrl));
  return <main>
    <header className="brand"><span className="brand-icon" aria-hidden="true">✓</span><div><h1>InternShield</h1><p>Job Scam Detector</p></div></header>
    <label className="auto-setting"><input type="checkbox" checked={autoScan} disabled={!storageReady || autoSaving} onChange={e => void changeAutoScan(e.target.checked)} /><span><strong>Automatic LinkedIn scanning</strong><small>Opt in to send visible job details to your local API on direct job pages. No automatic hiding.</small></span></label>
    <button onClick={scan} disabled={busy}>Extract current page</button>
    {(Object.keys(fields) as (keyof Job)[]).map(key => <label key={key}>{fields[key]}
      {key === 'description'
        ? <textarea disabled={busy} value={job[key]} onChange={e => { setJob({ ...job, [key]: e.target.value }); setResult(null); setEdited(true); }} />
        : <input disabled={busy} type={key === 'url' ? 'url' : 'text'} value={job[key]} onChange={e => { setJob({ ...job, [key]: e.target.value }); setResult(null); setEdited(true); }} />}
    </label>)}
    <button className="secondary" onClick={openUrl} disabled={busy || !currentUrl}>{isLinkedIn ? 'Open & analyze LinkedIn URL' : 'Open job URL'}</button>
    <p className="note">Analyze sends the displayed details to the local API. LinkedIn URL analysis opens the listing and scans it once. For other sites, open the URL and extract or paste the description.</p>
    <button onClick={analyze} disabled={busy}>{busy ? 'Please wait…' : 'Analyze listing'}</button>
    <button onClick={toggleTag} disabled={busy || storageBusy || !storageReady || !currentUrl}>{tags.includes(currentUrl) ? 'Remove personal tag' : 'Tag as suspicious'}</button>
    <p role="status">{message}</p>
    {cached && !result && <p className="note" role="status">{cached.status === 'pending' ? (Date.now() - cached.at > SCAN_TTL ? 'Automatic extraction expired; extract and analyze manually.' : 'Waiting for the job page to load…') : cached.status === 'running' ? 'Automatic analysis in progress…' : cached.status === 'error' ? cached.message : 'Automatic analysis result for this listing.'}</p>}
    {displayedResult && <section className="result" aria-live="polite">
      <h2>{displayedResult.verdict.replaceAll('_', ' ')} — {displayedResult.risk_score}/100</h2>
      <p className="note">Risk assessment, not proof of fraud or legitimacy.</p>
      {displayedResult.reasons.length > 0 && <><h3>Reasons</h3><ul>{displayedResult.reasons.map((reason, i) => <li key={i}>{reason}</li>)}</ul></>}
      {displayedResult.evidence.length > 0 && <><h3>Evidence</h3><ul>{displayedResult.evidence.map((evidence, i) => <li key={i}>{evidence}</li>)}</ul></>}
      <p>{displayedResult.recommendation}</p>
      {displayedResult.verification?.map(item => <div key={item.label}><h3>{item.label}: {item.status.replaceAll('_', ' ')}</h3><ul>{item.evidence.map((e, i) => <li key={i}>{e}</li>)}</ul></div>)}
    </section>}
    <h2>Saved tags ({tags.length})</h2>
    {tags.map(url => <div key={url} className="tag">
      <a href={url} target="_blank" rel="noreferrer">{url}</a>
      {/^https:\/\/www\.linkedin\.com\/jobs\/view\/\d+\/$/.test(url) &&
        <button disabled={storageBusy || !storageReady} onClick={() => void save(tags, hidden.includes(url) ? hidden.filter(t => t !== url) : [...hidden, url])}>
          {hidden.includes(url) ? 'Restore listing' : 'Hide on LinkedIn'}
        </button>}
      <button disabled={storageBusy || !storageReady} onClick={() => void save(tags.filter(t => t !== url), hidden.filter(t => t !== url))}>Remove tag</button>
    </div>)}
    <p className="note">Hide/restore is supported on identified LinkedIn job cards only.</p>
  </main>;
}
createRoot(document.getElementById('root')!).render(<App />);
