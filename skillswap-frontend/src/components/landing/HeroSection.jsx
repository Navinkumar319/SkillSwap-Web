import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Sparkles, Users, Zap, Code2, Palette, BarChart3, Terminal } from 'lucide-react'

const skillBadges = [
  { skill: 'Java Development', level: 'Expert', color: 'from-orange-400 to-red-500', icon: Code2 },
  { skill: 'UI/UX Design', level: 'Advanced', color: 'from-pink-400 to-purple-500', icon: Palette },
  { skill: 'Data Science', level: 'Intermediate', color: 'from-blue-400 to-cyan-500', icon: BarChart3 },
  { skill: 'Python', level: 'Expert', color: 'from-green-400 to-emerald-500', icon: Terminal },
]

function MatchCard() {
  return (
    <motion.div
      initial={{ scale: 0.92, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 0.4, type: 'spring', stiffness: 200 }}
      className="bg-white/90 dark:bg-white/10 backdrop-blur-xl border border-gray-200/80 dark:border-white/20 rounded-2xl p-6 shadow-glass w-full max-w-md"
    >
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <Sparkles size={16} className="text-brand-accent" />
          <span className="text-sm font-semibold text-brand-accent">AI Match Found</span>
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-brand-primary/10 text-brand-primary dark:text-brand-secondary">
          Mutual Swap
        </span>
      </div>

      <div className="flex items-center gap-4">
        <div className="text-center flex-shrink-0">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold mb-1 mx-auto">A</div>
          <p className="text-xs text-[#20243A] dark:text-white/90 font-semibold">Alex</p>
          <p className="text-xs text-brand-accent font-medium">Teaches Java</p>
        </div>

        <div className="flex-1 text-center px-2">
          <div className="w-full h-1.5 bg-brand-primary/20 rounded-full mb-1.5 overflow-hidden">
            <div className="h-full w-11/12 bg-gradient-to-r from-brand-primary to-brand-accent rounded-full" />
          </div>
          <div className="text-sm font-extrabold text-gradient">95% Match</div>
          <div className="w-full h-1.5 bg-brand-accent/20 rounded-full mt-1.5 overflow-hidden">
            <div className="h-full w-11/12 bg-gradient-to-r from-brand-accent to-brand-primary rounded-full" />
          </div>
        </div>

        <div className="text-center flex-shrink-0">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center text-white font-bold mb-1 mx-auto">S</div>
          <p className="text-xs text-[#20243A] dark:text-white/90 font-semibold">Sarah</p>
          <p className="text-xs text-brand-primary dark:text-brand-secondary font-medium">Teaches Design</p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="bg-brand-primary/10 dark:bg-brand-primary/20 rounded-xl px-3 py-2 text-center">
          <p className="text-[11px] text-brand-muted dark:text-white/60">Alex Learns</p>
          <p className="text-xs font-semibold text-brand-primary dark:text-brand-secondary mt-0.5">UI/UX Design</p>
        </div>
        <div className="bg-brand-accent/10 dark:bg-brand-accent/20 rounded-xl px-3 py-2 text-center">
          <p className="text-[11px] text-brand-muted dark:text-white/60">Sarah Learns</p>
          <p className="text-xs font-semibold text-brand-accent mt-0.5">Java Dev</p>
        </div>
      </div>
    </motion.div>
  )
}

export default function HeroSection() {
  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center overflow-hidden bg-gradient-to-br from-[#F4F5FA] via-white to-[#EDE9FE] dark:from-[#101426] dark:via-[#181D35] dark:to-[#1a1040] pt-24 pb-16 transition-colors duration-300"
    >
      {/* Animated background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          animate={{ scale: [1, 1.15, 1], opacity: [0.25, 0.4, 0.25] }}
          transition={{ repeat: Infinity, duration: 8, ease: 'easeInOut' }}
          className="absolute -top-40 -right-40 w-96 h-96 bg-brand-primary/20 rounded-full blur-3xl"
        />
        <motion.div
          animate={{ scale: [1.15, 1, 1.15], opacity: [0.2, 0.35, 0.2] }}
          transition={{ repeat: Infinity, duration: 10, ease: 'easeInOut' }}
          className="absolute -bottom-40 -left-40 w-96 h-96 bg-brand-accent/20 rounded-full blur-3xl"
        />
        <div
          className="absolute inset-0 opacity-[0.04] dark:opacity-[0.06]"
          style={{
            backgroundImage: 'linear-gradient(rgba(118,87,246,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(118,87,246,0.6) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }}
        />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left: Text */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="space-y-6"
          >
            <div className="inline-flex items-center gap-2 bg-brand-primary/10 dark:bg-brand-primary/20 border border-brand-primary/25 text-brand-primary dark:text-brand-secondary px-4 py-2 rounded-full text-sm font-semibold">
              <Sparkles size={14} />
              AI-Powered Skill Exchange Platform
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#20243A] dark:text-white leading-tight">
              Your Skills Are{' '}
              <span className="text-gradient">Worth Sharing.</span>
            </h1>

            <p className="text-base sm:text-lg text-[#5C637C] dark:text-white/70 leading-relaxed max-w-lg">
              Learn something new. Teach what you know. Connect with people who help you grow. SkillSwap uses AI to find your perfect learning partner.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link to="/register">
                <motion.button
                  whileHover={{ scale: 1.03, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  className="btn-primary flex items-center gap-2 text-base"
                >
                  Find Your Learning Partner
                  <ArrowRight size={18} />
                </motion.button>
              </Link>
              <a href="#explore-skills">
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className="btn-secondary dark:text-white dark:border-white/30 dark:hover:bg-white/10 dark:hover:border-white/60 text-base"
                >
                  Explore Skills
                </motion.button>
              </a>
            </div>

            {/* Stats row */}
            <div className="flex flex-wrap gap-6 pt-3">
              {[
                { icon: Users, value: '50K+', label: 'Learners' },
                { icon: Zap, value: '10K+', label: 'Skills Exchanged' },
                { icon: Sparkles, value: '95%', label: 'Match Rate' },
              ].map(({ icon: Icon, value, label }) => (
                <div key={label} className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-brand-primary/10 dark:bg-brand-primary/20 flex items-center justify-center">
                    <Icon size={16} className="text-brand-primary dark:text-brand-secondary" />
                  </div>
                  <div>
                    <p className="text-[#20243A] dark:text-white font-bold text-sm leading-tight">{value}</p>
                    <p className="text-brand-muted dark:text-white/50 text-xs">{label}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right: Match Card + Neat Skill Pills Grid */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex flex-col items-center gap-5"
          >
            <MatchCard />

            <div className="grid grid-cols-2 gap-3 w-full max-w-md">
              {skillBadges.map(({ skill, level, color, icon: Icon }, i) => (
                <motion.div
                  key={skill}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 + i * 0.1 }}
                  whileHover={{ y: -3 }}
                  className="bg-white/90 dark:bg-white/5 backdrop-blur-md border border-gray-200/80 dark:border-white/15 rounded-xl px-3.5 py-2.5 shadow-card flex items-center gap-3"
                >
                  <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${color} flex items-center justify-center flex-shrink-0 text-white`}>
                    <Icon size={17} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#20243A] dark:text-white truncate">{skill}</p>
                    <p className="text-[11px] text-brand-muted dark:text-white/60">{level}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
