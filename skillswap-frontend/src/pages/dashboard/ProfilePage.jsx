import React, { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { Camera, MapPin, GraduationCap, Edit3, Save, X, Plus } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { userService, skillService } from '../../services/authService'
import Avatar from '../../components/common/Avatar'
import toast from 'react-hot-toast'

const LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert']
const CATEGORIES = ['Programming', 'Design', 'Business', 'Marketing', 'Data Science', 'Communication', 'Languages', 'Music', 'Arts', 'Other']

function SkillTag({ skill, onDelete }) {
  const levelColors = {
    Beginner: 'bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-500/30',
    Intermediate: 'bg-yellow-50 dark:bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-200 dark:border-yellow-500/30',
    Advanced: 'bg-orange-50 dark:bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-200 dark:border-orange-500/30',
    Expert: 'bg-purple-50 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-200 dark:border-purple-500/30',
  }

  return (
    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-sm font-medium ${levelColors[skill.level] || levelColors.Beginner}`}>
      {skill.name}
      <span className="text-xs opacity-70">{skill.level}</span>
      {onDelete && (
        <button onClick={() => onDelete(skill.id)} className="ml-1 hover:text-red-400 transition-colors">
          <X size={12} />
        </button>
      )}
    </div>
  )
}

export default function ProfilePage() {
  const { user, updateUser, refreshUser } = useAuth()
  const fileInputRef = useRef(null)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    bio: user?.bio || '',
    location: user?.location || '',
    education: user?.education || '',
  })
  const [teachSkills, setTeachSkills] = useState(user?.teachSkills || [])
  const [learnSkills, setLearnSkills] = useState(user?.learnSkills || [])
  const [addingSkill, setAddingSkill] = useState(null) // 'teach' | 'learn'
  const [newSkill, setNewSkill] = useState({ name: '', level: 'Intermediate', category: 'Programming' })

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) { toast.error('Image must be under 2MB'); return }
    const formData = new FormData()
    formData.append('avatar', file)
    try {
      const res = await userService.uploadAvatar(formData)
      updateUser({ avatarUrl: res.data.avatarUrl })
      toast.success('Profile photo updated!')
    } catch {
      toast.error('Failed to upload photo')
    }
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      await userService.updateProfile(form)
      updateUser(form)
      setEditing(false)
      toast.success('Profile updated!')
    } catch {
      toast.error('Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  const handleAddSkill = async () => {
    if (!newSkill.name) { toast.error('Enter skill name'); return }
    try {
      let res
      if (addingSkill === 'teach') {
        res = await skillService.addSkillToTeach(newSkill)
        setTeachSkills(p => [...p, res.data || { ...newSkill, id: Date.now().toString() }])
      } else {
        res = await skillService.addSkillToLearn(newSkill)
        setLearnSkills(p => [...p, res.data || { ...newSkill, id: Date.now().toString() }])
      }
      await refreshUser()
      toast.success('Skill added!')
      setAddingSkill(null)
      setNewSkill({ name: '', level: 'Intermediate', category: 'Programming' })
    } catch {
      toast.error('Failed to add skill')
    }
  }

  const handleDeleteSkill = async (id, type) => {
    try {
      await skillService.deleteSkill(id)
      if (type === 'teach') setTeachSkills(p => p.filter(s => s.id !== id))
      else setLearnSkills(p => p.filter(s => s.id !== id))
      await refreshUser()
      toast.success('Skill removed')
    } catch {
      toast.error('Failed to remove skill')
    }
  }

  return (
    <div className="space-y-6">
      {/* Profile card */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card">
        <div className="flex flex-col sm:flex-row items-start gap-6">
          {/* Avatar */}
          <div className="relative group">
            <Avatar user={user} size="2xl" />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="absolute inset-0 rounded-full bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
            >
              <Camera size={22} className="text-white" />
            </button>
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            {editing ? (
              <div className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-brand-muted mb-1">Full Name</label>
                    <input value={form.fullName} onChange={e => setForm(p => ({ ...p, fullName: e.target.value }))} className="input-field text-sm py-2" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-brand-muted mb-1">Location</label>
                    <input value={form.location} onChange={e => setForm(p => ({ ...p, location: e.target.value }))} className="input-field text-sm py-2" placeholder="City, Country" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-brand-muted mb-1">Bio</label>
                  <textarea value={form.bio} onChange={e => setForm(p => ({ ...p, bio: e.target.value }))} rows={3} className="input-field text-sm resize-none" placeholder="Tell others about yourself..." />
                </div>
                <div>
                  <label className="block text-xs font-medium text-brand-muted mb-1">Education</label>
                  <input value={form.education} onChange={e => setForm(p => ({ ...p, education: e.target.value }))} className="input-field text-sm py-2" />
                </div>
                <div className="flex gap-2">
                  <button onClick={handleSave} disabled={saving} className="btn-primary text-sm py-2 flex items-center gap-1.5">
                    <Save size={14} /> Save Changes
                  </button>
                  <button onClick={() => setEditing(false)} className="btn-secondary text-sm py-2">
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-start justify-between">
                  <div>
                    <h1 className="text-2xl font-extrabold text-brand-text dark:text-white">{user?.fullName}</h1>
                    <p className="text-brand-muted mt-0.5">{user?.email}</p>
                    {user?.location && (
                      <div className="flex items-center gap-1.5 mt-1 text-brand-muted text-sm">
                        <MapPin size={14} />
                        <span>{user.location}</span>
                      </div>
                    )}
                    {user?.education && (
                      <div className="flex items-center gap-1.5 mt-1 text-brand-muted text-sm">
                        <GraduationCap size={14} />
                        <span>{user.education}</span>
                      </div>
                    )}
                  </div>
                  <button onClick={() => setEditing(true)} className="p-2 rounded-xl border border-gray-200 dark:border-white/10 text-brand-muted hover:border-brand-primary hover:text-brand-primary transition-all">
                    <Edit3 size={18} />
                  </button>
                </div>
                {user?.bio && <p className="text-brand-text dark:text-white/80 text-sm leading-relaxed mt-3">{user.bio}</p>}

                {/* Stats row */}
                <div className="flex flex-wrap gap-4 mt-4">
                  {[
                    { label: 'XP', value: user?.xp || 0 },
                    { label: 'Level', value: `Lv.${Math.floor((user?.xp || 0) / 500) + 1}` },
                    { label: 'Sessions', value: user?.completedSessions || 0 },
                    { label: 'Rating', value: user?.rating?.toFixed(1) || '—' },
                  ].map(s => (
                    <div key={s.label} className="text-center bg-brand-light dark:bg-white/5 rounded-xl px-4 py-2">
                      <p className="font-black text-brand-primary">{s.value}</p>
                      <p className="text-xs text-brand-muted">{s.label}</p>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </motion.div>

      {/* Skills sections */}
      <div className="grid lg:grid-cols-2 gap-6">
        {[
          { title: 'Skills I Can Teach', skills: teachSkills, type: 'teach', color: 'brand-accent', desc: 'Skills you can offer to others' },
          { title: 'Skills I Want to Learn', skills: learnSkills, type: 'learn', color: 'brand-primary', desc: 'Skills you want to acquire' },
        ].map(({ title, skills, type, color, desc }) => (
        <motion.div key={type} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-bold text-brand-text dark:text-white">{title}</h2>
              <p className="text-xs text-brand-muted mt-0.5">{desc}</p>
            </div>
            <button
              onClick={() => setAddingSkill(type)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand-primary/10 text-brand-primary text-sm font-medium hover:bg-brand-primary/20 transition-colors"
            >
              <Plus size={14} /> Add Skill
            </button>
          </div>

          {addingSkill === type && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="bg-brand-light dark:bg-white/5 rounded-xl p-4 mb-4 space-y-3"
            >
              <div className="grid sm:grid-cols-3 gap-3">
                <input
                  value={newSkill.name}
                  onChange={e => setNewSkill(p => ({ ...p, name: e.target.value }))}
                  placeholder="Skill name"
                  className="input-field text-sm py-2"
                />
                <select value={newSkill.level} onChange={e => setNewSkill(p => ({ ...p, level: e.target.value }))} className="input-field text-sm py-2">
                  {LEVELS.map(l => <option key={l}>{l}</option>)}
                </select>
                <select value={newSkill.category} onChange={e => setNewSkill(p => ({ ...p, category: e.target.value }))} className="input-field text-sm py-2">
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="flex gap-2">
                <button onClick={handleAddSkill} className="btn-primary text-sm py-1.5">Add</button>
                <button onClick={() => setAddingSkill(null)} className="text-sm text-brand-muted hover:text-brand-text">Cancel</button>
              </div>
            </motion.div>
          )}

          {skills.length === 0 ? (
            <p className="text-brand-muted text-sm text-center py-6">No skills added yet.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {skills.map(skill => (
                <SkillTag key={skill.id || skill.name} skill={skill} onDelete={(id) => handleDeleteSkill(id, type)} />
              ))}
            </div>
          )}
        </motion.div>
        ))}
      </div>
    </div>
  )
}
