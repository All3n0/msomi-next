'use client'
import { useEffect } from 'react'
import { getToken, getUser } from '@/lib/api'

export default function Home() {
  useEffect(() => {
    const token = getToken()
    const user  = getUser()
    if (!token || !user) { window.location.href = '/auth/login'; return }
    const dest: Record<string, string> = { student: '/timetable', teacher: '/timetable', rep: '/rep' }
    window.location.href = dest[user.role] ?? '/timetable'
  }, [])
  return <div className="loading"><div className="spinner" /><span>Loading…</span></div>
}
