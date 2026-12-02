import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, MapPin, GraduationCap, Star, Zap, BookOpen, Lightbulb, Send, Heart, MessageSquare, CheckCircle2, Clock } from 'lucide-react'
import { userService, matchService, requestService, reviewService, fetchRelationshipSets, resolveRelationStatus } from '../../services/authService'
import Avatar from '../../components/common/Avatar'
import { PageLoader } from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'

export default function PublicProfilePage() {
  const { userId } = useParams()
  const navigate = useNavigate()
  const [profile, setProfile] = useState(null)
  const [matchInfo, setMatchInfo] = useState(null)
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [saved, setSaved] = useState(false)
  const [relationStatus, setRelationStatus] = useState('NONE')

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const [profRes, revRes] = await Promise.all([
          userService.getPublicProfile(userId),
          reviewService.getReviews(userId).catch(() => ({ data: [] })),
        ])
        setProfile(profRes.data)
        setReviews(revRes.data || [])
        try {
          const scoreRes = await matchService.getMatchScore(userId)
          setMatchInfo(scoreRes.data)
          setSaved(Boolean(scoreRes.data?.saved))
          if (scoreRes.data?.connectionStatus || scoreRes.data?.connected) {
            setRelationStatus(scoreRes.data.connectionStatus || 'CONNECTED')
          } else {
            const sets = await fetchRelationshipSets()
            setRelationStatus(resolveRelationStatus({ userId }, sets))
          }
        } catch {
          const sets = await fetchRelationshipSets()
          setRelationStatus(resolveRelationStatus({ userId }, sets))
        }
      } catch {
        toast.error('Profile not found')
        navigate('/dashboard/discover')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [userId, navigate])

  const handleSendRequest = async () => {
    setSending(true)
    try {
      const text = message.trim() || `Hi ${profile.fullName?.split(' ')[0]}! I'd love to exchange skills with you.`
      await requestService.sendRequest(userId, text)
      setSent(true)
      toast.success('Learning request sent!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not send request')
    } finally {
      setSending(false)
    }
  }

  const handleToggleSave = async () => {
    try {
      if (saved) {
        await matchService.unsaveProfile(userId)
        setSaved(false)
      } else {
        await matchService.saveProfile(userId)
        setSaved(true)
        toast.success('Profile saved!')
      }
    } catch {}
  }

  if (loading) return <PageLoader />
  if (!profile) return null

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-sm text-brand-muted hover:text-brand-primary transition-colors"
      >
        <ArrowLeft size={16} /> Back
      </button>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card">
        <div className="flex flex-col sm:flex-row items-start gap-6">
          <Avatar user={profile} size="2xl" />
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-extrabold text-brand-text dark:text-white">{profile.fullName}</h1>
                  {profile.isOnline && <span className="w-2.5 h-2.5 rounded-full bg-brand-accent" title="Online" />}
                </div>
                {profile.location && (
                  <div className="flex items-center gap-1.5 mt-1 text-brand-muted text-sm">
                    <MapPin size={14} /> <span>{profile.location}</span>
                  </div>
                )}
                {profile.education && (
                  <div className="flex items-center gap-1.5 mt-1 text-brand-muted text-sm">
                    <GraduationCap size={14} /> <span>{profile.education}</span>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2">
                {matchInfo?.compatibilityScore != null && (
                  <div className="bg-brand-primary/10 text-brand-primary px-3 py-1.5 rounded-full text-sm font-black">
                    {matchInfo.compatibilityScore}% Match
                  </div>
                )}
                <button
                  onClick={handleToggleSave}
                  className={`p-2 rounded-xl border transition-colors ${saved ? 'text-red-500 border-red-200 bg-red-50 dark:bg-red-500/10' : 'text-brand-muted border-gray-200 dark:border-white/10 hover:text-red-400'}`}
                >
                  <Heart size={18} className={saved ? 'fill-red-500' : ''} />
                </button>
              </div>
            </div>

            {profile.bio && (
              <p className="text-brand-text dark:text-white/80 text-sm leading-relaxed mt-3">{profile.bio}</p>
            )}

            <div className="flex flex-wrap gap-3 mt-4">
              {[
                { label: 'XP', value: profile.xp || 0, icon: Zap },
                { label: 'Sessions', value: profile.completedSessions || 0 },
                { label: 'Rating', value: profile.rating ? profile.rating.toFixed(1) : '—', icon: Star },
              ].map(s => (
                <div key={s.label} className="bg-brand-light dark:bg-white/5 rounded-xl px-4 py-2 text-center">
                  <p className="font-black text-brand-primary">{s.value}</p>
                  <p className="text-xs text-brand-muted">{s.label}</p>
                </div>
              ))}
            </div>

            <div className="mt-5 flex flex-col sm:flex-row gap-3">
              {(sent ? 'PENDING_SENT' : relationStatus) === 'CONNECTED' ? (
                <div className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-brand-accent/10 text-brand-accent text-sm font-semibold">
                  <CheckCircle2 size={16} /> Connected
                </div>
              ) : (sent ? 'PENDING_SENT' : relationStatus) === 'PENDING_RECEIVED' ? (
                <button
                  onClick={() => navigate('/dashboard/requests')}
                  className="btn-primary text-sm flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <Clock size={14} /> Respond to Request
                </button>
              ) : (
                <>
                  <input
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    placeholder={`Write a quick intro to ${profile.fullName?.split(' ')[0]}...`}
                    className="input-field text-sm flex-1"
                    disabled={sent || relationStatus === 'PENDING_SENT'}
                  />
                  <button
                    onClick={handleSendRequest}
                    disabled={sending || sent || relationStatus === 'PENDING_SENT'}
                    className="btn-primary text-sm flex items-center justify-center gap-2 whitespace-nowrap disabled:opacity-60"
                  >
                    <Send size={14} /> {(sent || relationStatus === 'PENDING_SENT') ? '✓ Request Sent' : sending ? 'Sending...' : 'Send Request'}
                  </button>
                </>
              )}
              <button
                onClick={() => navigate('/dashboard/messages', { state: { startChatWith: profile } })}
                className="btn-secondary text-sm flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <MessageSquare size={14} /> Message
              </button>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="card space-y-3">
          <div className="flex items-center gap-2">
            <BookOpen size={18} className="text-brand-accent" />
            <h2 className="font-bold text-brand-text dark:text-white">Can Teach</h2>
          </div>
          {profile.teachSkills?.length ? (
            <div className="space-y-2">
              {profile.teachSkills.map(s => (
                <div key={s.id || s.name} className="p-3 rounded-xl bg-brand-accent/5 border border-brand-accent/20">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-brand-text dark:text-white">{s.name}</span>
                    <span className="text-xs text-brand-accent font-medium">{s.level}</span>
                  </div>
                  {s.description && <p className="text-xs text-brand-muted mt-1">{s.description}</p>}
                </div>
              ))}
            </div>
          ) : <p className="text-sm text-brand-muted">No teaching skills listed.</p>}
        </div>

        <div className="card space-y-3">
          <div className="flex items-center gap-2">
            <Lightbulb size={18} className="text-brand-primary" />
            <h2 className="font-bold text-brand-text dark:text-white">Wants to Learn</h2>
          </div>
          {profile.learnSkills?.length ? (
            <div className="space-y-2">
              {profile.learnSkills.map(s => (
                <div key={s.id || s.name} className="p-3 rounded-xl bg-brand-primary/5 border border-brand-primary/20">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-brand-text dark:text-white">{s.name}</span>
                    <span className="text-xs text-brand-primary font-medium">{s.level}</span>
                  </div>
                  {s.description && <p className="text-xs text-brand-muted mt-1">{s.description}</p>}
                </div>
              ))}
            </div>
          ) : <p className="text-sm text-brand-muted">No learning goals listed.</p>}
        </div>
      </div>

      <div className="card space-y-4">
        <h2 className="font-bold text-brand-text dark:text-white">Reviews ({reviews.length})</h2>
        {reviews.length === 0 ? (
          <p className="text-sm text-brand-muted">No reviews yet.</p>
        ) : (
          <div className="space-y-3">
            {reviews.map(r => (
              <div key={r.id} className="p-4 rounded-xl bg-brand-light dark:bg-white/5 flex items-start gap-3">
                <Avatar user={r.from} size="sm" />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-brand-text dark:text-white">{r.from?.fullName}</span>
                    <span className="text-xs font-bold text-yellow-500">{'★'.repeat(r.rating)}</span>
                  </div>
                  {r.skill && <p className="text-xs text-brand-primary">{r.skill}</p>}
                  <p className="text-sm text-brand-muted mt-1">{r.comment}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
