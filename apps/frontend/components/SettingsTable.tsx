'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { settingsApi } from '@/lib/api'
import { Environment, Setting } from '@settings-platform/types'
import { SettingForm } from './SettingForm'
import { HistoryModal } from './HistoryModal'

interface SettingsTableProps {
  environment: Environment
}

export function SettingsTable({ environment }: SettingsTableProps) {
  const queryClient = useQueryClient()
  const [editingSetting, setEditingSetting] = useState<Setting | null>(null)
  const [historySettingId, setHistorySettingId] = useState<string | null>(null)

  const { data: settings, isLoading } = useQuery({
    queryKey: ['settings', environment],
    queryFn: () => settingsApi.getAll(environment),
  })

  const deleteMutation = useMutation({
    mutationFn: settingsApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] })
    },
  })

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this setting?')) {
      await deleteMutation.mutateAsync(id)
    }
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!settings || settings.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        No settings found for this environment. Create one to get started.
      </div>
    )
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Key
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Value
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Environment
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Visibility
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {settings.map((setting) => (
              <tr key={setting.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {setting.key}
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  <code className="bg-gray-100 px-2 py-1 rounded text-xs">
                    {JSON.stringify(setting.value)}
                  </code>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    setting.environment === Environment.PRODUCTION
                      ? 'bg-red-100 text-red-800'
                      : 'bg-green-100 text-green-800'
                  }`}>
                    {setting.environment}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    setting.is_public
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {setting.is_public ? 'Public' : 'Private'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <button
                    onClick={() => setHistorySettingId(setting.id)}
                    className="text-blue-600 hover:text-blue-900 mr-3"
                  >
                    History
                  </button>
                  <button
                    onClick={() => setEditingSetting(setting)}
                    className="text-indigo-600 hover:text-indigo-900 mr-3"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(setting.id)}
                    className="text-red-600 hover:text-red-900"
                    disabled={deleteMutation.isPending}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editingSetting && (
        <SettingForm
          isOpen={true}
          onClose={() => setEditingSetting(null)}
          setting={editingSetting}
          environment={environment}
        />
      )}

      {historySettingId && (
        <HistoryModal
          isOpen={true}
          onClose={() => setHistorySettingId(null)}
          settingId={historySettingId}
        />
      )}
    </>
  )
}
