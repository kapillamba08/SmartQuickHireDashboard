import express from "express";
import connectDB from "./config/db.js";
import dotenv from "dotenv";
import employeeRoutes from "./routes/employeeRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import templateRoutes from "./routes/templateRoutes.js";
import cors from "cors";
const app = express();
dotenv.config();
connectDB();
app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/templates", templateRoutes);
app.use("/api/employee", employeeRoutes);
app.listen(3000, () => {
  console.log("Server running on port 3000");
});
