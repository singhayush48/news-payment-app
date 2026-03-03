export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)
}

export const formatDate = (date) => {
  if (!date) return 'N/A'
  return new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export const formatDateTime = (date) => {
  if (!date) return 'N/A'
  return new Date(date).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export const getMonthName = (month) => {
  return new Date(2024, month - 1).toLocaleString('default', { month: 'long' })
}

export const getDaysUntilDeadline = (deadline) => {
  const today = new Date()
  const due = new Date(deadline)
  const diff = Math.ceil((due - today) / (1000 * 60 * 60 * 24))
  return diff
}
