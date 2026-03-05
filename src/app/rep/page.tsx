'use client'
import { useEffect, useState, useCallback } from 'react'
import Navbar from '@/components/Navbar'
import { ToastContainer, toast } from '@/components/Toast'
import { api, type ClassSlot, type Course, type Lecturer, type Announcement, type Resource, type ReviewSummary } from '@/lib/api'
import { requireAuth } from '@/lib/auth'

const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday']
const ANN_TAGS: Record<string,string> = { holiday:'tag-holiday', cancel:'tag-cancel', deadline:'tag-deadline', general:'tag-general' }
const ANN_LABELS: Record<string,string> = { holiday:'Holiday', cancel:'Cancellation', deadline:'Deadline', general:'General' }

export default function RepPage() {
  const [tab, setTab]         = useState('schedule')
  const [classes, setClasses] = useState<ClassSlot[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [lecs, setLecs]       = useState<Lecturer[]>([])
  const [anns, setAnns]       = useState<Announcement[]>([])
  const [ress, setRess]       = useState<Resource[]>([])
  const [summary, setSummary] = useState<ReviewSummary[]>([])
  const [loading, setLoading] = useState(true)

  // Class form state
  const [editId, setEditId]     = useState<number|null>(null)
  const [fCourse, setFCourse]   = useState('')
  const [fLec, setFLec]         = useState('')
  const [fDay, setFDay]         = useState('Monday')
  const [fVenue, setFVenue]     = useState('')
  const [fStart, setFStart]     = useState('')
  const [fEnd, setFEnd]         = useState('')

  // Announcement form
  const [annTitle, setAnnTitle] = useState('')
  const [annType, setAnnType]   = useState('general')
  const [annBody, setAnnBody]   = useState('')

  // Resource form
  const [resTitle, setResTitle] = useState('')
  const [resCourse, setResCourse] = useState('')
  const [resLink, setResLink]   = useState('')

  useEffect(() => { requireAuth(['rep']) }, [])

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [cls, crs, ls, as_, rs, sm] = await Promise.all([
        api.classes(), api.courses(), api.lecturers(),
        api.announcements(), api.resources(), api.reviewSummary(),
      ])
      setClasses(cls); setCourses(crs); setLecs(ls)
      setAnns(as_); setRess(rs); setSummary(sm)
    } catch { toast('Failed to load dashboard', 'warning') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  function clearForm() {
    setEditId(null); setFCourse(''); setFLec(''); setFDay('Monday'); setFVenue(''); setFStart(''); setFEnd('')
  }

  function editClass(c: ClassSlot) {
    setEditId(c.id)
    setFCourse(String(c.course_id)); setFLec(String(c.lecturer_id))
    setFDay(c.day); setFVenue(c.venue); setFStart(c.start_time); setFEnd(c.end_time)
    setTab('schedule')
    window.scrollTo(0, 200)
  }

  async function saveClass() {
    if (!fCourse||!fLec||!fVenue||!fStart||!fEnd) { toast('Fill all fields', 'warning'); return }
    try {
      const body = { course_id:Number(fCourse), lecturer_id:Number(fLec), day:fDay, venue:fVenue, start_time:fStart, end_time:fEnd }
      if (editId) { await api.updateClass(editId, body); toast('Class updated!') }
      else        { await api.createClass(body);          toast('Class added!') }
      clearForm(); load()
    } catch (e: unknown) { toast(e instanceof Error ? e.message : 'Error', 'warning') }
  }

  async function deleteClass(id: number) {
    if (!confirm('Delete this class?')) return
    try { await api.deleteClass(id); toast('Class deleted', 'warning'); load() }
    catch (e: unknown) { toast(e instanceof Error ? e.message : 'Error', 'warning') }
  }

  async function postAnn() {
    if (!annTitle||!annBody) { toast('Fill title and message', 'warning'); return }
    try {
      await api.createAnnouncement({ title:annTitle, body:annBody, type:annType })
      toast('Announcement posted!')
      setAnnTitle(''); setAnnBody(''); load()
    } catch (e: unknown) { toast(e instanceof Error ? e.message : 'Error', 'warning') }
  }

  async function deleteAnn(id: number) {
    try { await api.deleteAnnouncement(id); toast('Removed', 'warning'); load() }
    catch (e: unknown) { toast(e instanceof Error ? e.message : 'Error', 'warning') }
  }

  async function addRes() {
    if (!resTitle||!resCourse||!resLink) { toast('Fill all resource fields', 'warning'); return }
    try {
      await api.createResource({ title:resTitle, course_id:Number(resCourse), link:resLink })
      toast('Resource added!')
      setResTitle(''); setResCourse(''); setResLink(''); load()
    } catch (e: unknown) { toast(e instanceof Error ? e.message : 'Error', 'warning') }
  }

  async function deleteRes(id: number) {
    try { await api.deleteResource(id); load() }
    catch (e: unknown) { toast(e instanceof Error ? e.message : 'Error', 'warning') }
  }

  // Stats
  const avgRating = summary.length
    ? (summary.reduce((a,s)=>a+s.avg_rating,0)/summary.length).toFixed(1)
    : '—'

  const classByDay = DAYS.reduce((acc,d) => ({...acc, [d]: classes.filter(c=>c.day===d).length}), {} as Record<string,number>)
  const maxPerDay = Math.max(...Object.values(classByDay), 1)

  // Engagement analytics
  const totalReviewCount = summary.reduce((a,s)=>a+s.count,0)
  const score = totalReviewCount*5 + ress.length*10 + anns.length*2
  const engLevel = score>100?'High':score>50?'Moderate':'Low'

  return (
    <>
      <div className="leaf-bg" />
      <ToastContainer />
      <Navbar />

      <div className="container">
        <div className="page-header">
          <h2><i className="fas fa-tachometer-alt" style={{color:'var(--green-primary)',marginRight:10}} />Class Rep Dashboard</h2>
          <p>Manage your group&apos;s schedule and resources</p>
        </div>

        {/* Quote banner */}
        <div className="quote-banner">
          <span className="quote-leaf">🌿</span>
          <p className="quote-text">
            When <span className="hl">transparency</span> flows between teachers and students, classrooms
            transform from places of instruction into communities of shared purpose — where every voice is heard,
            every effort is seen, and <span className="hl">engagement</span> becomes the natural language of learning.
          </p>
          <div className="quote-attr">
            <div className="quote-line" />
            <span className="quote-author">Msomi App — Class Rep Dashboard</span>
            <span className="quote-pill"><i className="fas fa-leaf" /> Empowering Education</span>
          </div>
        </div>

        {/* Stats */}
        {!loading && (
          <div className="stats-grid">
            <div className="stat-card"><div className="stat-num">{classes.length}</div><div className="stat-label">Classes Scheduled</div></div>
            <div className="stat-card"><div className="stat-num">{anns.length}</div><div className="stat-label">Announcements</div></div>
            <div className="stat-card"><div className="stat-num">{ress.length}</div><div className="stat-label">Resources</div></div>
            <div className="stat-card"><div className="stat-num">{avgRating}</div><div className="stat-label">Avg Lecturer Rating</div></div>
          </div>
        )}

        {/* Tabs */}
        <div className="tabs">
          {[
            { key:'schedule',      icon:'fa-plus-circle', label:'Schedule' },
            { key:'announcements', icon:'fa-bullhorn',     label:'Announcements' },
            { key:'resources',     icon:'fa-link',         label:'Resources' },
            { key:'reports',       icon:'fa-chart-bar',    label:'Reports' },
            { key:'analytics',     icon:'fa-chart-line',   label:'Analytics' },
          ].map(t => (
            <button key={t.key} className={`tab-btn${tab===t.key?' active':''}`} onClick={() => setTab(t.key)}>
              <i className={`fas ${t.icon}`} /> {t.label}
            </button>
          ))}
        </div>

        {loading && <div className="loading"><div className="spinner" /><span>Loading…</span></div>}

        {/* ── Schedule tab ── */}
        {!loading && tab==='schedule' && (
          <>
            <div className="card" style={{marginBottom:20}}>
              <h3 style={{fontSize:'1rem',fontWeight:700,color:'var(--green-main)',marginBottom:18}}>
                <i className="fas fa-plus" /> {editId ? 'Edit Class' : 'Add Class'}
              </h3>
              <div className="form-row">
                <div className="form-group">
                  <label>Course</label>
                  <select value={fCourse} onChange={e=>setFCourse(e.target.value)}>
                    <option value="">Select course…</option>
                    {courses.map(c=><option key={c.id} value={c.id}>{c.code} – {c.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Lecturer</label>
                  <select value={fLec} onChange={e=>setFLec(e.target.value)}>
                    <option value="">Select lecturer…</option>
                    {lecs.map(l=><option key={l.id} value={l.id}>{l.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Day</label>
                  <select value={fDay} onChange={e=>setFDay(e.target.value)}>
                    {DAYS.map(d=><option key={d}>{d}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Venue</label>
                  <input value={fVenue} onChange={e=>setFVenue(e.target.value)} placeholder="e.g. Room 204B" />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Start Time</label>
                  <input type="time" value={fStart} onChange={e=>setFStart(e.target.value)} />
                </div>
                <div className="form-group">
                  <label>End Time</label>
                  <input type="time" value={fEnd} onChange={e=>setFEnd(e.target.value)} />
                </div>
              </div>
              <button className="btn-primary" onClick={saveClass} style={{width:'auto',padding:'12px 32px'}}>
                <i className="fas fa-save" /> Save Class
              </button>
              {editId && (
                <button className="btn-sm btn-outline" style={{marginLeft:10}} onClick={clearForm}>Clear</button>
              )}
            </div>

            <div className="section-title">Scheduled Classes</div>
            {classes.length===0 && <div className="empty-state">No classes added yet</div>}
            {[...classes].sort((a,b)=>DAYS.indexOf(a.day)-DAYS.indexOf(b.day)).map(c=>(
              <div className="class-card" key={c.id}>
                <div className="class-time">
                  <div className="time-start">{c.start_time}</div>
                  <div className="time-end">{c.end_time}</div>
                </div>
                <div className="class-info">
                  <div className="course-code">{c.course?.code}</div>
                  <div className="course-name">{c.course?.name}</div>
                  <div className="class-meta">
                    <span><i className="fas fa-user-tie" /> {c.lecturer?.name ?? 'TBA'}</span>
                    <span><i className="fas fa-map-marker-alt" /> {c.venue}</span>
                    <span><i className="fas fa-calendar" /> {c.day}</span>
                  </div>
                </div>
                <div className="class-actions" style={{zIndex:1}}>
                  <button className="btn-sm btn-outline" onClick={()=>editClass(c)}><i className="fas fa-edit" /> Edit</button>
                  <button className="btn-sm btn-danger" onClick={()=>deleteClass(c.id)}><i className="fas fa-trash" /> Delete</button>
                </div>
              </div>
            ))}
          </>
        )}

        {/* ── Announcements tab ── */}
        {!loading && tab==='announcements' && (
          <>
            <div className="card" style={{marginBottom:20}}>
              <h3 style={{fontSize:'1rem',fontWeight:700,color:'var(--green-main)',marginBottom:18}}>
                <i className="fas fa-bullhorn" /> Post Announcement
              </h3>
              <div className="form-row">
                <div className="form-group">
                  <label>Title</label>
                  <input value={annTitle} onChange={e=>setAnnTitle(e.target.value)} placeholder="Announcement title" />
                </div>
                <div className="form-group">
                  <label>Type</label>
                  <select value={annType} onChange={e=>setAnnType(e.target.value)}>
                    <option value="general">General</option>
                    <option value="holiday">Holiday / Time-off</option>
                    <option value="cancel">Class Cancellation</option>
                    <option value="deadline">Assignment Deadline</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Message</label>
                <textarea value={annBody} onChange={e=>setAnnBody(e.target.value)} placeholder="Enter announcement details…" />
              </div>
              <button className="btn-primary" onClick={postAnn} style={{width:'auto',padding:'12px 28px'}}>
                <i className="fas fa-paper-plane" /> Post
              </button>
            </div>

            <div className="section-title">Posted Announcements</div>
            {anns.length===0 && <div className="empty-state">No announcements yet</div>}
            {[...anns].reverse().map(a=>(
              <div className="review-card" key={a.id}>
                <div className="review-header">
                  <div style={{flex:1}}>
                    <div style={{fontWeight:700,fontSize:'.92rem'}}>
                      {a.title} <span className={`ann-tag ${ANN_TAGS[a.type]??'tag-general'}`}>{ANN_LABELS[a.type]??a.type}</span>
                    </div>
                    <div style={{fontSize:'.78rem',color:'var(--text-light)'}}>{a.author} · {new Date(a.created_at).toLocaleDateString()}</div>
                  </div>
                  <button className="btn-sm btn-danger" onClick={()=>deleteAnn(a.id)}><i className="fas fa-trash" /></button>
                </div>
                <p style={{fontSize:'.85rem',color:'var(--text-mid)',marginTop:8}}>{a.body}</p>
              </div>
            ))}
          </>
        )}

        {/* ── Resources tab ── */}
        {!loading && tab==='resources' && (
          <>
            <div className="card" style={{marginBottom:20}}>
              <h3 style={{fontSize:'1rem',fontWeight:700,color:'var(--green-main)',marginBottom:18}}>
                <i className="fas fa-link" /> Add Resource
              </h3>
              <div className="form-row">
                <div className="form-group">
                  <label>Title</label>
                  <input value={resTitle} onChange={e=>setResTitle(e.target.value)} placeholder="e.g. Week 3 Notes" />
                </div>
                <div className="form-group">
                  <label>Course</label>
                  <select value={resCourse} onChange={e=>setResCourse(e.target.value)}>
                    <option value="">Select…</option>
                    {courses.map(c=><option key={c.id} value={c.id}>{c.code}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Link (Google Drive / URL)</label>
                <input type="url" value={resLink} onChange={e=>setResLink(e.target.value)} placeholder="https://drive.google.com/…" />
              </div>
              <button className="btn-primary" onClick={addRes} style={{width:'auto',padding:'12px 28px'}}>
                <i className="fas fa-plus" /> Add Resource
              </button>
            </div>

            <div className="section-title">Resources</div>
            {ress.length===0 && <div className="empty-state">No resources yet</div>}
            {[...ress].reverse().map(r=>(
              <div className="resource-item" key={r.id}>
                <div className="resource-icon"><i className="fas fa-file-alt" /></div>
                <div className="resource-info">
                  <div className="r-title">{r.title}</div>
                  <div className="r-sub">{r.course?.code} · Added by {r.added_by_name} · {new Date(r.created_at).toLocaleDateString()}</div>
                  <a href={r.link} target="_blank" rel="noreferrer"><i className="fas fa-external-link-alt" /> Open Link</a>
                </div>
                <button className="btn-sm btn-danger" onClick={()=>deleteRes(r.id)}><i className="fas fa-trash" /></button>
              </div>
            ))}
          </>
        )}

        {/* ── Reports tab ── */}
        {!loading && tab==='reports' && (
          <>
            <div className="section-title">Lecturer Performance</div>
            {summary.map(s=>(
              <div className="card" key={s.lecturer_id} style={{marginBottom:12}}>
                <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:8}}>
                  <span style={{fontWeight:600}}>{s.lecturer_name}</span>
                  <span style={{fontSize:'.82rem',color:'var(--text-light)'}}>{s.count} review{s.count!==1?'s':''}</span>
                </div>
                <div className="grade-bar-wrap">
                  <div className="grade-bar-label"><span>Average Rating</span><span>{s.avg_rating.toFixed(1)} / 5.0</span></div>
                  <div className="grade-bar-track"><div className="grade-bar-fill" style={{width:`${s.avg_rating/5*100}%`}} /></div>
                </div>
              </div>
            ))}
            {summary.length===0 && <div className="empty-state"><i className="fas fa-chart-bar" />No reviews yet</div>}

            <div className="section-title" style={{marginTop:24}}>Classes Per Day</div>
            <div className="card">
              {DAYS.map(d=>(
                <div className="grade-bar-wrap" key={d}>
                  <div className="grade-bar-label">
                    <span>{d}</span>
                    <span>{classByDay[d]} class{classByDay[d]!==1?'es':''}</span>
                  </div>
                  <div className="grade-bar-track">
                    <div className="grade-bar-fill" style={{width:`${classByDay[d]/maxPerDay*100}%`}} />
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* ── Analytics tab ── */}
        {!loading && tab==='analytics' && (
          <>
            <div className="section-title">Engagement Insights</div>
            <div className="stats-grid">
              <div className="stat-card"><div className="stat-num">{avgRating}</div><div className="stat-label">Avg Lecturer Rating</div></div>
              <div className="stat-card">
                <div className="stat-num" style={{fontSize:'1.3rem'}}>
                  {summary.sort((a,b)=>b.count-a.count)[0]?.lecturer_name.split(' ').pop() ?? 'N/A'}
                </div>
                <div className="stat-label">Most Reviewed Lecturer</div>
              </div>
              <div className="stat-card"><div className="stat-num">{score}</div><div className="stat-label">Engagement Score</div></div>
            </div>
            <div className="card">
              <h3 style={{fontSize:'1rem',color:'var(--green-main)',marginBottom:12}}>Analysis Summary</h3>
              <p style={{fontSize:'.85rem',lineHeight:1.6,color:'var(--text-mid)'}}>
                Based on current activity, your group has a <strong>{engLevel}</strong> engagement level.
                There are <strong>{totalReviewCount}</strong> total review submissions across all lecturers.
                Maintain engagement by sharing more resources and providing consistent class reviews.
              </p>
            </div>
          </>
        )}
      </div>
    </>
  )
}
