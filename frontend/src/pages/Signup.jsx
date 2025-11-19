import { useState } from "react";
import axios from "axios";

function Signup() {
  const [account, setAccount] = useState({
    name: "",
    email: "",
    password: "",
    role: "employee"
  });
  const [employee, setEmployee] = useState({
    phone: "",
    location: "",
    role: "",
    experience: "",
    status: ""
  });
  const [loading, setLoading] = useState(false);

  const submit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      const userRes = await axios.post("http://localhost:3000/api/auth/signup", account);
      if (account.role === "employee") {
        const payload = {
          name: account.name,
          email: account.email,
          phone: employee.phone,
          location: employee.location,
          role: employee.role,
          experience: employee.experience,
          status: employee.status
        };
        await axios.post("http://localhost:3000/api/employee", payload);
      }
      alert("Signup successful. Please login.");
      setAccount({ name: "", email: "", password: "", role: "employee" });
      setEmployee({ phone: "", location: "", role: "", experience: "", status: "" });
    } catch (err) {
      alert(err.response?.data?.error || "Signup failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "90vh" }}>
      <form onSubmit={submit} className="card" style={{ width: 620 }}>
        <h2>Create Account</h2>
        <div className="grid-2">
          <div className="row">
            <span className="label">Name</span>
            <input className="input" value={account.name} onChange={e => setAccount({ ...account, name: e.target.value })} type="text" required />
          </div>
          <div className="row">
            <span className="label">Account Role</span>
            <select className="select" value={account.role} onChange={e => setAccount({ ...account, role: e.target.value })}>
              <option value="employee">Employee</option>
              <option value="employer">Employer</option>
            </select>
          </div>
          <div className="row">
            <span className="label">Email</span>
            <input className="input" value={account.email} onChange={e => setAccount({ ...account, email: e.target.value })} type="email" required />
          </div>
          <div className="row">
            <span className="label">Password</span>
            <input className="input" value={account.password} onChange={e => setAccount({ ...account, password: e.target.value })} type="password" required />
          </div>
        </div>

        {account.role === "employee" && (
          <div className="spaced">
            <div className="section-title">Employee Details</div>
            <div className="grid-2">
              <div className="row">
                <span className="label">Phone</span>
                <input className="input" value={employee.phone} onChange={e => setEmployee({ ...employee, phone: e.target.value })} type="tel" required />
              </div>
              <div className="row">
                <span className="label">Location</span>
                <input className="input" value={employee.location} onChange={e => setEmployee({ ...employee, location: e.target.value })} type="text" required />
              </div>
              <div className="row">
                <span className="label">Job Role</span>
                <input className="input" value={employee.role} onChange={e => setEmployee({ ...employee, role: e.target.value })} type="text" required />
              </div>
              <div className="row">
                <span className="label">Experience</span>
                <input className="input" value={employee.experience} onChange={e => setEmployee({ ...employee, experience: e.target.value })} type="text" required />
              </div>
              <div className="row" style={{ gridColumn: "1 / -1" }}>
                <span className="label">Status</span>
                <input className="input" value={employee.status} onChange={e => setEmployee({ ...employee, status: e.target.value })} type="text" required />
              </div>
            </div>
          </div>
        )}

        <button type="submit" disabled={loading} className="button primary" style={{ width: "100%", marginTop: 12 }}>
          {loading ? "Submitting..." : "Sign up"}
        </button>
      </form>
    </div>
  );
}

export default Signup;
