import React, { useState, useEffect } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, GraduationCap, FileText, Sparkles, Users,
  Globe, Inbox, Link2, MessageSquare, Video,
  TrendingUp, Trophy, BarChart2, Star, Bot,
  ChevronLeft, ChevronRight, ChevronDown, X
} from 'lucide-react'
import Logo from '../common/Logo'

const NAV_ITEMS = [
  {
    type: 'link',
    label: 'Overview',
    icon: LayoutDashboard,
    to: '/dashboard',
    end: true,
  },
  {
    type: 'group',
    id: 'learningHub',
    label: 'Learning Hub',
    icon: GraduationCap,
    children: [
      { label: 'Learning Materials', icon: FileText, to: '/dashboard/materials' },
      { label: 'Skill Matching', icon: Sparkles, to: '/dashboard/matching' },
      { label: 'Discover People', icon: Users, to: '/dashboard/discover' },
    ],
  },
  {
    type: 'group',
    id: 'community',
    label: 'Community',
    icon: Globe,
    children: [
      { label: 'Learning Requests', icon: Inbox, to: '/dashboard/requests' },
      { label: 'Connections', icon: Link2, to: '/dashboard/connections' },
      { label: 'Messages', icon: MessageSquare, to: '/dashboard/messages' },
    ],
  },
  {
    type: 'link',
    label: 'Sessions',
    icon: Video,
    to: '/dashboard/sessions',
  },
  {
    type: 'group',
    id: 'myGrowth',
    label: 'My Growth',
    icon: TrendingUp,
    children: [
      { label: 'Achievements & XP', icon: Trophy, to: '/dashboard/achievements' },
      { label: 'Leaderboard', icon: BarChart2, to: '/dashboard/leaderboard' },
      { label: 'Reviews', icon: Star, to: '/dashboard/reviews' },
    ],
  },
  {
    type: 'link',
    label: 'AI Assistant',
    icon: Bot,
    to: '/dashboard/ai-assistant',
    matchPaths: ['/dashboard/ai-assistant', '/dashboard/ai-saved'],
  },
]

function isPathActive(pathname, to, end = false, matchPaths = null) {
  if (matchPaths?.some(p => pathname === p || pathname.startsWith(`${p}/`))) {
    return true
  }
  if (end) return pathname === to
  return pathname === to || pathname.startsWith(`${to}/`)
}

export default function Sidebar({ collapsed, onToggle, isMobile = false, onNavigate }) {
  const location = useLocation()

  const [openGroups, setOpenGroups] = useState(() => {
    const initial = {}
    NAV_ITEMS.forEach(item => {
      if (item.type === 'group') {
        initial[item.id] = item.children.some(c => isPathActive(location.pathname, c.to))
      }
    })
    if (!Object.values(initial).some(Boolean)) {
      initial.learningHub = true
    }
    return initial
  })

  const [tooltip, setTooltip] = useState(null)

  // Keep the group containing the active route expanded
  useEffect(() => {
    NAV_ITEMS.forEach(item => {
      if (item.type === 'group' && item.children.some(c => isPathActive(location.pathname, c.to))) {
        setOpenGroups(prev => (prev[item.id] ? prev : { ...prev, [item.id]: true }))
      }
    })
  }, [location.pathname])

  const handleToggleGroup = (groupId) => {
    if (collapsed) {
      onToggle?.()
      setOpenGroups(prev => ({ ...prev, [groupId]: true }))
      setTooltip(null)
      return
    }
    setOpenGroups(prev => ({ ...prev, [groupId]: !prev[groupId] }))
  }

  const showTooltip = (e, label) => {
    if (!collapsed) return
    const rect = e.currentTarget.getBoundingClientRect()
    setTooltip({ label, top: rect.top + rect.height / 2, left: rect.right + 10 })
  }

  const hideTooltip = () => setTooltip(null)

  const handleLinkClick = (e, targetPath) => {
    hideTooltip()
    if (isMobile) {
      const sameRoute = location.pathname === targetPath
      if (sameRoute) {
        e.preventDefault()
        onNavigate?.(false)
      } else {
        onNavigate?.(true)
      }
      return
    }
    onNavigate?.(false)
  }

  return (
    <>
      <motion.aside
        animate={{ width: collapsed ? 68 : 232 }}
        transition={{ type: 'spring', stiffness: 400, damping: 35 }}
        className="relative flex flex-col h-full bg-white dark:bg-[#181D35] border-r border-gray-100 dark:border-white/5 flex-shrink-0 z-20 select-none"
      >
        {/* Logo */}
        <div className={`h-16 flex items-center ${collapsed ? 'justify-center px-2' : 'justify-between px-4'} border-b border-gray-100 dark:border-white/5 flex-shrink-0`}>
          <AnimatePresence mode="wait">
            {!collapsed ? (
              <motion.div key="logo-full" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <Logo size="sm" />
              </motion.div>
            ) : (
              <motion.div key="logo-mini" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <Logo size="sm" showText={false} />
              </motion.div>
            )}
          </AnimatePresence>

          {isMobile && (
            <button
              type="button"
              onClick={onToggle}
              aria-label="Close navigation"
              className="p-1.5 rounded-lg text-brand-muted hover:text-brand-primary hover:bg-brand-primary/10 transition-colors"
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto overflow-x-hidden py-3 px-2.5 space-y-1 scrollbar-hide">
          {NAV_ITEMS.map(item => {
            if (item.type === 'link') {
              const active = isPathActive(location.pathname, item.to, item.end, item.matchPaths)
              const Icon = item.icon

              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  replace={isMobile}
                  onClick={e => handleLinkClick(e, item.to)}
                  onMouseEnter={e => showTooltip(e, item.label)}
                  onMouseLeave={hideTooltip}
                  aria-label={item.label}
                  className={`sidebar-link ${active ? 'active' : ''} ${collapsed ? 'justify-center px-2' : ''}`}
                >
                  <div className="relative flex-shrink-0">
                    <Icon size={18} />
                  </div>
                  {!collapsed && (
                    <span className="truncate flex-1">{item.label}</span>
                  )}
                </NavLink>
              )
            }

            const GroupIcon = item.icon
            const groupActive = item.children.some(c => isPathActive(location.pathname, c.to))
            const isOpen = Boolean(openGroups[item.id])

            return (
              <div key={item.id} className="space-y-0.5">
                <button
                  type="button"
                  onClick={() => handleToggleGroup(item.id)}
                  onMouseEnter={e => showTooltip(e, item.label)}
                  onMouseLeave={hideTooltip}
                  aria-expanded={isOpen}
                  aria-label={item.label}
                  className={`w-full flex items-center ${collapsed ? 'justify-center px-2' : 'justify-between px-2.5'} py-2 rounded-xl text-[13px] font-semibold transition-all duration-200 ${
                    groupActive
                      ? 'text-brand-primary bg-brand-primary/5'
                      : 'text-[#646B82] dark:text-[#9298AD] hover:text-brand-primary hover:bg-brand-primary/10'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <GroupIcon size={18} className="flex-shrink-0" />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </div>
                  {!collapsed && (
                    <motion.span
                      animate={{ rotate: isOpen ? 180 : 0 }}
                      transition={{ duration: 0.2 }}
                      className="flex-shrink-0 opacity-75"
                    >
                      <ChevronDown size={14} />
                    </motion.span>
                  )}
                </button>

                <AnimatePresence initial={false}>
                  {!collapsed && isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2, ease: 'easeInOut' }}
                      className="overflow-hidden"
                    >
                      <div className="ml-3.5 pl-2.5 border-l border-gray-200 dark:border-white/10 space-y-0.5 py-0.5">
                        {item.children.map(child => {
                          const ChildIcon = child.icon
                          return (
                            <NavLink
                              key={child.to}
                              to={child.to}
                              replace={isMobile}
                              onClick={e => handleLinkClick(e, child.to)}
                              className={({ isActive }) =>
                                `sidebar-link py-1.5 px-2.5 text-[12.5px] ${isActive ? 'active' : ''}`
                              }
                            >
                              <ChildIcon size={16} className="flex-shrink-0" />
                              <span className="truncate">{child.label}</span>
                            </NavLink>
                          )
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </nav>

        {/* Desktop Sidebar Collapse/Expand Toggle */}
        {!isMobile && (
          <button
            type="button"
            onClick={() => {
              hideTooltip()
              onToggle?.()
            }}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="absolute -right-3 top-5 w-6 h-6 bg-white dark:bg-[#181D35] border border-gray-200 dark:border-white/10 rounded-full flex items-center justify-center shadow-md hover:bg-brand-primary hover:border-brand-primary hover:text-white text-brand-muted transition-all z-30"
          >
            {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
          </button>
        )}
      </motion.aside>

      {/* Floating Tooltip for Collapsed Mode */}
      <AnimatePresence>
        {collapsed && tooltip && (
          <motion.div
            initial={{ opacity: 0, x: -4 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -4 }}
            transition={{ duration: 0.12 }}
            style={{ top: tooltip.top, left: tooltip.left, transform: 'translateY(-50%)' }}
            className="fixed z-50 pointer-events-none px-2.5 py-1.5 rounded-lg bg-[#181D35] dark:bg-brand-primary text-white text-xs font-medium shadow-lg whitespace-nowrap border border-white/10"
          >
            {tooltip.label}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
