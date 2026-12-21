# InternShield — Browser extension (Person 1)

Chrome Manifest V3 extension using React, TypeScript, Vite, a service worker and a LinkedIn content script.

## Run locally

From the repository root, install the Python dependencies and start the detection service:

```cmd
python -m pip install -r requirements.txt
cd scam_detection
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

In a separate terminal, from the repository root (Node 24 recommended):

```cmd
cd extension
npm install
npm test
npm run build
```

Visit chrome://extensions, enable Developer mode, choose Load unpacked and select extension/dist. For an existing installation, click Reload and refresh any open LinkedIn tabs. If Chrome requests updated site permissions, approve them to enable LinkedIn integration.

## Usage

- Open a LinkedIn job page and click the extension icon; fields are automatically extracted when the popup opens. Review or edit them before clicking Analyze listing.
- Paste a LinkedIn job-view URL and click Open & analyze LinkedIn URL. The extension opens that listing and requests one scan as soon as its description loads, even if continuous automatic scanning is off. Reopen the popup on that tab to see the result. The request expires after two minutes if the description never appears.
- Other pages can be opened with Open job URL, then extracted from the popup using supported semantic HTML selectors, or entered manually. URL-only server-side scraping is not implemented.
- Automatic LinkedIn scanning is off by default. Enable the setting to scan direct LinkedIn job-view pages as their descriptions load. The toolbar badge shows the risk score, or an exclamation mark if the API fails. The popup shows the status and result; manual analysis remains available.
- Analysis sends visible job details to the local FastAPI endpoint POST /api/v1/analyze. The popup shows its verdict, risk score, reasons, evidence, recommendation and optional verification results. A failed request never generates a mock verdict.
- Personal tags are stored in chrome.storage.local. On canonical LinkedIn job links, choose Hide on LinkedIn to hide matching job cards and Restore listing to display them again. Removing a tag also restores the matching listing. No tags are published or automatically applied.
- Signals are not proof of fraud or legitimacy.

## Manual acceptance checklist

1. Run npm test and npm run build. Confirm dist/background.js, dist/manifest.json and dist/index.html exist; load/reload the extension without errors.
2. With the backend running, paste a fictional listing requiring a registration, training and security deposit fee; verify a real response in the popup and HTTP 200 in the backend log.
3. Open an actual LinkedIn job listing; confirm URL, title, company and description. With automatic scanning OFF, verify no POST occurs until you explicitly analyze.
4. Turn automatic scanning ON, open a different direct LinkedIn job page; verify one POST, badge and popup verdict. Turn it OFF again; another direct page should not auto-submit.
5. With auto scanning OFF, paste a direct LinkedIn job URL and click Open & analyze LinkedIn URL. Confirm one POST and the result on the new tab. A login wall or removed listing should not produce a fake result.
6. Tag a LinkedIn job, click Hide on LinkedIn and visit a search page where that card is present. Verify the matching card disappears, unrelated cards remain, and Restore listing brings it back. Reopen the popup and confirm tags persist.
7. Stop the API and analyze a new listing. Confirm an error, not a fabricated risk score. Restart/retry manually.

## Scope and privacy

Automatic scanning is limited to direct HTTPS LinkedIn job-view pages where the description is available; search-result detail panels remain manually scannable. LinkedIn selectors can change. The extension never bypasses login walls or fetches job URLs on the backend. Browser-session scan records contain only result evidence and URL, are per-tab and removed when tabs close. Personal tags and opt-in preferences persist locally. Turning off auto-scan prevents future automatic requests; an already-running request may still finish. No API keys belong in the extension. Employer/recruiter verification is handled by Person 2; optional evidence is displayed when provided. Live browser smoke testing is required before release.
