import React, { useState } from 'react'
import Signup from './pages/Signup'
import Login from './pages/Login'
import EmployerDashboard from './pages/EmployerDashboard'
import SpotHire from './pages/SpotHire'

export const App = () => {
  const [token, setToken] = useState(localStorage.getItem('token') || '')
  const [role, setRole] = useState(localStorage.getItem('role') || '')
  const [view, setView] = useState(() => {
    const t = localStorage.getItem('token') || ''
    const r = localStorage.getItem('role') || ''
    if (t) return r === 'employer' ? 'employer' : 'employee'
    return 'login'
  })

  const handleLoginSuccess = (t, r) => {
    setToken(t)
    setRole(r)
    localStorage.setItem('token', t)
    localStorage.setItem('role', r)
    setView(r === 'employer' ? 'employer' : 'employee')
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('role')
    setToken('')
    setRole('')
    setView('login')
  }

  return (
    <div>
      <div className="header">
        <div className="brand">JobsUPI</div>
        <div className="nav">
          {!token && (
            <>
              <button className="button" onClick={() => setView('login')}>Login</button>
              <button className="button primary" onClick={() => setView('signup')}>Signup</button>
            </>
          )}
          <button className="button" onClick={() => setView('spot')}>Spot-Hire QR</button>
          {token && <button className="button" onClick={logout}>Logout</button>}
        </div>
      </div>

      {view === 'login' && <Login onSuccess={handleLoginSuccess} />}
      {view === 'signup' && <Signup />}
      {view === 'employer' && <EmployerDashboard token={token} />}
      {view === 'employee' && <EmployeeSelf token={token} />}
      {view === 'spot' && <SpotHire />}
    </div>
  )
}

const EmployeeSelf = ({ token }) => {
  const [data, setData] = React.useState(null)
  const [loading, setLoading] = React.useState(false)
  const [editing, setEditing] = React.useState(false)
  const [form, setForm] = React.useState(null)

  const headers = React.useMemo(() => ({ Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }), [token])

  const load = React.useCallback(() => {
    if (!token) return
    setLoading(true)
    fetch('http://localhost:3000/api/employee/me', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => { setData(d); if (d.success) setForm(d.employee) })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [token])

  React.useEffect(() => { load() }, [load])

  if (loading || !data) return <div className="container"><div className="card">Loading...</div></div>

  if (!data.success) {
    const [createForm, setCreateForm] = React.useState({ name: '', email: '', phone: '', location: '', role: '', experience: '', status: '' })
    const create = async () => {
      await fetch('http://localhost:3000/api/employee', { method: 'POST', headers, body: JSON.stringify(createForm) })
      load()
    }
    return (
      <div className="container">
        <div className="card" style={{ maxWidth: 640 }}>
          <h2>Create Profile</h2>
          {Object.entries(createForm).map(([k,v]) => (
            <div className="row" key={k}><span className="label">{k}</span><input className="input" value={v} onChange={e=>setCreateForm({...createForm,[k]:e.target.value})} /></div>
          ))}
          <button className="button primary" onClick={create} style={{ width: '100%' }}>Create</button>
        </div>
      </div>
    )
  }

  const e = data.employee

  const save = async () => {
    const payload = { ...form }
    delete payload.email
    const res = await fetch('http://localhost:3000/api/employee/me', { method: 'PATCH', headers, body: JSON.stringify(payload) })
    const d = await res.json()
    if (d.success) { setData(d); setForm(d.employee); setEditing(false) }
  }

  const del = async () => {
    if (!confirm('Delete your profile?')) return
    await fetch('http://localhost:3000/api/employee/me', { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } })
    load()
  }

  return (
    <div className="container">
      <div className="card">
        <h2>My Profile</h2>
        {!editing ? (
          <table className="table">
            <tbody>
              <tr><th>Name</th><td>{e.name}</td></tr>
              <tr><th>Email</th><td>{e.email}</td></tr>
              <tr><th>Phone</th><td>{e.phone}</td></tr>
              <tr><th>Location</th><td>{e.location}</td></tr>
              <tr><th>Role</th><td>{e.role}</td></tr>
              <tr><th>Experience</th><td>{e.experience}</td></tr>
              <tr><th>Status</th><td>{e.status}</td></tr>
            </tbody>
          </table>
        ) : (
          <div className="grid-2">
            <div className="row"><span className="label">Name</span><input className="input" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} /></div>
            <div className="row"><span className="label">Email</span><input className="input" value={form.email} disabled /></div>
            <div className="row"><span className="label">Phone</span><input className="input" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} /></div>
            <div className="row"><span className="label">Location</span><input className="input" value={form.location} onChange={e=>setForm({...form,location:e.target.value})} /></div>
            <div className="row"><span className="label">Role</span><input className="input" value={form.role} onChange={e=>setForm({...form,role:e.target.value})} /></div>
            <div className="row"><span className="label">Experience</span><input className="input" value={form.experience} onChange={e=>setForm({...form,experience:e.target.value})} /></div>
            <div className="row" style={{ gridColumn: '1 / -1' }}><span className="label">Status</span><input className="input" value={form.status} onChange={e=>setForm({...form,status:e.target.value})} /></div>
          </div>
        )}
        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          {!editing ? (
            <>
              <button className="button" onClick={()=>setEditing(true)}>Edit</button>
              <button className="button" onClick={del}>Delete</button>
            </>
          ) : (
            <>
              <button className="button primary" onClick={save}>Save</button>
              <button className="button" onClick={()=>{ setEditing(false); setForm(e) }}>Cancel</button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default App
