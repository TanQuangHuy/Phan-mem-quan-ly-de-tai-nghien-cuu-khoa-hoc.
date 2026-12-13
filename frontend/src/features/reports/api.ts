import { api } from '../../api/client'
import type { AuditLogEntry, ReportOverview } from './types'

const auth = (token: string) => ({ headers: { Authorization: `Bearer ${token}` } })

export async function getReportOverview(token: string) {
  return (await api.get<ReportOverview>('/reports/overview', auth(token))).data
}

export async function getAuditLogs(
  token: string,
  params?: { action?: string; entityName?: string; entityId?: string },
) {
  return (await api.get<AuditLogEntry[]>('/audit-logs', { ...auth(token), params })).data
}
