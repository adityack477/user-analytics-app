import axios from "axios";

// base url
const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

// get all sessions
export async function getSessions() {
  const res = await axios.get(`${BASE_URL}/sessions`);
  return res.data;
}

// get events for a specific session
export async function getSessionEvents(sessionId) {
  const res = await axios.get(`${BASE_URL}/events/session/${sessionId}`);
  return res.data;
}

// get click data for heatmap
export async function getHeatmapData(pageUrl) {
  const res = await axios.get(`${BASE_URL}/events/heatmap`, {
    params: { page_url: pageUrl },
  });
  return res.data;
}

// get all unique pages
export async function getPages() {
  const res = await axios.get(`${BASE_URL}/sessions/pages`);
  return res.data;
}
