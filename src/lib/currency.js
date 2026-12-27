// Global QueueKiller Currency Engine: ₹ Rupees <-> 🥟 Samosas <-> ☕ Chai Cups <-> 📚 75% Attendance

export const CURRENCIES = {
  samosa: {
    id: 'samosa',
    label: 'Samosa',
    short: '🥟',
    rate: 15, // 1 samosa = ₹15
    unit: 'samosa',
    tagline: '1 🥟 = ₹15 (Bhopal Gold Standard)',
  },
  chai: {
    id: 'chai',
    label: 'Chai Cups',
    short: '☕',
    rate: 12, // 1 cutting chai = ₹12
    unit: 'chai',
    tagline: '1 ☕ = ₹12 (Tapri Reserve)',
  },
  att: {
    id: 'att',
    label: 'Attendance %',
    short: '📚',
    rate: 10, // ₹10 = 1% attendance (₹750 = 75% safe zone!)
    unit: '%',
    tagline: '₹750 = 75% Attendance (Exam Entry)',
  },
  inr: {
    id: 'inr',
    label: 'Rupees',
    short: '₹',
    rate: 1,
    unit: '₹',
    tagline: 'Boring normal currency',
  },
}

export const CURRENCY_LIST = [
  CURRENCIES.samosa,
  CURRENCIES.chai,
  CURRENCIES.att,
  CURRENCIES.inr,
]

export function formatMoney(rupees, currencyId = 'samosa', { showSign = false } = {}) {
  const c = CURRENCIES[currencyId] || CURRENCIES.samosa
  const num = Number(rupees) || 0
  const sign = showSign ? (num >= 0 ? '+' : '-') : num < 0 ? '-' : ''
  const abs = Math.abs(num)

  if (c.id === 'inr') {
    const val = Number.isInteger(abs) ? abs : abs.toFixed(1)
    return `${sign}₹${val}`
  }

  const converted = abs / c.rate
  const formatted =
    converted >= 10 || Number.isInteger(converted)
      ? Math.round(converted * 10) / 10
      : converted.toFixed(1)

  if (c.id === 'att') {
    return `${sign}${formatted}% ${c.short}`
  }
  return `${sign}${formatted} ${c.short}`
}

export function getCurrencyMeta(currencyId = 'samosa') {
  return CURRENCIES[currencyId] || CURRENCIES.samosa
}
