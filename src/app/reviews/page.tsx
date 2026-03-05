'use client'
import { useEffect, useState, useCallback } from 'react'
import Navbar from '@/components/Navbar'
import { ToastContainer, toast } from '@/components/Toast'
import { api, getUser, type ClassSlot, type Review, type ReviewSummary } from '@/lib/api'
import { requireAuth } from '@/lib/auth'

export default function ReviewsPage() {
  const [tab, setTab]             = useState<'rate'|'received'>('rate')
  const [classes, setClasses]     = useState<ClassSlot[]>([])
  const [reviews, setReviews]     = useState<Review[]>([])
  const [summary, setSummary]     = useState<ReviewSummary[]>([])
  const [loading, setLoading]     = useState(true)
  const [classId, setClassId]     = useState('')
  const [stars, setStars]         = useState(0)
  const [comment, setComment]     = useState('')
  const [toUserId, setToUserId]   = useState('')
  const [saving, setSaving]       = useState(false)
  const user = getUser()

  useEffect(() => { requireAuth() }, [])

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [cls, revs, sum] = await Promise.all([
        api.classes(),
        api.reviews(),
        api.reviewSummary(),
      ])
      setClasses(cls)
      setReviews(revs)
      setSummary(sum)
    } catch { toast('Failed to load', 'warning') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  async function submitReview() {
    if (!classId) { toast('Select a class', 'warning'); return }
    if (!stars)   { toast('Select a star rating', 'warning'); return }
    setSaving(true)
    try {
      const body: Parameters<typeof api.createReview>[0] = { class_id: Number(classId), rating: stars, comment }
      if (user?.role === 'teacher' && toUserId) body.to_user_id = Number(toUserId)
      await api.createReview(body)
      toast('Review submitted! ⭐')
      setStars(0); setComment(''); setClassId('')
      load()
    } catch (e: unknown) {
      toast(e instanceof Error ? e.message : 'Failed', 'warning')
    } finally { setSaving(false) }
  }

  const myReviews = user?.role === 'student'
    ? reviews.filter(r => r.to_lecturer_id !== undefined)
    : reviews.filter(r => r.to_user_id !== undefined)

  const subtitle = user?.role === 'student'
    ? 'Rate your teachers and see your own ratings'
    : user?.role === 'teacher'
    ? 'Rate student participation and view your feedback'
    : 'View aggregated class review reports'

  return (
    <>
      <div className="leaf-bg" />
      <ToastContainer />
      <Navbar />

      <div className="container">
        <div className="page-header">
          <h2><i className="fas fa-star" style={{color:'var(--green-primary)',marginRight:10}} />Reviews</h2>
          <p>{subtitle}</p>
        </div>

        <div className="tabs">
          <button className={`tab-btn${tab==='rate'?' active':''}`} onClick={() => setTab('rate')}>Rate a Class</button>
          <button className={`tab-btn${tab==='received'?' active':''}`} onClick={() => setTab('received')}>
            {user?.role === 'rep' ? 'Lecturer Summary' : 'My Ratings'}
          </button>
        </div>

        {loading && <div className="loading"><div className="spinner" /></div>}

        {/* ── Rate tab ── */}
        {!loading && tab === 'rate' && (
          user?.role === 'rep' ? (
            <div className="empty-state">
              <i className="fas fa-chart-bar" />
              See the Reports tab in your dashboard for review summaries.
            </div>
          ) : (
            <div className="card">
              <h3 style={{fontSize:'1rem',fontWeight:700,color:'var(--green-main)',marginBottom:18}}>Submit a Review</h3>
              <div className="form-group">
                <label>Select Class</label>
                <select value={classId} onChange={e => setClassId(e.target.value)}>
                  <option value="">Choose a class…</option>
                  {classes.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.course?.code} — {c.day} {c.start_time} ({c.lecturer?.name})
                    </option>
                  ))}
                </select>
              </div>
              {user?.role === 'teacher' && (
                <div className="form-group">
                  <label>Student to Rate</label>
                  <select value={toUserId} onChange={e => setToUserId(e.target.value)}>
                    <option value="">Select student…</option>
                    <option value="1">Amara Osei</option>
                    <option value="2">Kofi Mensah</option>
                  </select>
                </div>
              )}
              <div className="form-group">
                <label>Rating</label>
                <div className="stars-input">
                  {[1,2,3,4,5].map(i => (
                    <button key={i} className={`star-btn${stars>=i?' active':''}`} onClick={() => setStars(i)}>★</button>
                  ))}
                </div>
              </div>
              <div className="form-group">
                <label>Comment (optional)</label>
                <textarea value={comment} onChange={e => setComment(e.target.value)} placeholder="Share your thoughts…" />
              </div>
              <button className="btn-primary" onClick={submitReview} disabled={saving} style={{width:'auto',padding:'12px 28px'}}>
                <i className="fas fa-paper-plane" /> {saving ? 'Submitting…' : 'Submit Review'}
              </button>
            </div>
          )
        )}

        {/* ── Received / Summary tab ── */}
        {!loading && tab === 'received' && (
          user?.role === 'rep' ? (
            <>
              <div className="section-title">Lecturer Ratings Summary</div>
              {summary.length === 0 && <div className="empty-state"><i className="fas fa-star" />No reviews yet</div>}
              {summary.map(s => (
                <div className="card" key={s.lecturer_id} style={{marginBottom:12}}>
                  <div className="grade-bar-wrap">
                    <div className="grade-bar-label">
                      <span>{s.lecturer_name}</span>
                      <span>{s.avg_rating.toFixed(1)} / 5.0 ({s.count} reviews)</span>
                    </div>
                    <div className="grade-bar-track">
                      <div className="grade-bar-fill" style={{width:`${s.avg_rating/5*100}%`}} />
                    </div>
                  </div>
                </div>
              ))}
            </>
          ) : (
            <>
              {myReviews.length === 0 && <div className="empty-state"><i className="fas fa-star" />No reviews received yet</div>}
              {[...myReviews].reverse().map(r => {
                const cls = classes.find(c => c.id === r.class_id)
                const initials = r.from_name.split(' ').map(n=>n[0]).join('').slice(0,2)
                return (
                  <div className="review-card" key={r.id}>
                    <div className="review-header">
                      <div className="reviewer-avatar">{initials}</div>
                      <div style={{flex:1}}>
                        <div style={{fontWeight:600,fontSize:'.9rem'}}>{r.from_name}</div>
                        <div style={{fontSize:'.75rem',color:'var(--text-light)'}}>
                          {cls?.course?.code} · {new Date(r.created_at).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="review-stars">{'★'.repeat(r.rating)}{'☆'.repeat(5-r.rating)}</div>
                    </div>
                    {r.comment && <div className="review-comment">"{r.comment}"</div>}
                  </div>
                )
              })}
            </>
          )
        )}
      </div>
    </>
  )
}
