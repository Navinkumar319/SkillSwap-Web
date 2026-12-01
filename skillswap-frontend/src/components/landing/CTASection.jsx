import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Sparkles } from 'lucide-react'

export default function CTASection() {
  return (
    <section className="py-24 bg-gradient-to-br from-brand-primary via-[#6A48F5] to-[#4E32C4] dark:from-brand-primary dark:via-[#5B3ECC] dark:to-[#101426] relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <motion.div
          animate={{ scale: [1, 1.3, 1], opacity: [0.1, 0.2, 0.1] }}
          transition={{ repeat: Infinity, duration: 6 }}
          className="absolute top-0 right-0 w-96 h-96 bg-brand-accent/20 rounded-full blur-3xl"
        />
        <motion.div
          animate={{ scale: [1.2, 1, 1.2], opacity: [0.1, 0.2, 0.1] }}
          transition={{ repeat: Infinity, duration: 8 }}
          className="absolute bottom-0 left-0 w-96 h-96 bg-white/5 rounded-full blur-3xl"
        />
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="space-y-8"
        >
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 px-4 py-2 rounded-full text-white/80 text-sm">
            <Sparkles size={14} />
            Join 50,000+ learners today
          </div>

          <h2 className="text-4xl md:text-5xl font-extrabold text-white leading-tight">
            Ready to Start Your
            <br />
            <span className="text-brand-accent">Skill Exchange Journey?</span>
          </h2>

          <p className="text-white/70 text-lg max-w-2xl mx-auto leading-relaxed">
            Create your free account today and let our AI find your perfect learning partner. No credit card required. Start learning in minutes.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register">
              <motion.button
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.97 }}
                className="bg-white text-brand-primary font-bold px-8 py-4 rounded-xl hover:bg-brand-light transition-all shadow-lg flex items-center gap-2 text-base"
              >
                Get Started for Free
                <ArrowRight size={18} />
              </motion.button>
            </Link>
            <a href="#how-it-works">
              <motion.button
                whileHover={{ scale: 1.03 }}
                className="border-2 border-white/30 text-white font-semibold px-8 py-4 rounded-xl hover:bg-white/10 transition-all text-base"
              >
                Learn More
              </motion.button>
            </a>
          </div>

          <p className="text-white/40 text-sm">Free forever • No credit card needed • Cancel anytime</p>
        </motion.div>
      </div>
    </section>
  )
}
