import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, Moon, Sun } from 'lucide-react'
import Logo from '../common/Logo'
import { useTheme } from '../../context/ThemeContext'
import { useAuth } from '../../context/AuthContext'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const { isDark, toggleTheme } = useTheme()
  const { user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const links = [
    { label: 'Home', href: '#home' },
    { label: 'Explore Skills', href: '#explore-skills' },
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'Community', href: '#community' },
  ]

  return (
    <motion.header
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/95 dark:bg-[#101426]/95 backdrop-blur-xl shadow-lg shadow-black/5 border-b border-gray-100 dark:border-white/5'
          : 'bg-white/70 dark:bg-[#101426]/50 backdrop-blur-md border-b border-gray-200/40 dark:border-white/5'
      }`}
    >
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex-shrink-0">
          <Logo size="md" />
        </Link>

        {/* Desktop nav */}
        <ul className="hidden md:flex items-center gap-1">
          {links.map(link => (
            <li key={link.label}>
              <a
                href={link.href}
                className="px-4 py-2 rounded-lg text-sm font-medium text-[#20243A] dark:text-white/85 hover:text-brand-primary dark:hover:text-brand-secondary hover:bg-brand-primary/5 transition-all duration-200"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="hidden md:flex items-center gap-3">
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="p-2 rounded-lg text-[#20243A]/70 dark:text-white/75 hover:text-brand-primary dark:hover:text-brand-secondary hover:bg-brand-primary/10 transition-all"
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {user ? (
            <button onClick={() => navigate('/dashboard')} className="btn-primary text-sm py-2 px-5">
              Go to Dashboard
            </button>
          ) : (
            <>
              <Link
                to="/login"
                className="text-sm font-semibold text-[#20243A] dark:text-white/85 hover:text-brand-primary dark:hover:text-brand-secondary transition-colors px-4 py-2"
              >
                Login
              </Link>
              <Link to="/register" className="btn-primary text-sm py-2 px-5">
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <div className="flex md:hidden items-center gap-2">
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="p-2 rounded-lg text-[#20243A]/70 dark:text-white/80 hover:bg-brand-primary/10"
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle navigation menu"
            className="p-2 rounded-lg text-[#20243A] dark:text-white/80 hover:bg-brand-primary/10"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white dark:bg-[#101426] border-t border-gray-100 dark:border-white/10 px-4 py-4 space-y-2"
          >
            {links.map(link => (
              <a
                key={link.label}
                href={link.href}
                className="block px-4 py-2 rounded-lg text-sm font-medium text-[#20243A] dark:text-white/85 hover:bg-brand-primary/5 hover:text-brand-primary"
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </a>
            ))}
            <div className="pt-2 space-y-2">
              {user ? (
                <button onClick={() => navigate('/dashboard')} className="w-full btn-primary text-sm">
                  Go to Dashboard
                </button>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMobileOpen(false)} className="block w-full text-center btn-secondary text-sm">Login</Link>
                  <Link to="/register" onClick={() => setMobileOpen(false)} className="block w-full text-center btn-primary text-sm">Get Started</Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  )
}
