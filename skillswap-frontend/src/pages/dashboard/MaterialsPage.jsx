import React, { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FileText, Plus, Search, Download, ExternalLink, Trash2,
  BookOpen, Upload, X, Eye, Link2, Video, Code2, StickyNote, Globe, Users
} from 'lucide-react'
import { materialService } from '../../services/authService'
import { useAuth } from '../../context/AuthContext'
import Avatar from '../../components/common/Avatar'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import { SkeletonCard } from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'

const CATEGORIES = ['All', 'Programming', 'Design', 'Data Science', 'Marketing', 'Communication', 'Business', 'Languages', 'Other']
const TYPES = ['Notes', 'PDF', 'Video', 'Link', 'Slides', 'Code']

const typeStyles = {
  PDF: 'bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400',
  Video: 'bg-purple-50 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400',
  Link: 'bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400',
  Slides: 'bg-orange-50 dark:bg-orange-500/10 text-orange-600 dark:text-orange-400',
  Code: 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  Notes: 'bg-brand-primary/10 text-brand-primary',
}

function TypeIcon({ type }) {
  switch (type) {
    case 'Video': return <Video size={13} />
    case 'Link': return <Link2 size={13} />
    case 'Code': return <Code2 size={13} />
    case 'Notes': return <StickyNote size={13} />
    default: return <FileText size={13} />
  }
}

export default function MaterialsPage() {
  const { user } = useAuth()
  const [materials, setMaterials] = useState([])
  const [loading, setLoading] = useState(true)
  const [showAdd, setShowAdd] = useState(false)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [mineOnly, setMineOnly] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [downloadingId, setDownloadingId] = useState(null)
  const [previewMaterial, setPreviewMaterial] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const [form, setForm] = useState({
    title: '',
    skillName: '',
    category: 'Programming',
    materialType: 'Notes',
    visibility: 'EVERYONE',
    description: '',
    resourceUrl: '',
    notesContent: '',
  })
  const [file, setFile] = useState(null)

  const loadMaterials = useCallback(async () => {
    setLoading(true)
    try {
      const res = await materialService.getMaterials({
        query: search,
        category: category === 'All' ? '' : category,
        mine: mineOnly,
      })
      setMaterials(res.data || [])
    } catch {
      setMaterials([])
    } finally {
      setLoading(false)
    }
  }, [search, category, mineOnly])

  useEffect(() => {
    const timer = setTimeout(loadMaterials, 200)
    return () => clearTimeout(timer)
  }, [loadMaterials])

  const handleFileChange = (e) => {
    const picked = e.target.files?.[0]
    if (!picked) return
    if (picked.size > 3 * 1024 * 1024) {
      toast.error('Please choose a file under 3 MB')
      e.target.value = ''
      return
    }
    setFile(picked)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) {
      toast.error('Material title is required')
      return
    }
    if (!file && !form.resourceUrl.trim() && !form.notesContent.trim()) {
      toast.error('Add a file, resource link, or study notes')
      return
    }

    setSubmitting(true)
    try {
      const fd = new FormData()
      fd.append('title', form.title.trim())
      fd.append('skillName', form.skillName.trim())
      fd.append('category', form.category)
      fd.append('materialType', form.materialType)
      fd.append('visibility', form.visibility)
      fd.append('description', form.description.trim())
      fd.append('resourceUrl', form.resourceUrl.trim())
      fd.append('notesContent', form.notesContent.trim())
      if (file) fd.append('file', file)

      const res = await materialService.createMaterial(fd)
      setMaterials(prev => [res.data, ...prev])
      setForm({
        title: '',
        skillName: '',
        category: 'Programming',
        materialType: 'Notes',
        visibility: 'EVERYONE',
        description: '',
        resourceUrl: '',
        notesContent: '',
      })
      setFile(null)
      setShowAdd(false)
      toast.success('Material added! +15 XP')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add material')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDownload = async (material) => {
    setDownloadingId(material.id)
    try {
      const res = await materialService.getMaterialDetail(material.id)
      const detail = res.data
      if (detail?.fileData) {
        const a = document.createElement('a')
        a.href = detail.fileData
        a.download = detail.fileName || `${material.title}.bin`
        document.body.appendChild(a)
        a.click()
        a.remove()
        setMaterials(prev => prev.map(m => (m.id === material.id ? { ...m, downloads: (m.downloads || 0) + 1 } : m)))
      } else {
        toast.error('No downloadable file attached')
      }
    } catch {
      toast.error('Failed to download file')
    } finally {
      setDownloadingId(null)
    }
  }

  const handleOpenPreview = async (material) => {
    setPreviewMaterial(material)
    try {
      const res = await materialService.getMaterialDetail(material.id)
      if (res.data) {
        setPreviewMaterial(res.data)
        setMaterials(prev => prev.map(m => (m.id === material.id ? { ...m, downloads: res.data.downloads } : m)))
      }
    } catch {}
  }

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return
    setDeleting(true)
    try {
      await materialService.deleteMaterial(confirmDelete.id)
      setMaterials(prev => prev.filter(m => m.id !== confirmDelete.id))
      toast.success('Material deleted')
      setConfirmDelete(null)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete material')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-brand-text dark:text-white">Learning Materials</h1>
          <p className="text-brand-muted mt-1">Share study notes, PDFs, slides, and resource links with SkillSwap learners.</p>
        </div>
        <button
          onClick={() => setShowAdd(p => !p)}
          className="btn-primary text-sm py-2.5 flex items-center gap-2 self-start sm:self-auto"
        >
          {showAdd ? <><X size={16} /> Close Form</> : <><Plus size={16} /> Add Material</>}
        </button>
      </div>

      {/* Add Material Form */}
      <AnimatePresence>
        {showAdd && (
          <motion.form
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            onSubmit={handleSubmit}
            className="card border-brand-primary/30 space-y-4"
          >
            <div className="flex items-center gap-2">
              <BookOpen size={18} className="text-brand-primary" />
              <h2 className="font-bold text-brand-text dark:text-white">Share New Study Material</h2>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-brand-muted mb-1">Title *</label>
                <input
                  value={form.title}
                  onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
                  placeholder="e.g. Spring Boot REST API Cheat Sheet"
                  className="input-field text-sm py-2.5"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-brand-muted mb-1">Skill Tag</label>
                <input
                  value={form.skillName}
                  onChange={e => setForm(p => ({ ...p, skillName: e.target.value }))}
                  placeholder="e.g. Java, React, Figma"
                  className="input-field text-sm py-2.5"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-brand-muted mb-1">Category</label>
                  <select
                    value={form.category}
                    onChange={e => setForm(p => ({ ...p, category: e.target.value }))}
                    className="input-field text-sm py-2.5"
                  >
                    {CATEGORIES.filter(c => c !== 'All').map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brand-muted mb-1">Type</label>
                  <select
                    value={form.materialType}
                    onChange={e => setForm(p => ({ ...p, materialType: e.target.value }))}
                    className="input-field text-sm py-2.5"
                  >
                    {TYPES.map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-brand-muted mb-1">Short Description</label>
                <input
                  value={form.description}
                  onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                  placeholder="What learners will get from this material..."
                  className="input-field text-sm py-2.5"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-brand-muted mb-1">Resource Link (optional)</label>
                <input
                  value={form.resourceUrl}
                  onChange={e => setForm(p => ({ ...p, resourceUrl: e.target.value }))}
                  placeholder="https://youtube.com/... or Google Drive / GitHub link"
                  className="input-field text-sm py-2.5"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-brand-muted mb-1">Study Notes / Content (optional)</label>
              <textarea
                value={form.notesContent}
                onChange={e => setForm(p => ({ ...p, notesContent: e.target.value }))}
                rows={4}
                placeholder="Paste key notes, code snippets, formulas, or a topic checklist..."
                className="input-field text-sm resize-y"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-brand-muted mb-1.5">Who Can See This Material?</label>
              <div className="grid sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setForm(p => ({ ...p, visibility: 'EVERYONE' }))}
                  className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${
                    form.visibility === 'EVERYONE'
                      ? 'border-brand-primary bg-brand-primary/10 text-brand-primary'
                      : 'border-gray-200 dark:border-white/10 text-brand-muted hover:border-brand-primary/40'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    form.visibility === 'EVERYONE' ? 'bg-brand-primary text-white' : 'bg-brand-light dark:bg-white/5'
                  }`}>
                    <Globe size={16} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-brand-text dark:text-white">Everyone (Discover People)</p>
                    <p className="text-[11px] text-brand-muted truncate">Visible to all SkillSwap learners</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setForm(p => ({ ...p, visibility: 'CONNECTIONS' }))}
                  className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${
                    form.visibility === 'CONNECTIONS'
                      ? 'border-brand-primary bg-brand-primary/10 text-brand-primary'
                      : 'border-gray-200 dark:border-white/10 text-brand-muted hover:border-brand-primary/40'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    form.visibility === 'CONNECTIONS' ? 'bg-brand-primary text-white' : 'bg-brand-light dark:bg-white/5'
                  }`}>
                    <Users size={16} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-brand-text dark:text-white">Connections Only</p>
                    <p className="text-[11px] text-brand-muted truncate">Visible only to connected people</p>
                  </div>
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-3 flex-wrap">
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border-2 border-dashed border-brand-primary/40 text-brand-primary text-xs font-semibold cursor-pointer hover:bg-brand-primary/5 transition-colors">
                  <Upload size={14} />
                  <span>{file ? file.name : 'Attach File (PDF, DOC, PPT, Image ≤ 3 MB)'}</span>
                  <input
                    type="file"
                    onChange={handleFileChange}
                    className="hidden"
                    accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.md,.zip,.png,.jpg,.jpeg"
                  />
                </label>
                {file && (
                  <button
                    type="button"
                    onClick={() => setFile(null)}
                    className="text-xs text-red-500 hover:underline"
                  >
                    Remove file
                  </button>
                )}
              </div>

              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="px-4 py-2 rounded-xl border border-gray-200 dark:border-white/10 text-sm text-brand-muted hover:text-brand-text"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary text-sm py-2 px-5 disabled:opacity-60"
                >
                  {submitting ? 'Uploading...' : 'Publish Material'}
                </button>
              </div>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-muted" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search materials by title, skill, or author..."
            className="input-field pl-10"
          />
        </div>
        <select
          value={category}
          onChange={e => setCategory(e.target.value)}
          className="px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-white/10 bg-white dark:bg-[#181D35] text-brand-text dark:text-white text-sm"
        >
          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <button
          onClick={() => setMineOnly(p => !p)}
          className={`px-4 py-3 rounded-xl border-2 text-sm font-medium transition-all ${
            mineOnly
              ? 'border-brand-primary bg-brand-primary/10 text-brand-primary'
              : 'border-gray-200 dark:border-white/10 text-brand-muted hover:border-brand-primary'
          }`}
        >
          My Uploads
        </button>
      </div>

      {/* Materials Grid */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : materials.length === 0 ? (
        <div className="text-center py-16 card">
          <FileText size={48} className="text-brand-primary/25 mx-auto mb-3" />
          <h3 className="font-bold text-brand-text dark:text-white">No materials shared yet</h3>
          <p className="text-brand-muted text-sm mt-1">
            Be the first to share notes, PDFs, or useful learning links with the community.
          </p>
          <button onClick={() => setShowAdd(true)} className="btn-primary text-sm mt-4 inline-flex items-center gap-2">
            <Plus size={15} /> Add First Material
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {materials.map((m, idx) => (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04 }}
              className="card flex flex-col justify-between hover:shadow-brand transition-all"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${typeStyles[m.materialType] || typeStyles.Notes}`}>
                    <TypeIcon type={m.materialType} />
                    {m.materialType || 'Notes'}
                  </span>
                  <div className="flex items-center gap-2">
                    <span
                      title={m.visibility === 'CONNECTIONS' ? 'Connections Only' : 'Visible to Everyone'}
                      className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full ${
                        m.visibility === 'CONNECTIONS'
                          ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                          : 'bg-gray-100 dark:bg-white/5 text-brand-muted'
                      }`}
                    >
                      {m.visibility === 'CONNECTIONS' ? <Users size={11} /> : <Globe size={11} />}
                      {m.visibility === 'CONNECTIONS' ? 'Connections' : 'Everyone'}
                    </span>
                    <span className="text-xs text-brand-muted">{m.category}</span>
                    {m.authorId === user?.id && (
                      <button
                        onClick={() => setConfirmDelete(m)}
                        title="Delete material"
                        className="p-1 text-brand-muted hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>

                <h3 className="font-bold text-brand-text dark:text-white leading-snug mb-1.5">{m.title}</h3>

                {m.skillName && (
                  <span className="inline-block text-xs bg-brand-accent/10 text-brand-accent px-2.5 py-0.5 rounded-full font-medium mb-2">
                    {m.skillName}
                  </span>
                )}

                {m.description && (
                  <p className="text-sm text-brand-muted line-clamp-2 mb-3 leading-relaxed">{m.description}</p>
                )}

                {m.fileName && (
                  <p className="text-xs text-brand-muted mb-3 truncate">Attachment: {m.fileName}</p>
                )}
              </div>

              <div className="pt-3 border-t border-gray-100 dark:border-white/5 space-y-3">
                <div className="flex items-center justify-between text-xs text-brand-muted">
                  <div className="flex items-center gap-2 min-w-0">
                    <Avatar user={{ fullName: m.authorName, avatarUrl: m.authorAvatarUrl }} size="xs" />
                    <span className="truncate font-medium text-brand-text dark:text-white/80">{m.authorName || 'Member'}</span>
                  </div>
                  <span>{m.downloads || 0} views</span>
                </div>

                <div className="flex gap-2 flex-wrap">
                  {m.notesContent && (
                    <button
                      onClick={() => handleOpenPreview(m)}
                      className="flex-1 py-2 px-3 rounded-xl bg-brand-primary/10 text-brand-primary hover:bg-brand-primary hover:text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
                    >
                      <Eye size={13} /> Read Notes
                    </button>
                  )}
                  {m.resourceUrl && (
                    <a
                      href={m.resourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 py-2 px-3 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-500 hover:text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
                    >
                      <ExternalLink size={13} /> Open Link
                    </a>
                  )}
                  {m.hasFile && (
                    <button
                      onClick={() => handleDownload(m)}
                      disabled={downloadingId === m.id}
                      className="flex-1 py-2 px-3 rounded-xl bg-brand-accent/10 text-brand-accent hover:bg-brand-accent hover:text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-all disabled:opacity-60"
                    >
                      <Download size={13} /> {downloadingId === m.id ? 'Loading...' : 'Download'}
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Notes Preview Modal */}
      <AnimatePresence>
        {previewMaterial && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewMaterial(null)}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="bg-white dark:bg-[#181D35] border border-gray-200 dark:border-white/10 rounded-3xl max-w-2xl w-full max-h-[82vh] flex flex-col shadow-glass"
            >
              <div className="flex items-start justify-between gap-4 p-5 border-b border-gray-100 dark:border-white/10">
                <div>
                  <h2 className="text-lg font-extrabold text-brand-text dark:text-white">{previewMaterial.title}</h2>
                  <p className="text-xs text-brand-muted mt-0.5">
                    Shared by {previewMaterial.authorName} {previewMaterial.skillName ? `· ${previewMaterial.skillName}` : ''}
                  </p>
                </div>
                <button onClick={() => setPreviewMaterial(null)} className="p-1.5 rounded-lg text-brand-muted hover:text-brand-text">
                  <X size={18} />
                </button>
              </div>
              <div className="p-5 overflow-y-auto space-y-4">
                {previewMaterial.description && (
                  <p className="text-sm text-brand-muted">{previewMaterial.description}</p>
                )}
                <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-brand-text dark:text-white/90 bg-brand-light dark:bg-white/5 rounded-2xl p-4">
                  {previewMaterial.notesContent}
                </pre>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title="Delete Material?"
        message={`Are you sure you want to delete "${confirmDelete?.title || 'this material'}"? This action cannot be undone.`}
        confirmText="Delete Material"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  )
}
