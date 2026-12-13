export type ProjectLevel = 'CAP_TRUONG' | 'CAP_SINH_VIEN'

export type RegistrationPeriod = {
  id: number
  name: string
  academicYear: string
  projectLevel: ProjectLevel
  startDate: string
  endDate: string
  open: boolean
  fundingPool: number | null
  contractSigningDays: number | null
  description: string | null
  createdBy: number
  createdAt: string | null
}

export type RegistrationPeriodForm = Omit<RegistrationPeriod, 'id' | 'open' | 'createdBy' | 'createdAt'>
