import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";

function SpotHire() {
  const [qr, setQr] = useState("");
  const url = useMemo(() => `${location.origin}/#/spot`, []);

  useEffect(() => {
    QRCode.toDataURL(url).then(setQr).catch(console.error);
  }, [url]);

  const [form, setForm] = useState({ name: "", phone: "", location: "", role: "", experience: "", status: "Actively looking today", email: "spot@local" });

  const submit = async e => {
    e.preventDefault();
    const res = await fetch("http://localhost:3000/api/employee/spot", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });
    const data = await res.json();
    if (data.success) alert("Submitted. You will be contacted soon.");
  };

  return (
    <div className="container">
      <div className="card">
        <h2>Offline Spot-Hiring Mode</h2>
        <p className="label">Ask candidates to scan this QR and fill basic info.</p>
        {qr && <img src={qr} alt="QR" style={{ width: 200, height: 200 }} />}
      </div>

      {location.hash === "#/spot" && (
        <div className="card" style={{ marginTop: 12, maxWidth: 520 }}>
          <form onSubmit={submit}>
            {Object.keys(form).map(k => (
              <div key={k} className="row">
                <span className="label">{k}</span>
                <input className="input" value={form[k]} onChange={e => setForm({ ...form, [k]: e.target.value })} />
              </div>
            ))}
            <button type="submit" className="button primary" style={{ width: "100%" }}>Submit</button>
          </form>
        </div>
      )}
    </div>
  );
}

export default SpotHire;