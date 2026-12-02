import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Bot, Send, Sparkles, Trash2, AlertTriangle, CheckCircle2, ArrowRight } from 'lucide-react'
import { aiService } from '../../services/authService'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

export default function AiAssistantPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [status, setStatus] = useState({ loading: true, configured: false, model: 'llama-3.3-70b-versatile' })
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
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
    aiService.getStatus()
      .then(res => setStatus({
        loading: false,
        configured: Boolean(res.data?.configured),
        model: res.data?.model || 'llama-3.3-70b-versatile',
      }))
      .catch(() => setStatus({ loading: false, configured: false, model: 'llama-3.3-70b-versatile' }))
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, sending])

  const sendMessage = async (textOverride) => {
    const text = (textOverride ?? input).trim()
    if (!text || sending) return

    const userTurn = { role: 'user', content: text, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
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

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-primary to-brand-accent flex items-center justify-center text-white shadow-brand">
              <Bot size={20} />
            </div>
            <h1 className="text-2xl font-extrabold text-brand-text dark:text-white">AI Skill Coach</h1>
          </div>
          <p className="text-brand-muted text-sm">
            Chat with Groq AI for personalized skill roadmaps, partner recommendations, and session agendas.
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
            <Sparkles size={13} /> AI Matching <ArrowRight size={13} />
          </button>
          {messages.length > 0 && (
            <button
              onClick={() => setMessages([])}
              className="px-3 py-1.5 rounded-xl border border-gray-200 dark:border-white/10 text-xs font-semibold text-brand-muted hover:text-red-500 hover:border-red-300 transition-colors flex items-center gap-1"
            >
              <Trash2 size={13} /> Clear
            </button>
          )}
        </div>
      </div>

      {/* Config notice if GROQ_API_KEY is missing */}
      {!status.loading && !status.configured && (
        <div className="card border border-amber-400/40 bg-amber-50/70 dark:bg-amber-500/10">
          <div className="flex items-start gap-3">
            <AlertTriangle size={18} className="text-amber-500 flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-bold text-brand-text dark:text-white">Groq API Key Required</p>
              <p className="text-brand-muted mt-1">
                Generate a free API key at Groq Console, then add{' '}
                <code className="px-1.5 py-0.5 rounded bg-black/5 dark:bg-white/10 text-xs font-mono">GROQ_API_KEY</code>{' '}
                in <strong>Render → Environment Variables</strong> (and save). Once Render restarts, both{' '}
                <strong>AI Skill Coach</strong> and semantic <strong>AI Matching</strong> will go live automatically.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Chat Container */}
      <div className="card p-0 overflow-hidden flex flex-col h-[calc(100vh-17rem)] min-h-[460px]">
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
                      className={`text-[10px] mt-1.5 ${
                        msg.role === 'user' ? 'text-white/70 text-right' : 'text-brand-muted'
                      }`}
                    >
                      {msg.time}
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

        {/* Input */}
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
    </div>
  )
}
