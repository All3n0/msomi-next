'use client'
import { useEffect, useState, useCallback } from 'react'
import { usePathname } from 'next/navigation'
import Navbar from '@/components/Navbar'
import { ToastContainer, toast } from '@/components/Toast'
import { api, getUser, type ClassSlot } from '@/lib/api'
import { requireAuth } from '@/lib/auth'
import ReviewModal from '@/components/ReviewModal'

const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday']

export default function TimetablePage() {
  const [classes, setClasses]     = useState<ClassSlot[]>([])
  const [day, setDay]             = useState('Monday')
  const [loading, setLoading]     = useState(true)
  const [reviewClass, setReviewClass] = useState<ClassSlot|null>(null)
  const pathname = usePathname()
  const user = getUser()

  useEffect(() => { requireAuth() }, [])

  const load = useCallback(async () => {
    setLoading(true)
    try { setClasses(await api.classes()) }
    catch { toast('Failed to load classes', 'warning') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  // Schedule notification demo
  useEffect(() => {
    if (!classes.length || !user) return
    const first = classes[0]
    setTimeout(() => {
      toast(`🔔 Reminder: ${first.course?.code} with ${first.lecturer?.name} at ${first.venue}`)
    }, 3000)
  }, [classes, user])

  async function markComplete(cls: ClassSlot) {
    toast(`Class ${cls.course?.code} marked complete. Reviews now open!`)
  }

  const filtered = classes
    .filter(c => c.day === day)
    .sort((a, b) => a.start_time.localeCompare(b.start_time))

  return (
    <>
      <div className="leaf-bg" />
      <ToastContainer />
      <Navbar />

      <div className="container">
        <div className="page-header">
          <h2><i className="fas fa-calendar-alt" style={{color:'var(--green-primary)',marginRight:10}} />Timetable</h2>
          <p>
            {user?.role === 'teacher'
              ? `Showing classes you teach · ${user.full_name}`
              : `Your personalised schedule · ${user?.group?.code ?? ''}`}
          </p>
        </div>

        <div className="day-tabs">
          {DAYS.map(d => (
            <button key={d} className={`day-tab${d===day?' active':''}`} onClick={() => setDay(d)}>{d}</button>
          ))}
        </div>

        {loading && <div className="loading"><div className="spinner" /><span>Loading…</span></div>}

        {!loading && !filtered.length && (
          <div className="empty-state">
            <i className="fas fa-calendar-check" />
            No classes on {day}
          </div>
        )}

        {!loading && filtered.map(c => (
          <div className="class-card" key={c.id}>
            <div className="class-time">
              <div className="time-start">{c.start_time}</div>
              <div className="time-end">{c.end_time}</div>
            </div>
            <div className="class-info">
              <div className="course-code">{c.course?.code}</div>
              <div className="course-name">{c.course?.name ?? 'Unknown Course'}</div>
              <div className="class-meta">
                <span><i className="fas fa-user-tie" /> {c.lecturer?.name ?? 'TBA'}</span>
                <span><i className="fas fa-map-marker-alt" /> {c.venue}</span>
                <span><i className="fas fa-users" /> {c.group?.code}</span>
              </div>
            </div>
            <div className="class-actions">
              {user?.role === 'student' && (
                <button className="btn-sm btn-green" onClick={() => setReviewClass(c)}>
                  <i className="fas fa-star" /> Rate
                </button>
              )}
              {(user?.role === 'rep' || user?.role === 'teacher') && (
                <button className="btn-sm btn-outline" onClick={() => markComplete(c)}>
                  <i className="fas fa-check" /> Complete
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {reviewClass && (
        <ReviewModal
          cls={reviewClass}
          onClose={() => setReviewClass(null)}
          onSubmit={() => { toast('Review submitted! ⭐'); setReviewClass(null) }}
        />
      )}
    </>
  )
}
