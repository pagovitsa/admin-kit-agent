'use client'

import { useQuery, useQueryClient } from '@tanstack/react-query'
import type { ColumnDef } from '@tanstack/react-table'
import { BadgeCheck, Clock, Ellipsis, ListFilter, Users } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import type { Selection } from 'react-aria-components'
import { toast } from 'sonner'

import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button, IconButton } from '@/components/ui/button'
import { Card, CardSection } from '@/components/ui/card'
import { DataTable } from '@/components/ui/data-table'
import { AlertDialog } from '@/components/ui/dialog'
import { EmptyState } from '@/components/ui/empty-state'
import { Menu, MenuItem, MenuSeparator, MenuTrigger } from '@/components/ui/menu'
import { SearchField } from '@/components/ui/text-field'
import { formatDate, formatNumber } from '@/lib/format'
import {
  getTeamMembers,
  removeTeamMember,
  teamRoles,
  type TeamMember,
  type TeamRole,
} from '@/services/team'

import { AddMemberDialog } from './add-member-dialog'

const TEAM_QUERY_KEY = ['team', 'members'] as const
const NO_MEMBERS: TeamMember[] = []

type RoleFilter = TeamRole | 'all'

const roleFilters: { id: RoleFilter; label: string }[] = [
  { id: 'all', label: 'All roles' },
  ...teamRoles.map((role) => ({ id: role, label: role })),
]

function isRoleFilter(key: unknown): key is RoleFilter {
  return roleFilters.some((filter) => filter.id === key)
}

async function copyEmail(member: TeamMember) {
  try {
    await navigator.clipboard.writeText(member.email)
    toast.success(`Copied ${member.email}`)
  } catch {
    toast.error('The address could not be copied. Select it in the table and copy it by hand.')
  }
}

const MAX_WAIT_FRAMES = 90

/**
 * The removed row took the menu button that opened the dialog with it, so focus would fall back to
 * the page. Waits for the confirmation to leave the DOM, then gives focus a new home.
 */
function focusAfterDialog(getTarget: () => HTMLElement | null, frame = 0) {
  requestAnimationFrame(() => {
    if (document.querySelector('[role="alertdialog"]') && frame < MAX_WAIT_FRAMES) {
      focusAfterDialog(getTarget, frame + 1)
      return
    }
    // One more frame: the dialog restores focus to its (now missing) trigger as it unmounts.
    requestAnimationFrame(() => {
      const active = document.activeElement
      if (!active || active === document.body) getTarget()?.focus()
    })
  })
}

function createColumns(onRemove: (member: TeamMember) => void): ColumnDef<TeamMember>[] {
  return [
    {
      accessorKey: 'id',
      header: 'ID',
      meta: { cellClassName: 'whitespace-nowrap text-fg-muted tabular-nums' },
    },
    {
      accessorKey: 'name',
      header: 'Name',
      cell: ({ row }) => (
        <div className="flex min-w-0 items-center gap-3">
          <Avatar name={row.original.name} size={32} />
          <p className="max-w-48 truncate font-medium text-fg" title={row.original.name}>
            {row.original.name}
          </p>
        </div>
      ),
    },
    {
      accessorKey: 'email',
      header: 'Email',
      cell: ({ row }) => (
        <p className="max-w-64 truncate text-fg-muted" title={row.original.email}>
          {row.original.email}
        </p>
      ),
    },
    {
      id: 'emailVerified',
      accessorFn: (member) => (member.emailVerified ? 'Verified' : 'Pending'),
      header: 'Email verified',
      cell: ({ row }) =>
        row.original.emailVerified ? (
          <Badge tone="success">
            <BadgeCheck aria-hidden="true" strokeWidth={1.5} />
            Verified
          </Badge>
        ) : (
          <Badge tone="warning">
            <Clock aria-hidden="true" strokeWidth={1.5} />
            Pending
          </Badge>
        ),
    },
    { accessorKey: 'role', header: 'Role', meta: { cellClassName: 'whitespace-nowrap' } },
    {
      accessorKey: 'joinedAt',
      header: 'Joined',
      enableGlobalFilter: false,
      meta: { cellClassName: 'whitespace-nowrap text-fg-muted' },
      cell: ({ row }) => (
        <time dateTime={row.original.joinedAt}>{formatDate(row.original.joinedAt)}</time>
      ),
    },
    {
      id: 'actions',
      header: () => <span className="sr-only">Actions</span>,
      enableSorting: false,
      enableGlobalFilter: false,
      meta: { align: 'end', cellClassName: 'py-2' },
      cell: ({ row }) => {
        const member = row.original
        return (
          <MenuTrigger>
            <IconButton size="xs" aria-label={`Actions for ${member.name}`}>
              <Ellipsis strokeWidth={1.5} />
            </IconButton>
            <Menu>
              <MenuItem onAction={() => void copyEmail(member)}>Copy email address</MenuItem>
              <MenuItem
                isDisabled={member.emailVerified}
                onAction={() => toast.success(`Verification email sent to ${member.name}`)}
              >
                Resend verification
              </MenuItem>
              <MenuSeparator />
              <MenuItem
                tone="danger"
                isDisabled={member.role === 'Owner'}
                onAction={() => onRemove(member)}
              >
                Remove from team
              </MenuItem>
            </Menu>
          </MenuTrigger>
        )
      },
    },
  ]
}

function getMemberId(member: TeamMember): string {
  return member.id
}

/** Team members table: search, role filter, add-member dialog and removal behind a confirmation. */
export function TeamTable() {
  const queryClient = useQueryClient()
  const query = useQuery({
    queryKey: TEAM_QUERY_KEY,
    queryFn: () => getTeamMembers(),
    // The cache is the working copy: a background refetch would undo local adds and removals.
    staleTime: Infinity,
    gcTime: Infinity,
  })
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('all')
  const [removalTarget, setRemovalTarget] = useState<TeamMember | null>(null)
  const [isRemovalOpen, setIsRemovalOpen] = useState(false)
  const headingRef = useRef<HTMLHeadingElement>(null)

  const members = query.data ?? NO_MEMBERS
  const visibleMembers = useMemo(
    () => (roleFilter === 'all' ? members : members.filter((member) => member.role === roleFilter)),
    [members, roleFilter],
  )
  const columns = useMemo(
    () =>
      createColumns((member) => {
        setRemovalTarget(member)
        setIsRemovalOpen(true)
      }),
    [],
  )
  const isFiltered = roleFilter !== 'all' || search.trim() !== ''

  function handleAdded(member: TeamMember) {
    queryClient.setQueryData<TeamMember[]>(TEAM_QUERY_KEY, (current = []) => [member, ...current])
  }

  async function handleRemove(member: TeamMember) {
    try {
      await removeTeamMember(member.id)
    } catch (error) {
      toast.error(`${member.name} could not be removed. Try again.`)
      throw error
    }
    queryClient.setQueryData<TeamMember[]>(TEAM_QUERY_KEY, (current = []) =>
      current.filter((item) => item.id !== member.id),
    )
    toast.success(`${member.name} was removed from the team`)
    focusAfterDialog(() => headingRef.current)
  }

  function handleRoleChange(keys: Selection) {
    if (keys === 'all') return
    const [key] = keys
    if (isRoleFilter(key)) setRoleFilter(key)
  }

  function clearFilters() {
    setSearch('')
    setRoleFilter('all')
  }

  return (
    <Card padding="none" className="min-w-0">
      <CardSection className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h2
            ref={headingRef}
            tabIndex={-1}
            className="text-base leading-6 font-semibold tracking-[-0.2px] text-fg outline-none"
          >
            Team members
          </h2>
          <p className="mt-0.5 text-sm leading-5 text-fg-subtle">
            {query.isSuccess
              ? `${formatNumber(members.length)} people have access to this workspace.`
              : 'People who have access to this workspace.'}
          </p>
        </div>
        <AddMemberDialog members={members} onAdded={handleAdded} isDisabled={!query.isSuccess} />
      </CardSection>
      <CardSection className="flex flex-wrap items-center gap-3">
        <SearchField
          aria-label="Search team members"
          name="memberSearch"
          placeholder="Search by name, email or role…"
          autoComplete="off"
          value={search}
          onChange={setSearch}
          className="min-w-0 flex-1 basis-56 sm:max-w-80"
        />
        <MenuTrigger>
          <Button
            variant="secondary"
            size="lg"
            aria-label={`Filter by role: ${roleFilter === 'all' ? 'All roles' : roleFilter}`}
          >
            <ListFilter aria-hidden="true" strokeWidth={1.5} />
            {roleFilter === 'all' ? 'Filter' : roleFilter}
          </Button>
          <Menu
            aria-label="Filter by role"
            selectionMode="single"
            disallowEmptySelection
            selectedKeys={[roleFilter]}
            onSelectionChange={handleRoleChange}
          >
            {roleFilters.map((filter) => (
              <MenuItem key={filter.id} id={filter.id}>
                {filter.label}
              </MenuItem>
            ))}
          </Menu>
        </MenuTrigger>
      </CardSection>
      <DataTable
        caption="Team members"
        columns={columns}
        data={visibleMembers}
        status={query.isPending ? 'loading' : query.isError ? 'error' : 'ready'}
        errorMessage="The team list did not load. Check your connection and try again."
        onRetry={() => void query.refetch()}
        emptyState={
          isFiltered ? (
            <EmptyState
              titleAs="p"
              icon={<Users strokeWidth={1.5} />}
              title="No members match"
              description="Nobody fits this search and role filter. Clear them to see the whole team."
              action={
                <Button variant="secondary" size="sm" onPress={clearFilters}>
                  Clear search and filter
                </Button>
              }
            />
          ) : (
            <EmptyState
              titleAs="p"
              icon={<Users strokeWidth={1.5} />}
              title="No team members yet"
              description="Use “Add member” to invite the first person to this workspace."
            />
          )
        }
        globalFilter={search}
        getRowId={getMemberId}
        pageSize={8}
      />
      <AlertDialog
        isOpen={isRemovalOpen}
        onOpenChange={setIsRemovalOpen}
        title={`Remove ${removalTarget?.name ?? 'this member'}?`}
        actionLabel="Remove member"
        onAction={() => (removalTarget ? handleRemove(removalTarget) : undefined)}
      >
        They lose access to this workspace straight away. You can invite them again later.
      </AlertDialog>
    </Card>
  )
}
