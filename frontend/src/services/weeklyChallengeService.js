import { apiClient, unwrapEnvelope } from './api'

export function formatChallengeWeekRange(weekStart, weekEnd) {
  if (!weekStart || !weekEnd) return ''
  const s = new Date(`${weekStart}T12:00:00`)
  const e = new Date(`${weekEnd}T12:00:00`)
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) {
    return `${weekStart} – ${weekEnd}`
  }
  const fmt = (d, withYear) =>
    d.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      ...(withYear ? { year: 'numeric' } : {}),
    })
  return `${fmt(s, false)} – ${fmt(e, true)}`
}

export function formatClockSeconds(totalSeconds) {
  const sec = Math.max(0, Math.floor(Number(totalSeconds) || 0))
  const mins = Math.floor(sec / 60)
  const rem = sec % 60
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`
}

export function formatDurationLabel(totalSeconds) {
  const sec = Math.max(0, Math.floor(Number(totalSeconds) || 0))
  const mins = Math.floor(sec / 60)
  const rem = sec % 60
  if (mins === 0) return `${rem}s`
  return rem > 0 ? `${mins}m ${rem}s` : `${mins}m`
}

export async function getCurrentWeeklyChallenge() {
  const response = await apiClient.get('/api/weekly-challenge/current')
  return unwrapEnvelope(response.data)
}

export async function getWeeklyChallengeDetail(challengeId) {
  const response = await apiClient.get(`/api/weekly-challenge/${challengeId}`)
  return unwrapEnvelope(response.data)
}

export async function startWeeklyChallenge(challengeId) {
  const response = await apiClient.post(`/api/weekly-challenge/${challengeId}/start`)
  return unwrapEnvelope(response.data)
}

export async function saveWeeklyChallengeProgress(attemptId, answers) {
  const response = await apiClient.put(
    `/api/weekly-challenge/attempts/${attemptId}/progress`,
    { answers },
  )
  return unwrapEnvelope(response.data)
}

export async function submitWeeklyChallenge(challengeId, payload) {
  const response = await apiClient.post(
    `/api/weekly-challenge/${challengeId}/submit`,
    payload,
  )
  return unwrapEnvelope(response.data)
}

export async function getWeeklyChallengeHistory() {
  const response = await apiClient.get('/api/weekly-challenge/history')
  return unwrapEnvelope(response.data)
}

export async function getWeeklyChallengeResults(attemptId) {
  const response = await apiClient.get(`/api/weekly-challenge/results/${attemptId}`)
  return unwrapEnvelope(response.data)
}
