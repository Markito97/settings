import { Setting, SettingHistory, CreateSettingDto, UpdateSettingDto, Environment } from '@settings-platform/types'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'
const API_TOKEN = process.env.NEXT_PUBLIC_API_TOKEN || ''

const getHeaders = (includeToken: boolean = false) => {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  }
  if (includeToken && API_TOKEN) {
    headers['x-api-token'] = API_TOKEN
  }
  return headers
}

export const settingsApi = {
  async getAll(environment: Environment): Promise<Setting[]> {
    const response = await fetch(
      `${API_URL}/api/settings?environment=${environment}`,
      { headers: getHeaders(true) }
    )
    if (!response.ok) throw new Error('Failed to fetch settings')
    return response.json()
  },

  async getOne(key: string, environment: Environment): Promise<Setting> {
    const response = await fetch(
      `${API_URL}/api/settings/${key}?environment=${environment}`,
      { headers: getHeaders(true) }
    )
    if (!response.ok) throw new Error('Failed to fetch setting')
    return response.json()
  },

  async create(data: CreateSettingDto): Promise<Setting> {
    const response = await fetch(`${API_URL}/api/settings`, {
      method: 'POST',
      headers: getHeaders(true),
      body: JSON.stringify(data),
    })
    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.message || 'Failed to create setting')
    }
    return response.json()
  },

  async update(id: string, data: UpdateSettingDto): Promise<Setting> {
    const response = await fetch(`${API_URL}/api/settings/${id}`, {
      method: 'PATCH',
      headers: getHeaders(true),
      body: JSON.stringify(data),
    })
    if (!response.ok) throw new Error('Failed to update setting')
    return response.json()
  },

  async delete(id: string): Promise<void> {
    const response = await fetch(`${API_URL}/api/settings/${id}`, {
      method: 'DELETE',
      headers: getHeaders(true),
    })
    if (!response.ok) throw new Error('Failed to delete setting')
  },

  async getHistory(id: string): Promise<SettingHistory[]> {
    const response = await fetch(`${API_URL}/api/settings/${id}/history`, {
      headers: getHeaders(true),
    })
    if (!response.ok) throw new Error('Failed to fetch history')
    return response.json()
  },
}
