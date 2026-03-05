'use client'
import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { getUser, clearSession } from '@/lib/api'

const NAV = [
  { href: '/timetable',     icon: 'fa-calendar-alt', label: 'Timetable',     roles: ['student','teacher','rep'] },
  { href: '/notifications', icon: 'fa-bell',          label: 'Notifications', roles: ['student','teacher','rep'] },
  { href: '/reviews',       icon: 'fa-star',           label: 'Reviews',       roles: ['student','teacher','rep'] },
  { href: '/rep',           icon: 'fa-tachometer-alt', label: 'Dashboard',     roles: ['rep'] },
  { href: '/settings',      icon: 'fa-cog',            label: 'Settings',      roles: ['student','teacher','rep'] },
]

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const pathname = usePathname()
  const user = getUser()
  if (!user) return null

  const links = NAV.filter(n => n.roles.includes(user.role))
  const roleCap = user.role.charAt(0).toUpperCase() + user.role.slice(1)

  function doLogout() {
    clearSession()
    window.location.href = '/auth/login'
  }

  return (
    <>
      <nav className="navbar">
        <Link href="/" className="brand">🌿 Msomi</Link>

        <div className="nav-links">
          {links.map(n => (
            <Link key={n.href} href={n.href} className={pathname.startsWith(n.href) ? 'active' : ''}>
              <i className={`fas ${n.icon}`} />{n.label}
            </Link>
          ))}
        </div>

        <div className="nav-right">
          <span className="user-badge">{user.full_name} · {roleCap}</span>
          <button className="logout-btn" onClick={doLogout}>
            <i className="fas fa-sign-out-alt" /> Logout
          </button>
          <button className="hamburger" onClick={() => setMobileOpen(true)}>
            <span /><span /><span />
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      <div className={`mobile-menu${mobileOpen ? ' open' : ''}`}>
        <button className="close-mobile" onClick={() => setMobileOpen(false)}>
          <i className="fas fa-times" />
        </button>
        {links.map(n => (
          <Link key={n.href} href={n.href} onClick={() => setMobileOpen(false)}>
            <i className={`fas ${n.icon}`} />{n.label}
          </Link>
        ))}
        <Link href="/auth/login" onClick={doLogout} style={{ background: 'rgba(255,255,255,.08)' }}>
          <i className="fas fa-sign-out-alt" />Logout
        </Link>
      </div>
    </>
  )
}
