import { api } from '../../api/client'
import type { RegistrationPeriod, RegistrationPeriodForm } from './types'

const auth = (token: string) => ({ headers: { Authorization: `Bearer ${token}` } })

export async function getRegistrationPeriods(token: string) {
  return (await api.get<RegistrationPeriod[]>('/registration-periods', auth(token))).data
}

export async function saveRegistrationPeriod(token: string, form: RegistrationPeriodForm, id?: number) {
  const payload = { ...form, fundingPool: form.fundingPool ?? null, contractSigningDays: form.contractSigningDays ?? null }
  const response = id
    ? await api.put<RegistrationPeriod>(`/registration-periods/${id}`, payload, auth(token))
    : await api.post<RegistrationPeriod>('/registration-periods', payload, auth(token))
  return response.data
}

export async function setRegistrationPeriodOpen(token: string, id: number, open: boolean) {
  const action = open ? 'open' : 'close'
  return (await api.post<RegistrationPeriod>(`/registration-periods/${id}/${action}`, {}, auth(token))).data
}
