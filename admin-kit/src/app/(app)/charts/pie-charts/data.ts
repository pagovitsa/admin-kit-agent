export interface DeviceShare {
  device: string
  sessions: number
}

/** Sessions this month by device type. */
export const sessionsByDevice: DeviceShare[] = [
  { device: 'Desktop', sessions: 18240 },
  { device: 'Phone', sessions: 11630 },
  { device: 'Tablet', sessions: 2410 },
]

/** Units picked today against the daily target. */
export const pickingTarget = { picked: 1326, target: 1800 }

/** Storage used by the workspace, in gigabytes. */
export const storage = { used: 38, total: 100 }
