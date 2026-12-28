import type { ChatAuthor, Conversation } from './types'

export const currentUser: ChatAuthor = { id: 'me', name: 'You' }

const ilse: ChatAuthor = { id: 'ilse-varga', name: 'Ilse Varga' }
const tomas: ChatAuthor = { id: 'tomas-okafor', name: 'Tomás Okafor' }
const priya: ChatAuthor = { id: 'priya-lindqvist', name: 'Priya Lindqvist' }
const jonah: ChatAuthor = { id: 'jonah-achterberg', name: 'Jonah Achterberg' }
const mirela: ChatAuthor = { id: 'mirela-costin', name: 'Mirela Costin' }
const desmond: ChatAuthor = { id: 'desmond-yuen', name: 'Desmond Yuen' }
const anouk: ChatAuthor = { id: 'anouk-ferrand', name: 'Anouk Ferrand' }

export const conversations: Conversation[] = [
  {
    id: 'ilse-varga',
    kind: 'direct',
    name: ilse.name,
    subtitle: 'Customer success lead',
    status: 'online',
    isArchived: false,
    unreadCount: 2,
    replies: [
      'Perfect, I will let the customer know before noon.',
      'Thanks. I will add that to the ticket so the night shift sees it.',
    ],
    messages: [
      {
        id: 'iv-1',
        author: ilse,
        text: 'Morning! Harbourline Freight asked whether the export limit can be raised before their audit.',
        sentAt: '2026-12-27T08:42:00Z',
      },
      {
        id: 'iv-2',
        author: currentUser,
        text: 'It can. I raised it to 50,000 rows on their workspace, it applies from the next export.',
        sentAt: '2026-12-27T08:51:00Z',
      },
      {
        id: 'iv-3',
        author: ilse,
        text: 'Great, they just confirmed it works.',
        sentAt: '2026-12-27T09:20:00Z',
      },
      {
        id: 'iv-4',
        author: ilse,
        text: 'One more thing: their finance contact cannot open the December invoice. The link says it expired.',
        sentAt: '2026-12-28T07:58:00Z',
      },
      {
        id: 'iv-5',
        author: ilse,
        text: 'Could you send a fresh link, or tell me where I can create one?',
        sentAt: '2026-12-28T07:59:00Z',
      },
    ],
  },
  {
    id: 'launch-crew',
    kind: 'group',
    name: 'Launch crew',
    subtitle: 'Release planning',
    memberCount: 6,
    isArchived: false,
    unreadCount: 4,
    replies: ['Noted, I will update the checklist.', 'Works for me. See you at the review.'],
    messages: [
      {
        id: 'lc-1',
        author: tomas,
        text: 'Release notes are drafted. I still need two screenshots of the new filters.',
        sentAt: '2026-12-26T14:05:00Z',
      },
      {
        id: 'lc-2',
        author: currentUser,
        text: 'I will capture them after the staging deploy this afternoon.',
        sentAt: '2026-12-26T14:11:00Z',
      },
      {
        id: 'lc-3',
        author: priya,
        text: 'Staging is green. The only open item is the slow report on very large workspaces, and it has a fix in review.',
        sentAt: '2026-12-28T08:15:00Z',
      },
      {
        id: 'lc-4',
        author: tomas,
        text: 'Then I suggest we keep Thursday. Any objections?',
        sentAt: '2026-12-28T08:19:00Z',
      },
    ],
  },
  {
    id: 'jonah-achterberg',
    kind: 'direct',
    name: jonah.name,
    subtitle: 'Finance operations',
    status: 'away',
    isArchived: false,
    unreadCount: 0,
    replies: ['Thank you, that closes it on my side.'],
    messages: [
      {
        id: 'ja-1',
        author: jonah,
        text: 'The refund for order 48-2071 went through. The customer should see it within three working days.',
        sentAt: '2026-12-27T15:30:00Z',
      },
      {
        id: 'ja-2',
        author: currentUser,
        text: 'Thanks Jonah, I closed the ticket.',
        sentAt: '2026-12-27T15:36:00Z',
      },
    ],
  },
  {
    id: 'mirela-costin',
    kind: 'direct',
    name: mirela.name,
    subtitle: 'Product designer',
    status: 'busy',
    isArchived: false,
    unreadCount: 1,
    replies: ['Good catch. I will tighten the spacing and share a new version.'],
    messages: [
      {
        id: 'mc-1',
        author: currentUser,
        text: 'The empty state for the reports page reads well. Could the button say what it creates?',
        sentAt: '2026-12-26T10:02:00Z',
      },
      {
        id: 'mc-2',
        author: mirela,
        text: 'Changed it to "Create report". I also uploaded the dark theme variant, have a look when you can.',
        sentAt: '2026-12-27T16:48:00Z',
      },
    ],
  },
  {
    id: 'support-rota',
    kind: 'group',
    name: 'Support rota',
    subtitle: 'Weekend and holiday cover',
    memberCount: 9,
    isArchived: false,
    unreadCount: 0,
    replies: ['Thanks for covering!'],
    messages: [
      {
        id: 'sr-1',
        author: desmond,
        text: 'I can take the morning shift on the 31st if someone covers the afternoon.',
        sentAt: '2026-12-25T11:20:00Z',
      },
      {
        id: 'sr-2',
        author: anouk,
        text: 'Afternoon is mine. I will be online from 13:00 UTC.',
        sentAt: '2026-12-25T11:42:00Z',
      },
      {
        id: 'sr-3',
        author: currentUser,
        text: 'Thank you both. The rota is updated.',
        sentAt: '2026-12-25T12:01:00Z',
      },
    ],
  },
  {
    id: 'desmond-yuen',
    kind: 'direct',
    name: desmond.name,
    subtitle: 'Support engineer',
    status: 'offline',
    isArchived: false,
    unreadCount: 0,
    replies: ['Will do. I will post the result in the incident channel.'],
    messages: [
      {
        id: 'dy-1',
        author: desmond,
        text: 'The webhook retries are back to normal after the queue change.',
        sentAt: '2026-12-24T17:10:00Z',
      },
      {
        id: 'dy-2',
        author: currentUser,
        text: 'Good news. Please keep an eye on the error rate until tomorrow.',
        sentAt: '2026-12-24T17:14:00Z',
      },
    ],
  },
  {
    id: 'anouk-ferrand',
    kind: 'direct',
    name: anouk.name,
    subtitle: 'Onboarding specialist',
    status: 'offline',
    isArchived: true,
    unreadCount: 0,
    replies: ['Glad it helped!'],
    messages: [
      {
        id: 'af-1',
        author: anouk,
        text: 'The onboarding checklist for Quillbrook Studio is complete. Archiving this thread.',
        sentAt: '2026-11-18T09:05:00Z',
      },
      {
        id: 'af-2',
        author: currentUser,
        text: 'Thank you, that was a smooth one.',
        sentAt: '2026-11-18T09:12:00Z',
      },
    ],
  },
  {
    id: 'autumn-offsite',
    kind: 'group',
    name: 'Autumn offsite',
    subtitle: 'Travel and agenda',
    memberCount: 14,
    isArchived: true,
    unreadCount: 0,
    replies: ['See you next year!'],
    messages: [
      {
        id: 'ao-1',
        author: priya,
        text: 'Photos from the offsite are in the shared folder. Thank you all for coming.',
        sentAt: '2026-10-09T18:30:00Z',
      },
    ],
  },
]
