/**
 * Format a Date object as local YYYY-MM-DDTHH:mm for datetime-local inputs.
 * @param {Date} date
 * @returns {string}
 */
export function toLocalDateTimeInput(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

/**
 * Get the start of today in local time formatted as YYYY-MM-DDT00:00.
 * @returns {string}
 */
export function getLocalTodayStart() {
  const now = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T00:00`
}

/**
 * Check whether a datetime-local string falls before today (local 00:00).
 * @param {string} value
 * @returns {boolean}
 */
export function isBeforeToday(value) {
  if (!value) return false
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return false
  const todayStart = new Date()
  todayStart.setHours(0, 0, 0, 0)
  return parsed < todayStart
}
