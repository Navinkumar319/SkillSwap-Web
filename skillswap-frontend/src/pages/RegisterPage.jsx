import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Eye, EyeOff, User, Mail, Lock, ArrowRight, ArrowLeft, CheckCircle, Moon, Sun } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import Logo from '../components/common/Logo'
import toast from 'react-hot-toast'

function Field({ id, name, label, type = 'text', autoComplete, icon: Icon, placeholder, value, error, showPass, onTogglePass, onChange }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-[#20243A] dark:text-white/80 mb-1">
        {label}
      </label>
      <div className="relative">
        <Icon size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-muted" />
        <input
          id={id}
          name={name}
          type={name === 'password' || name === 'confirmPassword' ? (showPass ? 'text' : 'password') : type}
          autoComplete={autoComplete}
          value={value}
          onChange={e => onChange(name, e.target.value)}
          placeholder={placeholder}
          className={`input-field pl-10 text-sm ${name === 'password' || name === 'confirmPassword' ? 'pr-10' : ''} ${error ? 'border-red-400 ring-red-400/20' : ''}`}
        />
        {(name === 'password' || name === 'confirmPassword') && (
          <button
            type="button"
            onClick={onTogglePass}
            aria-label="Toggle password visibility"
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-brand-muted hover:text-brand-primary"
          >
            {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        )}
      </div>
      {error && <p className="text-red-500 dark:text-red-400 text-xs mt-1">{error}</p>}
    </div>
  )
}

export default function RegisterPage() {
  const navigate = useNavigate()
  const { register } = useAuth()
  const { isDark, toggleTheme } = useTheme()
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirmPassword: '' })
  const [showPass, setShowPass] = useState(false)
  const [agree, setAgree] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})

  const validate = () => {
    const errs = {}
    if (!form.fullName.trim()) errs.fullName = 'Full name is required'
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) errs.email = 'Enter a valid email'
    if (form.password.length < 8) errs.password = 'Password must be at least 8 characters'
    if (form.password !== form.confirmPassword) errs.confirmPassword = 'Passwords do not match'
    if (!agree) errs.agree = 'You must agree to the terms'
    return errs
  }

  const handleFieldChange = (name, val) => {
    setForm(p => ({ ...p, [name]: val }))
    setErrors(p => ({ ...p, [name]: '' }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setLoading(true)
    try {
      await register({ fullName: form.fullName, email: form.email, password: form.password })
      toast.success("Account created! Let's set up your profile.")
      navigate('/onboarding', { replace: true })
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed. Please try again.'
      toast.error(msg)
      if (err.response?.data?.field) setErrors({ [err.response.data.field]: msg })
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
        <div className="bg-white/95 dark:bg-white/5 backdrop-blur-xl border border-gray-200/80 dark:border-white/10 rounded-3xl p-6 sm:p-7 shadow-glass">
          {/* Top navigation bar */}
          <div className="flex items-center justify-between mb-4">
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

          <div className="text-center mb-5">
            <Link to="/" className="inline-block mb-3">
              <Logo size="md" />
            </Link>
            <h1 className="text-2xl font-extrabold text-[#20243A] dark:text-white">Create Your Account</h1>c:\Users\pugal.LAPTOP-QNMA2UGH\AppData\Local\Packages\5319275A.WhatsAppDesktop_cv1g1gvanyjgm\LocalState\sessions\4C899906ACEF9E23F93DC7C3255139AF09CC2A30\transfers\2026-49\WhatsApp Image 2026-12-04 at 10.28.19 AM.jpegc:\Users\pugal.LAPTOP-QNMA2UGH\AppData\Local\Packages\5319275A.WhatsAppDesktop_cv1g1gvanyjgm\LocalState\sessions\4C899906ACEF9E23F93DC7C3255139AF09CC2A30\transfers\2026-49\WhatsApp Image 2026-12-04 at 10.28.19 AM.jpeg
          </div>

          <form onSubmit={handleSubmit} className="space-y-3" autoComplete="on">
            <Field
              id="register-fullname"
              name="fullName"
              label="Full Name"
              autoComplete="name"
              icon={User}
              placeholder="Your full name"
              value={form.fullName}
              error={errors.fullName}
              onChange={handleFieldChange}
            />
            <Field
              id="register-email"
              name="email"
              label="Email Address"
              type="email"
              autoComplete="email"
              icon={Mail}
              placeholder="you@example.com"
              value={form.email}
              error={errors.email}
              onChange={handleFieldChange}
            />
            <div className="grid sm:grid-cols-2 gap-3">
              <Field
                id="register-password"
                name="password"
                label="Password"
                autoComplete="new-password"
                icon={Lock}
                placeholder="Min. 8 chars"
                value={form.password}
                error={errors.password}
                showPass={showPass}
                onTogglePass={() => setShowPass(p => !p)}
                onChange={handleFieldChange}
              />
              <Field
                id="register-confirm-password"
                name="confirmPassword"
                label="Confirm Password"
                autoComplete="new-password"
                icon={Lock}
                placeholder="Repeat password"
                value={form.confirmPassword}
                error={errors.confirmPassword}
                showPass={showPass}
                onTogglePass={() => setShowPass(p => !p)}
                onChange={handleFieldChange}
              />
            </div>

            <div className="pt-0.5">
              <label className="flex items-center gap-2.5 cursor-pointer group">
                <div
                  onClick={() => { setAgree(p => !p); setErrors(p => ({ ...p, agree: '' })) }}
                  className={`w-4 h-4 rounded flex items-center justify-center border-2 flex-shrink-0 transition-colors ${
                    agree ? 'bg-brand-primary border-brand-primary' : 'border-gray-300 dark:border-white/30 group-hover:border-brand-primary/50'
                  }`}
                >
                  {agree && <CheckCircle size={11} className="text-white" />}
                </div>
                <span className="text-xs text-brand-muted dark:text-white/70">
                  I agree to the{' '}
                  <Link
                    to="/terms"
                    onClick={e => e.stopPropagation()}
                    className="text-brand-primary dark:text-brand-secondary font-medium hover:underline"
                  >
                    Terms &amp; Conditions
                  </Link>
                  {' '}and{' '}
                  <Link
                    to="/privacy"
                    onClick={e => e.stopPropagation()}
                    className="text-brand-primary dark:text-brand-secondary font-medium hover:underline"
                  >
                    Privacy Policy
                  </Link>
                </span>
              </label>
              {errors.agree && <p className="text-red-500 dark:text-red-400 text-xs mt-1">{errors.agree}</p>}
            </div>

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              type="submit"
              disabled={loading}
              className="w-full btn-primary flex items-center justify-center gap-2 py-3 text-sm disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? (
                <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.9, ease: 'linear' }}
                  className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full" />
              ) : (
                <>Create Account <ArrowRight size={17} /></>
              )}
            </motion.button>
          </form>

          <p className="text-center text-sm text-brand-muted dark:text-white/60 mt-4">
            Already have an account?{' '}
            <Link to="/login" className="text-brand-primary dark:text-brand-secondary font-semibold hover:underline">Sign in</Link>
          </p>
        </div>
      </motion.div>
    </div>
  )
}
