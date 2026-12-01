import React from 'react'
import { motion } from 'framer-motion'
import { Brain, MessageCircle, Calendar, Award } from 'lucide-react'

const features = [
  {
    icon: Brain,
    title: 'AI-Powered Matching',
    desc: 'Our recommendation engine analyzes skill compatibility, availability, and learning styles to find your ideal partner.',
    color: 'text-brand-primary bg-brand-primary/10',
  },
  {
    icon: MessageCircle,
    title: 'Real-Time Communication',
    desc: 'Chat instantly via WebSocket-powered messaging. No delays, no email chains — just pure learning conversations.',
    color: 'text-brand-accent bg-brand-accent/10',
  },
  {
    icon: Calendar,
    title: 'Flexible Learning',
    desc: 'Schedule sessions at your convenience, track everything on your calendar, and attach your own meeting links.',
    color: 'text-blue-500 bg-blue-500/10',
  },
  {
    icon: Award,
    title: 'Gamified Experience',
    desc: 'Earn XP, unlock achievement badges, climb the leaderboard, and stay motivated throughout your learning journey.',
    color: 'text-yellow-500 bg-yellow-500/10',
  },
]

export default function WhySkillSwap() {
  return (
    <section className="py-24 bg-brand-light dark:bg-[#181D35]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="space-y-6"
          >
            <span className="text-sm font-semibold text-brand-primary uppercase tracking-widest">Why Us</span>
            <h2 className="text-4xl font-extrabold text-brand-text dark:text-white">
              Why Choose <span className="text-gradient">SkillSwap?</span>
            </h2>
            <p className="text-brand-muted text-lg leading-relaxed">
              We built more than a platform — we built a learning ecosystem where everyone's knowledge has value and every skill is worth teaching.
            </p>

            <div className="grid gap-4">
              {features.map((f, i) => (
                <motion.div
                  key={f.title}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-start gap-4 p-4 rounded-xl hover:bg-white dark:hover:bg-white/5 transition-colors"
                >
                  <div className={`w-10 h-10 rounded-xl ${f.color} flex items-center justify-center flex-shrink-0`}>
                    <f.icon size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-brand-text dark:text-white mb-1">{f.title}</h3>
                    <p className="text-brand-muted text-sm leading-relaxed">{f.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="relative"
          >
            {/* Visual representation */}
            <div className="relative bg-gradient-to-br from-brand-primary to-[#181D35] rounded-3xl p-8 overflow-hidden">
              <div className="absolute inset-0 opacity-10" style={{
                backgroundImage: 'radial-gradient(circle at 50% 50%, rgba(118,87,246,0.8) 0%, transparent 70%)',
              }} />

              {/* Match visualization */}
              <div className="relative space-y-6">
                <div className="text-center mb-6">
                  <p className="text-white/60 text-sm font-medium">AI Match Analysis</p>
                  <div className="text-5xl font-black text-white mt-1">95<span className="text-brand-accent">%</span></div>
                  <p className="text-brand-secondary text-sm">Compatibility Score</p>
                </div>

                {[
                  { label: 'Skill Compatibility', pct: 95, color: 'brand-primary' },
                  { label: 'Mutual Exchange', pct: 88, color: 'brand-accent' },
                  { label: 'Availability Match', pct: 76, color: 'blue-400' },
                  { label: 'Learning Level', pct: 90, color: 'brand-secondary' },
                ].map(({ label, pct, color }) => (
                  <div key={label}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-white/70">{label}</span>
                      <span className="text-white font-semibold">{pct}%</span>
                    </div>
                    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                      <motion.div
                        className="h-full rounded-full"
                        style={{ background: color === 'brand-primary' ? '#7657F6' : color === 'brand-accent' ? '#23CBA7' : color === 'blue-400' ? '#60a5fa' : '#A78BFA' }}
                        initial={{ width: 0 }}
                        whileInView={{ width: `${pct}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 1, delay: 0.3 }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
