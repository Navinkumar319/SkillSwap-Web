import React from 'react'
import { motion } from 'framer-motion'
import { Users, MessageCircle, Calendar, Award, BookOpen, CheckCircle2 } from 'lucide-react'

const features = [
  {
    icon: Users,
    title: 'Skill-Based Matching',
    desc: 'Discover peers ranked by skill overlap, mutual exchange fit, and weekly availability.',
    color: 'text-brand-primary bg-brand-primary/10',
  },
  {
    icon: MessageCircle,
    title: 'Direct Messaging',
    desc: 'Connect through learning requests and message your partners to plan what to study together.',
    color: 'text-brand-accent bg-brand-accent/10',
  },
  {
    icon: Calendar,
    title: 'Flexible Session Planning',
    desc: 'Schedule 1-on-1 sessions, keep track of study tasks in your calendar, and attach meeting links.',
    color: 'text-blue-500 bg-blue-500/10',
  },
  {
    icon: Award,
    title: 'Materials & Milestones',
    desc: 'Share notes or files with learners, earn XP as you complete sessions, and review partners.',
    color: 'text-yellow-500 bg-yellow-500/10',
  },
]

const workflowHighlights = [
  { label: 'Add skills you teach & want to learn', detail: 'Manage everything cleanly in your profile' },
  { label: 'Send & accept learning requests', detail: 'Connect only with people you choose' },
  { label: 'Share study materials with control', detail: 'Visible to everyone or connections only' },
  { label: 'Schedule sessions with your own link', detail: 'Track upcoming sessions on your calendar' },
]

export default function WhySkillSwap() {
  return (
    <section className="py-20 bg-brand-light dark:bg-[#181D35]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-14 items-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="space-y-6"
          >
            <div>
              <span className="text-sm font-semibold text-brand-primary uppercase tracking-widest">Why SkillSwap</span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-brand-text dark:text-white mt-2">
                Built for <span className="text-gradient">Genuine Learning</span>
              </h2>
              <p className="text-brand-muted text-base sm:text-lg leading-relaxed mt-3">
                A simple space where learners teach what they know and pick up new skills from peers in return.
              </p>
            </div>

            <div className="grid gap-3">
              {features.map((f) => (
                <div
                  key={f.title}
                  className="flex items-start gap-4 p-4 rounded-2xl bg-white dark:bg-white/5 border border-gray-100 dark:border-white/5"
                >
                  <div className={`w-10 h-10 rounded-xl ${f.color} flex items-center justify-center flex-shrink-0`}>
                    <f.icon size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-brand-text dark:text-white mb-1">{f.title}</h3>
                    <p className="text-brand-muted text-sm leading-relaxed">{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="bg-white dark:bg-[#101426] border border-gray-200/80 dark:border-white/10 rounded-3xl p-7 shadow-card space-y-5">
              <div className="flex items-center gap-3 pb-4 border-b border-gray-100 dark:border-white/10">
                <div className="w-10 h-10 rounded-xl bg-brand-primary/10 text-brand-primary flex items-center justify-center">
                  <BookOpen size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-brand-text dark:text-white">Everything You Need to Swap Skills</h3>
                  <p className="text-xs text-brand-muted">Included in your SkillSwap workspace</p>
                </div>
              </div>

              <div className="space-y-3">
                {workflowHighlights.map(item => (
                  <div
                    key={item.label}
                    className="flex items-start gap-3 p-3.5 rounded-xl bg-brand-light dark:bg-white/5"
                  >
                    <CheckCircle2 size={18} className="text-brand-accent flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-semibold text-brand-text dark:text-white">{item.label}</p>
                      <p className="text-xs text-brand-muted mt-0.5">{item.detail}</p>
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
