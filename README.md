# SIGAP — Web Frontend

Sistem Informasi Pengaduan dan Penanganan Fasilitas Kampus (SIGAP) is a team project designed to help students report campus facility issues and support staff and administrators in handling those reports. This repository contains the React-based web client.

## Key features

- Role-specific interfaces for students (mahasiswa), staff (petugas), and administrators (admin).
- Facility issue reporting forms and report information.
- Dashboards, navigation, and statistical visualizations.
- REST API integration for communication with the SIGAP backend.

## My contribution

As a **Frontend Web & Mobile Developer** on the SIGAP team, I worked on the React web interface, role-specific dashboards, reporting forms and navigation, and REST API integration using Axios.

## Tech stack

| Technology | Purpose |
| --- | --- |
| React & JavaScript | Web components and application logic |
| React Router | Client-side navigation |
| Tailwind CSS | Styling |
| Axios | REST API communication |
| Recharts | Data visualization |
| Lucide React & Motion | Icons and interface animation |
| Vite & ESLint | Development, build and linting |

## Project structure

- `src/` — React application source code.
- `public/` — public static assets.
- `package.json` — dependencies and npm scripts.
- `vite.config.js` — development and build configuration.

## Getting started

### Requirements

- Node.js and npm (a version compatible with the Vite version in `package.json`).
- A running [SIGAP backend](https://github.com/Aryaadr/Sigap_Backend) and its database.

```bash
git clone https://github.com/Aryaadr/Sigap_Frontend.git
cd Sigap_Frontend
npm ci
npm run dev
```

Open the local URL printed in the terminal. Make sure the frontend API base URL matches the running backend (the backend uses the `/v1` API prefix). Review the existing Axios configuration under `src/` and adjust the local address if needed.

### Development commands

```bash
npm run lint
npm run build
npm run preview
```

## Related repositories

- [SIGAP Backend](https://github.com/Aryaadr/Sigap_Backend)
- [SIGAP Mobile](https://github.com/Aryaadr/Sigap_Mobile)

This is an academic team project. The web client requires access to a configured backend for API-dependent functionality.
