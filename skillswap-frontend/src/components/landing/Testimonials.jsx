import React from 'react'
import { motion } from 'framer-motion'
import { Code2, Palette, GraduationCap, Compass } from 'lucide-react'

const audiences = [
  {
    title: 'Students & Developers',
    role: 'Practice coding through peer mentoring',
    icon: Code2,
    color: 'from-purple-500 to-brand-primary',
    desc: 'Share programming fundamentals like Java or Python while learning frontend design, communication, or a new framework.',
  },
  {
    title: 'Designers & Creators',
    role: 'Trade creative craft for technical skills',
    icon: Palette,
    color: 'from-pink-500 to-purple-500',
    desc: 'Help peers with UI/UX, wireframes, or visual design in exchange for hands-on development or data skills.',
  },
  {
    title: 'Career Switchers',
    role: 'Learn practically with structured sessions',
    icon: Compass,
    color: 'from-blue-500 to-brand-accent',
    desc: 'Turn skills from your current background into opportunities to learn what you need for your next step.',
  },
  {
    title: 'Lifelong Learners',
    role: 'Stay consistent with real accountability',
    icon: GraduationCap,
    color: 'from-brand-accent to-teal-500',
    desc: 'Schedule regular 1-on-1 exchanges, share notes, and track study milestones alongside fellow learners.',
  },
]

export default function Testimonials() {
  return (
    <section id="community" className="py-20 bg-brand-light dark:bg-[#101426] transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <span className="text-sm font-semibold text-brand-primary uppercase tracking-widest">Community</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-brand-text dark:text-white mt-2">
            Who <span className="text-gradient">SkillSwap</span> Is For
          </h2>
          <p className="mt-3 text-brand-muted text-base sm:text-lg max-w-2xl mx-auto">
            Designed for anyone ready to share practical knowledge and learn directly from peers.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {audiences.map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
              whileHover={{ y: -4 }}
              className="card hover:shadow-brand transition-all duration-200"
            >
              <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center text-white mb-4`}>
                <item.icon size={20} />
              </div>
              <h3 className="font-bold text-brand-text dark:text-white text-base">{item.title}</h3>
              <p className="text-xs font-medium text-brand-primary mt-0.5 mb-2.5">{item.role}</p>
              <p className="text-sm text-brand-muted leading-relaxed">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
