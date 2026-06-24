const express = require("express");
const router = express.Router();
const Event = require("../models/Event");

// save a new event from the tracker script
router.post("/", async (req, res) => {
  try {
    const { session_id, event_type, page_url, timestamp, x, y } = req.body;

    if (!session_id || !event_type || !page_url) {
      return res.status(400).json({ error: "missing required fields" });
    }

    const newEvent = new Event({
      session_id,
      event_type,
      page_url,
      timestamp: timestamp ? new Date(timestamp) : new Date(),
      x: x !== undefined ? x : null,
      y: y !== undefined ? y : null,
    });

    await newEvent.save();
    res.status(201).json({ message: "event saved", event: newEvent });
  } catch (err) {
    console.log("error saving event:", err);
    res.status(500).json({ error: "server error" });
  }
});

// get all events for a session in order
router.get("/session/:sessionId", async (req, res) => {
  try {
    const events = await Event.find({ session_id: req.params.sessionId }).sort({
      timestamp: 1,
    });

    res.json(events);
  } catch (err) {
    console.log("error fetching session events:", err);
    res.status(500).json({ error: "server error" });
  }
});

// GET all click events for a page
router.get("/heatmap", async (req, res) => {
  try {
    const { page_url } = req.query;

    if (!page_url) {
      return res.status(400).json({ error: "page_url is required" });
    }

    const clicks = await Event.find({
      event_type: "click",
      page_url: page_url,
      x: { $ne: null },
      y: { $ne: null },
    }).select("x y timestamp");

    res.json(clicks);
  } catch (err) {
    console.log("error fetching heatmap data:", err);
    res.status(500).json({ error: "server error" });
  }
});

module.exports = router;
