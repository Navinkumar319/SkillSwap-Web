import React from 'react'
import { motion } from 'framer-motion'
import { UserPlus, Search, MessageSquare, Trophy } from 'lucide-react'

const steps = [
  {
    icon: UserPlus,
    title: 'Create Your Profile',
    desc: 'Sign up and tell us what skills you have and what you want to learn. Our AI builds your learning fingerprint.',
    color: 'from-purple-500 to-brand-primary',
    num: '01',
  },
  {
    icon: Search,
    title: 'Discover Your Match',
    desc: 'Our AI engine analyzes thousands of profiles to find your ideal skill-exchange partners with a compatibility score.',
    color: 'from-brand-primary to-blue-500',
    num: '02',
  },
  {
    icon: MessageSquare,
    title: 'Connect and Learn',
    desc: 'Send a learning request, chat in real time, schedule sessions, and start exchanging knowledge today.',
    color: 'from-blue-500 to-brand-accent',
    num: '03',
  },
  {
    icon: Trophy,
    title: 'Earn Rewards',
    desc: 'Collect XP, unlock achievements, climb the leaderboard, and celebrate your learning milestones.',
    color: 'from-brand-accent to-green-400',
    num: '04',
  },
]

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24 bg-brand-light dark:bg-[#181D35]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-sm font-semibold text-brand-primary uppercase tracking-widest">Process</span>
          <h2 className="text-4xl font-extrabold text-brand-text dark:text-white mt-2">
            How <span className="text-gradient">SkillSwap</span> Works
          </h2>
          <p className="mt-4 text-brand-muted text-lg max-w-2xl mx-auto">
            Four simple steps to start your skill exchange journey and connect with the right learning partners.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step, i) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              whileHover={{ y: -6 }}
              className="relative group"
            >
              <div className="card h-full text-center space-y-4 hover:shadow-brand transition-all duration-300">
                <div className="relative mx-auto w-16 h-16">
                  <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${step.color} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                    <step.icon size={28} className="text-white" />
                  </div>
                  <span className="absolute -top-2 -right-2 w-6 h-6 bg-white dark:bg-[#181D35] border-2 border-brand-primary rounded-full text-xs font-bold text-brand-primary flex items-center justify-center">
                    {i + 1}
                  </span>
                </div>
                <h3 className="font-bold text-lg text-brand-text dark:text-white">{step.title}</h3>
                <p className="text-brand-muted text-sm leading-relaxed">{step.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
