# Jobs Territory — Mini Candidate Job Portal

A responsive, browser-based prototype for candidate registration and login, profile management, job discovery, saved roles, applications, and application status tracking.

## Run the demo

The demo has no build step or external runtime dependencies. From this folder, start a local static server:

```powershell
py -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000). Choose **Explore the demo** to try the portal immediately, or create an account to exercise registration and sign-in. Demo accounts and application data are saved in the current browser.

## What’s included

- Candidate account creation and sign-in with client-side PBKDF2 password hashing.
- Profile editing for contact details, headline, location, experience, biography, and skills.
- Search by role, skill, company, or location; employment-type and work-arrangement filters.
- Save roles, submit an application with an optional note, and view application status and date.
- Responsive layouts for desktop and mobile.

## AI-assisted development

**Tool used:** GitHub Copilot in VS Code (Copilot SDK), to scaffold the interface, implement browser-side interactions, and help review edge cases. The final implementation was manually inspected and tested; AI output was treated as a draft, not as verified code.

**Example prompts used**

1. “Build a responsive candidate-facing jobs portal in plain HTML, CSS, and JavaScript. Include sign-up/sign-in, profile editing, job search and filters, saved jobs, applying, and application tracking. Keep the demo self-contained and use local browser storage.”
2. “Review the candidate portal interactions for edge cases: invalid sign-in, duplicate accounts, changing a profile email, repeated applications, empty search results, and mobile navigation. Fix bugs without adding dependencies.”
3. “Check that all user-provided strings are safely rendered, forms are accessible, and demo-only storage limitations are stated clearly. Keep the UI and existing behavior intact.”

**Approach:** I started from the assignment’s user flows, made a small static prototype so it can be tried without a build or account setup, and used seeded example roles plus a demo profile to make the main paths immediately testable. I implemented and reviewed the flows in small pieces, checked state persistence and validation paths, and kept the data model scoped per candidate. Passwords are salted and hashed in the browser, but this is only a local demo—not production authentication or a backend-connected ATS.

## Demo and deployment

This repository contains a runnable local demo, not a hosted public deployment. To publish it, deploy these static files to a static hosting provider. For production use, replace browser-only storage and authentication with a secured backend, database, and appropriate privacy controls.

## LIVE DEMO LINK
https://8000-idb6qd9e2wytyqmg5qwpn-9f9819bbb44e5505.preview.raccoonai.tech/
