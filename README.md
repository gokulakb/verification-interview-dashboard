# Verification & Interview Scheduling Dashboard

A full-stack MVC dashboard for tracking the Offer → Acceptance journey with real SQLite data. It combines Express.js, vanilla HTML/CSS/JavaScript, Chart.js, and SQLite for a deployable, executive-ready analytics experience.

## Features

- Responsive dashboard with KPI cards and charts
- Offer verification using SHA-256 hashing
- Interview scheduling workflow with status tracking
- Live funnel and interview analytics
- CSV export and print-ready reporting
- RESTful API for offers, interviews, and analytics
- SQLite persistence for Render deployments

## Folder Structure

- controllers/ - request handling and business logic
- models/ - SQLite queries
- routes/ - API routes
- middleware/ - verification logic
- utils/ - hashing, logger, CSV export
- database/ - SQLite initialization and database file
- public/ - frontend HTML, CSS, and JavaScript

## Installation

```bash
npm install
```

## Running Locally

```bash
npm start
```

The app will run on port 10000 by default or on `process.env.PORT` when deployed.

## API Endpoints

### Offers

- GET /api/offers
- POST /api/offers
- PUT /api/offers/:id/accept
- PUT /api/offers/:id/reject
- GET /api/offers/verify/:id
- DELETE /api/offers/:id

### Interviews

- GET /api/interviews
- POST /api/interviews
- PUT /api/interviews/:id
- DELETE /api/interviews/:id

### Analytics

- GET /api/analytics/dashboard
- GET /api/analytics/funnel
- GET /api/export/csv

## Screenshots

Add screenshots of the dashboard UI to this section after running the app locally.

## Technologies Used

- Node.js
- Express.js
- SQLite3
- Chart.js
- Vanilla JavaScript
- HTML/CSS

## Deployment on Render

1. Create a new Web Service on Render.
2. Connect this repository.
3. Set the build command to `npm install`.
4. Set the start command to `npm start`.
5. Render will automatically use port `process.env.PORT`.

## Future Improvements

- Add authentication and role-based access
- Implement real-time WebSocket updates
- Add advanced filtering and date-range analytics
