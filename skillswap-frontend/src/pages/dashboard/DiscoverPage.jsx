import React, { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Search, MapPin, Star, Zap, Send, Sparkles, Users, CheckCircle2, MessageSquare, Clock } from 'lucide-react'
import { matchService, requestService, skillService, fetchRelationshipSets, resolveRelationStatus } from '../../services/authService'
import Avatar from '../../components/common/Avatar'
import { SkeletonCard } from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'

function PersonCard({ person, relationStatus, onRequest, onView, onMessage, onRespond }) {
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const personId = person.userId || person.id
  const learnList = person.wantToLearn || person.learnSkills || []
  const score = person.compatibilityScore ?? person.matchScore
  const status = sent ? 'PENDING_SENT' : (relationStatus || 'NONE')

  const handleRequest = async (e) => {
    e.stopPropagation()
    setSending(true)
    try {
      await requestService.sendRequest(personId, `Hi ${person.fullName.split(' ')[0]}! I'd love to exchange skills with you.`)
      setSent(true)
      toast.success('Request sent!')
      onRequest?.(personId)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send request')
    } finally {
      setSending(false)
    }
  }

  return (
    <motion.div
      whileHover={{ y: -4 }}
      onClick={() => onView(personId)}
      className="card hover:shadow-brand transition-all duration-300 group cursor-pointer flex flex-col justify-between"
    >
      <div>
        <div className="flex items-start gap-4 mb-4">
          <div className="relative">
            <Avatar user={person} size="lg" />
            {person.isOnline && <span className="absolute bottom-0 right-0 w-3 h-3 bg-brand-accent border-2 border-white dark:border-[#181D35] rounded-full" />}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-bold text-brand-text dark:text-white truncate">{person.fullName}</h3>
                <div className="flex items-center gap-1.5 text-brand-muted text-xs mt-0.5">
                  <MapPin size={11} />
                  <span>{person.location || 'Remote'}</span>
                </div>
              </div>
              {score != null && (
                <div className="flex items-center gap-1 bg-brand-primary/10 px-2 py-1 rounded-full">
                  <Sparkles size={11} className="text-brand-primary" />
                  <span className="text-xs font-bold text-brand-primary">{score}%</span>
                </div>
              )}
            </div>
            <div className="flex items-center gap-1 mt-1">
              <Star size={11} className="text-yellow-400 fill-yellow-400" />
              <span className="text-xs font-medium text-brand-text dark:text-white">{person.rating ? person.rating.toFixed(1) : 'New'}</span>
              <span className="text-brand-muted mx-1">·</span>
              <Zap size={11} className="text-brand-primary" />
              <span className="text-xs text-brand-primary font-medium">{person.xp || 0} XP</span>
            </div>
          </div>
        </div>

        {person.bio && <p className="text-sm text-brand-muted mb-3 line-clamp-2 leading-relaxed">{person.bio}</p>}

        <div className="space-y-2 mb-4">
          {person.teachSkills?.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs text-brand-muted">Teaches:</span>
              {person.teachSkills.slice(0, 3).map(s => (
                <span key={s} className="text-xs bg-brand-accent/10 text-brand-accent px-2 py-0.5 rounded-full">{s}</span>
              ))}
            </div>
          )}
          {learnList.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs text-brand-muted">Learns:</span>
              {learnList.slice(0, 3).map(s => (
                <span key={s} className="text-xs bg-brand-primary/10 text-brand-primary px-2 py-0.5 rounded-full">{s}</span>
              ))}
            </div>
          )}
        </div>
      </div>

      {status === 'CONNECTED' ? (
        <div className="flex gap-2">
          <div className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-sm font-semibold bg-brand-accent/10 text-brand-accent">
            <CheckCircle2 size={14} /> Connected
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation()
              onMessage(person)
            }}
            className="px-3.5 py-2 rounded-xl bg-brand-primary/10 text-brand-primary hover:bg-brand-primary hover:text-white text-sm font-semibold flex items-center gap-1.5 transition-all"
          >
            <MessageSquare size={14} /> Message
          </button>
        </div>
      ) : status === 'PENDING_RECEIVED' ? (
        <button
          onClick={(e) => {
            e.stopPropagation()
            onRespond()
          }}
          className="w-full flex items-center justify-center gap-2 py-2 rounded-xl text-sm font-semibold bg-brand-primary/10 text-brand-primary hover:bg-brand-primary hover:text-white transition-all"
        >
          <Clock size={14} /> Respond to Request
        </button>
      ) : (
        <button
          onClick={handleRequest}
          disabled={sending || status === 'PENDING_SENT'}
          className={`w-full flex items-center justify-center gap-2 py-2 rounded-xl text-sm font-semibold transition-all ${
            status === 'PENDING_SENT'
              ? 'bg-brand-accent/10 text-brand-accent cursor-default'
              : 'btn-primary'
          }`}
        >
          {sending ? 'Sending...' : status === 'PENDING_SENT' ? '✓ Request Sent' : <><Send size={14} /> Send Request</>}
        </button>
      )}
    </motion.div>
  )
}

export default function DiscoverPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [people, setPeople] = useState([])
  const [relSets, setRelSets] = useState({ connectedIds: new Set(), sentIds: new Set(), receivedIds: new Set() })
  const [search, setSearch] = useState(() => searchParams.get('q') || '')
  const [category, setCategory] = useState('All')
  const [categories, setCategories] = useState([])
  const [onlineOnly, setOnlineOnly] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchRelationshipSets().then(setRelSets)
    skillService.getCategories()
      .then(res => setCategories(Array.isArray(res.data) ? res.data.filter(Boolean) : []))
      .catch(() => {})
  }, [])

  useEffect(() => {
    const q = searchParams.get('q')
    if (q !== null) setSearch(q)
  }, [searchParams])

  useEffect(() => {
    const timer = setTimeout(async () => {
      setLoading(true)
      try {
        const res = await matchService.discoverPeople({
          query: search,
          category: category === 'All' ? '' : category,
          onlineOnly,
        })
        const data = res.data?.content || res.data || []
        setPeople(data)
      } catch {
        setPeople([])
      } finally {
        setLoading(false)
      }
    }, 250)
    return () => clearTimeout(timer)
  }, [search, category, onlineOnly])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-brand-text dark:text-white">Discover People</h1>
        <p className="text-brand-muted mt-1">Browse and connect with learners and teachers on SkillSwap.</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-muted" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name, location, or skill..."
            className="input-field pl-10"
          />
        </div>
        {categories.length > 0 && (
          <select
            value={category}
            onChange={e => setCategory(e.target.value)}
            className="px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-white/10 bg-white dark:bg-[#181D35] text-brand-text dark:text-white text-sm"
          >
            {['All', ...categories].map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        )}
        <button
          onClick={() => setOnlineOnly(p => !p)}
          className={`px-4 py-3 rounded-xl border-2 text-sm font-medium transition-all ${
            onlineOnly
              ? 'border-brand-accent bg-brand-accent/10 text-brand-accent'
              : 'border-gray-200 dark:border-white/10 text-brand-muted hover:border-brand-primary'
          }`}
        >
          Online Only
        </button>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : people.length === 0 ? (
        <div className="text-center py-16">
          <Users size={48} className="text-brand-primary/20 mx-auto mb-3" />
          <h3 className="font-bold text-brand-text dark:text-white">No matching learners found</h3>
          <p className="text-brand-muted text-sm mt-1">Try clearing your search or switching categories.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {people.map((person, i) => {
            const personId = person.userId || person.id
            const relationStatus = resolveRelationStatus(person, relSets)
            return (
              <motion.div key={personId} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <PersonCard
                  person={person}
                  relationStatus={relationStatus}
                  onRequest={(id) => setRelSets(prev => ({ ...prev, sentIds: new Set(prev.sentIds).add(id) }))}
                  onView={(id) => navigate(`/dashboard/profile/${id}`)}
                  onMessage={(p) => navigate('/dashboard/messages', {
                    state: { startChatWith: { id: personId, fullName: p.fullName, avatarUrl: p.avatarUrl, isOnline: p.isOnline } },
                  })}
                  onRespond={() => navigate('/dashboard/requests')}
                />
              </motion.div>
            )
          })}
        </div>
      )}
    </div>
  )
}
