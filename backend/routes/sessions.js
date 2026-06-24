const express = require("express");
const router = express.Router();
const Event = require("../models/Event");

// list all sessions with their event counts
router.get("/", async (req, res) => {
  try {
    // group events by session_id and count them
    const sessions = await Event.aggregate([
      {
        $group: {
          _id: "$session_id",
          event_count: { $sum: 1 },
          // get the first and last timestamp to know session duration
          first_seen: { $min: "$timestamp" },
          last_seen: { $max: "$timestamp" },
          // collect unique pages visited
          pages: { $addToSet: "$page_url" },
        },
      },
      {
        $sort: { last_seen: -1 },
      },
    ]);

    // rename _id to session_id for cleaner response
    const result = sessions.map((s) => ({
      session_id: s._id,
      event_count: s.event_count,
      first_seen: s.first_seen,
      last_seen: s.last_seen,
      pages_visited: s.pages.length,
    }));

    res.json(result);
  } catch (err) {
    console.log("error fetching sessions:", err);
    res.status(500).json({ error: "server error" });
  }
});

// get list of unique pages 
router.get("/pages", async (req, res) => {
  try {
    const pages = await Event.distinct("page_url");
    res.json(pages);
  } catch (err) {
    console.log("error fetching pages:", err);
    res.status(500).json({ error: "server error" });
  }
});

module.exports = router;
