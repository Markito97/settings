'use client'

import { useQuery } from '@tanstack/react-query'
import { settingsApi } from '@/lib/api'

interface HistoryModalProps {
  isOpen: boolean
  onClose: () => void
  settingId: string
}

export function HistoryModal({ isOpen, onClose, settingId }: HistoryModalProps) {
  const { data: history, isLoading } = useQuery({
    queryKey: ['history', settingId],
    queryFn: () => settingsApi.getHistory(settingId),
    enabled: isOpen,
  })

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-3xl max-h-[80vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold">Change History</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : !history || history.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            No history available for this setting.
          </div>
        ) : (
          <div className="space-y-4">
            {history.map((entry) => (
              <div key={entry.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      Changed by: {entry.changed_by}
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(entry.changed_at).toLocaleString()}
                    </p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mt-3">
                  <div>
                    <p className="text-xs font-medium text-gray-700 mb-1">Previous Value:</p>
                    <code className="block bg-gray-100 p-2 rounded text-xs overflow-x-auto">
                      {JSON.stringify(entry.previous_value, null, 2)}
                    </code>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-700 mb-1">New Value:</p>
                    <code className="block bg-green-50 p-2 rounded text-xs overflow-x-auto">
                      {JSON.stringify(entry.new_value, null, 2)}
                    </code>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
