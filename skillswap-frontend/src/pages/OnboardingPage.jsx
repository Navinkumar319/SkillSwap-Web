import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { User, BookOpen, Lightbulb, Clock, CheckCircle, ArrowRight, ArrowLeft, Plus, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { userService, skillService } from '../services/authService'
import Logo from '../components/common/Logo'
import toast from 'react-hot-toast'

const STEPS = [
  { id: 1, title: 'Personal Info', icon: User, desc: 'Tell us about yourself' },
  { id: 2, title: 'Skills to Teach', icon: BookOpen, desc: 'What can you teach?' },
  { id: 3, title: 'Skills to Learn', icon: Lightbulb, desc: 'What do you want to learn?' },
  { id: 4, title: 'Preferences', icon: Clock, desc: 'Your learning style' },
  { id: 5, title: 'Complete!', icon: CheckCircle, desc: "You're all set" },
]

const PROFICIENCY_LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert']
const SESSION_DURATIONS = ['30 minutes', '1 hour', '1.5 hours', '2 hours', 'Flexible']
const COMM_METHODS = ['Video Call', 'Chat', 'Both']
const TIME_ZONES = ['UTC-8 (PST)', 'UTC-5 (EST)', 'UTC+0 (GMT)', 'UTC+1 (CET)', 'UTC+5:30 (IST)', 'UTC+8 (CST)', 'UTC+9 (JST)']

export default function OnboardingPage() {
  const navigate = useNavigate()
  const { user, refreshUser } = useAuth()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)

  const [personal, setPersonal] = useState({
    fullName: user?.fullName || '',
    location: '',
    bio: '',
    education: '',
    interests: [],
  })

  const [teachSkills, setTeachSkills] = useState([])
  const [learnSkills, setLearnSkills] = useState([])
  const [categorySuggestions, setCategorySuggestions] = useState([])
  const [newTeach, setNewTeach] = useState({ category: '', name: '', level: 'Intermediate', description: '' })
  const [newLearn, setNewLearn] = useState({ category: '', name: '', level: 'Beginner', goal: '' })

  useEffect(() => {
    skillService.getCategories()
      .then(res => setCategorySuggestions(Array.isArray(res.data) ? res.data.filter(Boolean) : []))
      .catch(() => {})
  }, [])

  const [preferences, setPreferences] = useState({
    onlineAvailability: true,
    sessionDuration: '1 hour',
    communicationMethod: 'Both',
    weeklyHours: 5,
    timeZone: 'UTC+0 (GMT)',
  })

  const handleNext = () => setStep(s => Math.min(s + 1, STEPS.length))
  const handleBack = () => setStep(s => Math.max(s - 1, 1))

  const addTeachSkill = () => {
    const cleanName = newTeach.name.trim()
    if (!cleanName) { toast.error('Enter a skill name'); return }
    setTeachSkills(p => [...p, { ...newTeach, name: cleanName, category: newTeach.category.trim(), id: Date.now() }])
    setNewTeach({ category: '', name: '', level: 'Intermediate', description: '' })
  }

  const addLearnSkill = () => {
    const cleanName = newLearn.name.trim()
    if (!cleanName) { toast.error('Enter a skill name'); return }
    setLearnSkills(p => [...p, { ...newLearn, name: cleanName, category: newLearn.category.trim(), id: Date.now() }])
    setNewLearn({ category: '', name: '', level: 'Beginner', goal: '' })
  }

  const handleComplete = async () => {
    setLoading(true)
    try {
      await userService.completeOnboarding({
        personal,
        teachSkills,
        learnSkills,
        preferences,
      })
      await refreshUser()
      toast.success('Profile complete! Welcome to SkillSwap! 🎉')
      navigate('/dashboard')
    } catch (err) {
      toast.error('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const SelectBtn = ({ value, current, onClick, children }) => (
    <button
      type="button"
      onClick={() => onClick(value)}
      className={`px-4 py-2 rounded-xl border-2 text-sm font-medium transition-all duration-200 ${
        current === value
          ? 'border-brand-primary bg-brand-primary/10 text-brand-primary'
          : 'border-gray-200 dark:border-white/10 text-brand-muted hover:border-brand-primary/50'
      }`}
    >
      {children}
    </button>
  )

  return (
    <div className="min-h-screen bg-brand-light dark:bg-[#101426] flex flex-col">
      {/* Header */}
      <header className="border-b border-gray-200 dark:border-white/10 bg-white dark:bg-[#181D35] px-6 py-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <Logo size="md" />
          <span className="text-sm text-brand-muted">Step {step} of {STEPS.length}</span>
        </div>
      </header>

      {/* Progress bar */}
      <div className="bg-white dark:bg-[#181D35] border-b border-gray-200 dark:border-white/10 px-6 py-4">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-3">
            {STEPS.map((s, i) => (
              <div key={s.id} className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                  step > s.id ? 'bg-brand-accent text-white' :
                  step === s.id ? 'bg-brand-primary text-white' :
                  'bg-gray-200 dark:bg-white/10 text-brand-muted'
                }`}>
                  {step > s.id ? <CheckCircle size={14} /> : s.id}
                </div>
                {i < STEPS.length - 1 && (
                  <div className={`h-0.5 w-8 sm:w-16 mx-1 transition-all duration-500 ${step > s.id ? 'bg-brand-accent' : 'bg-gray-200 dark:bg-white/10'}`} />
                )}
              </div>
            ))}
          </div>
          <div className="text-center">
            <h2 className="font-bold text-brand-text dark:text-white">{STEPS[step - 1].title}</h2>
            <p className="text-sm text-brand-muted">{STEPS[step - 1].desc}</p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto py-8 px-4">
        <div className="max-w-2xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.3 }}
            >
              {/* Step 1: Personal Info */}
              {step === 1 && (
                <div className="card space-y-5">
                  <h3 className="text-lg font-bold text-brand-text dark:text-white">Tell Us About Yourself</h3>
                  {[
                    { key: 'fullName', label: 'Full Name', type: 'text', placeholder: 'Your full name' },
                    { key: 'location', label: 'Location', type: 'text', placeholder: 'City, Country' },
                    { key: 'education', label: 'Education', type: 'text', placeholder: 'Your highest qualification' },
                  ].map(f => (
                    <div key={f.key}>
                      <label className="block text-sm font-medium text-brand-text dark:text-white/80 mb-1.5">{f.label}</label>
                      <input
                        type={f.type}
                        value={personal[f.key]}
                        onChange={e => setPersonal(p => ({ ...p, [f.key]: e.target.value }))}
                        placeholder={f.placeholder}
                        className="input-field"
                      />
                    </div>
                  ))}
                  <div>
                    <label className="block text-sm font-medium text-brand-text dark:text-white/80 mb-1.5">Bio</label>
                    <textarea
                      value={personal.bio}
                      onChange={e => setPersonal(p => ({ ...p, bio: e.target.value }))}
                      placeholder="A short bio about yourself..."
                      rows={3}
                      className="input-field resize-none"
                    />
                  </div>
                </div>
              )}

              {/* Step 2: Skills to teach */}
              {step === 2 && (
                <div className="space-y-5">
                  <div className="card space-y-5">
                    <h3 className="text-lg font-bold text-brand-text dark:text-white">Add a Skill You Can Teach</h3>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-brand-text dark:text-white/80 mb-1.5">Skill Name *</label>
                        <input value={newTeach.name} onChange={e => setNewTeach(p => ({ ...p, name: e.target.value }))} placeholder="Type any skill you can teach" className="input-field" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-brand-text dark:text-white/80 mb-1.5">Category (Optional)</label>
                        <input
                          list="onboarding-skill-categories"
                          value={newTeach.category}
                          onChange={e => setNewTeach(p => ({ ...p, category: e.target.value }))}
                          placeholder="Type or pick a category"
                          className="input-field"
                        />
                      </div>
                    </div>
                    <datalist id="onboarding-skill-categories">
                      {categorySuggestions.map(c => <option key={c} value={c} />)}
                    </datalist>
                    <div>
                      <label className="block text-sm font-medium text-brand-text dark:text-white/80 mb-2">Your Proficiency Level</label>
                      <div className="flex flex-wrap gap-2">
                        {PROFICIENCY_LEVELS.map(l => (
                          <SelectBtn key={l} value={l} current={newTeach.level} onClick={v => setNewTeach(p => ({ ...p, level: v }))}>{l}</SelectBtn>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-brand-text dark:text-white/80 mb-1.5">Description (Optional)</label>
                      <textarea value={newTeach.description} onChange={e => setNewTeach(p => ({ ...p, description: e.target.value }))} placeholder="Describe your experience..." rows={2} className="input-field resize-none" />
                    </div>
                    <button type="button" onClick={addTeachSkill} className="btn-primary flex items-center gap-2">
                      <Plus size={18} /> Add Skill
                    </button>
                  </div>

                  {teachSkills.length > 0 && (
                    <div className="card space-y-3">
                      <h4 className="font-semibold text-brand-text dark:text-white">Skills to Teach ({teachSkills.length})</h4>
                      {teachSkills.map(skill => (
                        <div key={skill.id} className="flex items-center justify-between bg-brand-primary/5 border border-brand-primary/20 rounded-xl px-4 py-3">
                          <div>
                            <span className="font-medium text-brand-text dark:text-white text-sm">{skill.name}</span>
                            <span className="ml-2 text-xs text-brand-muted">{skill.level} · {skill.category}</span>
                          </div>
                          <button onClick={() => setTeachSkills(p => p.filter(s => s.id !== skill.id))} className="text-red-400 hover:text-red-500">
                            <X size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  {teachSkills.length === 0 && (
                    <p className="text-center text-brand-muted text-sm">Add at least one skill you can teach</p>
                  )}
                </div>
              )}

              {/* Step 3: Skills to learn */}
              {step === 3 && (
                <div className="space-y-5">
                  <div className="card space-y-5">
                    <h3 className="text-lg font-bold text-brand-text dark:text-white">What Do You Want to Learn?</h3>
                    <div className="grid sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-brand-text dark:text-white/80 mb-1.5">Skill Name *</label>
                        <input value={newLearn.name} onChange={e => setNewLearn(p => ({ ...p, name: e.target.value }))} placeholder="Type any skill to learn" className="input-field" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-brand-text dark:text-white/80 mb-1.5">Category (Optional)</label>
                        <input
                          list="onboarding-skill-categories"
                          value={newLearn.category}
                          onChange={e => setNewLearn(p => ({ ...p, category: e.target.value }))}
                          placeholder="Type or pick a category"
                          className="input-field"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-brand-text dark:text-white/80 mb-1.5">Desired Level</label>
                        <select value={newLearn.level} onChange={e => setNewLearn(p => ({ ...p, level: e.target.value }))} className="input-field">
                          {PROFICIENCY_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-brand-text dark:text-white/80 mb-1.5">Learning Goal</label>
                      <input value={newLearn.goal} onChange={e => setNewLearn(p => ({ ...p, goal: e.target.value }))} placeholder="What do you want to achieve?" className="input-field" />
                    </div>
                    <button type="button" onClick={addLearnSkill} className="btn-primary flex items-center gap-2">
                      <Plus size={18} /> Add Skill
                    </button>
                  </div>

                  {learnSkills.length > 0 && (
                    <div className="card space-y-3">
                      <h4 className="font-semibold text-brand-text dark:text-white">Skills to Learn ({learnSkills.length})</h4>
                      {learnSkills.map(skill => (
                        <div key={skill.id} className="flex items-center justify-between bg-brand-accent/5 border border-brand-accent/20 rounded-xl px-4 py-3">
                          <div>
                            <span className="font-medium text-brand-text dark:text-white text-sm">{skill.name}</span>
                            <span className="ml-2 text-xs text-brand-muted">Target: {skill.level}</span>
                          </div>
                          <button onClick={() => setLearnSkills(p => p.filter(s => s.id !== skill.id))} className="text-red-400 hover:text-red-500">
                            <X size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Step 4: Preferences */}
              {step === 4 && (
                <div className="card space-y-6">
                  <h3 className="text-lg font-bold text-brand-text dark:text-white">Learning Preferences</h3>

                  <div>
                    <label className="block text-sm font-medium text-brand-text dark:text-white/80 mb-2">Preferred Session Duration</label>
                    <div className="flex flex-wrap gap-2">
                      {SESSION_DURATIONS.map(d => (
                        <SelectBtn key={d} value={d} current={preferences.sessionDuration} onClick={v => setPreferences(p => ({ ...p, sessionDuration: v }))}>{d}</SelectBtn>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-brand-text dark:text-white/80 mb-2">Preferred Communication</label>
                    <div className="flex flex-wrap gap-2">
                      {COMM_METHODS.map(m => (
                        <SelectBtn key={m} value={m} current={preferences.communicationMethod} onClick={v => setPreferences(p => ({ ...p, communicationMethod: v }))}>{m}</SelectBtn>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-brand-text dark:text-white/80 mb-2">
                      Weekly Availability: <span className="text-brand-primary font-bold">{preferences.weeklyHours} hours</span>
                    </label>
                    <input type="range" min="1" max="20" value={preferences.weeklyHours}
                      onChange={e => setPreferences(p => ({ ...p, weeklyHours: parseInt(e.target.value) }))}
                      className="w-full accent-brand-primary"
                    />
                    <div className="flex justify-between text-xs text-brand-muted mt-1">
                      <span>1 hr</span><span>10 hrs</span><span>20 hrs</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-brand-text dark:text-white/80 mb-1.5">Time Zone</label>
                    <select value={preferences.timeZone} onChange={e => setPreferences(p => ({ ...p, timeZone: e.target.value }))} className="input-field">
                      {TIME_ZONES.map(tz => <option key={tz} value={tz}>{tz}</option>)}
                    </select>
                  </div>
                </div>
              )}

              {/* Step 5: Complete */}
              {step === 5 && (
                <div className="card text-center space-y-6 py-12">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 300 }}
                    className="w-24 h-24 rounded-full bg-gradient-to-br from-brand-primary to-brand-accent flex items-center justify-center mx-auto"
                  >
                    <CheckCircle size={48} className="text-white" />
                  </motion.div>
                  <div>
                    <h3 className="text-2xl font-extrabold text-brand-text dark:text-white">You're All Set! 🎉</h3>
                    <p className="text-brand-muted mt-2">Your profile is ready. Let's find your perfect learning partners!</p>
                  </div>
                  <div className="grid grid-cols-3 gap-4 max-w-xs mx-auto">
                    {[
                      { label: 'Skills to Teach', value: teachSkills.length },
                      { label: 'Skills to Learn', value: learnSkills.length },
                      { label: 'Starting XP', value: '100' },
                    ].map(s => (
                      <div key={s.label} className="bg-brand-primary/5 rounded-xl p-3">
                        <p className="text-2xl font-black text-brand-primary">{s.value}</p>
                        <p className="text-xs text-brand-muted mt-0.5">{s.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Navigation */}
          <div className="flex justify-between mt-8">
            {step > 1 ? (
              <button onClick={handleBack} className="flex items-center gap-2 text-brand-muted hover:text-brand-primary transition-colors font-medium">
                <ArrowLeft size={18} /> Back
              </button>
            ) : <div />}

            {step < STEPS.length ? (
              <button onClick={handleNext} className="btn-primary flex items-center gap-2">
                Continue <ArrowRight size={18} />
              </button>
            ) : (
              <button onClick={handleComplete} disabled={loading} className="btn-primary flex items-center gap-2 disabled:opacity-70">
                {loading ? (
                  <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.9, ease: 'linear' }}
                    className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full" />
                ) : (
                  <><CheckCircle size={18} /> Go to Dashboard</>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
