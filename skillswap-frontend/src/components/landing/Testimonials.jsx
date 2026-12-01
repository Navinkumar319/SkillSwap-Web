import React from 'react'
import { motion } from 'framer-motion'
import { Star, Quote } from 'lucide-react'

const testimonials = [
  {
    name: 'Sarah Chen',
    role: 'UX Designer → Java Developer',
    avatar: 'S',
    color: 'from-pink-400 to-purple-500',
    rating: 5,
    text: "SkillSwap changed how I learn. I taught UI/UX to Alex while he taught me Java. Within 3 months I landed a full-stack role. The AI matching is incredibly accurate!",
  },
  {
    name: 'Marcus Johnson',
    role: 'Python Dev → Data Scientist',
    avatar: 'M',
    color: 'from-blue-400 to-cyan-500',
    rating: 5,
    text: "I had been struggling with data science concepts for a year. SkillSwap found me a perfect match who was an expert in DS and wanted to learn Python. Best trade ever.",
  },
  {
    name: 'Priya Sharma',
    role: 'Marketing → Digital Strategy',
    avatar: 'P',
    color: 'from-orange-400 to-pink-500',
    rating: 5,
    text: "The platform is gorgeous and the experience is seamless. The gamification keeps me motivated daily. I have 3 active learning exchanges and 12 badges already!",
  },
  {
    name: 'James Wilson',
    role: 'Developer → Communicator',
    avatar: 'J',
    color: 'from-green-400 to-teal-500',
    rating: 5,
    text: "As a developer I always struggled with soft skills. I found a communication coach who wanted to learn coding. The mutual exchange made both of us grow much faster.",
  },
]

export default function Testimonials() {
  return (
    <section id="community" className="py-24 bg-brand-light dark:bg-[#101426] transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-sm font-semibold text-brand-primary uppercase tracking-widest">Community</span>
          <h2 className="text-4xl font-extrabold text-brand-text dark:text-white mt-2">
            Loved by <span className="text-gradient">Learners</span> Worldwide
          </h2>
          <p className="mt-4 text-brand-muted text-lg max-w-2xl mx-auto">
            Thousands of people have transformed their careers through SkillSwap. Here are their stories.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ y: -6 }}
              className="card relative hover:shadow-brand transition-all duration-300"
            >
              <Quote size={24} className="text-brand-primary/20 absolute top-4 right-4" />
              <div className="flex items-center gap-3 mb-4">
                <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${t.color} flex items-center justify-center text-white font-bold text-lg`}>
                  {t.avatar}
                </div>
                <div>
                  <p className="font-bold text-brand-text dark:text-white text-sm">{t.name}</p>
                  <p className="text-xs text-brand-muted">{t.role}</p>
                </div>
              </div>
              <div className="flex gap-0.5 mb-3">
                {Array.from({ length: t.rating }).map((_, j) => (
                  <Star key={j} size={14} className="text-yellow-400 fill-yellow-400" />
                ))}
              </div>
              <p className="text-sm text-brand-muted leading-relaxed">{t.text}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
