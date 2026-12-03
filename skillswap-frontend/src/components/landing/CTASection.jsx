import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Users } from 'lucide-react'

export default function CTASection() {
  return (
    <section className="py-20 bg-gradient-to-br from-brand-primary via-[#6A48F5] to-[#4E32C4] dark:from-brand-primary dark:via-[#5B3ECC] dark:to-[#101426] relative overflow-hidden">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="space-y-6"
        >
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 px-4 py-1.5 rounded-full text-white/90 text-xs font-semibold uppercase tracking-wider">
            <Users size={14} />
            Peer-to-Peer Learning
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white leading-tight">
            Ready to Start Your{' '}
            <span className="text-brand-accent">Skill Exchange?</span>
          </h2>

          <p className="text-white/80 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            Create your free account, list what you can teach and want to learn, and connect with learners who share your goals.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-1">
            <Link to="/register">
              <button className="bg-white text-brand-primary font-bold px-8 py-3.5 rounded-xl hover:bg-brand-light transition-all shadow-lg inline-flex items-center justify-center gap-2 text-base">
                Get Started for Free
                <ArrowRight size={18} />
              </button>
            </Link>
            <a href="#how-it-works">
              <button className="border-2 border-white/35 text-white font-semibold px-8 py-3.5 rounded-xl hover:bg-white/10 transition-all text-base">
                Learn More
              </button>
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
