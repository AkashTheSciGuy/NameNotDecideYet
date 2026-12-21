import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyzeJob, normalizeUrl } from '../src/api.ts';

const job = { title: 'Intern', company: 'Example', description: 'Registration fee required', url: 'https://example.com/job#top' };
const verdict = { verdict: 'inconclusive', risk_score: 30, reasons: ['Fee warning'], evidence: ['registration fee'], recommendation: 'Verify employer' };

test('canonicalizes LinkedIn job links and removes generic fragments', () => {
  assert.equal(normalizeUrl('https://www.linkedin.com/jobs/search/?currentJobId=123'), 'https://www.linkedin.com/jobs/view/123/');
  assert.equal(normalizeUrl('https://www.linkedin.com/jobs/view/software-intern-123/?trackingId=abc'), 'https://www.linkedin.com/jobs/view/123/');
  assert.equal(normalizeUrl(job.url), 'https://example.com/job');
  assert.throws(() => normalizeUrl('javascript:alert(1)'));
  assert.throws(() => normalizeUrl('https://user:password@example.com/'));
});

test('posts the documented API payload and returns its verdict unchanged', async () => {
  const result = await analyzeJob(job, async (url, init) => {
    assert.equal(url, 'http://127.0.0.1:8000/api/v1/analyze');
    assert.equal(init.method, 'POST');
    assert.deepEqual(JSON.parse(init.body), {
      job_title: 'Intern', company_name: 'Example',
      job_description: 'Registration fee required', job_url: 'https://example.com/job',
    });
    return Response.json(verdict);
  });
  assert.deepEqual(result, verdict);
});

test('does not request analysis without a description', async () => {
  await assert.rejects(analyzeJob({ ...job, description: ' ' }, () => assert.fail()), /description/);
});

test('handles HTTP errors, malformed results and connection failures', async () => {
  await assert.rejects(analyzeJob(job, async () => new Response('', { status: 503 })), /HTTP 503/);
  await assert.rejects(analyzeJob(job, async () => Response.json({ ...verdict, risk_score: 101 })), /unexpected response/);
  await assert.rejects(analyzeJob(job, async () => { throw new TypeError('fetch failed'); }), /Cannot connect/);
});

test('preserves optional backend verification evidence without trusting malformed fields', async () => {
  const result = await analyzeJob(job, async () => Response.json({
    ...verdict,
    company_verification: { status: 'inconclusive', evidence: ['No website provided.'] },
    recruiter_verification: { status: 'custom_domain', evidence: ['Domain present.'] },
    recruiter_company_domain_comparison: { status: 12, evidence: [] },
  }));
  assert.deepEqual(result.verification, [
    { label: 'Company website', status: 'inconclusive', evidence: ['No website provided.'] },
    { label: 'Recruiter email', status: 'custom_domain', evidence: ['Domain present.'] },
  ]);
});
