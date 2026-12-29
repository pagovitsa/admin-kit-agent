'use client'

import dynamic from 'next/dynamic'

import { DonutSkeleton, PlotSkeleton } from './chart-skeleton'

/** Area chart, one or two series. Recharts is fetched when the chart first renders. */
export const LazyAreaChart = dynamic(
  () => import('./charts').then((module) => module.SeriesAreaChart),
  {
    ssr: false,
    loading: () => <PlotSkeleton />,
  },
)

/** Bar chart, one or two series. Recharts is fetched when the chart first renders. */
export const LazyBarChart = dynamic(
  () => import('./charts').then((module) => module.SeriesBarChart),
  {
    ssr: false,
    loading: () => <PlotSkeleton />,
  },
)

/** Donut of up to four slices. Recharts is fetched when the chart first renders. */
export const LazyDonutChart = dynamic(
  () => import('./charts').then((module) => module.DonutChart),
  {
    ssr: false,
    loading: DonutSkeleton,
  },
)
