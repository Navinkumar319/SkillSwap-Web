import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Bell, Shield, Moon, Sun, Lock } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import { authService } from '../../services/authService'
import toast from 'react-hot-toast'

function Toggle({ checked, onChange }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={`relative w-11 h-6 rounded-full transition-colors ${checked ? 'bg-brand-primary' : 'bg-gray-200 dark:bg-white/10'}`}
    >
      <motion.div
        animate={{ x: checked ? 20 : 2 }}
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        className="absolute top-1 w-4 h-4 bg-white rounded-full shadow"
      />
    </button>
  )
}

function Section({ title, icon: Icon, children }) {
  return (
    <div className="card space-y-4">
      <div className="flex items-center gap-2 pb-3 border-b border-gray-100 dark:border-white/5">
        <Icon size={18} className="text-brand-primary" />
        <h2 className="font-bold text-brand-text dark:text-white">{title}</h2>
      </div>
      {children}
    </div>
  )
}

function SettingRow({ label, desc, checked, onChange }) {
  return (
    <div className="flex items-center justify-between py-1">
      <div>
        <p className="text-sm font-medium text-brand-text dark:text-white">{label}</p>
        {desc && <p className="text-xs text-brand-muted mt-0.5">{desc}</p>}
      </div>
      <Toggle checked={checked} onChange={onChange} />
    </div>
  )
}

export default function SettingsPage() {
  const { user, logout } = useAuth()
  const { isDark, toggleTheme } = useTheme()
  const [notifications, setNotifications] = useState({
    emailRequests: true, emailSessions: true, emailMessages: false,
    pushRequests: true, pushSessions: true, pushMessages: true, pushMatches: true,
  })
  const [privacy, setPrivacy] = useState({
    showEmail: false, showLocation: true, showOnline: true, profilePublic: true,
  })
  const [passwords, setPasswords] = useState({ current: '', newPass: '', confirm: '' })
  const [savingPw, setSavingPw] = useState(false)

  const toggleNotif = (key) => setNotifications(p => ({ ...p, [key]: !p[key] }))
  const togglePrivacy = (key) => setPrivacy(p => ({ ...p, [key]: !p[key] }))

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    if (passwords.newPass !== passwords.confirm) { toast.error('Passwords do not match'); return }
    if (passwords.newPass.length < 8) { toast.error('Password must be at least 8 characters'); return }
    setSavingPw(true)
    try {
      await authService.changePassword(passwords.current, passwords.newPass)
      toast.success('Password changed!')
      setPasswords({ current: '', newPass: '', confirm: '' })
    } catch { toast.error('Current password incorrect') }
    finally { setSavingPw(false) }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-brand-text dark:text-white">Settings</h1>
        <p className="text-brand-muted mt-1">Manage your preferences and account.</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6 items-start">
        <div className="space-y-6">
          <Section title="Appearance" icon={isDark ? Moon : Sun}>
            <SettingRow label="Dark Mode" desc="Switch between light and dark themes" checked={isDark} onChange={toggleTheme} />
          </Section>

          <Section title="Notifications" icon={Bell}>
            <div className="space-y-3">
              <p className="text-xs font-semibold text-brand-muted uppercase tracking-wide">Email</p>
              <SettingRow label="Learning Requests" checked={notifications.emailRequests} onChange={() => toggleNotif('emailRequests')} />
              <SettingRow label="Session Reminders" checked={notifications.emailSessions} onChange={() => toggleNotif('emailSessions')} />
              <SettingRow label="New Messages" checked={notifications.emailMessages} onChange={() => toggleNotif('emailMessages')} />
              <p className="text-xs font-semibold text-brand-muted uppercase tracking-wide pt-2">Push</p>
              <SettingRow label="Learning Requests" checked={notifications.pushRequests} onChange={() => toggleNotif('pushRequests')} />
              <SettingRow label="Session Reminders" checked={notifications.pushSessions} onChange={() => toggleNotif('pushSessions')} />
              <SettingRow label="New Messages" checked={notifications.pushMessages} onChange={() => toggleNotif('pushMessages')} />
              <SettingRow label="New Skill Matches" checked={notifications.pushMatches} onChange={() => toggleNotif('pushMatches')} />
            </div>
          </Section>
        </div>

        <div className="space-y-6">
          <Section title="Privacy" icon={Shield}>
            <SettingRow label="Public Profile" desc="Allow anyone to view your profile" checked={privacy.profilePublic} onChange={() => togglePrivacy('profilePublic')} />
            <SettingRow label="Show Location" checked={privacy.showLocation} onChange={() => togglePrivacy('showLocation')} />
            <SettingRow label="Show Online Status" checked={privacy.showOnline} onChange={() => togglePrivacy('showOnline')} />
            <div className="pt-2 border-t border-gray-100 dark:border-white/5 flex flex-wrap gap-4 text-xs">
              <Link to="/terms" className="text-brand-primary font-medium hover:underline">
                Terms &amp; Conditions
              </Link>
              <Link to="/privacy" className="text-brand-primary font-medium hover:underline">
                Privacy Policy
              </Link>
            </div>
          </Section>

          <Section title="Security" icon={Lock}>
            <form onSubmit={handlePasswordChange} className="space-y-3">
              {[
                { key: 'current', label: 'Current Password', placeholder: 'Your current password' },
                { key: 'newPass', label: 'New Password', placeholder: 'Min. 8 characters' },
                { key: 'confirm', label: 'Confirm New Password', placeholder: 'Repeat new password' },
              ].map(f => (
                <div key={f.key}>
                  <label className="block text-sm font-medium text-brand-muted mb-1">{f.label}</label>
                  <input
                    type="password"
                    value={passwords[f.key]}
                    onChange={e => setPasswords(p => ({ ...p, [f.key]: e.target.value }))}
                    placeholder={f.placeholder}
                    className="input-field text-sm"
                  />
                </div>
              ))}
              <button type="submit" disabled={savingPw} className="btn-primary text-sm py-2">
                {savingPw ? 'Changing...' : 'Change Password'}
              </button>
            </form>
          </Section>
        </div>
      </div>
    </div>
  )
}
