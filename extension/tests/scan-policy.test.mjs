import { test } from 'node:test';
import assert from 'node:assert/strict';
import { directLinkedInUrl, shouldScan, SCAN_TTL } from '../src/scan-policy.ts';

const url = 'https://www.linkedin.com/jobs/view/123/';
test('restricts automatic extraction to direct HTTPS LinkedIn job links', () => {
  assert.equal(directLinkedInUrl('https://www.linkedin.com/jobs/view/intern-123/?ref=xyz'), url);
  for (const bad of ['https://linkedin.com.evil.example/jobs/view/123/', 'http://www.linkedin.com/jobs/view/123/', 'https://www.linkedin.com/jobs/search/?currentJobId=123', 'https://www.linkedin.com/jobs/view/123/extra', 'javascript:alert(1)', 'https://user@www.linkedin.com/jobs/view/123/']) {
    assert.equal(directLinkedInUrl(bad), null);
  }
});
test('requires opt-in or a non-expired one-shot scan for the exact URL', () => {
  const at = 1000;
  assert.equal(shouldScan(url, false, undefined, at), false);
  assert.equal(shouldScan(url, true, undefined, at), true);
  const pending = { url, status: 'pending', at };
  assert.equal(shouldScan(url, false, pending, at + 1), true);
  assert.equal(shouldScan(url, false, pending, at + SCAN_TTL + 1), false);
  assert.equal(shouldScan('https://www.linkedin.com/jobs/view/999/', false, pending, at), false);
});
test('does not repeat completed, running or failed scans on DOM updates', () => {
  for (const status of ['running', 'complete', 'error']) {
    assert.equal(shouldScan(url, true, { url, status, at: 1 }, 5), false);
  }
});
