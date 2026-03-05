'use client'
import { useState } from 'react'
import { api, type ClassSlot } from '@/lib/api'
import { toast } from '@/components/Toast'

interface Props { cls: ClassSlot; onClose: () => void; onSubmit: () => void }

export default function ReviewModal({ cls, onClose, onSubmit }: Props) {
  const [stars, setStars]     = useState(0)
  const [comment, setComment] = useState('')
  const [saving, setSaving]   = useState(false)

  async function submit() {
    if (!stars) { toast('Select a rating!', 'warning'); return }
    setSaving(true)
    try {
      await api.createReview({ class_id: cls.id, rating: stars, comment })
      onSubmit()
    } catch (e: unknown) {
      toast(e instanceof Error ? e.message : 'Failed to submit', 'warning')
    } finally { setSaving(false) }
  }

  return (
    <div className="modal-overlay open">
      <div className="modal">
        <button className="modal-close" onClick={onClose}><i className="fas fa-times" /></button>
        <h3>Rate: {cls.course?.code}</h3>
        <p style={{fontSize:'.85rem',color:'var(--text-light)',marginBottom:16}}>
          {cls.lecturer?.name} · {cls.venue}
        </p>

        <div className="form-group">
          <label>Your Rating</label>
          <div className="stars-input">
            {[1,2,3,4,5].map(i => (
              <button key={i} className={`star-btn${stars>=i?' active':''}`} onClick={() => setStars(i)}>★</button>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label>Comment (optional)</label>
          <textarea value={comment} onChange={e => setComment(e.target.value)} placeholder="Optional feedback…" />
        </div>

        <button className="btn-primary" onClick={submit} disabled={saving} style={{marginTop:4}}>
          {saving ? 'Submitting…' : 'Submit Review'}
        </button>
      </div>
    </div>
  )
}
