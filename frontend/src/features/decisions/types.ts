export type DecisionType = 'GIAO_NHIEM_VU' | 'THANH_LAP_HOI_DONG' | 'DIEU_CHINH' | 'KHAC'

export type ProjectAllocation = {
  projectId: number
  projectCode?: string
  projectTitle?: string
  assignedBudget: number
}

export type Decision = {
  id: number
  decisionNumber: string
  decisionType: DecisionType
  signedDate: string | null
  fileName: string | null
  hasFile: boolean
  allocations: ProjectAllocation[]
  createdAt: string
}

export type DecisionForm = {
  decisionNumber: string
  decisionType: DecisionType
  signedDate: string | null
  allocations: { projectId: number; assignedBudget: number }[]
}
