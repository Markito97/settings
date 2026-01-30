'use client'

import { Environment } from '@settings-platform/types'

interface EnvironmentSwitchProps {
  environment: Environment
  onChange: (env: Environment) => void
}

export function EnvironmentSwitch({ environment, onChange }: EnvironmentSwitchProps) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm font-medium text-gray-700">Environment:</span>
      <div className="inline-flex rounded-md shadow-sm" role="group">
        <button
          type="button"
          onClick={() => onChange(Environment.DEVELOPMENT)}
          className={`px-4 py-2 text-sm font-medium rounded-l-lg border ${
            environment === Environment.DEVELOPMENT
              ? 'bg-blue-600 text-white border-blue-600'
              : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
          }`}
        >
          Development
        </button>
        <button
          type="button"
          onClick={() => onChange(Environment.PRODUCTION)}
          className={`px-4 py-2 text-sm font-medium rounded-r-lg border-t border-r border-b ${
            environment === Environment.PRODUCTION
              ? 'bg-blue-600 text-white border-blue-600'
              : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
          }`}
        >
          Production
        </button>
      </div>
    </div>
  )
}
