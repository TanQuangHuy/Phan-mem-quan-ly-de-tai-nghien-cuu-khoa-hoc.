import { api } from '../../api/client'
import type { AssessmentPayload, CouncilAssessment, EvaluatorAssignment } from './types'

const auth = (token: string) => ({ headers: { Authorization: `Bearer ${token}` } })

export async function getMyEvaluatorAssignments(token: string) {
  return (await api.get<EvaluatorAssignment[]>('/assessments/my-assignments', auth(token))).data
}

export async function getCouncilProjectAssessments(token: string, councilId: number, projectId: number) {
  return (await api.get<CouncilAssessment[]>(`/councils/${councilId}/projects/${projectId}/assessments`, auth(token))).data
}

export async function submitAssessment(token: string, payload: AssessmentPayload) {
  return (await api.post<CouncilAssessment>('/assessments', payload, auth(token))).data
}
