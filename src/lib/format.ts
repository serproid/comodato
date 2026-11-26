const dateTimeFormatter = new Intl.DateTimeFormat('pt-BR', {
  dateStyle: 'short',
  timeStyle: 'short',
})

const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
  dateStyle: 'short',
})

const monthFormatter = new Intl.DateTimeFormat('pt-BR', {
  month: 'short',
})

export const onlyDigits = (value: string) => value.replace(/\D/g, '')

export function formatCnpj(value: string) {
  const digits = onlyDigits(value)
  if (digits.length !== 14) return value || '—'

  return digits.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5')
}

export function formatCep(value: string) {
  const digits = onlyDigits(value)
  if (digits.length !== 8) return value || '—'

  return digits.replace(/^(\d{5})(\d{3})$/, '$1-$2')
}

export function formatPhone(value: string) {
  const digits = onlyDigits(value)

  if (digits.length === 11) {
    return digits.replace(/^(\d{2})(\d{5})(\d{4})$/, '($1) $2-$3')
  }

  if (digits.length === 10) {
    return digits.replace(/^(\d{2})(\d{4})(\d{4})$/, '($1) $2-$3')
  }

  return value || '—'
}

export function formatDate(value: string | null | undefined) {
  if (!value) return '—'

  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : dateFormatter.format(date)
}

export function formatDateTime(value: string | null | undefined) {
  if (!value) return '—'

  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : dateTimeFormatter.format(date)
}

export function formatMonth(date: Date) {
  const label = monthFormatter.format(date).replace('.', '')
  return label.charAt(0).toUpperCase() + label.slice(1)
}

export function formatMonthKey(value: string) {
  const [year, month] = value.split('-').map(Number)

  if (!year || !month) return value

  return formatMonth(new Date(year, month - 1, 1))
}
