export interface RevenuePoint {
  month: string
  revenue: number
}

/** Net revenue per month, in US dollars. */
export const monthlyRevenue: RevenuePoint[] = [
  { month: 'Jan', revenue: 18400 },
  { month: 'Feb', revenue: 21250 },
  { month: 'Mar', revenue: 19800 },
  { month: 'Apr', revenue: 26100 },
  { month: 'May', revenue: 24750 },
  { month: 'Jun', revenue: 31200 },
  { month: 'Jul', revenue: 29900 },
  { month: 'Aug', revenue: 34600 },
  { month: 'Sep', revenue: 38150 },
  { month: 'Oct', revenue: 36400 },
  { month: 'Nov', revenue: 42800 },
  { month: 'Dec', revenue: 47300 },
]

export interface OrdersPoint {
  month: string
  thisYear: number
  lastYear: number
}

/** Orders per month for the current and the previous year. */
export const ordersComparison: OrdersPoint[] = [
  { month: 'Jan', thisYear: 412, lastYear: 356 },
  { month: 'Feb', thisYear: 468, lastYear: 381 },
  { month: 'Mar', thisYear: 451, lastYear: 420 },
  { month: 'Apr', thisYear: 530, lastYear: 402 },
  { month: 'May', thisYear: 512, lastYear: 447 },
  { month: 'Jun', thisYear: 598, lastYear: 463 },
  { month: 'Jul', thisYear: 571, lastYear: 495 },
  { month: 'Aug', thisYear: 640, lastYear: 508 },
  { month: 'Sep', thisYear: 689, lastYear: 532 },
  { month: 'Oct', thisYear: 662, lastYear: 571 },
  { month: 'Nov', thisYear: 734, lastYear: 604 },
  { month: 'Dec', thisYear: 781, lastYear: 648 },
]

export interface ResponsePoint {
  day: string
  hours: number
}

/** Median first-reply time of the support team per weekday, in hours. */
export const replyTimes: ResponsePoint[] = [
  { day: 'Mon', hours: 3.8 },
  { day: 'Tue', hours: 3.1 },
  { day: 'Wed', hours: 2.6 },
  { day: 'Thu', hours: 2.9 },
  { day: 'Fri', hours: 2.2 },
  { day: 'Sat', hours: 4.4 },
  { day: 'Sun', hours: 4.9 },
]
