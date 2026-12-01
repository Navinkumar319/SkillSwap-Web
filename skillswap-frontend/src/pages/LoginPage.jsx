import React, { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Eye, EyeOff, Mail, Lock, ArrowRight, ArrowLeft, Moon, Sun } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import Logo from '../components/common/Logo'
import toast from 'react-hot-toast'

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()
  const { isDark, toggleTheme } = useTheme()
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const [remember, setRemember] = useState(true)
  const [loading, setLoading] = useState(false)

  const from = location.state?.from?.pathname || '/dashboard'

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.email || !form.password) { toast.error('Please fill in all fields'); return }
    setLoading(true)
    try {
      const user = await login(form.email, form.password)
      toast.success(`Welcome back, ${user.fullName?.split(' ')[0]}!`)
      navigate(user.onboardingCompleted ? from : '/onboarding', { replace: true })
    } catch (err) {
      const msg = err.response?.data?.message
        || (err.response?.status === 401 ? 'Invalid email or password' : null)
        || (err.code === 'ECONNABORTED' ? 'Backend is waking up. Please try again in a few seconds.' : null)
        || (!err.response ? 'Cannot reach backend server. Check VITE_API_URL & CORS settings.' : null)
        || err.message
        || 'Login failed. Please try again.'
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F4F5FA] via-white to-[#EDE9FE] dark:from-[#101426] dark:via-[#181D35] dark:to-[#1a1040] flex items-center justify-center p-4 sm:p-6 transition-colors duration-300">
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <motion.div animate={{ scale: [1, 1.15, 1] }} transition={{ repeat: Infinity, duration: 8 }}
          className="absolute -top-40 -right-40 w-80 h-80 bg-brand-primary/15 dark:bg-brand-primary/20 rounded-full blur-3xl" />
        <motion.div animate={{ scale: [1.15, 1, 1.15] }} transition={{ repeat: Infinity, duration: 10 }}
          className="absolute -bottom-40 -left-40 w-80 h-80 bg-brand-accent/15 rounded-full blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="w-full max-w-md relative z-10"
      >
        <div className="bg-white/95 dark:bg-white/5 backdrop-blur-xl border border-gray-200/80 dark:border-white/10 rounded-3xl p-6 sm:p-8 shadow-glass">
          {/* Top navigation bar */}
          <div className="flex items-center justify-between mb-5">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-muted hover:text-brand-primary dark:text-white/60 dark:hover:text-white transition-colors"
            >
              <ArrowLeft size={14} /> Back to Home
            </Link>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-1.5 rounded-lg text-brand-muted hover:text-brand-primary dark:text-white/60 dark:hover:text-white hover:bg-brand-primary/10 transition-colors"
            >
              {isDark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>

          <div className="text-center mb-6">
            <Link to="/" className="inline-block mb-4"><Logo size="md" /></Link>
            <h1 className="text-2xl font-extrabold text-[#20243A] dark:text-white">Welcome Back!</h1>
            <p className="text-brand-muted dark:text-white/60 mt-1 text-sm">Sign in to continue your learning journey</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-[#20243A] dark:text-white/80 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-muted" />
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                  placeholder="you@example.com"
                  className="input-field pl-10 text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-password" className="block text-sm font-medium text-[#20243A] dark:text-white/80 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-muted" />
                <input
                  id="login-password"
                  name="password"
                  type={showPass ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={form.password}
                  onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                  placeholder="Your password"
                  className="input-field pl-10 pr-10 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(p => !p)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-brand-muted hover:text-brand-primary"
                >
                  {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-0.5">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={e => setRemember(e.target.checked)}
                  className="w-4 h-4 rounded border-gray-300 dark:border-white/30 text-brand-primary focus:ring-brand-primary"
                />
                <span className="text-sm text-brand-muted dark:text-white/70">Remember me</span>
              </label>
              <button
                type="button"
                onClick={() => setForm({ email: 'demo@skillswap.io', password: 'Demo@1234' })}
                className="text-xs font-medium text-brand-primary dark:text-brand-secondary hover:underline"
              >
                Use Demo Account
              </button>
            </div>

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              type="submit"
              disabled={loading}
              className="w-full btn-primary flex items-center justify-center gap-2 py-3 text-sm disabled:opacity-70"
            >
              {loading ? (
                <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.9, ease: 'linear' }}
                  className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full" />
              ) : (
                <>Sign In <ArrowRight size={17} /></>
              )}
            </motion.button>
          </form>

          <p className="text-center text-sm text-brand-muted dark:text-white/60 mt-5">
            New to SkillSwap?{' '}
            <Link to="/register" className="text-brand-primary dark:text-brand-secondary font-semibold hover:underline">Create account</Link>
          </p>
        </div>
      </motion.div>
    </div>
  )
}
