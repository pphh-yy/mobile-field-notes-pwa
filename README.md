# Field Notes PWA (COMP10013 Coursework Project)

This project is a React-based Progressive Web App designed to match coursework requirements:

- On-device persistent storage with full CRUD
- Two hardware APIs:
  - Geolocation API
  - Camera API (`getUserMedia`)
- Mobile-friendly UI/UX and installable PWA setup

## Tech Stack

- React 18
- Vite
- Browser localStorage for persistence
- Web Geolocation + MediaDevices APIs

## Project Features

1. **Create, Read, Update, Delete (CRUD)** notes
2. **Persistent storage** using `localStorage` (data remains after restart)
3. **Use Current Location** button (captures latitude/longitude)
4. **Open Camera + Capture Photo** and attach image to note
5. **PWA setup** with `manifest.webmanifest` + service worker registration

## Setup and Run

> Make sure Node.js (LTS) is installed first.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

## Build for Deployment

```bash
npm run build
npm run preview
```

Deploy `dist/` to platforms like Netlify or Vercel.

## Demonstration Checklist (Part B)

- [ ] App launches on mobile browser/device
- [ ] Create a note and verify it appears
- [ ] Edit the same note and verify update
- [ ] Delete one note
- [ ] Refresh app and confirm data persistence
- [ ] Capture location permissions + coordinates
- [ ] Capture image from camera and save with note
- [ ] Explain code structure and why each API/storage choice was used

## Suggested Report Mapping (Part A)

- Introduction: app purpose and module feature selection
- Technical section: architecture + component/state/data flow
- Feature explanation:
  - CRUD + local persistence
  - Geolocation integration
  - Camera integration
- Setup tutorial: install, run, deploy
- Critical reflection: challenges, trade-offs, future improvements
