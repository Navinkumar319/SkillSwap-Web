import React from 'react'
import { motion } from 'framer-motion'

export default function Logo({ size = 'md', showText = true, className = '' }) {
  const sizes = {
    sm: { icon: 28, text: 'text-lg' },
    md: { icon: 36, text: 'text-xl' },
    lg: { icon: 44, text: 'text-2xl' },
  }
  const s = sizes[size] || sizes.md

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <motion.div
        whileHover={{ rotate: 360 }}
        transition={{ duration: 0.6 }}
        style={{ width: s.icon, height: s.icon }}
        className="relative flex-shrink-0"
      >
        <svg width={s.icon} height={s.icon} viewBox="0 0 44 44" fill="none">
          <defs>
            <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#7657F6" />
              <stop offset="100%" stopColor="#23CBA7" />
            </linearGradient>
          </defs>
          <rect width="44" height="44" rx="12" fill="url(#logoGrad)" />
          <path d="M12 22C12 22 16 14 22 14C28 14 32 22 32 22C32 22 28 30 22 30C16 30 12 22 12 22Z" stroke="white" strokeWidth="2.5" fill="none" strokeLinejoin="round"/>
          <circle cx="22" cy="22" r="4" fill="white" />
          <path d="M18 18L10 12M26 18L34 12M18 26L10 32M26 26L34 32" stroke="white" strokeWidth="1.5" strokeLinecap="round" opacity="0.7"/>
        </svg>
      </motion.div>
      {showText && (
        <span className={`font-bold ${s.text} bg-gradient-to-r from-brand-primary to-brand-accent bg-clip-text text-transparent`}>
          SkillSwap
        </span>
      )}
    </div>
  )
}
