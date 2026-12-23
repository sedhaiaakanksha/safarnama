import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.routes";
import adminRoutes from "./routes/admin.routes";
import guideRoutes from "./routes/guide.routes";

const app = express();

// Global Middleware
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));

// Health Check
app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

// API Routes
app.use("/api/auth", authRoutes);

app.use("/api/admin", adminRoutes);

// Serve uploaded KYC & profile images
app.use("/uploads", express.static("uploads"));

// Mount guide routes
app.use("/api/guides", guideRoutes);

// 404 Handler for unknown routes
app.use((_req, res) => {
  res.status(404).json({ error: "Route not found" });
});

export default app;
