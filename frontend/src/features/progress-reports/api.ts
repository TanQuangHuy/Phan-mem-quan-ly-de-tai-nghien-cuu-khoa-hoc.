import { api } from '../../api/client'
import type { ProgressReport, ProgressReportForm, ProgressStatus } from './types'

const auth = (token: string) => ({ headers: { Authorization: `Bearer ${token}` } })

export async function getProgressReports(token: string, projectId?: number) {
  return (
    await api.get<ProgressReport[]>('/progress-reports', {
      ...auth(token),
      params: projectId ? { projectId } : undefined,
    })
  ).data
}

export async function createProgressReport(token: string, form: ProgressReportForm) {
  return (await api.post<ProgressReport>('/progress-reports', form, auth(token))).data
}

export async function reviewProgressReport(token: string, id: number, status: ProgressStatus, conclusion: string) {
  return (await api.post<ProgressReport>(`/progress-reports/${id}/review`, { status, conclusion }, auth(token))).data
}
