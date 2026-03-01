const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

async function request(path, options = {}) {
  // Build a clone-safe fetch init object to avoid postMessage cloning failures
  // in browser relay/service-worker contexts.
  const init = {
    credentials: 'include',
    method: options.method || 'GET',
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
  };

  if (Object.prototype.hasOwnProperty.call(options, 'body')) {
    const body = options.body;
    if (body instanceof Request) {
      throw new Error('Invalid API payload: Request body objects are not supported');
    }
    if (body === undefined || body === null) {
      // no body
    } else if (typeof body === 'string' || body instanceof FormData || body instanceof Blob) {
      init.body = body;
      if (body instanceof FormData) delete init.headers['Content-Type'];
    } else {
      init.body = JSON.stringify(body);
    }
  }

  const res = await fetch(`${API}${path}`, init);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Request failed' }));
    const error = new Error(err.detail || 'Request failed');
    error.status = res.status;
    throw error;
  }
  return res.json();
}

export const api = {
  // Auth
  setUsername: (username) => request('/auth/set-username', { method: 'POST', body: JSON.stringify({ username }) }),
  checkUsername: (username) => request(`/auth/check-username/${username}`),
  changePassword: (currentPassword, newPassword) => request('/auth/change-password', { method: 'POST', body: JSON.stringify({ current_password: currentPassword, new_password: newPassword }) }),
  exchangeSession: (sessionId) => request('/auth/session', { method: 'POST', body: JSON.stringify({ session_id: sessionId }) }),
  emailLogin: (login, password) => request('/auth/login', { method: 'POST', body: JSON.stringify({ login, password }) }),
  getMe: () => request('/auth/me'),
  logout: () => request('/auth/logout', { method: 'POST' }),

  // Profile
  onboard: (data) => request('/profile/onboard', { method: 'POST', body: JSON.stringify(data) }),
  getMyProfile: () => request('/profile/me'),
  updateProfile: (data) => request('/profile/update', { method: 'PUT', body: JSON.stringify(data) }),
  addPhoto: (url) => request('/profile/photos', { method: 'POST', body: JSON.stringify({ url }) }),
  uploadPhoto: (dataUrl) => request('/profile/upload-photo', { method: 'POST', body: JSON.stringify({ data_url: dataUrl }) }),
  removePhoto: (index) => request(`/profile/photos/${index}`, { method: 'DELETE' }),

  // Discover
  discover: (params) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/discover?${qs}`);
  },

  // Compatibility
  getCompatibility: (userId, lang) => request(`/compatibility/${userId}${lang ? `?lang=${lang}` : ''}`),

  // Snapshots
  createSnapshot: (targetUserId) => request('/snapshots/create', { method: 'POST', body: JSON.stringify({ target_user_id: targetUserId }) }),
  getSnapshot: (snapshotId) => request(`/snapshots/${snapshotId}`),

  // Interpretation
  getInterpretation: (userId, lang) => request(`/interpretation/${userId}${lang ? `?lang=${lang}` : ''}`),
  getPairInterpretation: (userIdA, userIdB) => request(`/interpretation/pair/${userIdA}/${userIdB}`),

  // Chart
  getChartData: (userId) => request(`/chart/${userId}`),

  // Connections
  submitFeedback: (data) => request('/feedback', { method: 'POST', body: JSON.stringify(data) }),
  getPersonalReading: () => request('/profile/reading'),
  clearReadingCache: () => request('/profile/reading', { method: 'DELETE' }),
  engineQuery: (payload) => request('/engine/query', { method: 'POST', body: JSON.stringify(payload || {}) }),
  getProfileChart: () => request('/profile/chart'),
  getBirthData: () => request('/profile/birth'),
  updateBirthData: (data) => request('/profile/birth', { method: 'PUT', body: JSON.stringify(data) }),
  getJyotishReading: () => request('/profile/jyotish'),
  getJyotishSynastry: (userId) => request(`/compatibility/${userId}/jyotish`),
  generateSynastrySignil: (userId, mode, theme, forceRegen = false, variant = 'primary', matchType = '') =>
    request(`/compatibility/${userId}/sigil`, { method: 'POST', body: JSON.stringify({ mode, theme, force_regen: forceRegen, variant, match_type: matchType }) }),
  getProfileModes: () => request('/profile/modes'),
  getTargetModes: (userId) => request(`/profile/modes/${userId}`),
  updateProfileMode: (mode, data) => request(`/profile/modes/${mode}`, { method: 'PUT', body: JSON.stringify(data) }),
  setActiveMode: (mode) => request('/profile/active-mode', { method: 'PUT', body: JSON.stringify({ mode }) }),
  saveOnboardingMeta: (data) => request('/profile/onboarding-meta', { method: 'PUT', body: JSON.stringify(data) }),
  acceptConnection: (connId) => request(`/connections/${connId}/accept`, { method: 'POST' }),
  declineConnection: (connId) => request(`/connections/${connId}/decline`, { method: 'POST' }),
  cancelConnection: (connId) => request(`/connections/${connId}/cancel`, { method: 'DELETE' }),
  deleteConversation: (convId) => request(`/conversations/${convId}`, { method: 'DELETE' }),
  getConnections: (status = 'accepted') => request(`/connections?status=${status}`),
  getPendingConnections: () => request('/connections/pending'),

  // Circles
  createCircle: (name, memberIds) => request('/circles/create', { method: 'POST', body: JSON.stringify({ name, member_ids: memberIds }) }),
  getCircles: () => request('/circles'),
  getCircle: (id) => request(`/circles/${id}`),
  createThread: (circleId, data) => request(`/circles/${circleId}/threads`, { method: 'POST', body: JSON.stringify(data) }),

  // User search
  searchUsers: (q, scope = 'all') => request(`/users/search?q=${encodeURIComponent(q)}&limit=20&scope=${scope}`),

  // Profile claims
  claimProfile: (profileUserId, message) => request(`/profiles/${profileUserId}/claim`, { method: 'POST', body: JSON.stringify({ message }) }),
  getClaimStatus: (profileUserId) => request(`/profiles/${profileUserId}/claim-status`),
  getPendingClaims: () => request('/claims/pending'),
  approveClaim: (claimId) => request(`/admin/claims/${claimId}/approve`, { method: 'POST' }),
  rejectClaim: (claimId) => request(`/admin/claims/${claimId}/reject`, { method: 'POST' }),

  // Messages
  startConversation: (userId) => request(`/messages/start/${userId}`, { method: 'POST' }),
  sendMessage: (convId, content) => request(`/messages/${convId}/send`, { method: 'POST', body: JSON.stringify({ content }) }),
  getMessages: (convId) => request(`/messages/${convId}`),
  getConversationContext: (convId) => request(`/messages/${convId}/context`),
  reflectConversation: (convId, feeling) => request(`/messages/${convId}/reflect`, { method: 'POST', body: JSON.stringify({ feeling }) }),
  getConversations: () => request('/conversations'),

  // Blocks
  blockUser: (userId) => request(`/blocks/${userId}`, { method: 'POST' }),
  unblockUser: (userId) => request(`/blocks/${userId}`, { method: 'DELETE' }),
  getBlockedUsers: () => request('/blocks'),

  // Notifications
  getNotifications: (limit = 30) => request(`/notifications?limit=${limit}`),
  markNotificationRead: (id) => request(`/notifications/${id}/read`, { method: 'POST' }),
  markAllNotificationsRead: () => request('/notifications/read-all', { method: 'POST' }),

  // Thread detail
  getThread: (threadId) => request(`/threads/${threadId}`),
  sendThreadMessage: (threadId, content) => request(`/threads/${threadId}/messages`, { method: 'POST', body: JSON.stringify({ content }) }),
  createPoll: (threadId, data) => request(`/threads/${threadId}/polls`, { method: 'POST', body: JSON.stringify(data) }),
  votePoll: (pollId, optionIndex) => request(`/polls/${pollId}/vote`, { method: 'POST', body: JSON.stringify({ option_index: optionIndex }) }),
  createTask: (threadId, data) => request(`/threads/${threadId}/tasks`, { method: 'POST', body: JSON.stringify(data) }),
  updateTask: (taskId, data) => request(`/tasks/${taskId}`, { method: 'PUT', body: JSON.stringify(data) }),

  // Daily matches
  getDailyMatches: () => request('/daily-matches'),

  // Compass Decks
  createDeck: (name) => request('/decks/create', { method: 'POST', body: JSON.stringify({ name }) }),
  getDecks: () => request('/decks'),
  getDeck: (deckId) => request(`/decks/${deckId}`),
  updateDeck: (deckId, data) => request(`/decks/${deckId}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteDeck: (deckId) => request(`/decks/${deckId}`, { method: 'DELETE' }),
  addDeckMember: (deckId, data) => request(`/decks/${deckId}/members`, { method: 'POST', body: JSON.stringify(data) }),
  removeDeckMember: (deckId, memberId) => request(`/decks/${deckId}/members/${memberId}`, { method: 'DELETE' }),
  editDeckMember: (deckId, memberId, data) => request(`/decks/${deckId}/members/${memberId}`, { method: 'PUT', body: JSON.stringify(data) }),
  getDeckPhysics: (deckId, lens = 'intimacy') => request(`/decks/${deckId}/physics?lens=${lens}`),
  addSubCircle: (deckId, name) => request(`/decks/${deckId}/sub-circles`, { method: 'POST', body: JSON.stringify({ name }) }),
  removeSubCircle: (deckId, name) => request(`/decks/${deckId}/sub-circles/${encodeURIComponent(name)}`, { method: 'DELETE' }),
  inviteGhost: (deckId, memberId) => request(`/decks/${deckId}/members/${memberId}/invite`, { method: 'POST' }),
  getInvite: (inviteId) => request(`/invite/${inviteId}`),
  claimInvite: (inviteId, sessionId) => request(`/invite/${inviteId}/claim`, { method: 'POST', body: JSON.stringify({ session_id: sessionId }) }),
  consentInvite: (inviteId) => request(`/invite/${inviteId}/consent`, { method: 'POST' }),
  deleteInvite: (inviteId) => request(`/invite/${inviteId}/delete`, { method: 'POST' }),

  // Share cards
  createSignatureShare: () => request('/share/signature', { method: 'POST' }),
  createDynamicShare: (otherUserId) => request('/share/dynamic', { method: 'POST', body: JSON.stringify({ other_user_id: otherUserId }) }),
  createInsightShare: (quote) => request('/share/insight', { method: 'POST', body: JSON.stringify({ quote }) }),
  getShareCard: (shareId) => request(`/s/${shareId}`),

  // Reference
  getMatchTypes: () => request('/match-types'),
};
