export function readString(value: unknown) {
  return typeof value === 'string' ? value.trim() : ''
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function readEmail(value: unknown) {
  const email = readString(value).toLowerCase()
  return EMAIL.test(email) ? email : ''
}
