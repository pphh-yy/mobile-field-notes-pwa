# Part B Demo Script (15-20 min)

## 1) Opening (1-2 min)

- Introduce app goal
- Mention stack: React + PWA
- Mention rubric targets: CRUD + persistence + 2 hardware APIs

## 2) Core Features Walkthrough (5-6 min)

- Create a note
- Read/list notes
- Update a note
- Delete a note

## 3) Persistence Proof (2-3 min)

- Refresh app
- Reopen app
- Show data still exists
- Explain localStorage design

## 4) Hardware APIs (4-5 min)

- Geolocation: request permission, capture lat/lng
- Camera: open camera, capture image, save to note
- Briefly discuss permission handling and fallback messages

## 5) Code Explanation (3-4 min)

- `App.jsx`: state, CRUD handlers, API integration
- `main.jsx`: service worker registration
- Why architecture is simple, maintainable, and testable

## 6) Closing + Future Work (1-2 min)

- Summary of achievements
- Potential enhancements (IndexedDB, map view, cloud sync, auth)
