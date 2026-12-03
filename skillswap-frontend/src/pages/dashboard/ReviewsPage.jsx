import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Star, Edit3, Send } from 'lucide-react'
import { reviewService, connectionService } from '../../services/authService'
import Avatar from '../../components/common/Avatar'
import { SkeletonCard } from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'
import { formatDistanceToNow } from 'date-fns'

function StarRating({ value, onChange, readonly = false, size = 20 }) {
  const [hovered, setHovered] = useState(0)
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map(star => (
        <button
          type="button"
          key={star}
          disabled={readonly}
          onClick={() => !readonly && onChange?.(star)}
          onMouseEnter={() => !readonly && setHovered(star)}
          onMouseLeave={() => !readonly && setHovered(0)}
          className={readonly ? 'cursor-default' : 'cursor-pointer hover:scale-110 transition-transform'}
        >
          <Star
            size={size}
            className={`${(hovered || value) >= star ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300 dark:text-white/20'} transition-colors`}
          />
        </button>
      ))}
    </div>
  )
}

export default function ReviewsPage() {
  const [reviews, setReviews] = useState([])
  const [partners, setPartners] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ recipientId: '', rating: 0, comment: '', skill: '' })
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const [revRes, connRes] = await Promise.all([
          reviewService.getMyReviews(),
          connectionService.getConnections().catch(() => ({ data: [] })),
        ])
        setReviews(revRes.data || [])
        setPartners((connRes.data || []).map(c => c.connectedUser).filter(Boolean))
      } catch {
        setReviews([])
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const avgRating = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.recipientId) { toast.error('Select a partner to review'); return }
    if (!form.rating || !form.comment) { toast.error('Add a rating and comment'); return }
    setSubmitting(true)
    try {
      await reviewService.submitReview(form)
      toast.success('Review submitted!')
      setShowForm(false)
      setForm({ recipientId: '', rating: 0, comment: '', skill: '' })
    } catch { toast.error('Failed to submit review') }
    finally { setSubmitting(false) }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-brand-text dark:text-white">Reviews</h1>
          <p className="text-brand-muted mt-1">What learners say about you.</p>
        </div>
        <button onClick={() => setShowForm(p => !p)} className="btn-primary flex items-center gap-2 text-sm">
          <Edit3 size={15} /> Write Review
        </button>
      </div>

      <div className="card flex items-center gap-5">
        <div className="text-center min-w-[84px]">
          <p className="text-3xl sm:text-4xl font-black text-brand-text dark:text-white">{avgRating.toFixed(1)}</p>
          <StarRating value={Math.round(avgRating)} readonly size={16} />
          <p className="text-xs text-brand-muted mt-1">{reviews.length} reviews</p>
        </div>
        <div className="flex-1 space-y-1.5">
          {[5, 4, 3, 2, 1].map(star => {
            const count = reviews.filter(r => r.rating === star).length
            const pct = reviews.length ? (count / reviews.length) * 100 : 0
            return (
              <div key={star} className="flex items-center gap-2">
                <span className="text-xs text-brand-muted w-6">{star}★</span>
                <div className="flex-1 h-2 bg-gray-100 dark:bg-white/10 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-yellow-400 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 1 }}
                  />
                </div>
                <span className="text-xs text-brand-muted w-4">{count}</span>
              </div>
            )
          })}
        </div>
      </div>

      {showForm && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="card">
          <h3 className="font-bold text-brand-text dark:text-white mb-4">Write a Review</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-brand-muted mb-1">Partner</label>
              <select
                value={form.recipientId}
                onChange={e => setForm(p => ({ ...p, recipientId: e.target.value }))}
                className="input-field text-sm"
              >
                <option value="">Select a connected partner...</option>
                {partners.map(p => (
                  <option key={p.id} value={p.id}>{p.fullName}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-brand-muted mb-2">Rating</label>
              <StarRating value={form.rating} onChange={v => setForm(p => ({ ...p, rating: v }))} size={28} />
            </div>
            <div>
              <label className="block text-sm font-medium text-brand-muted mb-1">Skill Taught</label>
              <input value={form.skill} onChange={e => setForm(p => ({ ...p, skill: e.target.value }))} placeholder="e.g. Java Development" className="input-field text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-brand-muted mb-1">Comment</label>
              <textarea value={form.comment} onChange={e => setForm(p => ({ ...p, comment: e.target.value }))} placeholder="Share your experience..." rows={3} className="input-field text-sm resize-none" />
            </div>
            <div className="flex gap-3">
              <button type="submit" disabled={submitting} className="btn-primary text-sm py-2 flex items-center gap-1.5">
                <Send size={14} /> {submitting ? 'Submitting...' : 'Submit Review'}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="text-sm text-brand-muted hover:text-brand-text">Cancel</button>
            </div>
          </form>
        </motion.div>
      )}

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : reviews.length === 0 ? (
        <div className="card text-center py-12">
          <Star size={36} className="text-brand-primary/20 mx-auto mb-2" />
          <p className="text-brand-muted text-sm">No reviews received yet. Complete sessions with partners to earn reviews!</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {reviews.map((review, i) => (
            <motion.div
              key={review.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="card"
            >
              <div className="flex items-start gap-4">
                <Avatar user={review.from} size="md" />
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-semibold text-brand-text dark:text-white text-sm">{review.from?.fullName || 'SkillSwap Partner'}</p>
                      {review.skill && <p className="text-xs text-brand-primary mt-0.5">{review.skill}</p>}
                    </div>
                    <div className="text-right">
                      <StarRating value={review.rating} readonly size={14} />
                      {review.createdAt && (
                        <p className="text-xs text-brand-muted mt-0.5">{formatDistanceToNow(new Date(review.createdAt))} ago</p>
                      )}
                    </div>
                  </div>
                  <p className="text-sm text-brand-text dark:text-white/80 mt-2 leading-relaxed">{review.comment}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
