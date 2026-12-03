import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle, XCircle, Clock, Send, Inbox, MessageSquare } from 'lucide-react'
import { requestService } from '../../services/authService'
import Avatar from '../../components/common/Avatar'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import { SkeletonCard } from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'
import { formatDistanceToNow } from 'date-fns'

function RequestCard({ request, type, onAccept, onDecline, onCancel }) {
  const person = (type === 'incoming' ? request.from : request.to) || { fullName: 'SkillSwap User', location: 'Remote' }
  const status = (request.status || 'pending').toLowerCase()
  const statusColors = {
    pending: 'text-yellow-500 bg-yellow-50 dark:bg-yellow-500/10',
    accepted: 'text-brand-accent bg-brand-accent/10',
    declined: 'text-red-400 bg-red-50 dark:bg-red-500/10',
    cancelled: 'text-gray-400 bg-gray-50 dark:bg-white/5',
  }
  const statusIcons = {
    pending: Clock,
    accepted: CheckCircle,
    declined: XCircle,
    cancelled: XCircle,
  }
  const StatusIcon = statusIcons[status] || Clock

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: type === 'incoming' ? -40 : 40 }}
      className="card hover:shadow-card transition-all"
    >
      <div className="flex items-start gap-4">
        <Avatar user={person} size="md" />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-semibold text-brand-text dark:text-white">{person.fullName}</h3>
              <p className="text-xs text-brand-muted">
                {person.location || 'Remote'}
                {request.createdAt ? ` · ${formatDistanceToNow(new Date(request.createdAt))} ago` : ''}
              </p>
            </div>
            <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold flex-shrink-0 ${statusColors[status] || statusColors.pending}`}>
              <StatusIcon size={12} />
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </div>
          </div>

          {request.message && (
            <div className="mt-3 bg-brand-light dark:bg-white/5 rounded-xl p-3">
              <div className="flex items-start gap-2">
                <MessageSquare size={14} className="text-brand-muted mt-0.5 flex-shrink-0" />
                <p className="text-sm text-brand-text dark:text-white/80 leading-relaxed">{request.message}</p>
              </div>
            </div>
          )}

          {status === 'pending' && (
            <div className="flex gap-2 mt-4">
              {type === 'incoming' ? (
                <>
                  <button
                    onClick={() => onAccept(request.id)}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-brand-accent/10 border-2 border-brand-accent text-brand-accent hover:bg-brand-accent hover:text-white text-sm font-semibold transition-all"
                  >
                    <CheckCircle size={15} /> Accept
                  </button>
                  <button
                    onClick={() => onDecline(request.id)}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-red-50 dark:bg-red-500/5 border-2 border-red-200 dark:border-red-500/30 text-red-400 hover:bg-red-500 hover:border-red-500 hover:text-white text-sm font-semibold transition-all"
                  >
                    <XCircle size={15} /> Decline
                  </button>
                </>
              ) : (
                <button
                  onClick={() => onCancel(request.id)}
                  className="flex items-center gap-1.5 py-2 px-4 rounded-xl border-2 border-gray-200 dark:border-white/10 text-brand-muted hover:border-red-300 hover:text-red-400 text-sm font-medium transition-all"
                >
                  <XCircle size={15} /> Cancel
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  )
}

export default function RequestsPage() {
  const [incoming, setIncoming] = useState([])
  const [outgoing, setOutgoing] = useState([])
  const [tab, setTab] = useState('incoming')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const [inc, out] = await Promise.all([
          requestService.getIncoming(),
          requestService.getOutgoing(),
        ])
        setIncoming(inc.data || [])
        setOutgoing(out.data || [])
      } catch {
        toast.error('Failed to load requests')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const handleAccept = async (id) => {
    try {
      await requestService.acceptRequest(id)
      setIncoming(prev => prev.map(r => r.id === id ? { ...r, status: 'accepted' } : r))
      toast.success('Request accepted! You are now connected.')
    } catch { toast.error('Failed to accept request') }
  }

  const handleDecline = async (id) => {
    try {
      await requestService.declineRequest(id)
      setIncoming(prev => prev.map(r => r.id === id ? { ...r, status: 'declined' } : r))
      toast.success('Request declined.')
    } catch { toast.error('Failed to decline request') }
  }

  const [confirmCancel, setConfirmCancel] = useState(null)
  const [cancelling, setCancelling] = useState(false)

  const handleConfirmCancel = async () => {
    if (!confirmCancel) return
    setCancelling(true)
    try {
      await requestService.cancelRequest(confirmCancel.id)
      setOutgoing(prev => prev.filter(r => r.id !== confirmCancel.id))
      toast.success('Request cancelled.')
      setConfirmCancel(null)
    } catch {
      toast.error('Failed to cancel request')
    } finally {
      setCancelling(false)
    }
  }

  const pendingIncoming = incoming.filter(r => (r.status || '').toLowerCase() === 'pending').length

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-brand-text dark:text-white">Learning Requests</h1>
        <p className="text-brand-muted mt-1">Manage your incoming and outgoing skill exchange requests.</p>
      </div>

      <div className="flex gap-1 p-1 bg-brand-light dark:bg-white/5 rounded-xl w-fit">
        {[
          { key: 'incoming', label: 'Incoming', icon: Inbox, count: pendingIncoming },
          { key: 'outgoing', label: 'Outgoing', icon: Send, count: 0 },
        ].map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all ${
              tab === t.key
                ? 'bg-white dark:bg-[#181D35] text-brand-primary shadow-sm'
                : 'text-brand-muted hover:text-brand-text dark:hover:text-white'
            }`}
          >
            <t.icon size={15} />
            {t.label}
            {t.count > 0 && (
              <span className="w-5 h-5 bg-brand-primary text-white text-xs font-bold rounded-full flex items-center justify-center">
                {t.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : (
        <AnimatePresence mode="popLayout">
          {(tab === 'incoming' ? incoming : outgoing).length === 0 ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16">
              <Inbox size={48} className="text-brand-primary/20 mx-auto mb-3" />
              <h3 className="font-bold text-brand-text dark:text-white">No requests yet</h3>
              <p className="text-brand-muted text-sm mt-1">
                {tab === 'incoming' ? 'No one has sent you a request yet.' : 'You have not sent any requests yet.'}
              </p>
            </motion.div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {(tab === 'incoming' ? incoming : outgoing).map(req => (
                <RequestCard
                  key={req.id}
                  request={req}
                  type={tab}
                  onAccept={handleAccept}
                  onDecline={handleDecline}
                  onCancel={() => setConfirmCancel(req)}
                />
              ))}
            </div>
          )}
        </AnimatePresence>
      )}

      <ConfirmDialog
        open={Boolean(confirmCancel)}
        title="Cancel Learning Request?"
        message={`Are you sure you want to cancel your request to ${confirmCancel?.to?.fullName || 'this user'}?`}
        confirmText="Cancel Request"
        cancelText="Keep"
        loading={cancelling}
        onConfirm={handleConfirmCancel}
        onCancel={() => setConfirmCancel(null)}
      />
    </div>
  )
}
