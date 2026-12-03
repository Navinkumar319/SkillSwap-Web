import React, { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Camera } from 'lucide-react'
import Avatar from './Avatar'

export default function AvatarPreviewModal({ open, user, onClose, onChangePhoto }) {
  const [imgError, setImgError] = useState(false)
  const avatarUrl = user?.avatarUrl || user?.profilePhoto
  const name = user?.fullName || user?.name || 'Profile Photo'

  useEffect(() => {
    setImgError(false)
  }, [avatarUrl, open])

  useEffect(() => {
    if (!open) return
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [open, onClose])

  if (typeof document === 'undefined') return null

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.94, opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={e => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={`${name} profile photo`}
            className="bg-white dark:bg-[#181D35] border border-gray-200 dark:border-white/15 rounded-2xl w-full max-w-[300px] p-4 shadow-[0_20px_50px_rgba(16,20,38,0.2)] space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-brand-text dark:text-white truncate">{name}</h3>
                {user?.location && (
                  <p className="text-[11px] text-brand-muted truncate">{user.location}</p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close photo preview"
                className="p-1.5 rounded-lg text-brand-muted hover:text-brand-text dark:hover:text-white transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex justify-center">
              {avatarUrl && !imgError ? (
                <div className="w-56 h-56 rounded-2xl overflow-hidden bg-brand-light dark:bg-white/5 ring-1 ring-black/10 dark:ring-white/15">
                  <img
                    src={avatarUrl}
                    alt={name}
                    decoding="async"
                    onError={() => setImgError(true)}
                    style={{ backfaceVisibility: 'hidden', transform: 'translateZ(0)' }}
                    className="w-full h-full object-cover object-center block"
                  />
                </div>
              ) : (
                <div className="w-56 h-56 rounded-2xl flex items-center justify-center bg-brand-light dark:bg-white/5">
                  <Avatar user={user} size="2xl" />
                </div>
              )}
            </div>

            {onChangePhoto && (
              <button
                type="button"
                onClick={onChangePhoto}
                className="w-full btn-primary text-xs py-2 flex items-center justify-center gap-1.5"
              >
                <Camera size={14} /> Change Photo
              </button>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  )
}
