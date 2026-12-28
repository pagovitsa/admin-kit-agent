import { respond, type RequestOptions } from '../request'
import * as data from './data'
import type {
  AgendaItem,
  CrmActivity,
  CrmKpi,
  LeadPeriod,
  LeadReport,
  LeadSource,
  SalesRep,
} from './types'

export * from './types'

export function getCrmKpis(options: RequestOptions = {}): Promise<CrmKpi[]> {
  return respond('key figures', 700, options, data.kpis, [])
}

export function getLeadReport(
  period: LeadPeriod,
  options: RequestOptions = {},
): Promise<LeadReport> {
  return respond('lead report', 1000, options, data.leadReports[period], {
    period,
    leads: 0,
    leadsDelta: 0,
    conversionRate: 0,
    conversionDelta: 0,
    points: [],
  })
}

export function getLeadSources(options: RequestOptions = {}): Promise<LeadSource[]> {
  return respond('lead sources', 850, options, data.sources, [])
}

export function getSalesReps(options: RequestOptions = {}): Promise<SalesRep[]> {
  return respond('leads report', 1100, options, data.reps, [])
}

export function getAgenda(options: RequestOptions = {}): Promise<AgendaItem[]> {
  return respond('upcoming tasks and meetings', 900, options, data.agenda, [])
}

export function getCrmActivity(options: RequestOptions = {}): Promise<CrmActivity[]> {
  return respond('recent activities', 1050, options, data.activity, [])
}
