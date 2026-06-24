# User Analytics Application

A simple full-stack app that tracks user interactions on a webpage and shows them in a dashboard. Built as part of a hiring assignment for CausalFunnel.

## What it does

- A JavaScript tracker script that you embed on any webpage
- It captures page views and clicks (with x/y coordinates)
- A Node.js backend that stores events in MongoDB
- A React dashboard to view sessions and click heatmaps

## Tech Stack

- Frontend: React (Create React App)
- Backend: Node.js with Express
- Database: MongoDB (via Mongoose)
- HTTP client: Axios

## Project Structure

```
analytics-app/
  backend/          - Express API server
  frontend/         - React dashboard
  tracker-demo/     - Demo webpage + tracker.js script
```

## Setup Instructions

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
# edit .env and add your MongoDB connection string
npm run dev
```

The backend runs on http://localhost:5000

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env
# .env already points to localhost:5000 by default
npm start
```

Dashboard runs on http://localhost:3000

### 3. Demo page (for generating test data)

Just open `tracker-demo/index.html` in your browser directly (file://...).

Make sure the backend is running first. Then click around on the demo page and you should see events showing up in the dashboard.

Note: if you open it as a local file, make sure CORS is allowing all origins (it is by default in this setup).

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/events | Save a new event |
| GET | /api/events/session/:id | Get events for a session |
| GET | /api/events/heatmap?page_url=... | Get click data for a page |
| GET | /api/sessions | List all sessions with event counts |
| GET | /api/sessions/pages | Get all unique tracked page URLs |

## Assumptions and Trade-offs

- Session IDs are stored in localStorage (not cookies) for simplicity. This means a new session starts if localStorage is cleared.
- The heatmap uses raw x/y pixel coordinates. On different screen sizes the dots might not line up exactly with what the user saw, but it gives a rough idea of click patterns.
- No authentication on the API - anyone can post events or read data. For a real product you would add API keys or auth.
- MongoDB Atlas free tier has some connection limits, so for heavy traffic the connection pooling might need tuning.
- The tracker script fires events synchronously using fetch - no batching or retry logic. If a request fails it just silently drops the event.

## Deployment

- Backend: deploy to Render (set MONGO_URI environment variable)
- Frontend: deploy to Vercel (set REACT_APP_API_URL to your Render backend URL)
- Update the API_URL in tracker.js to your deployed backend URL before embedding it on pages
