import express from "express";
import cors from "cors";
import authRoutes from "./routes/authRoutes.js";
import customerRoutes from "./routes/customerRoutes.js";
import repairJobRoutes from "./routes/repairJobRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";

const app = express();

const allowedOrigins = process.env.FRONT_END_URL
  ? [process.env.FRONT_END_URL]
  : ["http://localhost:5173"];

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  }),
);
app.use(express.json());

app.get("/", (_, res) => {
  res.status(200).json({ message: "Smart Repair API is running" });
});

app.use("/api/auth", authRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/repair-jobs", repairJobRoutes);
app.use("/api/dashboard", dashboardRoutes);

export default app;
