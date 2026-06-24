const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const eventRoutes = require("./routes/events");
const sessionRoutes = require("./routes/sessions");

const app = express();

// allow requests from frontend and tracker pages
app.use(cors());
app.use(express.json());

// basic health check
app.get("/", (req, res) => {
  res.json({ message: "analytics api is running" });
});

app.use("/api/events", eventRoutes);
app.use("/api/sessions", sessionRoutes);

// connect to mongodb then start server
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/analyticsdb";

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("connected to mongodb");
    app.listen(PORT, () => {
      console.log(`server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.log("mongodb connection error:", err);
  });
