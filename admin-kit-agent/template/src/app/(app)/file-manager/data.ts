export type FileKind = 'image' | 'video' | 'audio' | 'doc'

export interface StoredFile {
  id: string
  name: string
  kind: FileKind
  /** Size in bytes. */
  size: number
  /** ISO date or date-time of the upload. */
  uploaded: string
}

type FileSeed = [name: string, kind: FileKind, size: number, uploaded: string]

const seeds: FileSeed[] = [
  ['spring-catalogue-cover.png', 'image', 4_820_000, '2026-12-22'],
  ['warehouse-walkthrough.mp4', 'video', 386_000_000, '2026-12-21'],
  ['q4-supplier-contracts.pdf', 'doc', 2_140_000, '2026-12-19'],
  ['hold-music-loop.mp3', 'audio', 6_300_000, '2026-12-18'],
  ['packing-station-layout.jpg', 'image', 3_450_000, '2026-12-17'],
  ['onboarding-checklist.docx', 'doc', 184_000, '2026-12-15'],
  ['product-demo-short.mp4', 'video', 92_500_000, '2026-12-14'],
  ['returns-policy-2027.pdf', 'doc', 412_000, '2026-12-12'],
  ['team-offsite-group-photo.jpg', 'image', 7_960_000, '2026-12-10'],
  ['customer-interview-03.wav', 'audio', 48_200_000, '2026-12-09'],
  ['stock-count-november.xlsx', 'doc', 936_000, '2026-12-05'],
  ['logo-mark-dark-background.svg', 'image', 18_000, '2026-12-03'],
  ['forklift-safety-briefing.mp4', 'video', 214_000_000, '2026-11-28'],
  ['voicemail-greeting.mp3', 'audio', 1_150_000, '2026-11-26'],
  [
    'a-very-long-file-name-for-the-annual-inventory-reconciliation-report-final-v7.pdf',
    'doc',
    5_870_000,
    '2026-11-21',
  ],
  ['storefront-banner-wide.png', 'image', 2_260_000, '2026-11-18'],
  ['podcast-episode-12-draft.mp3', 'audio', 58_400_000, '2026-11-12'],
  ['delivery-route-map.png', 'image', 1_730_000, '2026-11-07'],
]

export const initialFiles: StoredFile[] = seeds.map(([name, kind, size, uploaded], index) => ({
  id: `file-${index + 1}`,
  name,
  kind,
  size,
  uploaded,
}))

export interface Folder {
  id: string
  name: string
  files: number
  /** Size in bytes. */
  size: number
}

export const folders: Folder[] = [
  { id: 'marketing', name: 'Marketing assets', files: 148, size: 6_400_000_000 },
  { id: 'contracts', name: 'Contracts', files: 62, size: 820_000_000 },
  { id: 'training', name: 'Training videos', files: 27, size: 14_900_000_000 },
  { id: 'exports', name: 'Monthly exports', files: 311, size: 2_300_000_000 },
]

/** Total space on the plan, in bytes. */
export const storageLimit = 50_000_000_000

export interface StorageCategory {
  label: string
  /** Bytes used. */
  size: number
}

export const storageUsage: StorageCategory[] = [
  { label: 'Video', size: 17_800_000_000 },
  { label: 'Images', size: 9_600_000_000 },
  { label: 'Documents', size: 6_900_000_000 },
  { label: 'Audio and other', size: 4_300_000_000 },
]
