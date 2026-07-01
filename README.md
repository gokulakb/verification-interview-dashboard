# Verification & Interview Scheduling Dashboard

## Project Overview

The **Verification & Interview Scheduling Dashboard** is a full-stack MVC analytics platform designed to monitor the complete **Offer → Acceptance** lifecycle. It enables recruiters and hiring teams to create offers, schedule interviews, verify offer integrity using **SHA-256 hashing**, and analyze hiring performance through an executive-ready dashboard powered by **real SQLite data**.

Built with **Node.js, Express.js, SQLite, HTML, CSS, JavaScript, and Chart.js**, the application delivers a responsive, production-ready experience with interactive analytics, verification, and reporting features.

---

## Live Demo

**Live Application:** https://verification-interview-dashboard.onrender.com

---

## Features

### Executive Dashboard

* Executive summary with real-time hiring insights
* Responsive KPI cards with hiring metrics
* Dashboard health and freshness monitoring
* Decision insights generated from live SQLite data
* Metric dictionary explaining dashboard calculations

### Offer Verification

* SHA-256 offer verification
* Tamper detection
* Verification trend analysis
* Offer integrity monitoring

### Interview Scheduling

* Schedule new interviews
* Track interview status
* Upcoming interview overview
* Interview completion analytics

### Offer Analytics

* Offer → Acceptance funnel
* Acceptance rate calculation
* Pending offer aging analysis
* Average acceptance time
* Verification success rate

### Candidate Management

* Search candidates and companies
* Filter by status, company, interview mode, verification status, and acceptance status
* Pagination
* Responsive candidate table
* Accept, Reject, and Verify actions

### Reporting

* CSV export
* Print-friendly executive report
* Activity log viewer
* Dashboard refresh functionality

### Backend

* RESTful API
* SQLite database persistence
* MVC architecture
* Automatic database initialization
* Production-ready deployment on Render

---

## Folder Structure

```text
verification-interview-dashboard/
│
├── controllers/        # Business logic
├── models/             # SQLite database operations
├── routes/             # API routes
├── middleware/         # Verification middleware
├── utils/              # Hashing, logging, CSV export
├── database/           # Database initialization and SQLite file
├── public/             # Frontend assets
├── server.js           # Express server
├── package.json
└── README.md
```

---

## Installation

Clone the repository:

```bash
git clone <repository-url>
```

Navigate into the project:

```bash
cd verification-interview-dashboard
```

Install dependencies:

```bash
npm install
```

---

## Running Locally

Start the application:

```bash
npm start
```

Development mode:

```bash
npm run dev
```

The application runs on:

```text
http://localhost:10000
```

or automatically uses `process.env.PORT` when deployed.

---

## API Endpoints

### Offers

| Method | Endpoint                 | Description            |
| ------ | ------------------------ | ---------------------- |
| GET    | `/api/offers`            | Retrieve all offers    |
| POST   | `/api/offers`            | Create a new offer     |
| PUT    | `/api/offers/:id/accept` | Accept an offer        |
| PUT    | `/api/offers/:id/reject` | Reject an offer        |
| GET    | `/api/offers/verify/:id` | Verify offer integrity |
| DELETE | `/api/offers/:id`        | Delete an offer        |

### Interviews

| Method | Endpoint              | Description              |
| ------ | --------------------- | ------------------------ |
| GET    | `/api/interviews`     | Retrieve interviews      |
| POST   | `/api/interviews`     | Schedule an interview    |
| PUT    | `/api/interviews/:id` | Update interview details |
| DELETE | `/api/interviews/:id` | Delete an interview      |

### Analytics

| Method | Endpoint                   | Description                  |
| ------ | -------------------------- | ---------------------------- |
| GET    | `/api/analytics/dashboard` | Dashboard KPI metrics        |
| GET    | `/api/analytics/funnel`    | Offer → Acceptance funnel    |
| GET    | `/api/health`              | Application health status    |
| GET    | `/api/export/csv`          | Export dashboard data as CSV |

---

## Dashboard Metrics

* Total Offers
* Accepted Offers
* Pending Offers
* Rejected Offers
* Acceptance Rate
* Scheduled Interviews
* Verified Offers
* Tampered Offers
* Average Acceptance Time
* Interview Completion Rate
* Verification Success Rate

---

## Dashboard Components

* Executive Summary
* Offer → Acceptance Funnel
* Interview Dashboard
* Verification Trend
* Pending Offer Aging
* Decision Insights
* Dashboard Health
* Metric Dictionary
* Candidate Management Table
* Search and Advanced Filters

---

## Technologies Used

### Backend

* Node.js
* Express.js
* SQLite3

### Frontend

* HTML5
* CSS3
* Vanilla JavaScript
* Chart.js

### Utilities

* Crypto (SHA-256)
* Morgan
* CSV Writer

---

## Deployment on Render

1. Push the project to GitHub.
2. Create a new **Web Service** on Render.
3. Connect the GitHub repository.
4. Build Command:

```bash
npm install
```

5. Start Command:

```bash
npm start
```

The application automatically uses the Render-assigned `PORT` environment variable and initializes the SQLite database if it does not already exist.

---

## Screenshots

Add screenshots of the following sections after deployment:

* Executive Dashboard
* KPI Cards
* Offer → Acceptance Funnel
* Interview Dashboard
* Verification Trend
* Candidate Table
* Dashboard Health
* Decision Insights

---

## Future Improvements

* User authentication and role-based access control
* Email notifications for interview scheduling
* Calendar integration
* PDF report generation
* Real-time dashboard updates using WebSockets
* Advanced date-range analytics
* Predictive hiring analytics
* Multi-user collaboration

---

