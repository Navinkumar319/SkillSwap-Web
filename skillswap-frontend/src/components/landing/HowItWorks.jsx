import React from 'react'
import { motion } from 'framer-motion'
import { UserPlus, Search, MessageSquare, Trophy } from 'lucide-react'

const steps = [
  {
    icon: UserPlus,
    title: 'Create Your Profile',
    desc: 'Sign up and add the skills you can teach along with the skills you want to learn.',
    color: 'from-purple-500 to-brand-primary',
    num: '01',
  },
  {
    icon: Search,
    title: 'Find Your Learning Partner',
    desc: 'Browse learner profiles and discover compatible partners based on shared skills and availability.',
    color: 'from-brand-primary to-blue-500',
    num: '02',
  },
  {
    icon: MessageSquare,
    title: 'Connect and Learn',
    desc: 'Send a learning request, message directly, schedule sessions, and share study materials.',
    color: 'from-blue-500 to-brand-accent',
    num: '03',
  },
  {
    icon: Trophy,
    title: 'Track Your Progress',
    desc: 'Earn XP for sessions and shared materials, unlock badges, and leave partner reviews.',
    color: 'from-brand-accent to-green-400',
    num: '04',
  },
]

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-20 bg-brand-light dark:bg-[#181D35]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <span className="text-sm font-semibold text-brand-primary uppercase tracking-widest">Process</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-brand-text dark:text-white mt-2">
            How <span className="text-gradient">SkillSwap</span> Works
          </h2>
          <p className="mt-3 text-brand-muted text-base sm:text-lg max-w-2xl mx-auto">
            Four simple steps to start exchanging knowledge and learning with peers.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step, i) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              whileHover={{ y: -4 }}
              className="relative group"
            >
              <div className="card h-full text-center space-y-4 hover:shadow-brand transition-all duration-200">
                <div className="relative mx-auto w-14 h-14">
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${step.color} flex items-center justify-center shadow-md group-hover:scale-105 transition-transform duration-200`}>
                    <step.icon size={24} className="text-white" />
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
