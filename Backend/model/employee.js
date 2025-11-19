import mongoose from "mongoose";

const employeeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true },
    location: { type: String, required: true },
    role: { type: String, required: true },
    experience: { type: String, required: true },
    status: { type: String, required: true },
    statusNote: { type: String },
    statusUpdatedAt: { type: Date }
  },
  { timestamps: true }
);

const Employee = mongoose.model("Employee", employeeSchema);

export default Employee;
