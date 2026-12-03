import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Users, MessageSquare, Video, UserMinus, MapPin, Star, Zap } from 'lucide-react'
import { connectionService } from '../../services/authService'
import { useNavigate } from 'react-router-dom'
import Avatar from '../../components/common/Avatar'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import { SkeletonCard } from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'

export default function ConnectionsPage() {
  const navigate = useNavigate()
  const [connections, setConnections] = useState([])
  const [loading, setLoading] = useState(true)
  const [confirmRemove, setConfirmRemove] = useState(null)
  const [removing, setRemoving] = useState(false)

  useEffect(() => {
    connectionService.getConnections()
      .then(res => setConnections(res.data || []))
      .catch(() => setConnections([]))
      .finally(() => setLoading(false))
  }, [])

  const handleConfirmRemove = async () => {
    if (!confirmRemove) return
    setRemoving(true)
    try {
      await connectionService.removeConnection(confirmRemove.id)
      setConnections(prev => prev.filter(c => c.id !== confirmRemove.id))
      toast.success('Connection removed')
      setConfirmRemove(null)
    } catch {
      toast.error('Failed to remove')
    } finally {
      setRemoving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-brand-text dark:text-white">Connections</h1>
        <p className="text-brand-muted mt-1">{connections.length} learning partner{connections.length !== 1 ? 's' : ''}</p>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : connections.length === 0 ? (
        <div className="text-center py-16">
          <Users size={48} className="text-brand-primary/20 mx-auto mb-3" />
          <h3 className="font-bold text-brand-text dark:text-white">No connections yet</h3>
          <p className="text-brand-muted text-sm mt-1">Send learning requests to connect with skill partners.</p>
          <button onClick={() => navigate('/dashboard/matching')} className="btn-primary text-sm mt-4">
            Find Skill Matches
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {connections.map((conn, i) => {
            const u = conn.connectedUser
            return (
              <motion.div
                key={conn.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                whileHover={{ y: -4 }}
                className="card hover:shadow-brand transition-all"
              >
                <div
                  onClick={() => navigate(`/dashboard/profile/${u.id}`)}
                  className="flex items-start gap-3 mb-4 cursor-pointer"
                >
                  <div className="relative">
                    <Avatar user={u} size="lg" />
                    {u.isOnline && <span className="absolute bottom-0 right-0 w-3 h-3 bg-brand-accent border-2 border-white dark:border-[#181D35] rounded-full" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-brand-text dark:text-white truncate">{u.fullName}</h3>
                    <div className="flex items-center gap-1 text-xs text-brand-muted mt-0.5">
                      <MapPin size={11} />
                      <span>{u.location || 'Remote'}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex items-center gap-1">
                        <Star size={11} className="text-yellow-400 fill-yellow-400" />
                        <span className="text-xs font-medium text-brand-text dark:text-white">{u.rating ? u.rating.toFixed(1) : 'New'}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Zap size={11} className="text-brand-primary" />
                        <span className="text-xs text-brand-primary font-medium">{u.xp || 0} XP</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1 mb-4">
                  {u.teachSkills?.slice(0, 3).map(s => (
                    <span key={s} className="text-xs bg-brand-accent/10 text-brand-accent px-2 py-0.5 rounded-full">{s}</span>
                  ))}
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => navigate('/dashboard/messages', { state: { startChatWith: u } })}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-brand-primary/10 text-brand-primary hover:bg-brand-primary hover:text-white text-sm font-medium transition-all"
                  >
                    <MessageSquare size={14} /> Message
                  </button>
                  <button
                    onClick={() => navigate('/dashboard/sessions', { state: { scheduleWith: u } })}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-brand-accent/10 text-brand-accent hover:bg-brand-accent hover:text-white text-sm font-medium transition-all"
                  >
                    <Video size={14} /> Session
                  </button>
                  <button
                    onClick={() => setConfirmRemove(conn)}
                    className="p-2 rounded-xl border border-gray-200 dark:border-white/10 text-brand-muted hover:border-red-300 hover:text-red-400 transition-all"
                    title="Remove connection"
                  >
                    <UserMinus size={14} />
                  </button>
                </div>
              </motion.div>
            )
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmRemove)}
        title="Remove Connection?"
        message={`Are you sure you want to remove ${confirmRemove?.connectedUser?.fullName || 'this connection'} from your learning partners?`}
        confirmText="Remove"
        loading={removing}
        onConfirm={handleConfirmRemove}
        onCancel={() => setConfirmRemove(null)}
      />
    </div>
  )
}
