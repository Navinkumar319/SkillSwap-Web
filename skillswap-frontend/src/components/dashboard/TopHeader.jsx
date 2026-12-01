import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Search, Bell, Moon, Sun, Menu, Zap } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import { useNotifications } from '../../context/NotificationContext'
import Avatar from '../common/Avatar'

export default function TopHeader({ onMobileMenuToggle }) {
  const { user } = useAuth()
  const { isDark, toggleTheme } = useTheme()
  const { unreadCount } = useNotifications()
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [showSearch, setShowSearch] = useState(false)

  const xp = user?.xp || 0
  const level = Math.floor(xp / 500) + 1
  const xpInLevel = xp % 500
  const xpProgress = (xpInLevel / 500) * 100

  return (
    <header className="h-16 bg-white dark:bg-[#181D35] border-b border-gray-100 dark:border-white/5 flex items-center justify-between px-4 md:px-6 flex-shrink-0">
      {/* Left: Mobile menu + search */}
      <div className="flex items-center gap-3">
        <button onClick={onMobileMenuToggle} className="md:hidden p-2 rounded-lg text-brand-muted hover:bg-gray-100 dark:hover:bg-white/5">
          <Menu size={20} />
        </button>

        <div className={`relative transition-all duration-300 ${showSearch ? 'w-64' : 'w-10 md:w-64'}`}>
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-muted" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            onFocus={() => setShowSearch(true)}
            onBlur={() => setShowSearch(false)}
            onKeyDown={e => {
              if (e.key === 'Enter' && searchQuery.trim()) {
                navigate(`/dashboard/discover?q=${encodeURIComponent(searchQuery.trim())}`)
              }
            }}
            placeholder="Search skills, people..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-brand-light dark:bg-white/5 border border-gray-200 dark:border-white/10 text-sm text-brand-text dark:text-white placeholder-brand-muted focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
          />
        </div>
      </div>

      {/* Right: XP, notifications, theme, avatar */}
      <div className="flex items-center gap-2 md:gap-3">
        {/* XP indicator */}
        <div className="hidden md:flex items-center gap-2 bg-brand-primary/5 border border-brand-primary/20 rounded-xl px-3 py-1.5">
          <Zap size={14} className="text-brand-primary" />
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-brand-primary">Lv.{level}</span>
              <div className="w-20 h-1.5 bg-brand-primary/20 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-brand-primary to-brand-accent rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${xpProgress}%` }}
                  transition={{ duration: 1 }}
                />
              </div>
              <span className="text-xs text-brand-muted">{xp} XP</span>
            </div>
          </div>
        </div>

        <button
          onClick={() => navigate('/dashboard/notifications')}
          className="relative p-2 rounded-xl text-brand-muted hover:text-brand-primary hover:bg-brand-primary/5 transition-all"
        >
          <Bell size={20} />
          {unreadCount > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center"
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </motion.span>
          )}
        </button>

        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl text-brand-muted hover:text-brand-primary hover:bg-brand-primary/5 transition-all"
        >
          {isDark ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        <button onClick={() => navigate('/dashboard/profile')} className="flex items-center gap-2">
          <Avatar user={user} size="sm" />
          <span className="hidden md:block text-sm font-medium text-brand-text dark:text-white">
            {user?.fullName?.split(' ')[0]}
          </span>
        </button>
      </div>
    </header>
  )
}
