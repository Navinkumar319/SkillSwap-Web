import React from 'react'
import { motion } from 'framer-motion'
import { Users, Zap, Video, Heart } from 'lucide-react'

const stats = [
  { icon: Users, value: '50,000+', label: 'Registered Learners', color: 'text-brand-primary' },
  { icon: Zap, value: '10,000+', label: 'Skills Exchanged', color: 'text-brand-accent' },
  { icon: Video, value: '25,000+', label: 'Learning Sessions', color: 'text-blue-500 dark:text-blue-400' },
  { icon: Heart, value: '8,500+', label: 'Successful Matches', color: 'text-pink-500 dark:text-pink-400' },
]

export default function StatsSection() {
  return (
    <section className="py-20 bg-white dark:bg-gradient-to-br dark:from-[#101426] dark:to-[#181D35] border-y border-gray-100 dark:border-white/5 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="text-center group"
            >
              <div className="w-14 h-14 rounded-2xl bg-brand-light dark:bg-white/5 border border-gray-200/80 dark:border-white/10 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                <stat.icon size={26} className={stat.color} />
              </div>
              <div className={`text-3xl md:text-4xl font-black ${stat.color} mb-2`}>
                {stat.value}
              </div>
              <p className="text-brand-muted dark:text-white/60 text-sm font-medium">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
