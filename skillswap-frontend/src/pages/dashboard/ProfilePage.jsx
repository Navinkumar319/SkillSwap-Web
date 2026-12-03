import React, { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { Camera, MapPin, GraduationCap, Edit3, Save, X, Plus } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { userService, skillService } from '../../services/authService'
import Avatar from '../../components/common/Avatar'
import AvatarPreviewModal from '../../components/common/AvatarPreviewModal'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import toast from 'react-hot-toast'

const LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert']

// Center-crop and smoothly downscale large photos before upload to prevent pixel aliasing
async function prepareCrispAvatar(file, targetSize = 512) {
  try {
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result)
      reader.onerror = reject
      reader.readAsDataURL(file)
    })

    const img = await new Promise((resolve, reject) => {
      const el = new Image()
      el.onload = () => resolve(el)
      el.onerror = reject
      el.src = dataUrl
    })

    const side = Math.min(img.naturalWidth || img.width, img.naturalHeight || img.height)
    if (!side) return file

    const sx = Math.floor(((img.naturalWidth || img.width) - side) / 2)
    const sy = Math.floor(((img.naturalHeight || img.height) - side) / 2)

    let canvas = document.createElement('canvas')
    canvas.width = side
    canvas.height = side
    const ctx = canvas.getContext('2d')
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(img, sx, sy, side, side, 0, 0, side, side)

    // Progressive halving avoids jagged edges on large high-resolution photos
    while (canvas.width / 2 >= targetSize) {
      const nextSize = Math.floor(canvas.width / 2)
      const step = document.createElement('canvas')
      step.width = nextSize
      step.height = nextSize
      const sctx = step.getContext('2d')
      sctx.imageSmoothingEnabled = true
      sctx.imageSmoothingQuality = 'high'
      sctx.drawImage(canvas, 0, 0, nextSize, nextSize)
      canvas = step
    }

    const out = document.createElement('canvas')
    out.width = targetSize
    out.height = targetSize
    const octx = out.getContext('2d')
    octx.imageSmoothingEnabled = true
    octx.imageSmoothingQuality = 'high'
    octx.drawImage(canvas, 0, 0, targetSize, targetSize)

    const blob = await new Promise(resolve => out.toBlob(resolve, 'image/jpeg', 0.92))
    if (!blob) return file
    return new File([blob], 'avatar.jpg', { type: 'image/jpeg' })
  } catch {
    return file
  }
}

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
  const [showPhotoPreview, setShowPhotoPreview] = useState(false)
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    bio: user?.bio || '',
    location: user?.location || '',
    education: user?.education || '',
  })
  const [teachSkills, setTeachSkills] = useState(user?.teachSkills || [])
  const [learnSkills, setLearnSkills] = useState(user?.learnSkills || [])
  const [addingSkill, setAddingSkill] = useState(null) // 'teach' | 'learn'
  const [newSkill, setNewSkill] = useState({ name: '', level: 'Intermediate', category: '' })
  const [categorySuggestions, setCategorySuggestions] = useState([])

  useEffect(() => {
    skillService.getCategories()
      .then(res => setCategorySuggestions(Array.isArray(res.data) ? res.data.filter(Boolean) : []))
      .catch(() => {})
  }, [])

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) { toast.error('Image must be under 5MB'); return }
    const preparedFile = await prepareCrispAvatar(file, 512)
    const formData = new FormData()
    formData.append('avatar', preparedFile)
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
    const cleanName = newSkill.name.trim()
    if (!cleanName) { toast.error('Enter skill name'); return }
    const payload = {
      ...newSkill,
      name: cleanName,
      category: newSkill.category.trim(),
    }
    try {
      let res
      if (addingSkill === 'teach') {
        res = await skillService.addSkillToTeach(payload)
        setTeachSkills(p => [...p, res.data || { ...payload, id: Date.now().toString() }])
      } else {
        res = await skillService.addSkillToLearn(payload)
        setLearnSkills(p => [...p, res.data || { ...payload, id: Date.now().toString() }])
      }
      await refreshUser()
      skillService.getCategories()
        .then(r => setCategorySuggestions(Array.isArray(r.data) ? r.data.filter(Boolean) : []))
        .catch(() => {})
      toast.success('Skill added!')
      setAddingSkill(null)
      setNewSkill({ name: '', level: 'Intermediate', category: '' })
    } catch {
      toast.error('Failed to add skill')
    }
  }

  const [confirmSkill, setConfirmSkill] = useState(null)
  const [deletingSkill, setDeletingSkill] = useState(false)

  const handleConfirmDeleteSkill = async () => {
    if (!confirmSkill) return
    setDeletingSkill(true)
    try {
      await skillService.deleteSkill(confirmSkill.id)
      if (confirmSkill.type === 'teach') setTeachSkills(p => p.filter(s => s.id !== confirmSkill.id))
      else setLearnSkills(p => p.filter(s => s.id !== confirmSkill.id))
      await refreshUser()
      toast.success('Skill removed')
      setConfirmSkill(null)
    } catch {
      toast.error('Failed to remove skill')
    } finally {
      setDeletingSkill(false)
    }
  }

  return (
    <div className="space-y-4">
      {/* Profile card */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row items-start gap-4">
          {/* Avatar */}
          <div className="relative flex-shrink-0">
            <button
              type="button"
              onClick={() => setShowPhotoPreview(true)}
              aria-label="View profile photo"
              title="Click to view photo"
              className="block rounded-full focus:outline-none focus:ring-2 focus:ring-brand-primary/40 hover:opacity-95 transition-opacity cursor-pointer"
            >
              <Avatar user={user} size="xl" />
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label="Change profile photo"
              title="Change photo"
              className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-brand-primary text-white border-2 border-white dark:border-[#181D35] shadow-md hover:scale-105 transition-transform flex items-center justify-center"
            >
              <Camera size={13} />
            </button>
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0 w-full">
            {editing ? (
              <div className="space-y-3">
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-brand-muted mb-1">Full Name</label>
                    <input value={form.fullName} onChange={e => setForm(p => ({ ...p, fullName: e.target.value }))} className="input-field text-xs sm:text-sm py-2" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-brand-muted mb-1">Location</label>
                    <input value={form.location} onChange={e => setForm(p => ({ ...p, location: e.target.value }))} className="input-field text-xs sm:text-sm py-2" placeholder="City, Country" />
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-brand-muted mb-1">Education</label>
                    <input value={form.education} onChange={e => setForm(p => ({ ...p, education: e.target.value }))} className="input-field text-xs sm:text-sm py-2" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-brand-muted mb-1">Bio</label>
                    <input value={form.bio} onChange={e => setForm(p => ({ ...p, bio: e.target.value }))} className="input-field text-xs sm:text-sm py-2" placeholder="Tell others about yourself..." />
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={handleSave} disabled={saving} className="btn-primary text-xs sm:text-sm py-1.5 px-3.5 flex items-center gap-1.5">
                    <Save size={13} /> Save Changes
                  </button>
                  <button onClick={() => setEditing(false)} className="btn-secondary text-xs sm:text-sm py-1.5 px-3.5">
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h1 className="text-lg sm:text-xl font-extrabold text-brand-text dark:text-white truncate">{user?.fullName}</h1>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-brand-muted mt-0.5">
                      <span>{user?.email}</span>
                      {user?.location && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin size={12} /> {user.location}
                        </span>
                      )}
                      {user?.education && (
                        <span className="inline-flex items-center gap-1">
                          <GraduationCap size={12} /> {user.education}
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => setEditing(true)}
                    aria-label="Edit profile"
                    className="p-1.5 rounded-lg border border-gray-200 dark:border-white/10 text-brand-muted hover:border-brand-primary hover:text-brand-primary transition-all flex-shrink-0"
                  >
                    <Edit3 size={15} />
                  </button>
                </div>
                {user?.bio && <p className="text-brand-text dark:text-white/80 text-xs sm:text-sm leading-snug mt-2">{user.bio}</p>}

                {/* Compact stats row */}
                <div className="flex flex-wrap gap-2.5 mt-3">
                  {[
                    { label: 'XP', value: user?.xp || 0 },
                    { label: 'Level', value: `Lv.${Math.floor((user?.xp || 0) / 500) + 1}` },
                    { label: 'Sessions', value: user?.completedSessions || 0 },
                    { label: 'Rating', value: user?.rating?.toFixed(1) || '—' },
                  ].map(s => (
                    <div key={s.label} className="flex items-center gap-1.5 bg-brand-light dark:bg-white/5 rounded-xl px-3 py-1.5 text-xs">
                      <span className="font-black text-brand-primary">{s.value}</span>
                      <span className="text-brand-muted">{s.label}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </motion.div>

      {/* Skills sections */}
      <div className="grid md:grid-cols-2 gap-4">
        {[
          { title: 'Skills I Can Teach', skills: teachSkills, type: 'teach', desc: 'Skills you can offer to others' },
          { title: 'Skills I Want to Learn', skills: learnSkills, type: 'learn', desc: 'Skills you want to acquire' },
        ].map(({ title, skills, type, desc }) => (
        <motion.div key={type} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card p-4">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="font-bold text-sm sm:text-base text-brand-text dark:text-white">{title}</h2>
              <p className="text-xs text-brand-muted">{desc}</p>
            </div>
            <button
              onClick={() => setAddingSkill(type)}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-brand-primary/10 text-brand-primary text-xs font-semibold hover:bg-brand-primary/20 transition-colors"
            >
              <Plus size={13} /> Add Skill
            </button>
          </div>

          {addingSkill === type && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="bg-brand-light dark:bg-white/5 rounded-xl p-3 mb-3 space-y-2.5"
            >
              <div className="grid sm:grid-cols-3 gap-2">
                <input
                  value={newSkill.name}
                  onChange={e => setNewSkill(p => ({ ...p, name: e.target.value }))}
                  placeholder="Skill name"
                  className="input-field text-xs py-1.5"
                />
                <select value={newSkill.level} onChange={e => setNewSkill(p => ({ ...p, level: e.target.value }))} className="input-field text-xs py-1.5">
                  {LEVELS.map(l => <option key={l}>{l}</option>)}
                </select>
                <input
                  list="profile-skill-categories"
                  value={newSkill.category}
                  onChange={e => setNewSkill(p => ({ ...p, category: e.target.value }))}
                  placeholder="Category (optional)"
                  className="input-field text-xs py-1.5"
                />
                <datalist id="profile-skill-categories">
                  {categorySuggestions.map(c => <option key={c} value={c} />)}
                </datalist>
              </div>
              <div className="flex gap-2">
                <button onClick={handleAddSkill} className="btn-primary text-xs py-1.5 px-3">Add</button>
                <button onClick={() => setAddingSkill(null)} className="text-xs text-brand-muted hover:text-brand-text px-2">Cancel</button>
              </div>
            </motion.div>
          )}

          {skills.length === 0 ? (
            <p className="text-brand-muted text-xs text-center py-4">No skills added yet.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {skills.map(skill => (
                <SkillTag
                  key={skill.id || skill.name}
                  skill={skill}
                  onDelete={(id) => setConfirmSkill({ id, name: skill.name, type })}
                />
              ))}
            </div>
          )}
        </motion.div>
        ))}
      </div>

      <AvatarPreviewModal
        open={showPhotoPreview}
        user={user}
        onClose={() => setShowPhotoPreview(false)}
        onChangePhoto={() => {
          setShowPhotoPreview(false)
          fileInputRef.current?.click()
        }}
      />

      <ConfirmDialog
        open={Boolean(confirmSkill)}
        title="Delete Skill?"
        message={`Are you sure you want to remove "${confirmSkill?.name || 'this skill'}" from your profile?`}
        confirmText="Remove Skill"
        loading={deletingSkill}
        onConfirm={handleConfirmDeleteSkill}
        onCancel={() => setConfirmSkill(null)}
      />
    </div>
  )
}
