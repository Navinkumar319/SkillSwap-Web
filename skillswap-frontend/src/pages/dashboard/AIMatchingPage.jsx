import React, { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, Bot, MapPin, Star, Zap, BookOpen, Lightbulb, Send, Heart, Info, ChevronRight, CheckCircle2, MessageSquare, Clock } from 'lucide-react'
import { matchService, requestService, fetchRelationshipSets, resolveRelationStatus } from '../../services/authService'
import Avatar from '../../components/common/Avatar'
import { SkeletonCard } from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'

function CompatibilityBar({ label, value, color }) {
  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span className="text-brand-muted">{label}</span>
        <span className="font-semibold text-brand-text dark:text-white">{value}%</span>
      </div>
      <div className="h-1.5 bg-gray-100 dark:bg-white/10 rounded-full overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${color}`}
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 1, delay: 0.3 }}
        />
      </div>
    </div>
  )
}

function MatchCard({ match, relationStatus, onRequest, onViewProfile, onMessage, onRespond }) {
  const [expanded, setExpanded] = useState(false)
  const [requesting, setRequesting] = useState(false)
  const [sent, setSent] = useState(false)
  const [saved, setSaved] = useState(match.saved || false)
  const [message, setMessage] = useState('')
  const status = sent ? 'PENDING_SENT' : (relationStatus || 'NONE')

  const handleRequest = async () => {
    if (!message.trim()) { toast.error('Add a message to your request'); return }
    setRequesting(true)
    try {
      await requestService.sendRequest(match.userId, message)
      setSent(true)
      toast.success('Learning request sent!')
      setExpanded(false)
      onRequest(match.userId)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send request')
    } finally {
      setRequesting(false)
    }
  }

  const handleSave = async () => {
    try {
      if (saved) {
        await matchService.unsaveProfile(match.userId)
        setSaved(false)
      } else {
        await matchService.saveProfile(match.userId)
        setSaved(true)
        toast.success('Profile saved!')
      }
    } catch {}
  }

  const scoreColor =
    match.compatibilityScore >= 80 ? 'text-brand-accent' :
    match.compatibilityScore >= 60 ? 'text-brand-primary' : 'text-yellow-500'

  return (
    <motion.div
      layout
      whileHover={{ y: -3 }}
      className="card p-4 hover:shadow-brand transition-all duration-300 flex flex-col justify-between"
    >
      <div>
        {/* Header */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <Avatar user={{ fullName: match.fullName, avatarUrl: match.avatarUrl }} size="md" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h3 className="font-bold text-sm sm:text-base text-brand-text dark:text-white truncate">{match.fullName}</h3>
                {match.isOnline && <span className="w-2 h-2 rounded-full bg-brand-accent flex-shrink-0" />}
              </div>
              <div className="flex items-center gap-2 text-brand-muted text-xs mt-0.5 flex-wrap">
                <span className="inline-flex items-center gap-1">
                  <MapPin size={11} />
                  {match.location || 'Remote'}
                </span>
                <span>·</span>
                <span className="inline-flex items-center gap-1">
                  <Star size={11} className="text-yellow-400 fill-yellow-400" />
                  <span className="font-medium text-brand-text dark:text-white">{match.rating?.toFixed(1) || 'New'}</span>
                  <span>({match.reviewCount || 0})</span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            <div className="flex items-center gap-1 bg-brand-primary/10 px-2.5 py-1 rounded-full">
              <Sparkles size={12} className="text-brand-primary" />
              <span className={`text-xs font-black ${scoreColor}`}>{match.compatibilityScore}%</span>
            </div>
            <button onClick={handleSave} className={`p-1.5 rounded-lg transition-colors ${saved ? 'text-red-500 bg-red-50 dark:bg-red-500/10' : 'text-brand-muted hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10'}`}>
              <Heart size={15} className={saved ? 'fill-red-500' : ''} />
            </button>
          </div>
        </div>

        {/* Match explanation */}
        <div className="bg-brand-primary/5 border border-brand-primary/15 rounded-xl p-2.5 mb-3">
          <div className="flex items-center gap-1.5 mb-0.5">
            <Info size={12} className="text-brand-primary" />
            <span className="text-[11px] font-semibold text-brand-primary">Why you match</span>
          </div>
          <p className="text-xs text-brand-muted leading-snug line-clamp-2">{match.matchExplanation}</p>
        </div>

        {/* Skills exchange */}
        <div className="grid grid-cols-2 gap-2.5 mb-3">
          <div className="bg-brand-accent/5 border border-brand-accent/15 rounded-xl p-2.5">
            <div className="flex items-center gap-1 mb-1.5">
              <BookOpen size={12} className="text-brand-accent" />
              <span className="text-[11px] font-semibold text-brand-accent">Can Teach You</span>
            </div>
            <div className="flex flex-wrap gap-1">
              {match.teachSkills?.length > 0 ? match.teachSkills.map(s => (
                <span key={s} className="text-[11px] bg-brand-accent/10 text-brand-accent px-2 py-0.5 rounded-full">{s}</span>
              )) : <span className="text-[11px] text-brand-muted italic">None listed</span>}
            </div>
          </div>
          <div className="bg-brand-primary/5 border border-brand-primary/15 rounded-xl p-2.5">
            <div className="flex items-center gap-1 mb-1.5">
              <Lightbulb size={12} className="text-brand-primary" />
              <span className="text-[11px] font-semibold text-brand-primary">Wants to Learn</span>
            </div>
            <div className="flex flex-wrap gap-1">
              {match.wantToLearn?.length > 0 ? match.wantToLearn.map(s => (
                <span key={s} className="text-[11px] bg-brand-primary/10 text-brand-primary px-2 py-0.5 rounded-full">{s}</span>
              )) : <span className="text-[11px] text-brand-muted italic">None listed</span>}
            </div>
          </div>
        </div>

        {/* Compatibility breakdown */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 mb-3">
          <CompatibilityBar label="Skill Match" value={match.skillScore ?? 0} color="bg-brand-primary" />
          <CompatibilityBar label="Mutual Exchange" value={match.mutualScore ?? 0} color="bg-brand-accent" />
          <CompatibilityBar label="Availability" value={match.availabilityScore ?? 0} color="bg-blue-400" />
          <CompatibilityBar label="Learning Level" value={match.levelScore ?? 0} color="bg-purple-400" />
        </div>

        {/* Stats */}
        <div className="flex items-center justify-around py-1.5 px-2.5 rounded-xl bg-gray-50 dark:bg-white/5 mb-3 text-xs">
          <div className="flex items-center gap-1">
            <Zap size={13} className="text-brand-primary" />
            <span className="font-bold text-brand-text dark:text-white">{match.xp || 0}</span>
            <span className="text-brand-muted">XP</span>
          </div>
          <span className="text-gray-300 dark:text-white/10">|</span>
          <div className="flex items-center gap-1">
            <Star size={13} className="text-yellow-400" />
            <span className="font-bold text-brand-text dark:text-white">{match.completedSessions || 0}</span>
            <span className="text-brand-muted">Sessions</span>
          </div>
          <span className="text-gray-300 dark:text-white/10">|</span>
          <div className="flex items-center gap-1">
            <BookOpen size={13} className="text-brand-accent" />
            <span className="font-bold text-brand-text dark:text-white">{match.skillsCount || 0}</span>
            <span className="text-brand-muted">Skills</span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <AnimatePresence>
        {status === 'CONNECTED' ? (
          <div className="flex gap-2">
            <button
              onClick={() => onMessage(match)}
              className="flex-1 bg-brand-accent/10 text-brand-accent hover:bg-brand-accent hover:text-white rounded-xl text-sm py-2 font-semibold flex items-center justify-center gap-1.5 transition-all"
            >
              <CheckCircle2 size={14} /> Connected · <MessageSquare size={14} /> Message
            </button>
            <button
              onClick={() => onViewProfile(match.userId)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl border-2 border-gray-200 dark:border-white/10 text-brand-muted hover:border-brand-primary hover:text-brand-primary transition-all text-sm"
            >
              View Profile <ChevronRight size={14} />
            </button>
          </div>
        ) : status === 'PENDING_RECEIVED' ? (
          <div className="flex gap-2">
            <button
              onClick={onRespond}
              className="flex-1 bg-brand-primary/10 text-brand-primary hover:bg-brand-primary hover:text-white rounded-xl text-sm py-2 font-semibold flex items-center justify-center gap-1.5 transition-all"
            >
              <Clock size={14} /> Respond to Request
            </button>
            <button
              onClick={() => onViewProfile(match.userId)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl border-2 border-gray-200 dark:border-white/10 text-brand-muted hover:border-brand-primary hover:text-brand-primary transition-all text-sm"
            >
              View Profile <ChevronRight size={14} />
            </button>
          </div>
        ) : status === 'PENDING_SENT' ? (
          <div className="flex gap-2">
            <button
              disabled
              className="flex-1 bg-brand-accent/10 text-brand-accent rounded-xl text-sm py-2 font-semibold cursor-default"
            >
              ✓ Request Sent
            </button>
            <button
              onClick={() => onViewProfile(match.userId)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl border-2 border-gray-200 dark:border-white/10 text-brand-muted hover:border-brand-primary hover:text-brand-primary transition-all text-sm"
            >
              View Profile <ChevronRight size={14} />
            </button>
          </div>
        ) : !expanded ? (
          <div className="flex gap-2">
            <button
              onClick={() => setExpanded(true)}
              className="flex-1 btn-primary text-sm py-2 flex items-center justify-center gap-1.5"
            >
              <Send size={14} />
              Send Request
            </button>
            <button
              onClick={() => onViewProfile(match.userId)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl border-2 border-gray-200 dark:border-white/10 text-brand-muted hover:border-brand-primary hover:text-brand-primary transition-all text-sm"
            >
              View Profile <ChevronRight size={14} />
            </button>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-3"
          >
            <textarea
              value={message}
              onChange={e => setMessage(e.target.value)}
              placeholder={`Hey ${match.fullName?.split(' ')[0]}, I noticed you can teach ${match.teachSkills?.[0]} and I know ${match.wantToLearn?.[0]}. Would you like to exchange skills?`}
              rows={3}
              className="input-field resize-none text-sm"
            />
            <div className="flex gap-2">
              <button onClick={handleRequest} disabled={requesting} className="flex-1 btn-primary text-sm py-2 flex items-center justify-center gap-1.5">
                {requesting ? (
                  <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.9, ease: 'linear' }} className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full" />
                ) : (
                  <><Send size={14} /> Send</>
                )}
              </button>
              <button onClick={() => setExpanded(false)} className="px-4 py-2 rounded-xl border-2 border-gray-200 dark:border-white/10 text-brand-muted hover:border-red-300 hover:text-red-400 text-sm transition-all">
                Cancel
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default function AIMatchingPage() {
  const navigate = useNavigate()
  const [matches, setMatches] = useState([])
  const [relSets, setRelSets] = useState({ connectedIds: new Set(), sentIds: new Set(), receivedIds: new Set() })
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [hasMore, setHasMore] = useState(true)
  const [minScore, setMinScore] = useState(0)

  useEffect(() => {
    fetchRelationshipSets().then(setRelSets)
  }, [])

  const loadMatches = useCallback(async (targetPage = page) => {
    setLoading(true)
    try {
      const res = await matchService.getMatches(targetPage)
      const data = res.data?.content || res.data || []
      setMatches(prev => targetPage === 0 ? data : [...prev, ...data])
      setHasMore(data.length >= 10)
    } catch {
      if (targetPage === 0) setMatches([])
      setHasMore(false)
    } finally {
      setLoading(false)
    }
  }, [page])

  useEffect(() => {
    loadMatches(page)
  }, [page, loadMatches])

  const handleRequestSent = (userId) => {
    setRelSets(prev => ({ ...prev, sentIds: new Set(prev.sentIds).add(userId) }))
  }

  const displayedMatches = minScore > 0
    ? matches.filter(m => m.compatibilityScore >= minScore)
    : matches

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <Sparkles size={20} className="text-brand-primary" />
            <h1 className="text-xl sm:text-2xl font-extrabold text-brand-text dark:text-white">Skill Matching</h1>
          </div>
          <p className="text-sm text-brand-muted">Personalized recommendations based on your skills and goals.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={minScore}
            onChange={e => setMinScore(Number(e.target.value))}
            className="px-3 py-1.5 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-[#181D35] text-brand-text dark:text-white text-xs sm:text-sm"
          >
            <option value={0}>All Matches</option>
            <option value={60}>60%+ Compatibility</option>
            <option value={80}>80%+ Top Matches</option>
          </select>
          <button
            onClick={() => navigate('/dashboard/ai-assistant')}
            className="btn-secondary text-xs sm:text-sm py-1.5 px-3.5 flex items-center gap-1.5"
          >
            <Bot size={14} /> Ask AI Coach
          </button>
          <button
            onClick={() => {
              if (page === 0) loadMatches(0)
              else setPage(0)
            }}
            className="btn-primary text-xs sm:text-sm py-1.5 px-3.5 flex items-center gap-1.5"
          >
            <Sparkles size={14} /> Refresh Matches
          </button>
        </div>
      </div>

      {/* How scoring works */}
      <div className="card p-3.5 bg-gradient-to-r from-brand-primary/5 to-brand-accent/5 border border-brand-primary/20">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-brand-primary/15 flex items-center justify-center flex-shrink-0">
            <Sparkles size={16} className="text-brand-primary" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-semibold text-sm text-brand-text dark:text-white">How Our AI Scoring Works</h3>
              {matches.some(m => m.aiPowered) && (
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-brand-accent/15 text-brand-accent">
                  Groq AI Active
                </span>
              )}
            </div>
            <p className="text-xs text-brand-muted leading-snug mt-0.5">
              Weighted match from MongoDB users:
              <span className="font-medium text-brand-primary"> Skill Match (50%)</span> +
              <span className="font-medium text-brand-accent"> Mutual Exchange (25%)</span> +
              <span className="font-medium text-blue-400"> Availability (15%)</span> +
              <span className="font-medium text-purple-400"> Level Fit (10%)</span>
              {matches.some(m => m.aiPowered) ? ' · enhanced semantically with Groq AI.' : '.'}
            </p>
          </div>
        </div>
      </div>

      {/* Matches grid */}
      {loading && page === 0 ? (
        <div className="grid md:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : (
        <>
          {displayedMatches.length === 0 ? (
            <div className="card text-center py-12">
              <Sparkles size={40} className="text-brand-primary/30 mx-auto mb-3" />
              <h3 className="text-base font-bold text-brand-text dark:text-white mb-1">No matches found yet</h3>
              <p className="text-brand-muted text-sm">Complete your profile and add more skills to improve matching.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {displayedMatches.map((match, i) => (
                <motion.div
                  key={match.userId}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <MatchCard
                    match={match}
                    relationStatus={resolveRelationStatus(match, relSets)}
                    onRequest={handleRequestSent}
                    onViewProfile={(id) => navigate(`/dashboard/profile/${id}`)}
                    onMessage={(m) => navigate('/dashboard/messages', {
                      state: { startChatWith: { id: m.userId, fullName: m.fullName, avatarUrl: m.avatarUrl, isOnline: m.isOnline } },
                    })}
                    onRespond={() => navigate('/dashboard/requests')}
                  />
                </motion.div>
              ))}
            </div>
          )}

          {hasMore && (
            <div className="text-center pt-4">
              <button
                onClick={() => setPage(p => p + 1)}
                disabled={loading}
                className="btn-secondary"
              >
                {loading ? 'Loading...' : 'Load More Matches'}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
