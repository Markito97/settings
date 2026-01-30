'use client'

import { useState } from 'react'
import { SettingsTable } from '@/components/SettingsTable'
import { SettingForm } from '@/components/SettingForm'
import { EnvironmentSwitch } from '@/components/EnvironmentSwitch'
import { Environment } from '@settings-platform/types'

export default function Home() {
  const [environment, setEnvironment] = useState<Environment>(Environment.DEVELOPMENT)
  const [isFormOpen, setIsFormOpen] = useState(false)

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="container mx-auto py-8 px-4">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Settings Platform</h1>
          <p className="text-gray-600">Manage application settings across environments</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex justify-between items-center mb-6">
            <EnvironmentSwitch
              environment={environment}
              onChange={setEnvironment}
            />
            <button
              onClick={() => setIsFormOpen(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              Create Setting
            </button>
          </div>

          <SettingsTable environment={environment} />
        </div>

        <SettingForm
          isOpen={isFormOpen}
          onClose={() => setIsFormOpen(false)}
          environment={environment}
        />
      </div>
    </main>
  )
}
