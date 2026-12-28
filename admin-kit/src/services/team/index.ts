import { delay } from '@/lib/delay'
import { respond, type RequestOptions } from '@/services/request'

import type { TeamMember, TeamMemberDraft, TeamRole } from './types'

export * from './types'

type MemberSeed = [name: string, role: TeamRole, emailVerified: boolean, joinedAt: string]

const seeds: MemberSeed[] = [
  ['Marisol Achterberg', 'Owner', true, '2022-03-07'],
  ['Deshawn Okonkwo', 'Admin', true, '2022-05-19'],
  ['Yuki Tanemura', 'Admin', true, '2022-09-01'],
  ['Brigid Faolain', 'Editor', true, '2023-01-16'],
  ['Anselm Vogelsang', 'Editor', false, '2023-02-27'],
  ['Thandiwe Mabuza', 'Viewer', true, '2023-04-03'],
  ['Ravi Subramanian', 'Editor', true, '2023-06-12'],
  ['Clémence Aubry', 'Viewer', true, '2023-07-24'],
  ['Oskar Lindahl', 'Editor', true, '2023-09-05'],
  ['Folasade Balogun', 'Admin', true, '2023-10-18'],
  ['Iker Etxeberria', 'Viewer', false, '2023-11-29'],
  ['Hyun-woo Baek', 'Editor', true, '2024-01-08'],
  ['Paloma Quintero', 'Editor', true, '2024-02-20'],
  ['Emre Yildirim', 'Viewer', true, '2024-03-11'],
  ['Saoirse Brennan', 'Editor', true, '2024-04-22'],
  ['Kofi Asante', 'Viewer', false, '2024-06-03'],
  ['Liesbeth de Groot', 'Admin', true, '2024-07-15'],
  ['Tariq Al-Masri', 'Editor', true, '2024-08-26'],
  ['Nizhoni Begay', 'Viewer', true, '2024-10-07'],
  ['Matteo Bellandi', 'Editor', true, '2024-11-18'],
  ['Anh Thu Pham', 'Editor', false, '2025-01-13'],
  ['Wiremu Parata', 'Viewer', true, '2025-03-03'],
  ['Katarzyna Zielinska', 'Editor', true, '2025-05-12'],
  ['Bongani Dlamini', 'Viewer', true, '2025-07-21'],
  ['Elodie Marchetti', 'Editor', true, '2025-09-29'],
  ['Jarrah Whitlock', 'Viewer', false, '2026-01-19'],
  ['Sunniva Haugen', 'Editor', true, '2026-04-06'],
  ['Octavio Benavides', 'Viewer', false, '2026-08-17'],
]

const FIRST_ID = 1001

const NON_LETTERS = /[^a-z]+/g
const MARKS = /\p{M}/gu

function toEmail(name: string): string {
  const slug = name.normalize('NFD').replace(MARKS, '').toLowerCase().replace(NON_LETTERS, '.')
  return `${slug}@northwind-studio.example`
}

const members: TeamMember[] = seeds.map(([name, role, emailVerified, joinedAt], index) => ({
  id: `TM-${FIRST_ID + index}`,
  name,
  email: toEmail(name),
  emailVerified,
  role,
  joinedAt,
}))

/** Mock team service. Reads wait like a network call; writes wait and return the saved record. */
export function getTeamMembers(options: RequestOptions = {}): Promise<TeamMember[]> {
  return respond('team members', 800, options, members, [])
}

/** Thrown when the email already belongs to a member; `message` is safe to show. */
export class DuplicateMemberError extends Error {
  constructor(email: string) {
    super(`${email} is already on the team.`)
    this.name = 'DuplicateMemberError'
  }
}

/** Invites a member. `existing` is the current list, used for the next id and the duplicate check. */
export async function addTeamMember(
  draft: TeamMemberDraft,
  existing: TeamMember[],
): Promise<TeamMember> {
  await delay(700)
  const email = draft.email.trim().toLowerCase()
  if (existing.some((member) => member.email.toLowerCase() === email)) {
    throw new DuplicateMemberError(email)
  }
  const highest = existing.reduce(
    (max, member) => Math.max(max, Number(member.id.slice(3)) || 0),
    FIRST_ID - 1,
  )
  return {
    id: `TM-${highest + 1}`,
    name: draft.name.trim(),
    email,
    emailVerified: false,
    role: draft.role,
    joinedAt: new Date().toISOString().slice(0, 10),
  }
}

export async function removeTeamMember(id: string): Promise<string> {
  await delay(600)
  return id
}
