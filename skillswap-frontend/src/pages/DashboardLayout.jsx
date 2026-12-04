import React, { useState, useEffect, useRef, useCallback } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import Sidebar from '../components/dashboard/Sidebar'
import TopHeader from '../components/dashboard/TopHeader'

export default function DashboardLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const activeDrawerIdRef = useRef(null)
  const drawerCommittedRef = useRef(false)
  const drawerCounterRef = useRef(0)
  const touchStartRef = useRef(null)

  const openMobileMenu = useCallback(() => {
    const nextId = ++drawerCounterRef.current
    activeDrawerIdRef.current = nextId
    drawerCommittedRef.current = false
    setMobileMenuOpen(true)
    navigate(`${location.pathname}${location.search}${location.hash}`, {
      state: { ...(location.state || {}), __mobileDrawerId: nextId },
    })
  }, [location.pathname, location.search, location.hash, location.state, navigate])

  const closeMobileMenu = useCallback(() => {
    if (!mobileMenuOpen) return
    const hadHistoryEntry =
      activeDrawerIdRef.current != null &&
      location.state?.__mobileDrawerId === activeDrawerIdRef.current
    activeDrawerIdRef.current = null
    drawerCommittedRef.current = false
    setMobileMenuOpen(false)
    if (hadHistoryEntry) {
      navigate(-1)
    }
  }, [mobileMenuOpen, location.state, navigate])

  // Close the mobile drawer automatically on browser Back/Forward or route change
  useEffect(() => {
    if (!mobileMenuOpen) return
    const currentId = location.state?.__mobileDrawerId
    if (currentId != null && currentId === activeDrawerIdRef.current) {
      drawerCommittedRef.current = true
      return
    }
    if (drawerCommittedRef.current) {
      activeDrawerIdRef.current = null
      drawerCommittedRef.current = false
      setMobileMenuOpen(false)
    }
  }, [location.key, location.pathname, location.state, mobileMenuOpen])

  const handleTouchStart = (e) => {
    const t = e.touches?.[0]
    if (t) touchStartRef.current = { x: t.clientX, y: t.clientY }
  }

  const handleTouchEnd = (e) => {
    if (!touchStartRef.current) return
    const t = e.changedTouches?.[0]
    if (t) {
      const dx = t.clientX - touchStartRef.current.x
      const dy = t.clientY - touchStartRef.current.y
      if (dx < -50 && Math.abs(dx) > Math.abs(dy)) {
        closeMobileMenu()
      }
    }
    touchStartRef.current = null
  }

  return (
    <div className="flex h-screen supports-[height:100dvh]:h-[100dvh] overflow-hidden bg-brand-light dark:bg-[#101426]">
      {/* Desktop sidebar */}
      <div className="hidden md:flex">
        <Sidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(p => !p)} />
      </div>

      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeMobileMenu}
              className="fixed inset-0 bg-black/50 z-30 md:hidden"
            />
            <motion.div
              initial={{ x: -240 }}
              animate={{ x: 0 }}
              exit={{ x: -240 }}
              transition={{ type: 'spring', stiffness: 400, damping: 35 }}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="fixed left-0 top-0 bottom-0 z-40 md:hidden"
            >
              <Sidebar
                collapsed={false}
                isMobile
                onToggle={closeMobileMenu}
                onNavigate={(navigatedToNewRoute) => {
                  if (navigatedToNewRoute) {
                    activeDrawerIdRef.current = null
                    drawerCommittedRef.current = false
                    setMobileMenuOpen(false)
                  } else {
                    closeMobileMenu()
                  }
                }}
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <TopHeader onMobileMenuToggle={() => (mobileMenuOpen ? closeMobileMenu() : openMobileMenu())} />
        <main className="flex-1 overflow-y-auto">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="p-4 sm:p-5 lg:p-6 max-w-6xl mx-auto w-full"
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  )
}
