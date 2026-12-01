import React from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Bell, CheckCheck, Inbox, Video, Zap, Users, MessageSquare, Sparkles } from 'lucide-react'
import { useNotifications } from '../../context/NotificationContext'
import { formatDistanceToNow } from 'date-fns'

const iconMap = {
  request: { icon: Inbox, color: 'bg-blue-500/10 text-blue-500' },
  session: { icon: Video, color: 'bg-brand-primary/10 text-brand-primary' },
  xp: { icon: Zap, color: 'bg-brand-accent/10 text-brand-accent' },
  match: { icon: Sparkles, color: 'bg-purple-500/10 text-purple-500' },
  connection: { icon: Users, color: 'bg-green-500/10 text-green-500' },
  message: { icon: MessageSquare, color: 'bg-pink-500/10 text-pink-500' },
}

export default function NotificationsPage() {
  const navigate = useNavigate()
  const { notifications, markAsRead, markAllAsRead, unreadCount } = useNotifications()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-brand-text dark:text-white">Notifications</h1>
          <p className="text-brand-muted mt-1">{unreadCount} unread notifications</p>
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllAsRead} className="flex items-center gap-1.5 text-sm text-brand-primary font-medium hover:underline">
            <CheckCheck size={16} /> Mark all read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="text-center py-16">
          <Bell size={48} className="text-brand-primary/20 mx-auto mb-3" />
          <h3 className="font-bold text-brand-text dark:text-white">All caught up!</h3>
          <p className="text-brand-muted text-sm mt-1">No new notifications.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((notif, i) => {
            const { icon: Icon, color } = iconMap[notif.type] || { icon: Bell, color: 'bg-brand-primary/10 text-brand-primary' }
            return (
              <motion.div
                key={notif.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => {
                  if (!notif.read) markAsRead(notif.id)
                  if (notif.actionUrl) navigate(notif.actionUrl)
                }}
                className={`card py-4 flex items-start gap-4 cursor-pointer hover:shadow-card transition-all ${!notif.read ? 'border-l-4 border-l-brand-primary' : ''}`}
              >
                <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center flex-shrink-0`}>
                  <Icon size={18} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className={`text-sm font-semibold ${notif.read ? 'text-brand-muted' : 'text-brand-text dark:text-white'}`}>
                      {notif.title}
                    </p>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="text-xs text-brand-muted">{formatDistanceToNow(new Date(notif.createdAt))} ago</span>
                      {!notif.read && <span className="w-2 h-2 bg-brand-primary rounded-full" />}
                    </div>
                  </div>
                  <p className="text-sm text-brand-muted mt-0.5 leading-relaxed">{notif.message}</p>
                </div>
              </motion.div>
            )
          })}
        </div>
      )}
    </div>
  )
}
