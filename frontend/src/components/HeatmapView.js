import React, { useState, useEffect, useRef } from "react";
import { getPages, getHeatmapData } from "../api/api";
import "./HeatmapView.css";

function HeatmapView() {
  const [pages, setPages] = useState([]);
  const [selectedPage, setSelectedPage] = useState("");
  const [clicks, setClicks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagesLoading, setPagesLoading] = useState(true);

  const canvasRef = useRef(null);

  // load page list on mount
  useEffect(() => {
    async function fetchPages() {
      try {
        const data = await getPages();
        setPages(data);
        if (data.length > 0) {
          setSelectedPage(data[0]);
        }
      } catch (err) {
        console.log("error loading pages:", err);
      } finally {
        setPagesLoading(false);
      }
    }
    fetchPages();
  }, []);

  // when page selection changefetch click data
  useEffect(() => {
    if (!selectedPage) return;
    fetchClicks(selectedPage);
  }, [selectedPage]);

  useEffect(() => {
    drawHeatmap();
  }, [clicks]);

  async function fetchClicks(pageUrl) {
    setLoading(true);
    try {
      const data = await getHeatmapData(pageUrl);
      setClicks(data);
    } catch (err) {
      console.log("error loading heatmap:", err);
    } finally {
      setLoading(false);
    }
  }

  function drawHeatmap() {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    // clear canvas first
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // draw background
    ctx.fillStyle = "#1a1a2e";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // draw a simple grid for reference
    ctx.strokeStyle = "rgba(255,255,255,0.05)";
    ctx.lineWidth = 1;
    for (let x = 0; x < canvas.width; x += 50) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += 50) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    if (clicks.length === 0) return;

    // draw each click as a glowing dot
    clicks.forEach((click) => {
      // scale x and y to fit canvas - assuming clicks recorded at 1366x768 viewport roughly
      // we just draw them as-is, dots will cluster where users actually clicked
      const x = click.x;
      const y = click.y;

      // outer glow
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, 20);
      gradient.addColorStop(0, "rgba(255, 100, 50, 0.8)");
      gradient.addColorStop(0.4, "rgba(255, 150, 50, 0.3)");
      gradient.addColorStop(1, "rgba(255, 150, 50, 0)");

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, 20, 0, Math.PI * 2);
      ctx.fill();

      // inner dot
      ctx.fillStyle = "rgba(255, 80, 30, 0.9)";
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  return (
    <div className="heatmap-view">
      <h2>Click Heatmap</h2>
      <p className="hint">Shows where users are clicking on each page</p>

      <div className="controls">
        <label>Select Page:</label>
        {pagesLoading ? (
          <span>Loading pages...</span>
        ) : pages.length === 0 ? (
          <span className="no-pages">No pages tracked yet</span>
        ) : (
          <select
            value={selectedPage}
            onChange={(e) => setSelectedPage(e.target.value)}
          >
            {pages.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        )}
      </div>

      {selectedPage && (
        <div className="heatmap-container">
          <div className="heatmap-info">
            <span>
              Page: <strong>{selectedPage}</strong>
            </span>
            <span>
              Total clicks: <strong>{clicks.length}</strong>
            </span>
            {loading && <span className="loading-inline">Loading...</span>}
          </div>

          {/* canvas for drawing click dots */}
          <canvas
            ref={canvasRef}
            width={900}
            height={500}
            className="heatmap-canvas"
          />

          <p className="canvas-note">
            Each dot shows where a user clicked. Brighter areas mean more clicks.
          </p>

          {/* also show raw data table below */}
          {clicks.length > 0 && (
            <div className="raw-clicks">
              <h4>Raw Click Data</h4>
              <table className="click-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>X</th>
                    <th>Y</th>
                    <th>Time</th>
                  </tr>
                </thead>
                <tbody>
                  {clicks.slice(0, 20).map((c, i) => (
                    <tr key={c._id}>
                      <td>{i + 1}</td>
                      <td>{c.x}</td>
                      <td>{c.y}</td>
                      <td>{new Date(c.timestamp).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {clicks.length > 20 && (
                <p className="more-note">...and {clicks.length - 20} more clicks</p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default HeatmapView;
