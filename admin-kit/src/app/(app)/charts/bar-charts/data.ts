export interface SignupsPoint {
  day: string
  signups: number
}

/** New accounts per weekday. */
export const weeklySignups: SignupsPoint[] = [
  { day: 'Mon', signups: 142 },
  { day: 'Tue', signups: 168 },
  { day: 'Wed', signups: 191 },
  { day: 'Thu', signups: 176 },
  { day: 'Fri', signups: 214 },
  { day: 'Sat', signups: 97 },
  { day: 'Sun', signups: 83 },
]

export interface ChannelPoint {
  month: string
  online: number
  wholesale: number
}

/** Sales per month split by channel, in US dollars. */
export const salesByChannel: ChannelPoint[] = [
  { month: 'Jan', online: 12400, wholesale: 6000 },
  { month: 'Feb', online: 13900, wholesale: 7350 },
  { month: 'Mar', online: 12100, wholesale: 7700 },
  { month: 'Apr', online: 16800, wholesale: 9300 },
  { month: 'May', online: 15600, wholesale: 9150 },
  { month: 'Jun', online: 19700, wholesale: 11500 },
  { month: 'Jul', online: 18300, wholesale: 11600 },
  { month: 'Aug', online: 21900, wholesale: 12700 },
]

export interface CategoryPoint {
  category: string
  units: number
}

/** Units sold this quarter by product category, largest first. */
export const unitsByCategory: CategoryPoint[] = [
  { category: 'Desks', units: 1840 },
  { category: 'Chairs', units: 1525 },
  { category: 'Storage', units: 1180 },
  { category: 'Lighting', units: 760 },
  { category: 'Accessories', units: 2310 },
].sort((a, b) => b.units - a.units)
