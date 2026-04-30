const HISTORY_KEY = 'cp_historico'
const PREMIUM_KEY = 'cp_premium'
const DAILY_KEY = 'cp_daily'
const FREE_LIMIT = 10

export function getHistorico() {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]')
  } catch {
    return []
  }
}

export function addToHistorico(consulta) {
  const historico = getHistorico()
  const exists = historico.findIndex(h => h.placa === consulta.placa)
  if (exists !== -1) historico.splice(exists, 1)
  historico.unshift({ ...consulta, consultadoEm: new Date().toISOString() })
  const trimmed = historico.slice(0, 50)
  localStorage.setItem(HISTORY_KEY, JSON.stringify(trimmed))
  return trimmed
}

export function removeFromHistorico(placa) {
  const historico = getHistorico().filter(h => h.placa !== placa)
  localStorage.setItem(HISTORY_KEY, JSON.stringify(historico))
  return historico
}

export function clearHistorico() {
  localStorage.removeItem(HISTORY_KEY)
}

export function getPremiumStatus() {
  try {
    const data = JSON.parse(localStorage.getItem(PREMIUM_KEY) || 'null')
    if (!data) return false
    if (new Date(data.expiresAt) < new Date()) {
      localStorage.removeItem(PREMIUM_KEY)
      return false
    }
    return true
  } catch {
    return false
  }
}

export function setPremiumStatus(months = 1) {
  const expiresAt = new Date()
  expiresAt.setMonth(expiresAt.getMonth() + months)
  localStorage.setItem(PREMIUM_KEY, JSON.stringify({
    isPremium: true,
    expiresAt: expiresAt.toISOString(),
    activatedAt: new Date().toISOString()
  }))
}

export function getDailyCount() {
  try {
    const data = JSON.parse(localStorage.getItem(DAILY_KEY) || 'null')
    const today = new Date().toISOString().split('T')[0]
    if (!data || data.date !== today) return 0
    return data.count
  } catch {
    return 0
  }
}

export function incrementDailyCount() {
  const today = new Date().toISOString().split('T')[0]
  const count = getDailyCount() + 1
  localStorage.setItem(DAILY_KEY, JSON.stringify({ date: today, count }))
  return count
}

export function canConsult() {
  return true
}

export function getRemainingConsults() {
  return Infinity
}
