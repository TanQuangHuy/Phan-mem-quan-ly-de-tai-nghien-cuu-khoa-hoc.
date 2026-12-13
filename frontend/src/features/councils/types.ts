import type { ProjectStatus } from '../research-projects/types'

export type CouncilType = 'DANH_MUC' | 'TUYEN_CHON' | 'NGHIEM_THU' | 'THANH_LY' | 'TIEN_DO'
export type CouncilStatus = 'DE_XUAT' | 'DA_CO_QUYET_DINH' | 'DA_HOP' | 'DA_GIAI_THE'
export type CouncilPosition = 'CHU_TICH' | 'PHAN_BIEN_1' | 'PHAN_BIEN_2' | 'UY_VIEN' | 'THU_KY'
export type EvaluationResult = 'DAT' | 'KHONG_DAT' | 'EXCELLENT' | 'GOOD' | 'FAIR' | 'AVERAGE'

export type CouncilAssignment = {
  id: number
  projectId: number
  projectCode: string
  projectTitle: string
  userId: number
  fullName: string
  external: boolean
  workplace: string | null
  position: CouncilPosition
}

export type CouncilProjectSummary = {
  projectId: number
  projectCode: string
  projectTitle: string
  projectStatus: ProjectStatus | null
  presentMemberCount: number | null
  absentMemberCount: number | null
  guests: string | null
  passVoteCount: number | null
  failVoteCount: number | null
  totalScore: number | null
  totalScoreCount: number | null
  initialAvgScore: number | null
  validScoreCount: number | null
  invalidScoreCount: number | null
  validTotalScore: number | null
  finalAvgScore: number | null
  result: EvaluationResult | null
  requiredRevisions: Record<string, unknown> | null
  conclusion: string | null
  liquidationReason: string | null
  recoveredBudget: number | null
  finalized: boolean
  finalizedAt: string | null
}

export type Council = {
  id: number
  code: string
  name: string | null
  councilType: CouncilType
  decisionId: number | null
  departmentCode: string
  disciplineGroup: string | null
  status: CouncilStatus
  meetingDate: string | null
  meetingTime: string | null
  meetingLocation: string | null
  note: string | null
  assignments: CouncilAssignment[]
  projectSummaries: CouncilProjectSummary[]
  createdAt: string
}

export type CouncilForm = {
  code: string
  name: string | null
  councilType: CouncilType
  decisionId: number | null
  departmentCode: string
  disciplineGroup: string | null
  status: CouncilStatus
  meetingDate: string | null
  meetingTime: string | null
  meetingLocation: string | null
  note: string | null
}

export type CouncilSummaryPayload = {
  presentMemberCount?: number | null
  absentMemberCount?: number | null
  guests?: string | null
  result?: EvaluationResult | null
  requiredRevisions?: Record<string, unknown> | null
  conclusion?: string | null
  liquidationReason?: string | null
  recoveredBudget?: number | null
  finalizeResult: boolean
}
