import React, { useState, useEffect } from 'react'

const COLORS = [
  'from-purple-500 to-pink-500',
  'from-blue-500 to-cyan-500',
  'from-green-500 to-emerald-500',
  'from-orange-500 to-red-500',
  'from-brand-primary to-brand-accent',
]

function getColor(name) {
  const idx = name ? name.charCodeAt(0) % COLORS.length : 0
  return COLORS[idx]
}

function getInitials(name) {
  if (!name) return '?'
  return name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
}

export default function Avatar({ user, size = 'md', className = '' }) {
  const sizes = {
    xs: 'w-7 h-7 text-xs',
    sm: 'w-9 h-9 text-sm',
    md: 'w-12 h-12 text-sm',
    lg: 'w-16 h-16 text-lg',
    xl: 'w-24 h-24 text-2xl',
    '2xl': 'w-32 h-32 text-3xl',
  }

  const sizeClass = sizes[size] || sizes.md
  const name = user?.fullName || user?.name || ''
  const avatarUrl = user?.avatarUrl || user?.profilePhoto
  const [imgError, setImgError] = useState(false)

  useEffect(() => {
    setImgError(false)
  }, [avatarUrl])

  if (avatarUrl && !imgError) {
    return (
      <div
        className={`${sizeClass} relative flex items-center justify-center rounded-full overflow-hidden flex-shrink-0 aspect-square bg-brand-primary/5 ring-1 ring-black/10 dark:ring-white/20 ${className}`}
      >
        <img
          src={avatarUrl}
          alt={name || 'User avatar'}
          decoding="async"
          onError={() => setImgError(true)}
          style={{ backfaceVisibility: 'hidden', transform: 'translateZ(0)' }}
          className="w-full h-full object-cover object-center block select-none"
        />
      </div>
    )
  }

  return (
    <div
      className={`${sizeClass} rounded-full aspect-square bg-gradient-to-br ${getColor(name)} flex items-center justify-center font-bold text-white flex-shrink-0 ring-1 ring-black/5 dark:ring-white/10 ${className}`}
    >
      {getInitials(name)}
    </div>
  )
}
