import { useState } from "react";
import axios from "axios";

function Login({ onSuccess }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const submit = async e => {
    e.preventDefault();
    try {
      const res = await axios.post("http://localhost:3000/api/auth/login", { email, password });
      if (res.data?.success) onSuccess(res.data.token, res.data.user.role);
    } catch (err) {
      alert(err.response?.data?.error || "Login failed");
    }
  };

  return (
    <div className="container" style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "70vh" }}>
      <form onSubmit={submit} className="card" style={{ width: 420 }}>
        <h2>Login</h2>
        <div className="row">
          <span className="label">Email</span>
          <input className="input" value={email} onChange={e => setEmail(e.target.value)} type="email" required />
        </div>
        <div className="row">
          <span className="label">Password</span>
          <input className="input" value={password} onChange={e => setPassword(e.target.value)} type="password" required />
        </div>
        <button type="submit" className="button primary" style={{ width: "100%" }}>Login</button>
      </form>
    </div>
  );
}

export default Login;