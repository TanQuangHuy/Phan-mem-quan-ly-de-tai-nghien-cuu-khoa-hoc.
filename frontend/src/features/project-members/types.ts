export type ProjectMemberRole = 'CHU_NHIEM' | 'THANH_VIEN_CHINH' | 'THANH_VIEN' | 'THU_KY_KHOA_HOC' | 'GVHD'

export type ProjectMember = {
  id: number
  projectId: number
  userId: number
  fullName: string
  username: string
  departmentCode: string | null
  degree: string | null
  memberRole: ProjectMemberRole
  taskDescription: string | null
  workingDays: number
  workplaceAtTime: string | null
  coefficient: number | null
  amount: number | null
}

export type ProjectMemberPayload = {
  userId: number
  memberRole: ProjectMemberRole
  taskDescription: string | null
  workingDays: number
  workplaceAtTime: string | null
  coefficient: number | null
  amount: number | null
}
