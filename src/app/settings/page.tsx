'use client'
import { useEffect, useState, useCallback } from 'react'
import Navbar from '@/components/Navbar'
import { ToastContainer, toast } from '@/components/Toast'
import { api, type Settings } from '@/lib/api'
import { requireAuth } from '@/lib/auth'

export default function SettingsPage() {
  const [s, setS]         = useState<Settings>({ leadTime:30, toast:true, sound:false })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving]   = useState(false)

  useEffect(() => { requireAuth() }, [])

  const load = useCallback(async () => {
    try { setS(await api.getSettings()) }
    catch { /* use defaults */ }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  async function save() {
    setSaving(true)
    try { await api.saveSettings(s); toast('Settings saved!') }
    catch { toast('Failed to save', 'warning') }
    finally { setSaving(false) }
  }

  return (
    <>
      <div className="leaf-bg" />
      <ToastContainer />
      <Navbar />

      <div className="container">
        <div className="page-header">
          <h2><i className="fas fa-cog" style={{color:'var(--green-primary)',marginRight:10}} />Settings</h2>
          <p>Customise your Msomi experience</p>
        </div>

        {loading ? <div className="loading"><div className="spinner" /></div> : (
          <>
            <div className="card">
              <div className="settings-row">
                <div className="settings-label">
                  <h4>Notification Lead Time</h4>
                  <p>Alert me this many minutes before class</p>
                </div>
                <input type="number" min={5} max={120} value={s.leadTime}
                  onChange={e => setS({...s, leadTime:Number(e.target.value)})} />
              </div>

              <div className="settings-row">
                <div className="settings-label">
                  <h4>Show Toast Notifications</h4>
                  <p>Pop-up alerts for class reminders</p>
                </div>
                <div className={`toggle${s.toast?' on':''}`} onClick={() => setS({...s, toast:!s.toast})} />
              </div>

              <div className="settings-row">
                <div className="settings-label">
                  <h4>Sound Alerts</h4>
                  <p>Play a chime before class starts</p>
                </div>
                <div className={`toggle${s.sound?' on':''}`} onClick={() => setS({...s, sound:!s.sound})} />
              </div>

              <div className="settings-row">
                <div className="settings-label">
                  <h4>Dark Mode</h4>
                  <p>Coming soon</p>
                </div>
                <div className="toggle" style={{opacity:.4,pointerEvents:'none'}} />
              </div>
            </div>

            <div style={{marginTop:16}}>
              <button className="btn-primary" onClick={save} disabled={saving} style={{width:'auto',padding:'12px 32px'}}>
                {saving ? 'Saving…' : 'Save Settings'}
              </button>
            </div>
          </>
        )}
      </div>
    </>
  )
}
