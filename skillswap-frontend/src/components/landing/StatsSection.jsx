import React from 'react'
import { motion } from 'framer-motion'
import { ArrowLeftRight, MessageSquare, Calendar, FileText } from 'lucide-react'

const highlights = [
  {
    icon: ArrowLeftRight,
    title: 'Mutual Skill Swaps',
    desc: 'Teach one skill while learning another from a peer.',
    color: 'text-brand-primary',
  },
  {
    icon: MessageSquare,
    title: 'Direct Messaging',
    desc: 'Message connected partners to align on topics and goals.',
    color: 'text-brand-accent',
  },
  {
    icon: Calendar,
    title: 'Session & Task Calendar',
    desc: 'Plan meetings and keep your study tasks organized.',
    color: 'text-blue-500 dark:text-blue-400',
  },
  {
    icon: FileText,
    title: 'Shared Study Materials',
    desc: 'Post notes, links, or files for everyone or connections.',
    color: 'text-purple-500 dark:text-brand-secondary',
  },
]

export default function StatsSection() {
  return (
    <section className="py-16 bg-white dark:bg-gradient-to-br dark:from-[#101426] dark:to-[#181D35] border-y border-gray-100 dark:border-white/5 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {highlights.map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
              className="text-center"
            >
              <div className="w-12 h-12 rounded-2xl bg-brand-light dark:bg-white/5 border border-gray-200/80 dark:border-white/10 flex items-center justify-center mx-auto mb-3.5">
                <item.icon size={22} className={item.color} />
              </div>
              <h3 className="text-base font-bold text-[#20243A] dark:text-white mb-1">
                {item.title}
              </h3>
              <p className="text-brand-muted dark:text-white/60 text-sm leading-relaxed">
                {item.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
