# Digital Signature & Fingerprint App

## Overview
Desktop Electron app for loan officers to:
- Input client NRC
- Capture digital signature (HTML canvas fallback; WACOM STU-500 ready)
- Capture fingerprint (placeholder; integrate hardware SDK)
- Send data via API to external system DB for profile storage

## Setup (Windows)
1. Open terminal in `C:/Users/IT USER/Desktop/DigitalSignatureApp`
2. Install dependencies:
   ```
   npm install
   ```
3. Run app:
   ```
   npm start
   ```

## Configuration
- Update API URL in `main.js` (currently `https://external-api.example.com/api/client-profile/update-signature`)
- Replace API key prompt with secure storage (e.g., keytar)
- NRC matching handled server-side

## WACOM STU-500 Integration (Next Steps)
1. Download WACOM SDK: https://www.wacom.com/en-us/signature-pad/stu-500
2. Use `sigplus.js` or Electron native module:
   - Install: `npm i sigplus-electron` (if available) or custom FFI
3. Replace canvas with WACOM capture in `renderer.js`

## Fingerprint Hardware
- Current: Canvas placeholder
- Integrate: Use WebUSB or node-usb for scanner

## Build Installer
```
npm run build
```

## Quick Start (No Node needed)
Open `index.html` in browser (drag to Edge/Chrome or `start index.html`).
- Prompts for API endpoint/key.
- Works immediately.

## Usage
1. Enter

