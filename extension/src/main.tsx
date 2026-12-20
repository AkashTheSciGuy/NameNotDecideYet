import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';
type Job = { title: string; company: string; description: string; url: string };
const empty: Job = { title: '', company: '', description: '', url: '' };
function extract(): Job {
  const read = (selector: string) => document.querySelector(selector)?.textContent?.trim() ?? '';
  return { title: read('h1') || document.title, company: read('.job-details-jobs-unified-top-card__company-name'), description: read('#job-details') || read('main').slice(0, 12000), url: location.href };
}
function normalize(raw: string) { const url = new URL(raw); if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Enter an HTTP or HTTPS job URL.'); url.hash = ''; return url.href; }
function App() {
  const [job, setJob] = useState<Job>(empty);
  const [tags, setTags] = useState<string[]>([]);
  const [message, setMessage] = useState('');
  const [result, setResult] = useState('');
  useEffect(() => { chrome.storage.local.get('tags').then(data => setTags(Array.isArray(data.tags) ? data.tags : [])).catch(() => setMessage('Could not load saved tags.')); }, []);
  async function scan() { try { const [tab] = await chrome.tabs.query({active:true,currentWindow:true}); if (tab?.id == null) throw new Error('No active tab.'); const [response] = await chrome.scripting.executeScript({target:{tabId:tab.id},func:extract}); if (!response.result) throw new Error('No listing found.'); setJob(response.result); setResult(''); setMessage('Page extracted. Review the fields before analysis.'); } catch { setMessage('Cannot read this page. Open a job listing or enter its URL.'); } }
  function analyze() { try { normalize(job.url); setResult('Inconclusive — demonstration only. The detection API is not connected.'); setMessage(''); } catch { setMessage('Enter a valid HTTP or HTTPS URL.'); } }
  async function toggle() { try { const url = normalize(job.url); const next = tags.includes(url) ? tags.filter(t => t !== url) : [...tags,url]; await chrome.storage.local.set({tags:next}); setTags(next); setMessage('Personal tags updated.'); } catch { setMessage('Could not save tag. Check the URL.'); } }
  return <main><h1>Job Scam Detector</h1><p>Review a listing before applying.</p><button onClick={scan}>Extract current page</button>{(['url','title','company','description'] as const).map(key => <label key={key}>{key}{key === 'description' ? <textarea value={job[key]} onChange={e=>{setJob({...job,[key]:e.target.value});setResult('');}}/> : <input value={job[key]} onChange={e=>{setJob({...job,[key]:e.target.value});setResult('');}}/>}</label>)}<button onClick={analyze}>Analyze (demo)</button><button onClick={toggle}>Toggle personal suspicious tag</button><p role="status">{message}</p>{result && <p>{result}</p>}<h2>Saved tags ({tags.length})</h2>{tags.map(url=><div key={url} className="tag"><span>{url}</span><button onClick={async()=>{try{const next=tags.filter(t=>t!==url);await chrome.storage.local.set({tags:next});setTags(next);}catch{setMessage('Could not remove tag.');}}}>Restore / remove</button></div>)}</main>;
}
createRoot(document.getElementById('root')!).render(<App/>);
