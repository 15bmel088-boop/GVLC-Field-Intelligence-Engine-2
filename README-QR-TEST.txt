GVLC Field Intelligence Engine v11.3.1 — MOBILE PWA QR TEST
Developed by Akshay Shringi

TEST PACKAGE ONLY. Existing v11.3.1 web assets unchanged.
No business data, backup files or Chrome-only workers included.
Pending desktop bugs remain open. G08 end-to-end transfer is unverified.

1. Keep old phone PWA. Back up both devices using Data > Export .gvlc.gz.
2. Extract ZIP. Upload contents to an authorized HTTPS static host, with index.html at the published root. GitHub Pages only if company permits publication of application code.
3. Use an isolated test hostname/origin; paths on the same origin can share the old PWA database. Use an empty separate desktop Chrome test profile and empty mobile test origin.
4. Open HTTPS URL in iPhone Safari; confirm v11.3.1. Share > Add to Home Screen is optional.
5. Never add business spreadsheets, member data, diagnostics, credentials or backup files to GitHub. Use three synthetic records only.
6. Data > Experimental QR snapshot transfer > Generate QR / pairing code on sender. On receiver enter code > Connect receiver. External PeerJS signaling and WebRTC require company IT authorization.
7. Accept only your own paired device and synthetic data. This replaces receiver data; it is not merge. Expected: receiver confirms restored snapshot. Verify three records and repeat for duplicate check.
8. On timeout or failed restore, stop and report status text and elapsed time, without pairing codes or personal data. Do not clear a live profile.
Chrome-only live RERA capture and directory functions require desktop extension. Mobile/Safari runtime, network transfer and restore still require live validation.
