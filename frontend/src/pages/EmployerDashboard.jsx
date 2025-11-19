import { useEffect, useRef, useState } from "react";

function EmployerDashboard({ token }) {
  const [templates, setTemplates] = useState([]);
  const [selected, setSelected] = useState("");
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("");
  const [statusModal, setStatusModal] = useState(null);
  const [offerModal, setOfferModal] = useState(null);
  const [offerMsg, setOfferMsg] = useState("");
  const [massModal, setMassModal] = useState(null);
  const [voiceInfo, setVoiceInfo] = useState("");
  const [voiceError, setVoiceError] = useState("");
  const recogRef = useRef(null);

  useEffect(() => {
    fetch("http://localhost:3000/api/templates")
      .then(r => r.json())
      .then(d => d.success && setTemplates(d.templates));
  }, []);

  const headers = { Authorization: `Bearer ${token}` };

  const load = async (override = {}) => {
    if (!token) return;
    setLoading(true);
    try {
      const params = new URLSearchParams();
      const roleV = override.role ?? selected;
      const locV = override.location ?? location;
      const qV = override.q ?? query;
      if (roleV) params.set("role", roleV);
      if (locV) params.set("location", locV);
      if (qV) params.set("q", qV);
      const url = `http://localhost:3000/api/employee/search?${params.toString()}`;
      console.log("Search URL", url);
      const res = await fetch(url, { headers });
      if (!res.ok) {
        console.error("Search failed", res.status);
        setEmployees([]);
        return;
      }
      const data = await res.json();
      setEmployees(data.employees || []);
    } catch (err) {
      console.error("Search error", err);
      setEmployees([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [token, selected, location]);

  useEffect(() => {
    const id = setInterval(() => load(), 15000);
    return () => clearInterval(id);
  }, [load]);

  const startVoice = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return alert("Voice search not supported");
    const recog = new SR();
    recog.lang = "en-IN";
    recog.continuous = false;
    recog.interimResults = false;
    setVoiceInfo("");
    setVoiceError("");
    recog.onresult = e => {
      const text = e.results[0][0].transcript.toLowerCase();
      setVoiceInfo(text);
      setQuery("");
      const synonyms = {
        "delivery boy": "Delivery Helper",
        "delivery boys": "Delivery Helper",
        "delivery": "Delivery Helper",
        "retail": "Retail Associate",
        "retail associate": "Retail Associate",
        "housekeeping": "Housekeeping",
        "kitchen": "Kitchen Helper",
        "kitchen helper": "Kitchen Helper",
        "sales": "Sales Helper",
        "sales helper": "Sales Helper"
      };
      const m1 = text.match(/show\s+(.+?)\s+in\s+(.+)/);
      if (m1) {
        const rolePhrase = m1[1].trim().replace(/[^\w\s]/g, "");
        const foundKey = Object.keys(synonyms).find(k => rolePhrase.includes(k));
        const mapped = foundKey ? synonyms[foundKey] : synonyms[rolePhrase] || synonyms[rolePhrase.replace(/s$/,'')] || capitalize(rolePhrase);
        const loc = capitalize(m1[2].trim());
        setSelected(mapped);
        setLocation(loc);
        load({ role: mapped, location: loc, q: "" });
        recog.stop();
        return;
      }
      const m2 = text.match(/filter\s+to\s+(\d+th\s+pass)/);
      if (!m1 && !m2) {
        const m3 = text.match(/^show\s+(.+)$/);
        if (m3) {
          const rolePhrase = m3[1].trim().replace(/[^\w\s]/g, "");
          const foundKey = Object.keys(synonyms).find(k => rolePhrase.includes(k));
          const mapped = foundKey ? synonyms[foundKey] : synonyms[rolePhrase] || synonyms[rolePhrase.replace(/s$/,'')] || capitalize(rolePhrase);
          setSelected(mapped);
          load({ role: mapped });
          recog.stop();
          return;
        }
      }
      if (m2) { const q = m2[1]; setQuery(q); load({ q }); recog.stop(); return; }
      setVoiceError("Could not parse. Try: 'show delivery boys in JP Nagar'");
      load();
      recog.stop();
    };
    recog.onerror = e => { setVoiceError(String(e.error||"error")); setLoading(false); };
    recog.onend = () => {};
    recog.start();
    recogRef.current = recog;
  };

  const setStatus = async (id, status, note) => {
    await fetch(`http://localhost:3000/api/employee/${id}/status`, {
      method: "POST",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({ status, note })
    });
    setStatusModal(null);
    load();
  };

  const autoOffer = (e) => {
    const tpl = templates.find(t => t.title.toLowerCase() === (selected||"").toLowerCase())
      || templates.find(t => t.recommendedRoles.some(r => r.toLowerCase() === (e.role||"").toLowerCase()))
      || templates[0];
    const msg = `Hi ${e.name}, Offer for ${tpl.title} at ${e.location}\nSalary: ${tpl.salaryRange}\nHours: ${tpl.hours}\nJD: ${tpl.jd}\nReply YES to confirm.`;
    setOfferMsg(msg);
    setOfferModal({ candidate: e, template: tpl });
  };

  const massHire = async (count = 5) => {
    const top = employees.slice(0, count);
    for (const e of top) {
      await setStatus(e._id, "Hired", "Mass hire");
    }
    alert(`Hired ${top.length} candidates`);
  };

  const massSuggest = (count = 5) => {
    const list = employees.slice(0, count);
    setMassModal(list);
  };

  return (
    <div className="container">
      <div className="card" style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr auto auto auto", gap: 8 }}>
        <select className="select" value={selected} onChange={e => setSelected(e.target.value)}>
          <option value="">Select Template</option>
          {templates.map(t => <option key={t.key} value={t.title}>{t.title}</option>)}
        </select>
        <input className="input" placeholder="Location" value={location} onChange={e => setLocation(e.target.value)} />
        <input className="input" placeholder="Search" value={query} onChange={e => setQuery(e.target.value)} />
        <button className="button" onClick={load}>Search</button>
        <button className="button" onClick={startVoice}>Voice Search</button>
        <button className="button" onClick={() => massSuggest(5)}>Suggest Top 5</button>
        <button className="button green" onClick={() => massHire(5)}>Hire 5 for tomorrow</button>
      </div>
      {(voiceInfo || voiceError) && (
        <div className="card" style={{ marginTop: 8 }}>
          {voiceInfo && <div className="label">Heard: {voiceInfo}</div>}
          {voiceError && <div className="label">Voice: {voiceError}</div>}
        </div>
      )}

      {loading ? <div className="card" style={{ marginTop: 12 }}>Loading...</div> : (
        <div className="card" style={{ marginTop: 12 }}>
          {employees.length === 0 ? (
            <div>No results</div>
          ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Phone</th>
                <th>Location</th>
                <th>Role</th>
                <th>Experience</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {employees.map(e => (
                <tr key={e._id}>
                  <td>{e.name}</td>
                  <td><a href={`tel:${e.phone}`}>{e.phone}</a></td>
                  <td>{e.location}</td>
                  <td>{e.role}</td>
                  <td>{e.experience}</td>
                  <td>{e.status}</td>
                  <td style={{ display: "flex", gap: 8, alignItems: 'center' }}>
                    <span className="label" style={{ border: '1px solid var(--border)', borderRadius: 8, padding: '6px 10px', textTransform: 'capitalize' }}>{(e.status||'unknown')}</span>
                    <button className="button" onClick={() => setStatusModal(e)}>Change</button>
                    <button className="button" onClick={() => autoOffer(e)}>Offer</button>
                    <button
                      className="button primary"
                      disabled={(e.status||'').toLowerCase()==='hired'}
                      onClick={() => { autoOffer(e); setStatus(e._id, "Hired", "Offer sent"); }}>
                      {(e.status||'').toLowerCase()==='hired' ? 'Hired' : 'Hire'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>)}
        </div>
      )}

      {!loading && (
        <div className="grid-2" style={{ marginTop: 12 }}>
          <div className="card">
            <div className="section-title">New Nearby Candidates</div>
            <table className="table">
              <thead><tr><th>Name</th><th>Phone</th><th>Role</th></tr></thead>
              <tbody>
                {employees
                  .filter(e => {
                    const recent = Date.now() - new Date(e.createdAt).getTime() < 24 * 60 * 60 * 1000;
                    const near = !location || (e.location || '').toLowerCase().includes(location.toLowerCase());
                    return recent && near;
                  })
                  .slice(0, 5)
                  .map(e => (
                    <tr key={e._id}><td>{e.name}</td><td><a href={`tel:${e.phone}`}>{e.phone}</a></td><td>{e.role}</td></tr>
                  ))}
              </tbody>
            </table>
          </div>
          <div className="card">
            <div className="section-title">Actively Looking Today</div>
            <table className="table">
              <thead><tr><th>Name</th><th>Phone</th><th>Role</th></tr></thead>
              <tbody>
                {employees
                  .filter(e => (e.status || '').toLowerCase().includes('active'))
                  .slice(0, 5)
                  .map(e => (
                    <tr key={e._id}><td>{e.name}</td><td><a href={`tel:${e.phone}`}>{e.phone}</a></td><td>{e.role}</td></tr>
                  ))}
              </tbody>
            </table>
          </div>
          <div className="card" style={{ gridColumn: '1 / -1' }}>
            <div className="section-title">Recently Applied to Similar Jobs</div>
            <table className="table">
              <thead><tr><th>Name</th><th>Phone</th><th>Role</th></tr></thead>
              <tbody>
                {employees
                  .filter(e => {
                    const recent = Date.now() - new Date(e.createdAt).getTime() < 48 * 60 * 60 * 1000;
                    const similar = !selected || (e.role || '').toLowerCase().includes(selected.toLowerCase());
                    return recent && similar;
                  })
                  .slice(0, 8)
                  .map(e => (
                    <tr key={e._id}><td>{e.name}</td><td><a href={`tel:${e.phone}`}>{e.phone}</a></td><td>{e.role}</td></tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {statusModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.35)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div className="card" style={{ width: 380 }}>
            <h3>Update Status for {statusModal.name}</h3>
            <div style={{ display: "grid", gap: 8, marginTop: 8 }}>
              {["Not Available","Salary Mismatch","No Answer","Hired","Next Round"].map(s => (
                <button key={s} className="button" onClick={() => setStatus(statusModal._id, s, "")}>{s}</button>
              ))}
            </div>
            <button className="button" style={{ marginTop: 12 }} onClick={() => setStatusModal(null)}>Close</button>
          </div>
        </div>
      )}

      {offerModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.35)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div className="card" style={{ width: 520 }}>
            <h3>Offer & JD</h3>
            <div className="row"><span className="label">Role</span><div className="label">{offerModal.template.title}</div></div>
            <div className="row"><span className="label">Salary</span><div className="label">{offerModal.template.salaryRange}</div></div>
            <div className="row"><span className="label">Hours</span><div className="label">{offerModal.template.hours}</div></div>
            <div className="row"><span className="label">JD</span><div className="label">{offerModal.template.jd}</div></div>
            <div className="row">
              <textarea className="input" value={offerMsg} onChange={e=>setOfferMsg(e.target.value)} rows={6} />
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="button" onClick={() => { navigator.clipboard?.writeText(offerMsg); alert('Copied'); }}>Copy</button>
              <a className="button primary" href={`https://wa.me/${offerModal.candidate.phone}?text=${encodeURIComponent(offerMsg)}`} target="_blank" rel="noreferrer">WhatsApp</a>
              <button className="button" onClick={() => setOfferModal(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {massModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.35)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div className="card" style={{ width: 640 }}>
            <h3>Top Matches</h3>
            <table className="table">
              <thead><tr><th>Name</th><th>Phone</th><th>Role</th><th>Actions</th></tr></thead>
              <tbody>
                {massModal.map(e => (
                  <tr key={e._id}>
                    <td>{e.name}</td>
                    <td><a href={`tel:${e.phone}`}>{e.phone}</a></td>
                    <td>{e.role}</td>
                    <td style={{ display: 'flex', gap: 6 }}>
                      <button className="button" onClick={() => autoOffer(e)}>Offer</button>
                      <button className="button primary" onClick={() => setStatus(e._id, 'Hired', 'Mass suggest')}>Hire</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="button" onClick={() => setMassModal(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const capitalize = s => s.replace(/(^|\s)\S/g, c => c.toUpperCase());

export default EmployerDashboard;