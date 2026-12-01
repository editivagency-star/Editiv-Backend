const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

dotenv.config();
connectDB();

const app = express();
app.set("trust proxy", 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

const allowedOrigins = process.env.CORS_ORIGINS
  ? process.env.CORS_ORIGINS.split(",").map((s) => s.trim()).filter(Boolean)
  : null;

const isOriginAllowed = (origin) => {
  if (!origin) return true; // allow server-to-server / curl
  if (allowedOrigins) return allowedOrigins.includes(origin);

  const frontendUrl = process.env.FRONTEND_URL
    ? process.env.FRONTEND_URL.replace(/\/$/, "")
    : null;
  if (frontendUrl && origin === frontendUrl) return true;

  if (
    origin === "https://editiv.com" ||
    origin === "https://www.editiv.com" ||
    /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin) ||
    /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(origin)
  ) {
    return true;
  }

  return false;
};

app.use(
  cors({
    origin: (origin, cb) => {
      if (isOriginAllowed(origin)) {
        return cb(null, true);
      }
      return cb(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: "200kb" }));
app.use("/uploads", express.static("uploads"));

app.get("/", (req, res) => {
  res.send("Portfolio Backend API Running");
});

app.use("/api", require("./routes/portfolioRoutes"));

// Centralized error handler
app.use((err, req, res, next) => {
  if (err && err.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({ message: "Uploaded file exceeds size limit." });
  }
  if (err && err.message === "Only images allowed") {
    return res.status(400).json({ message: err.message });
  }
  if (err && err.message === "Not allowed by CORS") {
    return res.status(403).json({ message: err.message });
  }
  console.error("Unhandled error:", err);
  res.status(err.status || 500).json({ message: err.message || "Internal server error" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log("Server running on", PORT));
