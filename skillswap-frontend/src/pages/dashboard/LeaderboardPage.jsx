import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Trophy, Zap, Crown, Medal } from 'lucide-react'
import { achievementService } from '../../services/authService'
import { useAuth } from '../../context/AuthContext'
import Avatar from '../../components/common/Avatar'
import { SkeletonCard } from '../../components/common/LoadingSpinner'

const rankColors = {
  1: 'text-yellow-400',
  2: 'text-gray-400',
  3: 'text-orange-400',
}

const rankIcons = {
  1: Crown,
  2: Trophy,
  3: Medal,
}

export default function LeaderboardPage() {
  const { user } = useAuth()
  const [period, setPeriod] = useState('weekly')
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const res = await achievementService.getLeaderboard(period)
        const normalized = (res.data || []).map(entry => ({
          ...entry,
          userObj: entry.user || {
            id: entry.userId,
            fullName: entry.fullName || 'Learner',
            avatarUrl: entry.avatarUrl,
            isMe: entry.userId === user?.id,
          },
          sessions: entry.completedSessions ?? entry.sessions ?? 0,
        }))
        setData(normalized)
      } catch {
        setData([])
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [period, user])

  const podium = data.slice(0, 3)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-brand-text dark:text-white">Leaderboard</h1>
        <p className="text-brand-muted mt-1">See how you rank against other learners on SkillSwap.</p>
      </div>

      <div className="flex gap-1 p-1 bg-brand-light dark:bg-white/5 rounded-xl w-fit">
        {['weekly', 'monthly', 'all-time'].map(p => (
          <button
            key={p}
            onClick={() => setPeriod(p)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all capitalize ${
              period === p ? 'bg-white dark:bg-[#181D35] text-brand-primary shadow-sm' : 'text-brand-muted'
            }`}
          >
            {p.replace('-', ' ')}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : data.length === 0 ? (
        <div className="card text-center py-12">
          <Trophy size={40} className="text-brand-primary/20 mx-auto mb-3" />
          <p className="text-brand-muted text-sm">No leaderboard rankings yet.</p>
        </div>
      ) : (
        <>
          {podium.length > 0 && (
            <div className="card">
              <div className="flex items-end justify-center gap-4 py-2">
                {[podium[1], podium[0], podium[2]].map((entry, i) => {
                  const heights = ['h-16', 'h-24', 'h-12']
                  const actual = i === 0 ? 2 : i === 1 ? 1 : 3
                  const color = i === 0 ? 'bg-gray-400' : i === 1 ? 'bg-yellow-400' : 'bg-orange-400'
                  if (!entry) return null
                  return (
                    <motion.div
                      key={entry.userId || entry.rank}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.12 }}
                      className="flex flex-col items-center gap-1.5"
                    >
                      <Avatar user={entry.userObj} size="md" />
                      <p className="text-xs sm:text-sm font-bold text-brand-text dark:text-white text-center">
                        {(entry.userObj.fullName || '').split(' ')[0]}
                      </p>
                      <div className="flex items-center gap-1">
                        <Zap size={12} className="text-brand-primary" />
                        <span className="text-xs font-semibold text-brand-primary">{entry.xp} XP</span>
                      </div>
                      <div className={`${heights[i]} w-14 sm:w-16 ${color} rounded-t-xl flex items-start justify-center pt-1.5`}>
                        <span className="text-white font-black text-base">{actual}</span>
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            </div>
          )}

          <div className="space-y-2">
            {data.map((entry, i) => {
              const RankIcon = rankIcons[entry.rank]
              const isMe = entry.userObj.isMe

              return (
                <motion.div
                  key={entry.userId || entry.rank}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className={`card py-3 flex items-center gap-4 ${isMe ? 'border-brand-primary bg-brand-primary/5' : ''}`}
                >
                  <div className={`w-8 text-center font-black text-lg ${rankColors[entry.rank] || 'text-brand-muted'}`}>
                    {RankIcon ? <RankIcon size={22} className="mx-auto" /> : entry.rank}
                  </div>

                  <Avatar user={entry.userObj} size="sm" />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={`font-semibold text-sm ${isMe ? 'text-brand-primary' : 'text-brand-text dark:text-white'}`}>
                        {entry.userObj.fullName} {isMe && '(You)'}
                      </span>
                      {entry.badge && (
                        <span className="text-xs bg-brand-primary/10 text-brand-primary px-2 py-0.5 rounded-full">{entry.badge}</span>
                      )}
                    </div>
                    <p className="text-xs text-brand-muted">Level {entry.level} · {entry.sessions} sessions</p>
                  </div>

                  <div className="text-right">
                    <div className="flex items-center gap-1 justify-end">
                      <Zap size={13} className="text-brand-primary" />
                      <span className="font-black text-brand-primary">{(entry.xp || 0).toLocaleString()}</span>
                    </div>
                    <p className="text-xs text-brand-muted">XP</p>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
