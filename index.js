require("dotenv").config();
const express = require("express");
const connectDB = require("./config/db");
const User = require("./models/User");

const app = express();
app.use(express.json());

// Connect to MongoDB
connectDB();

// ─── GET /users — list all users ─────────────────────────────────────────────
app.get("/users", async (req, res) => {
  try {
    const users = await User.find();
    res.status(200).json({ success: true, count: users.length, data: users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── GET /users/:id — get one user ───────────────────────────────────────────
app.get("/users/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: `User with id '${req.params.id}' not found.`,
      });
    }
    res.status(200).json({ success: true, data: user });
  } catch (err) {
    res.status(400).json({ success: false, message: "Invalid user ID format." });
  }
});

// ─── POST /users — create a user ─────────────────────────────────────────────
app.post("/users", async (req, res) => {
  try {
    const user = await User.create(req.body);
    res.status(201).json({ success: true, data: user });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A user with this email already exists.",
      });
    }
    if (err.name === "ValidationError") {
      const errors = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ success: false, errors });
    }
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── PUT /users/:id — full update ────────────────────────────────────────────
app.put("/users/:id", async (req, res) => {
  try {
    const { name, email, age } = req.body;
    if (!name || !email || age === undefined) {
      return res.status(400).json({
        success: false,
        message: "name, email and age are all required for a full update.",
      });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { name, email, age },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: `User with id '${req.params.id}' not found.`,
      });
    }
    res.status(200).json({ success: true, data: user });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Another user with this email already exists.",
      });
    }
    if (err.name === "ValidationError") {
      const errors = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ success: false, errors });
    }
    res.status(400).json({ success: false, message: "Invalid user ID format." });
  }
});

// ─── PATCH /users/:id — partial update ───────────────────────────────────────
app.patch("/users/:id", async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: `User with id '${req.params.id}' not found.`,
      });
    }
    res.status(200).json({ success: true, data: user });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Another user with this email already exists.",
      });
    }
    if (err.name === "ValidationError") {
      const errors = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ success: false, errors });
    }
    res.status(400).json({ success: false, message: "Invalid user ID format." });
  }
});

// ─── DELETE /users/:id — delete a user ───────────────────────────────────────
app.delete("/users/:id", async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: `User with id '${req.params.id}' not found.`,
      });
    }
    res.status(200).json({
      success: true,
      message: `User '${req.params.id}' deleted successfully.`,
    });
  } catch (err) {
    res.status(400).json({ success: false, message: "Invalid user ID format." });
  }
});

// ─── 404 & Error Handlers ────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found." });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: "Internal server error." });
});

// ─── Start Server ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Users API running at http://localhost:${PORT}`);
});

module.exports = app;
