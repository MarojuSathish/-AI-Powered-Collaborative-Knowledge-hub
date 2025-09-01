require("dotenv").config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const searchRoutes = require('./routes/searchRoutes');
const authRoutes = require('./routes/authRoutes');
const docRoutes = require('./routes/docRoutes');
const qaRoutes = require('./routes/qaRoutes');
const userRoutes = require("./routes/userRoutes");
const activityRoutes = require("./routes/activityRoutes");
const { authMiddleware, requireRole } = require("./middleware/auth");
const docController = require('./controllers/docController');




const app = express();

const PORT = process.env.PORT || 4000;
const MONGO_URI = process.env.MONGO_URI;

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  credentials: true
}));
app.use(express.json({ limit: '5mb' }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/docs', docRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/qa', qaRoutes);
app.use("/api/users", userRoutes);
app.use("/api/activity", activityRoutes);
app.delete("/documents/:id", authMiddleware, requireRole("admin"), docController.deleteDoc);


// Fail fast if MONGO_URI is missing
if (!MONGO_URI) {
  console.error("Missing MONGO_URI in .env file");
  process.exit(1);
}

async function start() {
  try {
    await mongoose.connect(MONGO_URI, { dbName: 'ai_knowledge_hub' });
    console.log('Connected to MongoDB');

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

// Graceful shutdown
process.on("SIGINT", async () => {
  await mongoose.connection.close();
  console.log("MongoDB disconnected. Server shutting down...");
  process.exit(0);
});

process.on("unhandledRejection", (err) => {
  console.error("Unhandled rejection:", err);
  process.exit(1);
});

start();
