import api from './api'

export const authService = {
  register: (data) => api.post('/auth/register', data),
  login: (email, password) => api.post('/auth/login', { email, password }),
  getMe: () => api.get('/auth/me'),
  changePassword: (currentPassword, newPassword) => api.put('/auth/change-password', { currentPassword, newPassword }),
}

export const userService = {
  getProfile: (userId) => api.get(`/users/${userId}`),
  updateProfile: (data) => api.put('/users/profile', data),
  uploadAvatar: (formData) => api.post('/users/avatar', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getDashboardStats: () => api.get('/users/dashboard-stats'),
  getPublicProfile: (userId) => api.get(`/users/${userId}/public`),
  completeOnboarding: (data) => api.post('/users/onboarding', data),
  getActivityFeed: () => api.get('/users/activity'),
}

export const skillService = {
  addSkillToTeach: (data) => api.post('/skills/teach', data),
  addSkillToLearn: (data) => api.post('/skills/learn', data),
  updateSkill: (skillId, data) => api.put(`/skills/${skillId}`, data),
  deleteSkill: (skillId) => api.delete(`/skills/${skillId}`),
  getMySkills: () => api.get('/skills/mine'),
  getAllCategories: () => api.get('/skills/categories'),
  searchSkills: (query) => api.get(`/skills/search?q=${query}`),
  getPopularSkills: () => api.get('/skills/popular'),
}

export const matchService = {
  getMatches: (page = 0, size = 10) => api.get(`/matching/recommendations?page=${page}&size=${size}`),
  getMatchScore: (userId) => api.get(`/matching/score/${userId}`),
  saveProfile: (userId) => api.post(`/matching/save/${userId}`),
  unsaveProfile: (userId) => api.delete(`/matching/save/${userId}`),
  getSavedProfiles: () => api.get('/matching/saved'),
  discoverPeople: (filters) => api.post('/matching/discover', filters),
}

export const requestService = {
  sendRequest: (toUserId, message) => api.post('/requests', { toUserId, message }),
  getIncoming: () => api.get('/requests/incoming'),
  getOutgoing: () => api.get('/requests/outgoing'),
  acceptRequest: (requestId) => api.put(`/requests/${requestId}/accept`),
  declineRequest: (requestId) => api.put(`/requests/${requestId}/decline`),
  cancelRequest: (requestId) => api.delete(`/requests/${requestId}`),
}

export const connectionService = {
  getConnections: () => api.get('/connections'),
  removeConnection: (connectionId) => api.delete(`/connections/${connectionId}`),
}

export const sessionService = {
  createSession: (data) => api.post('/sessions', data),
  getSessions: () => api.get('/sessions'),
  getUpcoming: () => api.get('/sessions/upcoming'),
  updateSession: (id, data) => api.put(`/sessions/${id}`, data),
  cancelSession: (id) => api.delete(`/sessions/${id}`),
  completeSession: (id) => api.put(`/sessions/${id}/complete`),
}

export const chatService = {
  getConversations: () => api.get('/chat/conversations'),
  getMessages: (conversationId, page = 0) => api.get(`/chat/messages/${conversationId}?page=${page}`),
  sendMessage: (data) => api.post('/chat/messages', data),
  markRead: (conversationId) => api.put(`/chat/conversations/${conversationId}/read`),
}

export const achievementService = {
  getMyAchievements: () => api.get('/achievements'),
  getLeaderboard: (period = 'weekly') => api.get(`/achievements/leaderboard?period=${period}`),
  getXpHistory: () => api.get('/achievements/xp-history'),
}

export const reviewService = {
  submitReview: (data) => api.post('/reviews', data),
  getReviews: (userId) => api.get(`/reviews/${userId}`),
  getMyReviews: () => api.get('/reviews/mine'),
}

export const aiService = {
  getStatus: () => api.get('/ai/status'),
  chat: (message, history = []) => api.post('/ai/chat', { message, history }),
  getSavedChats: () => api.get('/ai/saved'),
  saveChat: (title, messages) => api.post('/ai/saved', { title, messages }),
  deleteSavedChat: (id) => api.delete(`/ai/saved/${id}`),
}

export const materialService = {
  getMaterials: (params = {}) => api.get('/materials', { params }),
  createMaterial: (formData) => api.post('/materials', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getMaterialDetail: (id) => api.get(`/materials/${id}`),
  deleteMaterial: (id) => api.delete(`/materials/${id}`),
}

export async function fetchRelationshipSets() {
  const [connRes, outRes, inRes] = await Promise.all([
    connectionService.getConnections().catch(() => ({ data: [] })),
    requestService.getOutgoing().catch(() => ({ data: [] })),
    requestService.getIncoming().catch(() => ({ data: [] })),
  ])
  return {
    connectedIds: new Set((connRes.data || []).map(c => c.connectedUser?.id).filter(Boolean)),
    sentIds: new Set((outRes.data || []).filter(r => r.status === 'PENDING').map(r => r.toUser?.id || r.toUserId).filter(Boolean)),
    receivedIds: new Set((inRes.data || []).filter(r => r.status === 'PENDING').map(r => r.fromUser?.id || r.fromUserId).filter(Boolean)),
  }
}

export function resolveRelationStatus(person, sets) {
  if (!person) return 'NONE'
  if (person.connectionStatus) return person.connectionStatus
  if (person.connected) return 'CONNECTED'
  const id = person.userId || person.id
  if (!id || !sets) return 'NONE'
  if (sets.connectedIds?.has(id)) return 'CONNECTED'
  if (sets.sentIds?.has(id)) return 'PENDING_SENT'
  if (sets.receivedIds?.has(id)) return 'PENDING_RECEIVED'
  return 'NONE'
}
