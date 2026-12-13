export const systemRoles = ['ADMIN', 'QLKH', 'BCN_KHOA', 'BGH', 'KH_TC', 'HOI_DONG', 'GIANG_VIEN', 'CHU_NHIEM', 'THANH_VIEN', 'SINH_VIEN'] as const
export type SystemRole = typeof systemRoles[number]
export type AccountStatus = 'ACTIVE' | 'INACTIVE'

export type UserAccount = {
  id: number
  username: string
  fullName: string
  email: string
  phone: string | null
  departmentCode: string | null
  degree: string | null
  academicTitle: string | null
  birthYear: number | null
  workplace: string | null
  expertise: string | null
  contactAddress: string | null
  external: boolean
  status: AccountStatus
  roles: SystemRole[]
  createdAt: string | null
}

export type UserDirectoryItem = {
  id: number
  username: string
  fullName: string
  departmentCode: string | null
  degree: string | null
  academicTitle: string | null
  workplace: string | null
  expertise: string | null
  external: boolean
}

export type UserForm = Omit<UserAccount, 'id' | 'createdAt'> & { password: string }
