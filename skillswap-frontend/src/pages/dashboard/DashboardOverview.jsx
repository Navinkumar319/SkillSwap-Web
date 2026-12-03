import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Users, Zap, BookOpen, Video, Inbox, Trophy, ArrowRight,
  TrendingUp, Calendar, Star, Sparkles
} from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { useAuth } from '../../context/AuthContext'
import { userService } from '../../services/authService'
import Avatar from '../../components/common/Avatar'
import { SkeletonCard } from '../../components/common/LoadingSpinner'

const weeklyData = [
  { day: 'Mon', sessions: 1, xp: 80 },
  { day: 'Tue', sessions: 2, xp: 150 },
  { day: 'Wed', sessions: 1, xp: 90 },
  { day: 'Thu', sessions: 3, xp: 200 },
  { day: 'Fri', sessions: 2, xp: 160 },
  { day: 'Sat', sessions: 1, xp: 100 },
  { day: 'Sun', sessions: 0, xp: 30 },
]

function StatCard({ icon: Icon, label, value, change, color, onClick }) {
  return (
    <motion.div
      whileHover={{ y: -3 }}
      onClick={onClick}
      className={`card p-4 hover:shadow-brand transition-all duration-300 ${onClick ? 'cursor-pointer' : ''}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs text-brand-muted font-medium truncate">{label}</p>
          <p className="text-xl sm:text-2xl font-black text-brand-text dark:text-white mt-1">{value}</p>
          {change && (
            <div className="flex items-center gap-1 mt-1">
              <TrendingUp size={11} className="text-brand-accent" />
              <span className="text-[11px] text-brand-accent font-medium">{change}</span>
            </div>
          )}
        </div>
        <div className={`w-9 h-9 rounded-xl ${color} flex items-center justify-center flex-shrink-0`}>
          <Icon size={17} className="text-white" />
        </div>
      </div>
    </motion.div>
  )
}

function PartnerCard({ partner, onViewProfile }) {
  const score = partner.compatibilityScore ?? partner.matchScore ?? 0
  const partnerId = partner.userId || partner.id
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className="card hover:shadow-brand transition-all duration-300"
    >
      <div className="flex items-start gap-4">
        <Avatar user={partner} size="md" />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between">
            <div>
              <p className="font-semibold text-brand-text dark:text-white text-sm truncate">{partner.fullName}</p>
              <p className="text-xs text-brand-muted">{partner.location || 'Remote'}</p>
            </div>
            <div className="flex items-center gap-1 bg-brand-primary/10 px-2 py-1 rounded-full">
              <Sparkles size={11} className="text-brand-primary" />
              <span className="text-xs font-bold text-brand-primary">{score}%</span>
            </div>
          </div>
          <div className="mt-2 flex flex-wrap gap-1">
            {partner.teachSkills?.slice(0, 2).map(s => (
              <span key={s} className="text-xs bg-brand-accent/10 text-brand-accent px-2 py-0.5 rounded-full">Teaches {s}</span>
            ))}
          </div>
        </div>
      </div>
      <button
        onClick={() => onViewProfile(partnerId)}
        className="w-full mt-3 btn-primary text-sm py-2"
      >
        View & Connect
      </button>
    </motion.div>
  )
}

export default function DashboardOverview() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  const firstName = user?.fullName?.split(' ')[0] || 'Learner'
  const level = Math.floor((user?.xp || 0) / 500) + 1
  const xpProgress = ((user?.xp || 0) % 500) / 500 * 100
  const profileCompletion = user?.profileCompletion || 72

  useEffect(() => {
    const load = async () => {
      try {
        const res = await userService.getDashboardStats()
        setStats(res.data)
      } catch {
        setStats({
          totalConnections: 0,
          upcomingSessions: 0,
          pendingRequests: 0,
          skillsOffered: user?.teachSkills?.length || 0,
          skillsLearning: user?.learnSkills?.length || 0,
          completedSessions: user?.completedSessions || 0,
          recommendations: [],
          recentActivity: [],
        })
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [user])

  if (loading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
      </div>
    )
  }

  const statCards = [
    { icon: BookOpen, label: 'Skills to Teach', value: stats?.skillsOffered ?? 0, color: 'bg-brand-primary', to: '/dashboard/profile' },
    { icon: Zap, label: 'Total XP', value: `${user?.xp || 0}`, color: 'bg-brand-accent', to: '/dashboard/achievements' },
    { icon: Users, label: 'Connections', value: stats?.totalConnections ?? 0, color: 'bg-blue-500', to: '/dashboard/connections' },
    { icon: Video, label: 'Upcoming Sessions', value: stats?.upcomingSessions ?? 0, color: 'bg-purple-500', to: '/dashboard/sessions' },
    { icon: Inbox, label: 'Pending Requests', value: stats?.pendingRequests ?? 0, color: 'bg-orange-500', to: '/dashboard/requests' },
    { icon: Trophy, label: 'Completed Sessions', value: stats?.completedSessions ?? 0, color: 'bg-pink-500', to: '/dashboard/sessions' },
  ]

  const activityIconMap = { Video, Inbox, Zap, Sparkles, Calendar, Star }

  return (
    <div className="space-y-5">
      {/* Welcome */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      >
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-brand-text dark:text-white">
            Good day, {firstName}! 👋
          </h1>
          <p className="text-sm text-brand-muted mt-0.5">Here's what's happening with your learning journey.</p>
        </div>
        <button
          onClick={() => navigate('/dashboard/matching')}
          className="btn-primary text-sm py-2 px-4 flex items-center gap-2 self-start sm:self-auto"
        >
          <Sparkles size={15} />
          Find Matches
        </button>
      </motion.div>

      {/* Profile completion + XP */}
      <div className="grid md:grid-cols-2 gap-4">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card">
          <div className="flex items-center justify-between mb-2.5">
            <div>
              <p className="text-xs font-medium text-brand-muted">Profile Completion</p>
              <p className="text-xl font-black text-brand-text dark:text-white">{profileCompletion}%</p>
            </div>
            <button onClick={() => navigate('/dashboard/profile')} className="text-xs text-brand-primary font-medium hover:underline flex items-center gap-1">
              Complete <ArrowRight size={12} />
            </button>
          </div>
          <div className="xp-bar">
            <motion.div className="xp-bar-fill" initial={{ width: 0 }} animate={{ width: `${profileCompletion}%` }} transition={{ duration: 1.2 }} />
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="card">
          <div className="flex items-center justify-between mb-2.5">
            <div>
              <p className="text-xs font-medium text-brand-muted">Level {level} Progress</p>
              <p className="text-xl font-black text-brand-primary">{user?.xp || 0} XP</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-brand-muted">{500 - ((user?.xp || 0) % 500)} XP to Level {level + 1}</p>
              <div className="flex items-center justify-end gap-1 mt-0.5">
                <Zap size={11} className="text-brand-accent" />
                <span className="text-xs font-medium text-brand-accent">{user?.completedSessions || 0} sessions completed</span>
              </div>
            </div>
          </div>
          <div className="xp-bar">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-brand-primary to-brand-accent"
              initial={{ width: 0 }}
              animate={{ width: `${xpProgress}%` }}
              transition={{ duration: 1.2 }}
            />
          </div>
        </motion.div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {statCards.map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.05 }}
          >
            <StatCard {...card} onClick={card.to ? () => navigate(card.to) : undefined} />
          </motion.div>
        ))}
      </div>

      {/* Charts + Activity */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Weekly activity chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card lg:col-span-2"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-brand-text dark:text-white">Weekly Activity</h3>
            <span className="text-xs text-brand-muted">This week</span>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={weeklyData}>
              <defs>
                <linearGradient id="xpGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#7657F6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#7657F6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#9298AD' }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip
                contentStyle={{ background: '#181D35', border: 'none', borderRadius: 12, color: '#fff' }}
                itemStyle={{ color: '#A78BFA' }}
              />
              <Area type="monotone" dataKey="xp" stroke="#7657F6" strokeWidth={2.5} fill="url(#xpGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="card"
        >
          <h3 className="font-bold text-brand-text dark:text-white mb-4">Recent Activity</h3>
          <div className="space-y-3">
            {stats?.recentActivity?.length > 0 ? stats.recentActivity.map((item, i) => {
              const Icon = activityIconMap[item.icon] || Zap
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + i * 0.08 }}
                  className="flex items-start gap-3"
                >
                  <div className="w-8 h-8 rounded-lg bg-brand-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Icon size={14} className="text-brand-primary" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-brand-text dark:text-white leading-relaxed">{item.text}</p>
                    <p className="text-xs text-brand-muted mt-0.5">{item.time}</p>
                  </div>
                </motion.div>
              )
            }) : (
              <p className="text-xs text-brand-muted py-6 text-center">No recent activity yet.</p>
            )}
          </div>
        </motion.div>
      </div>

      {/* Recommended partners */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-brand-text dark:text-white">Recommended Learning Partners</h3>
          <button onClick={() => navigate('/dashboard/matching')} className="text-sm text-brand-primary font-medium hover:underline flex items-center gap-1">
            See all <ArrowRight size={14} />
          </button>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {stats?.recommendations?.length > 0 ? stats.recommendations.map((partner, i) => (
            <motion.div key={partner.userId || partner.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 + i * 0.1 }}>
              <PartnerCard partner={partner} onViewProfile={(id) => navigate(id ? `/dashboard/profile/${id}` : '/dashboard/matching')} />
            </motion.div>
          )) : (
            <div className="card sm:col-span-2 lg:col-span-3 text-center py-8">
              <p className="text-sm text-brand-muted mb-3">Explore Skill Matching to discover compatible skill partners.</p>
              <button onClick={() => navigate('/dashboard/matching')} className="btn-primary text-sm">Browse Matches</button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  )
}
