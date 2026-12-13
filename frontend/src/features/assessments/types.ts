import type { CouncilPosition, CouncilStatus, CouncilType, EvaluationResult } from '../councils/types'

export type AssessmentFormType = 'BM04' | 'BM06' | 'BM14' | 'BM15' | 'BM18'

export type CouncilAssessment = {
  id: number
  councilId: number
  councilCode: string
  projectId: number
  projectCode: string
  projectTitle: string
  evaluatorId: number
  evaluatorName: string
  position: CouncilPosition | null
  formType: AssessmentFormType
  totalScore: number | null
  resultStatus: EvaluationResult | null
  scoreDetails: Record<string, { diem?: number; dat?: boolean; nhan_xet?: string }> | null
  note: string | null
  createdAt: string
}

export type EvaluatorAssignment = {
  councilId: number
  councilCode: string
  councilName: string | null
  councilType: CouncilType
  councilStatus: CouncilStatus
  meetingDate: string | null
  projectId: number
  projectCode: string
  projectTitle: string
  position: CouncilPosition
  finalized: boolean
  applicableForms: AssessmentFormType[]
  submittedAssessments: CouncilAssessment[]
}

export type AssessmentPayload = {
  councilId: number
  projectId: number
  formType: AssessmentFormType
  totalScore: number | null
  resultStatus: EvaluationResult | null
  scoreDetails: Record<string, { diem?: number; dat?: boolean; nhan_xet?: string }> | null
  note: string | null
}
