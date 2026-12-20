import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { analyzeJob, normalizeUrl, type Job, type Verdict } from './api';
import { extract } from './extract';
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

  useEffect(() => {
    chrome.storage.local.get(['tags', 'hiddenTags'])
      .then(data => {
        const urls = (value: unknown): string[] => Array.isArray(value)
          ? value.filter((item): item is string => typeof item === 'string').flatMap(item => {
            try { return [normalizeUrl(item)]; } catch { return []; }
          }) : [];
        setTags([...new Set(urls(data.tags))]);
        setHidden([...new Set(urls(data.hiddenTags))]);
        setStorageReady(true);
      })
      .catch(() => setMessage('Could not load saved tags.'))
      .finally(() => setStorageBusy(false));
    // The activeTab permission is granted when the extension popup is opened.
    activeJob().then(setJob)
      .catch(() => setMessage('Open a job listing or enter details manually.'))
      .finally(() => setBusy(false));
  }, []);

  async function scan() {
    setBusy(true); setMessage(''); setResult(null);
    try { setJob(await activeJob()); setMessage('Review the extracted details before analysis.'); }
    catch { setMessage('Cannot read this page. Enter the job details manually.'); }
    finally { setBusy(false); }
  }

  async function analyze() {
    setBusy(true); setMessage(''); setResult(null);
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
  return <main>
    <h1>Job Scam Detector</h1>
    <p>Review a listing before applying.</p>
    <button onClick={scan} disabled={busy}>Extract current page</button>
    {(Object.keys(fields) as (keyof Job)[]).map(key => <label key={key}>{fields[key]}
      {key === 'description'
        ? <textarea disabled={busy} value={job[key]} onChange={e => { setJob({ ...job, [key]: e.target.value }); setResult(null); }} />
        : <input disabled={busy} type={key === 'url' ? 'url' : 'text'} value={job[key]} onChange={e => { setJob({ ...job, [key]: e.target.value }); setResult(null); }} />}
    </label>)}
    <p className="note">Analyze sends the displayed details to the local detection API. A URL alone cannot be analyzed yet; paste the description or extract it from the job page.</p>
    <button onClick={analyze} disabled={busy}>{busy ? 'Please wait…' : 'Analyze listing'}</button>
    <button onClick={toggleTag} disabled={busy || storageBusy || !storageReady || !currentUrl}>{tags.includes(currentUrl) ? 'Remove personal tag' : 'Tag as suspicious'}</button>
    <p role="status">{message}</p>
    {result && <section className="result" aria-live="polite">
      <h2>{result.verdict.replaceAll('_', ' ')} — {result.risk_score}/100</h2>
      <p className="note">Risk assessment, not proof of fraud or legitimacy.</p>
      {result.reasons.length > 0 && <><h3>Reasons</h3><ul>{result.reasons.map((reason, i) => <li key={i}>{reason}</li>)}</ul></>}
      {result.evidence.length > 0 && <><h3>Evidence</h3><ul>{result.evidence.map((evidence, i) => <li key={i}>{evidence}</li>)}</ul></>}
      <p>{result.recommendation}</p>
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
