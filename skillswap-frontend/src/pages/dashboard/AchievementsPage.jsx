import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Trophy, Zap, Star, Award, Users, BookOpen, Video, MessageSquare, Lock } from 'lucide-react'
import { achievementService } from '../../services/authService'
import { useAuth } from '../../context/AuthContext'

const ICON_MAP = { Video, BookOpen, Users, MessageSquare, Star, Zap, Trophy, Award }

function BadgeCard({ badge }) {
  const IconComponent = typeof badge.icon === 'string' ? (ICON_MAP[badge.icon] || Award) : (badge.icon || Award)

  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.02 }}
      className={`card relative overflow-hidden transition-all duration-300 ${badge.earned ? 'hover:shadow-brand' : 'opacity-80'}`}
    >
      {badge.earned && (
        <div className="absolute top-3 right-3">
          <span className="text-xs bg-brand-accent/10 text-brand-accent px-2 py-0.5 rounded-full font-medium">Earned</span>
        </div>
      )}

      <div className="text-center space-y-2.5 py-1">
        <div className={`w-12 h-12 rounded-xl mx-auto flex items-center justify-center ${
          badge.earned
            ? 'bg-gradient-to-br from-brand-primary to-brand-accent shadow-brand'
            : 'bg-gray-100 dark:bg-white/10'
        }`}>
          {badge.earned ? (
            <IconComponent size={22} className="text-white" />
          ) : (
            <Lock size={18} className="text-brand-muted" />
          )}
        </div>

        <div>
          <h3 className={`font-bold text-sm ${badge.earned ? 'text-brand-text dark:text-white' : 'text-brand-muted'}`}>
            {badge.title}
          </h3>
          <p className="text-xs text-brand-muted mt-0.5 leading-relaxed">{badge.desc}</p>
        </div>

        <div className="flex items-center justify-center gap-1">
          <Zap size={12} className="text-brand-primary" />
          <span className="text-xs font-bold text-brand-primary">+{badge.xp} XP</span>
        </div>

        {!badge.earned && badge.progress !== undefined && (
          <div>
            <div className="flex justify-between text-xs text-brand-muted mb-1">
              <span>Progress</span>
              <span>{badge.progress}/{badge.total}</span>
            </div>
            <div className="xp-bar">
              <motion.div
                className="xp-bar-fill"
                initial={{ width: 0 }}
                animate={{ width: `${(badge.progress / badge.total) * 100}%` }}
                transition={{ duration: 1, delay: 0.3 }}
              />
            </div>
          </div>
        )}

        {badge.earned && badge.earnedAt && (
          <p className="text-xs text-brand-muted">Earned on {badge.earnedAt}</p>
        )}
      </div>
    </motion.div>
  )
}

export default function AchievementsPage() {
  const { user } = useAuth()
  const [badges, setBadges] = useState([])
  const [xpHistory, setXpHistory] = useState([])

  const earned = badges.filter(b => b.earned)
  const totalXp = earned.reduce((sum, b) => sum + b.xp, 0)
  const level = Math.floor((user?.xp || 0) / 500) + 1

  useEffect(() => {
    const load = async () => {
      try {
        const [badgeRes, histRes] = await Promise.all([
          achievementService.getMyAchievements(),
          achievementService.getXpHistory().catch(() => ({ data: [] })),
        ])
        setBadges(badgeRes.data || [])
        setXpHistory(histRes.data || [])
      } catch {
        setBadges([])
      }
    }
    load()
  }, [])

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-brand-text dark:text-white">Achievements</h1>
        <p className="text-sm text-brand-muted mt-0.5">Track your learning milestones and earned rewards.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        {[
          { label: 'Total XP', value: user?.xp || 0, icon: Zap, color: 'text-brand-primary bg-brand-primary/10' },
          { label: 'Current Level', value: `Lv. ${level}`, icon: Trophy, color: 'text-yellow-500 bg-yellow-500/10' },
          { label: 'Badges Earned', value: `${earned.length}/${badges.length}`, icon: Award, color: 'text-brand-accent bg-brand-accent/10' },
          { label: 'XP from Badges', value: totalXp, icon: Star, color: 'text-pink-500 bg-pink-500/10' },
        ].map(({ label, value, icon: Icon, color }, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="card p-4 text-center"
          >
            <div className={`w-9 h-9 rounded-xl ${color} flex items-center justify-center mx-auto mb-2`}>
              <Icon size={16} />
            </div>
            <p className="text-lg sm:text-xl font-black text-brand-text dark:text-white">{value}</p>
            <p className="text-xs text-brand-muted mt-0.5">{label}</p>
          </motion.div>
        ))}
      </div>

      {/* Level progress */}
      <div className="card">
        <div className="flex items-center justify-between mb-2.5">
          <div>
            <h3 className="font-bold text-sm sm:text-base text-brand-text dark:text-white">Level {level} Progress</h3>
            <p className="text-xs sm:text-sm text-brand-muted">{500 - ((user?.xp || 0) % 500)} XP to reach Level {level + 1}</p>
          </div>
          <div className="text-right">
            <span className="text-xl font-black text-brand-primary">{(user?.xp || 0) % 500}</span>
            <span className="text-brand-muted text-xs">/500 XP</span>
          </div>
        </div>
        <div className="xp-bar h-2.5">
          <motion.div
            className="xp-bar-fill h-full"
            initial={{ width: 0 }}
            animate={{ width: `${((user?.xp || 0) % 500) / 5}%` }}
            transition={{ duration: 1.2 }}
          />
        </div>
      </div>

      {/* Badges */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-bold text-base sm:text-lg text-brand-text dark:text-white">Achievement Badges</h2>
          <span className="text-xs sm:text-sm text-brand-muted">{earned.length} of {badges.length} earned</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5">
          {badges.map((badge, i) => (
            <motion.div
              key={badge.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
            >
              <BadgeCard badge={badge} />
            </motion.div>
          ))}
        </div>
      </div>

      {xpHistory.length > 0 && (
        <div className="card space-y-3">
          <h2 className="font-bold text-lg text-brand-text dark:text-white">XP History</h2>
          <div className="divide-y divide-gray-100 dark:divide-white/5">
            {xpHistory.map((item, idx) => (
              <div key={idx} className="py-2.5 flex items-center justify-between text-sm">
                <span className="text-brand-text dark:text-white/85">{item.source}</span>
                <span className="font-bold text-brand-primary">+{item.xp} XP</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
