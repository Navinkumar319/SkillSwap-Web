import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, User, BookOpen, FileText, Sparkles, Bot, Bookmark, Users, Inbox, Link2,
  MessageSquare, Video, Calendar, Trophy, BarChart2, Star,
  Bell, Settings, LogOut, ChevronLeft, ChevronRight
} from 'lucide-react'
import Logo from '../common/Logo'
import Avatar from '../common/Avatar'
import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../context/NotificationContext'

const NAV = [
  { label: 'Overview', icon: LayoutDashboard, to: '/dashboard' },
  { label: 'My Profile', icon: User, to: '/dashboard/profile' },
  { label: 'My Skills', icon: BookOpen, to: '/dashboard/skills' },
  { label: 'Materials', icon: FileText, to: '/dashboard/materials' },
  { label: 'AI Matching', icon: Sparkles, to: '/dashboard/matching' },
  { label: 'AI Chat', icon: Bot, to: '/dashboard/ai-assistant' },
  { label: 'Saved AI Chats', icon: Bookmark, to: '/dashboard/ai-saved' },
  { label: 'Discover People', icon: Users, to: '/dashboard/discover' },
  { label: 'Learning Requests', icon: Inbox, to: '/dashboard/requests' },
  { label: 'Connections', icon: Link2, to: '/dashboard/connections' },
  { label: 'Messages', icon: MessageSquare, to: '/dashboard/messages' },
  { label: 'Sessions', icon: Video, to: '/dashboard/sessions' },
  { label: 'Calendar', icon: Calendar, to: '/dashboard/calendar' },
  { label: 'Achievements', icon: Trophy, to: '/dashboard/achievements' },
  { label: 'Leaderboard', icon: BarChart2, to: '/dashboard/leaderboard' },
  { label: 'Reviews', icon: Star, to: '/dashboard/reviews' },
  { label: 'Notifications', icon: Bell, to: '/dashboard/notifications' },
  { label: 'Settings', icon: Settings, to: '/dashboard/settings' },
]

export default function Sidebar({ collapsed, onToggle }) {
  const { user, logout } = useAuth()
  const { unreadCount } = useNotifications()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <motion.aside
      animate={{ width: collapsed ? 72 : 260 }}
      transition={{ type: 'spring', stiffness: 400, damping: 35 }}
      className="relative flex flex-col h-full bg-white dark:bg-[#181D35] border-r border-gray-100 dark:border-white/5 flex-shrink-0 z-20"
    >
      {/* Logo */}
      <div className="h-16 flex items-center px-4 border-b border-gray-100 dark:border-white/5 flex-shrink-0">
        <AnimatePresence>
          {!collapsed ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Logo size="sm" />
            </motion.div>
          ) : (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Logo size="sm" showText={false} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-0.5 scrollbar-hide">
        {NAV.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/dashboard'}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'active' : ''} ${collapsed ? 'justify-center px-2' : ''}`
            }
            title={collapsed ? item.label : ''}
          >
            <div className="relative flex-shrink-0">
              <item.icon size={20} />
              {item.label === 'Notifications' && unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </div>
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-sm"
              >
                {item.label}
              </motion.span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User + logout */}
      <div className="border-t border-gray-100 dark:border-white/5 p-3 space-y-2">
        <div className={`flex items-center gap-3 ${collapsed ? 'justify-center' : ''}`}>
          <Avatar user={user} size="sm" />
          {!collapsed && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-w-0">
              <p className="text-sm font-semibold text-brand-text dark:text-white truncate">{user?.fullName}</p>
              <p className="text-xs text-brand-muted truncate">{user?.email}</p>
            </motion.div>
          )}
        </div>
        <button
          onClick={handleLogout}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors ${collapsed ? 'justify-center' : ''}`}
          title={collapsed ? 'Logout' : ''}
        >
          <LogOut size={18} />
          {!collapsed && <span className="text-sm font-medium">Logout</span>}
        </button>
      </div>

      {/* Toggle button */}
      <button
        onClick={onToggle}
        aria-label="Toggle sidebar"
        className="absolute -right-3 top-5 w-6 h-6 bg-white dark:bg-[#181D35] border border-gray-200 dark:border-white/10 rounded-full flex items-center justify-center shadow-md hover:bg-brand-primary hover:border-brand-primary hover:text-white text-brand-muted transition-all z-30"
      >
        {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
      </button>
    </motion.aside>
  )
}
