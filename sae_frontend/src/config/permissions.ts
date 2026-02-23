export const ROLES = {
  ADMIN: 'admin',
  HEADTEACHER: 'headteacher',
  TEACHER: 'teacher',
  DIRECTOR: 'director',
  STUDENT: 'student',
  ALUMNI: 'alumni',
  SECRETARIAT: 'secretariat',
} as const

export type Role = typeof ROLES[keyof typeof ROLES]

export const PERMISSIONS = {
  MANAGE_SURVEYS: ['admin', 'headteacher', 'director'] as Role[],
  ANSWER_SURVEYS: ['admin', 'student'] as Role[],
} as const
