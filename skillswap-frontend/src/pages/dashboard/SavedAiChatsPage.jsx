import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Bookmark, Bot, Trash2, MessageSquare, ArrowLeft, ChevronDown, ChevronUp } from 'lucide-react'
import { aiService } from '../../services/authService'
import { SkeletonCard } from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'

export default function SavedAiChatsPage() {
  const navigate = useNavigate()
  const [chats, setChats] = useState([])
  const [loading, setLoading] = useState(true)
  const [expandedId, setExpandedId] = useState(null)

  useEffect(() => {
    aiService.getSavedChats()
      .then(res => setChats(res.data || []))
      .catch(() => setChats([]))
      .finally(() => setLoading(false))
  }, [])

  const handleDelete = async (id) => {
    try {
      await aiService.deleteSavedChat(id)
      setChats(prev => prev.filter(c => c.id !== id))
      toast.success('Saved chat removed')
    } catch {
      toast.error('Failed to delete saved chat')
    }
  }

  const handleContinueInChat = (chat) => {
    navigate('/dashboard/ai-assistant', { state: { loadMessages: chat.messages || [] } })
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <Bookmark size={22} className="text-brand-primary" />
            <h1 className="text-2xl font-extrabold text-brand-text dark:text-white">Saved AI Chats</h1>
          </div>
          <p className="text-brand-muted text-sm">All your saved AI Skill Coach answers and full study conversations.</p>
        </div>

        <button
          onClick={() => navigate('/dashboard/ai-assistant')}
          className="btn-primary text-sm py-2.5 flex items-center gap-2 self-start sm:self-auto"
        >
          <ArrowLeft size={15} /> Back to AI Chat
        </button>
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : chats.length === 0 ? (
        <div className="card text-center py-16">
          <Bookmark size={48} className="text-brand-primary/25 mx-auto mb-3" />
          <h3 className="font-bold text-brand-text dark:text-white">No saved AI messages yet</h3>
          <p className="text-brand-muted text-sm mt-1">
            In AI Chat, click <strong>Save Chat</strong> or <strong>Save</strong> on any AI response to keep it here.
          </p>
          <button
            onClick={() => navigate('/dashboard/ai-assistant')}
            className="btn-primary text-sm mt-4 inline-flex items-center gap-2"
          >
            <Bot size={15} /> Open AI Chat
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {chats.map((chat, idx) => {
            const isExpanded = expandedId === chat.id || chats.length <= 2
            const msgs = chat.messages || []
            const visibleMsgs = isExpanded ? msgs : msgs.slice(0, 2)

            return (
              <motion.div
                key={chat.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04 }}
                className="card space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <h2 className="font-bold text-brand-text dark:text-white text-base">{chat.title || 'Saved AI Chat'}</h2>
                    <p className="text-xs text-brand-muted mt-0.5">
                      {msgs.length} message{msgs.length !== 1 ? 's' : ''}
                      {chat.createdAt ? ` · Saved ${new Date(chat.createdAt).toLocaleString()}` : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      onClick={() => handleContinueInChat(chat)}
                      className="px-3.5 py-1.5 rounded-xl bg-brand-primary/10 text-brand-primary hover:bg-brand-primary hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-all"
                    >
                      <MessageSquare size={13} /> Continue in Chat
                    </button>
                    {msgs.length > 2 && (
                      <button
                        onClick={() => setExpandedId(expandedId === chat.id ? null : chat.id)}
                        className="px-3 py-1.5 rounded-xl border border-gray-200 dark:border-white/10 text-xs font-semibold text-brand-muted hover:text-brand-primary flex items-center gap-1"
                      >
                        {isExpanded ? <><ChevronUp size={13} /> Collapse</> : <><ChevronDown size={13} /> Show All ({msgs.length})</>}
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(chat.id)}
                      title="Delete saved chat"
                      className="p-1.5 rounded-lg text-brand-muted hover:text-red-500 transition-colors"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                <div className="space-y-2.5 pt-2 border-t border-gray-100 dark:border-white/5">
                  {visibleMsgs.map((m, i) => (
                    <div
                      key={i}
                      className={`rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap leading-relaxed ${
                        m.role === 'user'
                          ? 'bg-brand-primary/10 text-brand-text dark:text-white border border-brand-primary/20'
                          : 'bg-brand-light dark:bg-white/5 text-brand-text dark:text-white/90 border border-gray-100 dark:border-white/10'
                      }`}
                    >
                      <span className="block text-[11px] font-bold uppercase tracking-wide text-brand-muted mb-1">
                        {m.role === 'user' ? 'You' : 'AI Skill Coach'} {m.time ? `· ${m.time}` : ''}
                      </span>
                      {m.content}
                    </div>
                  ))}
                </div>
              </motion.div>
            )
          })}
        </div>
      )}
    </div>
  )
}
