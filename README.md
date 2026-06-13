# Nutikas React App

Orienteering management web app built with Next.js, React, and TypeScript. It supports browsing contests, registering teams, scanning checkpoints, viewing live scores and results, and managing contests from an organiser dashboard.

The web app is built on top of the backend provided at `https://nutikas.akaver.com/api/v1`.

Deployed app: [https://kerkaa-nutikas-react-app.proxy.itcollege.ee](https://kerkaa-nutikas-react-app.proxy.itcollege.ee)

## Features

- Public contest listing, contest details, and results views
- Team registration and team-specific live dashboards
- QR checkpoint scanning with live score and marking updates
- Contest map view with optional Leaflet/OpenStreetMap tiles
- Organiser tools for creating and managing contests, classes, checkpoints, teams, and markings

## Setup
```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Development

```bash
npm run build
npm run start
npm run lint
```

The app uses `NEXT_PUBLIC_API_BASE_URL` to point at a different backend. If it is not set, the client defaults to `https://nutikas.akaver.com/api/v1`.

Leaflet support is already included. If you use the map components, make sure `leaflet/dist/leaflet.css` is imported once.
