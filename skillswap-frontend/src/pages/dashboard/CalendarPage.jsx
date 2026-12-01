import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Calendar, Clock, Video, ChevronLeft, ChevronRight } from 'lucide-react'
import { sessionService } from '../../services/authService'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, addMonths, subMonths, getDay } from 'date-fns'

export default function CalendarPage() {
  const navigate = useNavigate()
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [events, setEvents] = useState([])
  const [selectedDay, setSelectedDay] = useState(new Date())

  useEffect(() => {
    sessionService.getSessions().then(res => {
      const list = (res.data || []).filter(s => (s.status || '').toLowerCase() !== 'cancelled')
      setEvents(list.map(s => ({
        id: s.id,
        title: s.title,
        status: (s.status || 'scheduled').toLowerCase(),
        start: new Date(s.scheduledAt),
        color: (s.status || '').toLowerCase() === 'completed' ? '#23CBA7' : '#7657F6',
      })))
    }).catch(() => setEvents([]))
  }, [])

  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(currentMonth)
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd })
  const startPadding = getDay(monthStart)

  const getEventsForDay = (day) => events.filter(e => isSameDay(e.start, day))
  const selectedEvents = getEventsForDay(selectedDay)

  const now = new Date()
  const upcomingEvents = events
    .filter(e => e.status === 'scheduled' && e.start >= now)
    .sort((a, b) => a.start - b.start)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-brand-text dark:text-white">Calendar</h1>
        <p className="text-brand-muted mt-1">View your scheduled learning sessions.</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="card lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-brand-text dark:text-white">
              {format(currentMonth, 'MMMM yyyy')}
            </h2>
            <div className="flex gap-2">
              <button onClick={() => setCurrentMonth(subMonths(currentMonth, 1))} className="p-2 rounded-lg hover:bg-brand-primary/10 text-brand-muted hover:text-brand-primary transition-colors">
                <ChevronLeft size={18} />
              </button>
              <button onClick={() => setCurrentMonth(new Date())} className="px-3 py-1.5 rounded-lg text-sm font-medium text-brand-primary hover:bg-brand-primary/10 transition-colors">Today</button>
              <button onClick={() => setCurrentMonth(addMonths(currentMonth, 1))} className="p-2 rounded-lg hover:bg-brand-primary/10 text-brand-muted hover:text-brand-primary transition-colors">
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
              <div key={d} className="text-center text-xs font-semibold text-brand-muted py-2">{d}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: startPadding }).map((_, i) => <div key={`pad-${i}`} />)}
            {days.map(day => {
              const dayEvents = getEventsForDay(day)
              const isSelected = isSameDay(day, selectedDay)
              const isToday = isSameDay(day, new Date())
              return (
                <button
                  key={day.toString()}
                  onClick={() => setSelectedDay(day)}
                  className={`aspect-square flex flex-col items-center justify-start p-1 rounded-xl text-sm font-medium transition-all ${
                    isSelected ? 'bg-brand-primary text-white' :
                    isToday ? 'bg-brand-primary/10 text-brand-primary' :
                    'hover:bg-brand-light dark:hover:bg-white/5 text-brand-text dark:text-white'
                  }`}
                >
                  <span>{format(day, 'd')}</span>
                  <div className="flex flex-wrap gap-0.5 mt-0.5 justify-center">
                    {dayEvents.slice(0, 2).map(e => (
                      <span key={e.id} className="w-1.5 h-1.5 rounded-full" style={{ background: isSelected ? 'white' : e.color }} />
                    ))}
                  </div>
                </button>
              )
            })}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 15 }} animate={{ opacity: 1, x: 0 }} className="card">
          <h3 className="font-bold text-brand-text dark:text-white mb-4">
            {format(selectedDay, 'MMMM d, yyyy')}
          </h3>
          {selectedEvents.length === 0 ? (
            <div className="text-center py-8">
              <Calendar size={32} className="text-brand-primary/20 mx-auto mb-2" />
              <p className="text-sm text-brand-muted">No sessions on this day</p>
            </div>
          ) : (
            <div className="space-y-3">
              {selectedEvents.map(event => (
                <div
                  key={event.id}
                  onClick={() => navigate('/dashboard/sessions')}
                  className="flex items-start gap-3 p-3 rounded-xl border border-gray-100 dark:border-white/5 cursor-pointer hover:border-brand-primary/40 transition-colors"
                >
                  <div className="w-3 h-3 rounded-full mt-1 flex-shrink-0" style={{ background: event.color }} />
                  <div>
                    <p className="text-sm font-semibold text-brand-text dark:text-white">{event.title}</p>
                    <div className="flex items-center gap-1 text-xs text-brand-muted mt-0.5">
                      <Clock size={11} />
                      <span>{format(event.start, 'h:mm a')}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>

      <div>
        <h3 className="font-bold text-brand-text dark:text-white mb-3">Upcoming Sessions</h3>
        {upcomingEvents.length === 0 ? (
          <div className="card text-center py-8">
            <p className="text-sm text-brand-muted">No upcoming sessions scheduled.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-4">
            {upcomingEvents.map((event, i) => (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                onClick={() => navigate('/dashboard/sessions')}
                className="card border-l-4 hover:shadow-card transition-all cursor-pointer"
                style={{ borderLeftColor: event.color }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Video size={15} style={{ color: event.color }} />
                  <span className="font-semibold text-sm text-brand-text dark:text-white truncate">{event.title}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-brand-muted">
                  <Calendar size={12} />
                  <span>{format(event.start, 'EEE, MMM d')}</span>
                  <Clock size={12} />
                  <span>{format(event.start, 'h:mm a')}</span>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
