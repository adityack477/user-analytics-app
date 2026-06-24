// tracker.js - add this script to any page you want to track
// it will automatically send page_view and click events to the backend

(function () {
  // the backend url - change this to your deployed backend url
  var API_URL = "https://user-analytics-app-0rt4.onrender.com/api/events";

  // generate a random session id or get existing one from localStorage
  function getSessionId() {
    var sid = localStorage.getItem("session_id");
    if (!sid) {
      // simple random id - not uuid but good enough for this
      sid = "sess_" + Math.random().toString(36).substr(2, 9) + "_" + Date.now();
      localStorage.setItem("session_id", sid);
    }
    return sid;
  }

  // send event data to backend
  function sendEvent(eventData) {
    fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(eventData),
    }).catch(function (err) {
      // silently fail, we dont want tracker errors to break the page
      console.warn("tracker: failed to send event", err);
    });
  }

  var sessionId = getSessionId();

  // track page view when script loads
  sendEvent({
    session_id: sessionId,
    event_type: "page_view",
    page_url: window.location.href,
    timestamp: new Date().toISOString(),
  });

  // track clicks on the whole document
  document.addEventListener("click", function (e) {
    sendEvent({
      session_id: sessionId,
      event_type: "click",
      page_url: window.location.href,
      timestamp: new Date().toISOString(),
      x: e.clientX,
      y: e.clientY,
    });
  });
})();
