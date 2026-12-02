export interface PasswordStrength {
  score: 0 | 1 | 2 | 3 | 4
  label: string
}

const COMMON = ['password', 'contraseña', '123456', 'qwerty', 'admin', 'abc123', '111111', 'iloveyou']

const LABELS = ['Muy débil', 'Débil', 'Aceptable', 'Fuerte', 'Muy fuerte'] as const

export function passwordStrength(password: string): PasswordStrength {
  if (!password) return { score: 0, label: '' }

  const lower = password.toLowerCase()
  if (COMMON.some((word) => lower.includes(word)) || /^(.)\1+$/.test(password)) {
    return { score: 0, label: 'Muy común' }
  }

  let points = 0
  if (password.length >= 8) points++
  if (password.length >= 12) points++
  if (password.length >= 16) points++
  const classes = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((re) => re.test(password)).length
  if (classes >= 2) points++
  if (classes >= 3) points++

  const score = Math.min(4, password.length < 8 ? Math.min(points, 1) : points) as PasswordStrength['score']
  return { score, label: LABELS[score] }
}
