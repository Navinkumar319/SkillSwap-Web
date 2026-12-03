import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, MapPin, GraduationCap, BookOpen, Lightbulb, Send, Heart, MessageSquare, CheckCircle2, Clock } from 'lucide-react'
import { userService, matchService, requestService, reviewService, fetchRelationshipSets, resolveRelationStatus } from '../../services/authService'
import Avatar from '../../components/common/Avatar'
import AvatarPreviewModal from '../../components/common/AvatarPreviewModal'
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
  const [showPhotoPreview, setShowPhotoPreview] = useState(false)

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
    <div className="space-y-4">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1.5 text-xs font-medium text-brand-muted hover:text-brand-primary transition-colors"
      >
        <ArrowLeft size={14} /> Back
      </button>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row items-start gap-4">
          <button
            type="button"
            onClick={() => setShowPhotoPreview(true)}
            aria-label={`View ${profile.fullName}'s photo`}
            className="flex-shrink-0 rounded-full focus:outline-none focus:ring-2 focus:ring-brand-primary/40 hover:opacity-95 transition-opacity cursor-pointer"
          >
            <Avatar user={profile} size="xl" />
          </button>
          <div className="flex-1 min-w-0 w-full">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="text-lg sm:text-xl font-extrabold text-brand-text dark:text-white truncate">{profile.fullName}</h1>
                  {profile.isOnline && <span className="w-2 h-2 rounded-full bg-brand-accent flex-shrink-0" title="Online" />}
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-brand-muted mt-0.5">
                  {profile.location && (
                    <span className="inline-flex items-center gap-1"><MapPin size={12} /> {profile.location}</span>
                  )}
                  {profile.education && (
                    <span className="inline-flex items-center gap-1"><GraduationCap size={12} /> {profile.education}</span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-1.5 flex-shrink-0">
                {matchInfo?.compatibilityScore != null && (
                  <div className="bg-brand-primary/10 text-brand-primary px-2.5 py-1 rounded-full text-xs font-black">
                    {matchInfo.compatibilityScore}% Match
                  </div>
                )}
                <button
                  onClick={handleToggleSave}
                  className={`p-1.5 rounded-lg border transition-colors ${saved ? 'text-red-500 border-red-200 bg-red-50 dark:bg-red-500/10' : 'text-brand-muted border-gray-200 dark:border-white/10 hover:text-red-400'}`}
                >
                  <Heart size={15} className={saved ? 'fill-red-500' : ''} />
                </button>
              </div>
            </div>

            {profile.bio && (
              <p className="text-brand-text dark:text-white/80 text-xs sm:text-sm leading-snug mt-2">{profile.bio}</p>
            )}

            <div className="flex flex-wrap gap-2.5 mt-3">
              {[
                { label: 'XP', value: profile.xp || 0 },
                { label: 'Sessions', value: profile.completedSessions || 0 },
                { label: 'Rating', value: profile.rating ? profile.rating.toFixed(1) : '—' },
              ].map(s => (
                <div key={s.label} className="flex items-center gap-1.5 bg-brand-light dark:bg-white/5 rounded-xl px-3 py-1.5 text-xs">
                  <span className="font-black text-brand-primary">{s.value}</span>
                  <span className="text-brand-muted">{s.label}</span>
                </div>
              ))}
            </div>

            <div className="mt-3.5 flex flex-col sm:flex-row gap-2.5">
              {(sent ? 'PENDING_SENT' : relationStatus) === 'CONNECTED' ? (
                <div className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-accent/10 text-brand-accent text-xs sm:text-sm font-semibold">
                  <CheckCircle2 size={15} /> Connected
                </div>
              ) : (sent ? 'PENDING_SENT' : relationStatus) === 'PENDING_RECEIVED' ? (
                <button
                  onClick={() => navigate('/dashboard/requests')}
                  className="btn-primary text-xs sm:text-sm py-2 px-3.5 flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <Clock size={14} /> Respond to Request
                </button>
              ) : (
                <>
                  <input
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    placeholder={`Write a quick intro to ${profile.fullName?.split(' ')[0]}...`}
                    className="input-field text-xs sm:text-sm py-2 flex-1"
                    disabled={sent || relationStatus === 'PENDING_SENT'}
                  />
                  <button
                    onClick={handleSendRequest}
                    disabled={sending || sent || relationStatus === 'PENDING_SENT'}
                    className="btn-primary text-xs sm:text-sm py-2 px-3.5 flex items-center justify-center gap-1.5 whitespace-nowrap disabled:opacity-60"
                  >
                    <Send size={13} /> {(sent || relationStatus === 'PENDING_SENT') ? '✓ Request Sent' : sending ? 'Sending...' : 'Send Request'}
                  </button>
                </>
              )}
              <button
                onClick={() => navigate('/dashboard/messages', { state: { startChatWith: profile } })}
                className="btn-secondary text-xs sm:text-sm py-2 px-3.5 flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                <MessageSquare size={13} /> Message
              </button>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="card p-4 space-y-2.5">
          <div className="flex items-center gap-2">
            <BookOpen size={16} className="text-brand-accent" />
            <h2 className="font-bold text-sm sm:text-base text-brand-text dark:text-white">Can Teach</h2>
          </div>
          {profile.teachSkills?.length ? (
            <div className="space-y-2">
              {profile.teachSkills.map(s => (
                <div key={s.id || s.name} className="p-2.5 rounded-xl bg-brand-accent/5 border border-brand-accent/20">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-xs sm:text-sm text-brand-text dark:text-white">{s.name}</span>
                    <span className="text-xs text-brand-accent font-medium">{s.level}</span>
                  </div>
                  {s.description && <p className="text-xs text-brand-muted mt-0.5">{s.description}</p>}
                </div>
              ))}
            </div>
          ) : <p className="text-xs text-brand-muted">No teaching skills listed.</p>}
        </div>

        <div className="card p-4 space-y-2.5">
          <div className="flex items-center gap-2">
            <Lightbulb size={16} className="text-brand-primary" />
            <h2 className="font-bold text-sm sm:text-base text-brand-text dark:text-white">Wants to Learn</h2>
          </div>
          {profile.learnSkills?.length ? (
            <div className="space-y-2">
              {profile.learnSkills.map(s => (
                <div key={s.id || s.name} className="p-2.5 rounded-xl bg-brand-primary/5 border border-brand-primary/20">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-xs sm:text-sm text-brand-text dark:text-white">{s.name}</span>
                    <span className="text-xs text-brand-primary font-medium">{s.level}</span>
                  </div>
                  {s.description && <p className="text-xs text-brand-muted mt-0.5">{s.description}</p>}
                </div>
              ))}
            </div>
          ) : <p className="text-xs text-brand-muted">No learning goals listed.</p>}
        </div>
      </div>

      <div className="card p-4 space-y-3">
        <h2 className="font-bold text-sm sm:text-base text-brand-text dark:text-white">Reviews ({reviews.length})</h2>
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

      <AvatarPreviewModal
        open={showPhotoPreview}
        user={profile}
        onClose={() => setShowPhotoPreview(false)}
      />
    </div>
  )
}
