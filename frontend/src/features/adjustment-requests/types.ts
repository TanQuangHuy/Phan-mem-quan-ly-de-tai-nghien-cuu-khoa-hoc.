export type AdjustmentType = 'DIEU_CHINH' | 'GIA_HAN' | 'DUNG_DE_TAI'
export type AdjustmentStatus = 'SUBMITTED' | 'APPROVED' | 'REJECTED'

export type AdjustmentRequestItem = {
  id: number
  projectId: number
  projectCode: string
  projectTitle: string
  requesterId: number
  requesterName: string
  requestType: AdjustmentType
  proposedContent: string
  reason: string
  extensionMonths: number | null
  changeDetails: Record<string, unknown> | null
  evaluationCouncilId: number | null
  status: AdjustmentStatus
  reviewerId: number | null
  reviewerName: string | null
  reviewedAt: string | null
  feedback: string | null
  createdAt: string
}

export type AdjustmentCreatePayload = {
  projectId: number
  requestType: AdjustmentType
  proposedContent: string
  reason: string
  extensionMonths: number | null
  changeDetails: Record<string, unknown> | null
}
