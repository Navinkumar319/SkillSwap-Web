import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { ThemeProvider } from './context/ThemeContext'
import { AuthProvider } from './context/AuthContext'
import { NotificationProvider } from './context/NotificationContext'
import ProtectedRoute from './components/common/ProtectedRoute'

// Pages
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import OnboardingPage from './pages/OnboardingPage'
import DashboardLayout from './pages/DashboardLayout'

// Dashboard pages
import DashboardOverview from './pages/dashboard/DashboardOverview'
import ProfilePage from './pages/dashboard/ProfilePage'
import AIMatchingPage from './pages/dashboard/AIMatchingPage'
import MessagesPage from './pages/dashboard/MessagesPage'
import RequestsPage from './pages/dashboard/RequestsPage'
import SessionsPage from './pages/dashboard/SessionsPage'
import AchievementsPage from './pages/dashboard/AchievementsPage'
import LeaderboardPage from './pages/dashboard/LeaderboardPage'
import NotificationsPage from './pages/dashboard/NotificationsPage'
import SettingsPage from './pages/dashboard/SettingsPage'

// Lazy-loaded or placeholder pages for remaining routes
import { lazy, Suspense } from 'react'
import { PageLoader } from './components/common/LoadingSpinner'

const MaterialsPage = lazy(() => import('./pages/dashboard/MaterialsPage'))
const DiscoverPage = lazy(() => import('./pages/dashboard/DiscoverPage'))
const AiAssistantPage = lazy(() => import('./pages/dashboard/AiAssistantPage'))
const ConnectionsPage = lazy(() => import('./pages/dashboard/ConnectionsPage'))
const CalendarPage = lazy(() => import('./pages/dashboard/CalendarPage'))
const ReviewsPage = lazy(() => import('./pages/dashboard/ReviewsPage'))
const PublicProfilePage = lazy(() => import('./pages/dashboard/PublicProfilePage'))
const TermsPage = lazy(() => import('./pages/TermsPage'))
const PrivacyPage = lazy(() => import('./pages/PrivacyPage'))

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <NotificationProvider>
          <BrowserRouter>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                {/* Public */}
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/terms" element={<TermsPage />} />
                <Route path="/privacy" element={<PrivacyPage />} />

                {/* Protected: Onboarding */}
                <Route path="/onboarding" element={
                  <ProtectedRoute>
                    <OnboardingPage />
                  </ProtectedRoute>
                } />

                {/* Protected: Dashboard */}
                <Route path="/dashboard" element={
                  <ProtectedRoute>
                    <DashboardLayout />
                  </ProtectedRoute>
                }>
                  <Route index element={<DashboardOverview />} />
                  <Route path="profile" element={<ProfilePage />} />
                  <Route path="profile/:userId" element={<PublicProfilePage />} />
                  <Route path="skills" element={<Navigate to="/dashboard/profile" replace />} />
                  <Route path="materials" element={<MaterialsPage />} />
                  <Route path="matching" element={<AIMatchingPage />} />
                  <Route path="ai-assistant" element={<AiAssistantPage />} />
                  <Route path="ai-saved" element={<AiAssistantPage initialTab="history" />} />
                  <Route path="discover" element={<DiscoverPage />} />
                  <Route path="requests" element={<RequestsPage />} />
                  <Route path="connections" element={<ConnectionsPage />} />
                  <Route path="messages" element={<MessagesPage />} />
                  <Route path="sessions" element={<SessionsPage />} />
                  <Route path="calendar" element={<CalendarPage />} />
                  <Route path="achievements" element={<AchievementsPage />} />
                  <Route path="leaderboard" element={<LeaderboardPage />} />
                  <Route path="reviews" element={<ReviewsPage />} />
                  <Route path="notifications" element={<NotificationsPage />} />
                  <Route path="settings" element={<SettingsPage />} />
                </Route>

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>

            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background: '#181D35',
                  color: '#fff',
                  borderRadius: '12px',
                  border: '1px solid rgba(118,87,246,0.2)',
                  fontSize: '14px',
                },
                success: {
                  iconTheme: { primary: '#23CBA7', secondary: '#fff' },
                },
                error: {
                  iconTheme: { primary: '#ef4444', secondary: '#fff' },
                },
              }}
            />
          </BrowserRouter>
        </NotificationProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}
