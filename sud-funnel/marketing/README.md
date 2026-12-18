# CG Marketing operator workflow (draft branch)
Workspace: https://chatgpt.com/space/page_6b258e76dbd4819180eecdd57f486d91
Playbook: https://chatgpt.com/space/page_44b5ee6c85d48191a63a7754de2154a4

No extra services, no public CRM routes, no auto-send, no production changes.
Use the existing acquisition playbook to qualify organizations and prepare drafts in Gmail. Store a private pipeline JSON outside the repository (never commit contact data). Example synthetic record: [{"id":"demo-1","stage":"qualified"}]. Allowed stages: identified, qualified, contacted, replied, meeting, proposal, won, lost, do not contact. Optionally record paymentVerified:true and paidCents on won records only after independently verifying payment. Keep opt-outs suppressed. No patient or health data.
Run from sud-funnel: node marketing/report.cjs /secure/funnel.json /secure/pipeline.json . The first file is the existing server's funnel.json from its configured persistent data directory; only read an authorized copy. The second is a manually maintained pipeline file. Report is aggregate-only and can be pasted into the Marketing Space; it does not sync or send anything. Reservations are not sales. Missing files fail rather than display false zeros. Test: node --test marketing/report.test.cjs.
Deployment gate: durable storage, secure admin access, tested checkout and email delivery are still required. Do not merge or deploy until approved.
