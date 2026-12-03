import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Moon, Sun, ShieldCheck, FileText, Mail } from 'lucide-react'
import Logo from './Logo'
import { useTheme } from '../../context/ThemeContext'

export default function LegalLayout({ activeTab, title, lastUpdated, intro, sections }) {
  const navigate = useNavigate()
  const { isDark, toggleTheme } = useTheme()

  return (
    <div className="min-h-screen bg-[#F5F6FB] dark:bg-[#101426] text-[#20243A] dark:text-white transition-colors duration-300">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-[#181D35]/90 backdrop-blur-md border-b border-gray-100 dark:border-white/10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-brand-muted hover:text-brand-primary transition-colors"
            >
              <ArrowLeft size={16} /> Back
            </button>
            <span className="h-4 w-px bg-gray-200 dark:bg-white/10" />
            <Link to="/">
              <Logo size="sm" />
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-xl bg-brand-light dark:bg-white/5 p-1 text-xs font-semibold">
              <Link
                to="/terms"
                className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
                  activeTab === 'terms'
                    ? 'bg-brand-primary text-white'
                    : 'text-brand-muted hover:text-brand-primary'
                }`}
              >
                <FileText size={13} />
                <span className="hidden sm:inline">Terms & Conditions</span>
                <span className="sm:hidden">Terms</span>
              </Link>
              <Link
                to="/privacy"
                className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
                  activeTab === 'privacy'
                    ? 'bg-brand-primary text-white'
                    : 'text-brand-muted hover:text-brand-primary'
                }`}
              >
                <ShieldCheck size={13} />
                <span className="hidden sm:inline">Privacy Policy</span>
                <span className="sm:hidden">Privacy</span>
              </Link>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="w-9 h-9 rounded-xl flex items-center justify-center text-brand-muted hover:text-brand-primary hover:bg-brand-primary/5 transition-colors"
            >
              {isDark ? <Sun size={17} /> : <Moon size={17} />}
            </button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <article className="card p-6 sm:p-8 space-y-6">
          <div className="pb-5 border-b border-gray-100 dark:border-white/10 space-y-2">
            <p className="text-xs font-semibold text-brand-primary uppercase tracking-wider">
              Last Updated: {lastUpdated}
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#20243A] dark:text-white">
              {title}
            </h1>
            {intro.map((paragraph, i) => (
              <p key={i} className="text-sm text-[#5C637C] dark:text-white/75 leading-relaxed pt-1">
                {paragraph}
              </p>
            ))}
          </div>

          <div className="space-y-6">
            {sections.map((section) => (
              <section key={section.heading} className="space-y-2.5">
                <h2 className="text-base sm:text-lg font-bold text-[#20243A] dark:text-white">
                  {section.heading}
                </h2>

                {section.paragraphs?.map((p, idx) => (
                  <p key={idx} className="text-sm text-[#5C637C] dark:text-white/75 leading-relaxed">
                    {p}
                  </p>
                ))}

                {section.bullets && (
                  <ul className="list-disc pl-5 space-y-1.5 text-sm text-[#5C637C] dark:text-white/75">
                    {section.bullets.map((item, idx) => (
                      <li key={idx} className="leading-relaxed">{item}</li>
                    ))}
                  </ul>
                )}

                {section.groups?.map((group) => (
                  <div key={group.label} className="pt-1 space-y-1.5">
                    <h3 className="text-sm font-semibold text-[#20243A] dark:text-white">
                      {group.label}
                    </h3>
                    <ul className="list-disc pl-5 space-y-1 text-sm text-[#5C637C] dark:text-white/75">
                      {group.items.map((item, idx) => (
                        <li key={idx} className="leading-relaxed">{item}</li>
                      ))}
                    </ul>
                  </div>
                ))}

                {section.afterParagraphs?.map((p, idx) => (
                  <p key={idx} className="text-sm text-[#5C637C] dark:text-white/75 leading-relaxed pt-1">
                    {p}
                  </p>
                ))}

                {section.contactEmail && (
                  <div className="inline-flex items-center gap-2 rounded-xl bg-brand-primary/5 dark:bg-brand-primary/15 border border-brand-primary/15 px-3.5 py-2 text-sm">
                    <Mail size={15} className="text-brand-primary" />
                    <span className="text-[#5C637C] dark:text-white/80">SkillSwap Support:</span>
                    <a
                      href={`mailto:${section.contactEmail}`}
                      className="font-semibold text-brand-primary dark:text-brand-secondary hover:underline"
                    >
                      {section.contactEmail}
                    </a>
                  </div>
                )}
              </section>
            ))}
          </div>
        </article>
      </main>
    </div>
  )
}
