export const teamRoles = ['Owner', 'Admin', 'Editor', 'Viewer'] as const

export type TeamRole = (typeof teamRoles)[number]

export interface TeamMember {
  /** Display id, e.g. "TM-1042". */
  id: string
  name: string
  email: string
  emailVerified: boolean
  role: TeamRole
  /** ISO date the member joined. */
  joinedAt: string
}

export interface TeamMemberDraft {
  name: string
  email: string
  role: TeamRole
}
