# TodApp Hub

This static demo simulates all infrastructure actions. Run `node --test tests/static.test.mjs` to build and check the static output, or `node build.mjs` to build only. Serve `dist/` over HTTP.

Vercel Web Analytics loads once through the same-origin HTML script. The local demo works without that Vercel endpoint. Only page views are enabled by this integration. No form values or custom events are sent by the app. To verify on Vercel, check the analytics script response and dashboard on the intended deployment.
