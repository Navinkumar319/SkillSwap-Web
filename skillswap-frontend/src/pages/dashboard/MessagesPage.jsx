import React, { useState, useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Send, Search, Video, MessageSquare, ArrowLeft } from 'lucide-react'
import { Client } from '@stomp/stompjs'
import SockJS from 'sockjs-client'
import { chatService, connectionService } from '../../services/authService'
import { getApiBaseUrl } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import Avatar from '../../components/common/Avatar'
import { format } from 'date-fns'

function buildConversationId(id1, id2) {
  return [id1, id2].sort().join('_')
}

function MessageBubble({ message, isOwn }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-3`}
    >
      <div className={`max-w-xs lg:max-w-md px-4 py-2.5 rounded-2xl ${
        isOwn
          ? 'bg-brand-primary text-white rounded-tr-sm'
          : 'bg-white dark:bg-[#181D35] text-brand-text dark:text-white border border-gray-100 dark:border-white/5 rounded-tl-sm'
      }`}>
        <p className="text-sm leading-relaxed">{message.text}</p>
        <p className={`text-xs mt-1 ${isOwn ? 'text-white/60' : 'text-brand-muted'}`}>
          {message.sentAt ? format(new Date(message.sentAt), 'HH:mm') : ''}
        </p>
      </div>
    </motion.div>
  )
}

export default function MessagesPage() {
  const { user, token } = useAuth()
  const location = useLocation()
  const startChatWith = location.state?.startChatWith

  const [conversations, setConversations] = useState([])
  const [activeConv, setActiveConv] = useState(null)
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const messagesEndRef = useRef(null)
  const stompClientRef = useRef(null)
  const activeConvRef = useRef(null)

  useEffect(() => {
    activeConvRef.current = activeConv
  }, [activeConv])

  useEffect(() => {
    if (!user) return
    const load = async () => {
      setLoading(true)
      try {
        const [convRes, connRes] = await Promise.all([
          chatService.getConversations(),
          connectionService.getConnections().catch(() => ({ data: [] })),
        ])
        let list = convRes.data || []

        // Include connected partners that don't have messages yet
        const existingIds = new Set(list.map(c => c.participant?.id || c.participantId))
        for (const conn of (connRes.data || [])) {
          const u = conn.connectedUser
          if (u && !existingIds.has(u.id)) {
            list.push({
              id: buildConversationId(user.id, u.id),
              participant: { id: u.id, fullName: u.fullName, avatarUrl: u.avatarUrl },
              lastMessage: 'Start a conversation...',
              lastMessageTime: null,
              unreadCount: 0,
              online: u.isOnline,
            })
            existingIds.add(u.id)
          }
        }

        // Handle startChatWith from navigation
        if (startChatWith?.id) {
          const targetId = startChatWith.id
          const convId = buildConversationId(user.id, targetId)
          let existing = list.find(c => c.id === convId || c.participant?.id === targetId)
          if (!existing) {
            existing = {
              id: convId,
              participant: { id: targetId, fullName: startChatWith.fullName, avatarUrl: startChatWith.avatarUrl },
              lastMessage: 'Start a conversation...',
              lastMessageTime: null,
              unreadCount: 0,
              online: Boolean(startChatWith.isOnline),
            }
            list = [existing, ...list]
          }
          setActiveConv(existing)
        } else if (list.length > 0 && !activeConvRef.current) {
          setActiveConv(list[0])
        }

        setConversations(list)
      } catch {
        setConversations([])
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [user, startChatWith])

  useEffect(() => {
    if (!activeConv) return
    const load = async () => {
      try {
        const res = await chatService.getMessages(activeConv.id)
        setMessages(res.data?.content || res.data || [])
        if (activeConv.unreadCount > 0) {
          await chatService.markRead(activeConv.id)
          setConversations(prev => prev.map(c => c.id === activeConv.id ? { ...c, unreadCount: 0 } : c))
        }
      } catch {
        setMessages([])
      }
    }
    load()
  }, [activeConv])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    if (!user || !token) return
    const wsBase = getApiBaseUrl()
    const client = new Client({
      webSocketFactory: () => new SockJS(`${wsBase}/ws`),
      connectHeaders: {
        Authorization: `Bearer ${token}`,
      },
      onConnect: () => {
        client.subscribe(`/user/${user.id}/queue/messages`, (msg) => {
          const newMsg = JSON.parse(msg.body)
          const current = activeConvRef.current
          if (current && newMsg.conversationId === current.id) {
            setMessages(prev => prev.some(m => m.id === newMsg.id) ? prev : [...prev, newMsg])
          }
          setConversations(prev => prev.map(c =>
            c.id === newMsg.conversationId
              ? {
                  ...c,
                  lastMessage: newMsg.text,
                  lastMessageTime: newMsg.sentAt,
                  unreadCount: current?.id === newMsg.conversationId ? 0 : (c.unreadCount || 0) + 1,
                }
              : c
          ))
        })
      },
      reconnectDelay: 5000,
    })
    client.activate()
    stompClientRef.current = client
    return () => client.deactivate()
  }, [user, token])

  const sendMessage = async () => {
    if (!text.trim() || !activeConv) return
    const trimmed = text.trim()
    const tempId = `temp-${Date.now()}`
    const optimistic = {
      id: tempId,
      conversationId: activeConv.id,
      senderId: user?.id,
      text: trimmed,
      sentAt: new Date().toISOString(),
    }

    setMessages(prev => [...prev, optimistic])
    setConversations(prev => prev.map(c =>
      c.id === activeConv.id
        ? { ...c, lastMessage: trimmed, lastMessageTime: optimistic.sentAt }
        : c
    ))
    setText('')

    try {
      const payload = {
        conversationId: activeConv.id,
        recipientId: activeConv.participant.id,
        text: trimmed,
      }
      if (stompClientRef.current?.connected) {
        stompClientRef.current.publish({
          destination: '/app/chat.send',
          body: JSON.stringify(payload),
        })
      } else {
        const res = await chatService.sendMessage(payload)
        if (res.data?.id) {
          setMessages(prev => prev.map(m => m.id === tempId ? res.data : m))
        }
      }
    } catch {}
  }

  const filtered = conversations.filter(c =>
    (c.participant?.fullName || '').toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="h-[calc(100vh-10rem)] flex rounded-2xl overflow-hidden border border-gray-100 dark:border-white/5 shadow-card bg-white dark:bg-[#181D35]">
      <div className={`${activeConv ? 'hidden md:flex' : 'flex'} flex-col w-full md:w-80 border-r border-gray-100 dark:border-white/5`}>
        <div className="p-4 border-b border-gray-100 dark:border-white/5">
          <h2 className="text-lg font-bold text-brand-text dark:text-white mb-3">Messages</h2>
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-muted" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search conversations..."
              className="input-field pl-9 text-sm py-2"
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {!loading && filtered.length === 0 ? (
            <div className="text-center py-12 px-4">
              <MessageSquare size={32} className="text-brand-primary/20 mx-auto mb-2" />
              <p className="text-sm text-brand-muted">No conversations yet. Connect with someone to start chatting!</p>
            </div>
          ) : (
            filtered.map(conv => (
              <motion.button
                key={conv.id}
                whileHover={{ backgroundColor: 'rgba(118,87,246,0.05)' }}
                onClick={() => setActiveConv(conv)}
                className={`w-full flex items-center gap-3 p-4 text-left transition-colors ${activeConv?.id === conv.id ? 'bg-brand-primary/10 border-r-2 border-brand-primary' : ''}`}
              >
                <div className="relative">
                  <Avatar user={conv.participant} size="md" />
                  {conv.online && <span className="absolute bottom-0 right-0 w-3 h-3 bg-brand-accent border-2 border-white dark:border-[#181D35] rounded-full" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-baseline">
                    <span className="font-semibold text-sm text-brand-text dark:text-white truncate">{conv.participant?.fullName}</span>
                    {conv.lastMessageTime && (
                      <span className="text-xs text-brand-muted ml-2 flex-shrink-0">{format(new Date(conv.lastMessageTime), 'HH:mm')}</span>
                    )}
                  </div>
                  <div className="flex items-center justify-between mt-0.5">
                    <p className="text-xs text-brand-muted truncate">{conv.lastMessage}</p>
                    {conv.unreadCount > 0 && (
                      <span className="ml-2 w-5 h-5 bg-brand-primary text-white text-xs font-bold rounded-full flex items-center justify-center flex-shrink-0">
                        {conv.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              </motion.button>
            ))
          )}
        </div>
      </div>

      {activeConv ? (
        <div className="flex-1 flex flex-col">
          <div className="h-16 flex items-center justify-between px-6 border-b border-gray-100 dark:border-white/5">
            <div className="flex items-center gap-3">
              <button onClick={() => setActiveConv(null)} className="md:hidden p-1 text-brand-muted hover:text-brand-primary"><ArrowLeft size={18} /></button>
              <div className="relative">
                <Avatar user={activeConv.participant} size="sm" />
                {activeConv.online && <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-brand-accent border-2 border-white dark:border-[#181D35] rounded-full" />}
              </div>
              <div>
                <p className="font-semibold text-brand-text dark:text-white text-sm">{activeConv.participant?.fullName}</p>
                <p className="text-xs text-brand-accent">{activeConv.online ? 'Online' : 'Offline'}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <a
                href="/dashboard/sessions"
                className="p-2 rounded-lg text-brand-muted hover:text-brand-primary hover:bg-brand-primary/5 transition-colors"
                title="Schedule Video Session"
              >
                <Video size={18} />
              </a>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6">
            {messages.length === 0 ? (
              <div className="text-center py-12 text-brand-muted text-sm">
                Say hello to {activeConv.participant?.fullName?.split(' ')[0]}!
              </div>
            ) : (
              messages.map(msg => (
                <MessageBubble key={msg.id} message={msg} isOwn={msg.senderId === user?.id} />
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-4 border-t border-gray-100 dark:border-white/5">
            <div className="flex items-end gap-3">
              <div className="flex-1 relative">
                <textarea
                  value={text}
                  onChange={e => setText(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() } }}
                  placeholder="Type a message..."
                  rows={1}
                  className="input-field resize-none text-sm py-3"
                  style={{ minHeight: 44, maxHeight: 120 }}
                />
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={sendMessage}
                disabled={!text.trim()}
                className="w-11 h-11 rounded-xl bg-brand-primary text-white flex items-center justify-center flex-shrink-0 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-brand-primary/90 transition-colors"
              >
                <Send size={18} />
              </motion.button>
            </div>
          </div>
        </div>
      ) : (
        <div className="hidden md:flex flex-1 items-center justify-center">
          <div className="text-center space-y-3">
            <div className="w-20 h-20 rounded-2xl bg-brand-primary/10 flex items-center justify-center mx-auto">
              <Send size={36} className="text-brand-primary" />
            </div>
            <h3 className="text-lg font-bold text-brand-text dark:text-white">Select a conversation</h3>
            <p className="text-brand-muted text-sm max-w-xs">Choose a conversation from the left to start messaging your learning partners.</p>
          </div>
        </div>
      )}
    </div>
  )
}
