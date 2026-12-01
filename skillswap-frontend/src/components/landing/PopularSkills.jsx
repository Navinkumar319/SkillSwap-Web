import React from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { TrendingUp, Code2, Globe, Palette, Terminal, BarChart3, MessageCircle, PenTool, Megaphone } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

const skills = [
  { name: 'Java Development', icon: Code2, learners: '8.2K', color: 'from-orange-400 to-red-500', category: 'Programming' },
  { name: 'Web Development', icon: Globe, learners: '12.1K', color: 'from-blue-400 to-indigo-500', category: 'Programming' },
  { name: 'UI/UX Design', icon: Palette, learners: '9.4K', color: 'from-pink-400 to-rose-500', category: 'Design' },
  { name: 'Python', icon: Terminal, learners: '11.7K', color: 'from-green-400 to-emerald-500', category: 'Programming' },
  { name: 'Data Science', icon: BarChart3, learners: '7.3K', color: 'from-purple-400 to-brand-primary', category: 'Analytics' },
  { name: 'Communication', icon: MessageCircle, learners: '5.8K', color: 'from-yellow-400 to-orange-500', category: 'Soft Skills' },
  { name: 'Graphic Design', icon: PenTool, learners: '6.5K', color: 'from-cyan-400 to-blue-500', category: 'Design' },
  { name: 'Digital Marketing', icon: Megaphone, learners: '4.9K', color: 'from-brand-accent to-teal-500', category: 'Marketing' },
]

export default function PopularSkills() {
  const navigate = useNavigate()
  const { user } = useAuth()

  const handleClick = (skillName) => {
    if (user) {
      navigate(`/dashboard/discover?q=${encodeURIComponent(skillName)}`)
    } else {
      navigate('/register')
    }
  }

  return (
    <section id="explore-skills" className="py-24 bg-white dark:bg-[#101426] transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-sm font-semibold text-brand-primary uppercase tracking-widest">Skills</span>
          <h2 className="text-4xl font-extrabold text-brand-text dark:text-white mt-2">
            Popular <span className="text-gradient">Skills</span> to Exchange
          </h2>
          <p className="mt-4 text-brand-muted text-lg max-w-2xl mx-auto">
            Thousands of people are ready to teach and learn these in-demand skills right now.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {skills.map((skill, i) => (
            <motion.div
              key={skill.name}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
              whileHover={{ y: -6, scale: 1.02 }}
              onClick={() => handleClick(skill.name)}
              className="card cursor-pointer group hover:shadow-brand transition-all duration-300"
            >
              <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${skill.color} flex items-center justify-center text-white mb-4 group-hover:scale-110 transition-transform duration-300 shadow-lg`}>
                <skill.icon size={26} />
              </div>
              <div className="space-y-1.5">
                <span className="inline-block text-xs font-medium text-brand-primary bg-brand-primary/10 px-2.5 py-0.5 rounded-full">
                  {skill.category}
                </span>
                <h3 className="font-bold text-brand-text dark:text-white">{skill.name}</h3>
                <div className="flex items-center gap-1.5 text-brand-muted text-sm">
                  <TrendingUp size={13} className="text-brand-accent" />
                  <span>{skill.learners} learners</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
