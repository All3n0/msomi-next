'use client'
import { useEffect, useState, useCallback } from 'react'
import Navbar from '@/components/Navbar'
import { ToastContainer, toast } from '@/components/Toast'
import { api, type Notification } from '@/lib/api'
import { requireAuth } from '@/lib/auth'

export default function NotificationsPage() {
  const [notifs, setNotifs]   = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { requireAuth() }, [])

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const data = await api.notifications()
      setNotifs(data)
      // Mark all read
      await api.markAllRead()
    } catch { toast('Failed to load notifications', 'warning') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  async function remove(id: number) {
    try {
      await api.deleteNotif(id)
      setNotifs(prev => prev.filter(n => n.id !== id))
    } catch { toast('Failed to delete', 'warning') }
  }

  function fmtTime(iso: string) {
    return new Date(iso).toLocaleString('en-GB', { day:'numeric',month:'short',hour:'2-digit',minute:'2-digit' })
  }

  return (
    <>
      <div className="leaf-bg" />
      <ToastContainer />
      <Navbar />

      <div className="container">
        <div className="page-header">
          <h2><i className="fas fa-bell" style={{color:'var(--green-primary)',marginRight:10}} />Notifications</h2>
          <p>Alerts, reminders and announcements</p>
        </div>

        {loading && <div className="loading"><div className="spinner" /><span>Loading…</span></div>}

        {!loading && !notifs.length && (
          <div className="empty-state"><i className="fas fa-bell-slash" />No notifications yet</div>
        )}

        {!loading && [...notifs].reverse().map(n => (
          <div key={n.id} className={`notif-item${!n.is_read?' unread':''} type-${n.type}`}>
            <div className="notif-icon">
              <i className={`fas ${n.type==='announcement'?'fa-bullhorn':'fa-bell'}`} />
            </div>
            <div className="notif-body">
              <div className="notif-title">{n.text}</div>
              <div className="notif-sub">{fmtTime(n.created_at)}</div>
            </div>
            <button className="btn-sm btn-danger" style={{marginLeft:'auto'}} onClick={() => remove(n.id)}>
              <i className="fas fa-times" />
            </button>
          </div>
        ))}
      </div>
    </>
  )
}
