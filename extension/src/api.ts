export type Job = { title: string; company: string; description: string; url: string };
export type Verdict = {
  verdict: string;
  risk_score: number;
  reasons: string[];
  evidence: string[];
  recommendation: string;
  verification?: { label: string; status: string; evidence: string[] }[];
};

export function normalizeUrl(raw: string): string {
  const url = new URL(raw.trim());
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) {
    throw new Error('Enter a valid HTTP or HTTPS job URL.');
  }
  // LinkedIn uses both pathname IDs and currentJobId in search URLs.
  const linkedIn = url.hostname === 'linkedin.com' || url.hostname.endsWith('.linkedin.com');
  if (linkedIn) {
    const id = url.pathname.match(/^\/jobs\/view\/(?:[^/]*-)?(\d+)(?:\/|$)/)?.[1]
      || (url.pathname.startsWith('/jobs/') ? url.searchParams.get('currentJobId') : null);
    if (id && /^\d+$/.test(id)) return 'https://www.linkedin.com/jobs/view/' + id + '/';
  }
  url.hash = '';
  return url.href;
}

function isVerdict(value: unknown): value is Verdict {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  const strings = (x: unknown) => Array.isArray(x) && x.every(item => typeof item === 'string');
  return typeof v.verdict === 'string' && typeof v.risk_score === 'number'
    && Number.isInteger(v.risk_score) && v.risk_score >= 0 && v.risk_score <= 100
    && strings(v.reasons) && strings(v.evidence) && typeof v.recommendation === 'string';
}

export async function analyzeJob(job: Job, request = fetch): Promise<Verdict> {
  const url = normalizeUrl(job.url);
  if (!job.description.trim()) throw new Error('Enter or extract a job description first.');
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await request('http://127.0.0.1:8000/api/v1/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        job_title: job.title.trim(), company_name: job.company.trim(),
        job_description: job.description.trim(), job_url: url,
      }),
      credentials: 'omit', cache: 'no-store', signal: controller.signal,
    });
    if (!response.ok) throw new Error('Analysis API returned HTTP ' + response.status + '.');
    const data: unknown = await response.json();
    if (!isVerdict(data)) throw new Error('Analysis API returned an unexpected response.');
    const raw = data as Verdict & Record<string, unknown>;
    const checks = [
      ['company_verification', 'Company website'],
      ['recruiter_verification', 'Recruiter email'],
      ['recruiter_company_domain_comparison', 'Domain comparison'],
    ] as const;
    const verification = checks.flatMap(([key, label]) => {
      const item = raw[key];
      if (!item || typeof item !== 'object') return [];
      const v = item as Record<string, unknown>;
      if (typeof v.status !== 'string' || !Array.isArray(v.evidence) ||
          !v.evidence.every(e => typeof e === 'string')) return [];
      return [{ label, status: v.status, evidence: v.evidence as string[] }];
    });
    const { verdict, risk_score, reasons, evidence, recommendation } = data;
    return { verdict, risk_score, reasons, evidence, recommendation, ...(verification.length ? { verification } : {}) };
  } catch (error) {
    if (controller.signal.aborted) throw new Error('Analysis timed out. Try again.');
    if (error instanceof TypeError) throw new Error('Cannot connect to the detection API. Start the FastAPI server on port 8000.');
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}
