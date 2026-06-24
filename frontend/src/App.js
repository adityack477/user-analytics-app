import React, { useState } from "react";
import SessionsView from "./components/SessionsView";
import HeatmapView from "./components/HeatmapView";
import "./App.css";

function App() {
  // which tab is active
  const [activeTab, setActiveTab] = useState("sessions");

  return (
    <div className="app">
      <header className="app-header">
        <h1>Analytics Dashboard</h1>
        <p className="subtitle">User session and click tracking</p>
      </header>

      <div className="tabs">
        <button
          className={activeTab === "sessions" ? "tab active" : "tab"}
          onClick={() => setActiveTab("sessions")}
        >
          Sessions
        </button>
        <button
          className={activeTab === "heatmap" ? "tab active" : "tab"}
          onClick={() => setActiveTab("heatmap")}
        >
          Heatmap
        </button>
      </div>

      <div className="content">
        {activeTab === "sessions" && <SessionsView />}
        {activeTab === "heatmap" && <HeatmapView />}
      </div>
    </div>
  );
}

export default App;
