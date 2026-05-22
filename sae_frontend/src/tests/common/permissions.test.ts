import { describe, it, expect } from 'vitest'
import { ROLES, PERMISSIONS } from '@/config/permissions'

describe('ROLES', () => {
  it('contains all expected roles', () => {
    expect(ROLES.ADMIN).toBe('admin')
    expect(ROLES.HEADTEACHER).toBe('headteacher')
    expect(ROLES.TEACHER).toBe('teacher')
    expect(ROLES.DIRECTOR).toBe('director')
    expect(ROLES.STUDENT).toBe('student')
    expect(ROLES.ALUMNI).toBe('alumni')
    expect(ROLES.SECRETARIAT).toBe('secretariat')
  })

  it('has correct number of roles', () => {
    expect(Object.keys(ROLES).length).toBe(7)
  })
})

describe('PERMISSIONS', () => {
  it('MANAGE_SURVEYS allows correct roles', () => {
    expect(PERMISSIONS.MANAGE_SURVEYS).toEqual([
      'admin',
      'headteacher',
      'director',
    ])
  })

  it('ANSWER_SURVEYS allows correct roles', () => {
    expect(PERMISSIONS.ANSWER_SURVEYS).toEqual([
      'admin',
      'student',
    ])
  })

  it('permissions only contain valid roles', () => {
    const allRoles = Object.values(ROLES)

    for (const role of PERMISSIONS.MANAGE_SURVEYS) {
      expect(allRoles).toContain(role)
    }

    for (const role of PERMISSIONS.ANSWER_SURVEYS) {
      expect(allRoles).toContain(role)
    }
  })
})
