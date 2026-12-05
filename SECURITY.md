# Security review — v1.2.1-public

Static review only. Removed backend/.env.local and original proxy marker; Vite reads local configuration and inserts marker server-side. Added loopback Vite binding, fixed port and local WebSocket origin check. Removed duplicate missing index.js reference and used Node 22 native fetch instead of undeclared node-fetch dependency. Existing backend endpoint validation and REST rate limiting retained. No deployment or GitHub actions performed.

Remaining risks: local proxy is not production authentication; WebSocket rate limits and authorization need work; dependencies use floating versions and no lockfile was supplied; dependency vulnerability audit, build, runtime and cloud calls not verified. Existing demo data and author attribution retained; confirm publication rights and that sample data is fictional before publishing. Do not share deployed secret URLs. Report issues privately to repository owner.
