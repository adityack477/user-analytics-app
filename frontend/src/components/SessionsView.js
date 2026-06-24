import React, { useState, useEffect } from "react";
import { getSessions, getSessionEvents } from "../api/api";
import "./SessionsView.css";

function SessionsView() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // which session is expanded to show events
  const [selectedSession, setSelectedSession] = useState(null);
  const [events, setEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(false);

  // fetch sessions on mount
  useEffect(() => {
    fetchSessions();
  }, []);

  async function fetchSessions() {
    try {
      setLoading(true);
      const data = await getSessions();
      setSessions(data);
    } catch (err) {
      setError("could not load sessions. is the backend running?");
      console.log(err);
    } finally {
      setLoading(false);
    }
  }

  // when user clicks a session row, load its events
  async function handleSessionClick(sessionId) {
    // toggle off if same session clicked again
    if (selectedSession === sessionId) {
      setSelectedSession(null);
      setEvents([]);
      return;
    }

    setSelectedSession(sessionId);
    setEventsLoading(true);

    try {
      const data = await getSessionEvents(sessionId);
      setEvents(data);
    } catch (err) {
      console.log("error loading events:", err);
    } finally {
      setEventsLoading(false);
    }
  }

  function formatTime(dateStr) {
    const d = new Date(dateStr);
    return d.toLocaleString();
  }

  if (loading) return <p className="loading-msg">Loading sessions...</p>;
  if (error) return <p className="error-msg">{error}</p>;
  if (sessions.length === 0)
    return (
      <p className="empty-msg">
        No sessions yet. Open the demo page to generate some data.
      </p>
    );

  return (
    <div className="sessions-view">
      <div className="section-header">
        <h2>All Sessions</h2>
        <button className="refresh-btn" onClick={fetchSessions}>
          Refresh
        </button>
      </div>
      <p className="hint">Click a session to see the user journey</p>

      <table className="sessions-table">
        <thead>
          <tr>
            <th>Session ID</th>
            <th>Events</th>
            <th>Pages Visited</th>
            <th>First Seen</th>
            <th>Last Seen</th>
          </tr>
        </thead>
        <tbody>
          {sessions.map((s) => (
            <React.Fragment key={s.session_id}>
              <tr
                className={
                  selectedSession === s.session_id
                    ? "session-row active"
                    : "session-row"
                }
                onClick={() => handleSessionClick(s.session_id)}
              >
                <td className="session-id">{s.session_id}</td>
                <td>{s.event_count}</td>
                <td>{s.pages_visited}</td>
                <td>{formatTime(s.first_seen)}</td>
                <td>{formatTime(s.last_seen)}</td>
              </tr>

              {/* show events below this row when selected */}
              {selectedSession === s.session_id && (
                <tr className="events-row">
                  <td colSpan={5}>
                    {eventsLoading ? (
                      <p className="loading-msg">Loading events...</p>
                    ) : (
                      <div className="events-list">
                        <h4>User Journey</h4>
                        {events.length === 0 ? (
                          <p>no events found</p>
                        ) : (
                          <ol>
                            {events.map((ev, i) => (
                              <li key={ev._id} className="event-item">
                                <span className={`event-badge ${ev.event_type}`}>
                                  {ev.event_type}
                                </span>
                                <span className="event-url">{ev.page_url}</span>
                                <span className="event-time">
                                  {formatTime(ev.timestamp)}
                                </span>
                                {ev.event_type === "click" && (
                                  <span className="event-coords">
                                    ({ev.x}, {ev.y})
                                  </span>
                                )}
                              </li>
                            ))}
                          </ol>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              )}
            </React.Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default SessionsView;
