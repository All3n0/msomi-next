'use client'
import { useState } from 'react'
import { api, setToken, setUser } from '@/lib/api'
import { ToastContainer, toast } from '@/components/Toast'

const HINTS: Record<string, string> = {
  student: 'student1 / stu123  or  student2 / stu456',
  teacher: 'teacher1 / teach1  or  teacher2 / teach2',
  rep:     'rep1 / rep123',
}

export default function LoginPage() {
  const [role, setRole]   = useState('')
  const [user, setUsr]    = useState('')
  const [pass, setPass]   = useState('')
  const [loading, setLoading] = useState(false)

  async function doLogin() {
    if (!role)        { toast('Please select a role.', 'warning'); return }
    if (!user||!pass) { toast('Enter username and password.', 'warning'); return }
    setLoading(true)
    try {
      const data = await api.login(user.trim(), pass.trim(), role)
      setToken(data.access_token)
      setUser(data.user)
      toast(`Welcome back, ${data.user.full_name}! 🌿`)
      setTimeout(() => {
        const dest: Record<string, string> = { student: '/timetable', teacher: '/timetable', rep: '/rep' }
        window.location.href = dest[data.user.role] ?? '/timetable'
      }, 600)
    } catch (e: unknown) {
      toast(e instanceof Error ? e.message : 'Login failed', 'warning')
    } finally { setLoading(false) }
  }

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', padding:'20px', position:'relative', zIndex:1 }}>
      <div className="leaf-bg" />
      <ToastContainer />

      <div className="login-wrap">
        <div className="login-hero">
          <div className="login-logo">🌿</div>
          <h1>Msomi App</h1>
          <p>Smart class management for modern schools</p>
        </div>

        <div className="login-card">
          {/* Role selector */}
          <div className="role-selector">
            <h3>Select Your Role</h3>
            <div className="role-btns">
              {(['student','teacher','rep'] as const).map(r => (
                <div key={r} className={`role-btn${role===r?' selected':''}`} onClick={() => setRole(r)}>
                  <i className={`fas ${r==='student'?'fa-user-graduate':r==='teacher'?'fa-chalkboard-teacher':'fa-user-tie'}`} />
                  <span>{r.charAt(0).toUpperCase()+r.slice(1)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Form — always shown, hint appears when role selected */}
          <div>
            <div className="form-group">
              <label>Username</label>
              <input
                type="text" value={user} onChange={e => setUsr(e.target.value)}
                placeholder="Enter username"
                onKeyDown={e => e.key === 'Enter' && doLogin()}
              />
              {role && <div className="hint-text">Demo: {HINTS[role]}</div>}
            </div>
            <div className="form-group">
              <label>Password</label>
              <input
                type="password" value={pass} onChange={e => setPass(e.target.value)}
                placeholder="Enter password"
                onKeyDown={e => e.key === 'Enter' && doLogin()}
              />
            </div>
            <button className="btn-primary" onClick={doLogin} disabled={loading}>
              {loading ? 'Signing in…' : <>Sign In <i className="fas fa-arrow-right" /></>}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
