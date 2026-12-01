import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { BookOpen, Lightbulb, Plus, Edit3, Trash2 } from 'lucide-react'
import { skillService } from '../../services/authService'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

const LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert']
const CATEGORIES = ['Programming', 'Design', 'Business', 'Marketing', 'Data Science', 'Communication', 'Languages', 'Music', 'Arts', 'Other']

const levelColors = {
  Beginner: 'bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-500/30',
  Intermediate: 'bg-yellow-50 dark:bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-200 dark:border-yellow-500/30',
  Advanced: 'bg-orange-50 dark:bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-200 dark:border-orange-500/30',
  Expert: 'bg-purple-50 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-200 dark:border-purple-500/30',
}

function SkillCard({ skill, onEdit, onDelete }) {
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({
    name: skill.name || '',
    level: skill.level || 'Intermediate',
    category: skill.category || 'Programming',
    description: skill.description || '',
  })
  const [saving, setSaving] = useState(false)

  const saveEdit = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) { toast.error('Skill name is required'); return }
    setSaving(true)
    try {
      await onEdit(skill.id, form)
      setEditing(false)
    } finally {
      setSaving(false)
    }
  }

  if (editing) {
    return (
      <form onSubmit={saveEdit} className="card space-y-3 border-brand-primary/40">
        <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} className="input-field text-sm py-2" placeholder="Skill name" />
        <div className="grid grid-cols-2 gap-2">
          <select value={form.level} onChange={e => setForm(p => ({ ...p, level: e.target.value }))} className="input-field text-sm py-2">
            {LEVELS.map(l => <option key={l}>{l}</option>)}
          </select>
          <select value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))} className="input-field text-sm py-2">
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} rows={2} className="input-field text-sm resize-none" placeholder="Description" />
        <div className="flex gap-2">
          <button type="submit" disabled={saving} className="btn-primary text-xs py-1.5 px-3">{saving ? 'Saving...' : 'Save'}</button>
          <button type="button" onClick={() => setEditing(false)} className="text-xs text-brand-muted hover:text-brand-text px-2">Cancel</button>
        </div>
      </form>
    )
  }

  return (
    <motion.div
      whileHover={{ y: -2 }}
      layout
      className="card hover:shadow-card transition-all"
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-bold text-brand-text dark:text-white">{skill.name}</h3>
            <span className={`text-xs px-2.5 py-0.5 rounded-full border font-medium ${levelColors[skill.level] || levelColors.Beginner}`}>
              {skill.level}
            </span>
          </div>
          {skill.category && <p className="text-xs text-brand-muted mt-0.5">{skill.category}</p>}
          {skill.description && <p className="text-sm text-brand-text dark:text-white/70 mt-2 leading-relaxed">{skill.description}</p>}
        </div>
        <div className="flex gap-1 ml-3">
          <button onClick={() => setEditing(true)} className="p-1.5 text-brand-muted hover:text-brand-primary transition-colors">
            <Edit3 size={15} />
          </button>
          <button onClick={() => onDelete(skill.id)} className="p-1.5 text-brand-muted hover:text-red-400 transition-colors">
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    </motion.div>
  )
}

function AddSkillForm({ type, onAdd, onCancel }) {
  const [form, setForm] = useState({ name: '', level: 'Intermediate', category: 'Programming', description: '' })
  const [adding, setAdding] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name) { toast.error('Enter skill name'); return }
    setAdding(true)
    try {
      let res
      if (type === 'teach') res = await skillService.addSkillToTeach(form)
      else res = await skillService.addSkillToLearn(form)
      onAdd(res.data)
      toast.success('Skill added!')
    } catch { toast.error('Failed to add skill') }
    finally { setAdding(false) }
  }

  return (
    <motion.form
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      onSubmit={handleSubmit}
      className="bg-brand-light dark:bg-white/5 rounded-xl p-5 space-y-4"
    >
      <div className="grid sm:grid-cols-3 gap-3">
        <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="Skill name *" className="input-field text-sm" />
        <select value={form.level} onChange={e => setForm(p => ({ ...p, level: e.target.value }))} className="input-field text-sm">
          {LEVELS.map(l => <option key={l}>{l}</option>)}
        </select>
        <select value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))} className="input-field text-sm">
          {CATEGORIES.map(c => <option key={c}>{c}</option>)}
        </select>
      </div>
      <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} placeholder="Description (optional)" rows={2} className="input-field text-sm resize-none" />
      <div className="flex gap-2">
        <button type="submit" disabled={adding} className="btn-primary text-sm py-2">{adding ? 'Adding...' : 'Add Skill'}</button>
        <button type="button" onClick={onCancel} className="text-sm text-brand-muted hover:text-brand-text">Cancel</button>
      </div>
    </motion.form>
  )
}

export default function SkillsPage() {
  const { user, refreshUser } = useAuth()
  const [teachSkills, setTeachSkills] = useState(user?.teachSkills || [])
  const [learnSkills, setLearnSkills] = useState(user?.learnSkills || [])
  const [addingType, setAddingType] = useState(null)

  useEffect(() => {
    skillService.getMySkills().then(res => {
      if (res.data?.teachSkills) setTeachSkills(res.data.teachSkills)
      if (res.data?.learnSkills) setLearnSkills(res.data.learnSkills)
    }).catch(() => {})
  }, [])

  const handleEdit = async (id, data, type) => {
    try {
      const res = await skillService.updateSkill(id, data)
      const updated = res.data
      if (type === 'teach') setTeachSkills(p => p.map(s => s.id === id ? updated : s))
      else setLearnSkills(p => p.map(s => s.id === id ? updated : s))
      await refreshUser()
      toast.success('Skill updated!')
    } catch {
      toast.error('Failed to update skill')
    }
  }

  const handleDelete = async (id, type) => {
    try {
      await skillService.deleteSkill(id)
      if (type === 'teach') setTeachSkills(p => p.filter(s => s.id !== id))
      else setLearnSkills(p => p.filter(s => s.id !== id))
      await refreshUser()
      toast.success('Skill removed')
    } catch { toast.error('Failed to remove') }
  }

  const SkillSection = ({ title, icon: Icon, skills, type, iconColor }) => (
    <div className="card space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={`w-9 h-9 rounded-xl ${iconColor} flex items-center justify-center`}>
            <Icon size={18} />
          </div>
          <div>
            <h2 className="font-bold text-brand-text dark:text-white">{title}</h2>
            <p className="text-xs text-brand-muted">{skills.length} skill{skills.length !== 1 ? 's' : ''}</p>
          </div>
        </div>
        <button onClick={() => setAddingType(addingType === type ? null : type)} className="flex items-center gap-1.5 text-sm text-brand-primary font-medium hover:bg-brand-primary/5 px-3 py-1.5 rounded-lg transition-colors">
          <Plus size={15} /> Add
        </button>
      </div>

      <AnimatePresence>
        {addingType === type && (
          <AddSkillForm
            type={type}
            onAdd={async (skill) => {
              if (type === 'teach') setTeachSkills(p => [...p, skill])
              else setLearnSkills(p => [...p, skill])
              setAddingType(null)
              await refreshUser()
            }}
            onCancel={() => setAddingType(null)}
          />
        )}
      </AnimatePresence>

      {skills.length === 0 ? (
        <p className="text-center text-brand-muted text-sm py-8">No skills added yet. Click Add to get started.</p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {skills.map(skill => (
            <SkillCard
              key={skill.id || skill.name}
              skill={skill}
              onEdit={(id, data) => handleEdit(id, data, type)}
              onDelete={(id) => handleDelete(id, type)}
            />
          ))}
        </div>
      )}
    </div>
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-brand-text dark:text-white">My Skills</h1>
        <p className="text-brand-muted mt-1">Manage skills you can teach and skills you want to learn.</p>
      </div>
      <SkillSection title="Skills I Can Teach" icon={BookOpen} skills={teachSkills} type="teach" iconColor="bg-brand-accent/10 text-brand-accent" />
      <SkillSection title="Skills I Want to Learn" icon={Lightbulb} skills={learnSkills} type="learn" iconColor="bg-brand-primary/10 text-brand-primary" />
    </div>
  )
}
