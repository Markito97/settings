'use client'

import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { settingsApi } from '@/lib/api'
import { CreateSettingDto, Environment, Setting } from '@settings-platform/types'

interface SettingFormProps {
  isOpen: boolean
  onClose: () => void
  environment: Environment
  setting?: Setting
}

export function SettingForm({ isOpen, onClose, environment, setting }: SettingFormProps) {
  const queryClient = useQueryClient()
  const { register, handleSubmit, reset, formState: { errors } } = useForm<CreateSettingDto>({
    defaultValues: {
      environment,
      is_public: false,
    },
  })

  useEffect(() => {
    if (setting) {
      reset({
        key: setting.key,
        environment: setting.environment,
        value: JSON.stringify(setting.value, null, 2),
        is_public: setting.is_public,
      })
    } else {
      reset({
        key: '',
        environment,
        value: '',
        is_public: false,
      })
    }
  }, [setting, environment, reset])

  const createMutation = useMutation({
    mutationFn: settingsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] })
      onClose()
      reset()
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => settingsApi.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['settings'] })
      queryClient.invalidateQueries({ queryKey: ['history', variables.id] })
      onClose()
      reset()
    },
  })

  const onSubmit = async (data: any) => {
    try {
      const parsedValue = JSON.parse(data.value)

      if (setting) {
        await updateMutation.mutateAsync({
          id: setting.id,
          data: {
            value: parsedValue,
            is_public: data.is_public,
          },
        })
      } else {
        await createMutation.mutateAsync({
          ...data,
          value: parsedValue,
        })
      }
    } catch (error) {
      alert('Invalid JSON value')
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
        <h2 className="text-2xl font-bold mb-4">
          {setting ? 'Edit Setting' : 'Create Setting'}
        </h2>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Key
            </label>
            <input
              type="text"
              {...register('key', { required: 'Key is required' })}
              disabled={!!setting}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
            />
            {errors.key && (
              <p className="text-red-500 text-sm mt-1">{errors.key.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Environment
            </label>
            <select
              {...register('environment', { required: 'Environment is required' })}
              disabled={!!setting}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
            >
              <option value={Environment.DEVELOPMENT}>Development</option>
              <option value={Environment.PRODUCTION}>Production</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Value (JSON)
            </label>
            <textarea
              {...register('value', { required: 'Value is required' })}
              rows={4}
              placeholder='{"example": "value"}'
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
            />
            {errors.value && (
              <p className="text-red-500 text-sm mt-1">{errors?.value?.message as string}</p>
            )}
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              {...register('is_public')}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <label className="ml-2 block text-sm text-gray-700">
              Public (visible without API token)
            </label>
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createMutation.isPending || updateMutation.isPending}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              {setting ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
