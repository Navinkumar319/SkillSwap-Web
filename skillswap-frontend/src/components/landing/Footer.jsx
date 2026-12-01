import React from 'react'
import { Link } from 'react-router-dom'
import { Github, Twitter, Linkedin, Instagram, Mail } from 'lucide-react'
import Logo from '../common/Logo'

export default function Footer() {
  const links = {
    Product: [
      { label: 'Explore Skills', href: '#explore-skills' },
      { label: 'How It Works', href: '#how-it-works' },
      { label: 'Community', href: '#community' },
    ],
    Account: [
      { label: 'Sign In', to: '/login' },
      { label: 'Create Account', to: '/register' },
    ],
    Dashboard: [
      { label: 'AI Matching', to: '/dashboard/matching' },
      { label: 'Sessions', to: '/dashboard/sessions' },
      { label: 'Leaderboard', to: '/dashboard/leaderboard' },
    ],
  }

  return (
    <footer className="bg-[#14182D] dark:bg-[#0A0E1E] border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 mb-10">
          <div>
            <Logo size="md" />
            <p className="mt-4 text-white/60 text-sm leading-relaxed">
              AI-powered peer-to-peer skill exchange platform. Learn together. Grow together.
            </p>
            <div className="flex gap-3 mt-4">
              {[
                { Icon: Twitter, label: 'Twitter' },
                { Icon: Github, label: 'GitHub' },
                { Icon: Linkedin, label: 'LinkedIn' },
                { Icon: Instagram, label: 'Instagram' },
              ].map(({ Icon, label }) => (
                <a
                  key={label}
                  href="#home"
                  aria-label={label}
                  className="w-9 h-9 bg-white/5 hover:bg-brand-primary/20 hover:text-brand-primary text-white/60 rounded-lg flex items-center justify-center transition-colors"
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          {Object.entries(links).map(([section, items]) => (
            <div key={section}>
              <h3 className="text-white font-semibold text-sm mb-4">{section}</h3>
              <ul className="space-y-2.5">
                {items.map(item => (
                  <li key={item.label}>
                    {item.to ? (
                      <Link to={item.to} className="text-white/60 hover:text-brand-secondary text-sm transition-colors">
                        {item.label}
                      </Link>
                    ) : (
                      <a href={item.href} className="text-white/60 hover:text-brand-secondary text-sm transition-colors">
                        {item.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-white/50 text-sm">© 2026 SkillSwap. All rights reserved.</p>
          <div className="flex items-center gap-2 text-white/50 text-sm">
            <Mail size={14} />
            <a href="mailto:hello@skillswap.io" className="hover:text-brand-secondary transition-colors">
              hello@skillswap.io
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
