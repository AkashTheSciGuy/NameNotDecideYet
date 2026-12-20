# Browser extension — Person 1

Chrome Manifest V3 extension using React, TypeScript and Vite.

## Run locally

From the repository root, install the Python dependencies and start the existing detection service:

```cmd
python -m pip install -r requirements.txt
cd scam_detection
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

In a separate terminal, from the repository root:

```cmd
cd extension
npm install
npm test
npm run build
```

Visit chrome://extensions, enable Developer mode, choose Load unpacked and select extension/dist. Reload the extension and any LinkedIn tabs after updates.

## Usage

- Open a LinkedIn job page and click the extension icon; fields are automatically extracted when the popup opens. Review or edit them before clicking Analyze listing.
- Other pages have limited semantic HTML extraction. You can manually enter a URL and paste job details.
- Analyze sends only the displayed job data to the local FastAPI endpoint POST /api/v1/analyze. The popup shows its verdict, integer risk score, reasons, evidence and recommendation. No fake verdict is produced if the API fails.
- Personal tags are stored in chrome.storage.local. On canonical LinkedIn job links, choose Hide on LinkedIn to hide matching job cards and Restore listing to display them again. Removing a tag also restores the matching listing. No tags are published or shared.
- Signals are not proof of fraud or legitimacy.

## Scope and limitations

The detection service currently implements fee-related rules, not full AI/background verification. A manually submitted URL does not trigger backend scraping; a job description is required. LinkedIn card selectors can change, and automatic extraction currently occurs when the popup opens, not as background AI surveillance. Unrecognized pages/cards are left unchanged. Real-world browser smoke testing is required after building. No API keys belong in the extension.
