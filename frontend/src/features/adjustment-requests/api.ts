import { api } from '../../api/client'
import type { AdjustmentCreatePayload, AdjustmentRequestItem, AdjustmentStatus } from './types'

const auth = (token: string) => ({ headers: { Authorization: `Bearer ${token}` } })

export async function getAdjustments(token: string, projectId?: number) {
  return (
    await api.get<AdjustmentRequestItem[]>('/adjustments', {
      ...auth(token),
      params: projectId ? { projectId } : undefined,
    })
  ).data
}

export async function createAdjustment(token: string, payload: AdjustmentCreatePayload) {
  return (await api.post<AdjustmentRequestItem>('/adjustments', payload, auth(token))).data
}

export async function reviewAdjustment(
  token: string,
  id: number,
  status: AdjustmentStatus,
  feedback: string,
  evaluationCouncilId?: number | null,
) {
  return (
    await api.post<AdjustmentRequestItem>(
      `/adjustments/${id}/review`,
      { status, feedback, evaluationCouncilId: evaluationCouncilId ?? null },
      auth(token),
    )
  ).data
}
