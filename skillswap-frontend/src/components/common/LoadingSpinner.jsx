import React from 'react'
import { motion } from 'framer-motion'

export function LoadingSpinner({ size = 'md', color = 'brand' }) {
  const sizes = { sm: 20, md: 32, lg: 48 }
  const px = sizes[size] || 32
  return (
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ repeat: Infinity, duration: 0.9, ease: 'linear' }}
      style={{ width: px, height: px }}
      className={`rounded-full border-2 border-brand-primary/20 border-t-brand-primary`}
    />
  )
}

export function PageLoader() {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-white dark:bg-[#101426] z-50">
      <div className="text-center space-y-4">
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="w-16 h-16 mx-auto"
        >
          <svg viewBox="0 0 44 44" fill="none">
            <defs>
              <linearGradient id="logoGradLoader" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#7657F6" />
                <stop offset="100%" stopColor="#23CBA7" />
              </linearGradient>
            </defs>
            <rect width="44" height="44" rx="12" fill="url(#logoGradLoader)" />
            <path d="M12 22C12 22 16 14 22 14C28 14 32 22 32 22C32 22 28 30 22 30C16 30 12 22 12 22Z" stroke="white" strokeWidth="2.5" fill="none" strokeLinejoin="round"/>
            <circle cx="22" cy="22" r="4" fill="white" />
          </svg>
        </motion.div>
        <p className="text-brand-muted font-medium">Loading SkillSwap...</p>
        <div className="w-32 h-1 bg-brand-primary/20 rounded-full mx-auto overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-brand-primary to-brand-accent rounded-full"
            animate={{ x: ['-100%', '200%'] }}
            transition={{ repeat: Infinity, duration: 1.2, ease: 'easeInOut' }}
          />
        </div>
      </div>
    </div>
  )
}

export function SkeletonCard() {
  return (
    <div className="card animate-pulse space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-full bg-gray-200 dark:bg-white/10" />
        <div className="flex-1 space-y-2">
          <div className="h-4 bg-gray-200 dark:bg-white/10 rounded w-2/3" />
          <div className="h-3 bg-gray-200 dark:bg-white/10 rounded w-1/2" />
        </div>
      </div>
      <div className="space-y-2">
        <div className="h-3 bg-gray-200 dark:bg-white/10 rounded" />
        <div className="h-3 bg-gray-200 dark:bg-white/10 rounded w-5/6" />
      </div>
    </div>
  )
}
