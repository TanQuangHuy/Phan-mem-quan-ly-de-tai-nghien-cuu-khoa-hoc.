import { api } from '../../api/client'
import type { SystemConfiguration } from './types'

const auth = (token: string) => ({ headers: { Authorization: `Bearer ${token}` } })
export async function getConfigurations(token: string) { return (await api.get<SystemConfiguration[]>('/configuration', auth(token))).data }
export async function saveConfiguration(token: string, entry: SystemConfiguration) { return (await api.put<SystemConfiguration>('/configuration', entry, auth(token))).data }
export async function deleteConfiguration(token: string, key: string) { await api.delete(`/configuration/${encodeURIComponent(key)}`, auth(token)) }
