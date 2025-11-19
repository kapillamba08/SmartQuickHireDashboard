import express from "express";
import Employee from "../model/employee.js";
import auth, { requireRole } from "../middleware/auth.js";

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const employee = await Employee.create(req.body);
    res.status(201).json({ success: true, employee });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.get("/", auth, requireRole("employer"), async (req, res) => {
  try {
    const employees = await Employee.find();
    res.json({ success: true, employees });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/me", auth, requireRole("employee"), async (req, res) => {
  try {
    const employee = await Employee.findOne({ email: req.user.email });
    if (!employee) return res.status(404).json({ error: "Employee profile not found" });
    res.json({ success: true, employee });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.patch("/me", auth, requireRole("employee"), async (req, res) => {
  try {
    if (Object.prototype.hasOwnProperty.call(req.body, "email")) {
      return res.status(400).json({ error: "Email cannot be updated" });
    }
    const allowed = ["name", "phone", "location", "role", "experience", "status", "statusNote"];
    const update = {};
    for (const k of allowed) if (req.body[k] !== undefined) update[k] = req.body[k];
    if (Object.keys(update).length === 0) return res.status(400).json({ error: "No valid fields to update" });
    update.statusUpdatedAt = new Date();
    const employee = await Employee.findOneAndUpdate({ email: req.user.email }, update, { new: true });
    if (!employee) return res.status(404).json({ error: "Employee profile not found" });
    res.json({ success: true, employee });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete("/me", auth, requireRole("employee"), async (req, res) => {
  try {
    const employee = await Employee.findOneAndDelete({ email: req.user.email });
    if (!employee) return res.status(404).json({ error: "Employee profile not found" });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/:id/status", auth, requireRole("employer"), async (req, res) => {
  try {
    const { status, note } = req.body;
    const employee = await Employee.findByIdAndUpdate(
      req.params.id,
      { status, statusNote: note, statusUpdatedAt: new Date() },
      { new: true }
    );
    if (!employee) return res.status(404).json({ error: "Employee not found" });
    res.json({ success: true, employee });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/search", auth, requireRole("employer"), async (req, res) => {
  try {
    const { role, location, q } = req.query;
    const filter = {};
    if (role) filter.role = new RegExp(role);
    if (location) filter.location = new RegExp(location);
    if (q) filter.$or = [
      { name: new RegExp(q) },
      { role: new RegExp(q) },
      { location: new RegExp(q) },
      { experience: new RegExp(q) },
      { status: new RegExp(q) },
      { statusNote: new RegExp(q) },
    ];
    const employees = await Employee.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, employees });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/spot", async (req, res) => {
  try {
    const employee = await Employee.create(req.body);
    res.status(201).json({ success: true, employee });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

export default router;
