import React, { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Bot, Send, Sparkles, Plus, AlertTriangle, CheckCircle2,
  ArrowRight, BookmarkPlus, History, MessageSquare, Trash2,
  ChevronDown, ChevronUp
} from 'lucide-react'
import { aiService } from '../../services/authService'
import { useAuth } from '../../context/AuthContext'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import { SkeletonCard } from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'

export default function AiAssistantPage({ initialTab = 'chat' }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const storageKey = `skillswap-ai-active-chat-${user?.id || 'guest'}`

  const [activeTab, setActiveTab] = useState(() => location.state?.tab || initialTab)
  const [status, setStatus] = useState({ loading: true, configured: false, model: 'qwen/qwen3.8-27b' })
  const [messages, setMessages] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey)
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })
  const [savedChats, setSavedChats] = useState([])
  const [historyLoading, setHistoryLoading] = useState(false)
  const [expandedId, setExpandedId] = useState(null)
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [savingChat, setSavingChat] = useState(false)
  const bottomRef = useRef(null)

  const firstLearnSkill = user?.learnSkills?.[0]?.name || 'a new skill'
  const firstTeachSkill = user?.teachSkills?.[0]?.name || 'my current skills'

  const starterPrompts = [
    'Who on SkillSwap matches my skills best right now?',
    `Create a 4-week study plan for learning ${firstLearnSkill}`,
    `Suggest a 60-minute agenda to teach ${firstTeachSkill}`,
    `Give me a hands-on project idea combining ${firstTeachSkill} and ${firstLearnSkill}`,
  ]

  useEffect(() => {
    setActiveTab(location.state?.tab || initialTab)
  }, [initialTab, location.state?.tab])

  const loadSavedChats = useCallback(async () => {
    setHistoryLoading(true)
    try {
      const res = await aiService.getSavedChats()
      setSavedChats(res.data || [])
    } catch {
      setSavedChats([])
    } finally {
      setHistoryLoading(false)
    }
  }, [])

  useEffect(() => {
    loadSavedChats()
  }, [loadSavedChats])

  // Load saved conversation if opened via route state
  useEffect(() => {
    const incoming = location.state?.loadMessages
    if (Array.isArray(incoming) && incoming.length > 0) {
      setMessages(incoming)
      setActiveTab('chat')
      try {
        localStorage.setItem(storageKey, JSON.stringify(incoming))
      } catch {}
    } else {
      try {
        const saved = localStorage.getItem(storageKey)
        if (saved) setMessages(JSON.parse(saved))
      } catch {}
    }
  }, [storageKey, location.state])

  // Persist active chat across route changes
  useEffect(() => {
    try {
      if (messages.length > 0) {
        localStorage.setItem(storageKey, JSON.stringify(messages))
      } else {
        localStorage.removeItem(storageKey)
      }
    } catch {}
  }, [messages, storageKey])

  useEffect(() => {
    aiService.getStatus()
      .then(res => setStatus({
        loading: false,
        configured: Boolean(res.data?.configured),
        model: res.data?.model || 'qwen/qwen3.8-27b',
      }))
      .catch(() => setStatus({ loading: false, configured: false, model: 'qwen/qwen3.8-27b' }))
  }, [])

  useEffect(() => {
    if (activeTab === 'chat') {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, sending, activeTab])

  const sendMessage = async (textOverride) => {
    const text = (textOverride ?? input).trim()
    if (!text || sending) return

    const userTurn = {
      role: 'user',
      content: text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }
    const historyForApi = messages.map(m => ({ role: m.role, content: m.content }))

    setMessages(prev => [...prev, userTurn])
    if (!textOverride) setInput('')
    setSending(true)

    try {
      const res = await aiService.chat(text, historyForApi)
      const replyText = res.data?.reply || 'No response generated.'
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: replyText,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ])
    } catch (err) {
      const msg = err.response?.data?.message || 'Could not reach Groq AI. Please verify GROQ_API_KEY.'
      toast.error(msg)
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: msg,
          isError: true,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ])
    } finally {
      setSending(false)
    }
  }

  const saveMessagesToHistory = async (items, toastLabel) => {
    if (!items.length || savingChat) {
      toast.error('Nothing to save yet')
      return
    }
    setSavingChat(true)
    try {
      const res = await aiService.saveChat('', items)
      if (res.data) {
        setSavedChats(prev => [res.data, ...prev])
      } else {
        await loadSavedChats()
      }
      toast.success(toastLabel)
      setActiveTab('history')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save chat')
    } finally {
      setSavingChat(false)
    }
  }

  const handleSaveConversation = () => {
    const cleanMessages = messages.filter(m => !m.isError)
    saveMessagesToHistory(cleanMessages, 'Chat saved to history!')
  }

  const handleSaveSingleReply = (index) => {
    const target = messages[index]
    if (!target || target.isError) return
    const prevUser = index > 0 && messages[index - 1]?.role === 'user' ? messages[index - 1] : null
    saveMessagesToHistory(prevUser ? [prevUser, target] : [target], 'Message saved to history!')
  }

  const handleNewChat = () => {
    setMessages([])
    setActiveTab('chat')
    try {
      localStorage.removeItem(storageKey)
    } catch {}
  }

  const handleContinueInChat = (chat) => {
    const loaded = chat.messages || []
    setMessages(loaded)
    try {
      localStorage.setItem(storageKey, JSON.stringify(loaded))
    } catch {}
    setActiveTab('chat')
  }

  const [confirmChat, setConfirmChat] = useState(null)
  const [deletingChat, setDeletingChat] = useState(false)

  const handleConfirmDeleteSaved = async () => {
    if (!confirmChat) return
    setDeletingChat(true)
    try {
      await aiService.deleteSavedChat(confirmChat.id)
      setSavedChats(prev => prev.filter(c => c.id !== confirmChat.id))
      toast.success('Saved chat removed')
      setConfirmChat(null)
    } catch {
      toast.error('Failed to delete saved chat')
    } finally {
      setDeletingChat(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-primary to-brand-accent flex items-center justify-center text-white shadow-brand">
              <Bot size={20} />
            </div>
            <h1 className="text-2xl font-extrabold text-brand-text dark:text-white">AI Assistant</h1>
          </div>
          <p className="text-brand-muted text-sm">
            Chat with Groq AI for skill roadmaps and partner picks, or revisit your saved conversations.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {!status.loading && (
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${
                status.configured
                  ? 'bg-brand-accent/10 text-brand-accent'
                  : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
              }`}
            >
              {status.configured ? <CheckCircle2 size={13} /> : <AlertTriangle size={13} />}
              {status.configured ? `Groq Active · ${status.model}` : 'GROQ_API_KEY Not Set'}
            </span>
          )}
          <button
            onClick={() => navigate('/dashboard/matching')}
            className="px-3.5 py-1.5 rounded-xl border border-gray-200 dark:border-white/10 text-xs font-semibold text-brand-muted hover:text-brand-primary hover:border-brand-primary transition-colors flex items-center gap-1.5"
          >
            <Sparkles size={13} /> Skill Matching <ArrowRight size={13} />
          </button>
        </div>
      </div>

      {/* Tabs + Quick Chat Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-2xl bg-white dark:bg-[#181D35] border border-gray-200 dark:border-white/10 self-start">
          <button
            type="button"
            onClick={() => setActiveTab('chat')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all ${
              activeTab === 'chat'
                ? 'bg-brand-primary text-white shadow-sm'
                : 'text-brand-muted hover:text-brand-text dark:hover:text-white'
            }`}
          >
            <Bot size={14} /> New Chat
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('history')
              loadSavedChats()
            }}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all ${
              activeTab === 'history'
                ? 'bg-brand-primary text-white shadow-sm'
                : 'text-brand-muted hover:text-brand-text dark:hover:text-white'
            }`}
          >
            <History size={14} />
            Chat History
            {savedChats.length > 0 && (
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                activeTab === 'history' ? 'bg-white/20 text-white' : 'bg-brand-primary/10 text-brand-primary'
              }`}>
                {savedChats.length}
              </span>
            )}
          </button>
        </div>

        {activeTab === 'chat' && (
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={handleSaveConversation}
              disabled={messages.filter(m => !m.isError).length === 0 || savingChat}
              className="px-3.5 py-2 rounded-xl bg-brand-primary/10 text-brand-primary hover:bg-brand-primary hover:text-white text-xs font-semibold transition-colors flex items-center gap-1.5 disabled:opacity-45"
            >
              <BookmarkPlus size={14} /> {savingChat ? 'Saving...' : 'Save Chat'}
            </button>
            {messages.length > 0 && (
              <button
                type="button"
                onClick={handleNewChat}
                className="px-3.5 py-2 rounded-xl border border-gray-200 dark:border-white/10 text-xs font-semibold text-brand-muted hover:text-brand-primary hover:border-brand-primary transition-colors flex items-center gap-1"
              >
                <Plus size={14} /> Clear Chat
              </button>
            )}
          </div>
        )}
      </div>

      {/* Config notice if GROQ_API_KEY is missing */}
      {!status.loading && !status.configured && activeTab === 'chat' && (
        <div className="card border border-amber-400/40 bg-amber-50/70 dark:bg-amber-500/10">
          <div className="flex items-start gap-3">
            <AlertTriangle size={18} className="text-amber-500 flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-bold text-brand-text dark:text-white">Groq API Key Required</p>
              <p className="text-brand-muted mt-1">
                Generate a free API key at Groq Console, then add{' '}
                <code className="px-1.5 py-0.5 rounded bg-black/5 dark:bg-white/10 text-xs font-mono">GROQ_API_KEY</code>{' '}
                in <strong>Render → Environment Variables</strong> (and save). Once Render restarts,{' '}
                <strong>AI Assistant</strong> and semantic <strong>Skill Matching</strong> will go live automatically.
              </p>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'chat' ? (
        <div className="card p-0 overflow-hidden flex flex-col h-[calc(100vh-19.5rem)] min-h-[440px]">
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center px-4 py-6">
                <div className="w-14 h-14 rounded-2xl bg-brand-primary/10 text-brand-primary flex items-center justify-center mb-4">
                  <Sparkles size={26} />
                </div>
                <h2 className="text-lg font-bold text-brand-text dark:text-white">
                  Hi {user?.fullName?.split(' ')[0] || 'there'}! How can I help you learn today?
                </h2>
                <p className="text-sm text-brand-muted max-w-md mt-1 mb-6">
                  I know your skills and active SkillSwap members. Ask me for mentor picks, learning roadmaps, or study exercises.
                </p>

                <div className="grid sm:grid-cols-2 gap-2.5 w-full max-w-2xl">
                  {starterPrompts.map(prompt => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendMessage(prompt)}
                      disabled={sending}
                      className="text-left p-3.5 rounded-2xl border border-gray-200 dark:border-white/10 hover:border-brand-primary hover:bg-brand-primary/5 transition-all text-xs font-medium text-brand-text dark:text-white/90"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {messages.map((msg, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                        msg.role === 'user'
                          ? 'bg-brand-primary text-white rounded-br-sm'
                          : msg.isError
                            ? 'bg-red-500/10 border border-red-400/30 text-red-600 dark:text-red-300 rounded-bl-sm'
                            : 'bg-brand-light dark:bg-white/5 border border-gray-100 dark:border-white/10 text-brand-text dark:text-white/90 rounded-bl-sm'
                      }`}
                    >
                      {msg.content}
                      <div
                        className={`flex items-center justify-between gap-3 text-[10px] mt-1.5 ${
                          msg.role === 'user' ? 'text-white/70 justify-end' : 'text-brand-muted'
                        }`}
                      >
                        <span>{msg.time}</span>
                        {msg.role === 'assistant' && !msg.isError && (
                          <button
                            type="button"
                            onClick={() => handleSaveSingleReply(idx)}
                            className="inline-flex items-center gap-1 text-brand-primary hover:underline font-medium"
                          >
                            <BookmarkPlus size={11} /> Save
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}

                {sending && (
                  <div className="flex justify-start">
                    <div className="bg-brand-light dark:bg-white/5 border border-gray-100 dark:border-white/10 rounded-2xl rounded-bl-sm px-4 py-3 flex items-center gap-1.5">
                      <span className="w-2 h-2 bg-brand-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-2 h-2 bg-brand-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-2 h-2 bg-brand-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                )}
                <div ref={bottomRef} />
              </>
            )}
          </div>

          <div className="p-4 border-t border-gray-100 dark:border-white/5 bg-white dark:bg-[#181D35]">
            <div className="flex items-end gap-3">
              <textarea
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask AI Coach about skill partners, study plans, interview prep, or topics..."
                rows={2}
                className="input-field resize-none text-sm flex-1 py-2.5"
              />
              <button
                type="button"
                onClick={() => sendMessage()}
                disabled={sending || !input.trim()}
                className="btn-primary px-5 py-3 flex items-center gap-2 text-sm disabled:opacity-50"
              >
                <Send size={15} />
                Send
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {historyLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : savedChats.length === 0 ? (
            <div className="card text-center py-16">
              <History size={48} className="text-brand-primary/25 mx-auto mb-3" />
              <h3 className="font-bold text-brand-text dark:text-white">No saved AI conversations yet</h3>
              <p className="text-brand-muted text-sm mt-1">
                In <strong>New Chat</strong>, click <strong>Save Chat</strong> or <strong>Save</strong> on any AI response to store it here.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('chat')}
                className="btn-primary text-sm mt-4 inline-flex items-center gap-2"
              >
                <Bot size={15} /> Start a Chat
              </button>
            </div>
          ) : (
            savedChats.map((chat, idx) => {
              const isExpanded = expandedId === chat.id || savedChats.length <= 2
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
                        type="button"
                        onClick={() => handleContinueInChat(chat)}
                        className="px-3.5 py-1.5 rounded-xl bg-brand-primary/10 text-brand-primary hover:bg-brand-primary hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-all"
                      >
                        <MessageSquare size={13} /> Continue in Chat
                      </button>
                      {msgs.length > 2 && (
                        <button
                          type="button"
                          onClick={() => setExpandedId(expandedId === chat.id ? null : chat.id)}
                          className="px-3 py-1.5 rounded-xl border border-gray-200 dark:border-white/10 text-xs font-semibold text-brand-muted hover:text-brand-primary flex items-center gap-1"
                        >
                          {isExpanded ? <><ChevronUp size={13} /> Collapse</> : <><ChevronDown size={13} /> Show All ({msgs.length})</>}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setConfirmChat(chat)}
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
            })
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmChat)}
        title="Delete Saved Chat?"
        message={`Are you sure you want to delete "${confirmChat?.title || 'this saved chat'}"? This action cannot be undone.`}
        confirmText="Delete Chat"
        loading={deletingChat}
        onConfirm={handleConfirmDeleteSaved}
        onCancel={() => setConfirmChat(null)}
      />
    </div>
  )
}
