const mongoose = require("mongoose");

// schema for storing each tracked event
const eventSchema = new mongoose.Schema({
  session_id: {
    type: String,
    required: true,
  },
  event_type: {
    type: String,
    required: true,
    enum: ["page_view", "click"],
  },
  page_url: {
    type: String,
    required: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
  // only for click events
  x: {
    type: Number,
    default: null,
  },
  y: {
    type: Number,
    default: null,
  },
});

module.exports = mongoose.model("Event", eventSchema);
