import React, { useState, useEffect, useRef } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Calendar, Bell, Moon, Sun, Menu, Zap, User, Settings, LogOut, ChevronDown } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import { useNotifications } from '../../context/NotificationContext'
import Avatar from '../common/Avatar'

export default function TopHeader({ onMobileMenuToggle }) {
  const { user, logout } = useAuth()
  const { isDark, toggleTheme } = useTheme()
  const { unreadCount } = useNotifications()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchQuery, setSearchQuery] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)

  const xp = user?.xp || 0
  const level = Math.floor(xp / 500) + 1
  const xpInLevel = xp % 500
  const xpProgress = (xpInLevel / 500) * 100

  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  const handleLogout = () => {
    setMenuOpen(false)
    logout()
    navigate('/')
  }

  return (
    <header className="h-16 bg-white dark:bg-[#181D35] border-b border-gray-100 dark:border-white/5 flex-shrink-0">
      <div className="h-full max-w-6xl mx-auto w-full px-4 sm:px-5 lg:px-6 flex items-center justify-between gap-3">
        {/* Left: Mobile menu + search */}
        <div className="flex items-center gap-2.5 flex-1 min-w-0">
          <button
            type="button"
            onClick={onMobileMenuToggle}
            aria-label="Open navigation menu"
            className="md:hidden w-9 h-9 flex items-center justify-center rounded-xl text-brand-muted hover:text-brand-primary hover:bg-brand-primary/5 flex-shrink-0 transition-colors"
          >
            <Menu size={19} />
          </button>

          <div className="relative flex-1 max-w-[220px] sm:max-w-xs md:max-w-sm">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-muted pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && searchQuery.trim()) {
                  navigate(`/dashboard/discover?q=${encodeURIComponent(searchQuery.trim())}`)
                }
              }}
              placeholder="Search skills, people..."
              className="w-full h-9 pl-9 pr-3 rounded-xl bg-brand-light dark:bg-white/5 border border-gray-200 dark:border-white/10 text-xs sm:text-sm text-brand-text dark:text-white placeholder-brand-muted focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary transition-all"
            />
          </div>
        </div>

        {/* Right: XP, Calendar, Notifications, Theme */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
          <div className="hidden sm:flex items-center gap-2 h-9 bg-brand-primary/5 border border-brand-primary/15 rounded-xl px-3">
            <Zap size={13} className="text-brand-primary flex-shrink-0" />
            <span className="text-xs font-bold text-brand-primary">Lv.{level}</span>
            <div className="hidden md:block w-16 h-1.5 bg-brand-primary/20 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-brand-primary to-brand-accent rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${xpProgress}%` }}
                transition={{ duration: 0.8 }}
              />
            </div>
            <span className="text-xs text-brand-muted font-medium">{xp} XP</span>
          </div>

          <button
            type="button"
            onClick={() => navigate('/dashboard/calendar')}
            aria-label="Calendar"
            title="Calendar"
            className={`w-9 h-9 flex items-center justify-center rounded-xl transition-all ${
              location.pathname.startsWith('/dashboard/calendar')
                ? 'text-brand-primary bg-brand-primary/10'
                : 'text-brand-muted hover:text-brand-primary hover:bg-brand-primary/5'
            }`}
          >
            <Calendar size={18} />
          </button>

          <button
            type="button"
            onClick={() => navigate('/dashboard/notifications')}
            aria-label="Notifications"
            title="Notifications"
            className={`relative w-9 h-9 flex items-center justify-center rounded-xl transition-all ${
              location.pathname.startsWith('/dashboard/notifications')
                ? 'text-brand-primary bg-brand-primary/10'
                : 'text-brand-muted hover:text-brand-primary hover:bg-brand-primary/5'
            }`}
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute top-1 right-1 min-w-[15px] h-[15px] px-0.5 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center"
              >
                {unreadCount > 9 ? '9+' : unreadCount}
              </motion.span>
            )}
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="w-9 h-9 flex items-center justify-center rounded-xl text-brand-muted hover:text-brand-primary hover:bg-brand-primary/5 transition-all"
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <div className="h-5 w-px bg-gray-200 dark:bg-white/10 mx-1 hidden sm:block" />

          {/* User Profile Dropdown */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen(p => !p)}
              aria-expanded={menuOpen}
              aria-label="Account menu"
              className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-xl hover:bg-brand-primary/5 transition-colors"
            >
              <Avatar user={user} size="sm" />
              <span className="hidden sm:inline text-sm font-semibold text-brand-text dark:text-white max-w-[120px] truncate">
                {user?.fullName || 'Profile'}
              </span>
              <ChevronDown
                size={14}
                className={`text-brand-muted transition-transform duration-200 ${menuOpen ? 'rotate-180' : ''}`}
              />
            </button>

            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.97 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 mt-2 w-56 bg-white dark:bg-[#181D35] rounded-2xl shadow-xl border border-gray-100 dark:border-white/10 overflow-hidden z-50"
                >
                  <div className="px-4 py-3 border-b border-gray-100 dark:border-white/10">
                    <p className="text-sm font-bold text-brand-text dark:text-white truncate">
                      {user?.fullName || 'User'}
                    </p>
                    <p className="text-xs text-brand-muted truncate mt-0.5">
                      {user?.email || ''}
                    </p>
                  </div>

                  <div className="py-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false)
                        navigate('/dashboard/profile')
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-brand-text dark:text-gray-200 hover:bg-brand-primary/5 hover:text-brand-primary transition-colors text-left"
                    >
                      <User size={15} className="text-brand-muted" />
                      <span>My Profile</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false)
                        navigate('/dashboard/settings')
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-brand-text dark:text-gray-200 hover:bg-brand-primary/5 hover:text-brand-primary transition-colors text-left"
                    >
                      <Settings size={15} className="text-brand-muted" />
                      <span>Settings</span>
                    </button>
                  </div>

                  <div className="border-t border-gray-100 dark:border-white/10 py-1.5">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors text-left"
                    >
                      <LogOut size={15} />
                      <span>Logout</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </header>
  )
}
