# Mechanic Mitra AI — Learn Smart. Repair Right.

Hackathon prototype | Customer & Frontline Voice Agents | v1.2.1-public

An automotive learning and workshop assistant for junior mechanics and ITI trainees. Features include Hinglish voice, guided diagnosis, component image analysis, job cards, simulated supervisor review and competency tracking.

## Architecture
React/TypeScript + Vite → local Express proxy → Vertex AI using Application Default Credentials (ADC). REST and WebSocket interception is implemented in the exported source. Browser SDK uses a dummy key; the local Vite proxy adds the REST marker server-side. The marker is not user authentication. Deployed routing has not been independently verified.

## Local setup (Windows PowerShell)
Requires Node.js 22+, npm, Google Cloud CLI, your own billing-enabled Google Cloud project, Vertex AI API enabled and appropriate IAM permissions. Model availability and regional access must be checked in your project. Usage may incur charges.

```powershell
gcloud init
gcloud auth application-default login
Copy-Item backend/.env.example backend/.env.local
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```
Edit backend/.env.local: replace YOUR_PROJECT_ID and REPLACE_WITH_RANDOM_VALUE with your own project and generated random value. Keep loopback host and port 5000. Never commit this file or ADC credentials.

```powershell
npm install
npm run dev
```
Open http://127.0.0.1:5173 and grant microphone permission if needed. This is a local development configuration, not a production deployment recipe. Do not expose Vite or the backend publicly. The frontend build alone does not provide the proxy. Dependency installation and live calls have not been tested in this sanitized release.

## Demo workflow
Use a simulated no-start complaint with repeated fuse failure. Confirm SAF-001 stops further trainee electrical work and allows escalation. Review the job card and verify approval remains disabled without physical verification. Try component analysis, learning quiz and skill dashboard.

## Safety and privacy
Educational prototype only; not a substitute for service manuals, qualified supervision or physical measurements. AI estimates are not verified readings. Do not install sectioned training parts. Roles and approvals are simulated; browser localStorage is not a secure shared database. Use fictional data only. Do not upload customer identifiers or private backups. Voice/images may be processed by cloud services. No noisy-workshop latency benchmark or production authorization validation has been completed. The WebSocket origin check is a local browser safeguard, not authentication; production needs authenticated sessions, quotas and authorization. Model identifiers are retained from the export and not independently validated. No claim of verified Gemini Enterprise integration is made by this package.

## Source and release
Original Google-generated copyright/SPDX notices retained. No new blanket license assigned; review rights before publishing. Public package excludes private environment configuration and does not modify the deployed application. See SECURITY.md for audit scope.
