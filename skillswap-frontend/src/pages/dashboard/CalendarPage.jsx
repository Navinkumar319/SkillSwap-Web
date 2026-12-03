import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Calendar, Clock, Video, ChevronLeft, ChevronRight,
  Plus, CheckCircle2, Circle, Trash2, X, ListTodo
} from 'lucide-react'
import { sessionService } from '../../services/authService'
import { useAuth } from '../../context/AuthContext'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import {
  format, startOfMonth, endOfMonth, eachDayOfInterval,
  isSameDay, addMonths, subMonths, getDay
} from 'date-fns'
import toast from 'react-hot-toast'

const TASK_TAGS = ['Study', 'Practice', 'Reminder', 'Goal']

export default function CalendarPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const tasksStorageKey = `skillswap-calendar-tasks-${user?.id || 'guest'}`

  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [events, setEvents] = useState([])
  const [selectedDay, setSelectedDay] = useState(new Date())
  const [tasks, setTasks] = useState(() => {
    try {
      const saved = localStorage.getItem(tasksStorageKey)
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })

  const [showTaskModal, setShowTaskModal] = useState(false)
  const [taskForm, setTaskForm] = useState({
    title: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    time: '',
    tag: 'Study',
  })

  useEffect(() => {
    try {
      const saved = localStorage.getItem(tasksStorageKey)
      setTasks(saved ? JSON.parse(saved) : [])
    } catch {
      setTasks([])
    }
  }, [tasksStorageKey])

  useEffect(() => {
    try {
      localStorage.setItem(tasksStorageKey, JSON.stringify(tasks))
    } catch {}
  }, [tasks, tasksStorageKey])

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

  const selectedDateKey = format(selectedDay, 'yyyy-MM-dd')
  const getEventsForDay = (day) => events.filter(e => isSameDay(e.start, day))
  const getTasksForDay = (day) => {
    const key = format(day, 'yyyy-MM-dd')
    return tasks.filter(t => t.date === key)
  }

  const selectedEvents = getEventsForDay(selectedDay)
  const selectedTasks = getTasksForDay(selectedDay)

  const now = new Date()
  const upcomingEvents = events
    .filter(e => e.status === 'scheduled' && e.start >= now)
    .sort((a, b) => a.start - b.start)

  const openAddTask = () => {
    setTaskForm({
      title: '',
      date: selectedDateKey,
      time: '',
      tag: 'Study',
    })
    setShowTaskModal(true)
  }

  const handleAddTask = (e) => {
    e.preventDefault()
    if (!taskForm.title.trim()) {
      toast.error('Please enter a task title')
      return
    }
    const newTask = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: taskForm.title.trim(),
      date: taskForm.date || selectedDateKey,
      time: taskForm.time.trim(),
      tag: taskForm.tag,
      completed: false,
    }
    setTasks(prev => [newTask, ...prev])
    if (taskForm.date) {
      const [y, m, d] = taskForm.date.split('-').map(Number)
      if (y && m && d) setSelectedDay(new Date(y, m - 1, d))
    }
    setShowTaskModal(false)
    toast.success('Task added to calendar!')
  }

  const toggleTask = (id) => {
    setTasks(prev => prev.map(t => (t.id === id ? { ...t, completed: !t.completed } : t)))
  }

  const [confirmTask, setConfirmTask] = useState(null)

  const handleConfirmDeleteTask = () => {
    if (!confirmTask) return
    setTasks(prev => prev.filter(t => t.id !== confirmTask.id))
    toast.success('Task removed')
    setConfirmTask(null)
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-brand-text dark:text-white">Calendar & Tasks</h1>
          <p className="text-sm text-brand-muted mt-0.5">Manage your learning sessions and daily study tasks.</p>
        </div>
        <button
          type="button"
          onClick={openAddTask}
          className="btn-primary text-xs sm:text-sm py-2 px-4 flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Plus size={15} /> Add Task
        </button>
      </div>

      {/* Compact Calendar + Day Agenda */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Compact Calendar Grid */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="card p-4 sm:p-5 lg:col-span-7"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-brand-text dark:text-white">
              {format(currentMonth, 'MMMM yyyy')}
            </h2>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                aria-label="Previous month"
                className="p-1.5 rounded-lg hover:bg-brand-primary/10 text-brand-muted hover:text-brand-primary transition-colors"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={() => {
                  const today = new Date()
                  setCurrentMonth(today)
                  setSelectedDay(today)
                }}
                className="px-2.5 py-1 rounded-lg text-xs font-semibold text-brand-primary hover:bg-brand-primary/10 transition-colors"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                aria-label="Next month"
                className="p-1.5 rounded-lg hover:bg-brand-primary/10 text-brand-muted hover:text-brand-primary transition-colors"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 mb-1.5">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
              <div key={d} className="text-center text-[11px] font-semibold text-brand-muted py-1">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: startPadding }).map((_, i) => <div key={`pad-${i}`} className="h-10 sm:h-11" />)}
            {days.map(day => {
              const dayEvents = getEventsForDay(day)
              const dayTasks = getTasksForDay(day)
              const isSelected = isSameDay(day, selectedDay)
              const isToday = isSameDay(day, new Date())
              return (
                <button
                  type="button"
                  key={day.toString()}
                  onClick={() => setSelectedDay(day)}
                  className={`h-10 sm:h-11 flex flex-col items-center justify-center rounded-xl text-xs sm:text-[13px] font-semibold transition-all ${
                    isSelected
                      ? 'bg-brand-primary text-white shadow-sm'
                      : isToday
                        ? 'bg-brand-primary/10 text-brand-primary ring-1 ring-brand-primary/30'
                        : 'hover:bg-brand-light dark:hover:bg-white/5 text-brand-text dark:text-white'
                  }`}
                >
                  <span>{format(day, 'd')}</span>
                  {(dayEvents.length > 0 || dayTasks.length > 0) && (
                    <div className="flex items-center gap-0.5 mt-0.5">
                      {dayEvents.slice(0, 2).map(ev => (
                        <span
                          key={ev.id}
                          className="w-1.5 h-1.5 rounded-full"
                          style={{ background: isSelected ? '#ffffff' : ev.color }}
                        />
                      ))}
                      {dayTasks.length > 0 && (
                        <span
                          className="w-1.5 h-1.5 rounded-full"
                          style={{ background: isSelected ? '#ffffff' : '#23CBA7' }}
                        />
                      )}
                    </div>
                  )}
                </button>
              )
            })}
          </div>
        </motion.div>

        {/* Selected Day Sessions & Tasks */}
        <motion.div
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          className="card p-4 sm:p-5 lg:col-span-5 space-y-4"
        >
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-gray-100 dark:border-white/5">
            <div>
              <h3 className="font-bold text-sm text-brand-text dark:text-white">
                {format(selectedDay, 'EEE, MMM d, yyyy')}
              </h3>
              <p className="text-[11px] text-brand-muted">
                {selectedEvents.length} session{selectedEvents.length !== 1 ? 's' : ''} · {selectedTasks.length} task{selectedTasks.length !== 1 ? 's' : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={openAddTask}
              className="px-2.5 py-1.5 rounded-lg bg-brand-primary/10 text-brand-primary hover:bg-brand-primary hover:text-white text-xs font-semibold flex items-center gap-1 transition-colors"
            >
              <Plus size={13} /> Task
            </button>
          </div>

          {selectedEvents.length === 0 && selectedTasks.length === 0 ? (
            <div className="text-center py-8">
              <Calendar size={28} className="text-brand-primary/25 mx-auto mb-2" />
              <p className="text-xs text-brand-muted">No sessions or tasks on this day</p>
              <button
                type="button"
                onClick={openAddTask}
                className="mt-2.5 text-xs font-semibold text-brand-primary hover:underline"
              >
                + Add a task for {format(selectedDay, 'MMM d')}
              </button>
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[260px] overflow-y-auto pr-0.5">
              {selectedEvents.map(event => (
                <div
                  key={event.id}
                  onClick={() => navigate('/dashboard/sessions')}
                  className="flex items-start gap-2.5 p-2.5 rounded-xl border border-gray-100 dark:border-white/10 cursor-pointer hover:border-brand-primary/40 transition-colors"
                >
                  <div className="w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0" style={{ background: event.color }} />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-brand-text dark:text-white truncate">{event.title}</p>
                    <div className="flex items-center gap-1 text-[11px] text-brand-muted mt-0.5">
                      <Clock size={10} />
                      <span>{format(event.start, 'h:mm a')} · Session</span>
                    </div>
                  </div>
                </div>
              ))}

              {selectedTasks.map(task => (
                <div
                  key={task.id}
                  className="flex items-start gap-2.5 p-2.5 rounded-xl border border-gray-100 dark:border-white/10 bg-brand-light/60 dark:bg-white/[0.03]"
                >
                  <button
                    type="button"
                    onClick={() => toggleTask(task.id)}
                    aria-label="Toggle task complete"
                    className={`mt-0.5 flex-shrink-0 transition-colors ${
                      task.completed ? 'text-brand-accent' : 'text-brand-muted hover:text-brand-primary'
                    }`}
                  >
                    {task.completed ? <CheckCircle2 size={16} /> : <Circle size={16} />}
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className={`text-xs font-semibold truncate ${
                      task.completed ? 'line-through text-brand-muted' : 'text-brand-text dark:text-white'
                    }`}>
                      {task.title}
                    </p>
                    <div className="flex items-center gap-2 text-[11px] text-brand-muted mt-0.5">
                      <span className="text-brand-accent font-medium">{task.tag}</span>
                      {task.time && <span>· {task.time}</span>}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setConfirmTask(task)}
                    aria-label="Delete task"
                    className="p-1 text-brand-muted hover:text-red-500 transition-colors"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>

      {/* Upcoming Sessions */}
      <div>
        <h3 className="font-bold text-sm text-brand-text dark:text-white mb-2.5">Upcoming Sessions</h3>
        {upcomingEvents.length === 0 ? (
          <div className="card p-5 text-center">
            <p className="text-xs text-brand-muted">No upcoming sessions scheduled.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {upcomingEvents.map((event, i) => (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => navigate('/dashboard/sessions')}
                className="card p-4 border-l-4 hover:shadow-card transition-all cursor-pointer"
                style={{ borderLeftColor: event.color }}
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <Video size={14} style={{ color: event.color }} />
                  <span className="font-semibold text-xs text-brand-text dark:text-white truncate">{event.title}</span>
                </div>
                <div className="flex items-center gap-2 text-[11px] text-brand-muted">
                  <Calendar size={11} />
                  <span>{format(event.start, 'EEE, MMM d')}</span>
                  <Clock size={11} />
                  <span>{format(event.start, 'h:mm a')}</span>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Small Modal Screen for Adding a Task */}
      <AnimatePresence>
        {showTaskModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowTaskModal(false)}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.form
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              onSubmit={handleAddTask}
              className="bg-white dark:bg-[#181D35] border border-gray-200 dark:border-white/10 rounded-2xl w-full max-w-sm p-5 shadow-glass space-y-3.5"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-brand-primary/10 text-brand-primary flex items-center justify-center">
                    <ListTodo size={15} />
                  </div>
                  <h3 className="font-bold text-sm text-brand-text dark:text-white">Add Calendar Task</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowTaskModal(false)}
                  className="p-1 rounded-lg text-brand-muted hover:text-brand-text dark:hover:text-white"
                >
                  <X size={16} />
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-muted mb-1">Task Title *</label>
                <input
                  autoFocus
                  value={taskForm.title}
                  onChange={e => setTaskForm(p => ({ ...p, title: e.target.value }))}
                  placeholder="e.g. Practice React Hooks 45 mins"
                  className="input-field text-xs py-2"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-brand-muted mb-1">Date</label>
                  <input
                    type="date"
                    value={taskForm.date}
                    onChange={e => setTaskForm(p => ({ ...p, date: e.target.value }))}
                    className="input-field text-xs py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brand-muted mb-1">Time (optional)</label>
                  <input
                    type="time"
                    value={taskForm.time}
                    onChange={e => setTaskForm(p => ({ ...p, time: e.target.value }))}
                    className="input-field text-xs py-2"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-muted mb-1">Category</label>
                <div className="flex gap-1.5 flex-wrap">
                  {TASK_TAGS.map(tag => (
                    <button
                      type="button"
                      key={tag}
                      onClick={() => setTaskForm(p => ({ ...p, tag }))}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                        taskForm.tag === tag
                          ? 'bg-brand-primary text-white'
                          : 'bg-brand-light dark:bg-white/5 text-brand-muted hover:text-brand-primary'
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowTaskModal(false)}
                  className="px-3.5 py-2 rounded-xl border border-gray-200 dark:border-white/10 text-xs font-semibold text-brand-muted"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary text-xs py-2 px-4">
                  Save Task
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      <ConfirmDialog
        open={Boolean(confirmTask)}
        title="Delete Task?"
        message={`Are you sure you want to delete "${confirmTask?.title || 'this task'}"?`}
        confirmText="Delete Task"
        onConfirm={handleConfirmDeleteTask}
        onCancel={() => setConfirmTask(null)}
      />
    </div>
  )
}
