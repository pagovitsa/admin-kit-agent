import { respond, type RequestOptions } from '../request'
import * as data from './data'
import type {
  CustomerGrowth,
  GrowthPeriod,
  PlanShare,
  SaasActivity,
  SaasKpi,
  SignUp,
} from './types'

export * from './types'

export function getSaasKpis(options: RequestOptions = {}): Promise<SaasKpi[]> {
  return respond('key figures', 700, options, data.kpis, [])
}

export function getCustomerGrowth(
  period: GrowthPeriod,
  options: RequestOptions = {},
): Promise<CustomerGrowth> {
  return respond('customer growth', 1000, options, data.growth[period], {
    period,
    netNew: 0,
    delta: 0,
    points: [],
  })
}

export function getPlanMix(options: RequestOptions = {}): Promise<PlanShare[]> {
  return respond('plan mix', 850, options, data.plans, [])
}

export function getRecentSignUps(options: RequestOptions = {}): Promise<SignUp[]> {
  return respond('recent sign-ups', 900, options, data.signUps, [])
}

export function getSaasActivity(options: RequestOptions = {}): Promise<SaasActivity[]> {
  return respond('recent activities', 1050, options, data.activity, [])
}
