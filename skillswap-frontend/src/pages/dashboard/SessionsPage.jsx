import React, { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Video, Calendar, Clock, Plus, ExternalLink, CheckCircle, XCircle, Link2, Edit3 } from 'lucide-react'
import { sessionService, connectionService } from '../../services/authService'
import { useAuth } from '../../context/AuthContext'
import Avatar from '../../components/common/Avatar'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import { SkeletonCard } from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'
import { format } from 'date-fns'

function normalizeLink(url) {
  const trimmed = (url || '').trim()
  if (!trimmed) return ''
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
}

function getDefaultDateTime() {
  const nextHour = new Date(Date.now() + 60 * 60 * 1000)
  nextHour.setMinutes(0, 0, 0)
  return format(nextHour, "yyyy-MM-dd'T'HH:mm")
}

function NewSessionModal({ onClose, onCreated, partners, initialPartnerId = '' }) {
  const [form, setForm] = useState({
    title: '',
    participantId: initialPartnerId,
    scheduledAt: getDefaultDateTime(),
    duration: 60,
    skill: '',
    meetLink: '',
  })
  const [creating, setCreating] = useState(false)

  const handleCreate = async () => {
    if (!form.title || !form.scheduledAt) { toast.error('Fill in required fields'); return }
    setCreating(true)
    try {
      const payload = {
        ...form,
        scheduledAt: new Date(form.scheduledAt).toISOString(),
        meetLink: form.meetLink.trim() ? normalizeLink(form.meetLink) : '',
      }
      const res = await sessionService.createSession(payload)
      toast.success('Session scheduled!')
      onCreated(res.data)
      onClose()
    } catch { toast.error('Failed to schedule session') }
    finally { setCreating(false) }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="bg-white dark:bg-[#181D35] rounded-2xl p-6 w-full max-w-lg shadow-2xl"
      >
        <h2 className="text-lg font-bold text-brand-text dark:text-white mb-5">Schedule New Session</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-brand-muted mb-1">Session Title *</label>
            <input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder="e.g. Java Basics Session" className="input-field text-sm" />
          </div>
          {partners.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-brand-muted mb-1">Learning Partner</label>
              <select
                value={form.participantId}
                onChange={e => setForm(p => ({ ...p, participantId: e.target.value }))}
                className="input-field text-sm"
              >
                <option value="">Select a connected partner (optional)</option>
                {partners.map(p => (
                  <option key={p.id} value={p.id}>{p.fullName}</option>
                ))}
              </select>
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-brand-muted mb-1">Skill Topic</label>
            <input value={form.skill} onChange={e => setForm(p => ({ ...p, skill: e.target.value }))} placeholder="e.g. Spring Boot" className="input-field text-sm" />
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-brand-muted mb-1">Date & Time *</label>
              <input type="datetime-local" value={form.scheduledAt} onChange={e => setForm(p => ({ ...p, scheduledAt: e.target.value }))} className="input-field text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-brand-muted mb-1">Duration</label>
              <select value={form.duration} onChange={e => setForm(p => ({ ...p, duration: parseInt(e.target.value, 10) }))} className="input-field text-sm">
                {[30, 45, 60, 90, 120].map(d => <option key={d} value={d}>{d} mins</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-brand-muted mb-1">Meeting Link</label>
            <div className="relative">
              <Link2 size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-muted" />
              <input
                type="url"
                value={form.meetLink}
                onChange={e => setForm(p => ({ ...p, meetLink: e.target.value }))}
                placeholder="Paste Google Meet, Zoom, or Teams link..."
                className="input-field pl-10 text-sm"
              />
            </div>
          </div>
        </div>
        <div className="flex gap-3 mt-6">
          <button onClick={handleCreate} disabled={creating} className="flex-1 btn-primary text-sm py-2.5">
            {creating ? 'Scheduling...' : 'Schedule Session'}
          </button>
          <button onClick={onClose} className="btn-secondary text-sm py-2.5">Cancel</button>
        </div>
      </motion.div>
    </motion.div>
  )
}

function SessionCard({ session, onComplete, onCancel, onSaveMeetLink }) {
  const status = (session.status || 'scheduled').toLowerCase()
  const isUpcoming = status === 'scheduled'
  const isPast = status === 'completed'
  const scheduledDate = new Date(session.scheduledAt)
  const duration = session.duration ?? session.durationMinutes ?? 60

  const [editingLink, setEditingLink] = useState(false)
  const [linkInput, setLinkInput] = useState(session.meetLink || '')
  const [savingLink, setSavingLink] = useState(false)

  const handleSaveLink = async (e) => {
    e.preventDefault()
    const normalized = normalizeLink(linkInput)
    setSavingLink(true)
    try {
      await onSaveMeetLink(session.id, normalized)
      setEditingLink(false)
    } finally {
      setSavingLink(false)
    }
  }

  return (
    <motion.div
      whileHover={{ y: -2 }}
      className={`card border-l-4 ${
        isPast ? 'border-l-brand-accent' :
        isUpcoming ? 'border-l-brand-primary' :
        'border-l-red-400'
      } transition-all`}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-4">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
            isPast ? 'bg-brand-accent/10' : 'bg-brand-primary/10'
          }`}>
            <Video size={18} className={isPast ? 'text-brand-accent' : 'text-brand-primary'} />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-bold text-brand-text dark:text-white">{session.title}</h3>
              {session.skill && (
                <span className="text-xs bg-brand-primary/10 text-brand-primary px-2 py-0.5 rounded-full font-medium">
                  {session.skill}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 mt-1">
              <Avatar user={session.participant} size="xs" />
              <span className="text-sm text-brand-muted">{session.participant?.fullName || 'Partner'}</span>
            </div>
          </div>
        </div>
        <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
          isPast ? 'bg-brand-accent/10 text-brand-accent' :
          isUpcoming ? 'bg-brand-primary/10 text-brand-primary' :
          'bg-red-50 text-red-400'
        }`}>
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </span>
      </div>

      <div className="flex flex-wrap gap-4 mt-4 text-sm text-brand-muted">
        <div className="flex items-center gap-1.5">
          <Calendar size={14} />
          <span>{format(scheduledDate, 'MMM d, yyyy')}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Clock size={14} />
          <span>{format(scheduledDate, 'h:mm a')} · {duration} mins</span>
        </div>
      </div>

      {isUpcoming && (
        <div className="mt-4 space-y-3">
          {editingLink && (
            <form onSubmit={handleSaveLink} className="flex gap-2">
              <input
                type="text"
                value={linkInput}
                onChange={e => setLinkInput(e.target.value)}
                placeholder="Paste your meeting link (Google Meet, Zoom, etc.)..."
                className="input-field text-sm py-2 flex-1"
              />
              <button type="submit" disabled={savingLink} className="btn-primary text-xs px-4 py-2">
                {savingLink ? 'Saving...' : 'Save'}
              </button>
              <button type="button" onClick={() => setEditingLink(false)} className="text-xs text-brand-muted hover:text-brand-text px-2">
                Cancel
              </button>
            </form>
          )}

          <div className="flex flex-wrap gap-2">
            {session.meetLink ? (
              <>
                <a href={session.meetLink} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-1.5 btn-primary text-sm py-2">
                  <Video size={14} /> Join Meeting
                  <ExternalLink size={12} />
                </a>
                <button
                  onClick={() => { setLinkInput(session.meetLink || ''); setEditingLink(p => !p) }}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gray-200 dark:border-white/10 text-brand-muted hover:border-brand-primary hover:text-brand-primary text-sm transition-all"
                  title="Edit meeting link"
                >
                  <Edit3 size={14} /> Edit Link
                </button>
              </>
            ) : (
              <button onClick={() => { setLinkInput(''); setEditingLink(p => !p) }}
                className="flex items-center gap-1.5 btn-secondary text-sm py-2">
                <Link2 size={14} /> Add Meeting Link
              </button>
            )}
            <button onClick={() => onComplete(session.id)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-accent/10 border border-brand-accent/30 text-brand-accent text-sm font-medium hover:bg-brand-accent hover:text-white transition-all">
              <CheckCircle size={14} /> Mark Complete
            </button>
            <button onClick={() => onCancel(session.id)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-gray-200 dark:border-white/10 text-brand-muted hover:border-red-300 hover:text-red-400 text-sm transition-all">
              <XCircle size={14} /> Cancel
            </button>
          </div>
        </div>
      )}
    </motion.div>
  )
}

export default function SessionsPage() {
  const { refreshUser } = useAuth()
  const location = useLocation()
  const scheduleWith = location.state?.scheduleWith

  const [sessions, setSessions] = useState([])
  const [partners, setPartners] = useState([])
  const [showModal, setShowModal] = useState(Boolean(scheduleWith))
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const [sessRes, connRes] = await Promise.all([
          sessionService.getSessions(),
          connectionService.getConnections().catch(() => ({ data: [] })),
        ])
        setSessions(sessRes.data || [])
        setPartners((connRes.data || []).map(c => c.connectedUser).filter(Boolean))
      } catch {
        setSessions([])
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const handleComplete = async (id) => {
    try {
      await sessionService.completeSession(id)
      setSessions(prev => prev.map(s => s.id === id ? { ...s, status: 'completed' } : s))
      await refreshUser()
      toast.success('Session marked as complete! +150 XP earned!')
    } catch { toast.error('Failed to update session') }
  }

  const [confirmCancel, setConfirmCancel] = useState(null)
  const [cancelling, setCancelling] = useState(false)

  const handleConfirmCancel = async () => {
    if (!confirmCancel) return
    setCancelling(true)
    try {
      await sessionService.cancelSession(confirmCancel.id)
      setSessions(prev => prev.filter(s => s.id !== confirmCancel.id))
      toast.success('Session cancelled')
      setConfirmCancel(null)
    } catch {
      toast.error('Failed to cancel session')
    } finally {
      setCancelling(false)
    }
  }

  const handleSaveMeetLink = async (id, meetLink) => {
    try {
      const res = await sessionService.updateSession(id, { meetLink })
      setSessions(prev => prev.map(s => s.id === id ? res.data : s))
      toast.success(meetLink ? 'Meeting link saved!' : 'Meeting link removed')
    } catch {
      toast.error('Failed to save meeting link')
    }
  }

  const filtered = filter === 'all'
    ? sessions.filter(s => (s.status || '').toLowerCase() !== 'cancelled')
    : sessions.filter(s => (s.status || '').toLowerCase() === filter)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-brand-text dark:text-white">Sessions</h1>
          <p className="text-brand-muted mt-1">Manage your learning sessions and meetings.</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2 text-sm">
          <Plus size={16} /> New Session
        </button>
      </div>

      <div className="flex gap-1 p-1 bg-brand-light dark:bg-white/5 rounded-xl w-fit">
        {['all', 'scheduled', 'completed'].map(f => (
          <button key={f} onClick={() => setFilter(f)} className={`px-4 py-2 rounded-lg text-sm font-semibold capitalize transition-all ${filter === f ? 'bg-white dark:bg-[#181D35] text-brand-primary shadow-sm' : 'text-brand-muted'}`}>
            {f}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : (
        <>
          {filtered.length === 0 ? (
            <div className="text-center py-16">
              <Video size={48} className="text-brand-primary/20 mx-auto mb-3" />
              <h3 className="font-bold text-brand-text dark:text-white">No sessions</h3>
              <p className="text-brand-muted text-sm mt-1">Schedule your first session to start learning!</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {filtered.map((session, i) => (
                <motion.div
                  key={session.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                >
                  <SessionCard
                    session={session}
                    onComplete={handleComplete}
                    onCancel={() => setConfirmCancel(session)}
                    onSaveMeetLink={handleSaveMeetLink}
                  />
                </motion.div>
              ))}
            </div>
          )}
        </>
      )}

      <AnimatePresence>
        {showModal && (
          <NewSessionModal
            partners={partners}
            initialPartnerId={scheduleWith?.id || ''}
            onClose={() => setShowModal(false)}
            onCreated={(s) => setSessions(prev => [s, ...prev])}
          />
        )}
      </AnimatePresence>

      <ConfirmDialog
        open={Boolean(confirmCancel)}
        title="Cancel Session?"
        message={`Are you sure you want to cancel "${confirmCancel?.skillName || 'this session'}"?`}
        confirmText="Cancel Session"
        cancelText="Keep"
        loading={cancelling}
        onConfirm={handleConfirmCancel}
        onCancel={() => setConfirmCancel(null)}
      />
    </div>
  )
}
