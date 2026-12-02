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
        <img src="/logo.png" alt="SkillSwap" className="w-full h-full object-contain" />
      </motion.div>
      {showText && (
        <span className={`font-bold ${s.text} bg-gradient-to-r from-brand-primary to-brand-accent bg-clip-text text-transparent`}>
          SkillSwap
        </span>
      )}
    </div>
  )
}
