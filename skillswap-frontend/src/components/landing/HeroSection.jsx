import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, ArrowLeftRight, Code2, Palette, Users, CheckCircle2 } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

function SkillExchangeExampleCard() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.15 }}
      className="bg-white dark:bg-[#181D35] border border-gray-200/80 dark:border-white/10 rounded-2xl p-6 shadow-card w-full max-w-md"
    >
      <div className="flex items-center justify-between gap-2 pb-4 border-b border-gray-100 dark:border-white/10">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-brand-primary/10 text-brand-primary flex items-center justify-center">
            <ArrowLeftRight size={15} />
          </div>
          <span className="text-sm font-bold text-[#20243A] dark:text-white">How Skill Exchange Works</span>
        </div>
        <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-brand-light dark:bg-white/10 text-[#5C637C] dark:text-white/70">
          Example
        </span>
      </div>

      {/* Person A & Person B cards */}
      <div className="mt-5 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        {/* Person A */}
        <div className="rounded-xl bg-brand-light dark:bg-white/5 border border-gray-100 dark:border-white/10 p-3.5 text-center">
          <div className="w-11 h-11 rounded-full bg-brand-primary/15 text-brand-primary font-bold flex items-center justify-center mx-auto mb-2">
            A
          </div>
          <p className="text-xs font-bold text-[#20243A] dark:text-white">Person A</p>
          <div className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-brand-primary dark:text-brand-secondary bg-brand-primary/10 px-2.5 py-1 rounded-full">
            <Code2 size={12} />
            Teaches Java
          </div>
        </div>

        {/* Connecting arrows */}
        <div className="flex flex-col items-center gap-1.5 text-brand-primary dark:text-brand-secondary px-1">
          <div className="w-9 h-9 rounded-full bg-brand-primary/10 flex items-center justify-center">
            <ArrowLeftRight size={17} />
          </div>
          <span className="text-[10px] font-semibold uppercase tracking-wide text-[#9298AD]">Swap</span>
        </div>

        {/* Person B */}
        <div className="rounded-xl bg-brand-light dark:bg-white/5 border border-gray-100 dark:border-white/10 p-3.5 text-center">
          <div className="w-11 h-11 rounded-full bg-brand-accent/15 text-brand-accent font-bold flex items-center justify-center mx-auto mb-2">
            B
          </div>
          <p className="text-xs font-bold text-[#20243A] dark:text-white">Person B</p>
          <div className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-brand-accent bg-brand-accent/10 px-2.5 py-1 rounded-full">
            <Palette size={12} />
            Teaches UI/UX Design
          </div>
        </div>
      </div>

      {/* Mutual learning outcome */}
      <div className="mt-4 space-y-2">
        <div className="flex items-center justify-between gap-2 rounded-xl bg-brand-primary/5 dark:bg-brand-primary/15 border border-brand-primary/15 px-3.5 py-2.5">
          <span className="text-xs font-medium text-[#20243A] dark:text-white">Person A learns UI/UX Design</span>
          <ArrowRight size={14} className="text-brand-primary flex-shrink-0" />
        </div>
        <div className="flex items-center justify-between gap-2 rounded-xl bg-brand-accent/5 dark:bg-brand-accent/15 border border-brand-accent/20 px-3.5 py-2.5">
          <span className="text-xs font-medium text-[#20243A] dark:text-white">Person B learns Java</span>
          <ArrowRight size={14} className="text-brand-accent flex-shrink-0" />
        </div>
      </div>

      <p className="mt-4 text-[11px] text-center text-[#9298AD]">
        Illustrative example — both learners teach one skill and learn another.
      </p>
    </motion.div>
  )
}

export default function HeroSection() {
  const { user } = useAuth()

  return (
    <section
      id="home"
      className="relative min-h-[88vh] flex items-center overflow-hidden bg-gradient-to-br from-[#F5F6FB] via-white to-[#EDE9FE]/70 dark:from-[#101426] dark:via-[#181D35] dark:to-[#1a1040] pt-24 pb-16 transition-colors duration-300"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left: Text */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="space-y-6"
          >
            <div className="inline-flex items-center gap-2 bg-brand-primary/10 dark:bg-brand-primary/20 border border-brand-primary/20 text-brand-primary dark:text-brand-secondary px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">
              <Users size={14} />
              PEER-TO-PEER SKILL EXCHANGE
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#20243A] dark:text-white leading-tight">
              Learn Something New.{' '}
              <span className="text-gradient">Share What You Know.</span>
            </h1>

            <p className="text-base sm:text-lg text-[#5C637C] dark:text-white/75 leading-relaxed max-w-lg">
              Connect with people who have the skills you want to learn. Share your knowledge, exchange skills, and grow together.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link to="/register">
                <button className="btn-primary flex items-center gap-2 text-base">
                  Find Your Learning Partner
                  <ArrowRight size={18} />
                </button>
              </Link>
              <Link to={user ? '/dashboard/discover' : '/register'}>
                <button className="btn-secondary dark:text-white dark:border-white/30 dark:hover:bg-white/10 dark:hover:border-white/60 text-base">
                  Explore Skills
                </button>
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs sm:text-sm text-[#5C637C] dark:text-white/65">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={15} className="text-brand-accent" />
                Free peer-to-peer learning
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={15} className="text-brand-accent" />
                Direct 1-on-1 skill swaps
              </span>
            </div>
          </motion.div>

          {/* Right: Illustrative Skill Exchange Card */}
          <div className="flex justify-center lg:justify-end">
            <SkillExchangeExampleCard />
          </div>
        </div>
      </div>
    </section>
  )
}
