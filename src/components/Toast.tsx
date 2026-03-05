'use client'
// Usage: import { toast } from '@/components/Toast'
// Call: toast('Hello!') or toast('Oops', 'warning')

let _mount: ((msg: string, type?: string) => void) | null = null

export function toast(msg: string, type = '') {
  if (_mount) _mount(msg, type)
}

import { useState, useEffect, useCallback } from 'react'

interface ToastItem { id: number; msg: string; type: string }

export function ToastContainer() {
  const [items, setItems] = useState<ToastItem[]>([])

  const show = useCallback((msg: string, type = '') => {
    const id = Date.now()
    setItems(prev => [...prev, { id, msg, type }])
    setTimeout(() => setItems(prev => prev.filter(i => i.id !== id)), 4500)
  }, [])

  useEffect(() => { _mount = show; return () => { _mount = null } }, [show])

  const icon = (type: string) =>
    type === 'warning' ? 'fa-exclamation-triangle' : type === 'info' ? 'fa-info-circle' : 'fa-bell'

  return (
    <div id="toast-container">
      {items.map(i => (
        <div key={i.id} className={`toast${i.type ? ' ' + i.type : ''}`}>
          <i className={`fas ${icon(i.type)}`} />
          <span>{i.msg}</span>
        </div>
      ))}
    </div>
  )
}
